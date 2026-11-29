// Datos de prueba compartidos por los 4 bocetos de los menús 2.0 (la misma información en los 4 estilos).
// Consolas: los nombres, años y colores reales de renderer/consoles.js. Nada de logos: un control genérico.
window.D = {
  hora: '10:00',
  ampm: 'AM',
  fecha: 'Jueves 15 de enero',
  marcada: 0,
  consolas: [
    { id: 'wii', nombre: 'Wii', empresa: 'Nintendo', anio: 2006, color: '#34bfed', frase: 'Tus juegos como canales, el reloj grande abajo y la música de cada canal.' },
    { id: 'ps2', nombre: 'PlayStation 2', empresa: 'Sony', anio: 2000, color: '#3d7bff', frase: 'Las torres de la tarjeta de memoria y el azul profundo.' },
    { id: 'x360', nombre: 'Xbox 360', empresa: 'Microsoft', anio: 2005, color: '#45b52a', frase: 'Las pestañas del dashboard y la Guía con el botón central.' },
    { id: 'ps3', nombre: 'PlayStation 3', empresa: 'Sony', anio: 2006, color: '#e8ecf2', frase: 'La barra cruzada, las ondas y los trofeos.' },
    { id: 'ps4', nombre: 'PlayStation 4', empresa: 'Sony', anio: 2013, color: '#4f8dff', frase: 'Una fila de juegos y el área de funciones arriba.' },
    { id: 'vita', nombre: 'PS Vita', empresa: 'Sony', anio: 2011, color: '#5ac8ff', frase: 'Burbujas en páginas y el LiveArea de cada juego.' },
    { id: 'switch', nombre: 'Nintendo Switch', empresa: 'Nintendo', anio: 2017, color: '#e60012', frase: 'Una fila de juegos cuadrados y los botones redondos.' },
    { id: '3ds', nombre: 'Nintendo 3DS', empresa: 'Nintendo', anio: 2011, color: '#29a8e0', frase: 'Dos pantallas, carpetas y el aviso de la luz azul.' },
    { id: 'xone', nombre: 'Xbox One', empresa: 'Microsoft', anio: 2013, color: '#2bb52b', frase: 'Mosaicos verdes y los pines de Inicio.' },
  ],
  ultimo: { nombre: 'Horizonte Perdido', cuando: 'hace 5 horas', horas: '24,3 h', colores: ['#f2709c', '#7b3fa0'] },
  recientes: [
    { nombre: 'Horizonte Perdido', horas: '24,3 h', colores: ['#f2709c', '#7b3fa0'] },
    { nombre: 'Neón Drift', horas: '22,6 h', colores: ['#00c6ff', '#0f3a8a'] },
    { nombre: 'Bosque de Faroles', horas: '21 h', colores: ['#6ee7a8', '#1f6b4f'] },
    { nombre: 'Cocina Caótica', horas: '19,4 h', colores: ['#ffb36b', '#c2412d'] },
  ],
  semana: { total: '28,5', mas: 'Horizonte Perdido', dias: [0.4, 0, 3.2, 6.1, 2.4, 1.6, 0], hoy: 3, letras: ['L', 'M', 'M', 'J', 'V', 'S', 'D'] },
  musica: { app: 'Spotify', titulo: 'Canción para el menú', artista: 'Banda de Prueba', avance: '1:11', total: '3:34', pct: 0.33, colores: ['#f72585', '#4361ee'] },
  amigos: {
    total: 8,
    lista: [
      { nombre: 'Borealis', estado: 'Jugando a Baldur\'s Gate 3', juega: true, color: '#7c6cff' },
      { nombre: 'Agnt-P', estado: 'En línea', color: '#ff8a4c' },
      { nombre: 'DonShelo', estado: 'En línea', color: '#2bb5a0' },
      { nombre: 'eldiablo', estado: 'En línea', color: '#e04f6a' },
    ],
  },
  grupo: { canal: 'Juegos', servidor: 'Los del curso', personas: [{ nombre: 'Cristóbal', habla: true, color: '#5865f2' }, { nombre: 'Benja', mudo: true, color: '#f2a03d' }, { nombre: 'Feña', color: '#2bb5a0' }] },
  logros: [
    { nombre: 'Maestro de la velocidad', juego: 'Neón Drift', cuando: 'hoy', rareza: 'Raro · 6 %', tipo: 'oro' },
    { nombre: 'Sin un rasguño', juego: 'Horizonte Perdido', cuando: 'ayer', rareza: '18 %', tipo: 'plata' },
    { nombre: 'Coleccionista incansable', juego: 'Cocina Caótica', cuando: 'lunes', rareza: '41 %', tipo: 'bronce' },
  ],
};

