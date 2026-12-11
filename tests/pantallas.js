// Prueba de pantallas: abre NostalHub con los datos de prueba (renderer/mock.js, nunca tus datos ni tus cuentas),
// entra a cada consola y recorre sus pantallas con el teclado, como el control. Falla si una pantalla no se abre o si
// aparece un error. De cada pantalla saca una captura y la compara con la de referencia, en cuadritos de 4×4 píxeles
// (así un borde de letra suavizado distinto no cuenta, pero algo movido, más grande o de otro color sí).
//
//   npx electron tests/pantallas.js               compara con las capturas de referencia
//   npx electron tests/pantallas.js --referencia  guarda las capturas actuales como referencia
//   npx electron tests/pantallas.js wii ps2       solo esas consolas
//   npx electron tests/pantallas.js --solo=jugando,letra   solo esas pantallas (de todas las consolas, o de las nombradas);
//                                                          mientras se trabaja, mejor esto que todo (el completo, al final)
//
// Las capturas quedan en tests/capturas/ (no se suben a git). Las ventanas se abren fuera de la pantalla y sin
// quitarle el foco a lo que estés usando.
const { app, BrowserWindow, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CAPTURAS = path.join(__dirname, 'capturas');
const args = process.argv.slice(2).filter((a) => !a.startsWith('-') && !a.endsWith('.js') && a !== '.');
const REFERENCIA = process.argv.includes('--referencia');
const SOLO = ((process.argv.find((a) => a.startsWith('--solo=')) || '').slice(7) || '').split(',').filter(Boolean);
const EN_PARALELO = 4;
const BLOQUE = 4; // se compara el promedio de cada cuadrito de 4×4 píxeles
const BLOQUES_PERMITIDOS = 12; // de 129 600 cuadritos
const ORDEN = ['wii', 'ps2', 'x360', 'ps4', 'vita', 'switch', 'ps3', '3ds', 'xone']; // orden del selector

// Que el dibujo no dependa de este PC: letras suavizadas en gris (no con los colores de ClearType) y escala 1
app.commandLine.appendSwitch('disable-lcd-text');
app.commandLine.appendSwitch('force-device-scale-factor', '1');

// ---------- Pasos ----------
// ['tecla', 'Enter', veces] · ['clic', selector] · ['clicTexto', 'Logros'] · ['espera', ms] · ['js', código]
const k = (tecla, veces = 1) => ['tecla', tecla, veces];
const clic = (sel) => ['clic', sel];
const texto = (t) => ['clicTexto', t];
const espera = (ms) => ['espera', ms];

// Cada pantalla: cómo llegar desde el inicio de la consola y qué tiene que verse para darla por abierta
const PANTALLAS = {
  wii: {
    inicio: { pasos: [], ve: '.tile.game' },
    canal: { pasos: [clic('.tile.game[data-index="0"]')], ve: '#btn-start' },
    logros: { pasos: [clic('.tile.game[data-index="0"]'), espera(1300), clic('#btn-ach')], ve: '.wa-cell' },
    'logro-nuevo': { pasos: [clic('.tile.game[data-index="0"]'), espera(1300), clic('#btn-ach'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.wa-cell' },
    jugando: { pasos: [clic('.tile.game[data-index="0"]'), espera(1300), clic('#btn-start')], ve: '#btn-stop' },
    ajustes: { pasos: [clic('#btn-settings')], ve: '#ws-back' },
    amigos: { pasos: [k('a')], ve: '#wf-back' },
    buscar: { pasos: [clic('#btn-search'), ['js', `(() => { const i = document.querySelector('.wb-input'); i.value = 'ro'; i.dispatchEvent(new Event('input')); })()`]], ve: '.wb-row' },
    musica: { pasos: [clic('#btn-music')], ve: '.wm-btn' },
    // Lo que faltaba: volver de jugar, pasar de canal, ordenar, mover (sin guardar), abrir desde Buscar y una opción de Ajustes
    'vuelta-con-mouse': { pasos: [clic('.tile.game[data-index="0"]'), espera(1300), clic('#btn-start'), espera(900), clic('#btn-stop'), espera(900), k('ArrowRight', 2)], ve: '.tile.wkf' },
    'canal-siguiente': { pasos: [clic('.tile.game[data-index="0"]'), espera(1300), k('ArrowRight'), espera(700)], ve: '#btn-start' },
    'canal-volver': { pasos: [clic('.tile.game[data-index="0"]'), espera(1300), k('ArrowRight'), espera(700), k('Escape'), espera(1000), k('ArrowDown')], ve: '.tile.wkf' },
    'ordenar-lista': { pasos: [k('ArrowRight'), k('o')], ve: '.wo-opt.kfocus' },
    mover: { pasos: [k('ArrowRight'), k('o'), espera(200), k('ArrowDown'), k('Enter'), espera(200), k('ArrowRight'), k('ArrowDown')], ve: '.tile.wmv' },
    'mover-cancelar': { pasos: [k('ArrowRight'), k('o'), espera(200), k('ArrowDown'), k('Enter'), espera(200), k('ArrowRight'), k('Escape'), espera(300)], ve: '.tile.wkf' },
    'buscar-abrir': { pasos: [clic('#btn-search'), espera(400), k('ArrowDown', 2), k('Enter'), espera(1500)], ve: '#btn-start' },
    'ajustes-opcion': { pasos: [clic('#btn-settings'), espera(600), k('ArrowRight', 3), espera(400), k('Enter'), espera(300), k('ArrowRight')], ve: '.ws-opt.kfocus' },
    'amigos-carta': { pasos: [k('a'), espera(500), k('ArrowDown', 2), k('ArrowRight')], ve: '.wf-btn.kfocus' },
    'musica-botones': { pasos: [clic('#btn-music'), espera(500), k('ArrowDown'), k('ArrowRight')], ve: '.wm-btn.kfocus' },
  },
  ps2: {
    inicio: { pasos: [], ve: '.ps-cell, [data-game-id]' },
    buscar: { pasos: [k('b'), espera(400), ['js', `(() => { const i = document.querySelector('.ms-buscar input'); i.value = 'ho'; i.dispatchEvent(new Event('input')); return 1; })()`], espera(300)], ve: '.ms-buscar .ms-row.sel' },
    ficha: { pasos: [k('Enter')], ve: '[data-game-current]' },
    logros: { pasos: [k('Enter'), espera(1300), texto('Logros')], ve: '.pa-cell' },
    'logro-nuevo': { pasos: [k('Enter'), espera(1300), texto('Logros'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.pa-cell' },
    ajustes: { pasos: [k('c')], ve: '.ps-cfg, [class*="cfg"]' },
    amigos: { pasos: [k('a')], ve: '[class*="fr"]' },
    // La letra sin jugar (la PS2 no tiene sección de música: botón de arriba o tecla L)
    'letra-menu': { pasos: [k('l'), espera(1200)], ve: '.ms-lyrics .ly-l.on' },
    // Con el mouse: abrir un juego, iniciarlo, volver al menú, Amigos y Configuración
    jugando: { pasos: [clic('.ps-cell[data-index="1"]'), espera(1300), texto('Iniciar')], ve: '.is-playing .ps-btn' },
    'vuelta-con-mouse': {
      pasos: [clic('.ps-cell[data-index="1"]'), espera(1300), texto('Iniciar'), espera(600), texto('Volver al menú'), espera(1200), clic('.ps-fr-btn'), espera(600), k('Escape'), espera(700), clic('.ps-cfg-btn:not(.ps-fr-btn):not(.ps-sort-btn):not(.ps-find-btn)')],
      ve: '.pc-row.sel',
    },
  },
  x360: {
    inicio: { pasos: [], ve: '[data-act="games"]' },
    buscar: { pasos: [clic('[data-act="search"]'), espera(400), ['js', `(() => { const i = document.querySelector('.ms-buscar input'); i.value = 'ho'; i.dispatchEvent(new Event('input')); return 1; })()`], espera(300)], ve: '.ms-buscar .ms-row.sel' },
    juegos: { pasos: [clic('[data-act="games"]')], ve: '[data-game-id]' },
    // (espera a que se vaya el aviso "Juego al azar": según lo cargado que esté el PC salía o no en la captura)
    'buscar-azar': { pasos: [clic('[data-act="search"]'), espera(400), ['js', 'Math.random = () => 0.4, 1'], k('Enter'), espera(3800)], ve: '[data-dact="play"]' },
    ficha: { pasos: [clic('[data-act="games"]'), espera(900), k('Enter')], ve: '[data-dact="play"]' },
    logros: { pasos: [clic('[data-act="games"]'), espera(900), k('Enter'), espera(900), texto('Logros')], ve: '.xb-ach-cell' },
    'logro-nuevo': { pasos: [clic('[data-act="games"]'), espera(900), k('Enter'), espera(900), texto('Logros'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.xb-ach-cell' },
    guia: { pasos: [k('g')], ve: '[class*="guide"], [class*="xg-"]' },
    'guia-juegos': { pasos: [k('g'), espera(700), k('e'), espera(500), k('ArrowDown', 6)], ve: '.xg-item.sel' }, // la sección más larga: la lista no tapa la descripción
    social: { pasos: [k('e')], ve: '[data-act]' },
    // Lo que faltaba: jugar y volver, Grupo, amigos y apagar (con el mouse y con teclas)
    jugando: { pasos: [clic('[data-act="games"]'), espera(900), k('Enter'), espera(900), clic('[data-dact="play"]')], ve: '.xb-playing:not([hidden]) [data-pact="stop"]' },
    'vuelta-con-mouse': { pasos: [clic('[data-act="games"]'), espera(900), k('Enter'), espera(900), clic('[data-dact="play"]'), espera(700), clic('[data-pact="stop"]'), espera(600), k('Escape'), espera(500), k('ArrowRight')], ve: '.xb-flow-item.sel' },
    grupo: { pasos: [k('e'), espera(700), clic('[data-act="party"]')], ve: '.xb-party-body > *' },
    amigos: { pasos: [k('e'), espera(700), clic('[data-act="friends"]'), espera(600), k('ArrowDown', 2), k('ArrowRight')], ve: '.xb-fr-row.sel' },
    apagar: { pasos: [k('q'), espera(700), clic('[data-act="quit"]')], ve: '.xb-confirm:not([hidden]) [data-cact="no"]' },
    'apagar-no': { pasos: [k('q'), espera(700), clic('[data-act="quit"]'), espera(300), k('Enter'), espera(300), k('g')], ve: '.xg-item.sel' },
  },
  ps3: {
    inicio: { pasos: [], ve: '.p3-row, [class*="p3-"]' },
    buscar: { pasos: [espera(600), k('b'), espera(400), ['js', `(() => { const i = document.querySelector('.ms-buscar input'); i.value = 'ho'; i.dispatchEvent(new Event('input')); return 1; })()`], espera(300)], ve: '.ms-buscar .ms-row.sel' },
    trofeos: { pasos: [k('ArrowUp', 3), espera(400), k('Enter'), espera(1200), k('Enter')], ve: '.p3-sub-list .p3-row' },
    'logro-nuevo': { pasos: [k('ArrowUp', 3), espera(400), k('Enter'), espera(1200), k('Enter'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.p3-sub-list .p3-row' },
    ajustes: { pasos: [k('ArrowLeft', 2)], ve: '[class*="p3-"]' },
    amigos: { pasos: [k('ArrowRight', 2)], ve: '[class*="p3-"]' },
    // Lo que faltaba: opciones de un juego, información, sus trofeos, música, tema, Grupo, apagar, jugar y volver
    opciones: { pasos: [k('o')], ve: '.p3-opt.sel' },
    info: { pasos: [k('o'), espera(300), k('ArrowDown'), k('Enter')], ve: '.p3-info:not([hidden]) .p3-inf-box' },
    'ordenar-lista': { pasos: [k('o'), espera(300), k('ArrowUp'), k('Enter')], ve: '.p3-opt.on' },
    'trofeos-del-juego': { pasos: [k('o'), espera(300), k('ArrowDown', 2), k('Enter'), espera(1200), k('ArrowDown', 2)], ve: '.p3-sub-list .p3-row.sel' },
    musica: { pasos: [k('ArrowLeft'), espera(500), k('ArrowDown', 3), k('Enter'), espera(600), k('ArrowDown', 3)], ve: '.p3-sub-list .p3-row.sel' },
    tema: { pasos: [k('ArrowLeft', 2), espera(500), k('ArrowUp', 9), k('Enter'), espera(600), k('Enter'), espera(600), k('ArrowDown', 2), k('Escape')], ve: '.p3-sub-list .p3-row.sel' },
    grupo: { pasos: [k('ArrowRight', 2), espera(500), k('ArrowUp', 30), k('Enter')], ve: '.p3-sub-list .p3-row.sel' },
    apagar: { pasos: [k('ArrowLeft', 3), espera(500), k('ArrowUp', 5), k('Enter')], ve: '.p3-dlg:not([hidden]) .p3-dlg-b.sel' },
    jugando: { pasos: [k('Enter'), espera(2900)], ve: '.is-playing [data-p="stop"]' },
    'vuelta-con-mouse': { pasos: [k('Enter'), espera(2900), clic('[data-p="stop"]'), espera(900), k('ArrowDown')], ve: '.p3-it.sel' },
  },
  ps4: {
    inicio: { pasos: [], ve: '[data-game-id]' },
    ficha: { pasos: [k('ArrowDown')], ve: '.p4g-actions' },
    trofeos: { pasos: [k('ArrowDown'), espera(1200), clic('.p4g-actions [data-g="troph"]')], ve: '.p4t-row.ach' },
    'logro-nuevo': { pasos: [k('ArrowDown'), espera(1200), clic('.p4g-actions [data-g="troph"]'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.p4t-row.ach' },
    funciones: { pasos: [k('ArrowUp')], ve: '[class*="p4-"]' },
    'menu-rapido': { pasos: [k('p')], ve: '[class*="qm"], [class*="p4-q"]' },
    ajustes: { pasos: [k('ArrowUp'), espera(700), texto('Ajustes')], ve: '[class*="p4-set"], [class*="p4s"]' },
    // Lo que faltaba: Biblioteca, trofeos, amigos, Grupo, energía, menú rápido, ordenar (sin elegir), temas, jugar y volver
    biblioteca: { pasos: [k('ArrowRight', 9), k('Enter'), espera(700), k('ArrowRight'), k('ArrowDown')], ve: '.p4l-cell.sel' },
    'biblioteca-lado': { pasos: [k('ArrowRight', 9), k('Enter'), espera(700), k('ArrowLeft', 5), k('ArrowDown'), k('Enter')], ve: '.p4l-it.on' },
    'biblioteca-ficha': { pasos: [k('ArrowRight', 9), k('Enter'), espera(700), k('ArrowRight'), k('Enter'), espera(1200), k('Escape'), espera(500)], ve: '.p4l-cell.sel' },
    'trofeos-juegos': { pasos: [clic('.p4-fn[data-i="4"]'), espera(800), k('ArrowDown')], ve: '.p4t-row.sel' },
    amigos: { pasos: [clic('.p4-fn[data-i="1"]'), espera(800), k('ArrowDown', 2), k('ArrowRight')], ve: '.p4f-row.sel' },
    grupo: { pasos: [clic('.p4-fn[data-i="2"]'), espera(800)], ve: '.p4p-body > *' },
    energia: { pasos: [clic('.p4-fn[data-i="6"]'), espera(800)], ve: '.p4-pop-it.sel' },
    'rapido-sonido': { pasos: [k('p'), espera(600), k('ArrowRight')], ve: '.p4-qm-sb.sel' },
    'rapido-musica': { pasos: [k('p'), espera(600), k('ArrowDown'), k('ArrowRight'), k('ArrowDown')], ve: '.p4-qm-sb.sel' },
    'rapido-amigos': { pasos: [k('p'), espera(600), k('ArrowDown', 3), k('ArrowRight')], ve: '.p4-qm-sb.sel' },
    'ordenar-inicio': { pasos: [k('o')], ve: '.p4-pop-it.sel' },
    jugando: { pasos: [k('Enter'), espera(800)], ve: '.is-playing [data-p="stop"]' },
    'vuelta-con-mouse': { pasos: [k('Enter'), espera(800), clic('[data-p="stop"]'), espera(800), k('ArrowRight')], ve: '.p4-tile.sel' },
  },
  vita: {
    bloqueo: { pasos: [], ve: '[class*="v-"]' },
    inicio: { pasos: [k('Enter')], ve: '.v-bub' },
    buscar: { pasos: [k('Enter'), espera(1200), k('b'), espera(400), ['js', `(() => { const i = document.querySelector('.ms-buscar input'); i.value = 'ho'; i.dispatchEvent(new Event('input')); return 1; })()`], espera(300)], ve: '.ms-buscar .ms-row.sel' },
    trofeos: { pasos: [k('Enter'), espera(1800), texto('Trofeos'), espera(2200), k('Enter')], ve: '.v-tr-row.ach' },
    'logro-nuevo': { pasos: [k('Enter'), espera(1800), texto('Trofeos'), espera(2200), k('Enter'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.v-tr-row.ach' },
    amigos: { pasos: [k('Enter'), espera(1800), texto('Amigos')], ve: '[class*="v-card"]' },
    ajustes: { pasos: [k('Enter'), espera(1800), texto('Ajustes')], ve: '[class*="v-card"]' },
    'menu-rapido': { pasos: [k('Enter'), espera(1800), k('p')], ve: '[class*="v-qm"], [class*="v-quick"]' },
    // Lo que faltaba: las otras tarjetas, un juego, sus trofeos, jugar y volver, varias tarjetas, cerrar una, ordenar
    // (sin elegir), mover (sin guardar), avisos y energía
    musica: { pasos: [k('Enter'), espera(1800), texto('Música'), espera(2400), k('ArrowRight')], ve: '.k-music [data-f].sel' },
    grupo: { pasos: [k('Enter'), espera(1800), texto('Grupo'), espera(2400)], ve: '.k-party .v-card-main > *' },
    biblioteca: { pasos: [k('Enter'), espera(1800), texto('Biblioteca'), espera(2400), k('ArrowRight'), k('ArrowDown')], ve: '.v-lib-cell.sel' },
    juego: { pasos: [k('Enter'), espera(1800), k('PageDown'), espera(600), k('Enter'), espera(2400), k('ArrowDown')], ve: '.k-game [data-f].sel' },
    'juego-trofeos': { pasos: [k('Enter'), espera(1800), k('PageDown'), espera(600), k('Enter'), espera(2400), k('ArrowDown'), k('Enter'), espera(2600), k('ArrowDown')], ve: '.v-tr-row.sel' },
    jugando: { pasos: [k('Enter'), espera(1800), k('PageDown'), espera(600), k('Enter'), espera(2400), k('Enter'), espera(1000)], ve: '.is-playing [data-p="stop"]' },
    'vuelta-con-mouse': { pasos: [k('Enter'), espera(1800), k('PageDown'), espera(600), k('Enter'), espera(2400), k('Enter'), espera(1000), clic('[data-p="stop"]'), espera(900), k('Escape'), espera(700)], ve: '.v-bub.sel' },
    'dos-tarjetas': { pasos: [k('Enter'), espera(1800), texto('Amigos'), espera(2400), k('Escape'), espera(600), texto('Ajustes'), espera(2400), k('ArrowDown'), k('Enter'), espera(400), k('q'), espera(700)], ve: '.v-card.cur' },
    'cerrar-tarjeta': { pasos: [k('Enter'), espera(1800), texto('Ajustes'), espera(2400), k('Delete'), espera(1800)], ve: '.v-bub.sel' },
    'ordenar-lista': { pasos: [k('Enter'), espera(1800), k('PageDown'), espera(600), k('o')], ve: '.v-pop-it.sel' },
    moviendo: { pasos: [k('Enter'), espera(1800), k('PageDown'), espera(600), k('o'), espera(200), k('ArrowUp'), k('Enter'), espera(300), k('ArrowRight')], ve: '.v-bub.moving' },
    'mover-cancelar': { pasos: [k('Enter'), espera(1800), k('PageDown'), espera(600), k('o'), espera(200), k('ArrowUp'), k('Enter'), espera(300), k('ArrowRight'), k('Escape'), espera(300)], ve: '.v-bub.sel' },
    avisos: { pasos: [k('Enter'), espera(1800), k('n')], ve: '.v-notif-panel:not([hidden])' },
    energia: { pasos: [k('Enter'), espera(1800), k('p'), espera(700), k('ArrowDown', 9), k('Enter')], ve: '.v-pop-it.sel' },
  },
  switch: {
    inicio: { pasos: [], ve: '[data-game-id]' },
    buscar: { pasos: [k('b'), espera(400), ['js', `(() => { const i = document.querySelector('.ms-buscar input'); i.value = 'ho'; i.dispatchEvent(new Event('input')); return 1; })()`], espera(300)], ve: '.ms-buscar .ms-row.sel' },
    botones: { pasos: [k('ArrowDown')], ve: '.sw-rb.sel, .sw-rb.on, .sw-btns' },
    logros: { pasos: [k('ArrowDown'), k('ArrowRight', 3), k('Enter'), espera(1400), k('ArrowRight')], ve: '.sw-ach-row' },
    'logro-nuevo': { pasos: [k('ArrowDown'), k('ArrowRight', 3), k('Enter'), espera(1400), k('ArrowRight'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.sw-ach-row' },
    amigos: { pasos: [k('ArrowDown'), k('ArrowRight', 5), k('Enter')], ve: '[class*="sw-"]' },
    ajustes: { pasos: [k('ArrowDown'), k('ArrowRight', 6), k('Enter')], ve: '[class*="sw-"]' },
    // Lo que faltaba: Todo el software, la ficha, jugar y volver, y los botones con el mouse
    software: { pasos: [k('ArrowRight', 5), k('Enter')], ve: '.sw-cell.sel' },
    ficha: { pasos: [k('ArrowRight', 5), k('Enter'), espera(600), clic('.sw-cell[data-i="1"]'), clic('.sw-cell[data-i="1"]'), espera(600), k('ArrowDown'), espera(900)], ve: '.sw-g-list .sw-li.sel' },
    // Logros de un juego mientras llega la lista de juegos al día: tienen que terminar de cargar. (El "Cargando…" para siempre
    // de la app real se probó con ella; este caso con datos de prueba ya cargaba antes del arreglo, cuida que no se rompa.)
    'ficha-logros': { pasos: [k('ArrowRight', 5), k('Enter'), espera(600), clic('.sw-cell[data-i="1"]'), clic('.sw-cell[data-i="1"]'), espera(600), ['js', 'window.mockNostalHub.__slowAch = 1500, 1'], k('ArrowDown'), ['js', 'window.__pg = setInterval(() => window.mockNostalHub.__pushGames(), 300), 1'], espera(2400), ['js', 'clearInterval(window.__pg), (window.mockNostalHub.__slowAch = 0), 1'], espera(1800)], ve: '.sw-g-main .sw-ach-row' },
    opciones: { pasos: [k('o')], ve: '.sw-pop-it.sel' },
    jugando: { pasos: [k('Enter')], ve: '.is-playing [data-p="stop"]' },
    'vuelta-con-mouse': { pasos: [k('Enter'), espera(700), clic('[data-p="stop"]'), espera(900), clic('.sw-rb[data-i="1"]')], ve: '.sw-mu' },
    grupo: { pasos: [clic('.sw-rb[data-i="0"]')], ve: '.sw-party-body > *' },
    energia: { pasos: [clic('.sw-rb[data-i="7"]')], ve: '.sw-pop-it.sel' },
  },
  '3ds': {
    inicio: { pasos: [], ve: '.b-slot.full' },
    buscar: { pasos: [k('b'), espera(400), ['js', `(() => { const i = document.querySelector('.ms-buscar input'); i.value = 'ho'; i.dispatchEvent(new Event('input')); return 1; })()`], espera(300)], ve: '.ms-buscar .ms-row.sel' },
    logros: { pasos: [clic('[data-s="notes"]'), espera(1300), k('Enter')], ve: '.b-app .ba-row' },
    amigos: { pasos: [clic('[data-s="friends"]')], ve: '.b-app' },
    ajustes: { pasos: [clic('.b-slot[data-i="0"]'), espera(300), clic('.b-slot[data-i="0"]')], ve: '.b-app .ba-row' },
    // Lo que faltaba: las otras apps, las ventanas, mover un ícono (sin guardarlo), jugar y volver
    actividad: { pasos: [clic('.b-slot[data-i="2"]'), espera(300), clic('.b-slot[data-i="2"]')], ve: '.ta-chart' },
    musica: { pasos: [clic('.b-slot[data-i="3"]'), espera(300), clic('.b-slot[data-i="3"]'), espera(400), k('ArrowDown')], ve: '.ta-music' },
    grupo: { pasos: [clic('[data-s="party"]')], ve: '.b-app .ba-row' },
    notificaciones: { pasos: [clic('[data-s="notif"]')], ve: '.b-app .ba-row' },
    tema: { pasos: [clic('.b-theme'), espera(400), k('ArrowDown')], ve: '.b-app .ba-row.sel' },
    opciones: { pasos: [k('o')], ve: '.b-dlg:not([hidden]) button.sel' },
    'logros-del-juego': { pasos: [k('o'), espera(300), texto('Logros'), espera(1300), k('ArrowDown')], ve: '.b-app .ba-row.sel' },
    'logro-nuevo': { pasos: [k('o'), espera(300), texto('Logros'), espera(1300), k('ArrowDown'), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.b-app .ba-row.sel' },
    mover: { pasos: [k('o'), espera(300), texto('Mover'), espera(300), k('ArrowRight')], ve: '.b-moving .b-slot.sel' },
    'amigo-ventana': { pasos: [clic('[data-s="friends"]'), espera(600), k('Enter')], ve: '.b-dlg:not([hidden]) button.sel' },
    jugando: { pasos: [k('Enter'), espera(1600)], ve: '.bp-btn' },
    'vuelta-con-mouse': { pasos: [k('Enter'), espera(1600), clic('.bp-btn'), espera(600), k('ArrowRight'), clic('[data-s="notes"]'), espera(600), clic('.ba-back')], ve: '.b-slot.sel' },
  },
  xone: {
    inicio: { pasos: [], ve: '.xo-tile.main.focus' },
    buscar: { pasos: [k('b'), espera(400), ['js', `(() => { const i = document.querySelector('.ms-buscar input'); i.value = 'ho'; i.dispatchEvent(new Event('input')); return 1; })()`], espera(300)], ve: '.ms-buscar .ms-row.sel' },
    pins: { pasos: [k('q'), espera(700), k('ArrowLeft'), k('ArrowDown')], ve: '.xo-page.on[data-page="pins"] .xo-tile.focus' },
    tienda: { pasos: [k('e'), espera(700)], ve: '.xo-page.on[data-page="store"] .xo-tile.focus' },
    ficha: { pasos: [k('Enter'), espera(700)], ve: '[data-game-current] [data-g="play"].focus' },
    'buscar-azar': { pasos: [k('b'), espera(400), ['js', 'Math.random = () => 0.4, 1'], k('Enter'), espera(900)], ve: '[data-game-current] [data-g="play"]' },
    logros: { pasos: [k('Enter'), espera(700), k('ArrowRight'), k('Enter'), espera(1300), k('ArrowDown', 2)], ve: '.xo-row.ach.focus' },
    'logro-nuevo': { pasos: [k('Enter'), espera(700), k('ArrowRight'), k('Enter'), espera(1300), k('ArrowDown', 2), espera(900), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2200)], ve: '.xo-row.ach.focus' },
    'logros-juegos': { pasos: [k('ArrowRight', 2), k('Enter'), espera(800), k('ArrowDown')], ve: '.xo-row.ag.focus' },
    biblioteca: { pasos: [k('ArrowRight'), k('Enter'), espera(800), k('ArrowRight'), k('ArrowDown')], ve: '.xo-cell.focus' },
    amigos: { pasos: [k('ArrowLeft'), k('ArrowDown'), k('Enter'), espera(800), k('ArrowDown', 2)], ve: '.xo-row.fr.focus' },
    'amigos-tarjeta': { pasos: [k('ArrowLeft'), k('ArrowDown'), k('Enter'), espera(800), k('ArrowDown', 2), k('ArrowRight')], ve: '[data-fb].focus' },
    grupo: { pasos: [k('ArrowRight'), k('ArrowDown', 2), k('Enter'), espera(700)], ve: '.xo-p-body > *' },
    musica: { pasos: [k('ArrowRight'), k('ArrowDown'), k('Enter'), espera(700), k('ArrowRight')], ve: '.xo-m-body [data-m].focus' },
    ajustes: { pasos: [k('ArrowRight', 2), k('ArrowDown'), k('Enter'), espera(900), k('ArrowDown', 2), k('ArrowRight')], ve: '.xo-row.it.focus' },
    'ajustes-color': { pasos: [k('ArrowRight', 2), k('ArrowDown'), k('Enter'), espera(900), k('ArrowRight'), k('Enter')], ve: '.xo-pop-it.focus' },
    energia: { pasos: [k('ArrowRight', 2), k('ArrowDown', 2), k('Enter')], ve: '.xo-pop-it.focus' },
    editor: { pasos: [k('i'), espera(800)], ve: '.ge-panel' },
    'biblioteca-abajo': { pasos: [k('ArrowRight'), k('Enter'), espera(800), k('ArrowDown', 3)], ve: '.xo-cell.focus' },
    opciones: { pasos: [k('o')], ve: '.xo-pop-it.focus' },
    jugando: { pasos: [k('Enter'), espera(700), k('Enter'), espera(1000)], ve: '.is-playing [data-p="stop"]' },
    'vuelta-al-menu': { pasos: [k('Enter'), espera(700), k('Enter'), espera(1000), k('Enter'), espera(900), k('Escape'), espera(600)], ve: '.xo-page.on .xo-tile.focus' },
  },
};
const ATAJOS = ['js', 'window.NostalHubUtil.hotkeysSheet(window.mockNostalHub), 1'];
const BARRA = ['js', 'window.NostalHubUtil.musicBarSheet(window.mockNostalHub), 1'];
// Las capturas de Steam del primer juego (la ventanita común, con los colores de cada consola)
const GALERIA = ['js', "window.NostalHubUtil.screenshotsSheet({ id: 'mock-0', name: 'Horizonte Perdido' }), 1"];
const PLAYLISTS = ['js', 'window.NostalHubUtil.playlistsSheet(window.mockNostalHub), 1'];
// La ventanita con YouTube como app de música (el botón "Agregar a la cola")
const YT_COLA = ['js', "(() => { const m = window.mockNostalHub; m.getPlaylists = async () => ({ app: 'youtube', status: 'ok', items: (await m.getSetup()).youtube.playlists }); window.NostalHubUtil.playlistsSheet(m, { focus: true }); return 1; })()"];
// La letra de la canción (la misma ventana en las 9 consolas, con los colores de cada una), desde el botón del panel de
// música de "Jugando a…"
for (const pantallas of Object.values(PANTALLAS)) {
  if (pantallas.jugando) pantallas.letra = { pasos: [...pantallas.jugando.pasos, espera(700), clic('.np-music [data-mx="lyrics"]'), espera(1200)], ve: '.ms-lyrics .ly-l.on' };
  // Los atajos de la barra de música (Ajustes → Sonido), con los colores de cada consola; el tercero queda esperando la tecla
  // (con clic: las teclas de la prueba van directo a window y le llegarían también a la consola de atrás)
  pantallas['barra-opciones'] = { pasos: [espera(400), BARRA, espera(600)], ve: '.ms-bar .ms-row.sel .ms-tag' }; // Ajustes → Sonido → Opciones de la barra de música
  pantallas.atajos = { pasos: [espera(400), ATAJOS, espera(500), clic('.ms-keys .ms-row[data-i="2"]'), espera(300)], ve: '.ms-keys .ms-row.on' };
  pantallas.capturas = { pasos: [espera(400), GALERIA, espera(900)], ve: '.ms-shots .ms-shot.sel' };
  pantallas.playlists = { pasos: [espera(400), PLAYLISTS, espera(700)], ve: '.ms-playlists .ms-row.sel' }; // botón Playlists del panel de música
  // Ajustes rápidos de "Jugando a…": el botón de abajo a la derecha (con clic: las teclas de la prueba le llegarían a la consola)
  if (pantallas.jugando) pantallas['ajustes-rapidos'] = { pasos: [...pantallas.jugando.pasos, espera(700), clic('.np-quick-btn'), espera(800)], ve: '.ms-quick .ms-row.sel' };
  // "Jugando a…": un logro recién ganado (queda arriba, marcado) y la otra pestaña del panel derecho, el Grupo
  if (pantallas.jugando) pantallas['jugando-logro'] = { pasos: [...pantallas.jugando.pasos, espera(700), ['js', `window.mockNostalHub.__achievement('a13'), 1`], espera(2000)], ve: '.np-party.tab-ach .np-ach-row.new' };
  // Av Pág (R2 en el control) baja la lista de los logros que faltan
  if (pantallas.jugando) pantallas['jugando-bajar'] = { pasos: [...pantallas.jugando.pasos, espera(700), k('PageDown'), espera(900), ['js', `(() => { const l = document.querySelector('.np-ach-list'); if (l && l.scrollTop > 0) l.dataset.bajo = '1'; return 1; })()`]], ve: '.np-ach-list[data-bajo]' };
  if (pantallas.jugando) pantallas['jugando-grupo'] = { pasos: [...pantallas.jugando.pasos, espera(700), clic('.np-tab[data-tab="party"]'), espera(500)], ve: '.np-party.has-tabs:not(.tab-ach) .np-list' };
}
// Pantallas que no son de una consola
const GENERALES = {
  selector: { pasos: [], ve: '#selector' },
  'atajos-musica': { pasos: [espera(400), ATAJOS, espera(500)], ve: '#selector .ms-keys .ms-row.sel' }, // Ajustes → Sonido → Atajos, desde el menú principal
  // Radio de YouTube: el cuadro para pegar un enlace o escribir una canción, tus playlists y los resultados de una búsqueda
  'youtube-agregar': { pasos: [espera(400), YT_COLA, espera(800)], ve: '.ms-playlists .ms-add:not([hidden]) input' },
  'youtube-buscar': { pasos: [espera(400), YT_COLA, espera(800), ['js', "(() => { const i = document.querySelector('.ms-add input'); i.value = 'lofi para jugar'; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return 1; })()"], espera(900)], ve: '.ms-playlists .ms-sub' },
  // Ajustes → Cuentas → YouTube: yt-dlp instalado y dos playlists guardadas
  'conectar-youtube': { pasos: [espera(400), ['js', "window.NostalHubSetup.open('youtube'), 1"], espera(900)], ve: '#setup[data-tab="youtube"] .su-pls' },
  resumen: { pasos: [k('r'), espera(900)], ve: '#stats .st-hoja.on[data-tab="resumen"] .st-barras' },
  // Resumen 2.0: sus pestañas (Q / E), el mes (→) y otro juego elegido con su ficha
  'resumen-mes': { pasos: [k('r'), espera(600), k('ArrowRight'), espera(900)], ve: '#stats .st-seg button.on[data-r="month"]' },
  'resumen-juegos': { pasos: [k('r'), espera(600), k('e'), espera(900)], ve: '#stats .st-hoja.on .st-ficha .st-datos4' },
  'resumen-juegos-orden': { pasos: [k('r'), espera(600), k('e'), espera(400), k('o'), k('ArrowDown', 2), espera(900)], ve: '#stats .st-orden button.on[data-o="sessions"]' },
  'resumen-logros': { pasos: [k('r'), espera(600), k('e', 2), espera(900)], ve: '#stats .st-hoja.on .st-dias7' },
  'resumen-historial': { pasos: [k('r'), espera(600), k('q'), espera(900), k('ArrowDown')], ve: '#stats .st-hoja.on .st-drow.sel[data-i="1"]' },
  'selector-derecha': { pasos: [k('ArrowRight', 3), espera(500)], ve: '.vit-caja.sel[data-id="ps4"]' },
  'selector-botones': { pasos: [k('ArrowUp'), k('ArrowRight', 2)], ve: '.vit-btn.kf[data-a="cfg"]' },
  ajustes: { pasos: [k('a'), espera(600), k('ArrowDown', 2), k('ArrowRight')], ve: '.hc-opt.kf' },
  'ajustes-salir': { pasos: [k('a'), espera(600), k('Enter'), k('ArrowDown', 3), k('Enter')], ve: '.hc-opt.ask' },
  'ajustes-estilo': { pasos: [k('a'), espera(600), k('ArrowDown', 2), k('ArrowRight'), k('ArrowRight')], ve: '.hc-opt.pending' }, // elegido, sin aplicar
  'ajustes-estilo-esc': { pasos: [k('a'), espera(600), k('ArrowDown', 2), k('ArrowRight'), k('ArrowRight'), k('Escape'), k('Escape'), espera(700)], ve: '#selector[data-style="estanteria"] .vit-caja.sel' }, // Esc: queda como estaba
  // Estilo Guía de canales (antes Panel; index.html?estilo=panel)
  panel: { query: { estilo: 'panel' }, pasos: [], ve: '.gu-canal.sel' },
  'panel-derecha': { query: { estilo: 'panel' }, pasos: [k('ArrowRight', 3), espera(500)], ve: '.gu-canal.sel[data-id="ps4"]' },
  'panel-botones': { query: { estilo: 'panel' }, pasos: [k('ArrowDown', 9), k('ArrowDown', 2)], ve: '.gu-at.kf[data-a="cfg"]' },
  'panel-ajustes': { query: { estilo: 'panel' }, pasos: [k('a'), espera(600), k('ArrowRight', 2), k('ArrowDown'), k('ArrowRight')], ve: '.look-panel .hc-opt.pending' },
  // Estilo Museo (antes Línea de tiempo; siempre por año; si empatan, por nombre: PS2, Xbox 360, PS3, Wii, 3DS, PS Vita, PS4, Xbox One, Switch)
  linea: { query: { estilo: 'linea' }, pasos: [], ve: '.mu-hito.sel' },
  'linea-derecha': { query: { estilo: 'linea' }, pasos: [k('ArrowLeft', 9), k('ArrowRight', 3), espera(600)], ve: '.mu-hito.sel[data-id="wii"]' },
  'linea-botones': { query: { estilo: 'linea' }, pasos: [k('ArrowUp'), k('ArrowLeft')], ve: '.mu-btn.kf[data-a="stats"]' },
  'linea-ajustes': { query: { estilo: 'linea' }, pasos: [k('a'), espera(600), k('ArrowDown', 5), k('ArrowRight')], ve: '.look-linea .hc-opt.kf' },
  // Estilo Dial (antes Rueda y vista previa; la Wii tiene foto de su menú en los datos de prueba; las demás, no)
  rueda: { query: { estilo: 'rueda' }, pasos: [], ve: '.di-nombre.sel[data-id="wii"]' },
  'rueda-sin-foto': { query: { estilo: 'rueda' }, pasos: [k('ArrowDown', 2), espera(600)], ve: '.di-nombre.sel[data-id="x360"]' },
  'rueda-barra': { query: { estilo: 'rueda' }, pasos: [k('ArrowLeft'), k('ArrowDown', 3)], ve: '.di-b.kf[data-a="cfg"]' },
  'rueda-ajustes': { query: { estilo: 'rueda' }, pasos: [k('a'), espera(600), k('ArrowDown', 3), k('Enter')], ve: '.look-rueda .hc-opt.kf' },
  // Clic derecho sobre un juego del menú principal → Cambiar imágenes (la miniatura es el Canal)
  // Clic derecho sobre un juego: el menú con Renombrar, Ocultar…; Renombrar (el cuadro del nombre en el editor) y la lista
  // de Ajustes → Juegos → Juegos ocultos (con uno oculto)
  'juego-menu': { query: { estilo: 'panel' }, pasos: [espera(800), ['js', `document.querySelector('.gu-juego').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 600, clientY: 800 })), 1`], espera(500)], ve: '#selector .ge-ctx .ge-ci[data-i="4"]' },
  renombrar: { query: { estilo: 'panel' }, pasos: [espera(800), ['js', `document.querySelector('.gu-juego').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 600, clientY: 800 })), 1`], espera(500), clic('.ge-ci[data-i="2"]'), espera(1500), ['js', "(() => { const b = document.querySelector('#selector .ge-body'); b.style.scrollBehavior = 'auto'; b.scrollTop = b.scrollHeight; return 1; })()"], espera(300)], ve: '#selector .ge-nombre input.ge-text' }, // (abajo del todo: la bajada animada terminaba a destiempo)
  'renombrar-guardado': { query: { estilo: 'panel' }, pasos: [espera(800), ['js', `document.querySelector('.gu-juego').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 600, clientY: 800 })), 1`], espera(500), clic('.ge-ci[data-i="2"]'), espera(900), ['js', "(() => { const i = document.querySelector('.ge-nombre input'); i.value = 'Mi juego favorito'; i.dispatchEvent(new Event('input')); document.querySelector('[data-a=\"name-save\"]').click(); return 1; })()"], espera(800)], ve: '#selector .ge-nombre [data-a="name-clear"]' },
  'captura-grande': { pasos: [espera(400), GALERIA, espera(900), clic('.ms-shot[data-i="2"]'), espera(600)], ve: '.ms-shots-big img' },
  novedades: { pasos: [espera(400), ['js', "window.NostalHubUtil.newsSheet(window.mockNostalHub, { version: '2.0.0', notas: '## Jugando a\\n- **Logros** del juego abierto, con qué hay que hacer\\n- Ajustes rápidos abajo a la derecha\\n\\n## Juegos\\n- Renombrar, ocultar y quitar juegos (clic derecho o tecla `I`)' }), 1"], espera(600)], ve: '.ms-news .ms-news-body li' },
  'otras-consolas': { pasos: [espera(400), ['js', 'window.NostalHubUtil.emulatorsSheet(window.mockNostalHub), 1'], espera(700)], ve: '.ms-emus .ms-row.sel' },
  'juegos-ocultos': { pasos: [espera(400), ['js', "window.mockNostalHub.hideGame('mock-2', true).then(() => window.NostalHubUtil.hiddenGamesSheet(window.mockNostalHub)), 1"], espera(800)], ve: '.ms-hidden-games .ms-row.sel' },
  'panel-imagen': { query: { estilo: 'panel' }, pasos: [espera(800), ['js', `document.querySelector('.gu-juego').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 600, clientY: 800 })), 1`], espera(400), clic('.ge-ci[data-i="0"]')], ve: '#selector .ge-wrap .ge-slot' },
  // Abrir la app con el Clásico ya guardado (pasó: el selector quedaba vacío, solo el fondo)
  'inicio-clasico': { query: { estilo: 'clasico' }, pasos: [], ve: '#selector[data-style="clasico"] .sel-item.active' },
  // ← desde la Vitrina: el último estilo (Clásico)
  'selector-clasico': { pasos: [k('a'), espera(600), k('ArrowDown', 2), k('ArrowRight'), k('ArrowLeft'), k('Enter'), espera(1200)], ve: '#selector[data-style="clasico"] .sel-item.active' },
};

// ---------- Ventana de prueba ----------
// Fecha fija (10:00 del 15-ene-2026) y azar fijo, para que cada captura salga igual siempre
const PRELOAD = `
  const FIJA = new Date(2026, 0, 15, 10, 0, 0).getTime();
  const D = Date;
  class Fija extends D { constructor(...a) { super(...(a.length ? a : [FIJA])); } static now() { return FIJA; } }
  window.Date = Fija;
  let semilla = 7;
  Math.random = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
  window.__errores = [];
  window.addEventListener('error', (e) => window.__errores.push(String(e.message)));
  window.addEventListener('unhandledrejection', (e) => window.__errores.push('Promesa: ' + String(e.reason && e.reason.message || e.reason)));
  // Lo que queda guardado entre pruebas y cambiaría las capturas: las visitas a cada consola (Línea de tiempo)
  try { localStorage.removeItem('nostalhub.home.visitas'); } catch {}
`;
// Antes de cada captura: termina las animaciones, deja quietas las que se repiten y esconde lo que se mueve solo
// (3D, videos)
const QUIETO = `(() => {
  for (const a of document.getAnimations()) {
    try {
      if (a.effect.getComputedTiming().iterations === Infinity) { a.currentTime = 0; a.pause(); } else a.finish();
    } catch {}
  }
  if (!document.getElementById('prueba-quieta')) {
    const s = document.createElement('style');
    s.id = 'prueba-quieta';
    s.textContent = 'canvas, video { visibility: hidden !important; } * { caret-color: transparent !important; }';
    document.head.appendChild(s);
  }
  return 1;
})()`;

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function abrirVentana() {
  const preload = path.join(CAPTURAS, 'preload-prueba.js');
  fs.mkdirSync(CAPTURAS, { recursive: true });
  fs.writeFileSync(preload, PRELOAD); // siempre: si cambia PRELOAD, se usa el nuevo
  const w = new BrowserWindow({
    width: 1920,
    height: 1080,
    useContentSize: true,
    show: false,
    x: -5000,
    y: 0,
    frame: false,
    skipTaskbar: true,
    focusable: false,
    webPreferences: { backgroundThrottling: false, preload, contextIsolation: false, sandbox: false, autoplayPolicy: 'no-user-gesture-required' },
  });
  w.showInactive(); // visible (las animaciones avanzan) pero sin quitarte el foco
  const errores = [];
  w.webContents.on('console-message', (e) => e.level === 'error' && errores.push(e.message));
  w.webContents.on('render-process-gone', (_e, d) => errores.push(`la página se cerró: ${d.reason}`));
  return { w, errores };
}

function acciones(w) {
  const js = (s) => w.webContents.executeJavaScript(s);
  const tecla = async (t, veces = 1) => {
    for (let i = 0; i < veces; i++) {
      await js(`window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(t)}, bubbles: true })); 1`);
      await esperar(230);
    }
  };
  const visible = (sel) => js(`[...document.querySelectorAll(${JSON.stringify(sel)})].some((e) => e.offsetParent || e.getClientRects().length)`);
  const hasta = async (sel, ms = 8000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (await visible(sel)) return true;
      await esperar(150);
    }
    return false;
  };
  const paso = async ([tipo, a, b]) => {
    if (tipo === 'tecla') return tecla(a, b);
    if (tipo === 'espera') return esperar(a);
    if (tipo === 'clic') {
      if (!(await hasta(a, 5000))) throw new Error(`no apareció ${a}`);
      return js(`document.querySelector(${JSON.stringify(a)}).click(); 1`);
    }
    if (tipo === 'clicTexto') {
      const ok = await js(`(() => {
        const t = ${JSON.stringify(a)};
        const e = [...document.querySelectorAll('button, [data-f], [data-act], .v-bub, .sw-round, .sw-li')].find((b) => (b.offsetParent || b.getClientRects().length) && b.textContent.trim() === t)
          || [...document.querySelectorAll('*')].find((b) => b.offsetParent && !b.children.length && b.textContent.trim() === t);
        if (!e) return false;
        (e.closest('button, [data-f], [data-act], .v-bub') || e).click();
        return true;
      })()`);
      if (!ok) throw new Error(`no hay nada que diga "${a}"`);
      return;
    }
    if (tipo === 'js') return js(a);
  };
  return { js, tecla, hasta, paso };
}

// Abre la app de prueba y entra a la consola (o se queda en el selector)
async function entrar(w, ac, consola, query) {
  await w.loadFile(path.join(ROOT, 'renderer', 'index.html'), query ? { query } : undefined); // query: datos de prueba distintos (ver mock.js)
  if (!(await ac.hasta('#selector', 8000))) throw new Error('no apareció el selector');
  await esperar(500);
  if (!consola) return;
  // Se marca la consola sin teclas (cada estilo del menú principal usa flechas distintas) y se entra con Enter
  for (let i = 0; i < 40 && !(await ac.js(`!!(window.NostalHubSelector && window.NostalHubSelector.current())`)); i++) await esperar(200);
  await ac.js(`window.NostalHubSelector.select(${JSON.stringify(consola)}), 1`);
  await esperar(300);
  await ac.tecla('Enter');
  const t0 = Date.now();
  while (Date.now() - t0 < 12000 && !(await ac.js(`!!document.querySelector('#theme-root.theme-${consola}')`))) await esperar(150);
  await esperar(consola === 'ps3' ? 8500 : 3500); // la entrada de la consola (la PS3 tiene su encendido)
}

// Congela las animaciones y saca capturas hasta que dos seguidas salen idénticas (hay animaciones hechas con código
// que no se pueden congelar, como el deslizar de las tarjetas de la Vita): así la captura no depende del momento
async function quieta(w, ac) {
  let antes = null;
  for (let i = 0; i < 12; i++) {
    await ac.js(QUIETO);
    await esperar(250);
    const img = await w.webContents.capturePage();
    const bmp = img.toBitmap();
    if (antes && (bmp.equals(antes) || distintos(antes, bmp) < 2000)) return { img }; // < 0,1 %: una línea que parpadea al dibujar
    if (i === 11 && antes) return { donde: await queSeMueve(ac, antes, bmp, img.getSize().width) };
    antes = bmp;
  }
  return {};
}
function distintos(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
  return n;
}
// Para el mensaje de error: la zona que cambia entre dos capturas y qué elemento hay ahí
async function queSeMueve(ac, a, b, ancho) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) continue;
    const x = (i / 4) % ancho;
    const y = Math.floor(i / 4 / ancho);
    x0 = Math.min(x0, x), y0 = Math.min(y0, y), x1 = Math.max(x1, x), y1 = Math.max(y1, y);
  }
  const el = await ac.js(`(() => { const e = document.elementFromPoint(${(x0 + x1) >> 1}, ${(y0 + y1) >> 1}); return e ? (e.className || e.tagName) + ' en ' + (e.parentElement && e.parentElement.className) : '?'; })()`);
  return `x ${x0}-${x1}, y ${y0}-${y1}: ${el}`;
}

// ---------- Comparar capturas ----------
function comparar(nombre, img) {
  const archivo = `${nombre}.png`;
  const ref = path.join(CAPTURAS, 'referencia', archivo);
  for (const d of ['referencia', 'ultima', 'diferencias']) fs.mkdirSync(path.join(CAPTURAS, d), { recursive: true });
  fs.writeFileSync(path.join(CAPTURAS, 'ultima', archivo), img.toPNG());
  fs.rmSync(path.join(CAPTURAS, 'diferencias', archivo), { force: true });
  if (REFERENCIA || !fs.existsSync(ref)) {
    fs.writeFileSync(ref, img.toPNG());
    return { nueva: true, distintos: 0 };
  }
  const a = nativeImage.createFromPath(ref).toBitmap();
  const b = img.toBitmap();
  if (a.length !== b.length) return { distintos: Infinity };
  const { width: ancho, height: alto } = img.getSize();
  const marca = Buffer.from(b);
  let distintos = 0;
  for (let by = 0; by < alto; by += BLOQUE) {
    for (let bx = 0; bx < ancho; bx += BLOQUE) {
      // Promedio de cada color (BGRA) del cuadrito en las dos capturas
      const sa = [0, 0, 0];
      const sb = [0, 0, 0];
      for (let y = by; y < by + BLOQUE; y++) {
        for (let x = bx; x < bx + BLOQUE; x++) {
          const i = (y * ancho + x) * 4;
          for (let c = 0; c < 3; c++) (sa[c] += a[i + c]), (sb[c] += b[i + c]);
        }
      }
      const n = BLOQUE * BLOQUE;
      if (![0, 1, 2].some((c) => Math.abs(sa[c] - sb[c]) / n > 16)) continue;
      distintos++;
      for (let y = by; y < by + BLOQUE; y++) {
        for (let x = bx; x < bx + BLOQUE; x++) {
          const i = (y * ancho + x) * 4;
          (marca[i] = 0), (marca[i + 1] = 0), (marca[i + 2] = 255), (marca[i + 3] = 255); // BGRA: en rojo
        }
      }
    }
  }
  if (distintos) fs.writeFileSync(path.join(CAPTURAS, 'diferencias', archivo), nativeImage.createFromBitmap(marca, img.getSize()).toPNG());
  return { distintos };
}

// ---------- Recorrer ----------
async function probarPantalla(consola, nombre, receta) {
  const etiqueta = consola ? `${consola}/${nombre}` : nombre;
  const { w, errores } = await abrirVentana();
  const ac = acciones(w);
  const r = { etiqueta, ok: true, nota: '' };
  try {
    await entrar(w, ac, consola, receta.query);
    for (const p of receta.pasos) await ac.paso(p);
    if (!(await ac.hasta(receta.ve))) throw new Error(`no se abrió (no se ve ${receta.ve})`);
    await esperar(1200);
    await ac.js('document.fonts.ready.then(() => 1)'); // que no saque la captura con una letra de reemplazo
    const { img, donde } = await quieta(w, ac);
    if (!img) throw new Error(`la pantalla nunca se quedó quieta (se mueve ${donde})`);
    const c = comparar(`${consola || 'general'}-${nombre}`, img);
    if (c.nueva) r.nota = 'captura de referencia guardada';
    else if (c.distintos > BLOQUES_PERMITIDOS) (r.ok = false), (r.nota = c.distintos === Infinity ? 'la captura cambió de tamaño' : `cambiaron ${c.distintos} cuadritos de 4×4 (ver tests/capturas/diferencias)`);
    else if (c.distintos) r.nota = `${c.distintos} cuadritos distintos (dentro de lo permitido)`;
    const enPagina = await ac.js('window.__errores || []');
    errores.push(...enPagina);
  } catch (e) {
    r.ok = false;
    r.nota = e.message;
  }
  if (errores.length) (r.ok = false), (r.nota = `${r.nota ? r.nota + ' · ' : ''}errores: ${[...new Set(errores)].slice(0, 3).join(' | ')}`);
  w.destroy();
  return r;
}

app.on('window-all-closed', () => {});
app.whenReady().then(async () => {
  const consolas = args.length ? args.filter((a) => PANTALLAS[a]) : ORDEN;
  const trabajos = [];
  if (!args.length || args.includes('general')) for (const [n, rec] of Object.entries(GENERALES)) trabajos.push([null, n, rec]);
  for (const c of consolas) for (const [n, rec] of Object.entries(PANTALLAS[c])) trabajos.push([c, n, rec]);
  if (SOLO.length) trabajos.splice(0, trabajos.length, ...trabajos.filter(([, n]) => SOLO.includes(n)));
  const t0 = Date.now();
  const resultados = [];
  let siguiente = 0;
  await Promise.all(
    Array.from({ length: EN_PARALELO }, async () => {
      while (siguiente < trabajos.length) {
        const [c, n, rec] = trabajos[siguiente++];
        const r = await probarPantalla(c, n, rec);
        resultados.push(r);
        console.log(`${r.ok ? 'OK   ' : 'FALLA'} ${r.etiqueta}${r.nota ? '  ·  ' + r.nota : ''}`);
      }
    })
  );
  const fallas = resultados.filter((r) => !r.ok);
  console.log(`\n${resultados.length} pantallas · ${fallas.length} con problemas · ${Math.round((Date.now() - t0) / 1000)} s`);
  app.exit(fallas.length ? 1 : 0);
});
