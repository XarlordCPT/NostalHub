/* Tema Xbox 360: pestañas home / social / settings con mosaicos, carátulas, logros de Steam y Spotify.
   Se registra en window.Themes.x360 y el selector de consolas lo monta/desmonta. */
(() => {
  // ---------- Íconos (dibujos propios, trazo blanco) ----------
  const I = {
    search: '<circle cx="21" cy="21" r="12"/><path d="M30 30l10 10"/>',
    clock: '<circle cx="24" cy="24" r="17"/><path d="M24 13v12l8 5"/>',
    pad: '<path d="M14 15h20c6 0 9 4 10 10l1 6c1 6-5 9-9 5l-5-5H17l-5 5c-4 4-10 1-9-5l1-6c1-6 4-10 10-10Z"/><path d="M15 22v7M11.5 25.5h7"/><circle cx="32" cy="23" r="1.6" fill="currentColor"/><circle cx="36" cy="27" r="1.6" fill="currentColor"/>',
    trophy: '<path d="M16 8h16v10a8 8 0 0 1-16 0Z"/><path d="M16 11H9v3a6 6 0 0 0 7 6M32 11h7v3a6 6 0 0 1-7 6"/><path d="M24 26v8M17 40h14M19 34h10v6H19z"/>',
    person: '<circle cx="24" cy="15" r="7"/><path d="M10 41c0-9 6-14 14-14s14 5 14 14"/>',
    chat: '<path d="M8 10h32v20H22l-9 8v-8H8Z"/><path d="M15 18h18M15 23h12"/>',
    people: '<circle cx="18" cy="16" r="6"/><path d="M6 39c0-8 5-12 12-12s12 4 12 12"/><circle cx="33" cy="18" r="5"/><path d="M31 27c7 0 11 4 11 11"/>',
    gear: '<circle cx="24" cy="24" r="6"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M10.6 37.4l4.2-4.2M33.2 14.8l4.2-4.2"/><circle cx="24" cy="24" r="12"/>',
    folder: '<path d="M5 13h14l4 4h20v22H5Z"/><path d="M5 21h38"/>',
    image: '<rect x="6" y="9" width="36" height="30" rx="3"/><circle cx="17" cy="19" r="4"/><path d="M6 35l11-10 8 7 6-5 11 9"/>',
    key: '<circle cx="15" cy="24" r="8"/><path d="M23 24h20M37 24v7M31 24v5"/>',
    book: '<path d="M8 9h13c2 0 3 1 3 3v29c0-2-1-3-3-3H8Z"/><path d="M40 9H27c-2 0-3 1-3 3v29c0-2 1-3 3-3h13Z"/>',
    swap: '<path d="M8 17h30l-7-7M40 31H10l7 7"/>',
    power: '<path d="M16 12a15 15 0 1 0 16 0"/><path d="M24 6v17"/>',
    dice: '<rect x="8" y="8" width="32" height="32" rx="7"/><circle cx="17" cy="17" r="2.4" fill="currentColor"/><circle cx="31" cy="17" r="2.4" fill="currentColor"/><circle cx="24" cy="24" r="2.4" fill="currentColor"/><circle cx="17" cy="31" r="2.4" fill="currentColor"/><circle cx="31" cy="31" r="2.4" fill="currentColor"/>',
    bag: '<path d="M9 16h30l-3 25H12Z"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/>',
    feed: '<rect x="7" y="8" width="34" height="32" rx="3"/><path d="M13 17h22M13 24h22M13 31h14"/>',
    card: '<rect x="9" y="6" width="30" height="36" rx="3"/><circle cx="24" cy="19" r="5"/><path d="M15 34c0-5 4-8 9-8s9 3 9 8"/>',
    lock: '<rect x="11" y="21" width="26" height="20" rx="3"/><path d="M16 21v-5a8 8 0 0 1 16 0v5"/>',
    prev: '<path d="M14 10v28M38 10 18 24l20 14Z" fill="currentColor"/>',
    next: '<path d="M34 10v28M10 10l20 14-20 14Z" fill="currentColor"/>',
    play: '<path d="M15 9l25 15-25 15Z" fill="currentColor"/>',
    pause: '<path d="M14 10h7v28h-7zM27 10h7v28h-7z" fill="currentColor"/>',
    screen: '<rect x="5" y="8" width="38" height="25" rx="2"/><path d="M18 41h12M24 33v8"/>',
    speaker: '<path d="M8 19h8l10-8v26l-10-8H8Z"/><path d="M32 18a8 8 0 0 1 0 12M36 13a14 14 0 0 1 0 22"/>',
    headset: '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/><path d="M40 40c0 4-5 6-12 6"/>',
    micOff: '<rect x="18" y="6" width="12" height="22" rx="6"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M8 8l32 32"/>',
    deaf: '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/><path d="M6 6l36 36"/>',
    music: '<path d="M19 35V11l20-4v23"/><circle cx="14" cy="35" r="5.5" fill="currentColor"/><circle cx="34" cy="30" r="5.5" fill="currentColor"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${I[name] || ''}</svg>`;

  const MARKUP = `
<div class="xb-bg"></div>
<div class="xb-sheen"></div>

<button class="xb-profile" data-nav-global>
  <span class="xb-pname">—</span>
  <span class="xb-avatar"><img alt="" hidden /></span>
</button>

<nav class="xb-tabs">
  <button class="xb-tab" data-tab="0">home</button>
  <button class="xb-tab" data-tab="1">social</button>
  <button class="xb-tab" data-tab="2">settings</button>
</nav>
<div class="xb-viewtitle"></div>

<section class="xb-panels">
  <div class="xb-panel" data-panel="0">
    <button class="xb-tile xb-last" data-nav data-act="last">
      <div class="xb-last-art"></div>
      <span class="xb-label">Jugar</span>
    </button>
    <button class="xb-tile t-random" data-nav data-act="search">${icon('search')}<span class="xb-label">Buscar</span></button>

    <div class="xb-spotify">
      <div class="sp-disc"><div class="sp-disc-center">${icon('music')}</div></div>
      <div class="sp-eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="sp-info">
        <div class="sp-label">Spotify</div>
        <div class="sp-title">—</div>
        <div class="sp-artist"></div>
        <div class="sp-prog"></div>
        <div class="sp-next"></div>
        <div class="sp-controls">
          <button class="sp-btn" data-nav data-sp="prev" title="Anterior">${icon('prev')}</button>
          <button class="sp-btn big" data-nav data-sp="toggle" title="Reproducir / pausar">${icon('play')}</button>
          <button class="sp-btn" data-nav data-sp="next" title="Siguiente">${icon('next')}</button>
          <button class="sp-open" data-nav data-sp="open">Abrir Spotify</button>
        </div>
      </div>
      <div class="sp-extra">${['shuffle', 'repeat', 'like', 'voldown', 'volup', 'device', 'queue', 'lyrics'].map((id) => `<button class="sp-x" data-nav data-mx="${id}"></button>`).join('')}</div>
    </div>

    <button class="xb-tile row r0" data-nav data-act="recent">${icon('clock')}<span class="xb-label">Recientes</span></button>
    <button class="xb-tile row r1" data-nav data-act="games">${icon('pad')}<span class="xb-label">Mis juegos</span></button>
    <button class="xb-tile row r2" data-nav data-act="profile">${icon('card')}<span class="xb-label">Perfil</span></button>
    <button class="xb-tile row r3" data-nav data-act="menu">${icon('gear')}<span class="xb-label">Ajustes</span></button>
    <button class="xb-tile row r4" data-nav data-act="consoles">${icon('swap')}<span class="xb-label">Consolas</span></button>
  </div>

  <div class="xb-panel" data-panel="1">
    <button class="xb-tile col c0 xb-friends-tile" data-nav data-act="friends">${icon('people')}<span class="xb-party-sub xb-friends-sub"></span><span class="xb-label">Amigos</span></button>
    <button class="xb-tile col c1 xb-party-tile" data-nav data-act="party">${icon('headset')}<span class="xb-party-sub"></span><span class="xb-label">Grupo</span></button>
    <button class="xb-tile col c2" data-nav data-open="steam-store">${icon('bag')}<span class="xb-label">Tienda</span></button>
    <button class="xb-tile col c3" data-nav data-open="steam-profile">${icon('person')}<span class="xb-label">Mi perfil</span></button>

    <div class="xb-me">
      <div class="xb-me-name">—</div>
      <div class="xb-me-score"></div>
      <div class="xb-me-photo"><img alt="" hidden /><div class="xb-me-ph">${icon('person')}</div></div>
    </div>
    <div class="xb-recent">
      <div class="xb-recent-title">Jugados recientemente</div>
      <div class="xb-recent-list"></div>
    </div>
  </div>

  <div class="xb-panel" data-panel="2">
    <button class="xb-tile sq s0" data-nav data-act="menu">${icon('gear')}<span class="xb-label">Ajustes</span></button>
    <button class="xb-tile sq s1" data-nav data-open="steam-profile">${icon('card')}<span class="xb-label">Perfil de Steam</span></button>
    <button class="xb-tile sq s2" data-nav data-open="custom">${icon('folder')}<span class="xb-label">Personalización</span></button>
    <button class="xb-tile sq s3" data-nav data-open="consoles">${icon('image')}<span class="xb-label">Íconos de consolas</span></button>
    <button class="xb-tile sq s4" data-nav data-open="apikey">${icon('key')}<span class="xb-label">Clave de Steam</span></button>
    <button class="xb-tile sq s5" data-nav data-open="manual">${icon('book')}<span class="xb-label">Manual</span></button>
    <button class="xb-tile sq s6" data-nav data-act="consoles">${icon('swap')}<span class="xb-label">Cambiar consola</span></button>
    <button class="xb-tile sq s7" data-nav data-act="quit">${icon('power')}<span class="xb-label">Apagar</span></button>
  </div>
</section>

<!-- Estante de carátulas (Mis juegos / Recientes) -->
<section class="xb-view xb-shelf" hidden>
  <div class="xb-flow"></div>
  <div class="xb-flow-info">
    <div class="xb-flow-name"></div>
    <div class="xb-flow-meta"></div>
  </div>
  <div class="xb-flow-count"></div>
</section>

<!-- Ficha del juego -->
<section class="xb-view xb-detail" hidden>
  <div class="xb-detail-case"></div>
  <div class="xb-detail-info">
    <div class="xb-detail-name"></div>
    <div class="xb-detail-meta"></div>
    <div class="xb-detail-progress" hidden><div class="xb-bar"><i></i></div><span></span></div>
    <div class="xb-detail-desc"></div>
    <div class="xb-detail-actions">
      <button class="xb-tile act green" data-nav data-dact="play">${icon('play')}<span class="xb-label">Jugar</span></button>
      <button class="xb-tile act green" data-nav data-dact="ach">${icon('trophy')}<span class="xb-label">Logros</span></button>
      <button class="xb-tile act grey" data-nav data-dact="back">${icon('swap')}<span class="xb-label">Volver</span></button>
    </div>
  </div>
</section>

<!-- Logros -->
<section class="xb-view xb-ach" hidden>
  <div class="xb-ach-box">
    <div class="xb-ach-head">
      <span class="xb-ach-htitle">Logros</span>
      <span class="xb-ach-hgame"></span>
      <span class="xb-ach-hclock"></span>
    </div>
    <div class="xb-ach-body">
      <div class="xb-ach-sel">
        <div class="xb-ach-top"><span class="xb-ach-name"></span><span class="xb-ach-date"></span></div>
        <div class="xb-ach-sub"></div>
        <div class="xb-ach-desc"></div>
      </div>
      <div class="xb-ach-grid"></div>
      <div class="xb-ach-msg" hidden></div>
      <div class="xb-ach-foot"></div>
    </div>
  </div>
</section>

<!-- Grupo (canal de voz de Discord) -->
<section class="xb-view xb-party" hidden>
  <div class="xb-ach-box xb-party-box">
    <div class="xb-ach-head">
      <span class="xb-ach-htitle">Grupo</span>
      <span class="xb-ach-hgame xb-party-hname"></span>
      <span class="xb-ach-hclock"></span>
    </div>
    <div class="xb-ach-body xb-party-body"></div>
  </div>
</section>

<!-- Amigos (de Steam): lista a la izquierda y la "tarjeta de jugador" del marcado a la derecha -->
<section class="xb-view xb-friends" hidden>
  <div class="xb-ach-box xb-fr-box">
    <div class="xb-ach-head">
      <span class="xb-ach-htitle">Amigos</span>
      <span class="xb-ach-hgame xb-fr-count"></span>
      <span class="xb-ach-hclock"></span>
    </div>
    <div class="xb-ach-body xb-fr-body">
      <div class="xb-fr-list"></div>
      <div class="xb-fr-card"></div>
      <div class="xb-fr-msg" hidden></div>
    </div>
  </div>
</section>

<!-- Jugando -->
<section class="xb-view xb-playing" hidden>
  <div class="xb-play-box">
    <div class="xb-play-case"></div>
    <div class="xb-play-info">
      <div class="xb-play-label">Jugando a</div>
      <div class="xb-play-name"></div>
      <div class="xb-play-time">0:00</div>
      ${window.NostalHubUtil.clockHtml()}
      <button class="xb-tile act green" data-nav data-pact="stop">${icon('swap')}<span class="xb-label">Volver al menú</span></button>
    </div>
  </div>
</section>

<!-- Confirmación de apagado -->
<div class="xb-confirm" hidden>
  <div class="xb-confirm-box">
    <div class="xb-confirm-title">¿Cerrar NostalHub?</div>
    <div class="xb-confirm-actions">
      <button class="xb-tile act green" data-nav data-cact="yes"><span class="xb-label">Cerrar</span></button>
      <button class="xb-tile act grey" data-nav data-cact="no"><span class="xb-label">Cancelar</span></button>
    </div>
  </div>
</div>

<!-- La Guía (ajustes): se desliza encima, como al apretar el botón central del control -->
<div class="xb-guide" hidden>
  <div class="xg-panel">
    <div class="xg-top">
      <div class="xg-orb"><i></i></div>
      <div class="xg-user">
        <span class="xg-avatar"><img alt="" hidden /></span>
        <span class="xg-name">—</span>
      </div>
      <div class="xg-clock"></div>
    </div>
    <div class="xg-tabs"></div>
    <div class="xg-tabname"></div>
    <div class="xg-list"></div>
    <div class="xg-desc"></div>
    <div class="xg-foot">
      <span class="xb-key">Enter</span><span class="xg-hint">Seleccionar</span>
      <span class="xb-key">Q / E</span><span class="xg-hint">Pestañas</span>
      <span class="xb-key">Esc</span><span class="xg-hint">Cerrar</span>
    </div>
  </div>
</div>

<footer class="xb-hints"></footer>
`;

  const PANEL_SHIFT = 1474;
  const U = window.NostalHubUtil;
  const { wait, pad2 } = U;
  const { ago, hours, escapeHtml } = U;

  // Caja del juego: carátula vertical, o una armada con el fondo y el logo si no hay. Si la imagen es animada, en la
  // biblioteca y en los recientes queda quieta (su primer cuadro) y solo se anima la marcada (como en la Wii): muchas
  // animaciones a la vez trababan la pantalla. En la ficha y en "Jugando a…" (una sola caja, 'big' y 'mid') sí se anima.
  let doneIds = new Set(); // appId de los juegos al 100 % (lo pone loadSummary): su caja lleva medalla dorada
  function buildCase(g, size = '') {
    const el = document.createElement('div');
    el.className = `xb-case ${size}`;
    el.dataset.gameId = g.id; // clic derecho → cambiar imágenes
    const art = document.createElement('div');
    art.className = 'xb-case-art';
    const pic = g.cover || (g.hero || g.tile) || '';
    if (size === 'big' || size === 'mid') art.style.backgroundImage = pic ? `url("${pic}")` : '';
    else window.NostalHubUtil.stillBackground(art, pic);
    if (!g.cover) {
      art.classList.add('made');
      const top = document.createElement('div');
      top.className = 'xb-case-made-title';
      if (g.logo) {
        const img = document.createElement('img');
        img.src = g.logo;
        img.alt = '';
        top.appendChild(img);
      } else {
        top.textContent = g.name;
      }
      art.appendChild(top);
    }
    el.innerHTML = '<div class="xb-case-spine"></div><div class="xb-case-gloss"></div>';
    el.prepend(art);
    if (g.appId && doneIds.has(String(g.appId))) el.insertAdjacentHTML('beforeend', window.NostalHubUtil.completeBadge('medal', 'on-icon'));
    return el;
  }

  window.Themes = window.Themes || {};
  window.Themes.x360 = { mount };

  // root: contenedor del tema. ctx: { api, stage, stageRect, toast, openSelector }
  // El tema va separado por pantallas (una función cada una, más abajo). Todas reciben `s`, que tiene lo que es de
  // todas (en qué vista se está y las anteriores, la pestaña, los juegos, el resumen de logros, la música, qué está
  // marcado) y las otras pantallas (s.inicio, s.estante, s.ficha, s.logros…). Lo de una sola queda en su función.
  function mount(root, ctx) {
    root.innerHTML = MARKUP;
    const api = ctx.api;
    const $ = (sel) => root.querySelector(sel);
    const $$ = (sel) => [...root.querySelectorAll(sel)];
    const call = (fn, ...a) => (typeof api[fn] === 'function' ? api[fn](...a) : Promise.resolve(null));
    const s = {
      root,
      ctx,
      api,
      $,
      $$,
      call,
      view: 'home', // home | shelf | detail | ach | playing | confirm | guide | party | friends
      stack: [], // vistas anteriores, para volver con Esc
      tab: 0, // pestaña del inicio
      games: [],
      summary: { done: 0, total: 0, perGame: {}, hasKey: false },
      spotify: null,
      focused: null, // el botón marcado
    };
    const offs = [];
    // Hora de las pantallas de logros, Grupo y amigos
    s.tickClock = () => {
      const d = new Date();
      $$('.xb-ach-hclock').forEach((el) => (el.textContent = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`));
    };

    s.jugando = pantallaJugando(s);
    navegacion(s);
    s.inicio = pantallaInicio(s);
    s.estante = pantallaEstante(s);
    s.ficha = pantallaFicha(s);
    s.logros = pantallaLogros(s);
    s.confirmar = confirmarApagado(s);
    s.guia = pantallaGuia(s);
    s.grupo = pantallaGrupo(s);
    s.amigos = pantallaAmigos(s);

    // ---------- Teclado ----------
    // Buscar un juego o uno al azar (la ventanita común): mosaico Buscar o tecla B
    s.buscar = () => U.gameFinder(api, { games: () => s.games, toast: ctx.toast, open: (g) => s.ficha.open(g) });
    function onKey(e) {
      const k = e.key;
      const dir = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[k];
      // Enter/espacio no deben "apretar" además el último botón clickeado con el mouse
      if (k === 'Enter' || k === ' ') e.preventDefault();
      if (s.view === 'guide') return s.guia.key(e);
      if ((k === 'b' || k === 'B') && (s.view === 'home' || s.view === 'shelf')) return s.buscar();
      if ((k === 'g' || k === 'G') && (s.view === 'home' || s.view === 'shelf' || s.view === 'detail')) return s.guia.open();
      if (s.view === 'home') s.inicio.key(k, dir);
      else if (s.view === 'shelf') s.estante.key(k, dir);
      else if (s.view === 'detail' || s.view === 'confirm' || s.view === 'playing' || s.view === 'party') {
        if (dir) s.move(dir);
        else if (k === 'Enter' && s.focused) s.focused.click();
        else if (k === 'Escape' || k === 'Backspace') {
          if (s.view === 'detail' || s.view === 'party') s.back();
          else if (s.view === 'confirm') s.confirmar.close();
        }
      } else if (s.view === 'friends') s.amigos.key(k);
      else if (s.view === 'ach') s.logros.key(k, dir);
    }
    window.addEventListener('keydown', onKey);

    // ---------- Datos ----------
    let doneKey = '';
    async function loadSummary(sum) {
      s.summary = sum || (await call('getAchievementSummary')) || s.summary;
      // Juegos al 100 %: si cambian, se vuelven a dibujar las cajas con su medalla
      const k = U.completeKey(s.summary);
      if (k !== doneKey) {
        doneKey = k;
        doneIds = new Set(k ? k.split(',') : []);
        setGames(s.games);
        if (s.view === 'shelf') s.estante.render();
      }
      s.ficha.refresh();
      const el = $('.xb-me-score');
      if (!s.summary.hasKey) {
        el.innerHTML = `<button class="xb-link" data-nav data-open="apikey">${icon('key')} Agrega tu clave de Steam para ver tus logros</button>`;
        el.querySelector('button').addEventListener('click', () => call('open', 'apikey'));
      } else {
        el.innerHTML = `${icon('trophy')}<b>${s.summary.done}</b><span>de ${s.summary.total} logros</span>`;
      }
    }
    function setGames(list) {
      s.games = list || [];
      s.ficha.gamesChanged();
      s.ficha.refresh();
      s.inicio.renderHome();
      s.inicio.renderRecent();
      s.estante.gamesChanged();
    }

    offs.push(api.onGamesUpdated(setGames));
    offs.push(api.onGameEnded(({ reason }) => s.jugando.end(reason)));
    if (api.onSpotify) offs.push(api.onSpotify(s.inicio.renderSpotify));
    if (api.onSteamSummary)
      offs.push(
        api.onSteamSummary((sum) => {
          loadSummary(sum);
          s.inicio.renderRecent();
        })
      );
    if (api.onSteamChanged)
      offs.push(
        api.onSteamChanged(() => {
          s.inicio.loadProfile();
          loadSummary();
        })
      );

    s.inicio.setTab(0, false);
    s.homeHints();
    s.inicio.renderSpotify({ supported: true, running: false });
    call('spotifyWatch', true).then((data) => data && s.inicio.renderSpotify(data));
    call('discordWatch', true).then((data) => data && s.grupo.renderDiscord(data));
    if (api.onDiscord) offs.push(api.onDiscord(s.grupo.renderDiscord));
    s.inicio.loadProfile();
    loadSummary().then(s.inicio.renderRecent);
    s.amigos.load(); // para el "N amigos en línea" del mosaico
    const clockTimer = setInterval(s.tickClock, 15000);
    api.getState().then((st) => {
      setGames(st.games);
      root.classList.add('intro');
      setTimeout(() => root.classList.remove('intro'), 1500);
      s.setFocus(s.firstIn(s.scope()));
    });

    // Un logro recién ganado con la lista de logros de ese juego abierta: se vuelve a pedir (U.onNewAchievement)
    const offLogro = U.onNewAchievement(api, () => s.logros.vivo(), () => s.logros.recargar());
    return {
      unmount() {
        offLogro();
        U.liveBackground(null, 'x360-estante');
        s.jugando.dispose();
        clearInterval(clockTimer);
        s.amigos.dispose();
        window.removeEventListener('keydown', onKey);
        offs.forEach((off) => off && off());
        call('spotifyWatch', false);
        call('discordWatch', false);
        document.body.classList.remove('playing');
        root.classList.remove('in-view', 'intro');
        root.innerHTML = '';
      },
    };
  }

  // ---------- Lo que usan todas: qué está marcado, moverse con las flechas, pistas de teclas y cambiar de vista ----------
  function navegacion(s) {
    const { $, $$, root } = s;
    // ---------- Foco y navegación con flechas ----------
    function scope() {
      if (s.view === 'confirm') return $('.xb-confirm');
      if (s.view === 'home') return $(`.xb-panel[data-panel="${s.tab}"]`);
      if (s.view === 'detail') return $('.xb-detail');
      if (s.view === 'playing') return $('.xb-playing');
      if (s.view === 'party') return $('.xb-party');
      return null;
    }
    function visible(el) {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }
    function setFocus(el) {
      if (s.focused) s.focused.classList.remove('focus');
      s.focused = el || null;
      if (s.focused) s.focused.classList.add('focus');
    }
    function firstIn(sc) {
      const els = sc ? [...sc.querySelectorAll('[data-nav]')].filter(visible) : [];
      return els[0] || null;
    }
    function move(dir) {
      const sc = scope();
      if (!sc) return false;
      const els = [...sc.querySelectorAll('[data-nav]')].filter(visible);
      if (!s.focused || !sc.contains(s.focused)) {
        setFocus(els[0]);
        return true;
      }
      const a = s.focused.getBoundingClientRect();
      const ax = a.left + a.width / 2;
      const ay = a.top + a.height / 2;
      let best = null;
      let bestScore = Infinity;
      for (const el of els) {
        if (el === s.focused) continue;
        const b = el.getBoundingClientRect();
        const dx = b.left + b.width / 2 - ax;
        const dy = b.top + b.height / 2 - ay;
        let main, cross;
        if (dir === 'right') [main, cross] = [dx, dy];
        else if (dir === 'left') [main, cross] = [-dx, dy];
        else if (dir === 'down') [main, cross] = [dy, dx];
        else [main, cross] = [-dy, dx];
        if (main <= 4) continue;
        const score = main + Math.abs(cross) * 2;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      if (best) setFocus(best);
      return !!best;
    }
    root.addEventListener('mouseover', (e) => {
      const el = e.target.closest('[data-nav]');
      if (el && root.contains(el)) setFocus(el);
    });

    // ---------- Pistas de teclas abajo a la izquierda ----------
    function hints(list) {
      $('.xb-hints').innerHTML = list.map(([k, t]) => `<span class="xb-key">${k}</span><span class="xb-hint">${t}</span>`).join('');
    }
    function homeHints() {
      hints([['Enter', 'Seleccionar'], ['Q / E', 'Cambiar pestaña'], ['G', 'Guía'], ['Esc', 'Consolas']]);
    }

    // ---------- Vistas (estante, ficha, logros, jugando) ----------
    function showView(name, title = '') {
      if (name !== 'shelf') U.liveBackground(null, 'x360-estante'); // la biblioteca queda escondida: nada animado ahí
      if (s.view !== name) s.stack.push(s.view);
      s.view = name;
      root.classList.toggle('in-view', name !== 'home');
      $$('.xb-view').forEach((v) => (v.hidden = !v.classList.contains(`xb-${name}`)));
      $('.xb-viewtitle').textContent = title;
    }
    function back() {
      const prev = s.stack.pop() || 'home';
      $$('.xb-view').forEach((v) => (v.hidden = true));
      s.view = prev;
      root.classList.toggle('in-view', prev !== 'home');
      if (prev === 'home') {
        $('.xb-viewtitle').textContent = '';
        s.homeHints();
        s.setFocus(s.firstIn(s.scope()));
      } else if (prev === 'shelf') {
        s.estante.showAgain();
      } else if (prev === 'detail') {
        $('.xb-detail').hidden = false;
        $('.xb-viewtitle').textContent = '';
        s.ficha.hints();
        s.setFocus(root.querySelector('[data-dact="ach"]'));
      }
    }
    Object.assign(s, { scope, setFocus, firstIn, move, hints, homeHints, showView, back });
  }

  // ---------- Inicio: las 3 pestañas con sus mosaicos, la música, el perfil y los juegos recientes ----------
  function pantallaInicio(s) {
    const { $, $$, api, ctx, call } = s;
    // ---------- Pestañas (panorama) ----------
    function setTab(t, animate = true) {
      s.tab = (t + 3) % 3;
      $$('.xb-tab').forEach((b) => b.classList.toggle('on', Number(b.dataset.tab) === s.tab));
      $$('.xb-panel').forEach((p) => {
        const i = Number(p.dataset.panel);
        let d = i - s.tab;
        if (d > 1) d -= 3;
        if (d < -1) d += 3;
        p.style.transition = animate ? '' : 'none';
        p.style.transform = `translateX(${296 + d * PANEL_SHIFT}px)`;
        p.classList.toggle('on', d === 0);
        p.classList.toggle('far', Math.abs(d) > 1);
      });
      if (s.view === 'home') s.setFocus(s.firstIn(s.scope()));
    }
    $$('.xb-tab').forEach((b) => b.addEventListener('click', () => s.view === 'home' && setTab(Number(b.dataset.tab))));
    // Clic en un panel vecino (el que se asoma) = ir a esa pestaña
    $$('.xb-panel').forEach((p) =>
      p.addEventListener(
        'click',
        (e) => {
          if (s.view !== 'home' || p.classList.contains('on')) return;
          e.stopPropagation();
          e.preventDefault();
          setTab(Number(p.dataset.panel));
        },
        true
      )
    );
    $('.xb-profile').addEventListener('click', () => s.view === 'home' && setTab(1));

    // ---------- Home ----------
    function lastGame() {
      return [...s.games].filter((g) => g.lastPlayed).sort((a, b) => b.lastPlayed - a.lastPlayed)[0] || s.games[0] || null;
    }
    function renderHome() {
      const g = lastGame();
      const art = $('.xb-last-art');
      const label = $('.xb-last .xb-label');
      if (g) {
        art.style.backgroundImage = g.hero || g.tile ? `url("${g.hero || g.tile}")` : '';
        art.innerHTML = g.logo ? `<img src="${escapeHtml(g.logo)}" alt="" />` : '';
        label.textContent = `Jugar ${g.name}`;
        $('.xb-last').dataset.gameId = g.id; // clic derecho / tecla I → imágenes de este juego
      } else {
        delete $('.xb-last').dataset.gameId;
        art.style.backgroundImage = '';
        art.innerHTML = '';
        label.textContent = 'Sin juegos';
      }
    }

    function act(name) {
      if (name === 'last') {
        const g = lastGame();
        if (g) s.ficha.open(g);
      } else if (name === 'search') s.buscar();
      else if (name === 'recent') s.estante.open('recent');
      else if (name === 'games') s.estante.open('games');
      else if (name === 'profile') s.inicio.setTab(1);
      else if (name === 'party') s.grupo.open();
      else if (name === 'friends') s.amigos.open();
      else if (name === 'menu') s.guia.open();
      else if (name === 'consoles') ctx.openSelector();
      else if (name === 'quit') s.confirmar.open();
    }
    $$('[data-act]').forEach((b) => b.addEventListener('click', () => s.view === 'home' && act(b.dataset.act)));
    $$('[data-open]').forEach((b) => b.addEventListener('click', () => s.view === 'home' && call('open', b.dataset.open)));

    // ---------- Spotify ----------
    function renderSpotify(data) {
      s.spotify = data || s.spotify;
      const box = $('.xb-spotify');
      const st = s.spotify || {};
      const v = U.spotifyView(st);
      box.classList.toggle('playing', !!v.playing);
      box.classList.toggle('off', !v.on);
      box.classList.toggle('has-api', v.api);
      let title = v.title;
      let artist = v.artist;
      if (st.supported === false) artist = 'Disponible en Windows con la app de escritorio';
      else if (v.on && !st.title) artist = `Dale play en ${v.app}`;
      $('.sp-title').textContent = title;
      $('.sp-artist').textContent = artist || '';
      $('.sp-label').textContent = v.on ? `${v.app} · ${v.playing ? 'Sonando' : 'En pausa'}${v.device && v.deviceType !== 'Computer' ? ` · en ${v.device}` : ''}` : v.app;
      $('.sp-open').textContent = `Abrir ${v.app}`;
      $('.sp-open').hidden = v.appId === 'auto';
      $('[data-sp="toggle"]').innerHTML = icon(v.playing ? 'pause' : 'play');
      $('.sp-prog').innerHTML = U.progressHtml(v);
      $('.sp-next').innerHTML = v.next ? `<small>Siguiente</small>${escapeHtml(U.nextText(v))}` : '';
      // Botones de la derecha (con Spotify conectado): aleatorio, repetir, me gusta, volumen, dispositivo y cola
      const acts = U.musicActions(v);
      $$('.sp-x').forEach((b) => {
        const a = acts.find((x) => x.id === b.dataset.mx);
        b.hidden = !a;
        if (!a) return;
        b.classList.toggle('on', !!a.on);
        b.title = `${a.label}${a.value ? `: ${a.value}` : ''}`;
        b.innerHTML = `${U.npIcon(a.icon)}${a.id === 'volup' || a.id === 'voldown' ? '' : ''}`;
      });
      if (s.focused && s.focused.hidden) s.setFocus(s.firstIn(s.scope()));
      // Portada del álbum en la etiqueta del disco
      const label = $('.sp-disc-center');
      const cover = v.on && v.cover ? v.cover : null;
      label.classList.toggle('has-cover', !!cover);
      label.style.backgroundImage = cover ? `url("${cover}")` : '';
    }
    $$('.sp-x').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (s.view !== 'home') return;
        U.musicRun(api, b.dataset.mx, U.spotifyView(s.spotify), ctx.toast);
      })
    );
    $$('[data-sp]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (s.view !== 'home') return;
        const cmd = b.dataset.sp;
        call('spotifyControl', cmd);
        // respuesta inmediata en pantalla mientras llega el estado real
        if (cmd === 'toggle' && s.spotify && s.spotify.running) renderSpotify({ ...s.spotify, playing: !s.spotify.playing });
      })
    );

    // ---------- Perfil ----------
    async function loadProfile() {
      const p = (await call('getSteamProfile')) || { name: 'Jugador' };
      $('.xb-pname').textContent = p.name || 'Jugador';
      $('.xb-me-name').textContent = p.name || 'Jugador';
      for (const img of [$('.xb-avatar img'), $('.xb-me-photo img')]) {
        if (p.avatar) {
          img.src = p.avatar;
          img.hidden = false;
        } else img.hidden = true;
      }
      $('.xb-me-ph').hidden = !!p.avatar;
    }
    function renderRecent() {
      const list = $('.xb-recent-list');
      list.innerHTML = '';
      [...s.games]
        .filter((g) => g.lastPlayed)
        .sort((a, b) => b.lastPlayed - a.lastPlayed)
        .slice(0, 4)
        .forEach((g) => {
          const row = document.createElement('button');
          row.className = 'xb-recent-row';
          row.dataset.nav = '';
          row.appendChild(buildCase(g, 'mini'));
          const t = document.createElement('div');
          const per = s.summary.perGame && g.appId && s.summary.perGame[g.appId];
          t.innerHTML = `<div class="xb-recent-name">${escapeHtml(g.name)}</div><div class="xb-recent-meta">${escapeHtml(
            [ago(g.lastPlayed), per && per.total ? `${per.done}/${per.total} logros` : ''].filter(Boolean).join(' · ')
          )}${U.isComplete(per) ? ` <span class="nh-done-text">${U.completeBadge('medal')} Completado</span>` : ''}</div>`;
          row.appendChild(t);
          row.addEventListener('click', () => s.view === 'home' && s.ficha.open(g));
          list.appendChild(row);
        });
      if (!list.children.length) list.innerHTML = '<div class="xb-recent-empty">Todavía no hay juegos recientes</div>';
    }
    function key(k, dir) {
      if (k === 'q' || k === 'Q' || k === 'PageUp') setTab(s.tab - 1);
      else if (k === 'e' || k === 'E' || k === 'PageDown') setTab(s.tab + 1);
      else if (dir) {
        if (!s.move(dir) && (dir === 'left' || dir === 'right')) setTab(s.tab + (dir === 'right' ? 1 : -1));
      } else if (k === 'Enter' && s.focused) s.focused.click();
      else if (k === 'Escape') ctx.openSelector();
    }
    return { key, setTab, renderHome, renderRecent, renderSpotify, loadProfile };
  }

  // ---------- Estante de carátulas ----------
  function pantallaEstante(s) {
    const { $, $$, ctx } = s;
    let shelfList = [];
    let shelfSel = 0;
    let shelfMode = 'games';
    // Mis juegos: Nombre, Jugado recientemente, Horas jugadas o % de logros (tecla O / botón Y)
    const order = U.gameOrder('x360', { def: 'name' });
    function shelfGames(mode) {
      return mode === 'recent' ? [...s.games].filter((g) => g.lastPlayed).sort((a, b) => b.lastPlayed - a.lastPlayed) : order.apply(s.games, s.summary);
    }
    function nextSort() {
      if (s.view !== 'shelf' || shelfMode === 'recent') return;
      const keep = shelfList[shelfSel] && shelfList[shelfSel].id;
      order.next();
      shelfList = shelfGames(shelfMode);
      shelfSel = Math.max(0, shelfList.findIndex((g) => g.id === keep));
      renderShelf();
      shelfHints();
      ctx.sound('move');
    }
    function openShelf(mode) {
      shelfMode = mode;
      shelfList = shelfGames(mode);
      if (!shelfList.length) {
        ctx.toast(mode === 'recent' ? 'Todavía no hay juegos recientes' : 'No hay juegos');
        return;
      }
      shelfSel = 0;
      s.showView('shelf', mode === 'recent' ? 'recientes' : 'mis juegos');
      renderShelf(false);
      shelfHints();
      s.setFocus(null);
    }
    function showShelfAgain() {
      $('.xb-shelf').hidden = false;
      $('.xb-viewtitle').textContent = shelfMode === 'recent' ? 'recientes' : 'mis juegos';
      layoutShelf();
      shelfHints();
    }
    function shelfHints() {
      if (shelfMode === 'recent') return s.hints([['← →', 'Elegir'], ['Enter', 'Abrir'], ['Esc', 'Atrás']]);
      s.hints([['← →', 'Elegir'], ['Enter', 'Abrir'], ['O', `Ordenar: ${order.label()}`], ['Esc', 'Atrás']]);
      const h = $$('.xb-hints .xb-hint')[2];
      if (h) {
        h.classList.add('xb-hint-btn');
        h.addEventListener('click', () => nextSort());
      }
    }
    function renderShelf() {
      const flow = $('.xb-flow');
      flow.innerHTML = '';
      shelfList.forEach((g, i) => {
        const item = document.createElement('div');
        item.className = 'xb-flow-item';
        item.dataset.i = i;
        item.appendChild(buildCase(g));
        item.addEventListener('click', () => {
          if (s.view !== 'shelf') return;
          if (i === shelfSel) s.ficha.open(g);
          else setShelf(i);
        });
        flow.appendChild(item);
      });
      layoutShelf(false);
    }
    function setShelf(i) {
      shelfSel = Math.max(0, Math.min(shelfList.length - 1, i));
      layoutShelf();
    }
    function layoutShelf(animate = true) {
      $$('.xb-flow-item').forEach((el) => {
        const d = Number(el.dataset.i) - shelfSel;
        const ad = Math.abs(d);
        const sign = Math.sign(d);
        el.style.transition = animate ? '' : 'none';
        if (ad > 7) {
          el.style.opacity = 0;
          el.style.pointerEvents = 'none';
          el.style.transform = `translateX(${sign * 1100}px) scale(0.6)`;
          return;
        }
        const x = d === 0 ? 0 : sign * (290 + (ad - 1) * 118);
        el.style.transform = d === 0 ? 'translateX(0) translateZ(120px) scale(1.06)' : `translateX(${x}px) rotateY(${-sign * 58}deg) scale(0.84)`;
        el.style.zIndex = 100 - ad;
        el.style.opacity = ad > 5 ? 0.35 : 1;
        el.style.pointerEvents = '';
        el.classList.toggle('sel', d === 0);
      });
      // Solo la caja del centro se anima (si su imagen es animada); la que estaba animada vuelve a su primer cuadro
      const center = $(`.xb-flow-item[data-i="${shelfSel}"] .xb-case-art`);
      U.liveBackground(s.view === 'shelf' ? center : null, 'x360-estante', 300);
      const g = shelfList[shelfSel];
      if (!g) return;
      $('.xb-flow-name').textContent = g.name;
      const per = s.summary.perGame && g.appId && s.summary.perGame[g.appId];
      const meta = [
        g.lastPlayed ? `Jugado ${ago(g.lastPlayed)}` : 'Sin jugar todavía',
        hours(g.playtimeMin),
        per && per.total ? `${per.done} de ${per.total} logros` : '',
      ]
        .filter(Boolean)
        .join('   ·   ');
      $('.xb-flow-meta').innerHTML = escapeHtml(meta) + (U.isComplete(per) ? `   ·   <span class="nh-done-text">${U.completeBadge('medal')} Completado</span>` : '');
      $('.xb-flow-count').textContent = `${shelfSel + 1} de ${shelfList.length}`;
    }
    let wheelLock = 0;
    $('.xb-shelf').addEventListener('wheel', (e) => {
      if (s.view !== 'shelf' || Date.now() < wheelLock) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 8) return;
      setShelf(shelfSel + (d > 0 ? 1 : -1));
      wheelLock = Date.now() + 120;
    });
    function key(k, dir) {
      if (dir === 'left') setShelf(shelfSel - 1);
      else if (dir === 'right') setShelf(shelfSel + 1);
      else if (k === 'Enter') s.ficha.open(shelfList[shelfSel]);
      else if (k === 'o' || k === 'O') nextSort();
      else if (k === 'Escape' || k === 'Backspace') s.back();
    }
    // Llegó la lista de juegos de nuevo (por ejemplo, al terminar de jugar): se vuelve a ordenar, así el que jugaste
    // queda primero en Recientes, y se mantiene marcado el mismo. Antes quedaba el orden viejo hasta salir y volver a entrar.
    function gamesChanged() {
      if (!shelfList.length) return; // (todavía no se abre)
      const keepId = shelfList[shelfSel] && shelfList[shelfSel].id;
      const antes = shelfList.map((g) => g.id).join();
      const nueva = shelfGames(shelfMode);
      if (!nueva.length) return;
      shelfList = nueva;
      const idx = shelfList.findIndex((g) => g.id === keepId);
      shelfSel = idx >= 0 ? idx : Math.min(shelfSel, shelfList.length - 1);
      if (shelfList.map((g) => g.id).join() !== antes) renderShelf();
      else layoutShelf(false);
    }
    return { key, gamesChanged, open: openShelf, showAgain: showShelfAgain, render: renderShelf };
  }

  // ---------- Ficha del juego ----------
  function pantallaFicha(s) {
    const { $, $$, ctx, root } = s;
    let current = null; // juego en la ficha
    function detailHints() {
      s.hints([['Enter', 'Seleccionar'], ['Esc', 'Atrás']]);
    }
    function openDetail(g) {
      current = g;
      s.showView('detail');
      $('.xb-detail').dataset.gameCurrent = g.id; // clic derecho / tecla I → imágenes de este juego
      const box = $('.xb-detail-case');
      box.innerHTML = '';
      box.appendChild(buildCase(g, 'big'));
      $('.xb-detail-name').textContent = g.name;
      paintDetailInfo(g);
      $('.xb-detail-desc').textContent = g.description || '';
      const achBtn = root.querySelector('[data-dact="ach"]');
      achBtn.classList.toggle('disabled', !g.hasAch);
      $('.xb-detail').classList.remove('enter');
      void $('.xb-detail').offsetWidth;
      $('.xb-detail').classList.add('enter');
      detailHints();
      s.setFocus(root.querySelector('[data-dact="play"]'));
    }
    // Horas, "jugado hace…" y logros de la ficha (también cuando llegan datos nuevos con la ficha abierta)
    function paintDetailInfo(g) {
      $('.xb-detail-meta').textContent = [
        { steam: 'Steam', exe: 'Programa', shortcut: 'Acceso directo', url: 'Launcher', minecraft: 'Launcher de Minecraft', emulator: 'Emulador' }[g.type] || '',
        hours(g.playtimeMin),
        g.lastPlayed ? `Jugado ${ago(g.lastPlayed)}` : '',
      ]
        .filter(Boolean)
        .join('   ·   ');
      const per = s.summary.perGame && g.appId && s.summary.perGame[g.appId];
      const prog = $('.xb-detail-progress');
      prog.hidden = !(per && per.total);
      if (per && per.total) {
        const done = U.isComplete(per);
        prog.classList.toggle('done', done); // 100 %: barra y texto dorados, con medalla
        prog.querySelector('i').style.width = `${(per.done / per.total) * 100}%`;
        prog.querySelector('span').innerHTML = done ? `${U.completeBadge('medal')} Completado · ${per.done} de ${per.total} logros` : `${per.done} de ${per.total} logros`;
        prog.querySelector('span').classList.toggle('nh-done-text', done);
      }
    }
    $$('[data-dact]').forEach((b) =>
      b.addEventListener('click', () => {
        if (s.view !== 'detail' || !current) return;
        const a = b.dataset.dact;
        if (a === 'play') s.jugando.start(current);
        else if (a === 'ach') {
          if (!current.hasAch) ctx.toast('Este juego no tiene lista de logros');
          else s.logros.open(current);
        } else s.back();
      })
    );
    return {
      open: openDetail,
      hints: detailHints,
      // Horas y logros al día (después de jugar o cuando llega un resumen nuevo), también con los logros encima
      refresh() {
        if (current && (s.view === 'detail' || s.stack.includes('detail'))) paintDetailInfo(current);
      },
      gamesChanged() {
        if (current) current = s.games.find((g) => g.id === current.id) || current;
      },
    };
  }

  // ---------- Logros ----------
  function pantallaLogros(s) {
    const { $, $$, root, call } = s;
    let achList = [];
    let achSel = 0;
    let achToken = 0;
    let achGame = null;
    async function openAchievements(g) {
      achGame = g;
      s.showView('ach');
      s.hints([['Flechas', 'Mover'], ['Esc', 'Atrás']]);
      s.setFocus(null);
      s.tickClock();
      $('.xb-ach-hgame').textContent = g.name;
      const grid = $('.xb-ach-grid');
      const msg = $('.xb-ach-msg');
      grid.innerHTML = '';
      $('.xb-ach-sel').style.visibility = 'hidden';
      $('.xb-ach-foot').textContent = '';
      msg.hidden = false;
      msg.innerHTML = '<div class="xb-spinner"></div>Cargando logros…';
      const token = ++achToken;
      const res = (await call('getAchievements', g.appId)) || { status: 'error', list: [] };
      if (token !== achToken || s.view !== 'ach') return;

      if (res.status !== 'ok') {
        // El de "conecta tu Steam" dice dónde está en la Xbox (el mosaico Clave de Steam); los demás son los de siempre
        msg.innerHTML =
          res.status === 'no-key'
            ? 'Para ver tus logros, conecta tu Steam.<br><small>settings → "Clave de Steam" (se hace aquí mismo, en 1 minuto).</small>'
            : U.achievementMessage(res);
        return;
      }
      msg.hidden = true;
      // Por set; en cada uno, desbloqueados primero (más recientes arriba) y después los bloqueados
      achList = U.sortAchievements(res.list);
      achList.forEach((a, i) => {
        const head = U.achievementSetHead(achList, i);
        if (head) grid.insertAdjacentHTML('beforeend', U.setHeadHtml('xb-ach-set', head));
        const cell = document.createElement('button');
        cell.className = `xb-ach-cell${a.done ? '' : ' locked'}`;
        cell.dataset.i = i;
        cell.innerHTML = `<img src="${escapeHtml(a.done ? a.icon : a.iconGray || a.icon)}" alt="" />${a.done ? '' : `<span class="xb-ach-lock">${icon('lock')}</span>`}`;
        cell.addEventListener('mouseenter', () => setAch(i, false));
        cell.addEventListener('click', () => setAch(i, false));
        grid.appendChild(cell);
      });
      $('.xb-ach-foot').textContent = `${res.done} de ${res.total} desbloqueados`;
      $('.xb-ach-sel').style.visibility = '';
      setAch(0);
    }
    function setAch(i, scroll = true) {
      if (!achList.length) return;
      achSel = Math.max(0, Math.min(achList.length - 1, i));
      $$('.xb-ach-cell').forEach((c) => c.classList.toggle('sel', Number(c.dataset.i) === achSel));
      const a = achList[achSel];
      const secret = a.hidden && !a.done;
      $('.xb-ach-name').textContent = secret ? 'Logro secreto' : a.name;
      $('.xb-ach-date').textContent = a.done && a.unlockTime ? new Date(a.unlockTime).toLocaleDateString('es-CL') : 'Bloqueado';
      $('.xb-ach-sub').textContent = a.percent != null ? `Lo tiene el ${a.percent.toFixed(1).replace('.', ',')} % de los jugadores` : '';
      $('.xb-ach-desc').textContent = secret ? 'Sigue jugando para descubrirlo.' : a.description || '—';
      if (scroll) {
        const cell = root.querySelector(`.xb-ach-cell[data-i="${achSel}"]`);
        if (cell) cell.scrollIntoView({ block: 'nearest' });
      }
    }
    function key(k, dir) {
      if (dir === 'left') setAch(achSel - 1);
      else if (dir === 'right') setAch(achSel + 1);
      else if (dir === 'up') setAch(U.gridMove($$('.xb-ach-cell'), achSel, -1));
      else if (dir === 'down') setAch(U.gridMove($$('.xb-ach-cell'), achSel, 1));
      else if (k === 'Escape' || k === 'Backspace') s.back();
    }
    return { key, open: openAchievements, vivo: () => (s.view === 'ach' && achGame ? achGame.appId : null), recargar: () => openAchievements(achGame) };
  }

  // ---------- Iniciar y "Jugando a…" ----------
  function pantallaJugando(s) {
    const { $, api, ctx, root, call } = s;
    const nowPlaying = U.nowPlaying($('.xb-playing'), api, ctx.toast);
    let playTimer = null;
    async function startGame(g) {
      const res = await api.launch(g.id);
      if (!res || !res.ok) {
        ctx.toast(`No se pudo abrir: ${(res && res.error) || 'error desconocido'}`);
        return;
      }
      s.showView('playing');
      const box = $('.xb-play-case');
      box.innerHTML = '';
      box.appendChild(buildCase(g, 'mid'));
      $('.xb-play-name').textContent = g.name;
      nowPlaying.start(g, res && res.startedAt); // Spotify, logros y Grupo a los lados
      s.hints([['Enter', 'Volver al menú']]);
      s.setFocus(root.querySelector('[data-pact="stop"]'));
      document.body.classList.add('playing');
      const started = (res && res.startedAt) || Date.now(); // (si ya estabas jugando, sigue desde que empezó)
      const upd = () => {
        const t = Math.floor((Date.now() - started) / 1000);
        const h = Math.floor(t / 3600);
        const m = Math.floor((t % 3600) / 60);
        $('.xb-play-time').textContent = h ? `${h}:${pad2(m)}:${pad2(t % 60)}` : `${m}:${pad2(t % 60)}`;
      };
      upd();
      clearInterval(playTimer);
      playTimer = setInterval(upd, 1000);
    }
    function endPlaying(reason) {
      if (s.view === 'playing') nowPlaying.stop();
      if (s.view !== 'playing') return;
      clearInterval(playTimer);
      document.body.classList.remove('playing');
      s.back(); // vuelve a la ficha
      if (reason === 'not-started') ctx.toast('No se detectó que el juego abriera');
    }
    root.querySelector('[data-pact="stop"]').addEventListener('click', () => {
      call('dismissPlaying');
      endPlaying('manual');
    });
    return {
      start: startGame,
      end: endPlaying,
      dispose() {
        nowPlaying.dispose();
        clearInterval(playTimer);
      },
    };
  }

  // ---------- Confirmación de apagado ----------
  function confirmarApagado(s) {
    const { $, $$, root, call } = s;
    function openConfirm() {
      s.stack.push(s.view);
      s.view = 'confirm';
      $('.xb-confirm').hidden = false;
      s.setFocus(root.querySelector('[data-cact="no"]'));
    }
    function closeConfirm() {
      $('.xb-confirm').hidden = true;
      s.view = s.stack.pop() || 'home';
      s.setFocus(s.firstIn(s.scope()));
    }
    $$('[data-cact]').forEach((b) =>
      b.addEventListener('click', () => (b.dataset.cact === 'yes' ? call('quitApp') : closeConfirm()))
    );
    return { open: openConfirm, close: closeConfirm };
  }

  // ---------- La Guía (ajustes) ----------
  // Las opciones vienen de main.js (las mismas del menú de la bandeja); aquí se dibujan como la Guía.
  function pantallaGuia(s) {
    const { $, $$, ctx, call } = s;
    const TAB_ICONS = { general: 'gear', games: 'pad', emulators: 'pad', screen: 'screen', sound: 'speaker', accounts: 'person', files: 'folder' };
    let gModel = [];
    let gTab = 0;
    let gSel = 0;

    async function openGuide() {
      if (s.view === 'guide' || s.view === 'confirm' || s.view === 'playing') return;
      gModel = (await call('getMenu')) || [];
      if (!gModel.length) return;
      s.stack.push(s.view);
      s.view = 'guide';
      gSel = 0;
      const p = (await call('getSteamProfile')) || {};
      $('.xg-name').textContent = p.name || 'Jugador';
      const img = $('.xg-avatar img');
      img.hidden = !p.avatar;
      if (p.avatar) img.src = p.avatar;
      $('.xg-clock').textContent = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      const g = $('.xb-guide');
      g.hidden = false;
      g.classList.remove('leave');
      renderGuide();
    }

    async function closeGuide(then) {
      if (s.view !== 'guide') return;
      const g = $('.xb-guide');
      g.classList.add('leave');
      s.view = s.stack.pop() || 'home';
      await wait(200);
      g.hidden = true;
      g.classList.remove('leave');
      if (then) then();
      else s.setFocus(s.firstIn(s.scope()));
    }

    function renderGuide() {
      const tabs = $('.xg-tabs');
      tabs.innerHTML = '';
      gModel.forEach((sec, i) => {
        const b = document.createElement('button');
        b.className = `xg-tab${i === gTab ? ' on' : ''}`;
        b.title = sec.title;
        b.innerHTML = icon(TAB_ICONS[sec.id] || 'gear');
        b.addEventListener('click', () => setGuideTab(i));
        tabs.appendChild(b);
      });
      const sec = gModel[gTab];
      $('.xg-tabname').textContent = sec ? sec.title : '';
      const list = $('.xg-list');
      list.innerHTML = '';
      (sec ? sec.items : []).forEach((it, i) => {
        const row = document.createElement('button');
        row.className = 'xg-item';
        row.dataset.i = i;
        const val = U.optionValueText(it);
        row.innerHTML = `<span class="xg-label"></span>${it.type === 'choice' ? '<span class="xg-arrows">‹ ›</span>' : ''}<span class="xg-val"></span>`;
        row.querySelector('.xg-label').textContent = it.label;
        row.querySelector('.xg-val').textContent = val;
        if (it.type === 'toggle') row.classList.add(it.value ? 'is-on' : 'is-off');
        row.addEventListener('mouseenter', () => setGuideSel(i));
        row.addEventListener('click', () => guideRun(i));
        list.appendChild(row);
      });
      setGuideSel(Math.min(gSel, ((sec && sec.items.length) || 1) - 1));
    }

    function setGuideSel(i) {
      gSel = Math.max(0, i);
      $$('.xg-item').forEach((r) => r.classList.toggle('sel', Number(r.dataset.i) === gSel));
      const selRow = $('.xg-item.sel');
      if (selRow) selRow.scrollIntoView({ block: 'nearest' }); // si la sección no cabe, la lista se desplaza
      const it = gModel[gTab] && gModel[gTab].items[gSel];
      $('.xg-desc').textContent = (it && it.desc) || '';
    }

    function setGuideTab(t) {
      const n = gModel.length;
      const next = (t + n) % n;
      if (next === gTab) return;
      const dir = next > gTab ? 'from-right' : 'from-left';
      gTab = next;
      gSel = 0;
      renderGuide();
      const list = $('.xg-list');
      list.classList.remove('from-left', 'from-right');
      list.offsetWidth;
      list.classList.add(dir);
    }

    async function guideRun(i) {
      const it = gModel[gTab] && gModel[gTab].items[i];
      if (!it) return;
      setGuideSel(i);
      if (it.id === 'consoles') return closeGuide(() => ctx.openSelector());
      if (it.confirm) return closeGuide(() => s.confirmar.open());
      if (it.closes) await closeGuide(() => {});
      if (/^open-|^devtools$/.test(it.id)) ctx.toast('Se abrió en Windows');
      const value = it.type === 'action' ? undefined : U.optionNextValue(it, 1);
      const next = await call('runMenu', it.id, value);
      if (next && s.view === 'guide') {
        gModel = next;
        renderGuide();
      }
    }

    function guideKey(e) {
      const k = e.key;
      const n = (gModel[gTab] && gModel[gTab].items.length) || 0;
      if (k === 'Escape' || k === 'Backspace' || k === 'g' || k === 'G') closeGuide();
      else if (k === 'ArrowUp') setGuideSel((gSel - 1 + n) % n);
      else if (k === 'ArrowDown') setGuideSel((gSel + 1) % n);
      else if (k === 'ArrowLeft' || k === 'q' || k === 'Q' || k === 'PageUp') setGuideTab(gTab - 1);
      else if (k === 'ArrowRight' || k === 'e' || k === 'E' || k === 'PageDown') setGuideTab(gTab + 1);
      else if (k === 'Enter') guideRun(gSel);
    }
    // Clic afuera del panel = cerrar. Se mira dónde EMPEZÓ el clic (y no e.target), porque al cambiar
    // de pestaña los botones se vuelven a dibujar y el botón clickeado ya no está dentro del panel.
    let downOnBackdrop = false;
    $('.xb-guide').addEventListener('pointerdown', (e) => (downOnBackdrop = e.target === e.currentTarget));
    $('.xb-guide').addEventListener('click', (e) => {
      if (downOnBackdrop && e.target === e.currentTarget) closeGuide();
      downOnBackdrop = false;
    });
    return { open: openGuide, key: guideKey };
  }

  // ---------- Grupo (canal de voz de Discord) ----------
  function pantallaGrupo(s) {
    const { $, call } = s;
    let discord = { status: 'off', channel: null, members: [] };
    function partyStatus() {
      switch (discord.status) {
        case 'no-config':
          return { t: 'Conecta tu Discord', d: 'Para ver tu canal de voz y quiénes están contigo, conecta tu Discord. Se hace aquí mismo y toma unos 2 minutos.', btns: [['discord', 'Conectar Discord']] };
        case 'no-discord':
          return { t: 'Discord no está abierto', d: 'Abre la app de escritorio de Discord. NostalHub se conecta sola cuando la detecte.', btns: [['discord-app', 'Abrir Discord']] };
        case 'connecting':
        case 'off':
          return { t: 'Conectando con Discord…', d: '', btns: [] };
        case 'need-auth':
          return { t: 'Falta un permiso', d: 'Discord te va a mostrar una ventana para que aceptes. Solo se pide una vez.', btns: [['auth', 'Conectar con Discord']] };
        case 'authorizing':
          return { t: 'Acepta en Discord', d: 'Revisa la ventana que apareció en Discord y presiona Autorizar.', btns: [] };
        case 'error':
          return { t: 'No se pudo conectar', d: discord.message || 'Revisa los datos de tu aplicación de Discord.', btns: [['auth', 'Intentar de nuevo'], ['discord', 'Conectar Discord']] };
        default:
          return null;
      }
    }
    function renderPartyTile() {
      const sub = $('.xb-party-sub');
      if (discord.status === 'ok' && discord.channel) {
        const n = discord.members.length;
        sub.textContent = `${discord.channel.name} · ${n} ${n === 1 ? 'persona' : 'personas'}`;
        $('.xb-party-tile').classList.toggle('talking', discord.members.some((m) => m.speaking));
      } else {
        sub.textContent = '';
        $('.xb-party-tile').classList.remove('talking');
      }
    }
    function renderDiscord(data) {
      discord = data || discord;
      renderPartyTile();
      if (s.view === 'party') renderParty();
    }
    function openParty() {
      s.showView('party', '');
      s.hints([['Flechas', 'Mover'], ['Enter', 'Seleccionar'], ['Esc', 'Volver']]);
      s.tickClock();
      renderParty(true);
    }
    function renderParty(first) {
      const body = $('.xb-party-body');
      const keep = s.focused && s.focused.dataset.pb;
      const st = partyStatus();
      $('.xb-party-hname').textContent = discord.status === 'ok' && discord.channel ? discord.channel.guild || 'Mensaje directo' : 'Discord';
      if (st) {
        body.innerHTML = `<div class="xb-party-empty">${icon('headset')}<div class="xb-party-t">${escapeHtml(st.t)}</div><div class="xb-party-d">${escapeHtml(st.d)}</div>
          <div class="xb-party-btns">${st.btns.map(([id, label]) => `<button class="xb-tile act green" data-nav data-pb="${id}"><span class="xb-label">${label}</span></button>`).join('')}</div></div>`;
      } else if (!discord.channel) {
        body.innerHTML = `<div class="xb-party-empty">${icon('headset')}<div class="xb-party-t">No estás en un canal de voz</div><div class="xb-party-d">Cuando entres a un canal de voz en Discord, aquí vas a ver quiénes están contigo.</div></div>`;
      } else {
        const n = discord.members.length;
        body.innerHTML = `<div class="xb-ach-sel xb-party-chan">${icon('headset')}<div><div class="xb-ach-name">${escapeHtml(discord.channel.name)}</div><div class="xb-ach-sub">${escapeHtml(discord.channel.guild || 'Mensaje directo')} · ${n} ${n === 1 ? 'persona' : 'personas'} en el grupo</div></div></div>
          <div class="xb-party-list">${discord.members
            .map(
              (m) => `<div class="xb-party-m${m.speaking ? ' talking' : ''}">
                <span class="xb-party-av" style="background-image:url('${escapeHtml(m.avatar)}')"></span>
                <span class="xb-party-n">${escapeHtml(m.name)}</span>
                <span class="xb-party-state">${m.deafened ? `${icon('deaf')}Sin audio` : m.muted ? `${icon('micOff')}Silenciado` : m.speaking ? `${icon('headset')}Hablando` : ''}</span>
              </div>`
            )
            .join('')}</div>`;
      }
      body.querySelectorAll('[data-pb]').forEach((b) =>
        b.addEventListener('click', () => {
          const id = b.dataset.pb;
          if (id === 'auth') call('discordAuthorize').then((d) => d && renderDiscord(d));
          else call('open', id);
        })
      );
      const again = keep && body.querySelector(`[data-pb="${keep}"]`);
      if (again) s.setFocus(again);
      else if (first || !s.focused || !body.contains(s.focused)) s.setFocus(s.firstIn(s.scope()));
    }
    return { renderDiscord, open: openParty };
  }

  // ---------- Amigos (de Steam) ----------
  function pantallaAmigos(s) {
    const { $, $$, ctx, call } = s;
    // La lista la pide el ayudante común (U.friendsFeed): al entrar y cada 30 segundos mientras miras la lista.
    const feed = U.friendsFeed(s.api);
    let friends = feed.data;
    let frSel = 0;
    function gamerpic(f, cls = '') {
      return `<span class="xb-fr-pic ${cls} ${U.friendClass(f)}">${f.avatar ? `<img src="${escapeHtml(f.avatar)}" alt="" />` : `<b>${escapeHtml((f.name || '?').trim().charAt(0).toUpperCase())}</b>`}</span>`;
    }
    function renderFriendsTile() {
      const online = (friends.list || []).filter((f) => f.state !== 0).length;
      $('.xb-friends-sub').textContent = friends.status === 'ok' ? `${online} ${online === 1 ? 'amigo en línea' : 'amigos en línea'}` : '';
    }
    feed.onChange((d) => {
      friends = d;
      renderFriendsTile();
      if (s.view === 'friends') renderFriends();
      else feed.watch(false); // (se salió de Amigos sin Esc)
    });
    function openFriends() {
      s.showView('friends', '');
      s.hints([['↑ ↓', 'Amigo'], ['← →', 'Perfil / Mensaje'], ['Enter', 'Abrir'], ['Esc', 'Volver']]);
      s.tickClock();
      frSel = 0;
      frBtn = 0;
      $('.xb-fr-list').scrollTop = 0;
      renderFriends();
      feed.load();
      feed.watch(true);
    }
    function renderFriends() {
      const rows = friends.list || [];
      const list = $('.xb-fr-list');
      const msg = $('.xb-fr-msg');
      const online = rows.filter((f) => f.state !== 0).length;
      $('.xb-fr-count').textContent = friends.status === 'ok' ? `${online} en línea · ${rows.length} ${rows.length === 1 ? 'amigo' : 'amigos'}` : '';
      if (friends.status !== 'ok' || !rows.length) {
        const m = U.friendsMessage(friends.status);
        list.innerHTML = '';
        $('.xb-fr-card').innerHTML = '';
        msg.hidden = false;
        msg.innerHTML = `<div class="xb-party-empty">${icon('people')}<div class="xb-party-t">${escapeHtml(m.t)}</div><div class="xb-party-d">${escapeHtml(m.d)}</div>
          ${m.btn ? `<div class="xb-party-btns"><button class="xb-tile act green" data-fb="${m.btn[0]}"><span class="xb-label">${m.btn[1]}</span></button></div>` : ''}</div>`;
        const b = msg.querySelector('[data-fb]');
        if (b) {
          b.addEventListener('click', () => call('open', b.dataset.fb));
          s.setFocus(b);
        }
        return;
      }
      msg.hidden = true;
      const keepId = rows[frSel] && list.querySelector('.xb-fr-row.sel') ? list.querySelector('.xb-fr-row.sel').dataset.id : null;
      let html = '';
      for (const [g, title] of U.FRIEND_GROUPS) {
        const items = rows.map((f, i) => [f, i]).filter(([f]) => U.friendGroup(f) === g);
        if (!items.length) continue;
        html += `<div class="xb-fr-head">${title} (${items.length})</div>`;
        html += items
          .map(([f, i]) => `<button class="xb-fr-row ${U.friendClass(f)}" data-i="${i}" data-id="${escapeHtml(f.id)}">${gamerpic(f)}<span class="xb-fr-tx"><span class="xb-fr-n">${escapeHtml(f.name)}</span><span class="xb-fr-s">${escapeHtml(U.friendStatus(f))}</span></span><i class="xb-fr-dot"></i></button>`)
          .join('');
      }
      list.innerHTML = html;
      list.querySelectorAll('.xb-fr-row').forEach((r) => {
        r.addEventListener('mouseenter', () => setFriend(Number(r.dataset.i), false));
        r.addEventListener('click', () => openFriendProfile(rows[Number(r.dataset.i)]));
      });
      const keep = keepId ? rows.findIndex((f) => f.id === keepId) : -1;
      setFriend(keep >= 0 ? keep : Math.min(frSel, rows.length - 1), keep < 0);
    }
    function setFriend(i, scroll = true) {
      const rows = friends.list || [];
      if (!rows.length) return;
      frSel = Math.max(0, Math.min(rows.length - 1, i));
      let el = null;
      $$('.xb-fr-row').forEach((r) => {
        const on = Number(r.dataset.i) === frSel;
        r.classList.toggle('sel', on);
        if (on) el = r;
      });
      s.setFocus(null);
      if (scroll && el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const f = rows[frSel];
      // "Tarjeta de jugador" del amigo marcado
      $('.xb-fr-card').innerHTML = `<div class="xb-fr-cardtop"><div class="xb-fr-cname">${escapeHtml(f.name)}</div></div>
        <div class="xb-fr-cardmid">${gamerpic(f, 'big')}<div class="xb-fr-cinfo"><div class="xb-fr-cstate ${U.friendClass(f)}"><i class="xb-fr-dot"></i>${escapeHtml(f.state === 0 ? 'Desconectado' : f.game ? 'Jugando' : U.friendStatus(f))}</div>
        <div class="xb-fr-cgame">${escapeHtml(f.game || (f.state === 0 && f.lastSeen ? `Visto ${U.ago(f.lastSeen)}` : ''))}</div></div></div>
        <div class="xb-fr-btns">
          <button class="xb-tile act green xb-fr-btn${frBtn === 0 ? ' focus' : ''}" data-fp="0">${icon('person')}<span class="xb-label">Ver perfil</span></button>
          <button class="xb-tile act green xb-fr-btn${frBtn === 1 ? ' focus' : ''}" data-fp="1">${icon('chat')}<span class="xb-label">Mensaje</span></button>
        </div>`;
      $$('.xb-fr-card [data-fp]').forEach((b) => {
        b.addEventListener('mouseenter', () => setFrBtn(Number(b.dataset.fp)));
        b.addEventListener('click', () => (b.dataset.fp === '1' ? openFriendChat(f) : openFriendProfile(f)));
      });
    }
    function openFriendProfile(f) {
      if (!f || !f.id) return;
      feed.profile(f);
      ctx.toast(`Se abrió el perfil de ${f.name} en Steam`);
    }
    function openFriendChat(f) {
      if (!f || !f.id) return;
      feed.chat(f);
      ctx.toast(`Se abrió el chat con ${f.name} en Steam`);
    }
    // Botón marcado de la tarjeta: 0 = Ver perfil, 1 = Enviar mensaje (← → para cambiar)
    let frBtn = 0;
    function setFrBtn(i) {
      frBtn = i ? 1 : 0;
      $$('.xb-fr-card [data-fp]').forEach((b) => b.classList.toggle('focus', Number(b.dataset.fp) === frBtn));
    }
    function friendsKey(k) {
      const rows = friends.list || [];
      if (k === 'ArrowDown') setFriend(frSel + 1);
      else if (k === 'ArrowUp') setFriend(frSel - 1);
      else if (k === 'PageDown') setFriend(frSel + 6);
      else if (k === 'PageUp') setFriend(frSel - 6);
      else if (k === 'ArrowRight') setFrBtn(1);
      else if (k === 'ArrowLeft') setFrBtn(0);
      else if (k === 'Enter') {
        if (friends.status === 'ok' && rows.length) (frBtn ? openFriendChat : openFriendProfile)(rows[frSel]);
        else if (s.focused) s.focused.click();
      } else if (k === 'Escape' || k === 'Backspace') {
        feed.watch(false);
        s.back();
      }
    }
    return { open: openFriends, load: () => feed.load(), key: friendsKey, dispose: () => feed.dispose() };
  }
})();