// Íconos simples (trazo del color del texto; sin marcas)
window.I = {
  pad: '<svg viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><path d="M14 4h36a12 12 0 0 1 11.6 9l2 9.6A9 9 0 0 1 48 29.4L44 25H20l-4 4.4A9 9 0 0 1 .4 22.6l2-9.6A12 12 0 0 1 14 4Z"/><path d="M16 12v10M11 17h10" stroke-linecap="round"/><circle cx="45" cy="13.5" r="2.6" fill="currentColor" stroke="none"/><circle cx="51" cy="19.5" r="2.6" fill="currentColor" stroke="none"/></svg>',
  musica: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M19 35V11l20-4v23"/><circle cx="14" cy="35" r="5.5" fill="currentColor"/><circle cx="34" cy="30" r="5.5" fill="currentColor"/></svg>',
  amigos: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><circle cx="18" cy="17" r="7"/><path d="M5 40c1.5-8 7-12 13-12s11.5 4 13 12"/><circle cx="34" cy="15" r="5.5"/><path d="M33 26c5 0 9 3.5 10 10"/></svg>',
  grupo: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/></svg>',
  trofeo: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"><path d="M14 6h20v12a10 10 0 0 1-20 0Z"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7M24 28v8M16 42h16M18 36h12v6H18z"/></svg>',
  resumen: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M10 40V26M20 40V12M30 40V20M40 40V30"/></svg>',
  ordenar: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 40V8M7 16l8-8 8 8M33 8v32M25 32l8 8 8-8"/></svg>',
  ajustes: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4"><circle cx="24" cy="24" r="6"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 48 48"><path d="M15 9l25 15-25 15Z" fill="currentColor"/></svg>',
  pausa: '<svg viewBox="0 0 48 48"><path d="M14 10h7v28h-7zM27 10h7v28h-7z" fill="currentColor"/></svg>',
  ant: '<svg viewBox="0 0 48 48"><path d="M14 10v28M38 10 18 24l20 14Z" fill="currentColor" stroke="currentColor" stroke-width="3"/></svg>',
  sig: '<svg viewBox="0 0 48 48"><path d="M34 10v28M10 10l20 14-20 14Z" fill="currentColor" stroke="currentColor" stroke-width="3"/></svg>',
  mic: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M18 6l24 24M30 36a13 13 0 0 1-18-12M24 37v6"/><path d="M30 20V12a6 6 0 0 0-11.6-2"/></svg>',
};
// Portada de prueba (degradado con una nota)
window.portada = (c) => `background: radial-gradient(circle at 72% 28%, rgba(255,255,255,0.35), transparent 45%), linear-gradient(135deg, ${c[0]}, ${c[1]});`;

// Nombres largos (para probar que la letra se achica sola)
D.recientes[2].nombre = 'Las Crónicas del Bosque de Faroles: Edición Completa';
D.musica.titulo = 'Canción para el menú (versión extendida en vivo)';

// Texto que se achica solo: cada elemento con class="fit" baja su letra hasta caber (sin bajar de data-min px, o el 55 %)
window.ajustar = (root = document) => {
  root.querySelectorAll('.fit').forEach((el) => {
    el.style.fontSize = '';
    const base = parseFloat(getComputedStyle(el).fontSize);
    const min = Number(el.dataset.min) || Math.round(base * 0.55);
    let size = base;
    el.style.whiteSpace = 'nowrap';
    while (el.scrollWidth > el.clientWidth + 1 && size > min) {
      size -= 1;
      el.style.fontSize = `${size}px`;
    }
    if (el.scrollWidth > el.clientWidth + 1) (el.style.overflow = 'hidden'), (el.style.textOverflow = 'ellipsis');
  });
};

// Flechas: cambian la consola marcada y avisan (cada boceto anima a su manera). ↑ ↓ en el Dial, ← → en los demás.
window.navegar = (alCambiar, teclas = ['ArrowLeft', 'ArrowRight']) => {
  window.addEventListener('keydown', (e) => {
    const i = teclas.indexOf(e.key);
    if (i < 0) return;
    e.preventDefault();
    const antes = D.marcada;
    D.marcada = (D.marcada + (i === 0 ? -1 : 1) + D.consolas.length) % D.consolas.length;
    alCambiar(antes, D.marcada, i === 0 ? -1 : 1);
  });
};
window.quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
