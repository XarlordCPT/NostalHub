/* Lo que comparten los estilos del menú principal (renderer/inicio/<estilo>.js): íconos, el arte de un juego, el
   último jugado, las horas de la semana y los datos en vivo (juegos, semana y música), con su visible(on) para que no
   se pidan mientras estás dentro de una consola. window.HomeKit */
(() => {
  const U = window.NostalHubUtil;
  const REFRESH_MS = 30000;

  const ICON = {
    stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
    sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>',
    cfg: '<svg viewBox="0 0 48 48" fill="currentColor"><path fill-rule="evenodd" d="M39.07 20.38 L43.82 21.34 L43.82 26.66 L39.07 27.62 L37.22 32.10 L39.90 36.13 L36.13 39.90 L32.10 37.22 L27.62 39.07 L26.66 43.82 L21.34 43.82 L20.38 39.07 L15.90 37.22 L11.87 39.90 L8.10 36.13 L10.78 32.10 L8.93 27.62 L4.18 26.66 L4.18 21.34 L8.93 20.38 L10.78 15.90 L8.10 11.87 L11.87 8.10 L15.90 10.78 L20.38 8.93 L21.34 4.18 L26.66 4.18 L27.62 8.93 L32.10 10.78 L36.13 8.10 L39.90 11.87 L37.22 15.90 Z M30.5 24 A6.5 6.5 0 1 0 17.5 24 A6.5 6.5 0 1 0 30.5 24 Z"/></svg>',
    music: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 35V11l19-4v24"/><circle cx="14" cy="35" r="5"/><circle cx="33" cy="31" r="5"/></svg>',
  };

  // La miniatura de un juego en el menú principal: la tuya (miniatura.png; clic derecho → Cambiar imágenes → Miniatura);
  // si no hay, el fondo con el logo encima (como en las consolas); si no, la cabecera de Steam o el fondo solo.
  // Las animadas quedan quietas. el: el cuadro (se le pone la imagen de fondo y, si va, el logo adentro)
  function paintThumb(el, g) {
    el.innerHTML = '';
    el.classList.remove('hk-compo');
    el.style.backgroundImage = '';
    if (!g) return;
    if (g.thumb) return U.stillBackground(el, g.thumb);
    const bg = g.heroIsReal ? g.hero : null;
    if (bg && g.logo) {
      U.stillBackground(el, bg);
      el.classList.add('hk-compo');
      const logo = document.createElement('img');
      logo.className = 'hk-logo';
      logo.alt = '';
      logo.draggable = false;
      logo.onerror = () => logo.remove();
      el.appendChild(logo);
      U.stillBackground(logo, g.logo);
      return;
    }
    const a = g.header || bg || (g.tileIsVideo ? null : g.tile);
    if (a) U.stillBackground(el, a);
  }
  // Los juegos jugados, del más reciente al más antiguo
  const recent = (games) => (games || []).filter((g) => g.lastPlayed).sort((a, b) => b.lastPlayed - a.lastPlayed);
  // "hace 3 horas · 24,3 h jugadas"
  const playedLine = (g) => [U.ago(g.lastPlayed), U.hours(g.playtimeMin)].filter(Boolean).join(' · ');
  // "12,4 horas", "35 min" o "Sin jugar"
  function hoursText(sec) {
    if (sec >= 3600) return `${String(Math.round(sec / 360) / 10).replace('.', ',')} horas`;
    return sec ? `${Math.max(1, Math.round(sec / 60))} min` : 'Sin jugar';
  }
  // Las barras de la semana (<i> con su alto; la de hoy con la clase now)
  function weekBars(w) {
    const buckets = (w && w.ok && w.buckets) || [];
    const max = Math.max(1, ...buckets.map((b) => b.sec));
    return buckets.map((b) => `<i class="${b.now ? 'now' : ''}" style="height:${Math.max(8, Math.round((b.sec / max) * 100))}%"></i>`).join('');
  }

  // Datos en vivo. on: { data({ games, week }), games(lista), music(estado) } — cada estilo pinta lo suyo
  function live(api, on) {
    let alive = true;
    let shown = true;
    let last = 0;
    const offs = [];
    async function refresh(force) {
      if (!force && Date.now() - last < REFRESH_MS) return;
      last = Date.now();
      const [state, week] = await Promise.all([api.getState ? api.getState().catch(() => null) : null, api.getStats ? api.getStats('week', 0).catch(() => null) : null]);
      if (alive && on.data) on.data({ games: (state && state.games) || [], week });
    }
    const music = (s) => alive && s && on.music && on.music(s);
    if (api.onSpotify) offs.push(api.onSpotify(music));
    if (api.onGamesUpdated && on.games) offs.push(api.onGamesUpdated((g) => alive && on.games(g || [])));
    if (api.spotifyWatch) api.spotifyWatch(true).then(music);
    if (on.music) on.music(null);
    refresh(true);
    return {
      refresh,
      // Mientras estás dentro de una consola no se pide la música ni se recargan los datos
      visible(v) {
        if (v === shown) return;
        shown = v;
        if (api.spotifyWatch) api.spotifyWatch(v).then((s) => v && music(s));
        if (v) refresh(true);
      },
      shown: () => shown,
      dispose() {
        alive = false;
        offs.forEach((off) => off && off());
        if (shown && api.spotifyWatch) api.spotifyWatch(false);
      },
    };
  }

  // Tu foto y nombre de Steam: cb({ name, avatar }) si hay
  function profile(api, cb) {
    if (api.getSteamProfile) api.getSteamProfile().then((p) => p && p.name && cb(p)).catch(() => {});
  }

  // Cuándo entraste por última vez a cada consola (lo anota shell.js al entrar, con cualquier estilo; solo en este equipo)
  const VISITS = 'nostalhub.home.visitas';
  function visits() {
    try {
      return JSON.parse(localStorage.getItem(VISITS) || '{}') || {};
    } catch {
      return {};
    }
  }
  function visit(id) {
    try {
      localStorage.setItem(VISITS, JSON.stringify({ ...visits(), [id]: Date.now() }));
    } catch {}
  }

  // La imagen de una consola en grande: su modelo 3D (gira), su icono.png o el control. Cada vez en un cuadro nuevo: si
  // cambias de consola mientras un modelo carga, ese modelo ya no aparece (antes quedaban dos encima).
  function showConsole(box, ctx, c) {
    const a = ctx.assets()[c.id] || {};
    const pic = document.createElement('div');
    pic.className = 'hk-pic home-model active';
    box.innerHTML = '';
    box.appendChild(pic);
    const showImage = () => {
      if (!pic.isConnected) return;
      pic.querySelectorAll('.sel-model').forEach((m) => m.remove());
      if (a.icon) {
        const i = document.createElement('img');
        i.src = a.icon;
        i.alt = '';
        i.draggable = false;
        pic.appendChild(i);
      } else pic.innerHTML = ctx.GAMEPAD_SVG;
    };
    if (a.model && window.ConsoleModel) window.ConsoleModel.attach(pic, a.model, showImage, ctx.modelTilt(c.id));
    else showImage();
  }

  // ---------- Menús 2.0 (Vitrina, Guía, Museo, Dial): lo que muestran todos ----------

  // Texto que se achica solo: cada .fit de root baja su letra hasta caber en una línea (sin bajar de data-min px, o del
  // 55 %); si igual no cabe, termina en "…". Llamarlo después de cambiar el texto (y al volver a mostrarse: escondido no
  // se puede medir).
  function fit(root) {
    if (!root) return;
    root.querySelectorAll('.fit').forEach((el) => {
      el.style.fontSize = '';
      el.style.whiteSpace = 'nowrap';
      if (!el.clientWidth) return;
      const base = parseFloat(getComputedStyle(el).fontSize);
      const min = Number(el.dataset.min) || Math.round(base * 0.55);
      // El ancho real del texto (scrollWidth redondea y a veces medio píxel de más igual dejaba el "…"); la escala del
      // escenario se descuenta
      const range = document.createRange();
      const escala = el.getBoundingClientRect().width / el.clientWidth || 1;
      const sobra = () => {
        range.selectNodeContents(el);
        return range.getBoundingClientRect().width / escala > el.clientWidth - 0.5;
      };
      let size = base;
      while (sobra() && size > min) {
        size -= 1;
        el.style.fontSize = `${size}px`;
      }
      el.style.overflow = 'hidden';
      el.style.textOverflow = 'ellipsis';
    });
  }

  // Logros recientes de los últimos juegos que jugaste (Steam y RetroAchievements). Usa la misma lista de logros de
  // cada juego que las consolas (api.getAchievements). → { list: [{ name, icon, game, gameId, unlockTime, percent }],
  // week (cuántos esta semana), done, total }
  const ACH_GAMES = 6; // cuántos juegos recientes se revisan
  const ACH_MS = 5 * 60 * 1000;
  let achCache = null; // { key, at, value }
  async function recentAchievements(api, games, max = 3) {
    if (!api.getAchievements) return { list: [], week: 0 };
    const pick = recent(games).filter((g) => g.hasAch && g.appId).slice(0, ACH_GAMES);
    const key = pick.map((g) => `${g.appId}:${g.lastPlayed}`).join();
    if (achCache && achCache.key === key && Date.now() - achCache.at < achCache.ms) return achCache.value;
    // De a uno (todos a la vez, RetroAchievements respondía 429: demasiadas consultas)
    const lists = [];
    for (const g of pick) lists.push(await api.getAchievements(g.appId).catch(() => null));
    const fallo = lists.some((r) => !r || r.status === 'error'); // (Steam no respondió por un juego: se pregunta de nuevo pronto)
    const all = [];
    lists.forEach((r, i) => {
      if (!r || r.status !== 'ok') return;
      for (const a of r.list || []) if (a.done && a.unlockTime) all.push({ name: a.name, icon: a.icon, game: pick[i].name, gameId: pick[i].id, unlockTime: a.unlockTime, percent: a.percent });
    });
    all.sort((a, b) => b.unlockTime - a.unlockTime);
    const monday = new Date();
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const sum = api.getAchievementSummary ? await api.getAchievementSummary().catch(() => null) : null;
    const value = { list: all.slice(0, max), week: all.filter((a) => a.unlockTime >= monday.getTime()).length, done: sum ? sum.done : 0, total: sum ? sum.total : 0 };
    achCache = { key, at: Date.now(), ms: fallo ? 2 * 60 * 1000 : ACH_MS, value };
    return value;
  }
  // Oro, plata o bronce según qué tan raro es (el % de jugadores que lo tiene)
  const achTier = (a) => (a && a.percent != null ? (a.percent < 10 ? 'oro' : a.percent < 35 ? 'plata' : 'bronce') : 'bronce');
  // "Raro · 6 %" o "41 %"
  const achRarity = (a) => (a && a.percent != null ? `${a.percent < 10 ? 'Raro · ' : ''}${String(Math.round(a.percent * 10) / 10).replace('.', ',')} %` : '');

  // Amigos en línea y Grupo de Discord, en vivo mientras se ve el menú.
  // on: { friends({ status, online, list }), party(partyView + members) }. → { visible(on), dispose() }
  function social(api, on) {
    let shown = true;
    const feed = on.friends && U.friendsFeed ? U.friendsFeed(api) : null;
    const offs = [];
    const sendFriends = (d) => on.friends({ status: d.status, list: d.list || [], online: (d.list || []).filter((f) => f.state !== 0) });
    if (feed) {
      offs.push(feed.onChange(sendFriends));
      sendFriends(feed.data);
      feed.watch(true);
    }
    const party = (d) => d && shown && on.party && on.party(U.partyView(d));
    if (on.party && api.onDiscord) offs.push(api.onDiscord(party));
    if (on.party && api.discordWatch) api.discordWatch(true).then(party).catch(() => {});
    else if (on.party) on.party(U.partyView({ status: 'no-config' }));
    return {
      visible(v) {
        if (v === shown) return;
        shown = v;
        if (feed) feed.watch(v);
        if (on.party && api.discordWatch) api.discordWatch(v).then((d) => v && party(d)).catch(() => {});
      },
      dispose() {
        offs.forEach((off) => off && off());
        if (feed) feed.dispose();
        if (shown && on.party && api.discordWatch) api.discordWatch(false).catch(() => {});
        shown = false;
      },
    };
  }

  // Letra que se lea encima de un color (botón del color de la consola): oscura sobre colores claros, blanca sobre oscuros
  function textOn(color) {
    const m = /^#([0-9a-f]{6})$/i.exec(String(color || '').trim());
    if (!m) return '#ffffff';
    const n = parseInt(m[1], 16);
    const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
    return lum > 0.55 ? '#0b2430' : '#ffffff';
  }

  // Botones de música del menú (anterior, reproducir/pausar, siguiente)
  function musicKey(api, cmd) {
    if (api.spotifyControl) api.spotifyControl(cmd).catch(() => {});
  }

  window.HomeKit = { ICON, paintThumb, showConsole, visits, visit, recent, playedLine, hoursText, weekBars, live, profile, fit, recentAchievements, achTier, achRarity, social, musicKey, textOn };
})();
