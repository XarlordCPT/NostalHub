// Datos de prueba: solo se usan si abres index.html en un navegador normal
// (fuera de Electron), para trabajar en el diseño sin abrir la app.
(() => {
  // Opciones de prueba (las de verdad vienen de main.js → menuSections)
  const mockOpts = { tileTitle: true, trailers: true, display: 'auto', fullscreen: true, autoStart: true, music: true, sounds: true, intros: true, musicVolume: 0.35, sfxVolume: 0.6, musicApp: 'spotify', spotifyApi: true, musicBar: true, menuStyle: new URLSearchParams(location.search).get('estilo') || 'estanteria' }; // (index.html?estilo=clasico: abrir con otro estilo guardado)
  function mockMenu() {
    const o = mockOpts;
    const t = (id, label, desc) => ({ id, type: 'toggle', label, desc, value: !!o[id] });
    const a = (id, label, desc, extra) => ({ id, type: 'action', label, desc, ...extra });
    return [
      { id: 'general', title: 'General', items: [a('consoles', 'Cambiar de consola', 'Vuelve al selector de consolas.', { closes: true }), a('open-stats', 'Resumen de horas', 'Cuánto has jugado y a qué, por semana, mes y año.', { closes: true }), a('reload', 'Recargar', 'Vuelve a cargar la pantalla, por si algo se ve raro.', { closes: true }), a('open-manual', 'Abrir manual', 'Dónde va cada archivo que pones a mano.'), a('quit', 'Salir de NostalHub', 'Cierra la app.', { confirm: true })] },
      { id: 'games', title: 'Juegos', items: [a('import', 'Buscar juegos nuevos de Steam', 'Agrega los juegos de Steam que instalaste desde la última vez.'), a('add-game', 'Agregar juego o programa', 'Elige el .exe o el acceso directo de un juego que no es de Steam.'), a('add-riot', 'Agregar juegos de Riot', 'VALORANT, League of Legends y Teamfight Tactics. Se abren por el Riot Client y vuelven solos al menú.'), a('add-minecraft', 'Agregar Minecraft (Java)', 'Con el launcher oficial. Sus progresos salen como logros encima del juego (Minecraft en inglés).'), a('add-modrinth', 'Agregar modpacks de Minecraft (Modrinth)', 'Cada modpack de la app de Modrinth como un juego aparte, con sus horas y sus progresos encima del juego.'), a('hidden-games', 'Juegos ocultos', 'Los que ocultaste (clic derecho o tecla I sobre un juego → Ocultar). Elige uno para que vuelva a aparecer.', { closes: true }), a('art', 'Volver a descargar el arte', 'Descarga otra vez las imágenes de Steam de todos los juegos.'), t('tileTitle', 'Título encima de cada canal', 'En la Wii, pone el logo del juego encima de su imagen de fondo.'), t('trailers', 'Mostrar tráileres de Steam', 'Usa el tráiler de Steam como animación del juego.')] },
      { id: 'screen', title: 'Pantalla', items: [{ id: 'menuStyle', type: 'choice', label: 'Estilo del menú principal', desc: 'Cómo se ve el menú donde eliges la consola.', confirmChange: true, options: [{ value: 'estanteria', label: 'Vitrina' }, { value: 'panel', label: 'Guía de canales' }, { value: 'linea', label: 'Museo' }, { value: 'rueda', label: 'Dial' }, { value: 'clasico', label: 'Clásico' }], value: o.menuStyle }, { id: 'windowMode', type: 'choice', label: 'Modo', desc: 'Pantalla completa, o una ventana que puedes mover, achicar y minimizar.', options: [{ value: 'fullscreen', label: 'Pantalla completa' }, { value: 'window', label: 'Ventana' }], value: 'fullscreen' }, { id: 'display', type: 'choice', label: 'Pantalla', desc: 'En qué pantalla se muestra NostalHub.', options: [{ value: 'auto', label: 'Automática (la secundaria)', short: 'Automática' }, { value: '1', label: 'Pantalla 1 — 1920×1080 (principal)', short: 'Pantalla 1' }, { value: '2', label: 'Pantalla 2 — 1920×1080', short: 'Pantalla 2' }], value: String(o.display) }, t('fullscreen', 'Cubrir la barra de tareas', 'Desactívalo si la barra de Windows aparece encima del menú.'), t('autoStart', 'Iniciar con Windows', 'Abre NostalHub sola al prender el PC.')] },
      { id: 'sound', title: 'Sonido', items: [t('music', 'Música de fondo', 'La música de cada consola (musica.mp3).'), t('sounds', 'Sonidos del menú', 'Los sonidos al moverte, elegir y volver.'), t('intros', 'Videos de inicio de las consolas', 'El video (intro.mp4) al entrar a una consola.'), { id: 'musicVolume', type: 'choice', label: 'Volumen de la música', options: [['Bajo', 0.15], ['Medio', 0.35], ['Alto', 0.6], ['Máximo', 1]].map(([label, value]) => ({ label, value })), value: Number(o.musicVolume) }, { id: 'sfxVolume', type: 'choice', label: 'Volumen de los sonidos', options: [['Bajo', 0.3], ['Medio', 0.6], ['Alto', 1]].map(([label, value]) => ({ label, value })), value: Number(o.sfxVolume) }, { id: 'musicApp', type: 'choice', label: 'App de música', desc: 'De qué app se muestra la canción en la sección Música y al jugar.', options: [{ value: 'spotify', label: 'Spotify' }, { value: 'apple', label: 'Apple Music' }, { value: 'ytmusic', label: 'YouTube Music (en el navegador)', short: 'YouTube Music' }, { value: 'auto', label: 'Automático (la que esté sonando)', short: 'Automático' }], value: o.musicApp }, ...(o.musicApp === 'spotify' ? [t('spotifyApi', 'Spotify conectado directamente', 'Muestra la cola, el avance, aleatorio, repetir, me gusta, volumen y dispositivos. Apagado: solo los botones básicos.')] : []), t('musicBar', 'Barra de música', 'Sale encima del juego (o de lo que estés viendo) al cambiar de canción o al apretar un atajo.'), a('musicbar', 'Opciones de la barra de música', 'Cuándo sale, lugar, tamaño, moverla a mano y sus atajos.', { closes: true })] },
      { id: 'emulators', title: 'Implementación de Emuladores', short: 'Emuladores', items: [a('add-pcsx2', 'Buscar juegos de PS2 (PCSX2)', 'Agrega los juegos nuevos de tus carpetas de PCSX2. Al elegir uno, se abre directo en el emulador.'), a('add-gba', 'Buscar juegos de GBA (RetroArch)', 'Agrega los juegos de la carpeta de RetroArch, con su núcleo mGBA. Al elegir uno, se abre directo en el emulador.'), a('add-wii', 'Buscar juegos de Wii (Dolphin)', 'Agrega los juegos de Wii de las carpetas de Dolphin (los de GameCube no). Al elegir uno, se abre directo en el emulador.'), a('add-more', 'Buscar juegos de otras consolas', 'GameCube (Dolphin) y SNES, NES, Nintendo 64, Game Boy y Game Boy Color (RetroArch, con el núcleo de cada una).', { closes: true })] },
      { id: 'accounts', title: 'Cuentas', items: [a('setup-steam', 'Conectar Steam (logros)', 'Pega tu clave de Steam aquí mismo para ver tus logros, tu nombre y tu foto.', { closes: true }), a('setup-retro', 'Conectar RetroAchievements', 'Para ver y recibir los logros de tus juegos de emulador. Tu cuenta también tiene que estar iniciada en el emulador.', { closes: true }), a('setup-discord', 'Conectar Discord (grupo)', 'Conecta tu Discord para ver tu canal de voz y quiénes están contigo.', { closes: true }), t('discordPresence', 'Mostrar en Discord lo que juegas', 'Tu estado dice que usas NostalHub, con el juego y tus logros. Lo ve cualquiera que abra tu perfil. Necesita Discord abierto.')] },
      { id: 'files', title: 'Archivos', items: [a('open-custom', 'Carpeta de personalización', 'Logos, fondos, videos y modelos de cada juego.'), a('open-consoles', 'Carpeta de consolas', 'Íconos, música, sonidos y videos de inicio de cada consola.'), a('open-config', 'Abrir config.json', 'Lista de juegos y opciones.'), a('export-backup', 'Exportar respaldo', 'Copia tus horas, tu lista de juegos y tus imágenes a una carpeta que elijas (un pendrive, la nube…). Sin tus claves.'), a('devtools', 'Herramientas de desarrollo', 'Para ver errores.')] },
    ];
  }

  if (window.nostalhub) return;

  let mockRetro = { connected: false, user: null };
  const settingsCbs = [];
  const mockSettings = () => ({ music: mockOpts.music, sounds: mockOpts.sounds, intros: mockOpts.intros, musicVolume: Number(mockOpts.musicVolume), sfxVolume: Number(mockOpts.sfxVolume), menuStyle: mockOpts.menuStyle });
  const palettes = [
    ['#ff7a59', '#7b2cbf'], ['#00b4d8', '#023e8a'], ['#80ed99', '#38a3a5'], ['#ffd166', '#ef476f'],
    ['#c77dff', '#3c096c'], ['#f4a261', '#264653'], ['#90e0ef', '#0077b6'], ['#ff99c8', '#a06cd5'],
    ['#b5e48c', '#1e6091'], ['#ffb703', '#fb8500'], ['#e63946', '#1d3557'], ['#06d6a0', '#118ab2'],
    ['#cdb4db', '#5a189a'], ['#f72585', '#4361ee'], ['#a7c957', '#386641'],
  ];
  const names = [
    'Horizonte Perdido', 'Neón Drift', 'Bosque de Faroles', 'Cocina Caótica', 'Astro Minero',
    'Reino de Papel', 'Rally Polar', 'Mazmorras del Sur', 'Pixel Pescador', 'Torre Infinita',
    'Fútbol Robot', 'Isla de Cristal', 'Las Crónicas del Viento Antiguo', 'Ritmo Urbano', 'Granja Lunar',
  ];

  function art(w, h, [a, b], label, big) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <circle cx="${w * 0.78}" cy="${h * 0.3}" r="${h * 0.42}" fill="rgba(255,255,255,0.14)"/>
      <circle cx="${w * 0.15}" cy="${h * 0.95}" r="${h * 0.5}" fill="rgba(0,0,0,0.12)"/>
      ${label ? `<text x="50%" y="58%" text-anchor="middle" font-family="Segoe UI, sans-serif" font-weight="800" font-size="${big}" fill="white" style="paint-order:stroke" stroke="rgba(0,0,0,.25)" stroke-width="6">${label}</text>` : ''}
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function logo(label) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="240" viewBox="0 0 900 240">
      <text x="50%" y="62%" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="110" fill="#fff8e1" stroke="#3b2a12" stroke-width="10" style="paint-order:stroke">${label}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const games = names.map((name, i) => {
    const p = palettes[i % palettes.length];
    return {
      id: `mock-${i}`,
      name,
      type: 'steam',
      hasAch: true,
      tile: i === 4 ? null : art(460, 215, p, name.length < 16 ? name : '', 44),
      tileIsVideo: false,
      tileIsCustom: false,
      tileTitle: true,
      heroIsReal: i !== 4 && i !== 7,
      hero: i === 4 ? null : i === 7 ? art(460, 215, p, name, 44) : art(1920, 620, p, '', 0),
      logo: i % 3 === 0 ? logo(name) : null,
      video: null,
      videoIsGif: false,
      trailer: null,
      trailerMp4: null,
    };
  });

  // Datos extra para el tema Xbox 360
  const DAY = 86400000;
  games.forEach((g, i) => {
    if (i === 9 || i === 12) g.type = i === 9 ? 'shortcut' : 'exe';
    g.description = i % 2 ? 'Explora un mundo enorme lleno de secretos, con amigos o en solitario. Cada partida es distinta.' : '';
    g.appId = String(1000 + i);
    g.lastPlayed = i < 6 ? Date.now() - (i * 2 + 0.2) * DAY : 0;
    g.playtimeMin = i < 8 ? (15 - i) * 97 : 0;
    g.cover = i % 4 === 3 ? null : art(600, 900, palettes[i % palettes.length], '', 0);
    g.header = g.tile;
  });
  function achIcon(i, gray) {
    const c = gray ? ['#999', '#666'] : palettes[i % palettes.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="${c[1]}"/><circle cx="32" cy="32" r="20" fill="${c[0]}"/><text x="32" y="40" font-size="22" text-anchor="middle" fill="white" font-family="sans-serif">${i + 1}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const fakeAch = Array.from({ length: 18 }, (_, i) => ({
    id: 'a' + i,
    name: ['Implacable', 'Primeros pasos', 'Coleccionista', 'Sin un rasguño', 'Velocista', 'Maestro'][i % 6] + (i > 5 ? ' ' + i : ''),
    description: 'Completa el desafío número ' + (i + 1) + ' sin cometer faltas.',
    hidden: i === 16,
    icon: achIcon(i, false),
    iconGray: achIcon(i, true),
    done: i < 13,
    unlockTime: i < 13 ? Date.now() - (i ? i * 5 * DAY : 12 * 60000) : null, // (el primero, en esta partida)
    percent: 60 - i * 3.1,
  }));
  // Logros con sets: el juego base y dos más (como el DLC de Steam o los subsets de RetroAchievements)
  const fakeAchSets = [
    ...fakeAch,
    ...Array.from({ length: 13 }, (_, i) => ({
      id: 's' + i,
      name: i < 6 ? ['El andén', 'Último tren', 'Boleto dorado', 'Pasajero frecuente', 'Maquinista', 'Fin de la línea'][i] : `Desafío ${i - 5}`,
      description: i < 6 ? 'Logro de la expansión.' : 'Termina el desafío con 2 compañeros o menos.',
      hidden: false,
      icon: achIcon(i + 3, false),
      iconGray: achIcon(i + 3, true),
      done: i < 6 || i === 7,
      unlockTime: i < 6 || i === 7 ? Date.now() - (i + 1) * DAY : null,
      percent: 12 + i,
      set: i < 6 ? 'La estación del atardecer' : 'Desafío del Profesor',
    })),
  ];
  const achCbs = new Set();
  const logrosNuevos = new Set();
  // Spotify de prueba, como si estuviera conectado con su API (cola, avance, aleatorio…)
  const mockQueue = [
    ['Luces de Neón', 'Los Pixeles', ['#06d6a0', '#118ab2']],
    ['Domingo en la Plaza', 'Ana Soler', ['#ffd166', '#ef476f']],
    ['Cassette', 'Banda de Prueba', ['#8338ec', '#3a86ff']],
    ['Ruta 68', 'Los Kilómetros', ['#fb5607', '#ffbe0b']],
    ['Noche de Arcade', 'Chiptune Club', ['#3a0ca3', '#4cc9f0']],
    ['Lluvia en Ñuñoa', 'Valentina Ríos', ['#2a9d8f', '#264653']],
  ].map(([title, artist, c]) => ({ uri: `spotify:track:${title}`, title, artist, cover: art(64, 64, c, '♪', 30), durationMs: 200000 }));
  let spState = {
    supported: true, running: true, playing: true, app: 'spotify', appName: 'Spotify', artist: 'Banda de Prueba', title: 'Canción para el menú', cover: art(300, 300, ['#f72585', '#4361ee'], '♪', 120),
    hasApi: true, progressMs: 71000, durationMs: 214000, at: Date.now(), shuffle: true, smartShuffle: false, repeat: 'context', liked: true,
    device: { id: 'pc', name: 'MI-PC', type: 'Computer', volume: 70, canVolume: true }, queue: mockQueue,
  };
  const spCbs = new Set();
  const gamesCbs = new Set();
  const hiddenCbs = new Set(); // Ajustes → Juegos → Juegos ocultos
  const emuCbs = new Set(); // Ajustes → Emuladores → Buscar juegos de otras consolas
  const mockHidden = []; // los que se ocultaron (con clic derecho → Ocultar)
  const MB_DEFAULT = { toggle: 'Control+Alt+B', lyrics: 'Control+Alt+L', play: 'Control+Alt+P', next: 'Control+Alt+Right', prev: 'Control+Alt+Left', like: 'Control+Alt+Up' };
  const mbKeys = { ...MB_DEFAULT };
  const barCbs = new Set();
  const mbOpts = { pos: 'tc', size: 'm' };
  const mbState = () => ({ on: true, when: 'siempre', ...mbOpts, whens: [['siempre', 'Siempre'], ['jugando', 'Solo al jugar']].map(([id, label]) => ({ id, label })), positions: [['tl', 'Arriba a la izquierda'], ['tc', 'Arriba al centro'], ['tr', 'Arriba a la derecha'], ['bl', 'Abajo a la izquierda'], ['bc', 'Abajo al centro'], ['br', 'Abajo a la derecha']].map(([id, label]) => ({ id, label })), sizes: [['s', 'Chica'], ['m', 'Normal'], ['l', 'Grande']].map(([id, label]) => ({ id, label })) });
  const winState = { mode: 'fullscreen', maximized: false };
  const winCbs = new Set();
  const dcState = {
    status: 'ok',
    channel: { id: '1', name: 'Juegos', guild: 'Los del curso' },
    members: [
      { id: '1', name: 'Cristóbal', avatar: art(128, 128, ['#5865f2', '#23272a'], 'C', 60), muted: false, deafened: false, speaking: true },
      { id: '2', name: 'Benja', avatar: art(128, 128, ['#ffb703', '#fb8500'], 'B', 60), muted: true, deafened: false, speaking: false },
      { id: '3', name: 'Feña', avatar: art(128, 128, ['#06d6a0', '#118ab2'], 'F', 60), muted: false, deafened: false, speaking: false },
    ],
  };
  const dcCbs = new Set();
  // Playlists de YouTube guardadas (Radio de YouTube)
  const ytPlaylists = [
    { id: 'PLmock1', title: 'Lo-fi para jugar', count: 120, cover: art(480, 360, ['#3a0ca3', '#4cc9f0'], '', 0) },
    { id: 'PLmock2', title: 'Bandas sonoras de juegos', count: 64, cover: art(480, 360, ['#fb5607', '#ffbe0b'], '', 0) },
  ];
  const mockCustom = {};

  const noop = () => () => {};
  let endedCb = null;
  window.mockNostalHub = {
    getState: async () => ({ games }),
    launch: async (id) => {
      console.log('[mock] lanzar', id);
      return { ok: true, tracking: true, startedAt: Date.now() - 25 * 60000 }; // (como si llevaras 25 minutos)
    },
    dismissPlaying: async () => {},
    openMenu: async () => console.log('[mock] menú'),
    getMenu: async () => mockMenu(),
    runMenu: async (id, value) => {
      const it = mockMenu().flatMap((s) => s.items).find((x) => x.id === id);
      console.log('[mock] opción', id, value);
      if (it && it.type === 'toggle') mockOpts[id] = value === undefined ? !it.value : !!value;
      if (it && it.type === 'choice') mockOpts[id] = value;
      if (it && it.type !== 'action') settingsCbs.forEach((cb) => cb(mockSettings()));
      if (id === 'open-stats' && window.NostalHubStats) window.NostalHubStats.open();
      if (/^setup-/.test(id)) window.NostalHubSetup && window.NostalHubSetup.open(id.slice(6));
      if (id === 'musicbar') setTimeout(() => barCbs.forEach((cb) => cb()), 50);
      if (id === 'hidden-games') setTimeout(() => hiddenCbs.forEach((cb) => cb()), 50);
      if (id === 'add-more') setTimeout(() => emuCbs.forEach((cb) => cb()), 50);
      return mockMenu();
    },
    // (las pruebas pueden mandar la lista de juegos de nuevo con __pushGames(), como hace la app real seguido)
    onGamesUpdated: (cb) => (gamesCbs.add(cb), () => gamesCbs.delete(cb)),
    __pushGames: () => gamesCbs.forEach((cb) => cb(games.map((g) => ({ ...g })))),
    __slowAch: 0, // ms que tardan los logros (como Steam la primera vez); lo cambian las pruebas
    // Logro recién ganado (las pruebas): queda ganado en la lista de todos los juegos, como lo marca main.js
    __achievement: (id) => {
      logrosNuevos.add(id);
      games.forEach((g) => achCbs.forEach((cb) => cb({ appId: g.appId, id, name: 'Logro de prueba' })));
    },
    onGameEnded: (cb) => ((endedCb = cb), () => {}),
    onToast: noop,
    getConsoleAssets: async (ids) => ({ assets: {}, last: 'wii' }),
    // Resumen de horas de prueba
    getStats: async (range, offset = 0) => {
      const DIA = 86400000;
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const lunes = new Date(hoy.getTime() - ((hoy.getDay() + 6) % 7) * DIA + offset * 7 * DIA);
      const labels = {
        week: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
        month: Array.from({ length: 30 }, (_, i) => String(i + 1)),
        year: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
        all: ['Oct', 'Nov'],
      }[range];
      const scale = { week: 5400, month: 4200, year: 90000, all: 180000 }[range];
      const largo = { week: DIA, month: DIA, year: 30 * DIA, all: 30 * DIA }[range];
      const inicio = range === 'week' ? lunes.getTime() : hoy.getTime() - 3 * largo;
      const horas = (i) => ((i * 7 + 3) % 5 === 0 ? 0 : Math.round(scale * (1 + ((i * 13) % 7))));
      // Logros de prueba: de los juegos más jugados, repartidos en la semana (el jueves, uno al 100 %)
      const porDia = [2, 0, 6, 4, 2, 3, 0];
      const tiers = ['oro', 'plata', 'bronce'];
      const achievements = [];
      if (range === 'week' && !offset)
        porDia.forEach((n, d) => {
          for (let k = 0; k < n; k++) {
            const g = games[(d + k) % 5];
            const a = fakeAch[(d * 3 + k) % fakeAch.length];
            achievements.push({ gameId: g.id, game: g.name, id: `a${d}-${k}`, name: a.name, icon: a.icon, percent: [4, 22, 60][(d + k) % 3], tier: tiers[(d + k) % 3], at: inicio + d * DIA + (20 + k) * 3600000 });
          }
        });
      const buckets = labels.map((label, i) => ({
        label,
        title: label,
        now: offset === 0 && i === 3,
        from: inicio + i * largo,
        to: inicio + (i + 1) * largo,
        sec: horas(i),
        prevSec: range === 'week' ? Math.round(scale * (1.2 + ((i * 5) % 4))) : null,
        achievements: achievements.filter((a) => a.at >= inicio + i * largo && a.at < inicio + (i + 1) * largo).length,
      }));
      const totalSec = buckets.reduce((n, b) => n + b.sec, 0);
      const share = [0.34, 0.22, 0.15, 0.11, 0.08, 0.05, 0.03, 0.02];
      const heat = Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => (h >= 19 ? Math.round(900 * (1 - Math.abs(h - 22) / 4) * (d === 2 || d === 3 ? 4 : 2)) : h >= 15 && d >= 5 ? 1200 : 0)));
      const cuenta = (t) => achievements.filter((a) => a.tier === t).length;
      return {
        ok: true,
        range,
        offset,
        title: { week: offset ? 'La semana pasada' : 'Esta semana', month: 'Noviembre 2026', year: '2026', all: 'Todo' }[range],
        words: { week: 'esta semana', month: 'este mes', year: 'este año', all: 'en total' }[range],
        from: inicio,
        to: inicio + labels.length * largo,
        canPrev: range !== 'all',
        canNext: offset < 0,
        hasAny: !window.mockStatsEmpty,
        totalSec,
        prevTotalSec: range === 'all' ? null : Math.round(totalSec * 0.85),
        sessions: 41,
        games: 8,
        days: buckets.filter((b) => b.sec).length,
        longest: { id: games[0].id, name: games[0].name, sec: Math.round(totalSec * 0.09), at: inicio + 2 * largo + 20 * 3600000 },
        top: share.map((k, i) => ({ id: games[i].id, name: games[i].name, sec: Math.round(totalSec * k), sessions: 8 - i, art: games[i].hero, last: Date.now() - (i * 2 + 0.2) * DIA, prevSec: i === 3 || i === 6 ? 0 : Math.round(totalSec * k * (i % 2 ? 1.15 : 0.8)), achievements: achievements.filter((a) => a.gameId === games[i].id).length })),
        buckets,
        heat,
        peakHour: 22,
        bestDay: { day: 'Miércoles', sec: buckets[2].sec },
        streak: { days: 5, today: true, last7: [true, true, false, true, true, true, true] },
        consoles: [
          { id: 'wii', sec: Math.round(totalSec * 0.38) },
          { id: 'ps2', sec: Math.round(totalSec * 0.24) },
          { id: 'x360', sec: Math.round(totalSec * 0.16) },
          { id: 'switch', sec: Math.round(totalSec * 0.12) },
          { id: 'ps4', sec: Math.round(totalSec * 0.06) },
        ],
        achievements,
        achCount: achievements.length,
        achPrevCount: range === 'all' ? null : Math.max(0, achievements.length - 6),
        achGames: new Set(achievements.map((a) => a.gameId)).size,
        tiers: { oro: cuenta('oro'), plata: cuenta('plata'), bronce: cuenta('bronce') },
        completed: achievements.length ? [{ id: games[3].id, name: games[3].name, at: inicio + 3 * DIA + 21 * 3600000 }] : [],
        achWeeks: [3, 7, 2, 0, 9, 5, 12, 6, 11, achievements.length].map((count, i) => ({ from: lunes.getTime() - (9 - i) * 7 * DIA, count, now: i === 9 && !offset })),
      };
    },
    // Historial: 7 días hasta hoy (o los 7 de antes), del más nuevo al más viejo
    getStatsHistory: async (offset = 0) => {
      const DIA = 86400000;
      const H = 3600000;
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const base = hoy.getTime() + offset * 7 * DIA;
      const NOMBRES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
      const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      const PLAN = [[[7.5, 9.1, 0, 2]], [[14.5, 16, 2, 3], [16.5, 18.2, 1, 2], [20.08, 22.6, 0, 3], [22.8, 23.98, 1, 0]], [], [[22, 23.5, 3, 1]], [[11, 12.2, 4, 0], [19, 19.9, 5, 0]], [[16, 18.5, 0, 1], [21, 23, 1, 0]], [[20, 21, 2, 0], [21.2, 23.45, 0, 2]]];
      const days = [];
      for (let i = 0; i < 7; i++) {
        const a = base - i * DIA;
        const d = new Date(a);
        const diff = Math.round((hoy.getTime() - a) / DIA);
        const sessions = (PLAN[days.length] || []).map(([x, y, j, l]) => ({ gameId: games[j].id, name: games[j].name, start: a + x * H, end: a + y * H, achievements: l }));
        days.push({
          from: a,
          label: diff === 0 ? 'Hoy' : diff === 1 ? 'Ayer' : NOMBRES[d.getDay()],
          date: `${CORTOS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`,
          long: `${NOMBRES[d.getDay()].toLowerCase()} ${d.getDate()}`,
          today: diff === 0,
          sec: Math.round(sessions.reduce((n, s) => n + s.end - s.start, 0) / 1000),
          games: new Set(sessions.map((s) => s.gameId)).size,
          achievements: sessions.reduce((n, s) => n + s.achievements, 0),
          sessions,
        });
      }
      return { ok: true, offset, title: offset ? 'Los 7 días anteriores' : 'Los últimos 7 días', canPrev: true, canNext: offset < 0, now: Date.now(), days };
    },
    // Ficha de un juego en el Resumen
    getGameStats: async (id) => {
      const H = 3600000;
      const i = Math.max(0, games.findIndex((g) => g.id === id));
      const meses = [0, 0, 2, 5, 9, 4, 0, 6, 12, 18, 14, 9.7].map((h) => h * (1 - i * 0.1));
      const nombres = ['Dic 2025', 'Ene 2026', 'Feb 2026', 'Mar 2026', 'Abr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Ago 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'];
      const ahora = Date.now();
      return {
        ok: true,
        id,
        totalSec: Math.round((79 - i * 7) * 3600),
        sessions: 64 - i * 5,
        first: new Date(2026, 2, 3).getTime(),
        last: ahora - 5 * H,
        months: meses.map((h, k) => ({ label: nombres[k], sec: Math.round(h * 3600) })),
        recent: [[0.2, 1.6], [1.1, 0.9], [2.1, 2.55], [2.3, 0.7]].map(([d, h]) => ({ start: ahora - d * 86400000 - h * H, end: ahora - d * 86400000 })),
        achDone: 13,
        achTotal: 18,
      };
    },
    onStats: noop,
    // Fotos del menú de cada consola (estilo Rueda): de prueba, solo la Wii
    captureConsoleMenu: async () => null,
    getConsolePreviews: async () => ({ wii: art(960, 540, ['#e9e9e9', '#bfe8f7'], 'Menú de la Wii', 60) }),
    getConsoleBackgrounds: async () => [
      { file: 'Atardecer.jpg', name: 'Atardecer', url: art(1920, 1080, ['#ff9a62', '#5b247a'], '', 0) },
      { file: 'Bosque.png', name: 'Bosque', url: art(1920, 1080, ['#0f9b8e', '#0b3d2e'], '', 0) },
    ],
    selectConsole: async () => {},
    setModelTilt: async () => {}, // girar el modelo 3D del selector (clic derecho)
    onShowSelector: noop,
    onConsolesUpdated: noop,
    quitApp: async () => console.log('[mock] salir'),
    open: async (w) => {
      console.log('[mock] abrir', w);
      if (['apikey', 'setup-steam'].includes(w) && window.NostalHubSetup) window.NostalHubSetup.open('steam');
      if (['discord', 'setup-discord'].includes(w) && window.NostalHubSetup) window.NostalHubSetup.open('discord');
    },
    getSetup: async () => ({ steam: { hasKey: false, foundUser: true, name: null }, discord: { clientId: '', hasSecret: false, state: { status: 'no-config' } }, youtube: { found: true, via: 'winget', playlists: ytPlaylists } }),
    saveRetro: async (user, key) => (user && key.trim().length >= 20 ? ((mockRetro = { connected: true, user }), { ok: true, user }) : { ok: false, message: 'Esa no parece la Web API Key.' }),
    disconnectRetro: async () => (mockRetro = { connected: false, user: null }),
    connectSpotify: async (clientId) => (clientId && clientId.trim().length >= 20 ? { ok: true } : { ok: false, message: 'Ese no parece el Client ID de tu app de Spotify.' }),
    disconnectSpotify: async () => ({ ok: true }),
    pathForFile: (file) => (file && file.name) || '', // en el navegador no hay rutas: solo el nombre
    saveSteamKey: async (k) => (/^[0-9a-f]{32}$/i.test(k.trim()) ? { ok: true, name: 'Cristóbal', warning: null } : { ok: false, message: 'La clave tiene 32 letras y números (de la A a la F y del 0 al 9). Revisa que la copiaste completa.' }),
    saveDiscord: async ({ id }) => (/^\d{15,22}$/.test(String(id).trim()) ? { ok: true, state: { status: 'authorizing' } } : { ok: false, message: 'El Client ID son solo números (unos 18 o 19). Está en OAuth2 → Client ID.' }),
    getGameCustom: async (id) => {
      const g = games.find((x) => x.id === id);
      if (!g) return null;
      const c = (mockCustom[id] = mockCustom[id] || {});
      const slot = (k, auto) => ({ custom: c[k] || null, customName: c[k] ? 'archivo.png' : null, auto: auto || null, isVideo: false });
      return {
        id, name: g.name, originalName: g.__orig || g.name, customName: g.__orig ? g.name : '', type: g.type, hidden: false, removable: g.type !== 'steam' && g.type !== 'emulator',
        slots: { tile: slot('tile', g.tile), hero: slot('hero', g.heroIsReal ? g.hero : null), logo: slot('logo', g.logo), video: slot('video'), model: slot('model'), cover: slot('cover', g.cover), bubble: slot('bubble', g.cover), square: slot('square'), thumb: slot('thumb'), icon0: slot('icon0', g.tile), music: slot('music') },
        description: { custom: c.desc || '', steam: g.description || '' },
      };
    },
    pickGameFile: async () => ({ ok: true, crop: { preview: art(1600, 900, ['#ffd166', '#ef476f'], '★', 300), source: 'prueba.png', ext: '.png' } }),
    cropGameFile: async (id, kind, bytes) => {
      window.mockLastCrop = { kind, bytes: bytes.length };
      (mockCustom[id] = mockCustom[id] || {})[kind] = art(600, 600, ['#ffd166', '#ef476f'], '★', 200);
      return { ok: true, info: await window.mockNostalHub.getGameCustom(id) };
    },
    pasteGameFile: async () => ({ ok: false, message: 'No hay una imagen copiada. En el navegador: clic derecho en la imagen → "Copiar imagen".' }),
    setGameFileFrom: async (id, kind, from) => {
      if (!(from && from.whole)) return window.mockNostalHub.pickGameFile(id, kind);
      (mockCustom[id] = mockCustom[id] || {})[kind] = art(600, 600, ['#ffd166', '#ef476f'], '★', 200);
      return { ok: true, info: await window.mockNostalHub.getGameCustom(id) };
    },
    clearGameFile: async (id, kind) => {
      if (mockCustom[id]) delete mockCustom[id][kind];
      return { ok: true, info: await window.mockNostalHub.getGameCustom(id) };
    },
    setGameDescription: async (id, text) => {
      (mockCustom[id] = mockCustom[id] || {}).desc = text;
      return { ok: true, info: await window.mockNostalHub.getGameCustom(id) };
    },
    openGameFolder: async (id) => console.log('[mock] carpeta', id),
    renameGame: async (id, text) => {
      const g = games.find((x) => x.id === id);
      if (!g) return { ok: false };
      const orig = g.__orig || g.name;
      const t = String(text || '').trim();
      if (!t || t === orig) (g.name = orig), delete g.__orig;
      else (g.__orig = orig), (g.name = t);
      window.mockNostalHub.__pushGames();
      return { ok: true, info: await window.mockNostalHub.getGameCustom(id) };
    },
    hideGame: async (id, on) => {
      const i = games.findIndex((x) => x.id === id);
      const h = mockHidden.findIndex((x) => x.id === id);
      if (on && i >= 0) mockHidden.push(games.splice(i, 1)[0]);
      else if (!on && h >= 0) games.push(mockHidden.splice(h, 1)[0]);
      else return { ok: false };
      window.mockNostalHub.__pushGames();
      return { ok: true, name: (on ? mockHidden[mockHidden.length - 1] : games[games.length - 1]).name };
    },
    removeGame: async (id) => {
      const i = games.findIndex((x) => x.id === id);
      if (i < 0) return { ok: false, message: 'No se encontró el juego.' };
      const [g] = games.splice(i, 1);
      window.mockNostalHub.__pushGames();
      return { ok: true, name: g.name };
    },
    // Capturas de Steam: 7 del primer juego (las pruebas), ninguna en los demás
    getScreenshots: async (id) => {
      if (id !== 'mock-0') return { status: 'none', list: [] };
      const pals = [['#ff9a8b', '#6a4c93'], ['#43cea2', '#185a9d'], ['#f7971e', '#ffd200'], ['#4568dc', '#b06ab3'], ['#56ab2f', '#a8e063'], ['#ee0979', '#ff6a00'], ['#1d976c', '#93f9b9']];
      return { status: 'ok', list: pals.map((p, i) => ({ url: art(1920, 1080, p, `Captura ${i + 1}`, 120), thumb: art(400, 225, p, `${i + 1}`, 90), time: Date.now() - i * 2 * 86400000 })) };
    },
    openScreenshotsFolder: async (id) => console.log('[mock] carpeta de capturas', id),
    getMoreEmulators: async () => [['gc', 'GameCube', 'Dolphin', 2], ['snes', 'SNES', 'RetroArch', 0], ['nes', 'NES', 'RetroArch', 0], ['n64', 'Nintendo 64', 'RetroArch', 0], ['gb', 'Game Boy', 'RetroArch', 0], ['gbc', 'Game Boy Color', 'RetroArch', 0]].map(([id, system, emulator, games]) => ({ id, system, emulator, games })),
    addMoreEmulator: async (id) => console.log('[mock] buscar juegos de', id),
    onEmulators: (cb) => (emuCbs.add(cb), () => emuCbs.delete(cb)),
    getHiddenGames: async () => mockHidden.map((g) => ({ id: g.id, name: g.name, uninstalled: false })),
    onHiddenGames: (cb) => (hiddenCbs.add(cb), () => hiddenCbs.delete(cb)),
    onNews: noop,
    __hiddenGames: () => hiddenCbs.forEach((cb) => cb()),
    readClipboard: async () => '0123456789ABCDEF0123456789ABCDEF',
    writeClipboard: async () => {},
    onSetup: noop,
    getSteamProfile: async () => ({ name: 'Cristóbal', avatar: art(184, 184, ['#6ab04c', '#30336b'], 'CM', 70), hasKey: true }),
    getFriends: async () => {
      const h = 3600 * 1000;
      const list = [
        { name: 'Borealis', state: 1, game: "Baldur's Gate 3" },
        { name: 'Agnt-P', state: 1 },
        { name: 'DonShelo', state: 1 },
        { name: 'eldiablo', state: 1 },
        { name: 'Javitoire!', state: 2 },
        { name: 'Xetumori', state: 1 },
        { name: 'Schoom', state: 3 },
        { name: 'Tito Calderon', state: 4 },
        { name: 'LuSu', state: 0, lastSeen: Date.now() - 2 * h },
        { name: 'Nati', state: 0, lastSeen: Date.now() - 26 * h },
        { name: 'Saonida', state: 0, lastSeen: Date.now() - 9 * 24 * h },
        { name: 'SPUB20', state: 0, lastSeen: Date.now() - 40 * 24 * h },
      ].map((f, i) => ({ id: String(76561198000000000 + i), avatar: null, game: null, lastSeen: null, url: null, ...f }));
      return { status: 'ok', list };
    },
    // Con sets (juego base + DLC + desafío), menos el juego 1001 (un solo set, como la mayoría)
    getAchievements: async (appId) => {
      if (window.mockNostalHub.__slowAch) await new Promise((r) => setTimeout(r, window.mockNostalHub.__slowAch));
      if (appId === '1003') return { status: 'none', list: [] };
      let list = appId === '1001' ? fakeAch : fakeAchSets; // el total es de todos los sets
      if (logrosNuevos.size) list = list.map((a) => (!a.done && logrosNuevos.has(a.id) ? { ...a, done: true, unlockTime: Date.now() } : a));
      return { status: 'ok', list, done: list.filter((a) => a.done).length, total: list.length };
    },
    getAchievementSummary: async () => ({ done: 213, total: 488, hasKey: true, perGame: { 1000: { done: 13, total: 18 }, 1001: { done: 40, total: 52 }, 1002: { done: 3, total: 30 }, 1005: { done: 22, total: 22 }, 1007: { done: 9, total: 41 } } }),
    onSteamSummary: noop,
    onSteamChanged: noop,
    onAchievement: (cb) => (achCbs.add(cb), () => achCbs.delete(cb)),
    spotifyWatch: async () => spState,
    spotifyControl: async (c, arg) => {
      const now = Date.now();
      const pos = spState.progressMs + (spState.playing ? now - spState.at : 0);
      if (c === 'toggle') spState = { ...spState, playing: !spState.playing, progressMs: pos, at: now };
      if (c === 'next' || c === 'skipto') {
        const n = c === 'skipto' ? Number(arg) || 0 : 0;
        const t = spState.queue[n] || { title: 'Siguiente canción', artist: 'Banda de Prueba' };
        spState = { ...spState, title: t.title, artist: t.artist, cover: t.cover || spState.cover, playing: true, progressMs: 0, at: now, queue: spState.queue.slice(n + 1), liked: false };
      }
      if (c === 'shuffle') spState = { ...spState, shuffle: !spState.shuffle, smartShuffle: false };
      if (c === 'repeat') spState = { ...spState, repeat: { off: 'context', context: 'track', track: 'off' }[spState.repeat] };
      if (c === 'like') spState = { ...spState, liked: !spState.liked };
      if (c === 'volume') spState = { ...spState, device: { ...spState.device, volume: Math.max(0, Math.min(100, arg && typeof arg === 'object' ? Number(arg.value) : spState.device.volume + Number(arg))) } };
      if (c === 'device') spState = { ...spState, device: { ...spState.device, id: arg, name: arg === 'phone' ? 'iPhone de Cristóbal' : 'MI-PC', type: arg === 'phone' ? 'Smartphone' : 'Computer' } };
      setTimeout(() => spCbs.forEach((cb) => cb(spState)), 200);
      return { ok: true };
    },
    // Playlists del panel de música (de prueba: las de Spotify) y la Radio de YouTube (src/radio.js)
    getPlaylists: async () => ({
      app: mockOpts.musicApp,
      status: 'ok',
      items:
        mockOpts.musicApp === 'youtube'
          ? ytPlaylists
          : [
              ['Para jugar', 54, ['#f72585', '#4361ee']],
              ['Chill de noche', 31, ['#06d6a0', '#118ab2']],
              ['Retro y chiptune', 88, ['#ffd166', '#ef476f']],
              ['Música de Zelda', 23, ['#8338ec', '#3a86ff']],
            ].map(([title, count, c], i) => ({ id: `spotify:playlist:${i}`, title, count, cover: art(300, 300, c, '', 0), owner: i === 3 ? 'Otro usuario' : 'Cristóbal', current: i === 0 })),
    }),
    playPlaylist: async () => ({ ok: true }),
    onPlaylists: noop,
    getRadioInfo: async () => ({ found: true, via: 'winget', playlists: ytPlaylists }),
    addYoutubePlaylist: async () => ({ ok: true, playlist: ytPlaylists[0] }),
    removeYoutubePlaylist: async () => ({ ok: true }),
    radioTerminal: async () => ({ ok: true }),
    // Agregar a la cola (de prueba): un enlace es un video; un texto, 3 resultados
    radioResolve: async (text) =>
      /^https?:/.test(text)
        ? { ok: true, kind: 'video', items: [{ id: 'mockvideo01', title: 'Banda de Prueba - Canción pegada (Official Video)', channel: 'Banda de Prueba', duration: 214 }] }
        : { ok: true, kind: 'search', items: [1, 2, 3].map((n) => ({ id: `mockbusca0${n}`, title: `${text} (resultado ${n})`, channel: ['Canal Uno', 'Canal Dos', 'Canal Tres'][n - 1], duration: 150 + n * 40 })) },
    radioEnqueue: async (items) => ({ ok: true, count: items.length, started: false }),
    spotifyDevices: async () => [
      { id: 'pc', name: 'MI-PC', type: 'Computer', active: spState.device.id === 'pc', volume: 70 },
      { id: 'phone', name: 'iPhone de Cristóbal', type: 'Smartphone', active: spState.device.id === 'phone', volume: 50 },
      { id: 'tv', name: 'Living', type: 'Speaker', active: false, volume: 40 },
    ],
    // Letra inventada (sincronizada: una línea cada 4 s; en el minuto 1:11 de la canción de prueba va en la séptima)
    getLyrics: async () => {
      const lines = ['Prendo la consola a medianoche', 'el menú me saluda con su luz', 'elijo un juego viejo de mi estante', 'y vuelve todo lo que fui', '', 'Suena la canción de la pantalla', 'cada logro brilla como ayer', 'no hay apuro, el tiempo se detiene', 'mientras cargo otra vez', '', 'Una partida más', 'una partida más', 'aunque sea tarde ya', 'una partida más'];
      return { status: 'ok', synced: lines.map((text, i) => ({ t: 47000 + i * 4000, text })), plain: lines.join('\n') };
    },
    onSpotify: (cb) => (spCbs.add(cb), () => spCbs.delete(cb)),
    // Atajos de la barra de música (los de verdad: src/barra-musica.js)
    getMusicBarKeys: async () => ({ keys: { ...mbKeys }, defaults: MB_DEFAULT, busy: [], actions: [['toggle', 'Mostrar u ocultar la barra (fija)'], ['lyrics', 'Con letra / sin letra'], ['play', 'Reproducir / pausar'], ['next', 'Canción siguiente'], ['prev', 'Canción anterior'], ['like', 'Me gusta']].map(([id, label]) => ({ id, label })) }),
    setMusicBarKey: async (id, acc) => {
      const v = acc == null ? MB_DEFAULT[id] : acc;
      const otro = Object.keys(mbKeys).find((k) => k !== id && mbKeys[k] === v);
      if (otro) return { ok: false, message: 'Ese atajo ya lo usa otra acción' };
      mbKeys[id] = v;
      return { ok: true, keys: { ...mbKeys } };
    },
    musicBarCapture: async () => true,
    getMusicBar: async () => mbState(),
    setMusicBar: async (key, value) => ((mbOpts[key] = value), mbState()),
    musicBarMove: async () => true,
    onMusicBar: (cb) => (barCbs.add(cb), () => barCbs.delete(cb)),
    onSpotifyWeb: () => () => {}, // la conexión directa con Spotify no cambia en el mock
    discordWatch: async () => dcState,
    discordAuthorize: async () => dcState,
    onDiscord: (cb) => (dcCbs.add(cb), () => dcCbs.delete(cb)),
    getSettings: async () => mockSettings(),
    onSettings: (cb) => (settingsCbs.push(cb), () => settingsCbs.splice(settingsCbs.indexOf(cb), 1)),
    // Ventana: en el navegador se puede probar la barra con mockNostalHub.__win('window')
    getWindowState: async () => ({ ...winState }),
    windowControl: async (a) => (a === 'maximize' && (winState.maximized = !winState.maximized), { ...winState }),
    onWindowState: (cb) => (winCbs.add(cb), () => winCbs.delete(cb)),
    windowDragStart: async () => {}, // mover la ventana arrastrando la barra (en el navegador no se mueve)
    windowDragMove: () => {},
    __win: (mode) => ((winState.mode = mode), winCbs.forEach((cb) => cb({ ...winState }))),
    getFreeSpace: async () => ({ bytes: 237004800000, drive: 'C:\\' }),
    _end: () => endedCb && endedCb({ reason: 'exited' }),
  };
})();
