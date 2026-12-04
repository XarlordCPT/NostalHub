/* Tema PS4: menú principal (últimos juegos + Biblioteca), fila de funciones, menú rápido,
   biblioteca, ficha del juego, trofeos (logros de Steam), grupo (canal de voz de Discord) y ajustes.
   Se registra en window.Themes.ps4 y el selector de consolas lo monta/desmonta. */
(() => {
  // ---------- Íconos (dibujos propios, trazo blanco) ----------
  const I = {
    bag: '<path d="M9 16h30l-3 25H12Z"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/>',
    chat: '<path d="M8 10h32v20H22l-9 8v-8H8Z"/><path d="M15 18h18M15 23h12"/>',
    people: '<circle cx="18" cy="16" r="6"/><path d="M6 39c0-8 5-12 12-12s12 4 12 12"/><circle cx="33" cy="18" r="5"/><path d="M31 27c7 0 11 4 11 11"/>',
    headset: '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/><path d="M40 40c0 4-5 6-12 6"/>',
    person: '<circle cx="24" cy="15" r="7"/><path d="M10 41c0-9 6-14 14-14s14 5 14 14"/>',
    trophy: '<path d="M16 8h16v10a8 8 0 0 1-16 0Z"/><path d="M16 11H9v3a6 6 0 0 0 7 6M32 11h7v3a6 6 0 0 1-7 6"/><path d="M24 26v8M17 40h14M19 34h10v6H19z"/>',
    toolbox: '<rect x="6" y="18" width="36" height="22" rx="2"/><path d="M18 18v-5h12v5M6 27h36M21 25v5h6v-5"/>',
    power: '<path d="M16 12a15 15 0 1 0 16 0"/><path d="M24 6v17"/>',
    speaker: '<path d="M8 19h8l10-8v26l-10-8H8Z"/><path d="M32 18a8 8 0 0 1 0 12M36 13a14 14 0 0 1 0 22"/>',
    music: '<path d="M19 35V11l20-4v23"/><circle cx="14" cy="35" r="5.5" fill="currentColor"/><circle cx="34" cy="30" r="5.5" fill="currentColor"/>',
    dice: '<rect x="8" y="8" width="32" height="32" rx="7"/><circle cx="17" cy="17" r="2.4" fill="currentColor"/><circle cx="31" cy="17" r="2.4" fill="currentColor"/><circle cx="24" cy="24" r="2.4" fill="currentColor"/><circle cx="17" cy="31" r="2.4" fill="currentColor"/><circle cx="31" cy="31" r="2.4" fill="currentColor"/>',
    swap: '<path d="M8 17h30l-7-7M40 31H10l7 7"/>',
    grid: '<rect x="7" y="7" width="15" height="15"/><rect x="26" y="7" width="15" height="15"/><rect x="7" y="26" width="15" height="15"/><rect x="26" y="26" width="15" height="15"/>',
    search: '<circle cx="20" cy="20" r="12"/><path d="M29 29l12 12"/>',
    pad: '<path d="M14 15h20c6 0 9 4 10 10l1 6c1 6-5 9-9 5l-5-5H17l-5 5c-4 4-10 1-9-5l1-6c1-6 4-10 10-10Z"/><path d="M15 22v7M11.5 25.5h7"/><circle cx="32" cy="23" r="1.6" fill="currentColor"/><circle cx="36" cy="27" r="1.6" fill="currentColor"/>',
    apps: '<rect x="6" y="6" width="16" height="16" rx="3"/><rect x="26" y="6" width="16" height="16" rx="3"/><rect x="6" y="26" width="16" height="16" rx="3"/><path d="M34 26v16M26 34h16"/>',
    clock: '<circle cx="24" cy="24" r="17"/><path d="M24 13v12l8 5"/>',
    gear: '<circle cx="24" cy="24" r="6"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M10.6 37.4l4.2-4.2M33.2 14.8l4.2-4.2"/><circle cx="24" cy="24" r="12"/>',
    screen: '<rect x="5" y="8" width="38" height="25" rx="2"/><path d="M18 41h12M24 33v8"/>',
    folder: '<path d="M5 13h14l4 4h20v22H5Z"/><path d="M5 21h38"/>',
    image: '<rect x="5" y="8" width="38" height="32" rx="3"/><circle cx="16" cy="18" r="4"/><path d="M5 34l11-10 9 8 6-5 12 10"/>',
    play: '<path d="M15 9l25 15-25 15Z" fill="currentColor"/>',
    pause: '<path d="M14 10h7v28h-7zM27 10h7v28h-7z" fill="currentColor"/>',
    prev: '<path d="M14 10v28M38 10 18 24l20 14Z" fill="currentColor"/>',
    next: '<path d="M34 10v28M10 10l20 14-20 14Z" fill="currentColor"/>',
    micOff: '<rect x="18" y="6" width="12" height="22" rx="6"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M8 8l32 32"/>',
    deaf: '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/><path d="M6 6l36 36"/>',
    down: '<path d="M24 8v28M13 26l11 11 11-11"/>',
    check: '<path d="M10 25l9 9 19-20"/>',
    rest: '<path d="M30 8a16 16 0 1 0 10 26A13 13 0 0 1 30 8Z"/>',
    restart: '<path d="M38 24a14 14 0 1 1-4-10"/><path d="M36 6v9h-9"/>',
  };
  const icon = (name, cls = '') =>
    `<svg class="p4-ic ${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${I[name] || ''}</svg>`;

  // Ondas del fondo (dos vueltas para que el movimiento sea continuo)
  function wave(y, amp, len, n = 8) {
    let d = `M0 ${y}`;
    for (let i = 0; i < n; i++) {
      const x = i * len;
      d += ` C${x + len / 3} ${y - amp} ${x + (2 * len) / 3} ${y + amp} ${x + len} ${y}`;
    }
    return d;
  }
  const WAVES = `
<svg class="p4-waves" viewBox="0 0 3840 1080" preserveAspectRatio="none" aria-hidden="true">
  <path class="band" d="${wave(640, 120, 960, 4)} V1080 H0 Z" />
  <path class="band b2" d="${wave(760, 90, 640, 6)} V1080 H0 Z" />
  <path class="line l1" d="${wave(600, 140, 960, 4)}" />
  <path class="line l2" d="${wave(690, 80, 768, 5)}" />
  <path class="line l3" d="${wave(820, 110, 1280, 3)}" />
</svg>`;

  const FUNCS = [
    { id: 'store', label: 'Tienda', icon: 'bag' },
    { id: 'friends', label: 'Amigos', icon: 'people' },
    { id: 'party', label: 'Grupo', icon: 'headset' },
    { id: 'profile', label: 'Perfil', icon: 'person' },
    { id: 'trophies', label: 'Trofeos', icon: 'trophy' },
    { id: 'settings', label: 'Ajustes', icon: 'toolbox' },
    { id: 'power', label: 'Energía', icon: 'power' },
  ];

  const MARKUP = `
<div class="p4-bg">${WAVES}<div class="p4-wall"></div></div>
<div class="p4-art"><div class="p4-art-img"></div><div class="p4-art-img"></div><div class="p4-art-shade"></div></div>

<header class="p4-status">
  <div class="p4-st-left">
    <span class="p4-st-music" hidden>${icon('music')}<span class="t"></span></span>
  </div>
  <div class="p4-st-mid">
    <span class="p4-st-party" hidden>${icon('headset')}<b></b></span>
    <span class="p4-st-user"><span class="p4-av"><img alt="" hidden /></span><span class="n">—</span></span>
    <span class="p4-st-troph">${icon('trophy')}<b>—</b></span>
  </div>
  <div class="p4-st-clock"></div>
</header>

<section class="p4-home">
  <div class="p4-func">
    <div class="p4-func-row">${FUNCS.map((f, i) => `<button class="p4-fn" data-i="${i}">${icon(f.icon)}<span>${f.label}</span></button>`).join('')}</div>
  </div>
  <div class="p4-row"></div>
  <div class="p4-row-label"></div>
  <div class="p4-teaser"></div>
</section>

<!-- Ficha del juego (la "información" que aparece al bajar) -->
<section class="p4-screen p4-game" hidden>
  <div class="p4g-title"></div>
  <div class="p4g-meta"></div>
  <div class="p4g-actions">
    <button class="p4-btn" data-g="start">${icon('play')}<span>Iniciar</span></button>
    <button class="p4-btn" data-g="troph">${icon('trophy')}<span>Trofeos</span></button>
  </div>
  <div class="p4g-panels">
    <div class="p4-panel p4g-about"><div class="p4-panel-h">Información</div><div class="p4g-desc"></div></div>
    <div class="p4-panel p4g-tp"><div class="p4-panel-h">Trofeos</div><div class="p4g-tp-body"></div></div>
  </div>
</section>

<!-- Biblioteca -->
<section class="p4-screen p4-lib" hidden>
  <div class="p4-title">Biblioteca</div>
  <div class="p4l-side"></div>
  <div class="p4l-main">
    <div class="p4l-top">
      <div class="p4l-search" hidden>${icon('search')}<input type="text" placeholder="Escribe para buscar" spellcheck="false" /></div>
      <button class="p4l-sort"></button>
    </div>
    <div class="p4l-section"></div>
    <div class="p4l-viewport"><div class="p4l-grid"></div></div>
  </div>
</section>

<!-- Trofeos -->
<section class="p4-screen p4-troph" hidden>
  <div class="p4-title">Trofeos</div>
  <div class="p4t-card">
    <span class="p4-av big"><img alt="" hidden /></span>
    <div class="p4t-who"><div class="p4t-name"></div><div class="p4t-sum"></div><div class="p4-bar"><i></i></div></div>
  </div>
  <div class="p4t-head"></div>
  <div class="p4t-viewport"><div class="p4t-list"></div></div>
  <div class="p4t-msg" hidden></div>
</section>

<!-- Grupo (canal de voz de Discord) -->
<section class="p4-screen p4-party" hidden>
  <div class="p4-title">Grupo</div>
  <div class="p4p-body"></div>
</section>

<!-- Amigos (de Steam) -->
<section class="p4-screen p4-friends" hidden>
  <div class="p4-title">Amigos</div>
  <div class="p4f-count"></div>
  <div class="p4f-viewport"><div class="p4f-list"></div></div>
  <div class="p4f-detail"></div>
  <div class="p4f-msg" hidden></div>
</section>

<!-- Ajustes -->
<section class="p4-screen p4-set" hidden>
  <div class="p4-title">Ajustes</div>
  <div class="p4s-list"></div>
  <div class="p4s-desc"></div>
</section>

<!-- Jugando -->
<section class="p4-playing" hidden>
  <div class="p4-play-card">
    <div class="p4-play-art"></div>
    <div class="p4-play-info">
      <div class="p4-play-label">Jugando a</div>
      <div class="p4-play-name"></div>
      <div class="p4-play-time">0:00</div>
      ${window.NostalHubUtil.clockHtml()}
      <button class="p4-btn sel" data-p="stop">${icon('swap')}<span>Volver al menú</span></button>
    </div>
  </div>
</section>

<!-- Menú rápido -->
<div class="p4-qm" hidden>
  <div class="p4-qm-panel">
    <div class="p4-qm-title">Menú rápido</div>
    <div class="p4-qm-cols">
      <div class="p4-qm-list"></div>
      <div class="p4-qm-sub"></div>
    </div>
    <div class="p4-qm-foot"><span class="p4-av"><img alt="" hidden /></span><span class="n"></span></div>
  </div>
</div>

<!-- Ventanitas (energía, elegir una opción) -->
<div class="p4-pop" hidden>
  <div class="p4-pop-box"><div class="p4-pop-title"></div><div class="p4-pop-list"></div></div>
</div>

<footer class="p4-foot">
  <button class="p4-qm-btn p4-home-sort" title="Ordenar el inicio (tecla O)"><span class="p4-key">O</span><span class="t"></span></button>
  <button class="p4-qm-btn"><span class="p4-key">P</span><span>Menú rápido</span></button>
</footer>
`;

  const S = 205; // tamaño de los cuadros
  const L = 340; // cuadro elegido
  const GAP = 10;
  const ROW_Y = 215;
  const LIB_COLS = 4;
  const LIB_ROW_H = 158;
  const LIB_VIEW_H = 760;
  const U = window.NostalHubUtil;
  const esc = U.escapeHtml;
  const { wait, pad2 } = U;

  window.Themes = window.Themes || {};
  window.Themes.ps4 = { mount };

  // root: contenedor del tema. ctx: { api, stage, stageRect, toast, openSelector, sound }
  // El tema va separado por pantallas (una función cada una, más abajo). Todas reciben `p4`, que tiene lo que es de
  // todas (en qué pantalla se está y las anteriores, los juegos, el juego de la ficha, el perfil, el resumen de
  // logros, la música, Discord, las opciones) y las otras pantallas (p4.inicio, p4.ficha, p4.biblioteca, p4.rapido…).
  // Lo de una sola pantalla queda en su función.
  function mount(root, ctx) {
    root.innerHTML = MARKUP;
    const api = ctx.api;
    const $ = (sel) => root.querySelector(sel);
    const $$ = (sel) => [...root.querySelectorAll(sel)];
    const call = (fn, ...a) => (typeof api[fn] === 'function' ? api[fn](...a) : Promise.resolve(null));
    const p4 = {
      root,
      ctx,
      api,
      $,
      $$,
      call,
      view: 'home', // home | func | game | library | trophies | friends | party | settings | playing
      stack: [], // pantallas anteriores, para volver
      games: [],
      current: null, // juego de la ficha
      profile: { name: 'Jugador', avatar: null },
      summary: { done: 0, total: 0, perGame: {}, hasKey: false },
      spotify: null,
      discord: { status: 'off', channel: null, members: [] },
      menuModel: [],
      wall: null, // fondo propio (lo pone fondo())
    };
    const offs = [];

    // ---------- Pantallas (biblioteca, ficha, trofeos, grupo, ajustes) ----------
    function showScreen(name) {
      if (p4.view !== name) p4.stack.push(p4.view);
      p4.view = name;
      root.classList.toggle('in-screen', true);
      root.classList.remove('in-func');
      $$('.p4-screen').forEach((s) => {
        const on = s.classList.contains(`p4-${name === 'library' ? 'lib' : name === 'trophies' ? 'troph' : name === 'settings' ? 'set' : name}`);
        s.hidden = !on;
        if (on) {
          s.classList.remove('enter');
          s.offsetWidth;
          s.classList.add('enter');
        }
      });
    }
    function back() {
      const prev = p4.stack.pop() || 'home';
      $$('.p4-screen').forEach((s) => (s.hidden = true));
      p4.view = prev;
      if (prev === 'home' || prev === 'func') {
        root.classList.remove('in-screen');
        if (prev === 'func') p4.inicio.openFunc();
        else p4.inicio.repaintRow();
      } else {
        showScreenAgain(prev);
      }
    }
    function showScreenAgain(name) {
      p4.view = name;
      const cls = { library: 'lib', trophies: 'troph', settings: 'set' }[name] || name;
      const s = $(`.p4-${cls}`);
      if (s) s.hidden = false;
      if (name === 'game' && p4.current) p4.fondo.setArt(p4.current.hero || p4.current.tile, true);
      if (name === 'library') {
        p4.fondo.setArt(null);
        p4.biblioteca.paint();
      }
    }
    p4.showScreen = showScreen;
    p4.back = back;

    p4.jugando = pantallaJugando(p4);
    p4.fondo = fondo(p4);
    p4.barra = barraSuperior(p4);
    p4.inicio = pantallaInicio(p4);
    p4.ficha = pantallaFicha(p4);
    p4.biblioteca = pantallaBiblioteca(p4);
    p4.trofeos = pantallaTrofeos(p4);
    p4.amigos = pantallaAmigos(p4);
    p4.grupo = pantallaGrupo(p4);
    p4.ajustes = pantallaAjustes(p4);
    p4.ventanita = ventanita(p4);
    p4.rapido = menuRapido(p4);

    let doneKey = ''; // juegos al 100 % (si cambia, se redibujan los cuadros con su platino)
    async function loadSummary(s) {
      p4.summary = s || (await call('getAchievementSummary')) || p4.summary;
      const k = U.completeKey(p4.summary);
      if (k !== doneKey) {
        doneKey = k;
        setGames(p4.games);
      }
      $('.p4-st-troph b').textContent = p4.summary.hasKey ? String(p4.summary.done || 0) : '—';
      p4.inicio.summaryChanged();
      if (p4.current && p4.view === 'game') p4.ficha.paintTrophies(p4.current);
    }

    // ---------- Spotify (barra superior y menú rápido) ----------
    function renderSpotify(s) {
      p4.spotify = s || p4.spotify;
      const st = p4.spotify || {};
      const on = st.running && st.playing && st.title;
      $('.p4-st-music').hidden = !on;
      if (on) $('.p4-st-music .t').textContent = `${st.title}${st.artist ? ` · ${st.artist}` : ''}`;
      p4.rapido.refresh('music');
    }
    p4.renderSpotify = renderSpotify;

    // ---------- Teclado ----------
    function onKey(e) {
      const k = e.key;
      if (k === 'Enter' || k === ' ') e.preventDefault();
      if (p4.biblioteca.typing()) return;
      if (p4.ventanita.isOpen()) return p4.ventanita.key(k);
      if (p4.rapido.isOpen()) return p4.rapido.key(k);
      if ((k === 'p' || k === 'P') && p4.view !== 'playing') return p4.rapido.open();
      switch (p4.view) {
        case 'home':
          p4.inicio.key(k);
          break;
        case 'func':
          p4.inicio.funcKey(k);
          break;
        case 'game':
          p4.ficha.key(k);
          break;
        case 'library':
          p4.biblioteca.key(k);
          break;
        case 'trophies':
          p4.trofeos.key(k);
          break;
        case 'party':
          p4.grupo.key(k);
          break;
        case 'friends':
          p4.amigos.key(k);
          break;
        case 'settings':
          p4.ajustes.key(k);
          break;
        case 'playing':
          p4.jugando.key(k);
          break;
        default:
          break;
      }
    }
    window.addEventListener('keydown', onKey);

    // ---------- Datos ----------
    function setGames(list) {
      p4.games = list || [];
      if (p4.current) p4.current = p4.games.find((g) => g.id === p4.current.id) || p4.current;
      if (p4.wall.value.startsWith('game:')) p4.fondo.applyWall(); // el arte del juego elegido como fondo
      p4.inicio.renderRow();
      if (p4.view === 'library') p4.biblioteca.paint();
      if (p4.current && p4.view === 'game') {
        $('.p4g-meta').textContent = [typeLabel(p4.current), U.hours(p4.current.playtimeMin), p4.current.lastPlayed ? `Jugado ${U.ago(p4.current.lastPlayed)}` : ''].filter(Boolean).join('   ·   ');
        p4.ficha.paintTrophies(p4.current);
      }
    }
    offs.push(api.onGamesUpdated(setGames));
    offs.push(api.onGameEnded(({ reason }) => p4.jugando.end(reason)));
    if (api.onSpotify) offs.push(api.onSpotify(renderSpotify));
    if (api.onDiscord) offs.push(api.onDiscord((d) => p4.grupo.renderDiscord(d)));
    if (api.onSteamSummary) offs.push(api.onSteamSummary((s) => loadSummary(s)));
    if (api.onSteamChanged)
      offs.push(
        api.onSteamChanged(() => {
          p4.barra.loadProfile();
          loadSummary();
        })
      );

    call('spotifyWatch', true).then((s) => s && p4.renderSpotify(s));
    call('discordWatch', true).then((s) => s && p4.grupo.renderDiscord(s));
    p4.barra.loadProfile();
    loadSummary();
    p4.inicio.paintFunc();
    api.getState().then((st) => {
      setGames(st.games);
      root.classList.add('intro');
      setTimeout(() => root.classList.remove('intro'), 1400);
    });

    // Un logro recién ganado con la lista de logros de ese juego abierta: se vuelve a pedir (U.onNewAchievement)
    const offLogro = U.onNewAchievement(api, () => p4.trofeos.vivo(), () => p4.trofeos.recargar());
    return {
      unmount() {
        offLogro();
        p4.jugando.dispose();
        p4.barra.dispose();
        window.removeEventListener('keydown', onKey);
        p4.amigos.dispose();
        offs.forEach((off) => off && off());
        call('spotifyWatch', false);
        call('discordWatch', false);
        document.body.classList.remove('playing');
        root.classList.remove('in-func', 'in-screen', 'is-playing', 'intro', 'art-strong');
        root.innerHTML = '';
      },
    };
  }

  // Logros de un juego según el resumen ({ done, total }), o nada
  function trophiesOf(p4, g) {
    return (g && g.appId && p4.summary.perGame && p4.summary.perGame[g.appId]) || null;
  }
  function typeLabel(g) {
    return { steam: 'Steam', exe: 'Programa', shortcut: 'Acceso directo', url: 'Otro launcher', minecraft: 'Launcher de Minecraft', emulator: 'Emulador', riot: 'Riot Games' }[g.type] || '';
  }
  function tileArt(p4, g, big = false) {
    // Cuadro del juego: su fondo + el logo encima (o su imagen tal cual si es personalizada)
    const el = document.createElement('div');
    el.className = 'p4-tart';
    const bg = g.tileIsCustom ? g.tile : g.hero || g.tile || g.cover;
    if (bg) U.stillBackground(el, bg); // si es animada, su primer cuadro: solo se anima el juego marcado
    if (!g.tileIsCustom) {
      if (g.logo) {
        const img = document.createElement('img');
        img.src = g.logo;
        img.alt = '';
        el.appendChild(img);
      } else if (!g.heroIsReal || !bg) {
        const t = document.createElement('div');
        t.className = 'p4-tart-name';
        t.textContent = g.name;
        t.style.fontSize = `${big ? 44 : 30}px`;
        el.appendChild(t);
      }
    }
    // Juego al 100 %: trofeo de platino en la esquina
    if (U.isComplete(trophiesOf(p4, g))) el.insertAdjacentHTML('beforeend', U.completeBadge('platinum', 'on-icon'));
    return el;
  }

  // ---------- Fondo: el arte del juego (se cruza suavemente) y el fondo propio (Ajustes → Temas) ----------
  function fondo(p4) {
    const { $, $$, api, root } = p4;
    const artImgs = $$('.p4-art-img');
    let artFront = 0;
    let artUrl = null;
    // ---------- Fondo propio (Ajustes → Temas): una imagen tuya o el arte de un juego, en vez del azul con ondas ----------
    p4.wall = U.wallpaper(api, 'ps4');
    function applyWall(v = p4.wall.value) {
      const url = p4.wall.url(p4.games, v);
      $('.p4-wall').style.backgroundImage = url ? `url("${url}")` : '';
      root.classList.toggle('has-wall', !!url);
    }
    p4.wall.load().then(() => applyWall());
    // Sección "Temas" de Ajustes (solo de la PS4; las demás opciones vienen de main.js)
    function withThemes(model) {
      const items = [
        {
          id: 'p4-wall',
          type: 'choice',
          local: true,
          label: 'Fondo',
          desc: 'Una imagen tuya (de la carpeta de fondos) o el arte de uno de tus juegos, como los temas de la PS4.',
          value: p4.wall.value,
          options: p4.wall.choices(p4.games).map((c) => ({ value: c.value, label: c.group === 'games' ? `Juego: ${c.label}` : c.label, short: c.label })),
          set: (v) => (p4.wall.set(v), applyWall()),
        },
        { id: 'p4-wall-folder', type: 'action', local: true, label: 'Abrir carpeta de fondos', desc: 'Pon aquí tus imágenes (JPG o PNG, ideal 1920×1080) y después elígelas en Fondo.', run: () => p4.wall.openFolder() },
      ];
      return [{ id: 'themes', title: 'Temas', items }, ...(model || []).filter((s) => s.id !== 'themes')];
    }

    // Si el arte es animado: primero su cuadro fijo, y se anima si te quedas un momento en ese juego (moverse rápido por
    // juegos con fondo animado trababa la pantalla, como pasaba en la Wii)
    function setArt(url, strong = false) {
      root.classList.toggle('art-strong', !!url && strong);
      if (url === artUrl) return;
      artUrl = url;
      const next = artImgs[1 - artFront];
      U.stillBackground(next, url);
      U.liveBackground(U.isAnimatedUrl(url) ? next : null, 'ps4-arte', 700); // se anima si te quedas 0,7 s en el juego
      next.classList.toggle('on', !!url);
      artImgs[artFront].classList.remove('on');
      artFront = 1 - artFront;
    }
    return { setArt, applyWall, withThemes };
  }

  // ---------- Barra superior: la hora y tu perfil ----------
  function barraSuperior(p4) {
    const { $, $$, call } = p4;
    function tickClock() {
      const d = new Date();
      $('.p4-st-clock').textContent = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }
    tickClock();
    const clockTimer = setInterval(tickClock, 10000);

    function paintAvatar(el) {
      const img = el.querySelector('img');
      img.hidden = !p4.profile.avatar;
      if (p4.profile.avatar) img.src = p4.profile.avatar;
      el.classList.toggle('empty', !p4.profile.avatar);
      el.dataset.letter = (p4.profile.name || '?').charAt(0).toUpperCase();
    }
    async function loadProfile() {
      p4.profile = (await call('getSteamProfile')) || p4.profile;
      $$('.p4-av').forEach(paintAvatar);
      $('.p4-st-user .n').textContent = p4.profile.name || 'Jugador';
      $('.p4-qm-foot .n').textContent = p4.profile.name || 'Jugador';
      $('.p4t-name').textContent = p4.profile.name || 'Jugador';
    }
    return { paintAvatar, loadProfile, dispose: () => clearInterval(clockTimer) };
  }

  // ---------- Inicio: la fila de juegos, lo que se asoma abajo y la fila de funciones (al subir) ----------
  function pantallaInicio(p4) {
    const { $, $$, ctx, root, call } = p4;
    let rowSel = 0;
    let funcSel = 4;
    // ---------- Datos de cada juego ----------
    // Juegos del inicio: los 5 primeros según el orden elegido (tecla O / △ en el inicio)
    const homeOrder = U.gameOrder('ps4', { def: 'recent' });
    function recentGames() {
      return homeOrder.apply(p4.games, p4.summary).slice(0, 5);
    }
    function homeSortMenu() {
      p4.ventanita.open('Ordenar el inicio', homeOrder.sorts.map((s) => ({ label: s.label, on: s.id === homeOrder.mode, run: () => setHomeSort(s.id) })));
    }
    function setHomeSort(m) {
      homeOrder.set(m);
      rowSel = 0;
      renderRow();
      paintHomeSort();
    }
    function paintHomeSort() {
      $('.p4-home-sort .t').textContent = `Ordenar: ${homeOrder.label()}`;
    }
    $('.p4-home-sort').addEventListener('click', () => p4.view === 'home' && homeSortMenu());
    paintHomeSort();
    // ---------- Menú principal: fila de juegos ----------
    let rowItems = []; // { type: 'game' | 'library', game }
    function renderRow() {
      const row = $('.p4-row');
      row.innerHTML = '';
      rowItems = [...recentGames().map((g) => ({ type: 'game', game: g })), { type: 'library' }];
      rowItems.forEach((it, i) => {
        const t = document.createElement('button');
        t.className = `p4-tile ${it.type}`;
        t.dataset.i = i;
        if (it.type === 'game') t.dataset.gameId = it.game.id; // clic derecho → cambiar imágenes
        const face = document.createElement('div');
        face.className = 'p4-tface';
        if (it.type === 'game') face.appendChild(tileArt(p4, it.game));
        else face.innerHTML = `<div class="p4-lib-ic">${icon('grid')}<span>Biblioteca</span></div>`;
        const strip = document.createElement('div');
        strip.className = 'p4-tstrip';
        strip.innerHTML = it.type === 'game' ? `${icon('play')}<span>Iniciar</span>` : `${icon('down')}<span>Abrir</span>`;
        t.append(face, strip);
        // Con el mouse no se elige al pasar por encima: la fila se corre y elegiría otro cuadro sin querer
        // Con el mouse: un clic lo elige; con el cuadro ya elegido, clic en "Iniciar" = jugar y clic en la imagen = ver la ficha
        t.addEventListener('click', (e) => {
          if (p4.view !== 'home') return;
          if (i !== rowSel) return setRow(i);
          if (it.type === 'library') return p4.biblioteca.open();
          if (e.target.closest('.p4-tstrip')) p4.jugando.start(it.game);
          else p4.ficha.open(it.game);
        });
        row.appendChild(t);
      });
      setRow(Math.min(rowSel, rowItems.length - 1), false);
    }

    function setRow(i, animate = true) {
      rowSel = Math.max(0, Math.min(rowItems.length - 1, i));
      const selX = rowSel === 0 ? 80 : 290;
      $$('.p4-tile').forEach((t) => {
        const j = Number(t.dataset.i);
        let x;
        if (j < rowSel) x = selX - (rowSel - j) * (S + GAP);
        else if (j === rowSel) x = selX;
        else x = selX + L + GAP + (j - rowSel - 1) * (S + GAP);
        const sel = j === rowSel;
        t.style.transition = animate ? '' : 'none';
        t.style.left = `${x}px`;
        t.style.top = `${ROW_Y}px`;
        t.style.width = `${sel ? L : S}px`;
        t.style.setProperty('--h', `${sel ? L : S}px`);
        t.classList.toggle('sel', sel);
        t.classList.toggle('gone', x < -S);
      });
      U.liveBackground($('.p4-tile.sel .p4-tart'), 'ps4-fila'); // solo el marcado se anima
      const it = rowItems[rowSel];
      const label = $('.p4-row-label');
      label.style.left = `${selX + L + 34}px`;
      label.textContent = it ? (it.type === 'game' ? it.game.name : 'Biblioteca') : '';
      label.classList.remove('pop');
      label.offsetWidth;
      label.classList.add('pop');
      if (p4.view === 'home') p4.fondo.setArt(it && it.type === 'game' ? it.game.hero || it.game.tile : null);
      renderTeaser();
    }

    // Lo que se asoma abajo del juego elegido (al bajar se abre la ficha completa)
    function renderTeaser() {
      const box = $('.p4-teaser');
      const it = rowItems[rowSel];
      if (!it || it.type !== 'game') {
        box.innerHTML = `<div class="p4-panel wide"><div class="p4-panel-h">${icon('grid')} Biblioteca</div><div class="p4-panel-t">${p4.games.length} juegos y aplicaciones. Presiona Enter para verlos todos.</div></div>`;
        return;
      }
      const g = it.game;
      const tp = trophiesOf(p4, g);
      const act = [U.hours(g.playtimeMin), g.lastPlayed ? `Jugado ${U.ago(g.lastPlayed)}` : ''].filter(Boolean).join(' · ') || 'Todavía no lo juegas';
      box.innerHTML = `
        <div class="p4-panel"><div class="p4-panel-h">${icon('clock')} Tu actividad</div><div class="p4-panel-t">${esc(act)}</div></div>
        <div class="p4-panel"><div class="p4-panel-h">${icon('trophy')} Trofeos</div>${
          U.isComplete(tp)
            ? `<div class="p4-panel-t nh-done-text plat">${U.completeBadge('platinum')} Platino · ${tp.done} de ${tp.total}</div><div class="p4-bar plat"><i style="width:100%"></i></div>`
            : tp && tp.total
            ? `<div class="p4-panel-t">${tp.done} de ${tp.total} · ${Math.round((tp.done / tp.total) * 100)} %</div><div class="p4-bar"><i style="width:${(tp.done / tp.total) * 100}%"></i></div>`
            : `<div class="p4-panel-t dim">${g.hasAch ? (p4.summary.hasKey ? 'Sin datos todavía' : 'Agrega tu clave de Steam') : g.type === 'emulator' ? 'Sin logros' : 'No es de Steam'}</div>`
        }</div>
        <div class="p4-panel wide"><div class="p4-panel-h">${icon('down')} Información</div><div class="p4-panel-t clamp">${esc(g.description || 'Baja para ver la ficha del juego.')}</div></div>`;
    }

    function activateRow() {
      const it = rowItems[rowSel];
      if (!it) return;
      if (it.type === 'library') p4.biblioteca.open();
      else p4.jugando.start(it.game);
    }
    // ---------- Fila de funciones (al subir) ----------
    function setFunc(i) {
      funcSel = (i + FUNCS.length) % FUNCS.length;
      $$('.p4-fn').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === funcSel));
    }
    function openFunc() {
      p4.view = 'func';
      root.classList.add('in-func');
      p4.fondo.setArt(null);
      setFunc(funcSel);
    }
    function closeFunc() {
      root.classList.remove('in-func');
      p4.view = 'home';
      setRow(rowSel);
    }
    function runFunc(id) {
      if (id === 'store') call('open', 'steam-store');
      else if (id === 'friends') p4.amigos.open();
      else if (id === 'profile') call('open', 'steam-profile');
      else if (id === 'party') p4.grupo.open();
      else if (id === 'trophies') p4.trofeos.open();
      else if (id === 'settings') p4.ajustes.open();
      else if (id === 'power') p4.ventanita.power();
    }
    $$('.p4-fn').forEach((b) => {
      b.addEventListener('mouseenter', () => p4.view === 'func' && setFunc(Number(b.dataset.i)));
      b.addEventListener('click', () => {
        if (p4.view === 'home') openFunc();
        setFunc(Number(b.dataset.i));
        runFunc(FUNCS[funcSel].id);
      });
    });
    // Rueda del mouse en el menú principal: mover entre juegos
    let wheelLock = 0;
    $('.p4-home').addEventListener('wheel', (e) => {
      if (p4.view !== 'home' || Date.now() < wheelLock) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 10) return;
      setRow(rowSel + (d > 0 ? 1 : -1));
      wheelLock = Date.now() + 160;
    });
    function key(k) {
      if (k === 'ArrowRight') setRow(rowSel + 1);
      else if (k === 'ArrowLeft') setRow(rowSel - 1);
      else if (k === 'ArrowUp') openFunc();
      else if (k === 'ArrowDown') {
        const it = rowItems[rowSel];
        if (it && it.type === 'game') p4.ficha.open(it.game);
        else if (it) p4.biblioteca.open();
      } else if (k === 'Enter') activateRow();
      else if (k === 'o' || k === 'O') homeSortMenu();
      else if (k === 'Escape') ctx.openSelector();
    }
    function funcKey(k) {
      if (k === 'ArrowRight') setFunc(funcSel + 1);
      else if (k === 'ArrowLeft') setFunc(funcSel - 1);
      else if (k === 'ArrowDown' || k === 'Escape' || k === 'Backspace') closeFunc();
      else if (k === 'Enter') runFunc(FUNCS[funcSel].id);
    }
    return {
      key,
      funcKey,
      renderRow,
      renderTeaser,
      openFunc,
      closeFunc,
      paintFunc: () => setFunc(funcSel),
      repaintRow: () => setRow(rowSel),
      // Llegó un resumen de logros: el orden por logros y lo que se asoma abajo cambian
      summaryChanged() {
        if (p4.view === 'home' && homeOrder.mode === 'ach') renderRow();
        if (p4.view === 'home') renderTeaser();
      },
    };
  }

  function pantallaFicha(p4) {
    const { $, $$, call } = p4;
    // ---------- Ficha del juego ----------
    let gameBtn = 0;
    let gameToken = 0;
    function openGame(g) {
      if (!g) return;
      p4.current = g;
      p4.showScreen('game');
      $('.p4-game').dataset.gameCurrent = g.id; // clic derecho / tecla I → imágenes de este juego
      p4.fondo.setArt(g.hero || g.tile, true);
      const title = $('.p4g-title');
      title.innerHTML = '';
      if (g.logo) {
        const img = document.createElement('img');
        img.src = g.logo;
        img.alt = g.name;
        img.onerror = () => (title.textContent = g.name);
        title.appendChild(img);
      } else title.textContent = g.name;
      $('.p4g-meta').textContent = [typeLabel(g), U.hours(g.playtimeMin), g.lastPlayed ? `Jugado ${U.ago(g.lastPlayed)}` : ''].filter(Boolean).join('   ·   ');
      $('.p4g-desc').textContent = g.description || 'Sin descripción. Puedes escribir una en descripcion.txt, en la carpeta de personalización del juego.';
      $('[data-g="troph"]').hidden = !g.hasAch;
      setGameBtn(0);
      paintGameTrophies(g);
    }
    async function paintGameTrophies(g) {
      const body = $('.p4g-tp-body');
      const tp = trophiesOf(p4, g);
      if (!g.hasAch) {
        body.innerHTML = '<div class="p4-panel-t dim">Este juego no tiene lista de trofeos.</div>';
        return;
      }
      body.innerHTML = U.isComplete(tp)
        ? `<div class="p4-panel-t nh-done-text plat">${U.completeBadge('platinum')} Platino · ${tp.done} de ${tp.total} · 100 %</div><div class="p4-bar plat"><i style="width:100%"></i></div><div class="p4g-icons"></div>`
        : tp && tp.total
        ? `<div class="p4-panel-t">${tp.done} de ${tp.total} · ${Math.round((tp.done / tp.total) * 100)} %</div><div class="p4-bar"><i style="width:${(tp.done / tp.total) * 100}%"></i></div><div class="p4g-icons"></div>`
        : '<div class="p4-panel-t dim">Cargando…</div><div class="p4g-icons"></div>';
      const token = ++gameToken;
      const res = await call('getAchievements', g.appId);
      if (token !== gameToken || p4.view !== 'game') return;
      if (!res || res.status !== 'ok') {
        body.innerHTML = `<div class="p4-panel-t dim small">${U.achievementMessage(res || { status: 'error' })}</div>`;
        return;
      }
      if (!(tp && tp.total))
        body.innerHTML = `<div class="p4-panel-t">${res.done} de ${res.total}</div><div class="p4-bar"><i style="width:${res.total ? (res.done / res.total) * 100 : 0}%"></i></div><div class="p4g-icons"></div>`;
      const box = body.querySelector('.p4g-icons');
      U.sortAchievements(res.list)
        .filter((a) => a.done)
        .slice(0, 8)
        .forEach((a) => {
          const d = document.createElement('div');
          d.className = 'p4g-ic';
          d.style.backgroundImage = `url("${a.icon}")`;
          d.title = a.name;
          box.appendChild(d);
        });
    }
    function setGameBtn(i) {
      const btns = $$('.p4g-actions .p4-btn').filter((b) => !b.hidden);
      gameBtn = (i + btns.length) % btns.length;
      btns.forEach((b, j) => b.classList.toggle('sel', j === gameBtn));
    }
    $$('.p4g-actions .p4-btn').forEach((b) => {
      b.addEventListener('mouseenter', () => setGameBtn($$('.p4g-actions .p4-btn').filter((x) => !x.hidden).indexOf(b)));
      b.addEventListener('click', () => (b.dataset.g === 'start' ? p4.jugando.start(p4.current) : p4.trofeos.openList(p4.current)));
    });
    function key(k) {
      if (k === 'ArrowRight') setGameBtn(gameBtn + 1);
      else if (k === 'ArrowLeft') setGameBtn(gameBtn - 1);
      else if (k === 'Enter') $$('.p4g-actions .p4-btn').filter((b) => !b.hidden)[gameBtn].click();
      else if (k === 'Escape' || k === 'Backspace' || k === 'ArrowUp') p4.back();
    }
    return { key, open: openGame, paintTrophies: paintGameTrophies };
  }

  function pantallaBiblioteca(p4) {
    const { $, $$ } = p4;
    // ---------- Biblioteca ----------
    const LIB_CATS = [
      { id: 'all', label: 'Todos', icon: 'grid', filter: () => true },
      { id: 'steam', label: 'Juegos', icon: 'pad', filter: (g) => ['steam', 'minecraft', 'emulator'].includes(g.type) },
      { id: 'apps', label: 'Aplicaciones', icon: 'apps', filter: (g) => !['steam', 'minecraft', 'emulator'].includes(g.type) },
      { id: 'recent', label: 'Jugados recientemente', icon: 'clock', filter: (g) => !!g.lastPlayed, mine: true },
      // Solo los que de verdad tienen logros (Steam revisa cada juego en segundo plano; los sin logros quedan en 0)
      { id: 'troph', label: 'Con trofeos', icon: 'trophy', filter: (g) => !!(trophiesOf(p4, g) && trophiesOf(p4, g).total > 0), mine: true },
    ];
    const libOrder = U.gameOrder('ps4lib', { def: 'recent' }); // Jugado recientemente, Nombre, Horas o % de logros
    let libCat = 0;
    let libFocus = 'side'; // side | grid
    let libSideSel = 1; // 0 = Buscar, 1.. = categorías
    let libSel = 0;
    let libScroll = 0;
    let libList = [];
    let libQuery = '';
    const searchInput = $('.p4l-search input');

    function openLibrary() {
      p4.showScreen('library');
      p4.fondo.setArt(null);
      libFocus = 'grid';
      libSel = 0;
      libScroll = 0;
      paintLib();
    }
    function paintLib() {
      // Lado izquierdo
      const side = $('.p4l-side');
      const count = (c) => p4.games.filter(c.filter).length;
      side.innerHTML = `
        <button class="p4l-it" data-s="0">${icon('search')}<span>Buscar</span></button>
        <div class="p4l-h">Este PC</div>
        ${LIB_CATS.filter((c) => !c.mine)
          .map((c) => `<button class="p4l-it" data-s="${LIB_CATS.indexOf(c) + 1}">${icon(c.icon)}<span>${c.label}</span><b>${count(c)}</b></button>`)
          .join('')}
        <div class="p4l-h user"><span class="p4-av small"><img alt="" hidden /></span>${esc(p4.profile.name || 'Jugador')}</div>
        ${LIB_CATS.filter((c) => c.mine)
          .map((c) => `<button class="p4l-it" data-s="${LIB_CATS.indexOf(c) + 1}">${icon(c.icon)}<span>${c.label}</span><b>${count(c)}</b></button>`)
          .join('')}`;
      side.querySelectorAll('.p4-av').forEach((el) => p4.barra.paintAvatar(el));
      side.querySelectorAll('.p4l-it').forEach((b) => {
        const s = Number(b.dataset.s);
        b.classList.toggle('on', s - 1 === libCat);
        b.classList.toggle('sel', libFocus === 'side' && s === libSideSel);
        b.addEventListener('click', () => {
          libFocus = 'side';
          libSideSel = s;
          pickSide();
        });
      });
      // Lista
      const cat = LIB_CATS[libCat];
      const q = libQuery.trim().toLowerCase();
      libList = libOrder.apply(
        p4.games.filter(cat.filter).filter((g) => !q || g.name.toLowerCase().includes(q)),
        p4.summary
      );
      $('.p4l-sort').innerHTML = `<span class="p4-key">S</span><span>${libOrder.label()}</span>${icon('down')}`;
      $('.p4l-section').textContent = q ? `Resultados para "${libQuery}"` : `${cat.label} · ${libList.length}`;
      const grid = $('.p4l-grid');
      grid.innerHTML = '';
      libList.forEach((g, i) => {
        const c = document.createElement('button');
        c.className = 'p4l-cell';
        c.dataset.i = i;
        c.dataset.gameId = g.id;
        const art = tileArt(p4, g);
        const name = document.createElement('div');
        name.className = 'p4l-name';
        name.textContent = g.name;
        const sub = document.createElement('div');
        sub.className = 'p4l-sub';
        sub.textContent = U.hours(g.playtimeMin) || typeLabel(g);
        const txt = document.createElement('div');
        txt.className = 'p4l-txt';
        txt.append(name, sub);
        c.append(art, txt);
        c.addEventListener('mouseenter', () => {
          libFocus = 'grid';
          setLib(i, false);
        });
        c.addEventListener('click', () => p4.ficha.open(g));
        grid.appendChild(c);
      });
      if (!libList.length) grid.innerHTML = '<div class="p4l-empty">No hay nada aquí.</div>';
      setLib(Math.min(libSel, Math.max(0, libList.length - 1)));
    }
    function setLib(i, scroll = true) {
      libSel = Math.max(0, Math.min(libList.length - 1, i));
      $$('.p4l-cell').forEach((c) => c.classList.toggle('sel', libFocus === 'grid' && Number(c.dataset.i) === libSel));
      U.liveBackground(libFocus === 'grid' ? $(`.p4l-cell[data-i="${libSel}"] .p4-tart`) : null, 'ps4-biblioteca'); // solo el marcado se anima
      $$('.p4l-it').forEach((b) => b.classList.toggle('sel', libFocus === 'side' && Number(b.dataset.s) === libSideSel));
      if (scroll) {
        libScroll = U.rowWindow(libScroll, Math.floor(libSel / LIB_COLS), Math.floor(LIB_VIEW_H / LIB_ROW_H));
        $('.p4l-grid').style.transform = `translateY(${-libScroll * LIB_ROW_H}px)`;
      }
    }
    function pickSide() {
      if (libSideSel === 0) {
        $('.p4l-search').hidden = false;
        searchInput.focus();
        searchInput.select();
      } else {
        libCat = libSideSel - 1;
        libSel = 0;
        libScroll = 0;
      }
      paintLib();
    }
    function sideButtons() {
      return $$('.p4l-it').map((b) => Number(b.dataset.s));
    }
    searchInput.addEventListener('input', () => {
      libQuery = searchInput.value;
      libSel = 0;
      libScroll = 0;
      paintLib();
      searchInput.focus();
    });
    searchInput.addEventListener('keydown', (e) => {
      e.stopPropagation(); // al escribir no se mueve el menú
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        searchInput.blur();
        libFocus = 'grid';
        setLib(0);
      } else if (e.key === 'Escape') {
        searchInput.blur();
        if (!libQuery) $('.p4l-search').hidden = true;
      }
    });
    function libSortMenu() {
      p4.ventanita.open('Ordenar', libOrder.sorts.map((s) => ({ label: s.label, on: s.id === libOrder.mode, run: () => (libOrder.set(s.id), (libSel = 0), (libScroll = 0), paintLib()) })));
    }
    $('.p4l-sort').addEventListener('click', () => libSortMenu());
    $('.p4l-viewport').addEventListener('wheel', (e) => {
      if (p4.view !== 'library' || Math.abs(e.deltaY) < 10) return;
      const maxRow = Math.max(0, Math.ceil(libList.length / LIB_COLS) - Math.floor(LIB_VIEW_H / LIB_ROW_H));
      libScroll = Math.max(0, Math.min(maxRow, libScroll + (e.deltaY > 0 ? 1 : -1)));
      $('.p4l-grid').style.transform = `translateY(${-libScroll * LIB_ROW_H}px)`;
    });
    function libKey(k) {
      if (libFocus === 'side') {
        const order = sideButtons();
        const at = order.indexOf(libSideSel);
        if (k === 'ArrowDown') libSideSel = order[Math.min(order.length - 1, at + 1)];
        else if (k === 'ArrowUp') libSideSel = order[Math.max(0, at - 1)];
        else if (k === 'ArrowRight' && libList.length) libFocus = 'grid';
        else if (k === 'Enter') return pickSide();
        else if (k === 'Escape' || k === 'Backspace') return p4.back();
        setLib(libSel, false);
        return;
      }
      if (k === 'ArrowRight') setLib(libSel + 1);
      else if (k === 'ArrowLeft') {
        if (libSel % LIB_COLS === 0) {
          libFocus = 'side';
          libSideSel = libCat + 1;
          setLib(libSel, false);
        } else setLib(libSel - 1);
      } else if (k === 'ArrowDown') setLib(libSel + LIB_COLS);
      else if (k === 'ArrowUp') {
        if (libSel >= LIB_COLS) setLib(libSel - LIB_COLS);
      } else if (k === 'Enter' && libList[libSel]) p4.ficha.open(libList[libSel]);
      else if (k === 's' || k === 'S' || k === 'o' || k === 'O') libSortMenu();
      else if (k === 'Escape' || k === 'Backspace') p4.back();
    }
    return { open: openLibrary, paint: paintLib, key: libKey, typing: () => document.activeElement === searchInput };
  }

  function pantallaTrofeos(p4) {
    const { $, $$, call } = p4;
    // ---------- Trofeos ----------
    let tMode = 'games'; // p4.games | list
    let tSel = 0;
    let tRows = [];
    let tToken = 0;
    const T_ROW_H = 128;
    const T_VIEW_H = 590;
    function openTrophies() {
      p4.showScreen('trophies');
      p4.fondo.setArt(null);
      tMode = 'games';
      tSel = 0;
      paintTrophyGames();
    }
    function paintTrophyCard() {
      const pct = p4.summary.total ? Math.round((p4.summary.done / p4.summary.total) * 100) : 0;
      $('.p4t-sum').textContent = p4.summary.hasKey ? `${p4.summary.done || 0} trofeos de ${p4.summary.total || 0} · ${pct} %` : 'Sin clave de Steam';
      $('.p4t-card .p4-bar i').style.width = `${pct}%`;
    }
    function paintTrophyGames() {
      paintTrophyCard();
      const msg = $('.p4t-msg');
      const list = $('.p4t-list');
      list.innerHTML = '';
      list.dataset.first = '0';
      list.style.transform = '';
      $('.p4t-head').textContent = 'Tus juegos';
      if (!p4.summary.hasKey) {
        msg.hidden = false;
        msg.innerHTML = U.achievementMessage({ status: 'no-key' });
        tRows = [];
        return;
      }
      msg.hidden = true;
      tRows = p4.games
        .filter((g) => trophiesOf(p4, g) && trophiesOf(p4, g).total)
        .sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0));
      if (!tRows.length) {
        msg.hidden = false;
        msg.innerHTML = 'Todavía no hay datos de trofeos. Se cargan solos en unos minutos.';
      }
      tRows.forEach((g, i) => {
        const tp = trophiesOf(p4, g);
        const r = document.createElement('button');
        r.className = 'p4t-row';
        r.dataset.i = i;
        r.dataset.gameId = g.id;
        const art = tileArt(p4, g);
        const pct = Math.round((tp.done / tp.total) * 100);
        const info = document.createElement('div');
        info.className = 'p4t-info';
        info.innerHTML = `<div class="p4t-gname"></div><div class="p4t-prog"><div class="p4-bar"><i style="width:${pct}%"></i></div><span>${pct} %</span></div>`;
        info.querySelector('.p4t-gname').textContent = g.name;
        const cnt = document.createElement('div');
        cnt.className = 'p4t-count';
        const plat = U.isComplete(tp);
        cnt.innerHTML = plat ? `${U.completeBadge('platinum')}<span class="nh-done-text plat">${tp.done} / ${tp.total}</span>` : `${icon('trophy')}<span>${tp.done} / ${tp.total}</span>`;
        r.append(art, info, cnt);
        r.addEventListener('mouseenter', () => setTrophy(i, false));
        r.addEventListener('click', () => openTrophyList(g));
        list.appendChild(r);
      });
      setTrophy(Math.min(tSel, tRows.length - 1));
    }
    async function openTrophyList(g) {
      if (!g) return;
      if (p4.view !== 'trophies') {
        p4.showScreen('trophies');
        p4.fondo.setArt(null);
      }
      paintTrophyCard();
      tMode = 'list';
      p4.current = g;
      tSel = 0;
      const msg = $('.p4t-msg');
      const list = $('.p4t-list');
      list.innerHTML = '';
      list.dataset.first = '0';
      list.style.transform = '';
      $('.p4t-head').textContent = g.name;
      msg.hidden = false;
      msg.innerHTML = '<div class="p4-spin"></div>Cargando trofeos…';
      const token = ++tToken;
      const res = (await call('getAchievements', g.appId)) || { status: 'error' };
      if (token !== tToken || p4.view !== 'trophies') return;
      if (res.status !== 'ok') {
        msg.innerHTML = U.achievementMessage(res);
        tRows = [];
        return;
      }
      msg.hidden = true;
      tRows = U.withSetHeads(U.sortAchievements(res.list)); // con los títulos de los sets (juego base, DLC…)
      $('.p4t-head').textContent = `${g.name} · ${res.done} / ${res.total}`;
      tRows.forEach((a, i) => {
        if (a.sep) {
          list.insertAdjacentHTML('beforeend', `<div class="p4t-row sep" data-i="${i}"><div class="p4t-info"><div class="p4t-gname"></div></div><div class="p4t-when"><div>${a.done} / ${a.total}</div></div></div>`);
          list.lastElementChild.querySelector('.p4t-gname').textContent = a.name;
          return;
        }
        const t = U.achievementTexts(a);
        const r = document.createElement('div');
        r.className = `p4t-row ach${a.done ? '' : ' locked'}`;
        r.dataset.i = i;
        r.innerHTML = `<div class="p4t-aic" style="background-image:url('${esc(a.done ? a.icon : a.iconGray || a.icon)}')"></div>
          <div class="p4t-info"><div class="p4t-gname"></div><div class="p4t-adesc"></div></div>
          <div class="p4t-when"><div></div><small></small></div>`;
        r.querySelector('.p4t-gname').textContent = t.name;
        r.querySelector('.p4t-adesc').textContent = t.description;
        r.querySelector('.p4t-when div').textContent = a.done ? t.date : 'Bloqueado';
        r.querySelector('.p4t-when small').textContent = a.percent != null ? `${Number(a.percent).toFixed(1).replace('.', ',')} %` : '';
        r.addEventListener('mouseenter', () => setTrophy(i, false));
        list.appendChild(r);
      });
      setTrophy(0);
    }
    function setTrophy(i, scroll = true) {
      if (!tRows.length) return;
      tSel = U.skipSetHead(tRows, i, i < tSel ? -1 : 1); // los títulos de los sets se saltan
      $$('.p4t-row').forEach((r) => r.classList.toggle('sel', Number(r.dataset.i) === tSel));
      if (scroll) {
        const f = U.rowWindow(Number($('.p4t-list').dataset.first || 0), tSel, Math.floor(T_VIEW_H / T_ROW_H), tRows.length);
        $('.p4t-list').dataset.first = String(f);
        $('.p4t-list').style.transform = `translateY(${-f * T_ROW_H}px)`;
      }
    }
    $('.p4t-viewport').addEventListener('wheel', (e) => {
      if (p4.view === 'trophies' && Math.abs(e.deltaY) > 10) setTrophy(tSel + (e.deltaY > 0 ? 1 : -1));
    });
    function trophyKey(k) {
      if (k === 'ArrowDown') setTrophy(tSel + 1);
      else if (k === 'ArrowUp') setTrophy(tSel - 1);
      else if (k === 'Enter' && tMode === 'games' && tRows[tSel]) openTrophyList(tRows[tSel]);
      else if (k === 'Escape' || k === 'Backspace') {
        // Si vinimos de la ficha del juego, volvemos a ella; si no, a la lista de juegos
        if (tMode === 'list' && p4.stack[p4.stack.length - 1] !== 'game') {
          tMode = 'games';
          tSel = 0;
          $('.p4t-list').dataset.first = '0';
          paintTrophyGames();
        } else p4.back();
      }
    }
    return {
      open: openTrophies,
      openList: openTrophyList,
      key: trophyKey,
      vivo: () => (p4.view === 'trophies' && tMode === 'list' && p4.current ? p4.current.appId : null),
      recargar: () => openTrophyList(p4.current),
    };
  }

  function pantallaAmigos(p4) {
    const { $, $$, ctx, call } = p4;
    // ---------- Amigos (de Steam) ----------
    // La lista se pide a Steam al abrir y cada 30 segundos mientras está a la vista.
    let friends = { status: 'loading', list: [] };
    let friendsAt = 0;
    let fSel = 0;
    let fTimer = null;
    const friendClass = U.friendClass;
    const friendStatus = U.friendStatus;
    function friendAvatar(f, size = '') {
      return `<span class="p4f-av ${size} ${friendClass(f)}">${f.avatar ? `<img src="${esc(f.avatar)}" alt="" />` : `<b>${esc((f.name || '?').trim().charAt(0).toUpperCase())}</b>`}<i></i></span>`;
    }
    const friendsMessage = () => U.friendsMessage(friends.status);
    async function loadFriends() {
      friendsAt = Date.now();
      const res = (await call('getFriends')) || { status: 'error', list: [] };
      friendsAt = Date.now();
      // Si falla una actualización, se queda la última lista buena
      if (res.status === 'ok' || friends.status !== 'ok' || res.status !== 'error') friends = res;
      if (p4.view === 'friends') paintFriends();
      p4.rapido.refresh('friends');
    }
    function openFriends() {
      p4.showScreen('friends');
      p4.fondo.setArt(null);
      fSel = 0;
      fBtn = 0;
      $('.p4f-viewport').scrollTop = 0;
      paintFriends();
      if (Date.now() - friendsAt > 5000) loadFriends();
      clearInterval(fTimer);
      fTimer = setInterval(() => (p4.view === 'friends' ? loadFriends() : clearInterval(fTimer)), 30000);
    }
    function paintFriends() {
      const list = $('.p4f-list');
      const msg = $('.p4f-msg');
      const rows = friends.list || [];
      const online = rows.filter((f) => f.state !== 0).length;
      $('.p4f-count').innerHTML = friends.status === 'ok' ? `<b>${online}</b> en línea · ${rows.length} ${rows.length === 1 ? 'amigo' : 'amigos'}` : '';
      if (friends.status !== 'ok' || !rows.length) {
        const m = friendsMessage();
        list.innerHTML = '';
        $('.p4f-detail').innerHTML = '';
        msg.hidden = false;
        msg.innerHTML = `${friends.status === 'loading' ? '<div class="p4-spin"></div>' : icon('people', 'p4p-big')}<div class="p4p-t">${esc(m.t)}</div><div class="p4p-d">${esc(m.d)}</div>${m.btn ? `<div class="p4p-btns"><button class="p4-btn sel" data-fb="${m.btn[0]}"><span>${m.btn[1]}</span></button></div>` : ''}`;
        const b = msg.querySelector('[data-fb]');
        if (b) b.addEventListener('click', () => call('open', b.dataset.fb));
        return;
      }
      msg.hidden = true;
      const selId = list.querySelector('.p4f-row.sel') && list.querySelector('.p4f-row.sel').dataset.id;
      let html = '';
      for (const [g, title] of U.FRIEND_GROUPS) {
        const items = rows.map((f, i) => [f, i]).filter(([f]) => U.friendGroup(f) === g);
        if (!items.length) continue;
        html += `<div class="p4f-head">${title} <span>${items.length}</span></div>`;
        html += items.map(([f, i]) => `<button class="p4f-row ${friendClass(f)}" data-i="${i}" data-id="${esc(f.id)}">${friendAvatar(f)}<span class="p4f-tx"><span class="p4f-n">${esc(f.name)}</span><span class="p4f-s">${esc(friendStatus(f))}</span></span></button>`).join('');
      }
      list.innerHTML = html;
      list.querySelectorAll('.p4f-row').forEach((r) => {
        r.addEventListener('mouseenter', () => setFriend(Number(r.dataset.i), false));
        r.addEventListener('click', () => openFriendProfile(rows[Number(r.dataset.i)]));
      });
      // Mantiene marcado al mismo amigo aunque la lista se reordene
      const keep = selId ? rows.findIndex((f) => f.id === selId) : -1;
      setFriend(keep >= 0 ? keep : Math.min(fSel, rows.length - 1), keep < 0);
    }
    function setFriend(i, scroll = true) {
      const rows = friends.list || [];
      if (!rows.length) return;
      fSel = Math.max(0, Math.min(rows.length - 1, i));
      let selEl = null;
      $$('.p4f-row').forEach((r) => {
        const on = Number(r.dataset.i) === fSel;
        r.classList.toggle('sel', on);
        if (on) selEl = r;
      });
      if (scroll && selEl) selEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const f = rows[fSel];
      $('.p4f-detail').innerHTML = `${friendAvatar(f, 'big')}<div class="p4f-dn">${esc(f.name)}</div><div class="p4f-ds ${friendClass(f)}">${esc(friendStatus(f))}</div>
        <div class="p4f-btns"><button class="p4-btn${fBtn === 0 ? ' sel' : ''}" data-fp="0">${icon('person')}<span>Ver perfil</span></button>
        <button class="p4-btn${fBtn === 1 ? ' sel' : ''}" data-fp="1">${icon('chat')}<span>Enviar mensaje</span></button></div>`;
      $$('.p4f-detail [data-fp]').forEach((b) => {
        b.addEventListener('mouseenter', () => setFBtn(Number(b.dataset.fp)));
        b.addEventListener('click', () => (b.dataset.fp === '1' ? openFriendChat(f) : openFriendProfile(f)));
      });
    }
    // El orden de la pantalla (los grupos) es el mismo de la lista, así que ↑ ↓ siguen el índice
    function openFriendProfile(f) {
      if (!f || !f.id) return;
      call('open', `steam-user:${f.id}`);
      ctx.toast(`Se abrió el perfil de ${f.name} en Steam`);
    }
    function openFriendChat(f) {
      if (!f || !f.id) return;
      call('open', `steam-chat:${f.id}`);
      ctx.toast(`Se abrió el chat con ${f.name} en Steam`);
    }
    // Botón marcado a la derecha: 0 = Ver perfil, 1 = Enviar mensaje (← → para cambiar)
    let fBtn = 0;
    function setFBtn(i) {
      fBtn = i ? 1 : 0;
      $$('.p4f-detail [data-fp]').forEach((b) => b.classList.toggle('sel', Number(b.dataset.fp) === fBtn));
    }
    function friendsKey(k) {
      const rows = friends.list || [];
      if (k === 'ArrowDown') setFriend(fSel + 1);
      else if (k === 'ArrowUp') setFriend(fSel - 1);
      else if (k === 'PageDown') setFriend(fSel + 6);
      else if (k === 'PageUp') setFriend(fSel - 6);
      else if (k === 'ArrowRight') setFBtn(1);
      else if (k === 'ArrowLeft') setFBtn(0);
      else if (k === 'Enter') {
        if (rows.length && friends.status === 'ok') (fBtn ? openFriendChat : openFriendProfile)(rows[fSel]);
        else {
          const b = $('.p4f-msg [data-fb]');
          if (b) b.click();
        }
      } else if (k === 'Escape' || k === 'Backspace') {
        clearInterval(fTimer);
        p4.back();
      }
    }
    return {
      open: openFriends,
      key: friendsKey,
      load: loadFriends,
      // Para el menú rápido: la lista, hace cuánto se pidió, la foto y el mensaje de "no hay"
      data: () => friends,
      age: () => Date.now() - friendsAt,
      avatar: friendAvatar,
      message: friendsMessage,
      openProfile: openFriendProfile,
      dispose: () => clearInterval(fTimer),
    };
  }

  function pantallaGrupo(p4) {
    const { $, $$, call } = p4;
    // ---------- Grupo (Discord) ----------
    function openParty() {
      p4.showScreen('party');
      p4.fondo.setArt(null);
      partyBtn = 0;
      renderParty();
    }
    function renderDiscord(s) {
      p4.discord = s || p4.discord;
      const n = p4.discord.status === 'ok' && p4.discord.channel ? p4.discord.members.length : 0;
      $('.p4-st-party').hidden = !n;
      $('.p4-st-party b').textContent = String(n);
      if (p4.view === 'party') renderParty();
      p4.rapido.refresh('party');
    }
    function partyMembersHtml(big) {
      return p4.discord.members
        .map(
          (m) => `<div class="p4p-m${m.speaking ? ' talking' : ''}${big ? '' : ' small'}">
            <span class="p4p-av" style="background-image:url('${esc(m.avatar)}')"></span>
            <span class="p4p-n">${esc(m.name)}</span>
            ${m.deafened ? icon('deaf', 'p4p-flag') : m.muted ? icon('micOff', 'p4p-flag') : ''}
          </div>`
        )
        .join('');
    }
    function partyStatusText() {
      switch (p4.discord.status) {
        case 'no-config':
          return { t: 'Conecta tu Discord', d: 'Para ver tu canal de voz y quiénes están contigo, conecta tu Discord. Se hace aquí mismo y toma unos 2 minutos.', btns: [['discord', 'Conectar Discord']] };
        case 'no-discord':
          return { t: 'Discord no está abierto', d: 'Abre la app de escritorio de Discord en tu PC. NostalHub se conecta sola cuando la detecte.', btns: [['discord-app', 'Abrir Discord']] };
        case 'connecting':
          return { t: 'Conectando con Discord…', d: '', btns: [] };
        case 'need-auth':
          return { t: 'Falta un permiso', d: 'Discord te va a mostrar una ventana para que aceptes que NostalHub vea tu canal de voz. Solo se pide una vez.', btns: [['auth', 'Conectar con Discord']] };
        case 'authorizing':
          return { t: 'Acepta en Discord', d: 'Revisa la ventana que apareció en Discord y presiona Autorizar.', btns: [] };
        case 'error':
          return { t: 'No se pudo conectar', d: p4.discord.message || 'Revisa los datos de tu aplicación de Discord.', btns: [['auth', 'Intentar de nuevo'], ['discord', 'Conectar Discord']] };
        default:
          return null;
      }
    }
    let partyBtn = 0;
    function renderParty() {
      const body = $('.p4p-body');
      const st = partyStatusText();
      if (st) {
        body.innerHTML = `<div class="p4p-empty">${icon('headset', 'p4p-big')}<div class="p4p-t">${st.t}</div><div class="p4p-d">${esc(st.d)}</div>
          <div class="p4p-btns">${st.btns.map(([id, label], i) => `<button class="p4-btn${i === partyBtn ? ' sel' : ''}" data-pb="${id}"><span>${label}</span></button>`).join('')}</div></div>`;
      } else if (!p4.discord.channel) {
        body.innerHTML = `<div class="p4p-empty">${icon('headset', 'p4p-big')}<div class="p4p-t">No estás en un canal de voz</div><div class="p4p-d">Cuando entres a un canal de voz en Discord, aquí vas a ver quiénes están contigo.</div></div>`;
      } else {
        body.innerHTML = `<div class="p4p-card">
            <div class="p4p-chan">${icon('headset')}<div><div class="p4p-cname">${esc(p4.discord.channel.name)}</div><div class="p4p-guild">${esc(p4.discord.channel.guild || 'Mensaje directo')} · ${p4.discord.members.length} ${p4.discord.members.length === 1 ? 'persona' : 'personas'}</div></div></div>
            <div class="p4p-members">${partyMembersHtml(true)}</div>
          </div>`;
      }
      body.querySelectorAll('[data-pb]').forEach((b, i) => {
        b.addEventListener('mouseenter', () => setPartyBtn(i));
        b.addEventListener('click', () => partyAction(b.dataset.pb));
      });
    }
    function setPartyBtn(i) {
      const btns = $$('[data-pb]');
      if (!btns.length) return;
      partyBtn = (i + btns.length) % btns.length;
      btns.forEach((b, j) => b.classList.toggle('sel', j === partyBtn));
    }
    function partyAction(id) {
      if (id === 'auth') call('discordAuthorize').then((s) => s && renderDiscord(s));
      else call('open', id);
    }
    function partyKey(k) {
      if (k === 'ArrowRight' || k === 'ArrowDown') setPartyBtn(partyBtn + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowUp') setPartyBtn(partyBtn - 1);
      else if (k === 'Enter') {
        const b = $$('[data-pb]')[partyBtn];
        if (b) partyAction(b.dataset.pb);
      } else if (k === 'Escape' || k === 'Backspace') p4.back();
    }
    return { renderDiscord, open: openParty, key: partyKey, membersHtml: partyMembersHtml, statusText: partyStatusText };
  }

  function pantallaAjustes(p4) {
    const { $, $$, ctx, call } = p4;
    // ---------- Ajustes ----------
    let setLevel = 'cats'; // cats | items
    let setCat = 0;
    let setSel = 0;
    const CAT_ICONS = { themes: 'image', general: 'gear', games: 'pad', emulators: 'pad', screen: 'screen', sound: 'speaker', accounts: 'person', files: 'folder' };
    async function openSettings() {
      p4.showScreen('settings');
      p4.fondo.setArt(null);
      await p4.wall.load();
      p4.menuModel = p4.fondo.withThemes(await call('getMenu'));
      setLevel = 'cats';
      setSel = 0;
      paintSettings();
    }
    function paintSettings() {
      const list = $('.p4s-list');
      list.innerHTML = '';
      list.classList.remove('slide');
      list.offsetWidth;
      list.classList.add('slide');
      $('.p4-set .p4-title').textContent = setLevel === 'cats' ? 'Ajustes' : p4.menuModel[setCat].title;
      const rows = setLevel === 'cats' ? p4.menuModel : p4.menuModel[setCat].items;
      rows.forEach((r, i) => {
        const b = document.createElement('button');
        b.className = 'p4s-row';
        b.dataset.i = i;
        if (setLevel === 'cats') {
          b.innerHTML = `${icon(CAT_ICONS[r.id] || 'gear')}<span class="p4s-l"></span>`;
          b.querySelector('.p4s-l').textContent = r.title;
        } else {
          const val =
            r.type === 'toggle'
              ? `<span class="p4s-check${r.value ? ' on' : ''}">${r.value ? icon('check') : ''}</span>`
              : r.type === 'choice'
                ? `<span class="p4s-v">${esc(U.optionValueText(r))}</span>`
                : '';
          b.innerHTML = `<span class="p4s-l"></span>${val}`;
          b.querySelector('.p4s-l').textContent = r.label;
        }
        b.addEventListener('mouseenter', () => setSetting(i));
        b.addEventListener('click', () => {
          setSetting(i);
          pickSetting();
        });
        list.appendChild(b);
      });
      setSetting(Math.min(setSel, rows.length - 1));
    }
    function setSetting(i) {
      const rows = $$('.p4s-row');
      if (!rows.length) return;
      setSel = (i + rows.length) % rows.length;
      rows.forEach((r) => r.classList.toggle('sel', Number(r.dataset.i) === setSel));
      const it = setLevel === 'items' ? p4.menuModel[setCat].items[setSel] : null;
      $('.p4s-desc').textContent = it ? it.desc || '' : '';
    }
    async function pickSetting() {
      if (setLevel === 'cats') {
        setCat = setSel;
        setLevel = 'items';
        setSel = 0;
        return paintSettings();
      }
      const it = p4.menuModel[setCat].items[setSel];
      if (!it) return;
      if (it.id === 'consoles') return ctx.openSelector();
      if (it.confirm) return p4.ventanita.power();
      if (it.local && it.type === 'choice') {
        return p4.ventanita.open(
          it.label,
          it.options.map((o) => ({ label: o.label, on: String(o.value) === String(it.value), run: () => (it.set(o.value), (p4.menuModel = p4.fondo.withThemes(p4.menuModel)), paintSettings()) }))
        );
      }
      if (it.local) return (it.run(), ctx.toast('Se abrió en Windows'));
      if (it.type === 'choice') {
        return p4.ventanita.open(
          it.label,
          it.options.map((o) => ({ label: o.label, on: String(o.value) === String(it.value), run: () => runOption(it, o.value) }))
        );
      }
      if (/^open-|^devtools$/.test(it.id)) ctx.toast('Se abrió en Windows');
      await runOption(it, it.type === 'toggle' ? !it.value : undefined);
    }
    async function runOption(it, value) {
      const next = await call('runMenu', it.id, value);
      if (next) p4.menuModel = p4.fondo.withThemes(next);
      if (p4.view === 'settings') paintSettings();
      p4.rapido.refresh();
    }
    function settingsKey(k) {
      if (k === 'ArrowDown') setSetting(setSel + 1);
      else if (k === 'ArrowUp') setSetting(setSel - 1);
      else if (k === 'Enter' || (k === 'ArrowRight' && setLevel === 'cats')) pickSetting();
      else if (k === 'Escape' || k === 'Backspace' || (k === 'ArrowLeft' && setLevel === 'items')) {
        if (setLevel === 'items') {
          setLevel = 'cats';
          setSel = setCat;
          paintSettings();
        } else if (k !== 'ArrowLeft') p4.back();
      }
    }
    return { runOption, open: openSettings, key: settingsKey };
  }

  function ventanita(p4) {
    const { $, $$, ctx, call } = p4;
    // ---------- Ventanitas (Energía y listas para elegir) ----------
    let pop = null; // { items, sel }
    function openPop(title, items) {
      pop = { items, sel: Math.max(0, items.findIndex((x) => x.on)) };
      $('.p4-pop-title').textContent = title;
      const list = $('.p4-pop-list');
      list.innerHTML = '';
      items.forEach((it, i) => {
        const b = document.createElement('button');
        b.className = 'p4-pop-it';
        b.dataset.i = i;
        b.innerHTML = `${it.icon ? icon(it.icon) : `<span class="p4-radio${it.on ? ' on' : ''}"></span>`}<span></span>`;
        b.querySelector('span:last-child').textContent = it.label;
        b.addEventListener('mouseenter', () => setPop(i));
        b.addEventListener('click', () => choosePop(i));
        list.appendChild(b);
      });
      $('.p4-pop').hidden = false;
      setPop(pop.sel);
    }
    function setPop(i) {
      if (!pop) return;
      pop.sel = (i + pop.items.length) % pop.items.length;
      $$('.p4-pop-it').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === pop.sel));
      const on = $(`.p4-pop-it[data-i="${pop.sel}"]`);
      if (on) on.scrollIntoView({ block: 'nearest' }); // listas largas (fondos)
    }
    function closePop() {
      pop = null;
      $('.p4-pop').hidden = true;
    }
    function choosePop(i) {
      const it = pop && pop.items[i];
      closePop();
      if (it && it.run) it.run();
    }
    $('.p4-pop').addEventListener('pointerdown', (e) => {
      if (e.target === e.currentTarget) closePop();
    });
    function openPower() {
      openPop('Opciones de energía', [
        { icon: 'swap', label: 'Cambiar de consola', run: () => ctx.openSelector() },
        { icon: 'restart', label: 'Reiniciar NostalHub', run: () => call('runMenu', 'reload') },
        { icon: 'power', label: 'Apagar NostalHub', run: () => call('runMenu', 'quit') },
      ]);
    }
    function key(k) {
      if (k === 'ArrowDown') setPop(pop.sel + 1);
      else if (k === 'ArrowUp') setPop(pop.sel - 1);
      else if (k === 'Enter') choosePop(pop.sel);
      else if (k === 'Escape' || k === 'Backspace') closePop();
    }
    return { key, open: openPop, power: openPower, isOpen: () => !!pop };
  }

  function menuRapido(p4) {
    const { $, $$, api, ctx, call } = p4;
    const friendClass = U.friendClass;
    const friendStatus = U.friendStatus;
    // ---------- Menú rápido ----------
    const QM = [
      { id: 'sound', label: 'Sonido', icon: 'speaker' },
      { id: 'music', label: 'Música', icon: 'music' },
      { id: 'party', label: 'Grupo', icon: 'headset' },
      { id: 'friends', label: 'Amigos', icon: 'people' },
      { sep: true },
      { id: 'random', label: 'Juego al azar', icon: 'dice' },
      { id: 'library', label: 'Biblioteca', icon: 'grid' },
      { id: 'consoles', label: 'Cambiar de consola', icon: 'swap' },
      { sep: true },
      { id: 'settings', label: 'Ajustes', icon: 'toolbox' },
      { id: 'power', label: 'Energía', icon: 'power' },
    ];
    let qmOpen = false;
    let qmSel = 0;
    let qmCol = 'list'; // list | sub
    let qmSubSel = 0;
    async function openQm() {
      if (qmOpen || p4.view === 'playing') return;
      qmOpen = true;
      p4.menuModel = p4.fondo.withThemes((await call('getMenu')) || p4.menuModel);
      const qm = $('.p4-qm');
      qm.hidden = false;
      qm.classList.remove('leave');
      qmCol = 'list';
      renderQm();
      if (p4.amigos.age() > 20000) p4.amigos.load();
    }
    async function closeQm() {
      if (!qmOpen) return;
      qmOpen = false;
      const qm = $('.p4-qm');
      qm.classList.add('leave');
      await wait(220);
      if (!qmOpen) qm.hidden = true;
      qm.classList.remove('leave');
    }
    function renderQm() {
      const list = $('.p4-qm-list');
      list.innerHTML = '';
      QM.forEach((q, i) => {
        if (q.sep) {
          list.insertAdjacentHTML('beforeend', '<div class="p4-qm-sep"></div>');
          return;
        }
        const b = document.createElement('button');
        b.className = 'p4-qm-it';
        b.dataset.i = i;
        b.innerHTML = `${icon(q.icon)}<span>${q.label}</span>`;
        if (q.id === 'party' && p4.discord.channel && p4.discord.status === 'ok') b.insertAdjacentHTML('beforeend', `<b>${p4.discord.members.length}</b>`);
        b.addEventListener('mouseenter', () => {
          qmCol = 'list';
          setQm(i);
        });
        b.addEventListener('click', () => qmActivate(i));
        list.appendChild(b);
      });
      setQm(qmSel);
    }
    function setQm(i) {
      const ids = QM.map((q, j) => (q.sep ? -1 : j)).filter((j) => j >= 0);
      if (!ids.includes(i)) i = ids[0];
      qmSel = i;
      $$('.p4-qm-it').forEach((b) => b.classList.toggle('sel', qmCol === 'list' && Number(b.dataset.i) === qmSel));
      qmSubSel = 0;
      renderQmSub();
    }
    function moveQm(dir) {
      const ids = QM.map((q, j) => (q.sep ? -1 : j)).filter((j) => j >= 0);
      const at = ids.indexOf(qmSel);
      setQm(ids[(at + dir + ids.length) % ids.length]);
    }
    function soundItems() {
      const sec = p4.menuModel.find((s) => s.id === 'sound');
      return sec ? sec.items : [];
    }
    // Columna de la derecha: opciones de lo que está marcado
    let qmSubItems = [];
    function renderQmSub() {
      const box = $('.p4-qm-sub');
      const q = QM[qmSel];
      qmSubItems = [];
      box.innerHTML = '';
      if (!q) return;
      const addBtn = (html, run, cls = '') => {
        const b = document.createElement('button');
        b.className = `p4-qm-sb ${cls}`;
        b.innerHTML = html;
        const idx = qmSubItems.length;
        b.dataset.i = idx;
        b.addEventListener('mouseenter', () => {
          qmCol = 'sub';
          setQmSub(idx);
        });
        b.addEventListener('click', () => run());
        box.appendChild(b);
        qmSubItems.push({ el: b, run });
      };
      if (q.id === 'sound') {
        soundItems().forEach((it) => {
          const val = it.type === 'toggle' ? `<span class="p4s-check${it.value ? ' on' : ''}">${it.value ? icon('check') : ''}</span>` : `<span class="p4s-v">${esc(U.optionValueText(it))}</span>`;
          addBtn(`<span class="p4s-l">${esc(it.label)}</span>${val}`, () => p4.ajustes.runOption(it, U.optionNextValue(it, 1)));
        });
      } else if (q.id === 'music') {
        // Música: la canción con su barra, lo que viene y (con Spotify conectado) aleatorio, repetir, me gusta…
        const v = U.spotifyView(p4.spotify);
        const info = document.createElement('div');
        info.className = 'p4-qm-song';
        info.innerHTML = `<div class="p4-qm-cover"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}>${v.cover ? '' : icon('music')}</div><div class="p4-qm-stx"><div class="p4-qm-app">${esc(v.app)}</div><div class="p4-qm-st">${esc(v.title)}</div><div class="p4-qm-sa">${esc(v.artist)}</div>${U.progressHtml(v, 'p4-qm-prog')}</div>`;
        box.appendChild(info);
        if (v.next) {
          const nx = document.createElement('div');
          nx.className = 'p4-qm-next';
          nx.innerHTML = `<small>Siguiente</small><span>${esc(U.nextText(v))}</span>`;
          box.appendChild(nx);
        }
        const row = (n) => {
          const r = document.createElement('div');
          r.className = 'p4-qm-btnrow';
          [...box.children].slice(-n).forEach((b) => r.appendChild(b));
          box.appendChild(r);
          return r;
        };
        if (v.on) {
          addBtn(`${icon('prev')}`, () => call('spotifyControl', 'prev'), 'round');
          addBtn(`${icon(v.playing ? 'pause' : 'play')}`, () => {
            call('spotifyControl', 'toggle');
            if (p4.spotify) p4.renderSpotify({ ...p4.spotify, playing: !p4.spotify.playing });
          }, 'round big');
          addBtn(`${icon('next')}`, () => call('spotifyControl', 'next'), 'round');
          row(3);
        }
        const acts = U.musicActions(v);
        acts.forEach((a) => {
          if (a.id === 'voldown' || a.id === 'volup') return;
          addBtn(`${U.npIcon(a.icon)}<span class="p4s-l">${esc(a.label)}</span>${a.value && a.id !== 'like' ? `<span class="p4s-v">${esc(a.value)}</span>` : ''}`, () => U.musicRun(api, a.id, v, ctx.toast), a.on ? 'on' : '');
          if (a.id === 'like' && acts.some((x) => x.id === 'volup')) {
            addBtn(`${U.npIcon('volDown')}`, () => U.musicRun(api, 'voldown', v, ctx.toast), 'round');
            addBtn(`${U.npIcon('volUp')}`, () => U.musicRun(api, 'volup', v, ctx.toast), 'round');
            const r = row(2);
            const lbl = document.createElement('span');
            lbl.className = 'p4-qm-vol';
            lbl.textContent = `Volumen ${v.volume} %`;
            r.insertBefore(lbl, r.lastChild);
          }
        });
        if (v.appId !== 'auto') addBtn(`${icon('music')}<span>Abrir ${esc(v.app)}</span>`, () => call('spotifyControl', 'open'));
        if (!v.api && v.appId === 'spotify') addBtn(`${U.npIcon('queue')}<span>Conectar Spotify para ver la cola</span>`, () => (closeQm(), call('open', 'setup-spotify')));
      } else if (q.id === 'party') {
        const head = document.createElement('div');
        head.className = 'p4-qm-party';
        if (p4.discord.status === 'ok' && p4.discord.channel) {
          head.innerHTML = `<div class="p4-qm-st">${esc(p4.discord.channel.name)}</div><div class="p4-qm-sa">${esc(p4.discord.channel.guild || 'Mensaje directo')}</div><div class="p4p-members small">${p4.grupo.membersHtml(false)}</div>`;
        } else {
          const st = p4.grupo.statusText();
          head.innerHTML = `<div class="p4-qm-st">${st ? st.t : 'No estás en un canal de voz'}</div>`;
        }
        box.appendChild(head);
        addBtn(`${icon('headset')}<span>Ver grupo</span>`, () => {
          closeQm();
          p4.grupo.open();
        });
      } else if (q.id === 'friends') {
        // Solo los conectados (los que juegan primero), como en el menú rápido de la PS4
        const online = (p4.amigos.data().list || []).filter((f) => f.state !== 0);
        if (p4.amigos.data().status !== 'ok' || !online.length) {
          const info = document.createElement('div');
          info.className = 'p4-qm-party';
          info.innerHTML = `<div class="p4-qm-st">${p4.amigos.data().status === 'loading' ? 'Cargando amigos…' : p4.amigos.data().status === 'ok' ? 'No hay amigos en línea' : esc(p4.amigos.message().t)}</div>`;
          box.appendChild(info);
        }
        online.slice(0, 8).forEach((f) => addBtn(`${p4.amigos.avatar(f, 'small')}<span class="p4f-qtx"><span class="p4f-qn">${esc(f.name)}</span><span class="p4f-qs ${friendClass(f)}">${esc(friendStatus(f))}</span></span>`, () => p4.amigos.openProfile(f), 'p4f-qrow'));
        addBtn(`${icon('people')}<span>${online.length > 8 ? `Ver todos (${online.length} en línea)` : 'Ver todos los amigos'}</span>`, () => {
          closeQm();
          goFromQm(() => p4.amigos.open());
        });
        if (p4.amigos.data().status !== 'loading' && p4.amigos.age() > 20000) p4.amigos.load();
      } else if (q.id === 'power') {
        addBtn(`${icon('swap')}<span>Cambiar de consola</span>`, () => ctx.openSelector());
        addBtn(`${icon('restart')}<span>Reiniciar NostalHub</span>`, () => call('runMenu', 'reload'));
        addBtn(`${icon('power')}<span>Apagar NostalHub</span>`, () => call('runMenu', 'quit'));
      }
      setQmSub(qmSubSel);
    }
    function setQmSub(i) {
      if (!qmSubItems.length) return;
      qmSubSel = (i + qmSubItems.length) % qmSubItems.length;
      qmSubItems.forEach((s, j) => s.el.classList.toggle('sel', qmCol === 'sub' && j === qmSubSel));
      if (qmCol === 'sub' && qmSubItems[qmSubSel]) qmSubItems[qmSubSel].el.scrollIntoView({ block: 'nearest' });
      $$('.p4-qm-it').forEach((b) => b.classList.toggle('sel', qmCol === 'list' && Number(b.dataset.i) === qmSel));
    }
    function qmActivate(i) {
      const q = QM[i];
      if (!q) return;
      qmSel = i;
      if (['sound', 'music', 'party', 'friends', 'power'].includes(q.id)) {
        qmCol = 'sub';
        setQmSub(qmFirst());
        return;
      }
      closeQm();
      if (q.id === 'random') {
        if (p4.games.length) goFromQm(() => p4.ficha.open(p4.games[Math.floor(Math.random() * p4.games.length)]));
      } else if (q.id === 'library') goFromQm(() => p4.biblioteca.open());
      else if (q.id === 'consoles') ctx.openSelector();
      else if (q.id === 'settings') goFromQm(() => p4.ajustes.open());
    }
    // Desde el menú rápido se puede abrir una pantalla estando en cualquier otra
    function goFromQm(fn) {
      if (p4.view === 'func') p4.inicio.closeFunc();
      fn();
    }
    function qmKey(k) {
      if (k === 'Escape' || k === 'Backspace' || k === 'p' || k === 'P') {
        if (qmCol === 'sub' && k !== 'p' && k !== 'P') {
          qmCol = 'list';
          setQmSub(qmSubSel);
        } else closeQm();
        return;
      }
      if (qmCol === 'list') {
        if (k === 'ArrowDown') moveQm(1);
        else if (k === 'ArrowUp') moveQm(-1);
        else if (k === 'ArrowRight' && qmSubItems.length) {
          qmCol = 'sub';
          setQmSub(qmFirst());
        } else if (k === 'Enter') qmActivate(qmSel);
      } else {
        if (k.startsWith('Arrow')) moveQmSub(k);
        else if (k === 'Enter' && qmSubItems[qmSubSel]) qmSubItems[qmSubSel].run();
      }
    }
    // Las opciones de la derecha van en filas: los botones redondos (anterior / pausa / siguiente, volumen) son una
    // fila horizontal (← →), y ↑ ↓ pasa de una fila a la otra. ← en el primero de la fila vuelve a la lista.
    function qmGroups() {
      const groups = [];
      qmSubItems.forEach((s, i) => {
        const row = s.el.parentElement && s.el.parentElement.classList.contains('p4-qm-btnrow') ? s.el.parentElement : null;
        const last = groups[groups.length - 1];
        if (row && last && last.row === row) last.items.push(i);
        else groups.push({ row, items: [i] });
      });
      return groups;
    }
    // En una fila se entra por el botón grande (pausa), si tiene
    const groupEntry = (g) => g.items.find((i) => qmSubItems[i].el.classList.contains('big')) ?? g.items[0];
    function qmFirst() {
      const g = qmGroups()[0];
      return g ? groupEntry(g) : 0;
    }
    function moveQmSub(k) {
      const groups = qmGroups();
      const gi = groups.findIndex((g) => g.items.includes(qmSubSel));
      if (gi < 0) return;
      const g = groups[gi];
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        const j = g.items.indexOf(qmSubSel) + (k === 'ArrowRight' ? 1 : -1);
        if (g.row && j >= 0 && j < g.items.length) setQmSub(g.items[j]);
        else if (k === 'ArrowLeft') {
          qmCol = 'list';
          setQmSub(qmSubSel);
        }
        return;
      }
      const next = groups[(gi + (k === 'ArrowDown' ? 1 : -1) + groups.length) % groups.length];
      setQmSub(groupEntry(next));
    }
    $('.p4-qm-btn').addEventListener('click', () => (qmOpen ? closeQm() : openQm()));
    $('.p4-qm').addEventListener('pointerdown', (e) => {
      if (e.target === e.currentTarget) closeQm();
    });
    return {
      open: openQm,
      close: closeQm,
      key: qmKey,
      isOpen: () => qmOpen,
      // Llegaron datos nuevos: si esa parte está a la vista (o cualquiera, sin decir cuál), se vuelve a dibujar
      refresh(id) {
        if (qmOpen && (!id || (QM[qmSel] && QM[qmSel].id === id))) renderQmSub();
      },
    };
  }

  function pantallaJugando(p4) {
    const { $, api, ctx, root, call } = p4;
    const nowPlaying = U.nowPlaying($('.p4-playing'), api, ctx.toast);
    let playTimer = null;
    // ---------- Iniciar y "Jugando a…" ----------
    async function startGame(g) {
      if (!g || p4.view === 'playing') return;
      const res = await api.launch(g.id);
      if (!res || !res.ok) {
        ctx.toast(`No se pudo abrir: ${(res && res.error) || 'error desconocido'}`);
        return;
      }
      p4.stack.push(p4.view);
      p4.view = 'playing';
      p4.rapido.close();
      const p = $('.p4-playing');
      $('.p4-play-art').innerHTML = '';
      $('.p4-play-art').appendChild(tileArt(p4, g, true));
      $('.p4-play-name').textContent = g.name;
      p.hidden = false;
      p.classList.remove('leave');
      document.body.classList.add('playing');
      root.classList.add('is-playing');
      nowPlaying.start(); // Spotify y Grupo a los lados
      const started = (res && res.startedAt) || Date.now(); // (si ya estabas jugando, sigue desde que empezó)
      const upd = () => {
        const s = Math.floor((Date.now() - started) / 1000);
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        $('.p4-play-time').textContent = h ? `${h}:${pad2(m)}:${pad2(s % 60)}` : `${m}:${pad2(s % 60)}`;
      };
      upd();
      clearInterval(playTimer);
      playTimer = setInterval(upd, 1000);
    }
    async function endPlaying(reason) {
      if (p4.view !== 'playing') return;
      nowPlaying.stop();
      clearInterval(playTimer);
      document.body.classList.remove('playing');
      root.classList.remove('is-playing');
      const p = $('.p4-playing');
      p.classList.add('leave');
      await wait(400);
      p.hidden = true;
      p4.view = p4.stack.pop() || 'home';
      if (reason === 'not-started') ctx.toast('No se detectó que el juego abriera');
    }
    $('[data-p="stop"]').addEventListener('click', () => {
      call('dismissPlaying');
      endPlaying('manual');
    });
    return {
      start: startGame,
      end: endPlaying,
      key(k) {
        if (k === 'Enter') $('[data-p="stop"]').click();
      },
      dispose() {
        nowPlaying.dispose();
        clearInterval(playTimer);
      },
    };
  }
})();
