/* Tema Nintendo 3DS: la consola abierta con sus dos pantallas.
   - Arriba (400×240, "3D"): barra de estado y el banner del icono elegido, con profundidad que sigue al mouse
     (el deslizador 3D a la derecha de la pantalla la regula).
   - Abajo (320×240, táctil): accesos directos, la cuadrícula de iconos (zoom de 1 a 6 filas) y la barra de desplazamiento.
   - Apps: Configuración (tema y color de la carcasa), Nintendo eShop (Steam), Registro de actividad, Sonido (Spotify),
     Logros y Cambiar de consola; arriba: Notas (logros), Lista de amigos (Discord), Notificaciones, Navegador y Perfil.
   - Los botones de la carcasa funcionan: cruceta, A / B, HOME y el botón de encendido.
   Las pantallas se diseñan en su tamaño real y se agrandan (K). Se registra en window.Themes['3ds']. */
(() => {
  // Pantallas nativas de 400×240 y 320×240, dibujadas 1,75 veces más grandes (700×420 y 560×420) en el CSS
  const U = window.NostalHubUtil;
  const esc = U.escapeHtml;
  const { wait, pad2 } = U;
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('nostalhub.3ds.' + k);
        return v == null ? d : v;
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('nostalhub.3ds.' + k, String(v));
      } catch {}
    },
  };

  // ---------- Íconos (trazo) ----------
  const I = {
    gear: '<circle cx="24" cy="24" r="6"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M10.6 37.4l4.2-4.2M33.2 14.8l4.2-4.2"/><circle cx="24" cy="24" r="12"/>',
    bag: '<path d="M9 16h30l-3 25H12Z"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/>',
    chart: '<path d="M8 40h32"/><path d="M13 40V26M21 40V14M29 40V22M37 40V30"/>',
    music: '<path d="M19 35V11l20-4v23"/><circle cx="14" cy="35" r="5.5" fill="currentColor"/><circle cx="34" cy="30" r="5.5" fill="currentColor"/>',
    trophy: '<path d="M16 8h16v10a8 8 0 0 1-16 0Z"/><path d="M16 11H9v3a6 6 0 0 0 7 6M32 11h7v3a6 6 0 0 1-7 6"/><path d="M24 26v8M17 40h14M19 34h10v6H19z"/>',
    swap: '<path d="M8 17h30l-7-7M40 31H10l7 7"/>',
    note: '<path d="M12 6h18l8 8v28H12Z"/><path d="M30 6v8h8M18 22h14M18 29h14M18 36h9"/>',
    smile: '<circle cx="24" cy="24" r="17"/><circle cx="18" cy="20" r="2" fill="currentColor"/><circle cx="30" cy="20" r="2" fill="currentColor"/><path d="M16 29c4 5 12 5 16 0"/>',
    bell: '<path d="M14 33V22a10 10 0 0 1 20 0v11l4 4H10Z"/><path d="M20 41a4 4 0 0 0 8 0"/>',
    globe: '<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-8 7-8 27 0 34M24 7c8 7 8 27 0 34"/>',
    person: '<circle cx="24" cy="16" r="7"/><path d="M10 41c0-9 6-14 14-14s14 5 14 14"/>',
    headset: '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/>',
    play: '<path d="M15 9l25 15-25 15Z" fill="currentColor"/>',
    pause: '<path d="M14 10h7v28h-7zM27 10h7v28h-7z" fill="currentColor"/>',
    prev: '<path d="M14 10v28M38 10 18 24l20 14Z" fill="currentColor"/>',
    next: '<path d="M34 10v28M10 10l20 14-20 14Z" fill="currentColor"/>',
    zoomOut: '<rect x="7" y="7" width="14" height="14" rx="2"/><rect x="27" y="7" width="14" height="14" rx="2"/><rect x="7" y="27" width="14" height="14" rx="2"/><rect x="27" y="27" width="14" height="14" rx="2"/>',
    zoomIn: '<rect x="10" y="10" width="28" height="28" rx="3"/>',
    brush: '<path d="M30 8l10 10-16 16-10-10Z"/><path d="M14 24c-6 0-8 6-8 14 8 0 14-2 14-8"/>',
    power: '<path d="M16 12a15 15 0 1 0 16 0"/><path d="M24 6v17"/>',
    micOff: '<rect x="18" y="6" width="12" height="22" rx="6"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M8 8l32 32"/>',
    check: '<path d="M10 25l9 9 19-20"/>',
    image: '<rect x="6" y="9" width="36" height="30" rx="3"/><circle cx="17" cy="19" r="4"/><path d="M6 34l11-10 9 8 6-5 10 9"/>',
    info: '<circle cx="24" cy="24" r="17"/><path d="M24 22v11"/><circle cx="24" cy="15.5" r="1.8" fill="currentColor"/>',
    house: '<path d="M7 25 24 10l17 15"/><path d="M12 21v18h24V21"/>',
  };
  const ic = (n) => `<svg class="d-ic" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${I[n] || ''}</svg>`;

  // Temas (fondo de las pantallas) y colores de la carcasa
  const THEMES = [
    { id: 'white', label: 'Básico blanco' },
    { id: 'black', label: 'Básico negro' },
    { id: 'blue', label: 'Azul' },
    { id: 'pink', label: 'Rosa' },
    { id: 'green', label: 'Verde' },
    { id: 'yellow', label: 'Amarillo' },
  ];
  const SHELLS = [
    { id: 'black', label: 'Negro cosmos' },
    { id: 'aqua', label: 'Azul aqua' },
    { id: 'red', label: 'Rojo flama' },
    { id: 'white', label: 'Blanco hielo' },
    { id: 'pink', label: 'Rosa coral' },
  ];
  // Íconos de la cuadrícula: tamaño de cada casilla (px de la pantalla real) según cuántas filas
  const SLOT = { 1: 84, 2: 74, 3: 56, 4: 42, 5: 34, 6: 28 };
  const GRID_TOP = 4; // dentro de la zona de la cuadrícula (debajo de los accesos directos)
  const GRID_H = 196;

  const MARKUP = `
<div class="d-desk"></div>
<div class="d-shell">
  <div class="d-lid">
    <div class="d-spk l"></div><div class="d-spk r"></div>
    <div class="d-cam"></div>
    <div class="d-led3d" title="3D"></div>
    <div class="d-screen d-topwrap"><div class="d-top">
      <div class="t-bg"></div>
      <div class="t-home">
        <div class="t-banner"><div class="t-ban-bg"></div><div class="t-ban-fg"></div></div>
        <div class="t-label"><b></b><small></small></div>
      </div>
      <div class="t-app" hidden></div>
      <div class="t-status"><span class="t-wifi">${'<i></i>'.repeat(3)}</span><span class="t-sp"></span><span class="t-date"></span><span class="t-time"></span><span class="t-batt"><i></i></span></div>
      <div class="t-flash"></div>
    </div></div>
    <div class="d-slider" title="Deslizador 3D"><div class="d-slider-track"></div><div class="d-slider-knob"></div><span>3D</span></div>
  </div>
  <div class="d-hinge"></div>
  <div class="d-base">
    <div class="d-cpad"><i></i></div>
    <div class="d-dpad"><button data-k="ArrowUp" class="u"></button><button data-k="ArrowLeft" class="l"></button><button data-k="ArrowRight" class="r"></button><button data-k="ArrowDown" class="d"></button><i></i></div>
    <div class="d-abxy"><button class="x" data-k="x">X</button><button class="y" data-k="y">Y</button><button class="a" data-k="Enter">A</button><button class="b" data-k="Escape">B</button></div>
    <div class="d-screen d-botwrap"><div class="d-bot">
      <div class="b-bg"></div>
      <div class="b-home">
        <!-- Arriba (como la 3DS): configuración del menú HOME, accesos directos y tamaño de los íconos -->
        <div class="b-top">
          <button class="b-theme" title="Configuración del menú HOME (tema)">${ic('house')}<span class="b-brush">${ic('brush')}</span></button>
          <div class="b-short"></div>
          <div class="b-zooms">
            <button class="b-zoom" data-z="1" title="Íconos más pequeños">${ic('zoomOut')}</button>
            <button class="b-zoom" data-z="-1" title="Íconos más grandes">${ic('zoomIn')}</button>
          </div>
        </div>
        <div class="b-movehint" hidden></div>
        <div class="b-gridview"><div class="b-grid"></div></div>
        <!-- Abajo solo la barra para moverse por las páginas (se puede arrastrar) -->
        <div class="b-bar"><div class="b-scroll"><i></i></div></div>
      </div>
      <div class="b-app" hidden></div>
      <div class="b-dlg" hidden><div class="b-dlg-box"><div class="b-dlg-t"></div><div class="b-dlg-btns"></div></div></div>
      <div class="t-flash"></div>
    </div></div>
    <div class="d-sss"><button class="sel" data-k="Select">SELECT</button><button class="home" data-k="Home" title="HOME">${ic('house')}</button><button class="sta" data-k="o">START</button></div>
    <button class="d-power" data-k="Power" title="Encendido">${ic('power')}</button>
    <div class="d-leds"><i class="pw"></i><i class="ch"></i></div>
  </div>
</div>
<div class="d-side l"></div><div class="d-side r"></div>
<section class="d-playing" hidden></section>`;

  window.Themes = window.Themes || {};
  window.Themes['3ds'] = { mount, synth };

  // ---------- Sonidos hechos con código (si no pusiste los tuyos en consolas\\3ds\\) ----------
  let ac = null;
  function synth(kind, vol = 0.6) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return;
    }
    if (ac.state === 'suspended') ac.resume();
    const out = ac.createGain();
    out.gain.value = vol;
    out.connect(ac.destination);
    const tone = (f, f2, t, d, g, type = 'sine') => {
      const o = ac.createOscillator();
      const v = ac.createGain();
      const t0 = ac.currentTime + t;
      o.type = type;
      o.frequency.setValueAtTime(f, t0);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
      v.gain.setValueAtTime(0.0001, t0);
      v.gain.exponentialRampToValueAtTime(g, t0 + 0.006);
      v.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(v).connect(out);
      o.start(t0);
      o.stop(t0 + d + 0.05);
    };
    if (kind === 'move' || kind === 'page') tone(1500, 1900, 0, 0.045, 0.08);
    else if (kind === 'select') (tone(988, 0, 0, 0.09, 0.09), tone(1480, 0, 0.06, 0.14, 0.08));
    else if (kind === 'back') tone(1100, 700, 0, 0.1, 0.08);
    else if (kind === 'start') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0, i * 0.08, 0.35, 0.07, 'triangle'));
    else if (kind === 'gameboot') [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0, i * 0.06, 0.5, 0.07, 'triangle'));
    else if (kind === 'error') (tone(330, 0, 0, 0.15, 0.08, 'square'), tone(262, 0, 0.13, 0.2, 0.08, 'square'));
    else if (kind === 'border') tone(220, 0, 0, 0.06, 0.08);
  }

  // =====================================================================
  // El tema va separado por partes (una función cada una, más abajo). Todas reciben `ds` (la consola), que tiene lo
  // que es de todas (en qué pantalla se está, los juegos, el perfil, el resumen de logros, la música, Discord, las
  // opciones, la app y la ventana abiertas) y las otras partes (ds.aspecto, ds.inicio, ds.apps, ds.ventana,
  // ds.jugando). Lo que es de una sola parte queda dentro de su función.
  function mount(root, ctx) {
    root.innerHTML = MARKUP;
    const api = ctx.api;
    const $ = (sel, el = root) => el.querySelector(sel);
    const $$ = (sel, el = root) => [...el.querySelectorAll(sel)];
    const call = (fn, ...a) => (typeof api[fn] === 'function' ? api[fn](...a) : Promise.resolve(null));
    const ds = {
      root,
      ctx,
      api,
      $,
      $$,
      call,
      feed: U.friendsFeed(api), // amigos de Steam (Lista de amigos)
      // Fondo personalizado (como los temas hechos a mano): una imagen tuya o el arte de un juego en las dos pantallas
      wall: U.wallpaper(api, '3ds'),
      view: 'home', // home | settings | activity | music | trophies | friends | party | notes | launching | playing
      games: [],
      profile: { name: 'Jugador', avatar: null },
      summary: { perGame: {}, hasKey: false },
      spotify: null,
      discord: { status: 'off', channel: null, members: [] },
      menuModel: [],
      app: null, // la app abierta: { icon, title(), list() → [{ label, value, desc, run, icon, img, dim }], sel, top(fila), back() }
      dlg: null, // la ventana abierta: { btns, sel }
    };
    const offs = [];
    ds.aspecto = aspecto(ds);
    ds.inicio = pantallaInicio(ds);
    ds.apps = marcoDeApps(ds);
    ds.ventana = ventana(ds);
    ds.jugando = pantallaJugando(ds);

    // =====================================================================
    // Teclado y botones de la carcasa
    // =====================================================================
    // Buscar un juego o uno al azar (la ventanita común): O sobre un juego → Buscar, o tecla B. Al elegir: sus opciones
    ds.buscar = () => U.gameFinder(api, { games: () => ds.games, toast: ctx.toast, open: (g) => ds.inicio.gameDlg(g) });
    function onKey(e) {
      const k = e.key;
      if (k === 'Enter' || k === ' ' || k.startsWith('Arrow')) e.preventDefault();
      handleKey(k);
    }
    function handleKey(k) {
      if (ds.view === 'launching') return;
      if (ds.view === 'playing') return ds.jugando.key(k);
      if (k === 'Home') {
        if (ds.dlg) ds.ventana.close();
        if (ds.view !== 'home') {
          ds.app = null;
          ds.apps.close();
        }
        return;
      }
      if (k === 'Power') return ds.ventana.power();
      if (ds.dlg) return ds.ventana.key(k);
      if (ds.view !== 'home') return ds.app && ds.apps.key(k);
      ds.inicio.key(k);
    }
    window.addEventListener('keydown', onKey);
    // Los botones dibujados de la consola hacen lo mismo que las teclas
    $$('.d-base [data-k]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const k = b.dataset.k;
        if (k.startsWith('Arrow') || k === 'Home') ctx.sound(k === 'Home' ? 'back' : 'move');
        if (k === 'Enter') ctx.sound('select');
        if (k === 'Escape') ctx.sound('back');
        if (k === 'y') return ds.view === 'home' && ds.inicio.zoom(-1);
        if (k === 'Select') return ds.view === 'home' && ds.inicio.zoom(1);
        handleKey(k);
      })
    );

    // =====================================================================
    // Datos
    // =====================================================================
    ds.setDiscord = (data) => {
      ds.discord = data || ds.discord;
      ds.inicio.paintFriendsBadge();
      if (ds.view === 'party' || ds.view === 'notes') ds.apps.paint();
    };
    function setSpotify(data) {
      ds.spotify = data || ds.spotify;
      if (ds.view === 'music') ds.apps.paint();
      else if (ds.view === 'home') ds.inicio.musicChanged();
    }
    function setGames(list) {
      ds.games = list || [];
      ds.inicio.cancelMove();
      if (ds.wall.value.startsWith('game:')) ds.aspecto.applyWall(); // el arte del juego elegido como fondo
      if (ds.view === 'home') {
        ds.inicio.build();
        ds.inicio.render();
      } else if (ds.view === 'activity' || ds.view === 'trophies' || ds.view === 'notes') ds.apps.paint();
    }
    offs.push(api.onGamesUpdated(setGames));
    offs.push(api.onGameEnded(({ reason }) => ds.jugando.end(reason)));
    if (api.onSpotify) offs.push(api.onSpotify(setSpotify));
    if (api.onDiscord) offs.push(api.onDiscord(ds.setDiscord));
    // Juegos al 100 %: si cambian, se vuelven a dibujar los íconos con su estrella
    let doneKey = '';
    function onSummary(sum) {
      ds.summary = sum || ds.summary;
      const k = U.completeKey(ds.summary);
      const changed = k !== doneKey;
      doneKey = k;
      ds.inicio.summaryChanged(changed);
    }
    if (api.onSteamSummary) offs.push(api.onSteamSummary(onSummary));
    if (api.onSteamChanged)
      offs.push(
        api.onSteamChanged(async () => {
          ds.profile = (await call('getSteamProfile')) || ds.profile;
          ds.summary = (await call('getAchievementSummary')) || ds.summary;
        })
      );
    call('spotifyWatch', true).then((data) => data && setSpotify(data));
    call('discordWatch', true).then((data) => data && ds.setDiscord(data));
    call('getMenu').then((m) => (ds.menuModel = m || []));
    call('getSteamProfile').then((p) => p && (ds.profile = p));
    call('getAchievementSummary').then((sum) => sum && onSummary(sum));
    ds.inicio.build();
    ds.inicio.render();
    api.getState().then((st) => {
      ds.games = st.games || [];
      ds.inicio.firstEntry();
    });
    // Encendido: las pantallas se prenden desde blanco
    root.classList.add('boot');
    setTimeout(() => root.classList.remove('boot'), 900);

    // Un logro recién ganado con la lista de logros de ese juego abierta: se vuelve a pedir (U.onNewAchievement)
    const offLogro = U.onNewAchievement(api, () => (ds.view === 'trophies' && ds.app && ds.app.vivo ? ds.app.vivo() : null), () => ds.app && ds.app.recargar && ds.app.recargar());
    return {
      unmount() {
        offLogro();
        ds.feed.dispose();
        ds.aspecto.dispose();
        ds.jugando.dispose();
        window.removeEventListener('keydown', onKey);
        offs.forEach((off) => off && off());
        call('spotifyWatch', false);
        call('discordWatch', false);
        document.body.classList.remove('playing');
        root.removeAttribute('data-t');
        root.removeAttribute('data-s');
        root.removeAttribute('data-rows');
        root.style.removeProperty('--wall');
        root.style.removeProperty('--px');
        root.style.removeProperty('--py');
        root.className = root.className.replace(/\b(in-app|is-playing|launching|boot|d3|can-opt)\b/g, '').trim();
        root.innerHTML = '';
      },
    };
  }

  // Logros de un juego según el resumen ({ done, total }), o nada
  function trophiesOf(ds, g) {
    return (g && g.appId && ds.summary.perGame && ds.summary.perGame[g.appId]) || null;
  }

  // Imagen cuadrada del juego: tu cuadrado.png → fondo con logo → carátula → portada
  function squareHtml(g) {
    if (g.square) return `<span class="sq" style="background-image:url('${esc(g.square)}')"></span>`;
    if (g.hero && g.heroIsReal && g.logo) return `<span class="sq" style="background-image:url('${esc(g.hero)}')"><img src="${esc(g.logo)}" alt="" draggable="false" /></span>`;
    if (g.cover) return `<span class="sq top" style="background-image:url('${esc(g.cover)}')"></span>`;
    const u = g.hero || (g.tileIsVideo ? null : g.tile);
    if (u) return `<span class="sq" style="background-image:url('${esc(u)}')">${g.logo ? `<img src="${esc(g.logo)}" alt="" draggable="false" />` : ''}</span>`;
    return `<span class="sq none">${esc(g.name)}</span>`;
  }

  // ---------- Aspecto: tema, carcasa, fondo, 3D (se recuerdan) y el reloj ----------
  function aspecto(ds) {
    const { $, root } = ds;
    let theme = store.get('theme', 'white');
    let shell = store.get('shell', 'black');
    let depth = Math.max(0, Math.min(1, Number(store.get('depth', 0.6))));
    function applyWall() {
      const url = ds.wall.url(ds.games);
      root.style.setProperty('--wall', url ? `url("${url}")` : 'none');
      root.classList.toggle('has-wall', !!url);
    }
    ds.wall.load().then(applyWall);
    function applyLook() {
      root.dataset.t = theme;
      root.dataset.s = shell;
      root.classList.toggle('d3', depth > 0.02);
      const k = $('.d-slider-knob');
      k.style.top = `${(1 - depth) * 200}px`;
    }
    applyLook();

    // ---------- Reloj ----------
    const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
    function tick() {
      const d = new Date();
      $('.t-date').textContent = `${d.getDate()}/${d.getMonth() + 1} (${DAYS[d.getDay()]})`;
      $('.t-time').textContent = `${d.getHours()}:${pad2(d.getMinutes())}`;
    }
    tick();
    const clockTimer = setInterval(tick, 10000);

    // Profundidad: las capas del banner se mueven un poco con el mouse (más con el deslizador arriba)
    let mx = 0;
    let my = 0;
    function onMouse(e) {
      const r = $('.d-top').getBoundingClientRect();
      mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      paintDepth();
    }
    function paintDepth() {
      const d = depth;
      root.style.setProperty('--px', (mx * d).toFixed(3));
      root.style.setProperty('--py', (my * d).toFixed(3));
    }
    window.addEventListener('mousemove', onMouse);
    // Deslizador 3D (a la derecha de la pantalla de arriba)
    const slider = $('.d-slider');
    function slide(e) {
      const r = $('.d-slider-track').getBoundingClientRect();
      depth = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
      store.set('depth', depth.toFixed(2));
      applyLook();
      paintDepth();
    }
    slider.addEventListener('pointerdown', (e) => {
      slider.setPointerCapture(e.pointerId);
      slide(e);
      const mv = (ev) => slide(ev);
      const up = () => (slider.removeEventListener('pointermove', mv), slider.removeEventListener('pointerup', up));
      slider.addEventListener('pointermove', mv);
      slider.addEventListener('pointerup', up);
    });
    return {
      applyWall,
      theme: () => theme,
      shell: () => shell,
      setTheme(id) {
        theme = id;
        store.set('theme', theme);
        applyLook();
      },
      setShell(id) {
        shell = id;
        store.set('shell', shell);
        applyLook();
      },
      dispose() {
        clearInterval(clockTimer);
        window.removeEventListener('mousemove', onMouse);
      },
    };
  }

  // ---------- Menú HOME: los íconos (apps del sistema y tus juegos), los accesos directos, el banner de arriba,
  // las opciones de un juego y ordenar o mover íconos ----------
  function pantallaInicio(ds) {
    const { $, $$, ctx, root, call } = ds;
    let rows = Math.max(1, Math.min(6, Number(store.get('rows', 2)) || 2));
    function apps() {
      return [
        { app: 'settings', icon: 'gear', color: '#8c8c8c', title: 'Configuración de la consola', sub: 'Tema, carcasa, pantalla, sonido y cuentas' },
        { app: 'eshop', icon: 'bag', color: '#f07b1d', title: 'Nintendo eShop', sub: 'Se abre la tienda de Steam' },
        { app: 'activity', icon: 'chart', color: '#3fa63f', title: 'Registro de actividad', sub: 'Cuánto has jugado a cada juego' },
        { app: 'music', icon: 'music', color: '#e8443a', title: 'Nintendo 3DS Sonido', sub: ds.spotify && ds.spotify.running ? `${ds.spotify.appName || 'Spotify'}: ${ds.spotify.title || 'abierto'}` : `Tu música de ${(ds.spotify && ds.spotify.appName) || 'Spotify'}` },
        { app: 'trophies', icon: 'trophy', color: '#e2a300', title: 'Logros', sub: ds.summary.hasKey ? `${ds.summary.done || 0} de ${ds.summary.total || 0} logros` : 'Conecta tu Steam para verlos' },
        { app: 'consoles', icon: 'swap', color: '#29a8e0', title: 'Cambiar de consola', sub: 'Volver al selector de consolas' },
      ];
    }
    function recentGames() {
      return [...ds.games].sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0) || a.name.localeCompare(b.name, 'es'));
    }
    // Orden de tus juegos en la cuadrícula (las apps del sistema van siempre primero)
    const order = U.gameOrder('3ds', { manual: true, def: 'recent' });
    let mv = null; // { list } al mover un ícono (el que se mueve es el elegido)
    function homeGames() {
      return mv ? mv.list : order.apply(ds.games, ds.summary);
    }
    let items = [];
    let sel = 0;
    let firstCol = 0;

    function itemIconHtml(it) {
      if (it.game) return squareHtml(it.game);
      return `<span class="sq app" style="--c:${it.color}">${ic(it.icon)}</span>`;
    }

    function buildItems() {
      const keep = items[sel];
      items = [...apps(), ...homeGames().map((g) => ({ game: g, title: g.name }))];
      if (keep) {
        const j = items.findIndex((x) => (keep.game ? x.game && x.game.id === keep.game.id : x.app === keep.app));
        if (j >= 0) sel = j;
      }
      sel = Math.max(0, Math.min(items.length - 1, sel));
    }

    function renderGrid() {
      const grid = $('.b-grid');
      const S = SLOT[rows];
      const cols = Math.max(Math.ceil(items.length / rows) + 1, Math.ceil(320 / S));
      grid.innerHTML = '';
      grid.style.setProperty('--s', `${S}px`);
      root.dataset.rows = rows;
      root.querySelectorAll('.b-zoom').forEach((b) => (b.disabled = rows + Number(b.dataset.z) < 1 || rows + Number(b.dataset.z) > 6));
      const y0 = GRID_TOP + (GRID_H - rows * S) / 2;
      for (let i = 0; i < cols * rows; i++) {
        const col = Math.floor(i / rows);
        const row = i % rows;
        const el = document.createElement('div');
        el.className = 'b-slot';
        el.style.left = `${8 + col * S}px`;
        el.style.top = `${y0 + row * S}px`;
        const it = items[i];
        if (it) {
          el.classList.add('full');
          el.dataset.i = i;
          if (it.game) el.dataset.gameId = it.game.id; // clic derecho → cambiar imágenes
          el.innerHTML = `<div class="b-icon">${itemIconHtml(it)}${it.game && U.isComplete(trophiesOf(ds, it.game)) ? U.completeBadge('star', 'on-icon') : ''}</div>`; // 100 %: estrella
          el.addEventListener('click', () => {
            if (ds.view !== 'home' || ds.dlg) return;
            if (mv) return sel === i ? endMove(true) : moveTo(i);
            if (sel === i) return openItem();
            ctx.sound('move');
            setSel(i);
          });
        }
        grid.appendChild(el);
      }
      $('.b-scroll').style.setProperty('--n', cols);
      setSel(sel, false);
    }
    function visibleCols() {
      return Math.floor((320 - 16) / SLOT[rows]);
    }
    function setSel(i, animate = true) {
      sel = Math.max(0, Math.min(items.length - 1, i));
      const col = Math.floor(sel / rows);
      const vis = visibleCols();
      if (col < firstCol) firstCol = col;
      else if (col > firstCol + vis - 1) firstCol = col - vis + 1;
      applyScroll(animate);
      $$('.b-slot', $('.b-grid')).forEach((s) => s.classList.toggle('sel', Number(s.dataset.i) === sel && s.classList.contains('full')));
      paintBanner();
      paintHint();
    }
    // Mueve la cuadrícula a firstCol y pone la barra de abajo en su lugar
    function scrollInfo() {
      const vis = visibleCols();
      const totalCols = Math.ceil(items.length / rows) + 1;
      return { vis, totalCols, max: Math.max(0, totalCols - vis), frac: Math.min(1, vis / totalCols) };
    }
    function applyScroll(animate = true) {
      const { max, frac } = scrollInfo();
      firstCol = Math.max(0, Math.min(firstCol, max));
      const grid = $('.b-grid');
      grid.classList.toggle('still', !animate);
      grid.style.transform = `translateX(${-firstCol * SLOT[rows]}px)`;
      const thumb = $('.b-scroll i');
      thumb.style.width = `${frac * 100}%`;
      thumb.style.left = `${max ? (firstCol / max) * (1 - frac) * 100 : 0}%`;
    }
    function moveSel(k) {
      const r = sel % rows;
      let n = sel;
      if (k === 'ArrowUp') n = r > 0 ? sel - 1 : sel;
      else if (k === 'ArrowDown') n = r < rows - 1 && sel + 1 < items.length ? sel + 1 : sel;
      else if (k === 'ArrowLeft') n = sel - rows;
      else if (k === 'ArrowRight') n = Math.min(items.length - 1, sel + rows);
      if (n < 0 || n === sel) return ctx.sound('border');
      setSel(n);
    }
    function zoom(d) {
      const next = Math.max(1, Math.min(6, rows + d));
      if (next === rows) return ctx.sound('border');
      rows = next;
      store.set('rows', rows);
      firstCol = 0;
      renderGrid();
      ctx.sound('page');
    }
    // Botones de tamaño (arriba a la derecha): achicar (más filas) y agrandar (menos filas)
    root.querySelectorAll('.b-zoom').forEach((b) => b.addEventListener('click', () => ds.view === 'home' && zoom(Number(b.dataset.z))));
    $('.b-theme').addEventListener('click', () => ds.view === 'home' && ds.apps.open('settings', 'theme'));
    // Barra de abajo: tocarla o arrastrarla mueve las páginas
    const bar = $('.b-scroll');
    let dragging = false;
    function scrollToPointer(e) {
      const r = bar.getBoundingClientRect();
      const { max, frac } = scrollInfo();
      if (!max) return;
      const left = (e.clientX - r.left) / r.width - frac / 2; // el centro de la barrita sigue al mouse
      const col = Math.round((Math.max(0, Math.min(1 - frac, left)) / (1 - frac)) * max);
      if (col !== firstCol) {
        firstCol = col;
        applyScroll(!dragging);
      }
    }
    bar.addEventListener('pointerdown', (e) => {
      if (ds.view !== 'home' || e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      bar.classList.add('drag');
      bar.setPointerCapture(e.pointerId);
      scrollToPointer(e);
    });
    bar.addEventListener('pointermove', (e) => dragging && scrollToPointer(e));
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      bar.classList.remove('drag');
      // si lo elegido quedó fuera de la vista, se elige el primero de lo que se ve (para seguir con las flechas)
      const col = Math.floor(sel / rows);
      if (col < firstCol || col > firstCol + visibleCols() - 1) setSel(Math.min(items.length - 1, firstCol * rows));
    };
    bar.addEventListener('pointerup', endDrag);
    bar.addEventListener('pointercancel', endDrag);
    $('.b-gridview').addEventListener('wheel', (e) => {
      if (ds.view !== 'home' || ds.dlg || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 8) return;
      if (Date.now() < wheelLock) return;
      wheelLock = Date.now() + 120;
      moveSel((e.deltaY || e.deltaX) > 0 ? 'ArrowRight' : 'ArrowLeft');
      ctx.sound('move');
    });
    let wheelLock = 0;

    // ---------- Accesos directos (arriba de la pantalla táctil) ----------
    const SHORTS = [
      { id: 'notes', icon: 'note', label: 'Notas de juego' },
      { id: 'friends', icon: 'smile', label: 'Lista de amigos' },
      { id: 'party', icon: 'headset', label: 'Grupo (Discord)' },
      { id: 'notif', icon: 'bell', label: 'Notificaciones' },
      { id: 'browser', icon: 'globe', label: 'Navegador de Internet' },
      { id: 'profile', icon: 'person', label: 'Perfil' },
    ];
    $('.b-short').innerHTML = SHORTS.map((s) => `<button data-s="${s.id}" title="${s.label}">${ic(s.icon)}${s.id === 'party' ? '<em hidden></em>' : ''}</button>`).join('');
    $$('.b-short button').forEach((b) =>
      b.addEventListener('click', () => {
        if (ds.view === 'playing') return;
        ds.ventana.close();
        const id = b.dataset.s;
        if (id === 'notes') ds.apps.open('trophies');
        else if (id === 'friends') ds.apps.open('friends');
        else if (id === 'party') ds.apps.open('party');
        else if (id === 'notif') ds.apps.open('notes');
        else if (id === 'browser') (call('open', 'steam-activity'), ctx.toast('Se abrió en Steam'));
        else if (id === 'profile') (call('open', ds.summary.hasKey ? 'steam-profile' : 'setup-steam'), ds.summary.hasKey && ctx.toast('Se abrió en Steam'));
      })
    );
    function paintFriendsBadge() {
      const em = $('.b-short [data-s="party"] em');
      const n = ds.discord.status === 'ok' && ds.discord.channel ? ds.discord.members.length : 0;
      em.hidden = !n;
      em.textContent = n;
    }
    // =====================================================================
    // Pantalla de arriba: banner del icono elegido (con profundidad 3D)
    // =====================================================================
    function paintBanner() {
      const it = items[sel];
      const bg = $('.t-ban-bg');
      const fg = $('.t-ban-fg');
      const label = $('.t-label');
      if (!it) return;
      $('.t-home').dataset.gameCurrent = it.game ? it.game.id : '';
      if (it.game) {
        const g = it.game;
        const u = (g.heroIsReal && g.hero) || g.cover || g.hero || g.tile || '';
        bg.style.backgroundImage = u ? `url("${u}")` : '';
        bg.classList.toggle('cover', !g.heroIsReal && !!g.cover);
        fg.innerHTML = g.logo ? `<img src="${esc(g.logo)}" alt="" draggable="false" />` : `<div class="t-ban-name">${esc(g.name)}</div>`;
        label.querySelector('b').textContent = g.name;
        label.querySelector('small').textContent = [U.hours(g.playtimeMin), g.lastPlayed ? `Jugado ${U.ago(g.lastPlayed)}` : ''].filter(Boolean).join(' · ') || { steam: 'Steam', exe: 'Programa', shortcut: 'Acceso directo', url: 'Otro launcher', minecraft: 'Launcher de Minecraft', emulator: 'Emulador' }[g.type] || '';
      } else {
        bg.style.backgroundImage = '';
        bg.classList.remove('cover');
        fg.innerHTML = `<div class="t-ban-app" style="--c:${it.color}">${ic(it.icon)}</div>`;
        label.querySelector('b').textContent = it.title;
        label.querySelector('small').textContent = it.sub || '';
      }
      const ban = $('.t-banner');
      ban.classList.remove('pop');
      ban.offsetWidth;
      ban.classList.add('pop');
    }
    // =====================================================================
    // Abrir: apps y juegos
    // =====================================================================
    function openItem() {
      const it = items[sel];
      if (!it) return;
      if (it.game) return ds.jugando.start(it.game);
      if (it.app === 'eshop') return call('open', 'steam-store'), ctx.toast('Se abrió en Steam');
      if (it.app === 'consoles') return ctx.openSelector();
      ds.apps.open(it.app);
    }
    function gameDlg(g) {
      const tp = trophiesOf(ds, g);
      ds.ventana.open(
        `<b>${esc(g.name)}</b><small>${esc([U.hours(g.playtimeMin), g.lastPlayed ? `Jugado ${U.ago(g.lastPlayed)}` : '', tp && tp.total ? `${tp.done}/${tp.total} logros` : ''].filter(Boolean).join(' · ') || g.description || '')}</small>`,
        [
          { label: 'Abrir', run: () => ds.jugando.start(g) },
          ...(g.hasAch ? [{ label: 'Logros', run: async () => (await ds.apps.open('trophies'), ds.app.open(g)) }] : []),
          { label: 'Cambiar imágenes', run: () => window.NostalHubGameEditor && window.NostalHubGameEditor.open(g.id) },
          ...(g.type === 'steam' ? [{ label: 'Capturas', run: () => U.screenshotsSheet(g) }] : []),
          { label: 'Ordenar', run: () => sortDlg() },
          { label: 'Mover', run: () => startMove() },
          { label: 'Buscar un juego', run: () => ds.buscar() },
          { label: 'Cancelar' },
        ]
      );
    }
    // ---------- Ordenar y mover íconos ----------
    function sortDlg() {
      ds.ventana.open(
        '<b>Ordenar los íconos</b>',
        [
          ...order.sorts.map((s) => ({
            label: s.label,
            on: s.id === order.mode,
            run: () => {
              order.set(s.id);
              buildItems();
              renderGrid();
              ctx.toast(`Orden: ${order.label()}`);
            },
          })),
          { label: 'Cancelar' },
        ],
        'one'
      );
    }
    function startMove() {
      if (!items[sel] || !items[sel].game) return;
      const list = order.apply(ds.games, ds.summary);
      mv = { list };
      root.classList.add('b-moving');
      $('.b-movehint').innerHTML = `Moviendo <b>${esc(items[sel].game.name)}</b> · A: dejarlo · B: cancelar`;
      $('.b-movehint').hidden = false;
      renderGrid();
    }
    function moveTo(n) {
      const first = apps().length;
      n = Math.max(first, Math.min(items.length - 1, n));
      if (n === sel) return ctx.sound('border');
      mv.list.splice(n - first, 0, mv.list.splice(sel - first, 1)[0]);
      buildItems(); // la selección sigue al juego que se mueve
      renderGrid();
      ctx.sound('move');
    }
    function moveKey(k) {
      if (k === 'Enter' || k === ' ') return endMove(true);
      if (k === 'Escape' || k === 'Backspace') return endMove(false);
      const r = sel % rows;
      if (k === 'ArrowUp' && r > 0) moveTo(sel - 1);
      else if (k === 'ArrowDown' && r < rows - 1) moveTo(sel + 1);
      else if (k === 'ArrowLeft') moveTo(sel - rows);
      else if (k === 'ArrowRight') moveTo(sel + rows);
    }
    function endMove(save) {
      if (!mv) return;
      const { list } = mv;
      mv = null;
      root.classList.remove('b-moving');
      $('.b-movehint').hidden = true;
      if (save) {
        order.save(list);
        ctx.toast('Orden: A mano');
      }
      buildItems();
      renderGrid();
    }
    // ---------- Pistas (dentro de la pantalla táctil, abajo) ----------
    function paintHint() {
      // la 3DS no muestra pistas: se ven en la carcasa (los botones se iluminan)
      const it = items[sel];
      root.classList.toggle('can-opt', ds.view === 'home' && !ds.dlg && !!(it && it.game));
    }
    function key(k) {
      if (mv) return moveKey(k);
      if (k.startsWith('Arrow')) moveSel(k);
      else if (k === 'Enter' || k === ' ') openItem();
      else if (k === 'o' || k === 'O' || k === 'x' || k === 'X') {
        const it = items[sel];
        if (it && it.game) gameDlg(it.game);
      } else if (k === 'b' || k === 'B') ds.buscar();
      else if (k === '+' || k === 'y' || k === 'Y') zoom(-1);
      else if (k === '-') zoom(1);
      else if (k === 'Escape' || k === 'Backspace') ctx.openSelector();
    }
    return {
      key,
      gameDlg,
      zoom,
      recentGames,
      paintBanner,
      paintFriendsBadge,
      paintHint,
      build: buildItems,
      render: renderGrid,
      cancelMove() {
        if (mv) endMove(false);
      },
      // Cambió la canción: el ícono de la música la muestra en el banner
      musicChanged() {
        if (items[sel] && items[sel].app === 'music') (buildItems(), paintBanner());
      },
      summaryChanged(changed) {
        if (ds.view !== 'home' || mv) return;
        if (changed || order.mode === 'ach') (buildItems(), renderGrid());
        paintBanner();
      },
      // Al entrar queda marcado el último juego que jugaste
      firstEntry() {
        buildItems();
        if (sel === 0 && ds.games.length) sel = apps().length;
        renderGrid();
      },
    };
  }

  // ---------- Apps: arriba un panel, abajo una lista táctil (cada app está más abajo) ----------
  function marcoDeApps(ds) {
    const { $, $$, ctx, root, call } = ds;
    async function openApp(name, sub) {
      ds.ventana.close();
      ds.view = name;
      root.classList.add('in-app');
      $('.t-home').hidden = true;
      $('.b-home').hidden = true;
      $('.t-app').hidden = false;
      $('.b-app').hidden = false;
      for (const s of ['.t-app', '.b-app']) {
        const el = $(s);
        el.classList.remove('in');
        el.offsetWidth;
        el.classList.add('in');
      }
      if (name === 'settings') {
        ds.menuModel = (await call('getMenu')) || ds.menuModel;
        ds.app = appAjustes(ds, sub);
      } else if (name === 'activity') ds.app = appActividad(ds);
      else if (name === 'music') ds.app = appMusica(ds);
      else if (name === 'trophies') ds.app = appLogros(ds);
      else if (name === 'friends') ds.app = appAmigos(ds);
      else if (name === 'party') ds.app = appGrupo(ds);
      else if (name === 'notes') ds.app = appNotas(ds);
      ds.feed.watch(name === 'friends');
      paintApp();
      ds.inicio.paintHint();
    }
    function closeApp() {
      if (ds.app && ds.app.back && ds.app.back()) return paintApp();
      ds.app = null;
      ds.view = 'home';
      ds.feed.watch(false);
      root.classList.remove('in-app');
      $('.t-app').hidden = true;
      $('.b-app').hidden = true;
      $('.t-home').hidden = false;
      $('.b-home').hidden = false;
      ds.inicio.build();
      ds.inicio.render();
    }
    function paintApp() {
      if (!ds.app) return;
      const list = ds.app.list();
      ds.app.sel = Math.max(0, Math.min(list.length - 1, ds.app.sel || 0));
      $('.t-app').innerHTML = `<div class="ta-head">${ic(ds.app.icon)}<span>${esc(ds.app.title())}</span></div><div class="ta-body">${ds.app.top(list[ds.app.sel])}</div>`;
      const b = $('.b-app');
      b.innerHTML = `<div class="ba-list${ds.app.big ? ' big' : ''}">${
        list.length
          ? list
              .map(
                (r, i) =>
                  `${r.head ? `<div class="ba-set">${esc(r.head)}</div>` : ''}<button class="ba-row${r.dim ? ' dim' : ''}${r.on ? ' on' : ''}" data-i="${i}">${r.svg ? `<span class="ba-ic np">${r.svg}</span>` : r.img !== undefined ? `<span class="ba-img${r.dot ? ` fr ${r.dot}` : ''}"${r.img ? ` style="background-image:url('${esc(r.img)}')"` : ''}>${r.dot ? '<i></i>' : ''}${r.ini && !r.img ? `<b>${esc(r.ini)}</b>` : ''}</span>` : r.icon ? `<span class="ba-ic">${ic(r.icon)}</span>` : ''}<span class="ba-l">${esc(r.label)}</span>${r.value != null ? `<span class="ba-v${r.badge ? ' nh-done-text' : ''}">${r.badge || ''}${esc(r.value)}</span>` : ''}</button>`
              )
              .join('')
          : `<div class="ba-empty">${ds.app.empty || 'No hay nada aquí.'}</div>`
      }</div>${ds.app.extra ? ds.app.extra() : ''}<div class="ba-foot"><button class="ba-back">${ic('prev')}<span>${ds.app.back && ds.app.depth ? 'Atrás' : 'Menú HOME'}</span></button></div>`;
      $$('.ba-row', b).forEach((r) => {
        const i = Number(r.dataset.i);
        r.addEventListener('click', () => {
          if (i === ds.app.sel) pickRow();
          else (ds.app.sel = i), ctx.sound('move'), paintAppSel();
        });
      });
      $$('[data-x]', b).forEach((x) => x.addEventListener('click', () => ds.app.action && ds.app.action(x.dataset.x)));
      $('.ba-back', b).addEventListener('click', () => (ctx.sound('back'), closeApp()));
      paintAppSel();
    }
    function paintAppSel() {
      const list = ds.app.list();
      $$('.b-app .ba-row').forEach((r) => r.classList.toggle('sel', Number(r.dataset.i) === ds.app.sel));
      const row = $(`.b-app .ba-row[data-i="${ds.app.sel}"]`);
      if (row) row.scrollIntoView({ block: 'nearest' });
      const body = $('.t-app .ta-body');
      if (body) body.innerHTML = ds.app.top(list[ds.app.sel]);
    }
    function pickRow() {
      const r = ds.app.list()[ds.app.sel];
      if (r && r.run) r.run();
    }
    function appKey(k) {
      const n = ds.app.list().length;
      if (k === 'ArrowDown') (ds.app.sel = Math.min(n - 1, ds.app.sel + 1)), paintAppSel();
      else if (k === 'ArrowUp') (ds.app.sel = Math.max(0, ds.app.sel - 1)), paintAppSel();
      else if (k === 'ArrowRight' && ds.app.action) ds.app.action('next');
      else if (k === 'ArrowLeft' && ds.app.action) ds.app.action('prev');
      else if (k === 'Enter' || k === ' ') pickRow();
      else if (k === 'Escape' || k === 'Backspace') closeApp();
    }
    ds.feed.onChange(() => ds.view === 'friends' && ds.app && paintApp());
    return { open: openApp, close: closeApp, paint: paintApp, key: appKey };
  }

  // --- Configuración de la consola ---
  function appAjustes(ds, sub) {
    const { ctx, call } = ds;
    async function runOption(it, value) {
      const next = await call('runMenu', it.id, value);
      if (next) ds.menuModel = next;
    }
    const st = { cat: null, choice: null };
    const cats = () => [
      { id: 'theme', title: 'Tema', icon: 'brush', desc: 'El fondo de las dos pantallas. Solo cambia esta consola.' },
      { id: 'wall', title: 'Fondo personalizado', icon: 'image', desc: 'Una imagen tuya o el arte de un juego en las dos pantallas.' },
      { id: 'shell', title: 'Color de la consola', icon: 'image', desc: 'El color de la carcasa de la 3DS.' },
      ...ds.menuModel.map((c) => ({ id: c.id, title: c.title, icon: { general: 'gear', games: 'note', emulators: 'swap', screen: 'image', sound: 'music', accounts: 'person', files: 'note' }[c.id] || 'gear', desc: c.items.map((x) => x.label).slice(0, 3).join(', ') })),
    ];
    const self = {
      icon: 'gear',
      sel: 0,
      depth: 0,
      title: () => (st.choice ? st.choice.it.label : st.cat ? st.cat.title : 'Configuración de la consola'),
      list() {
        if (st.choice) return st.choice.it.options.map((o) => ({ label: o.label, on: String(o.value) === String(st.choice.it.value), value: String(o.value) === String(st.choice.it.value) ? '●' : '', run: () => runOption(st.choice.it, o.value).then(() => ((st.choice = null), (self.depth = 1), ds.apps.paint())) }));
        if (st.cat && st.cat.id === 'theme') return THEMES.map((t) => ({ label: t.label, on: t.id === ds.aspecto.theme(), value: t.id === ds.aspecto.theme() ? '●' : '', run: () => (ds.aspecto.setTheme(t.id), ds.apps.paint()) }));
        if (st.cat && st.cat.id === 'wall')
          return [
            ...ds.wall.choices(ds.games).map((c) => ({
              label: c.value === 'original' ? 'Ninguno (el del tema)' : c.group === 'games' ? `Juego: ${c.label}` : c.label,
              on: c.value === ds.wall.value,
              value: c.value === ds.wall.value ? '●' : '',
              run: () => (ds.wall.set(c.value), ds.aspecto.applyWall(), ds.apps.paint()),
            })),
            { label: 'Abrir carpeta de fondos', desc: 'Pon aquí tus imágenes (JPG o PNG) y vuelve a entrar.', run: () => (ds.wall.openFolder(), ctx.toast('Se abrió la carpeta de fondos')) },
          ];
        if (st.cat && st.cat.id === 'shell') return SHELLS.map((t) => ({ label: t.label, on: t.id === ds.aspecto.shell(), value: t.id === ds.aspecto.shell() ? '●' : '', run: () => (ds.aspecto.setShell(t.id), ds.apps.paint()) }));
        if (st.cat) {
          const c = ds.menuModel.find((x) => x.id === st.cat.id);
          return (c ? c.items : []).map((it) => ({ label: it.label, desc: it.desc, value: it.type === 'toggle' || it.type === 'choice' ? U.optionValueText(it) : null, run: () => pickSetting(it) }));
        }
        return cats().map((c) => ({
          label: c.title,
          icon: c.icon,
          desc: c.desc,
          run: () => {
            st.cat = c;
            self.depth = 1;
            self.sel = 0;
            ds.apps.paint();
            if (c.id === 'wall') ds.wall.load().then(() => ds.view === 'settings' && st.cat === c && ds.apps.paint()); // por si agregaste imágenes
          },
        }));
      },
      top: (r) => `<div class="ta-desc">${r ? `<b>${esc(r.label)}</b>${esc(r.desc || (st.cat && st.cat.id === 'theme' ? 'Toca para ponerlo.' : ''))}` : ''}</div>`,
      back() {
        if (st.choice) return (st.choice = null), true;
        if (st.cat) return (self.sel = cats().findIndex((c) => c.id === st.cat.id)), (st.cat = null), (self.depth = 0), true;
        return false;
      },
    };
    async function pickSetting(it) {
      if (it.id === 'consoles') return ctx.openSelector();
      if (it.confirm) return ds.ventana.power();
      if (it.type === 'choice') return (st.choice = { it }), (self.depth = 2), (self.sel = Math.max(0, it.options.findIndex((o) => String(o.value) === String(it.value)))), ds.apps.paint();
      if (/^open-|^devtools$/.test(it.id)) ctx.toast('Se abrió en Windows');
      await runOption(it, it.type === 'toggle' ? !it.value : undefined);
      if (ds.view === 'settings') ds.apps.paint();
    }
    if (sub) {
      const c = cats().find((x) => x.id === sub);
      if (c) (st.cat = c), (self.depth = 1);
    }
    return self;
  }

  // --- Registro de actividad ---
  function appActividad(ds) {
    const list = () => [...ds.games].filter((g) => g.playtimeMin || g.lastPlayed).sort((a, b) => (b.playtimeMin || 0) - (a.playtimeMin || 0));
    const total = () => ds.games.reduce((s, g) => s + (g.playtimeMin || 0), 0);
    return {
      icon: 'chart',
      sel: 0,
      big: true,
      title: () => 'Registro de actividad',
      empty: 'Todavía no hay tiempo de juego registrado.',
      list: () => list().map((g) => ({ img: (g.square || g.cover || g.hero || g.tile || ''), label: g.name, value: U.hours(g.playtimeMin).replace(' jugadas', '').replace(' jugados', '') || '—' })),
      top(r) {
        const l = list().slice(0, 6);
        const max = Math.max(1, ...l.map((g) => g.playtimeMin || 0));
        const cur = r && list().find((g) => g.name === r.label);
        return `<div class="ta-chart">${l
          .map((g) => `<div class="ta-bar${cur && cur.id === g.id ? ' on' : ''}"><span class="ta-bn">${esc(g.name)}</span><span class="ta-track"><i style="width:${((g.playtimeMin || 0) / max) * 100}%"></i></span><em>${esc(U.hours(g.playtimeMin).replace(' jugadas', '').replace(' jugados', ''))}</em></div>`)
          .join('')}</div><div class="ta-total">En total: <b>${esc(U.hours(total()).replace(' jugadas', '').replace(' jugados', '') || '0 h')}</b>${cur && cur.lastPlayed ? ` · ${esc(cur.name)}: jugado ${esc(U.ago(cur.lastPlayed))}` : ''}</div>`;
      },
    };
  }

  // --- Nintendo 3DS Sonido (Spotify) ---
  function appMusica(ds) {
    const { api, ctx, call } = ds;
    function spotifyCmd(cmd) {
      call('spotifyControl', cmd);
      if (cmd === 'toggle' && ds.spotify && ds.spotify.running) ds.spotify = { ...ds.spotify, playing: !ds.spotify.playing };
      if (ds.view === 'music') ds.apps.paint();
    }
    return {
      icon: 'music',
      sel: 1,
      title: () => 'Nintendo 3DS Sonido',
      list() {
        const v = U.spotifyView(ds.spotify || {});
        const rows = v.on
          ? [
              { icon: 'prev', label: 'Anterior', run: () => spotifyCmd('prev') },
              { icon: v.playing ? 'pause' : 'play', label: v.playing ? 'Pausa' : 'Reproducir', run: () => spotifyCmd('toggle') },
              { icon: 'next', label: 'Siguiente', run: () => spotifyCmd('next') },
            ]
          : [];
        // Con Spotify conectado: orden, repetir, me gusta, volumen, dispositivo y la cola
        U.musicActions(v).forEach((a) => rows.push({ svg: U.npIcon(a.icon), on: a.on, label: a.label, value: a.id === 'like' ? '' : a.value, run: () => U.musicRun(api, a.id, v, ctx.toast) }));
        if (v.appId !== 'auto') rows.push({ icon: 'music', label: `Abrir ${v.app}`, run: () => spotifyCmd('open') });
        if (v.appId === 'spotify' && !v.api) rows.push({ icon: 'note', label: 'Conectar Spotify (Premium)', run: () => call('open', 'setup-spotify') });
        return rows;
      },
      top() {
        const v = U.spotifyView(ds.spotify || {});
        return `<div class="ta-music"><span class="ta-cover"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}>${v.cover ? '' : ic('music')}</span><div><small>${v.on ? `${v.playing ? 'Reproduciendo' : 'En pausa'}${v.device && v.deviceType !== 'Computer' ? ` · en ${esc(v.device)}` : ''}` : esc(v.app)}</small><b>${esc(v.title)}</b><span>${esc(v.artist)}</span></div></div>
          ${U.progressHtml(v, 'ta-mprog')}${v.next ? `<div class="ta-next"><small>Siguiente</small>${esc(U.nextText(v))}</div>` : ''}`;
      },
    };
  }

  // --- Logros ---
  function appLogros(ds) {
    const { call } = ds;
    const st = { game: null, list: null, msg: '' };
    const gamesWith = () => ds.games.filter((g) => trophiesOf(ds, g) && trophiesOf(ds, g).total).sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0));
    const self = {
      icon: 'trophy',
      sel: 0,
      depth: 0,
      big: true,
      title: () => (st.game ? st.game.name : 'Logros'),
      get empty() {
        return st.game ? st.msg || 'Cargando…' : ds.summary.hasKey ? 'Todavía no hay datos de logros. Se cargan solos en unos minutos.' : U.achievementMessage({ status: 'no-key' });
      },
      list() {
        if (st.game)
          return (st.list || []).map((a, i) => {
            const t = U.achievementTexts(a);
            const h = U.achievementSetHead(st.list, i);
            return { img: a.done ? a.icon : a.iconGray || a.icon, label: t.name, desc: t.description, value: a.done ? t.date : 'Bloqueado', dim: !a.done, head: h && `${h.name}  ·  ${h.done}/${h.total}` };
          });
        return gamesWith().map((g) => {
          const tp = trophiesOf(ds, g);
          return { img: g.square || g.cover || g.hero || '', label: g.name, value: `${tp.done}/${tp.total}`, badge: U.isComplete(tp) ? U.completeBadge('star') : '', g, run: () => openGameTrophies(g) };
        });
      },
      top(r) {
        if (st.game) return `<div class="ta-desc">${r ? `<b>${esc(r.label)}</b>${esc(r.desc || '')}` : ''}</div>`;
        const g = r && r.g;
        if (!g) return `<div class="ta-desc"><b>${esc(ds.profile.name || 'Jugador')}</b>${ds.summary.hasKey ? `${ds.summary.done || 0} de ${ds.summary.total || 0} logros` : ''}</div>`;
        const tp = trophiesOf(ds, g);
        const done = U.isComplete(tp);
        return `<div class="ta-desc"><b>${esc(g.name)}</b>${done ? `<span class="nh-done-text">${U.completeBadge('star')} ¡Completado! ${tp.done} de ${tp.total} logros</span>` : `${tp.done} de ${tp.total} logros (${Math.round((tp.done / tp.total) * 100)} %)`}<i class="ta-prog${done ? ' done' : ''}"><i style="width:${(tp.done / tp.total) * 100}%"></i></i></div>`;
      },
      back() {
        if (st.game) return (self.sel = Math.max(0, gamesWith().indexOf(st.game))), (st.game = null), (st.list = null), (self.depth = 0), true;
        return false;
      },
    };
    async function openGameTrophies(g) {
      st.game = g;
      st.list = null;
      st.msg = '';
      self.depth = 1;
      self.sel = 0;
      ds.apps.paint();
      const res = (await call('getAchievements', g.appId)) || { status: 'error' };
      if (st.game !== g || ds.view !== 'trophies') return;
      if (res.status !== 'ok') st.msg = U.achievementMessage(res);
      else st.list = U.sortAchievements(res.list);
      ds.apps.paint();
    }
    self.open = openGameTrophies;
    self.vivo = () => st.game && st.game.appId;
    self.recargar = () => openGameTrophies(st.game);
    return self;
  }

  // --- Lista de amigos (Steam; el Grupo de Discord tiene su propio acceso) ---
  // Arriba se ve la "tarjeta de amigo" del marcado; abajo la lista. Enter: ver perfil o enviar mensaje.
  function appAmigos(ds) {
    const { ctx, call } = ds;
    function friendShort(f) {
      if (f.state === 0) return f.lastSeen ? U.ago(f.lastSeen) : 'Desconectado';
      if (f.game) return 'Jugando';
      return { 2: 'Ocupado', 3: 'Ausente', 4: 'Ausente' }[f.state] || 'En línea';
    }
    function friendDlg(f) {
      ds.ventana.open(`<b>${esc(f.name)}</b><small>${esc(U.friendStatus(f))}</small>`, [
        { label: 'Ver perfil', run: () => (ds.feed.profile(f), ctx.toast(`Se abrió el perfil de ${f.name} en Steam`)) },
        { label: 'Enviar mensaje', run: () => (ds.feed.chat(f), ctx.toast(`Se abrió el chat con ${f.name} en Steam`)) },
        { label: 'Cancelar' },
      ]);
    }
    return {
      icon: 'smile',
      sel: 0,
      big: true,
      title: () => 'Lista de amigos',
      list() {
        const rows = [];
        const d = ds.feed.data;
        if (d.status === 'ok') ds.feed.list.forEach((f) => rows.push({ img: f.avatar || '', ini: (f.name || '?').trim().charAt(0).toUpperCase(), dot: U.friendClass(f), dim: f.state === 0, label: f.name, value: friendShort(f), f, run: () => friendDlg(f) }));
        else {
          const m = U.friendsMessage(d.status);
          rows.push({ icon: 'person', label: m.t, desc: m.d, run: m.btn ? () => call('open', m.btn[0]) : null });
        }
        return rows;
      },
      top(r) {
        if (r && r.f) {
          const f = r.f;
          return `<div class="ta-fcard ${U.friendClass(f)}"><span class="ta-fav"${f.avatar ? ` style="background-image:url('${esc(f.avatar)}')"` : ''}>${f.avatar ? '' : esc((f.name || '?').trim().charAt(0).toUpperCase())}<i></i></span>
            <div class="ta-finfo"><b>${esc(f.name)}</b><span class="ta-fst">${esc(U.friendStatus(f))}</span><small>A: ver perfil o enviar mensaje</small></div></div>
            <div class="ta-fcount">${ds.feed.online.length} en línea · ${ds.feed.list.length} ${ds.feed.list.length === 1 ? 'amigo' : 'amigos'}</div>`;
        }
        return r ? `<div class="ta-desc"><b>${esc(r.label)}</b>${esc(r.desc || '')}</div>` : '';
      },
    };
  }

  // --- Grupo: tu canal de voz de Discord ---
  function appGrupo(ds) {
    const { call } = ds;
    return {
      icon: 'headset',
      sel: 0,
      big: true,
      title: () => 'Grupo',
      list() {
        const rows = [];
        const msg = {
          'no-config': ['Conectar Discord', () => call('open', 'setup-discord')],
          'no-discord': ['Abrir Discord', () => call('open', 'discord-app')],
          'need-auth': ['Dar permiso en Discord', () => call('discordAuthorize').then((s) => s && ds.setDiscord(s))],
          error: ['Intentar de nuevo', () => call('discordAuthorize').then((s) => s && ds.setDiscord(s))],
        }[ds.discord.status];
        if (msg) rows.push({ icon: 'headset', label: msg[0], party: true, run: msg[1] });
        if (ds.discord.status === 'ok' && ds.discord.channel) {
          ds.discord.members.forEach((m) => rows.push({ img: m.avatar || '', ini: (m.name || '?').trim().charAt(0).toUpperCase(), label: m.name, value: m.deafened ? 'Sin audio' : m.muted ? 'Silenciado' : m.speaking ? 'Hablando' : '' }));
          rows.push({ icon: 'headset', label: 'Abrir Discord', run: () => call('open', 'discord-app') });
        } else if (ds.discord.status === 'ok') rows.push({ icon: 'headset', label: 'No estás en un canal de voz', desc: 'Cuando entres a uno en Discord, aquí vas a ver quiénes están contigo.' });
        return rows;
      },
      top() {
        const v = U.partyView(ds.discord);
        if (v.message) return `<div class="ta-desc"><b>Grupo de voz</b>${esc(v.message)}</div>`;
        return `<div class="ta-desc"><b>${esc(v.channel)}</b>${esc(v.guild)} · ${v.members.length} ${v.members.length === 1 ? 'persona' : 'personas'}</div>`;
      },
    };
  }

  // --- Notificaciones ---
  function appNotas(ds) {
    const list = () => {
      const out = [];
      ds.inicio.recentGames()
        .filter((g) => g.lastPlayed)
        .slice(0, 8)
        .forEach((g) => out.push({ img: g.square || g.cover || g.hero || '', label: `Jugaste ${g.name}`, value: U.ago(g.lastPlayed), g }));
      if (ds.discord.status === 'ok' && ds.discord.channel) out.unshift({ icon: 'headset', label: `Estás en ${ds.discord.channel.name}`, value: 'ahora' });
      return out;
    };
    return {
      icon: 'bell',
      sel: 0,
      big: true,
      title: () => 'Notificaciones',
      empty: 'No hay notificaciones nuevas.',
      list,
      top(r) {
        const g = r && r.g;
        if (!g) return `<div class="ta-desc">${r ? `<b>${esc(r.label)}</b>` : ''}</div>`;
        const tp = trophiesOf(ds, g);
        return `<div class="ta-desc"><b>${esc(g.name)}</b>${esc([U.hours(g.playtimeMin), tp && tp.total ? `${tp.done} de ${tp.total} logros` : ''].filter(Boolean).join(' · '))}</div>`;
      },
    };
  }

  // ---------- Ventanas (abajo): opciones del juego, de un amigo y energía ----------
  function ventana(ds) {
    const { $, $$, ctx, call } = ds;
    function openDlg(title, btns, cls = '') {
      ds.dlg = { btns, sel: Math.max(0, btns.findIndex((b) => b.on)) };
      $('.b-dlg-box').className = `b-dlg-box ${cls}`;
      $('.b-dlg-t').innerHTML = title;
      $('.b-dlg-btns').innerHTML = btns.map((b, i) => `<button data-i="${i}"${b.on ? ' class="on"' : ''}>${esc(b.label)}</button>`).join('');
      $$('.b-dlg-btns button').forEach((b) => {
        b.addEventListener('mouseenter', () => setDlg(Number(b.dataset.i)));
        b.addEventListener('click', () => chooseDlg(Number(b.dataset.i)));
      });
      $('.b-dlg').hidden = false;
      setDlg(ds.dlg.sel);
      ds.inicio.paintHint();
    }
    function setDlg(i) {
      if (!ds.dlg) return;
      ds.dlg.sel = (i + ds.dlg.btns.length) % ds.dlg.btns.length;
      $$('.b-dlg-btns button').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === ds.dlg.sel));
    }
    function chooseDlg(i) {
      const b = ds.dlg && ds.dlg.btns[i];
      closeDlg();
      if (b && b.run) b.run();
    }
    function closeDlg() {
      ds.dlg = null;
      $('.b-dlg').hidden = true;
      ds.inicio.paintHint();
    }
    function powerDlg() {
      openDlg('<b>¿Qué quieres hacer?</b>', [
        { label: 'Cambiar de consola', run: () => ctx.openSelector() },
        { label: 'Apagar NostalHub', run: () => call('runMenu', 'quit') },
        { label: 'Cancelar' },
      ]);
    }
    function key(k) {
      if (k === 'ArrowDown' || k === 'ArrowRight') setDlg(ds.dlg.sel + 1);
      else if (k === 'ArrowUp' || k === 'ArrowLeft') setDlg(ds.dlg.sel - 1);
      else if (k === 'Enter' || k === ' ') chooseDlg(ds.dlg.sel);
      else if (k === 'Escape' || k === 'Backspace') closeDlg();
    }
    return { key, open: openDlg, close: closeDlg, power: powerDlg };
  }

  // ---------- Abrir un juego: el icono crece, las pantallas se ponen blancas y "Jugando a…" ----------
  function pantallaJugando(ds) {
    const { $, api, ctx, root, call } = ds;
    let playTimer = null;
    async function startGame(g) {
      if (!g || ds.view === 'playing' || ds.view === 'launching') return;
      const prev = ds.view;
      ds.view = 'launching';
      ds.ventana.close();
      const res = await api.launch(g.id);
      if (!res || !res.ok) {
        ds.view = prev;
        ctx.sound('error');
        return ctx.toast(`No se pudo abrir: ${(res && res.error) || 'error desconocido'}`);
      }
      ctx.sound('gameboot');
      root.classList.add('launching');
      await wait(900);
      showPlaying(g, res.startedAt);
      root.classList.remove('launching');
    }
    function showPlaying(g, desde) {
      ds.view = 'playing';
      const p = $('.d-playing');
      p.hidden = false;
      root.classList.add('is-playing');
      document.body.classList.add('playing');
      // Arriba el banner del juego; abajo "Volver al menú"; Spotify y Discord a los lados de la consola
      const u = (g.heroIsReal && g.hero) || g.cover || g.hero || '';
      $('.t-app').hidden = false;
      $('.t-home').hidden = true;
      $('.t-app').innerHTML = `<div class="tp-ban"${u ? ` style="background-image:url('${esc(u)}')"` : ''}>${g.logo ? `<img src="${esc(g.logo)}" alt="" />` : ''}</div><div class="t-label tp-label"><b>${esc(g.name)}</b><small class="tp-time">0:00</small></div>`;
      $('.b-app').hidden = false;
      $('.b-home').hidden = true;
      $('.b-app').innerHTML = `<div class="bp"><div class="bp-ic">${squareHtml(g)}</div><div class="bp-t">Jugando a</div><div class="bp-n">${esc(g.name)}</div>${U.clockHtml()}<button class="bp-btn">Volver al menú HOME</button></div>`;
      $('.b-app .bp-btn').addEventListener('click', () => {
        call('dismissPlaying');
        endPlaying('manual');
      });
      nowPlaying.start(g, desde);
      const started = desde || Date.now(); // (si ya estabas jugando, sigue desde que empezó)
      const upd = () => {
        const s = Math.floor((Date.now() - started) / 1000);
        const hh = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const el = $('.tp-time');
        if (el) el.textContent = hh ? `${hh}:${pad2(m)}:${pad2(s % 60)}` : `${m}:${pad2(s % 60)}`;
      };
      upd();
      clearInterval(playTimer);
      playTimer = setInterval(upd, 1000);
    }
    async function endPlaying(reason) {
      if (ds.view !== 'playing') return;
      nowPlaying.stop();
      clearInterval(playTimer);
      document.body.classList.remove('playing');
      root.classList.remove('is-playing');
      $('.d-playing').hidden = true;
      ds.view = 'home';
      ds.app = null;
      root.classList.remove('in-app');
      $('.t-app').hidden = true;
      $('.b-app').hidden = true;
      $('.t-home').hidden = false;
      $('.b-home').hidden = false;
      ds.inicio.build();
      ds.inicio.render();
      if (reason === 'not-started') ctx.toast('No se detectó que el juego abriera');
    }
    // Spotify y Grupo a los costados de la consola mientras juegas
    const nowPlaying = U.nowPlaying($('.d-playing'), api, ctx.toast);
    return {
      start: startGame,
      end: endPlaying,
      key(k) {
        if (k === 'Enter') $('.b-app .bp-btn') && $('.b-app .bp-btn').click();
      },
      dispose() {
        clearInterval(playTimer);
        nowPlaying.dispose();
      },
    };
  }
})();
