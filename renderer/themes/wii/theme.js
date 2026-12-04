/* Tema Wii: menú de canales, pantalla de canal y "Jugando a…".
   Se registra en window.Themes.wii y el selector de consolas lo monta/desmonta. */
(() => {
  const MARKUP = `
<!-- ===== Menú de canales ===== -->
<section id="menu">
  <div id="grid-viewport">
    <div id="grid"></div>
  </div>
  <button class="page-arrow left" id="page-prev" aria-label="Página anterior"></button>
  <button class="page-arrow right" id="page-next" aria-label="Página siguiente"></button>

  <div id="bar">
    <svg id="bar-shape" viewBox="0 0 1920 300" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f3f3f3" />
          <stop offset="1" stop-color="#d9d9d9" />
        </linearGradient>
        <pattern id="barLines" width="8" height="5" patternUnits="userSpaceOnUse">
          <rect width="8" height="2" fill="rgba(0,0,0,0.035)" />
        </pattern>
      </defs>
      <path class="bar-body" d="M0 34 H560 C640 34 640 118 720 118 H1200 C1280 118 1280 34 1360 34 H1920 V300 H0 Z" fill="url(#barFill)" />
      <path class="bar-body" d="M0 34 H560 C640 34 640 118 720 118 H1200 C1280 118 1280 34 1360 34 H1920 V300 H0 Z" fill="url(#barLines)" />
      <path class="bar-edge-glow" d="M0 34 H560 C640 34 640 118 720 118 H1200 C1280 118 1280 34 1360 34 H1920" />
      <path class="bar-edge" d="M0 34 H560 C640 34 640 118 720 118 H1200 C1280 118 1280 34 1360 34 H1920" />
    </svg>

    <div id="clock"><span id="clock-h">00</span><span id="clock-colon">:</span><span id="clock-m">00</span></div>
    <div id="date">—</div>

    <button class="round-btn left" id="btn-settings" aria-label="Ajustes" title="Ajustes">
      <svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" stroke="none" d="M39.07 20.38 L43.82 21.34 L43.82 26.66 L39.07 27.62 L37.22 32.10 L39.90 36.13 L36.13 39.90 L32.10 37.22 L27.62 39.07 L26.66 43.82 L21.34 43.82 L20.38 39.07 L15.90 37.22 L11.87 39.90 L8.10 36.13 L10.78 32.10 L8.93 27.62 L4.18 26.66 L4.18 21.34 L8.93 20.38 L10.78 15.90 L8.10 11.87 L11.87 8.10 L15.90 10.78 L20.38 8.93 L21.34 4.18 L26.66 4.18 L27.62 8.93 L32.10 10.78 L36.13 8.10 L39.90 11.87 L37.22 15.90 Z M30.5 24 A6.5 6.5 0 1 0 17.5 24 A6.5 6.5 0 1 0 30.5 24 Z"/></svg>
    </button>
    <button class="round-btn left small" id="btn-sort" aria-label="Ordenar canales" title="Ordenar canales (tecla O)">
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 9v30M8 32l7 7 7-7M33 39V9M26 16l7-7 7 7"/></svg>
    </button>
    <button class="round-btn left small" id="btn-search" aria-label="Buscar un juego" title="Buscar un juego">
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-width="3.6" stroke-linecap="round"><circle cx="21" cy="21" r="11"/><path d="M29.5 29.5 39 39"/></svg>
    </button>
    <button class="round-btn right small" id="btn-music" aria-label="Música" title="Música">
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 35V11l19-4v24"/><circle cx="14" cy="35" r="5"/><circle cx="33" cy="31" r="5"/></svg>
      <em class="wm-dot" hidden></em>
    </button>
    <button class="round-btn right small" id="btn-friends" aria-label="Amigos" title="Amigos">
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-width="3.2" stroke-linejoin="round"><rect x="7" y="12" width="34" height="24" rx="4"/><path d="M8 14l16 12 16-12"/></svg>
      <em class="wf-badge" hidden></em>
    </button>
    <button class="round-btn right" id="btn-random" aria-label="Juego al azar" title="Juego al azar">
      <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="8" fill="none" stroke-width="3.2"/><circle cx="17" cy="17" r="3"/><circle cx="31" cy="17" r="3"/><circle cx="24" cy="24" r="3"/><circle cx="17" cy="31" r="3"/><circle cx="31" cy="31" r="3"/></svg>
    </button>
  </div>
  <div class="wo-move" hidden></div>
</section>

<!-- ===== Ordenar canales ===== -->
<section class="wo-pop" hidden>
  <div class="wo-box">
    <div class="wo-title">Ordenar canales</div>
    <div class="wo-list"></div>
  </div>
</section>

<!-- ===== Pantalla de canal ===== -->
<section id="channel" hidden>
  <div class="ch-top">
    <div class="ch-media"></div>
    <div class="ch-title"></div>
    <div class="ch-desc"><div class="ch-stats"></div><div class="ch-desc-text"></div></div>
    <button class="ch-arrow left" id="ch-prev" aria-label="Juego anterior"></button>
    <button class="ch-arrow right" id="ch-next" aria-label="Juego siguiente"></button>
  </div>
  <div class="ch-bottom">
    <button class="pill" id="btn-back">Menú</button>
    <button class="pill" id="btn-start">Iniciar</button>
    <button class="ch-round" id="btn-ach" title="Logros"><svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8h16v10a8 8 0 0 1-16 0Z"/><path d="M16 11H9v3a6 6 0 0 0 7 6M32 11h7v3a6 6 0 0 1-7 6"/><path d="M24 26v8M17 40h14M19 34h10v6H19z"/></svg><span>Logros</span></button>
  </div>
</section>

<!-- ===== Logros (encima de la pantalla de canal) ===== -->
<section id="wii-ach" hidden>
  <div class="wa-box">
    <div class="wa-head">
      <span class="wa-title">Logros</span>
      <span class="wa-game"></span>
      <span class="wa-count"></span>
    </div>
    <div class="wa-bar"><i></i></div>
    <div class="wa-sel">
      <div class="wa-sel-icon"></div>
      <div class="wa-sel-text">
        <div class="wa-sel-name"></div>
        <div class="wa-sel-meta"></div>
        <div class="wa-sel-desc"></div>
      </div>
    </div>
    <div class="wa-grid"></div>
    <div class="wa-msg" hidden></div>
  </div>
  <div class="ch-bottom wa-bottom">
    <button class="pill" id="wa-back">Volver</button>
  </div>
</section>

<!-- ===== Amigos (de Steam), como una carta del Tablón de mensajes ===== -->
<section id="wii-fr" hidden>
  <div class="wa-box wf-box">
    <div class="wa-head">
      <span class="wa-title">Amigos</span>
      <span class="wa-game wf-sub">Steam</span>
      <span class="wa-count wf-count"></span>
    </div>
    <div class="wf-body">
      <div class="wf-list"></div>
      <div class="wf-card"></div>
    </div>
    <div class="wa-msg wf-msg" hidden></div>
  </div>
  <div class="ch-bottom wa-bottom">
    <button class="pill" id="wf-back">Volver</button>
  </div>
</section>

<!-- ===== Buscar un juego ===== -->
<section id="wii-bus" hidden>
  <div class="wa-box wb-box">
    <div class="wa-head">
      <span class="wa-title">Buscar</span>
      <span class="wa-game"></span>
      <span class="wa-count wb-count"></span>
    </div>
    <label class="wb-field">
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><circle cx="21" cy="21" r="11"/><path d="M29.5 29.5 39 39"/></svg>
      <input class="wb-input" type="text" placeholder="Escribe el nombre del juego" spellcheck="false" autocomplete="off" />
    </label>
    <div class="wf-list wb-list"></div>
    <div class="wa-msg wb-msg" hidden></div>
  </div>
  <div class="ch-bottom wa-bottom">
    <button class="pill" id="wb-back">Volver</button>
  </div>
</section>

<!-- ===== Música (Spotify o la app elegida) ===== -->
<section id="wii-mu" hidden>
  <div class="wa-box wm-box">
    <div class="wa-head">
      <span class="wa-title">Música</span>
      <span class="wa-game wm-app"></span>
    </div>
    <div class="wm-body"></div>
  </div>
  <div class="ch-bottom wa-bottom">
    <button class="pill" id="wm-back">Volver</button>
  </div>
</section>

<!-- ===== Jugando ===== -->
<section id="playing" hidden>
  <div class="pl-bg"></div>
  <div class="pl-center">
    <div class="pl-label">Jugando a</div>
    <div class="pl-name"></div>
    <div class="pl-time">0:00</div>
    ${window.NostalHubUtil.clockHtml()}
  </div>
  <div class="ch-bottom">
    <button class="pill wide" id="btn-stop">Volver al menú</button>
  </div>
</section>

<!-- ===== Configuración (engranaje), estilo "Configuración de la consola Wii" ===== -->
<section id="wii-set" hidden>
  <div class="ws-head">
    <svg class="ws-head-shape" viewBox="0 0 1920 190" preserveAspectRatio="none" aria-hidden="true">
      <path class="ws-head-body" d="M0 0 H1920 V120 H1400 C1320 120 1320 170 1240 170 H0 Z" />
      <path class="ws-head-glow" d="M1920 120 H1400 C1320 120 1320 170 1240 170 H0" />
      <path class="ws-head-edge" d="M1920 120 H1400 C1320 120 1320 170 1240 170 H0" />
    </svg>
    <div class="ws-title">Configuración de NostalHub</div>
    <div class="ws-page"><span class="ws-sec"></span><span class="ws-num"></span></div>
  </div>

  <div class="ws-main">
    <div class="ws-list"></div>
  </div>

  <div class="ws-sub" hidden>
    <div class="ws-sub-title"></div>
    <div class="ws-sub-desc"></div>
    <div class="ws-opts"></div>
  </div>

  <button class="page-arrow left" id="ws-prev" aria-label="Página anterior"></button>
  <button class="page-arrow right" id="ws-next" aria-label="Página siguiente"></button>

  <div class="ws-bottom">
    <button class="pill" id="ws-back">Atrás</button>
    <button class="pill" id="ws-ok" hidden>Confirmar</button>
  </div>
</section>
`;

  const COLS = 4;
  const ROWS = 3;
  const PER_PAGE = COLS * ROWS;
  const COL_W = 384 + 22; // ancho del canal + separación
  const STAGE_W = 1920;
  const TOP_H = 795; // alto de la parte de arriba en la pantalla de canal
  const PAGE_SLIDE_MS = 600; // lo que tarda en pasar de página (un poco más que la transición de #grid)

  const U = window.NostalHubUtil;
  const { wait, pad2: pad } = U;

  window.Themes = window.Themes || {};
  window.Themes.wii = { mount };

  // root: contenedor del tema. ctx: { api, stage, stageRect, toast, openSelector }
  // El tema va separado por pantallas (una función cada una, más abajo). Todas reciben `wii`, que tiene lo que es de
  // todas (en qué pantalla se está, los juegos ya ordenados, el canal abierto, el resumen de logros) y las otras
  // pantallas (wii.canales, wii.canal, wii.jugando, wii.logros…). Lo de una sola pantalla queda en su función.
  function mount(root, ctx) {
    root.innerHTML = MARKUP;
    const api = ctx.api;
    const $ = (sel) => root.querySelector(sel);
    const wii = {
      root,
      ctx,
      api,
      $,
      menuEl: $('#menu'),
      view: 'menu', // menu | channel | ach | playing | settings | friends | search | music | busy
      games: [], // ya ordenados
      current: -1, // índice del juego abierto
      summary: { perGame: {} },
      wheelLock: 0, // la rueda no pasa dos páginas de una vez (menú y ajustes)
    };
    wii.jugando = pantallaJugando(wii);
    wii.canales = menuDeCanales(wii);
    wii.canal = pantallaCanal(wii);

    // ---------- Horas jugadas y logros ----------
    if (api.getAchievementSummary) api.getAchievementSummary().then((s) => s && ((wii.summary = s), redrawDone()));
    const offSummary = api.onSteamSummary
      ? api.onSteamSummary((s) => {
          wii.summary = s || wii.summary;
          if (wii.canales.sortsByAch()) setGames(wii.canales.raw()); // el orden por logros cambia con el resumen
          if ((wii.view === 'channel' || wii.view === 'ach') && wii.current >= 0 && wii.games[wii.current]) wii.canal.paintStats(wii.games[wii.current]);
          redrawDone();
        })
      : null;
    // Juego al 100 %: sello dorado en su cuadro del menú (si cambia, se vuelve a dibujar)
    let doneKey = '';
    function redrawDone() {
      const k = U.completeKey(wii.summary);
      if (k === doneKey) return;
      doneKey = k;
      if (wii.games.length) wii.canales.renderGrid();
    }

    wii.logros = pantallaLogros(wii);
    wii.amigos = pantallaAmigos(wii);
    wii.buscar = pantallaBuscar(wii);
    wii.musica = pantallaMusica(wii);
    wii.ajustes = pantallaAjustes(wii);

    // ---------- Teclado ----------
    function onKey(e) {
      // Enter/espacio no deben "apretar" además el último botón clickeado con el mouse (al buscar, el espacio se escribe)
      if (e.key === 'Enter' || (e.key === ' ' && wii.view !== 'search')) e.preventDefault();
      if (wii.canales.sorting()) return wii.canales.sortKey(e);
      if (wii.canales.moving()) return wii.canales.moveKey(e.key);
      if (wii.view === 'settings') return wii.ajustes.key(e);
      if (wii.view === 'friends') return wii.amigos.key(e);
      if (wii.view === 'search') return wii.buscar.key(e);
      if (wii.view === 'music') return wii.musica.key(e);
      if (wii.view === 'ach') return wii.logros.key(e);
      if (wii.view === 'channel') wii.canal.key(e);
      else if (wii.view === 'menu') wii.canales.key(e);
    }
    window.addEventListener('keydown', onKey);

    // ---------- Datos ----------
    function setGames(list) {
      const openId = wii.current >= 0 && wii.games[wii.current] ? wii.games[wii.current].id : null;
      wii.canales.setRaw(list);
      if (openId) {
        const idx = wii.games.findIndex((g) => g.id === openId);
        if (idx >= 0) wii.current = idx;
        else if (wii.view === 'channel') wii.canal.dropped();
      }
      wii.canales.renderGrid();
      wii.canal.refresh();
    }

    const offGames = api.onGamesUpdated(setGames);
    const offEnded = api.onGameEnded(({ reason }) => wii.jugando.end(reason));
    api.getState().then((s) => {
      setGames(s.games);
      wii.canales.intro();
    });

    // Un logro recién ganado con la lista de logros de ese juego abierta: se vuelve a pedir (U.onNewAchievement)
    const offLogro = U.onNewAchievement(api, () => wii.logros.vivo(), () => wii.logros.recargar());
    return {
      unmount() {
        offLogro();
        wii.jugando.dispose();
        wii.amigos.dispose();
        wii.canal.dispose();
        wii.canales.dispose();
        window.removeEventListener('keydown', onKey);
        if (offGames) offGames();
        if (offSummary) offSummary();
        if (offEnded) offEnded();
        wii.musica.dispose();
        document.body.classList.remove('playing');
        root.innerHTML = '';
      },
    };
  }

  // Horas, "jugado hace…" y logros de un juego, en una línea
  function statsLine(wii, g) {
    const per = wii.summary.perGame && g.appId && wii.summary.perGame[g.appId];
    return [U.hours(g.playtimeMin), g.lastPlayed ? `Jugado ${U.ago(g.lastPlayed)}` : '', per && per.total ? `${per.done} de ${per.total} logros` : '']
      .filter(Boolean)
      .join('   ·   ');
  }

  function px(r) {
    return { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` };
  }

  function titleText(name, variant) {
    const wrap = document.createElement('div');
    wrap.className = variant === 'tile' ? 'title-text small' : 'title-text';
    let size;
    if (variant === 'tile') {
      // Hasta 2 líneas dentro del cuadrito
      const longestWord = Math.max(...name.split(/\s+/).map((w) => w.length));
      const perLine = Math.max(longestWord, Math.ceil(name.length / 2));
      size = Math.max(24, Math.min(56, Math.floor(330 / (perLine * 0.62))));
    } else {
      size = Math.max(70, Math.min(170, Math.floor(1500 / (name.length * 0.6))));
    }
    wrap.style.fontSize = `${size}px`;
    wrap.innerHTML = `<span class="stroke"></span><span class="fill"></span>`;
    wrap.querySelectorAll('span').forEach((s) => (s.textContent = name));
    return wrap;
  }

  // ---------- Menú: el reloj, los canales y sus páginas, la selección con teclado o control, ordenar y mover ----------
  function menuDeCanales(wii) {
    const { $, ctx, root } = wii;
    const grid = $('#grid');
    let rawGames = []; // como llegan, antes de ordenarlos
    const order = U.gameOrder('wii', { manual: true, def: 'manual' }); // tu orden, como en la Wii
    let page = 0;
    let pageTimer = 0;
    const stills = new Map(); // primer cuadro de las imágenes animadas
    let liveTile = null;
    const BAR = ['#btn-settings', '#btn-sort', '#btn-search', '#btn-music', '#btn-friends', '#btn-random']; // botones de abajo, de izquierda a derecha
    const BAR_UNDER = [0, 2, 3, 5]; // el botón que queda más abajo de cada columna de canales
    const kf = { area: 'grid', index: 0, btn: 0, on: false }; // selección con teclado o control (ver paintKf)
    // ---------- Reloj ----------
    function tick() {
      const now = new Date();
      $('#clock-h').textContent = pad(now.getHours());
      $('#clock-m').textContent = pad(now.getMinutes());
      $('#clock-colon').classList.toggle('off', now.getSeconds() % 2 === 1);
      const wd = now.toLocaleDateString('es-CL', { weekday: 'short' }).replace('.', '');
      $('#date').textContent = `${wd.charAt(0).toUpperCase()}${wd.slice(1)} ${now.getDate()}/${now.getMonth() + 1}`;
    }
    tick();
    const tickTimer = setInterval(tick, 1000);

    // ---------- Menú ----------
    function pageCount() {
      return Math.max(1, Math.ceil(wii.games.length / PER_PAGE));
    }

    function renderGrid() {
      grid.innerHTML = '';
      // Una columna extra al final para que se asome, como en el original
      const slots = pageCount() * PER_PAGE + ROWS;
      for (let i = 0; i < slots; i++) {
        // El grid llena por columnas: convertimos el índice de "lectura" (filas) al de columnas.
        const p = Math.floor(i / PER_PAGE);
        const within = i % PER_PAGE;
        const col = Math.floor(within / ROWS);
        const row = within % ROWS;
        const gameIndex = p * PER_PAGE + row * COLS + col; // orden de izquierda a derecha, fila por fila
        const g = i < pageCount() * PER_PAGE ? wii.games[gameIndex] : null;
        const el = g ? gameTile(g, gameIndex) : emptyTile();
        el.style.setProperty('--d', `${(p * COLS + col) * 55 + row * 35}ms`);
        el.dataset.p = p;
        el.dataset.col = col;
        grid.appendChild(el);
      }
      setPage(Math.min(page, pageCount() - 1), false);
      kfToPage();
      paintKf();
    }

    function gameTile(g, index) {
      const btn = document.createElement('button');
      btn.className = 'tile game';
      btn.dataset.index = index;
      btn.dataset.gameId = g.id; // clic derecho → cambiar imágenes
      btn.title = g.name;
      const inner = document.createElement('div');
      inner.className = 'tile-inner';
      const composed = g.tileTitle && !g.tileIsCustom && g.heroIsReal;
      if (composed) {
        // Estilo canal: fondo del juego + logo (o el nombre) encima
        inner.classList.add('composed');
        inner.appendChild(tileImage(g.hero, 'tile-bg'));
        const title = document.createElement('div');
        title.className = 'tile-title';
        if (g.logo) {
          const logo = document.createElement('img');
          logo.decoding = 'async';
          logo.src = g.logo;
          logo.alt = g.name;
          logo.onerror = () => logo.replaceWith(titleText(g.name, 'tile'));
          title.appendChild(logo);
        } else {
          title.appendChild(titleText(g.name, 'tile'));
        }
        inner.appendChild(title);
      } else if (g.tile && g.tileIsVideo) {
        const v = document.createElement('video');
        Object.assign(v, { src: g.tile, muted: true, loop: true, autoplay: true, playsInline: true });
        inner.appendChild(v);
      } else if (g.tile) {
        const img = tileImage(g.tile);
        img.onerror = () => img.replaceWith(nameLabel(g.name));
        inner.appendChild(img);
      } else {
        inner.appendChild(nameLabel(g.name));
      }
      btn.appendChild(inner);
      const per = g.appId && wii.summary.perGame && wii.summary.perGame[g.appId];
      if (U.isComplete(per)) btn.insertAdjacentHTML('beforeend', U.completeBadge('seal', 'on-icon')); // 100 %
      btn.addEventListener('click', () => (mv ? moveClick(index) : wii.canal.open(index)));
      btn.addEventListener('mouseenter', () => setLiveTile(btn));
      btn.addEventListener('mouseleave', () => liveTile === btn && setLiveTile(null));
      if (mv && mv.index === index) btn.classList.add('wmv');
      return btn;
    }

    // Imagen de un canal. Las animadas (.webp, .gif) muestran su primer cuadro fijo y solo se anima el canal marcado:
    // con varias animaciones pesadas en el menú, volver a él congelaba la pantalla (mientras están ocultas siguen
    // "avanzando", y al volver hay que decodificar cientos de cuadros).
    function tileImage(src, cls = '') {
      if (!/\.(webp|gif)(\?|$)/i.test(src)) {
        const img = document.createElement('img');
        img.className = cls;
        img.decoding = 'async'; // las imágenes no detienen la pantalla mientras se cargan
        img.src = src;
        img.alt = '';
        return img;
      }
      const c = document.createElement('canvas');
      c.className = `${cls} tile-still`;
      c.dataset.live = src;
      firstFrame(src).then((frame) => {
        if (!frame) return;
        c.width = frame.width;
        c.height = frame.height;
        c.getContext('2d').drawImage(frame, 0, 0);
      });
      return c;
    }
    function firstFrame(src) {
      if (!stills.has(src)) {
        stills.set(
          src,
          (async () => {
            const img = new Image();
            img.src = src;
            await img.decode();
            const frame = document.createElement('canvas');
            frame.width = Math.min(640, img.naturalWidth);
            frame.height = Math.round((frame.width * img.naturalHeight) / img.naturalWidth);
            frame.getContext('2d').drawImage(img, 0, 0, frame.width, frame.height);
            img.src = '';
            return frame;
          })().catch(() => null)
        );
      }
      return stills.get(src);
    }
    // El canal marcado (mouse, teclado o control) reproduce su animación, desde el principio
    function setLiveTile(tile) {
      if (liveTile === tile) return;
      if (liveTile) liveTile.querySelectorAll('.tile-live').forEach((im) => im.remove());
      liveTile = tile;
      const still = tile && tile.querySelector('.tile-still');
      if (!still) return;
      const img = new Image();
      img.className = `tile-live ${still.classList.contains('tile-bg') ? 'tile-bg' : ''}`;
      img.alt = '';
      img.decoding = 'async';
      img.src = still.dataset.live;
      img
        .decode()
        .then(() => liveTile === tile && still.after(img))
        .catch(() => {});
    }

    function nameLabel(name) {
      const d = document.createElement('div');
      d.className = 'tile-name';
      d.textContent = name;
      return d;
    }

    function emptyTile() {
      const d = document.createElement('div');
      d.className = 'tile empty';
      d.innerHTML = '<div class="tile-inner"></div>';
      return d;
    }

    function tileFor(index) {
      return grid.querySelector(`.tile.game[data-index="${index}"]`);
    }

    function setPage(p, animate = true) {
      const prev = page;
      page = Math.max(0, Math.min(p, pageCount() - 1));
      if (animate && page !== prev && ctx.sound) ctx.sound('page'); // pagina.wav
      grid.style.transition = animate ? '' : 'none';
      grid.style.transform = `translateX(${-page * COLS * COL_W}px)`;
      if (!animate) {
        grid.offsetHeight; // aplica sin animación
        grid.style.transition = '';
      }
      $('#page-prev').hidden = page === 0;
      $('#page-next').hidden = page >= pageCount() - 1;
      // Solo se dibuja lo que se ve: esta página y la columna que se asoma a cada lado (con muchos juegos, decodificar
      // todas las imágenes al volver al menú congelaba la pantalla). Mientras pasa de página, también la anterior.
      clearTimeout(pageTimer);
      showTiles(animate ? prev : page);
      if (animate && page !== prev) pageTimer = setTimeout(() => showTiles(page), PAGE_SLIDE_MS);
    }
    function showTiles(also) {
      grid.querySelectorAll('.tile').forEach((t) => {
        const p = Number(t.dataset.p);
        const col = Number(t.dataset.col);
        t.classList.toggle('off', !(p === page || p === also || (p === page + 1 && col === 0) || (p === page - 1 && col === COLS - 1)));
      });
    }

    $('#page-prev').addEventListener('click', () => setPage(page - 1));
    $('#page-next').addEventListener('click', () => setPage(page + 1));

    // ---------- Selección con teclado o control ----------
    // Flechas: entre los canales de la página (↓ desde la última fila baja a los botones de abajo).
    // RePág / AvPág (L1 / R1 del control): cambiar de página. Se ve solo después de usar las flechas.
    function paintKf() {
      root.querySelectorAll('.wkf').forEach((el) => el.classList.remove('wkf'));
      if (!kf.on || wii.view !== 'menu') {
        if (wii.view === 'menu') setLiveTile(grid.querySelector('.tile.game:hover')); // volviste al mouse
        return;
      }
      const el = kf.area === 'grid' ? tileFor(kf.index) : $(BAR[kf.btn]);
      if (el) el.classList.add('wkf');
      setLiveTile(kf.area === 'grid' ? el : null);
    }
    // Que la selección quede en la página que se ve (misma fila y columna, o el último canal de esa página)
    function kfToPage() {
      if (kf.area !== 'grid' || !wii.games.length) return;
      const within = kf.index % PER_PAGE;
      kf.index = Math.min(page * PER_PAGE + within, wii.games.length - 1);
      if (Math.floor(kf.index / PER_PAGE) !== page) kf.index = Math.min(page * PER_PAGE, wii.games.length - 1);
    }
    function menuKey(k) {
      if (!kf.on) {
        // La primera flecha solo muestra dónde estás
        kf.on = true;
        kfToPage();
        return paintKf();
      }
      if (kf.area === 'bar') {
        if (k === 'ArrowLeft') kf.btn = Math.max(0, kf.btn - 1);
        else if (k === 'ArrowRight') kf.btn = Math.min(BAR.length - 1, kf.btn + 1);
        else if (k === 'ArrowUp' && wii.games.length) kf.area = 'grid';
        return paintKf();
      }
      if (!wii.games.length) {
        kf.area = 'bar';
        return paintKf();
      }
      const base = page * PER_PAGE;
      const within = kf.index - base;
      const r = Math.floor(within / COLS);
      const c = within % COLS;
      const last = Math.min(wii.games.length - 1, base + PER_PAGE - 1);
      if (k === 'ArrowLeft' && c > 0) kf.index--;
      else if (k === 'ArrowRight' && c < COLS - 1 && kf.index + 1 <= last) kf.index++;
      else if (k === 'ArrowUp' && r > 0) kf.index -= COLS;
      else if (k === 'ArrowDown') {
        if (r < ROWS - 1 && kf.index + COLS <= last) kf.index += COLS;
        else {
          kf.area = 'bar';
          kf.btn = BAR_UNDER[c] ?? BAR.length - 1; // el botón que está más abajo de esa columna
        }
      }
      paintKf();
    }
    // Con el mouse se esconde (el mouse ya marca lo que tiene encima). Solo si el puntero se movió de verdad:
    // al cambiar de página, los canales pasan bajo el mouse quieto y el navegador también avisa "se movió".
    let lastPointer = '';
    wii.menuEl.addEventListener('mousemove', (e) => {
      const at = `${e.clientX},${e.clientY}`;
      if (at === lastPointer) return;
      lastPointer = at;
      if (!kf.on) return;
      kf.on = false;
      paintKf();
    });

    wii.menuEl.addEventListener('wheel', (e) => {
      if (wii.view !== 'menu' || Date.now() < wii.wheelLock) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 10) return;
      setPage(page + (d > 0 ? 1 : -1));
      wii.wheelLock = Date.now() + 450;
    });

    $('#btn-settings').addEventListener('click', () => wii.ajustes.open());
    $('#btn-random').addEventListener('click', () => {
      if (!wii.games.length) return;
      const i = Math.floor(Math.random() * wii.games.length);
      setPage(Math.floor(i / PER_PAGE), false);
      wii.canal.open(i);
    });
    // ---------- Ordenar canales (botón de las flechas o tecla O) ----------
    // Jugado recientemente, Nombre, Horas jugadas, % de logros o A mano. "Mover" lleva un canal a otro lugar.
    let wo = null; // { items, sel }
    let mv = null; // { index, before } al mover un canal (index null = falta elegir cuál)
    function openSort() {
      if (wii.view !== 'menu' || mv) return;
      const g = kf.on && kf.area === 'grid' ? wii.games[kf.index] : null;
      const items = [
        ...order.sorts.map((s) => ({ label: s.label, on: s.id === order.mode, run: () => (order.set(s.id), resort()) })),
        { label: g ? `Mover "${g.name}"` : 'Mover un canal', mv: true, run: () => startMove(g ? kf.index : null) },
      ];
      wo = { items, sel: Math.max(0, items.findIndex((x) => x.on)) };
      const list = $('.wo-list');
      list.innerHTML = items.map((it, i) => `<button class="wo-opt${it.on ? ' on' : ''}${it.mv ? ' mv' : ''}" data-i="${i}">${U.escapeHtml(it.label)}</button>`).join('');
      list.querySelectorAll('button').forEach((b) => {
        b.addEventListener('mouseenter', () => setWo(Number(b.dataset.i)));
        b.addEventListener('click', () => pickWo(Number(b.dataset.i)));
      });
      $('.wo-pop').hidden = false;
      setWo(wo.sel);
      if (ctx.sound) ctx.sound('select');
    }
    function setWo(i) {
      if (!wo) return;
      wo.sel = (i + wo.items.length) % wo.items.length;
      root.querySelectorAll('.wo-opt').forEach((b) => b.classList.toggle('kfocus', Number(b.dataset.i) === wo.sel));
    }
    function pickWo(i) {
      const it = wo && wo.items[i];
      closeWo();
      if (it) it.run();
    }
    function closeWo() {
      wo = null;
      $('.wo-pop').hidden = true;
    }
    $('.wo-pop').addEventListener('click', (e) => e.target === e.currentTarget && closeWo());
    $('#btn-sort').addEventListener('click', () => openSort());
    function resort() {
      const keep = kf.on && kf.area === 'grid' && wii.games[kf.index] ? wii.games[kf.index].id : null;
      wii.games = order.apply(rawGames, wii.summary);
      if (keep) kf.index = Math.max(0, wii.games.findIndex((g) => g.id === keep));
      renderGrid();
      if (keep) {
        setPage(Math.floor(kf.index / PER_PAGE), false);
        paintKf();
      }
      ctx.toast(`Orden: ${order.label()}`);
    }

    function startMove(index) {
      mv = { index, before: wii.games.map((g) => g.id) };
      wii.menuEl.classList.add('moving');
      paintMove();
    }
    function paintMove() {
      const hint = $('.wo-move');
      hint.hidden = !mv;
      root.querySelectorAll('.tile.game').forEach((t) => t.classList.toggle('wmv', !!mv && mv.index != null && Number(t.dataset.index) === mv.index));
      if (!mv) return;
      const g = mv.index != null && wii.games[mv.index];
      hint.innerHTML = g
        ? `Moviendo <b>${U.escapeHtml(g.name)}</b> · Flechas o clic en otro lugar para cambiarlo · Enter: dejarlo · Esc: cancelar`
        : 'Elige el canal que quieres mover (clic, o flechas y Enter) · Esc: cancelar';
    }
    function moveTo(j) {
      const i = mv.index;
      j = Math.max(0, Math.min(wii.games.length - 1, j));
      if (j === i) return;
      wii.games.splice(j, 0, wii.games.splice(i, 1)[0]);
      mv.index = j;
      kf.on = true;
      kf.area = 'grid';
      kf.index = j;
      renderGrid();
      setPage(Math.floor(j / PER_PAGE));
      paintKf();
      paintMove();
      if (ctx.sound) ctx.sound('move');
    }
    function moveClick(index) {
      if (mv.index == null) {
        mv.index = index;
        return paintMove();
      }
      if (mv.index === index) return endMove(true);
      moveTo(index);
    }
    function moveKey(k) {
      if (k === 'Escape' || k === 'Backspace') return endMove(false);
      if (mv.index == null) {
        if (k === 'Enter' && kf.on && kf.area === 'grid') {
          mv.index = kf.index;
          return paintMove();
        }
        if (k.startsWith('Arrow')) {
          if (kf.area === 'bar') kf.area = 'grid';
          menuKey(k);
          if (kf.area === 'bar') (kf.area = 'grid'), paintKf();
        }
        return;
      }
      if (k === 'Enter') return endMove(true);
      const i = mv.index;
      const p = Math.floor(i / PER_PAGE);
      const r = Math.floor((i % PER_PAGE) / COLS);
      const c = i % COLS;
      if (k === 'ArrowLeft') moveTo(c > 0 ? i - 1 : p > 0 ? (p - 1) * PER_PAGE + r * COLS + COLS - 1 : i);
      else if (k === 'ArrowRight') moveTo(c < COLS - 1 ? i + 1 : (p + 1) * PER_PAGE + r * COLS);
      else if (k === 'ArrowUp' && r > 0) moveTo(i - COLS);
      else if (k === 'ArrowDown' && r < ROWS - 1) moveTo(i + COLS);
    }
    function endMove(save) {
      if (!mv) return;
      const before = mv.before;
      const moved = mv.index != null;
      mv = null;
      wii.menuEl.classList.remove('moving');
      paintMove();
      if (save && moved) {
        order.save(wii.games);
        ctx.toast('Orden: A mano');
      } else wii.games.sort((a, b) => before.indexOf(a.id) - before.indexOf(b.id));
      renderGrid();
    }
    function key(e) {
      if (e.key === 'PageUp' || e.key === 'PageDown') {
        setPage(page + (e.key === 'PageUp' ? -1 : 1));
        kfToPage();
        paintKf();
      } else if (e.key.startsWith('Arrow')) menuKey(e.key);
      else if (e.key === 'Enter' && kf.on) {
        if (kf.area === 'grid') wii.canal.open(kf.index);
        else $(BAR[kf.btn]).click();
      } else if (e.key === 'Escape') ctx.openSelector();
      else if (e.key === 'a' || e.key === 'A') wii.amigos.open(); // el sobre: amigos
      else if (e.key === 'o' || e.key === 'O') openSort();
    }
    // Con la ventanita de ordenar abierta
    function sortKey(e) {
      if (e.key === 'ArrowDown') setWo(wo.sel + 1);
      else if (e.key === 'ArrowUp') setWo(wo.sel - 1);
      else if (e.key === 'Enter') pickWo(wo.sel);
      else if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'o' || e.key === 'O') closeWo();
    }
    return {
      key,
      sortKey,
      moveKey,
      setPage,
      tileFor,
      setLiveTile,
      paintKf,
      renderGrid,
      sorting: () => !!wo,
      moving: () => !!mv,
      // Deja marcado un canal (al volver de él, o al elegirlo en Buscar)
      mark(index) {
        Object.assign(kf, { area: 'grid', index });
      },
      // Llegó la lista de juegos: se deja de mover y se ordena
      setRaw(list) {
        rawGames = list || [];
        if (mv) {
          mv = null;
          wii.menuEl.classList.remove('moving');
          paintMove();
        }
        wii.games = order.apply(rawGames, wii.summary);
      },
      raw: () => rawGames,
      sortsByAch: () => order.mode === 'ach' && !mv && wii.view === 'menu',
      // Entrada: los canales aparecen uno tras otro
      intro() {
        wii.menuEl.classList.add('intro');
        setTimeout(() => wii.menuEl.classList.remove('intro'), 1400);
      },
      dispose() {
        clearInterval(tickTimer);
        clearTimeout(pageTimer);
      },
    };
  }

  // ---------- Pantalla de canal ----------
  function pantallaCanal(wii) {
    const { $, ctx, root } = wii;
    const channel = $('#channel');
    const chTop = channel.querySelector('.ch-top');
    const chMedia = channel.querySelector('.ch-media');
    const chTitle = channel.querySelector('.ch-title');
    let hls = null;
    // Música propia del juego (musica.mp3): suena en su canal en vez de la música de la Wii
    const ss = () => (ctx.soundSettings ? ctx.soundSettings() : { music: true, musicVolume: 0.35 });
    const { fadeAudio } = U;
    let chSong = null; // { url, audio }
    function setChannelMusic(url) {
      const wanted = url && ss().music !== false ? url : null;
      if ((chSong ? chSong.url : null) === wanted) return;
      if (chSong) {
        const old = chSong.audio;
        fadeAudio(old, 0, 450, () => old.pause());
      }
      chSong = wanted ? { url: wanted, audio: new Audio(wanted) } : null;
      if (chSong) {
        const a = chSong.audio;
        a.loop = true;
        a.volume = 0;
        a.addEventListener('error', () => {
          if (chSong && chSong.audio === a) setChannelMusic(null); // archivo dañado: vuelve la música de la Wii
        });
        a.play().catch(() => {});
        fadeAudio(a, Math.min(1, (ss().musicVolume || 0.35) * 1.6), 1200);
      }
      if (ctx.duckMusic) ctx.duckMusic(!!chSong);
    }

    async function openChannel(index) {
      if (wii.view !== 'menu') return;
      const g = wii.games[index];
      const tile = wii.canales.tileFor(index);
      if (!g || !tile) return;
      wii.view = 'busy';
      wii.current = index;

      // El cuadrito crece hasta llenar la parte de arriba
      const from = ctx.stageRect(tile.querySelector('.tile-inner'));
      const zoomer = document.createElement('div');
      zoomer.className = 'zoomer';
      setZoomerImage(zoomer, tile.querySelector('.tile-still, .tile-bg, .tile-inner img'), g);
      wii.canales.setLiveTile(null);
      Object.assign(zoomer.style, px(from));
      root.appendChild(zoomer);
      wii.menuEl.classList.add('dimmed');

      const anim = zoomer.animate(
        [
          { ...px(from), borderRadius: '21px' },
          { left: '0px', top: '0px', width: `${STAGE_W}px`, height: `${TOP_H}px`, borderRadius: '0px' },
        ],
        { duration: 480, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' }
      );

      fillChannel(g);
      setChannelMusic(g.music);
      await anim.finished;
      channel.hidden = false;
      channel.dataset.gameCurrent = g.id; // clic derecho / tecla I → imágenes de este juego
      channel.classList.remove('leave');
      channel.classList.add('enter');
      await wait(30);
      zoomer.remove();
      wii.view = 'channel';
    }

    async function closeChannel() {
      if (wii.view !== 'channel') return;
      wii.view = 'busy';
      const g = wii.games[wii.current];
      // Asegura que el canal esté en la página visible para volver a él
      if (wii.current >= 0) wii.canales.setPage(Math.floor(wii.current / PER_PAGE), false);
      const tile = wii.canales.tileFor(wii.current);

      channel.classList.remove('enter');
      channel.classList.add('leave');
      stopVideo();
      setChannelMusic(null);

      const zoomer = document.createElement('div');
      zoomer.className = 'zoomer';
      setZoomerImage(zoomer, chMedia.querySelector('img.hero'), g);
      chMedia.innerHTML = ''; // deja de reproducir el fondo si es animado
      Object.assign(zoomer.style, { left: '0px', top: '0px', width: `${STAGE_W}px`, height: `${TOP_H}px`, borderRadius: '0px' });
      root.appendChild(zoomer);
      channel.hidden = true;
      wii.menuEl.classList.remove('dimmed');

      if (tile) {
        const to = ctx.stageRect(tile.querySelector('.tile-inner'));
        await zoomer.animate(
          [
            { left: '0px', top: '0px', width: `${STAGE_W}px`, height: `${TOP_H}px`, borderRadius: '0px', opacity: 1 },
            { ...px(to), borderRadius: '21px', opacity: 1 },
          ],
          { duration: 420, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' }
        ).finished;
      }
      await zoomer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished;
      zoomer.remove();
      channel.classList.remove('leave');
      wii.view = 'menu';
      if (wii.current >= 0) wii.canales.mark(wii.current); // queda marcado el canal del que vienes
      wii.canales.paintKf();
    }

    // Lo que crece o se achica entre el menú y el canal: una foto de lo que ya se ve. Volver a cargar la imagen congelaba
    // la pantalla si el fondo era una animación pesada (un .webp de cientos de cuadros parte desde cero).
    function setZoomerImage(zoomer, img, g) {
      const w = img && (img.naturalWidth || (img.tagName === 'CANVAS' && img.width));
      if (w && (img.tagName === 'CANVAS' || img.complete)) {
        const c = document.createElement('canvas');
        c.width = Math.min(960, w);
        c.height = Math.round((c.width * (img.naturalHeight || img.height)) / w);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        zoomer.appendChild(c);
      } else if (g && (g.hero || g.tile) && !g.tileIsVideo) zoomer.style.backgroundImage = `url("${g.hero || g.tile}")`;
    }
    function fillChannel(g) {
      stopVideo();
      chMedia.innerHTML = '';
      chTitle.innerHTML = '';

      // Fondo: imagen con movimiento lento (siempre), y encima el video si hay
      const heroSrc = g.hero || g.tile;
      if (heroSrc) {
        const img = document.createElement('img');
        img.className = 'hero';
        img.src = heroSrc;
        img.alt = '';
        chMedia.appendChild(img);
      } else {
        const d = document.createElement('div');
        d.className = 'hero blank';
        chMedia.appendChild(d);
      }

      if (g.video && g.videoIsGif) {
        const gif = document.createElement('img');
        gif.className = 'gif';
        gif.onload = () => gif.classList.add('ready');
        gif.src = g.video;
        chMedia.appendChild(gif);
      } else if (g.video || g.trailer || g.trailerMp4) {
        startVideo(g);
      }

      const shade = document.createElement('div');
      shade.className = 'shade';
      chMedia.appendChild(shade);

      // Título: logo del juego o el nombre con estilo
      if (g.logo) {
        const img = document.createElement('img');
        img.src = g.logo;
        img.alt = g.name;
        img.onerror = () => {
          img.remove();
          chTitle.appendChild(titleText(g.name));
        };
        chTitle.appendChild(img);
      } else {
        chTitle.appendChild(titleText(g.name));
      }

      const desc = channel.querySelector('.ch-desc');
    const stats = statsLine(wii, g);
    paintStats(g);
    channel.querySelector('.ch-desc-text').textContent = g.description || '';
    desc.hidden = !g.description && !stats;
    $('#btn-ach').hidden = !g.hasAch;

    const many = wii.games.length > 1;
      $('#ch-prev').style.visibility = many ? '' : 'hidden';
      $('#ch-next').style.visibility = many ? '' : 'hidden';
    }

    function startVideo(g) {
      const v = document.createElement('video');
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.autoplay = true;
      v.addEventListener('playing', () => v.classList.add('ready'), { once: true });
      v.addEventListener('error', () => v.remove());
      chMedia.appendChild(v);

      if (g.video) {
        v.src = g.video;
        return;
      }

      // Los tráileres suelen partir con logos de la distribuidora: saltamos un poco.
      v.addEventListener(
        'loadedmetadata',
        () => {
          if (isFinite(v.duration) && v.duration > 30) v.currentTime = Math.min(12, v.duration * 0.12);
        },
        { once: true }
      );

      if (g.trailer && window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({ capLevelToPlayerSize: true, startLevel: -1, maxBufferLength: 20, enableWorker: true });
        hls.on(window.Hls.Events.ERROR, (_e, data) => {
          if (data.fatal) {
            stopVideo();
            if (g.trailerMp4) startVideo({ ...g, trailer: null, video: g.trailerMp4 });
          }
        });
        hls.loadSource(g.trailer);
        hls.attachMedia(v);
        hls.on(window.Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
      } else if (g.trailerMp4) {
        v.src = g.trailerMp4;
      } else {
        v.remove();
      }
    }

    function stopVideo() {
      if (hls) {
        hls.destroy();
        hls = null;
      }
      chMedia.querySelectorAll('video').forEach((v) => {
        v.pause();
        v.removeAttribute('src');
        v.load();
        v.remove();
      });
    }

    function switchChannel(dir) {
      if (wii.view !== 'channel' || wii.games.length < 2) return;
      wii.current = (wii.current + dir + wii.games.length) % wii.games.length;
      channel.dataset.gameCurrent = wii.games[wii.current].id;
      fillChannel(wii.games[wii.current]);
      setChannelMusic(wii.games[wii.current].music);
      chTop.classList.remove('swap-next', 'swap-prev');
      chTop.offsetWidth; // reinicia la animación
      chTop.classList.add(dir > 0 ? 'swap-next' : 'swap-prev');
    }

    $('#btn-back').addEventListener('click', closeChannel);
    $('#ch-prev').addEventListener('click', () => switchChannel(-1));
    $('#ch-next').addEventListener('click', () => switchChannel(1));
    $('#btn-start').addEventListener('click', () => wii.jugando.start());
    // Juego al 100 %: sello dorado en la línea de datos del canal y en su cuadro del menú
    function paintStats(g) {
      const el = channel.querySelector('.ch-stats');
      const per = wii.summary.perGame && g.appId && wii.summary.perGame[g.appId];
      el.innerHTML = U.escapeHtml(statsLine(wii, g)) + (U.isComplete(per) ? `   <span class="nh-done-text">${U.completeBadge('seal')} Completado</span>` : '');
    }
    function key(e) {
      if (e.key === 'ArrowDown' && !$('#btn-ach').hidden) return wii.logros.open(); // ↓ abre los logros
      if (e.key === 'Escape' || e.key === 'Backspace') closeChannel();
      else if (e.key === 'Enter') wii.jugando.start();
      else if (e.key === 'ArrowLeft') switchChannel(-1);
      else if (e.key === 'ArrowRight') switchChannel(1);
    }
    return {
      key,
      stopVideo,
      paintStats,
      open: openChannel,
      close: closeChannel,
      switch: switchChannel,
      setMusic: setChannelMusic,
      // Al iniciar el juego, el canal se esconde
      hide() {
        stopVideo();
        channel.hidden = true;
        channel.classList.remove('enter');
      },
      // El juego abierto ya no está en la lista: se vuelve al menú
      dropped() {
        wii.current = -1;
        channel.hidden = true;
        stopVideo();
        setChannelMusic(null);
        wii.menuEl.classList.remove('dimmed');
        wii.view = 'menu';
      },
      // Llegaron datos nuevos con el canal abierto: refresca el arte sin cortar el video
      refresh() {
        if (wii.view !== 'channel' || wii.current < 0) return;
        const g = wii.games[wii.current];
        channel.querySelector('.ch-stats').textContent = statsLine(wii, g);
        const hero = chMedia.querySelector('img.hero');
        if (hero && (g.hero || g.tile) && hero.src !== (g.hero || g.tile)) hero.src = g.hero || g.tile;
        setChannelMusic(g.music); // la acabas de poner o quitar en el editor
      },
      dispose() {
        stopVideo();
        setChannelMusic(null);
      },
    };
  }

  // ---------- Iniciar y "Jugando a…" ----------
  function pantallaJugando(wii) {
    const { $, api, ctx } = wii;
    const playing = $('#playing');
    const nowPlaying = U.nowPlaying(playing, api, ctx.toast);
    let playTimer = null;
    async function startGame() {
      if (wii.view !== 'channel') return;
      const g = wii.games[wii.current];
      wii.view = 'busy';
      const res = await api.launch(g.id);
      if (!res || !res.ok) {
        wii.view = 'channel';
        ctx.toast(`No se pudo abrir: ${(res && res.error) || 'error desconocido'}`);
        return;
      }

      const flash = document.getElementById('flash');
      flash.classList.remove('on');
      flash.offsetWidth;
      flash.classList.add('on');
      await wait(320);

      wii.canal.hide();
      playing.querySelector('.pl-bg').style.backgroundImage = g.hero || g.tile ? `url("${g.hero || g.tile}")` : '';
      playing.querySelector('.pl-name').textContent = g.name;
      playing.hidden = false;
      playing.classList.add('enter');
      document.body.classList.add('playing');
      wii.canal.setMusic(null);
      wii.view = 'playing';
      nowPlaying.start(g, res && res.startedAt); // Spotify, logros y Grupo a los lados

      const started = (res && res.startedAt) || Date.now(); // (si ya estabas jugando, sigue desde que empezó)
      const timeEl = playing.querySelector('.pl-time');
      const upd = () => {
        const s = Math.floor((Date.now() - started) / 1000);
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        timeEl.textContent = h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
      };
      upd();
      clearInterval(playTimer);
      playTimer = setInterval(upd, 1000);
    }

    async function endPlaying(reason) {
      if (wii.view !== 'playing') return;
      nowPlaying.stop();
      clearInterval(playTimer);
      document.body.classList.remove('playing');
      wii.menuEl.classList.remove('dimmed');
      if (wii.current >= 0) wii.canales.setPage(Math.floor(wii.current / PER_PAGE), false);
      await playing.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease' }).finished;
      playing.hidden = true;
      playing.classList.remove('enter');
      wii.view = 'menu';
      if (reason === 'not-started') ctx.toast('No se detectó que el juego abriera');
    }

    $('#btn-stop').addEventListener('click', () => {
      api.dismissPlaying();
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

  // ---------- Logros del canal abierto ----------
  function pantallaLogros(wii) {
    const { $, api } = wii;
    let achList = [];
    let achSel = 0;
    let achToken = 0;
    const wa = $('#wii-ach');

    // again: la misma lista otra vez (llegó un logro nuevo), ya abierta
    async function openAch(again) {
      if (again === true ? wii.view !== 'ach' : wii.view !== 'channel' || wii.current < 0) return;
      const g = wii.games[wii.current];
      wii.view = 'ach';
      wa.hidden = false;
      wa.classList.remove('leave');
      $('.wa-game').textContent = g.name;
      $('.wa-count').textContent = '';
      $('.wa-bar i').style.width = '0%';
      $('.wa-grid').innerHTML = '';
      $('.wa-sel').style.visibility = 'hidden';
      const msg = $('.wa-msg');
      msg.hidden = false;
      msg.innerHTML = '<div class="wa-spinner"></div>Cargando logros…';
      const token = ++achToken;
      const res = (api.getAchievements ? await api.getAchievements(g.appId) : null) || { status: 'error', list: [] };
      if (token !== achToken || wii.view !== 'ach') return;
      if (res.status !== 'ok') {
        msg.innerHTML = U.achievementMessage(res);
        return;
      }
      msg.hidden = true;
      achList = U.sortAchievements(res.list);
      const all = res.total > 0 && res.done >= res.total;
      $('.wa-count').innerHTML = all ? `<span class="nh-done-text">${U.completeBadge('seal')} ${res.done} / ${res.total}</span>` : `${res.done} / ${res.total}`;
      $('.wa-bar i').style.width = `${res.total ? (res.done / res.total) * 100 : 0}%`;
      const grid = $('.wa-grid');
      achList.forEach((a, i) => {
        const head = U.achievementSetHead(achList, i);
        if (head) grid.insertAdjacentHTML('beforeend', U.setHeadHtml('wa-set', head));
        const cell = document.createElement('button');
        cell.className = `wa-cell${a.done ? '' : ' locked'}`;
        cell.dataset.i = i;
        cell.style.backgroundImage = `url("${a.done ? a.icon : a.iconGray || a.icon}")`;
        cell.addEventListener('mouseenter', () => setAch(i, false));
        cell.addEventListener('click', () => setAch(i, false));
        grid.appendChild(cell);
      });
      $('.wa-sel').style.visibility = '';
      setAch(0);
    }
    function setAch(i, scroll = true) {
      if (!achList.length) return;
      achSel = Math.max(0, Math.min(achList.length - 1, i));
      wa.querySelectorAll('.wa-cell').forEach((c) => c.classList.toggle('sel', Number(c.dataset.i) === achSel));
      const a = achList[achSel];
      const t = U.achievementTexts(a);
      $('.wa-sel-icon').style.backgroundImage = `url("${a.done ? a.icon : a.iconGray || a.icon}")`;
      $('.wa-sel-icon').classList.toggle('locked', !a.done);
      $('.wa-sel-name').textContent = t.name;
      $('.wa-sel-meta').textContent = [a.done ? `Desbloqueado el ${t.date}` : 'Bloqueado', t.percent].filter(Boolean).join('   ·   ');
      $('.wa-sel-desc').textContent = t.description;
      if (scroll) {
        const cell = wa.querySelector(`.wa-cell[data-i="${achSel}"]`);
        if (cell) cell.scrollIntoView({ block: 'nearest' });
      }
    }
    async function closeAch() {
      if (wii.view !== 'ach') return;
      achToken++;
      wa.classList.add('leave');
      await wait(220);
      wa.hidden = true;
      wa.classList.remove('leave');
      wii.view = 'channel';
    }
    $('#btn-ach').addEventListener('click', openAch);
    $('#wa-back').addEventListener('click', closeAch);
    function key(e) {
      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'Enter') closeAch();
      else if (e.key === 'ArrowLeft') setAch(achSel - 1);
      else if (e.key === 'ArrowRight') setAch(achSel + 1);
      else if (e.key === 'ArrowUp') setAch(U.gridMove([...wa.querySelectorAll('.wa-cell')], achSel, -1));
      else if (e.key === 'ArrowDown') setAch(U.gridMove([...wa.querySelectorAll('.wa-cell')], achSel, 1));
    }
    return { key, open: openAch, vivo: () => (wii.view === 'ach' && wii.games[wii.current] ? wii.games[wii.current].appId : null), recargar: () => openAch(true) };
  }

  // ---------- Amigos (de Steam) ----------
  // Botón del sobre (abajo a la derecha): lista a la izquierda y la carta del amigo marcado a la derecha.
  function pantallaAmigos(wii) {
    const { $, api, ctx } = wii;
    const feed = U.friendsFeed(api);
    const wf = $('#wii-fr');
    let wfSel = 0;
    let wfBtn = 0;
    let wfId = null;
    function wfBadge() {
      const n = feed.online.length;
      const b = $('.wf-badge');
      b.hidden = !n;
      b.textContent = String(n);
    }
    feed.onChange(() => {
      wfBadge();
      if (wii.view === 'friends') paintWf();
    });
    feed.load(); // para el número de amigos conectados en el sobre
    function wfPic(f, cls = '') {
      return `<span class="wf-pic ${cls} ${U.friendClass(f)}">${f.avatar ? `<img src="${U.escapeHtml(f.avatar)}" alt="" />` : `<b>${U.escapeHtml((f.name || '?').trim().charAt(0).toUpperCase())}</b>`}<i></i></span>`;
    }
    function openFriends() {
      if (wii.view !== 'menu') return;
      wii.view = 'friends';
      wii.menuEl.classList.add('dimmed');
      wf.hidden = false;
      wf.classList.remove('leave');
      wfSel = 0;
      wfBtn = 0;
      wfId = null;
      paintWf();
      $('.wf-list').scrollTop = 0;
      feed.watch(true);
    }
    async function closeFriends() {
      if (wii.view !== 'friends') return;
      feed.watch(false);
      wf.classList.add('leave');
      await wait(220);
      wf.hidden = true;
      wf.classList.remove('leave');
      wii.menuEl.classList.remove('dimmed');
      wii.view = 'menu';
    }
    function paintWf() {
      const d = feed.data;
      const rows = feed.list;
      const msg = $('.wf-msg');
      $('.wf-count').textContent = d.status === 'ok' ? `${feed.online.length} en línea` : '';
      if (d.status !== 'ok' || !rows.length) {
        const m = U.friendsMessage(d.status);
        $('.wf-list').innerHTML = '';
        $('.wf-card').innerHTML = '';
        msg.hidden = false;
        msg.innerHTML = `${d.status === 'loading' ? '<div class="wa-spinner"></div>' : ''}<b>${U.escapeHtml(m.t)}</b><br />${U.escapeHtml(m.d)}${m.btn ? `<br /><button class="pill wf-pill" data-wb="${m.btn[0]}">${m.btn[1]}</button>` : ''}`;
        const b = msg.querySelector('[data-wb]');
        if (b) b.addEventListener('click', () => api.open(b.dataset.wb));
        return;
      }
      msg.hidden = true;
      $('.wf-list').innerHTML = U.friendsGrouped(rows)
        .map((g) => `<div class="wf-head">${g.title}</div>` + g.items.map(([f, i]) => `<button class="wf-row ${U.friendClass(f)}" data-i="${i}">${wfPic(f)}<span class="wf-tx"><span class="wf-n">${U.escapeHtml(f.name)}</span><span class="wf-s">${U.escapeHtml(U.friendStatus(f))}</span></span></button>`).join(''))
        .join('');
      wf.querySelectorAll('.wf-row').forEach((r) => {
        r.addEventListener('mouseenter', () => setWf(Number(r.dataset.i), false));
        r.addEventListener('click', () => wfOpen(0, rows[Number(r.dataset.i)]));
      });
      const keep = wfId ? rows.findIndex((f) => f.id === wfId) : -1;
      setWf(keep >= 0 ? keep : Math.min(wfSel, rows.length - 1), keep < 0);
    }
    function setWf(i, scroll = true) {
      const rows = feed.list;
      if (!rows.length) return;
      wfSel = Math.max(0, Math.min(rows.length - 1, i));
      const f = rows[wfSel];
      wfId = f.id;
      let el = null;
      wf.querySelectorAll('.wf-row').forEach((r) => {
        const on = Number(r.dataset.i) === wfSel;
        r.classList.toggle('sel', on);
        if (on) el = r;
      });
      if (scroll && el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      $('.wf-card').innerHTML = `${wfPic(f, 'big')}<div class="wf-cn">${U.escapeHtml(f.name)}</div><div class="wf-cs ${U.friendClass(f)}">${U.escapeHtml(U.friendStatus(f))}</div>
        <div class="wf-btns"><button class="wf-btn${wfBtn === 0 ? ' kfocus' : ''}" data-fb="0">Ver perfil</button><button class="wf-btn${wfBtn === 1 ? ' kfocus' : ''}" data-fb="1">Mensaje</button></div>`;
      wf.querySelectorAll('.wf-card [data-fb]').forEach((b) => {
        b.addEventListener('mouseenter', () => setWfBtn(Number(b.dataset.fb)));
        b.addEventListener('click', () => wfOpen(Number(b.dataset.fb), f));
      });
    }
    function setWfBtn(i) {
      wfBtn = i ? 1 : 0;
      wf.querySelectorAll('.wf-card [data-fb]').forEach((b) => b.classList.toggle('kfocus', Number(b.dataset.fb) === wfBtn));
    }
    function wfOpen(btn, f) {
      if (!f) return;
      if (btn) {
        feed.chat(f);
        ctx.toast(`Se abrió el chat con ${f.name} en Steam`);
      } else {
        feed.profile(f);
        ctx.toast(`Se abrió el perfil de ${f.name} en Steam`);
      }
    }
    function friendsKey(e) {
      const k = e.key;
      if (k === 'Escape' || k === 'Backspace') return closeFriends();
      if (feed.data.status !== 'ok' || !feed.list.length) {
        const b = wf.querySelector('[data-wb]');
        if (k === 'Enter' && b) b.click();
        return;
      }
      if (k === 'ArrowDown') setWf(wfSel + 1);
      else if (k === 'ArrowUp') setWf(wfSel - 1);
      else if (k === 'ArrowLeft') setWfBtn(0);
      else if (k === 'ArrowRight') setWfBtn(1);
      else if (k === 'Enter') wfOpen(wfBtn, feed.list[wfSel]);
    }
    $('#btn-friends').addEventListener('click', openFriends);
    $('#wf-back').addEventListener('click', closeFriends);
    return { open: openFriends, key: friendsKey, dispose: () => feed.dispose() };
  }

  // ---------- Buscar un juego (la lupa de abajo a la izquierda) ----------
  // Sin escribir nada salen todos por nombre (con el control se elige de la lista). Enter abre su canal.
  function pantallaBuscar(wii) {
    const { $ } = wii;
    const wb = $('#wii-bus');
    const wbInput = wb.querySelector('.wb-input');
    let wbRows = [];
    let wbSel = 0;
    const plain = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function openSearch() {
      if (wii.view !== 'menu' || wii.canales.moving()) return;
      wii.view = 'search';
      wii.menuEl.classList.add('dimmed');
      wb.hidden = false;
      wb.classList.remove('leave');
      wbInput.value = '';
      paintSearch();
      wbInput.focus();
    }
    async function closeSearch() {
      if (wii.view !== 'search') return;
      wbInput.blur();
      wb.classList.add('leave');
      await wait(220);
      wb.hidden = true;
      wb.classList.remove('leave');
      wii.menuEl.classList.remove('dimmed');
      wii.view = 'menu';
    }
    function paintSearch() {
      const q = plain(wbInput.value.trim());
      // Primero los que empiezan con lo escrito, después los que lo tienen en otra parte; cada grupo por nombre
      wbRows = wii.games
        .map((g, i) => ({ g, i, at: plain(g.name).indexOf(q) }))
        .filter((r) => r.at >= 0)
        .sort((a, b) => (q ? (a.at !== 0) - (b.at !== 0) : 0) || a.g.name.localeCompare(b.g.name, 'es', { sensitivity: 'base' }));
      wb.querySelector('.wb-count').textContent = q ? `${wbRows.length} de ${wii.games.length}` : `${wii.games.length} ${wii.games.length === 1 ? 'juego' : 'juegos'}`;
      const msg = wb.querySelector('.wb-msg');
      msg.hidden = wbRows.length > 0;
      msg.innerHTML = wii.games.length ? `<b>No hay juegos con "${U.escapeHtml(wbInput.value.trim())}"</b>` : '<b>Todavía no hay juegos</b>';
      const list = wb.querySelector('.wb-list');
      list.innerHTML = wbRows
        .map(({ g }, n) => `<button class="wf-row wb-row" data-n="${n}" data-game-id="${U.escapeHtml(g.id)}"><span class="wb-pic"><b>${U.escapeHtml(g.name.trim().charAt(0).toUpperCase())}</b></span><span class="wf-tx"><span class="wf-n">${U.escapeHtml(g.name)}</span><span class="wf-s">${U.escapeHtml(statsLine(wii, g) || 'Sin jugar')}</span></span></button>`)
        .join('');
      list.querySelectorAll('.wb-row').forEach((r) => {
        const { g } = wbRows[Number(r.dataset.n)];
        const art = g.header || (g.tileIsVideo ? '' : g.tile) || g.hero;
        const pic = r.querySelector('.wb-pic');
        if (art) {
          pic.classList.add('art');
          U.stillBackground(pic, art); // las animadas, quietas
        }
        r.addEventListener('mouseenter', () => setSearch(Number(r.dataset.n), false));
        r.addEventListener('click', () => pickSearch(Number(r.dataset.n)));
      });
      list.scrollTop = 0;
      setSearch(0, false);
    }
    function setSearch(n, scroll = true) {
      if (!wbRows.length) return;
      wbSel = Math.max(0, Math.min(wbRows.length - 1, n));
      wb.querySelectorAll('.wb-row').forEach((r) => {
        const on = Number(r.dataset.n) === wbSel;
        r.classList.toggle('sel', on);
        if (on && scroll) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    }
    function pickSearch(n) {
      const r = wbRows[n];
      if (!r) return;
      wbInput.blur();
      wb.hidden = true;
      wii.view = 'menu';
      wii.canales.setPage(Math.floor(r.i / PER_PAGE), false);
      wii.canales.mark(r.i);
      wii.canal.open(r.i);
    }
    function searchKey(e) {
      const k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        e.preventDefault();
        return setSearch(wbSel + (k === 'ArrowDown' ? 1 : -1));
      }
      if (k === 'PageDown' || k === 'PageUp') return setSearch(wbSel + (k === 'PageDown' ? 6 : -6));
      if (k === 'Enter') return pickSearch(wbSel);
      if (k === 'Escape' || (k === 'Backspace' && !wbInput.value)) {
        e.preventDefault();
        return closeSearch();
      }
      // Escribir aunque el cuadro no esté marcado (por ejemplo, después de un clic en la lista)
      if (document.activeElement !== wbInput && (k.length === 1 || k === 'Backspace') && !e.ctrlKey && !e.altKey) wbInput.focus();
    }
    wbInput.addEventListener('input', paintSearch);
    $('#btn-search').addEventListener('click', openSearch);
    $('#wb-back').addEventListener('click', closeSearch);
    return { open: openSearch, key: searchKey };
  }

  // ---------- Música (la nota de abajo a la derecha): la canción que suena en Spotify o la app elegida ----------
  function pantallaMusica(wii) {
    const { $, api, ctx } = wii;
    const wm = $('#wii-mu');
    let spotify = null;
    let wmSel = 0;
    function musicDot() {
      const v = U.spotifyView(spotify || {});
      $('.wm-dot').hidden = !(v.on && v.playing);
    }
    const offSpotify = api.onSpotify
      ? api.onSpotify((st) => {
          spotify = st;
          musicDot();
          if (wii.view === 'music') paintMusic();
        })
      : null;
    function openMusic() {
      if (wii.view !== 'menu' || wii.canales.moving()) return;
      wii.view = 'music';
      wii.menuEl.classList.add('dimmed');
      wm.hidden = false;
      wm.classList.remove('leave');
      wmSel = -1;
      paintMusic();
    }
    async function closeMusic() {
      if (wii.view !== 'music') return;
      wm.classList.add('leave');
      await wait(220);
      wm.hidden = true;
      wm.classList.remove('leave');
      wii.menuEl.classList.remove('dimmed');
      wii.view = 'menu';
    }
    function paintMusic() {
      const v = U.spotifyView(spotify || {});
      const esc = U.escapeHtml;
      const acts = U.musicActions(v);
      wm.querySelector('.wm-app').textContent = v.app;
      const state = v.on ? `${v.playing ? 'Reproduciendo' : 'En pausa'}${v.device && v.deviceType !== 'Computer' ? ` · en ${v.device}` : ''}` : v.app;
      const btn = (m, icon, cls, label) => `<button class="wm-btn ${cls}" data-m="${m}" data-label="${esc(label)}">${U.npIcon(icon)}</button>`;
      const main = v.on ? btn('prev', 'prev', '', 'Anterior') + btn('toggle', v.playing ? 'pause' : 'play', 'big', v.playing ? 'Pausa' : 'Reproducir') + btn('next', 'next', '', 'Siguiente') : '';
      const pills = (v.appId !== 'auto' ? `<button class="wm-pill" data-m="open">Abrir ${esc(v.app)}</button>` : '') + (v.appId === 'spotify' && !v.api ? '<button class="wm-pill" data-m="connect">Conectar Spotify</button>' : '');
      wm.querySelector('.wm-body').innerHTML = `
        <div class="wm-cover"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}>${v.cover ? '' : U.npIcon('music')}</div>
        <div class="wm-info">
          <div class="wm-st${v.on && v.playing ? ' on' : ''}">${esc(state)}</div>
          <div class="wm-t">${esc(v.title)}</div>
          <div class="wm-a">${esc(v.artist)}</div>
          ${U.progressHtml(v, 'wm-prog')}
          <div class="wm-row" data-row="0">${main}${pills}</div>
          ${acts.length ? `<div class="wm-row" data-row="1">${acts.map((a) => btn(`x:${a.id}`, a.icon, `sm${a.on ? ' on' : ''}`, `${a.label}${a.value && a.id !== 'like' ? `: ${a.value}` : ''}`)).join('')}</div>` : ''}
          <div class="wm-hint"></div>
          ${v.next ? `<div class="wm-next"><small>Siguiente</small><span>${esc(U.nextText(v))}</span></div>` : ''}
        </div>`;
      const btns = [...wm.querySelectorAll('.wm-body [data-m]')];
      if (wmSel < 0) wmSel = Math.max(0, btns.findIndex((b) => b.dataset.m === 'toggle')); // al abrir: Reproducir / Pausa
      btns.forEach((b, i) => {
        b.addEventListener('mouseenter', () => setMusicBtn(i));
        b.addEventListener('click', () => runMusic(b.dataset.m, v));
      });
      setMusicBtn(wmSel);
    }
    function setMusicBtn(i) {
      const btns = [...wm.querySelectorAll('.wm-body [data-m]')];
      if (!btns.length) return;
      wmSel = Math.max(0, Math.min(btns.length - 1, i));
      btns.forEach((b, j) => b.classList.toggle('kfocus', j === wmSel));
      wm.querySelector('.wm-hint').textContent = btns[wmSel].dataset.label || '';
    }
    // ↑ ↓: entre la fila de controles y la de aleatorio, repetir, me gusta… (queda en el botón más cercano)
    function musicRow(dir) {
      const btns = [...wm.querySelectorAll('.wm-body [data-m]')];
      const cur = btns[wmSel];
      if (!cur) return;
      const row = Number(cur.closest('[data-row]').dataset.row) + dir;
      const next = btns.filter((b) => b.closest(`[data-row="${row}"]`));
      if (!next.length) return;
      const mid = (b) => b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2;
      const x = mid(cur);
      const best = next.reduce((a, b) => (Math.abs(mid(b) - x) < Math.abs(mid(a) - x) ? b : a));
      setMusicBtn(btns.indexOf(best));
    }
    function runMusic(m, v) {
      if (m.startsWith('x:')) return U.musicRun(api, m.slice(2), v, ctx.toast);
      if (m === 'connect') return api.open && api.open('setup-spotify');
      if (api.spotifyControl) api.spotifyControl(m);
      if (m === 'toggle' && spotify && spotify.running) {
        spotify = { ...spotify, playing: !spotify.playing }; // se ve al tiro; la app lo confirma después
        musicDot();
        paintMusic();
      }
    }
    function musicKey(e) {
      const k = e.key;
      if (k === 'Escape' || k === 'Backspace') return closeMusic();
      if (k === 'ArrowLeft') setMusicBtn(wmSel - 1);
      else if (k === 'ArrowRight') setMusicBtn(wmSel + 1);
      else if (k === 'ArrowUp') musicRow(-1);
      else if (k === 'ArrowDown') musicRow(1);
      else if (k === 'Enter') {
        const b = wm.querySelectorAll('.wm-body [data-m]')[wmSel];
        if (b) b.click();
      }
    }
    $('#btn-music').addEventListener('click', openMusic);
    $('#wm-back').addEventListener('click', closeMusic);
    // Mientras estás en la Wii se sigue la canción (para el puntito de la nota y el panel)
    if (api.spotifyWatch) api.spotifyWatch(true).then((st) => st && ((spotify = st), musicDot(), wii.view === 'music' && paintMusic()));
    return {
      open: openMusic,
      key: musicKey,
      dispose() {
        if (offSpotify) offSpotify();
        if (api.spotifyWatch) api.spotifyWatch(false);
      },
    };
  }

  // ---------- Configuración (engranaje) ----------
  // Las opciones vienen de main.js (las mismas del menú de la bandeja); aquí solo se dibujan al estilo Wii.
  function pantallaAjustes(wii) {
    const { $, api, ctx } = wii;
    const ws = $('#wii-set');
    const wsList = ws.querySelector('.ws-list');
    const wsSub = ws.querySelector('.ws-sub');
    const wsOpts = ws.querySelector('.ws-opts');
    let wsModel = [];
    let wsPage = 0;
    let wsFocus = 0; // opción marcada con el teclado en la lista
    let wsItem = null; // opción abierta en la sub-pantalla
    let wsPick = null; // valor elegido (aún sin confirmar)
    let wsOptFocus = 0;
    // Como en la Wii de verdad, cada página de Ajustes muestra pocas opciones: una sección larga (Sonido) se reparte en
    // varias páginas seguidas con el mismo título. Si no, las de abajo quedaban fuera de la pantalla.
    const POR_PAGINA = 5;
    function paginar(model) {
      if (!Array.isArray(model)) return null;
      return model.flatMap((sec) => {
        if (sec.items.length <= POR_PAGINA) return [sec];
        const pages = [];
        for (let i = 0; i < sec.items.length; i += POR_PAGINA) pages.push({ ...sec, items: sec.items.slice(i, i + POR_PAGINA) });
        return pages;
      });
    }

    async function openSettings() {
      if (wii.view !== 'menu') return;
      wii.view = 'settings';
      wsModel = paginar(api.getMenu ? await api.getMenu() : []) || [];
      wsPage = 0;
      wsFocus = 0;
      wsItem = null;
      wii.menuEl.classList.add('dimmed');
      ws.hidden = false;
      ws.classList.remove('leave');
      ws.classList.add('enter');
      renderSettings();
    }

    async function closeSettings() {
      if (wii.view !== 'settings') return;
      ws.classList.remove('enter');
      ws.classList.add('leave');
      await wait(260);
      ws.hidden = true;
      ws.classList.remove('leave');
      wii.menuEl.classList.remove('dimmed');
      wii.view = 'menu';
    }

    function renderSettings(anim) {
      const sec = wsModel[wsPage];
      const n = wsModel.length;
      ws.querySelector('.ws-sec').textContent = sec ? sec.short || sec.title : '';
      ws.querySelector('.ws-num').textContent = n ? `${wsPage + 1}/${n}` : '';
      const sub = !!wsItem;
      ws.classList.toggle('in-sub', sub);
      wsSub.hidden = !sub;
      ws.querySelector('.ws-main').hidden = sub;
      $('#ws-prev').hidden = sub || wsPage === 0;
      $('#ws-next').hidden = sub || wsPage >= n - 1;
      $('#ws-ok').hidden = !sub;
      if (sub) return renderSub();

      wsList.innerHTML = '';
      wsList.classList.remove('from-left', 'from-right');
      if (anim) {
        wsList.offsetWidth;
        wsList.classList.add(anim);
      }
      (sec ? sec.items : []).forEach((it, i) => {
        const b = document.createElement('button');
        b.className = 'ws-item';
        b.dataset.i = i;
        const val = U.optionValueText(it);
        b.innerHTML = `<span class="ws-label"></span>${val ? '<span class="ws-val"></span>' : ''}`;
        b.querySelector('.ws-label').textContent = it.label;
        if (val) b.querySelector('.ws-val').textContent = val;
        b.addEventListener('mouseenter', () => setWsFocus(i));
        b.addEventListener('click', () => pickItem(it));
        wsList.appendChild(b);
      });
      setWsFocus(Math.min(wsFocus, ((sec && sec.items.length) || 1) - 1));
    }

    function setWsFocus(i) {
      wsFocus = Math.max(0, i);
      wsList.querySelectorAll('.ws-item').forEach((b) => b.classList.toggle('kfocus', Number(b.dataset.i) === wsFocus));
    }

    function setWsPage(p) {
      const next = Math.max(0, Math.min(wsModel.length - 1, p));
      if (next === wsPage) return;
      const dir = next > wsPage ? 'from-right' : 'from-left';
      wsPage = next;
      wsFocus = 0;
      if (ctx.sound) ctx.sound('page');
      renderSettings(dir);
    }

    async function pickItem(it) {
      if (it.type === 'action' && !it.confirm) {
        if (it.id === 'consoles') {
          ws.hidden = true;
          wii.menuEl.classList.remove('dimmed');
          wii.view = 'menu';
          return ctx.openSelector();
        }
        if (/^open-|^devtools$/.test(it.id)) ctx.toast('Se abrió en Windows');
        wsModel = paginar(await api.runMenu(it.id)) || wsModel;
        if (wii.view === 'settings' && !wsItem) renderSettings();
        return;
      }
      // Activar/desactivar, elegir entre varias o confirmar: sub-pantalla con Atrás / Confirmar
      wsItem = it;
      wsPick = it.type === 'action' ? null : it.value;
      renderSettings();
    }

    function renderSub() {
      const it = wsItem;
      ws.querySelector('.ws-sub-title').textContent = it.label;
      ws.querySelector('.ws-sub-desc').textContent = it.confirm ? '¿Seguro que quieres cerrar NostalHub?' : it.desc || '';
      $('#ws-ok').textContent = it.confirm ? 'Salir' : 'Confirmar';
      wsOpts.innerHTML = '';
      wsOpts.className = `ws-opts ${it.type}`;
      const opts =
        it.type === 'toggle'
          ? [
              { value: true, label: 'Activado' },
              { value: false, label: 'Desactivado' },
            ]
          : it.options || [];
      opts.forEach((o, i) => {
        const b = document.createElement('button');
        b.className = 'ws-opt';
        b.dataset.i = i;
        b.textContent = o.label;
        b.classList.toggle('sel', String(o.value) === String(wsPick));
        b.addEventListener('mouseenter', () => setOptFocus(i));
        b.addEventListener('click', () => {
          wsPick = o.value;
          setOptFocus(i);
          wsOpts.querySelectorAll('.ws-opt').forEach((x) => x.classList.toggle('sel', x === b));
        });
        wsOpts.appendChild(b);
      });
      const sel = opts.findIndex((o) => String(o.value) === String(wsPick));
      setOptFocus(sel >= 0 ? sel : 0);
      wsSub.classList.remove('pop');
      wsSub.offsetWidth;
      wsSub.classList.add('pop');
    }

    function setOptFocus(i) {
      const all = wsOpts.querySelectorAll('.ws-opt');
      if (!all.length) return;
      wsOptFocus = Math.max(0, Math.min(all.length - 1, i));
      all.forEach((b) => b.classList.toggle('kfocus', Number(b.dataset.i) === wsOptFocus));
    }

    function moveOpt(dir) {
      const all = wsOpts.querySelectorAll('.ws-opt');
      if (!all.length) return;
      setOptFocus(wsOptFocus + dir);
      all[wsOptFocus].click();
    }

    async function confirmSub() {
      const it = wsItem;
      if (!it) return;
      if (it.confirm) return api.runMenu(it.id);
      wsItem = null;
      if (wsPick !== undefined && String(wsPick) !== String(it.value)) wsModel = paginar(await api.runMenu(it.id, wsPick)) || wsModel;
      if (wii.view === 'settings') renderSettings();
    }

    function backSettings() {
      if (wsItem) {
        wsItem = null;
        renderSettings();
      } else closeSettings();
    }

    $('#ws-back').addEventListener('click', backSettings);
    $('#ws-ok').addEventListener('click', confirmSub);
    $('#ws-prev').addEventListener('click', () => setWsPage(wsPage - 1));
    $('#ws-next').addEventListener('click', () => setWsPage(wsPage + 1));
    ws.addEventListener('wheel', (e) => {
      if (wii.view !== 'settings' || wsItem || Date.now() < wii.wheelLock) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 10) return;
      setWsPage(wsPage + (d > 0 ? 1 : -1));
      wii.wheelLock = Date.now() + 450;
    });

    function settingsKey(e) {
      if (wsItem) {
        if (e.key === 'Escape' || e.key === 'Backspace') backSettings();
        else if (e.key === 'Enter') confirmSub();
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') moveOpt(-1);
        else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') moveOpt(1);
        return;
      }
      const count = wsList.querySelectorAll('.ws-item').length;
      if (e.key === 'Escape' || e.key === 'Backspace') closeSettings();
      else if (e.key === 'ArrowUp') setWsFocus(Math.max(0, wsFocus - 1));
      else if (e.key === 'ArrowDown') setWsFocus(Math.min(count - 1, wsFocus + 1));
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') setWsPage(wsPage - 1);
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') setWsPage(wsPage + 1);
      else if (e.key === 'Enter') {
        const sec = wsModel[wsPage];
        if (sec && sec.items[wsFocus]) pickItem(sec.items[wsFocus]);
      }
    }
    return { open: openSettings, key: settingsKey };
  }
})();
