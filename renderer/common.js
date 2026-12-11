/* Utilidades compartidas por los temas: textos de tiempo, horas jugadas y logros. */
(() => {
  // ---------- Mouse quieto vs. teclado / control ----------
  // Muchas listas eligen lo que tiene el mouse encima (mouseenter). Al bajar la página con el teclado o el control,
  // las cosas pasan por debajo del mouse QUIETO y el navegador avisa "el mouse entró aquí": la selección saltaba a
  // otro lado. Después de una tecla, esos avisos se ignoran hasta que el mouse se mueva de verdad.
  let lastKeyAt = 0;
  let lastMouseAt = 0;
  let mouseX = null;
  let mouseY = null;
  // ¿El puntero cambió de lugar? (cuando la página se mueve bajo el mouse quieto, no cambia)
  const moved = (e) => {
    if (e.clientX === mouseX && e.clientY === mouseY) return false;
    mouseX = e.clientX;
    mouseY = e.clientY;
    lastMouseAt = performance.now();
    return true;
  };
  window.addEventListener('keydown', () => (lastKeyAt = performance.now()), true);
  window.addEventListener('mousemove', moved, true);
  for (const type of ['mouseover', 'mouseenter', 'pointerover', 'pointerenter']) {
    window.addEventListener(type, (e) => !moved(e) && lastKeyAt > lastMouseAt && e.stopImmediatePropagation(), true);
  }

  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

  function ago(ms) {
    if (!ms) return '';
    const diff = (ms - Date.now()) / 1000;
    const abs = Math.abs(diff);
    if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
    if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), 'day');
    if (abs < 86400 * 365) return rtf.format(Math.round(diff / (86400 * 30)), 'month');
    return rtf.format(Math.round(diff / (86400 * 365)), 'year');
  }

  function hours(min) {
    if (!min) return '';
    if (min < 60) return `${min} min jugados`;
    return `${String(Math.round(min / 6) / 10).replace('.', ',')} h jugadas`;
  }

  // "42 h jugadas · Jugado hace 2 días"
  function playLine(g) {
    return [hours(g.playtimeMin), g.lastPlayed ? `Jugado ${ago(g.lastPlayed)}` : ''].filter(Boolean).join('  ·  ');
  }

  // Texto seguro para meter en HTML (también entre comillas simples). null/undefined → '' (el 0 se muestra).
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad2 = (n) => String(n).padStart(2, '0');

  // Mensaje para cuando no hay logros que mostrar
  // Un logro recién ganado mientras miras la lista de logros de ese juego: la lista se vuelve a pedir y dibujar (main.js
  // la marca como ganada aunque Steam todavía no la tenga). abierto(): el appId de la lista que se ve ahora (o null);
  // recargar(): la vuelve a pedir. → off() (para el unmount del tema)
  function onNewAchievement(api, abierto, recargar) {
    if (typeof api.onAchievement !== 'function') return () => {};
    let t = null;
    const off = api.onAchievement((a) => {
      const id = abierto();
      if (!id || !a || String(a.appId) !== String(id)) return;
      clearTimeout(t);
      t = setTimeout(recargar, 1200); // (varios seguidos: una sola vez)
    });
    return () => {
      clearTimeout(t);
      if (off) off();
    };
  }
  function achievementMessage(res) {
    const texts = {
      'no-key': 'Para ver tus logros, conecta tu Steam.<br><small>Ajustes → Cuentas → Conectar Steam (se hace aquí mismo, en 1 minuto).</small>',
      private: 'Steam no deja ver tus logros.<br><small>En Steam → tu perfil → Editar perfil → Privacidad, pon "Detalles de juegos" en Público.</small>',
      none: 'Este juego no tiene logros.',
      error: `No se pudieron cargar los logros.<br><small>${escapeHtml((res && res.message) || 'Revisa tu conexión a internet.')}</small>`,
    };
    return texts[res && res.status] || texts.error;
  }

  // Ordena por set (juego base primero, después cada DLC o subset) y, dentro de cada uno, los desbloqueados primero
  // (más recientes arriba) y después los bloqueados
  const setOf = (a) => (a && a.set) || '';
  function sortAchievements(list) {
    const order = new Map([['', 0]]);
    (list || []).forEach((a) => order.has(setOf(a)) || order.set(setOf(a), order.size));
    return [...(list || [])].sort((a, b) => order.get(setOf(a)) - order.get(setOf(b)) || Number(b.done) - Number(a.done) || (b.unlockTime || 0) - (a.unlockTime || 0));
  }

  // ---------- Sets de logros (Steam: juego base y DLC; RetroAchievements: subsets) ----------
  // En una lista ya ordenada, el encabezado que va antes del logro i: { name, done, total }, o null.
  // Si el juego tiene un solo set no hay encabezados (se ve igual que antes).
  function achievementSetHead(list, i) {
    const a = list[i];
    if (!a || (i > 0 && setOf(list[i - 1]) === setOf(a))) return null;
    if (!list.some((x) => setOf(x) !== setOf(a))) return null;
    const mine = list.filter((x) => setOf(x) === setOf(a));
    return { name: a.set || 'Juego base', done: mine.filter((x) => x.done).length, total: mine.length };
  }
  function setHeadHtml(cls, h) {
    return `<div class="${cls}"><span>${escapeHtml(h.name)}</span><b>${h.done} / ${h.total}</b></div>`;
  }
  // Para listas de filas del mismo alto: el encabezado va como una fila más ({ sep: true, name, done, total })
  function withSetHeads(list) {
    const out = [];
    list.forEach((a, i) => {
      const h = achievementSetHead(list, i);
      if (h) out.push({ sep: true, ...h });
      out.push(a);
    });
    return out;
  }
  // La fila más cercana en esa dirección que no es encabezado (filas de datos o elementos con la clase "sep")
  function skipSetHead(rows, i, dir = 1) {
    if (!rows.length) return i;
    const sep = (r) => !!r && (r.sep === true || !!(r.classList && r.classList.contains('sep')));
    const at = Math.max(0, Math.min(rows.length - 1, i));
    for (let j = at; j >= 0 && j < rows.length; j += dir) if (!sep(rows[j])) return j;
    for (let j = at; j >= 0 && j < rows.length; j -= dir) if (!sep(rows[j])) return j;
    return at;
  }
  // Listas y cuadrículas que suben y bajan con translateY(-fila * alto): devuelve qué fila tiene que quedar arriba para
  // que `row` (la fila marcada) se vea. `first` es la que está arriba ahora y `per` cuántas filas caben. Solo se mueve
  // si la fila marcada se sale. Con `total` (cuántas filas hay) además no deja un hueco vacío al final.
  function rowWindow(first, row, per, total) {
    let f = first || 0;
    if (row < f) f = row;
    else if (row >= f + per) f = row - per + 1;
    if (total != null) f = Math.min(f, total - per);
    return Math.max(0, f);
  }
  // Cuadrícula de logros con encabezados en medio: ↑ ↓ van a la fila de arriba o de abajo, a la celda más cercana
  function gridMove(cells, i, dir) {
    const from = cells[i];
    if (!from) return i;
    const a = from.getBoundingClientRect();
    const ay = a.top + a.height / 2;
    const ax = a.left + a.width / 2;
    let best = i;
    let bestDy = Infinity;
    let bestDx = Infinity;
    cells.forEach((c, j) => {
      const b = c.getBoundingClientRect();
      const dy = (b.top + b.height / 2 - ay) * dir;
      if (dy < a.height / 2) return;
      const dx = Math.abs(b.left + b.width / 2 - ax);
      if (dy < bestDy - 2 || (Math.abs(dy - bestDy) <= 2 && dx < bestDx)) (best = j), (bestDy = dy), (bestDx = dx);
    });
    return best;
  }

  function achievementTexts(a) {
    const secret = a.hidden && !a.done;
    return {
      name: secret ? 'Logro secreto' : a.name,
      description: secret ? 'Sigue jugando para descubrirlo.' : a.description || '—',
      date: a.done && a.unlockTime ? new Date(a.unlockTime).toLocaleDateString('es-CL') : 'Bloqueado',
      percent: a.percent != null ? `Lo tiene el ${Number(a.percent).toFixed(1).replace('.', ',')} % de los jugadores` : '',
    };
  }

  // ---------- Juego completado (100 % de los logros): un sello distinto en cada consola ----------
  // isComplete(per): per = summary.perGame[appId] ({ done, total }).
  // completeBadge(tipo, clase): 'platinum' (PS3, PS4, Vita), 'medal' (Xbox 360), 'ps2star', 'seal' (Wii),
  // 'crown' (Switch), 'star' (3DS). Dibujos propios (sin logos). Con la clase 'on-icon' va en la esquina del juego.
  function isComplete(per) {
    return !!(per && per.total > 0 && per.done >= per.total);
  }
  // Qué juegos están completos (para redibujar los íconos solo cuando eso cambia)
  function completeKey(summary) {
    const per = (summary && summary.perGame) || {};
    return Object.keys(per)
      .filter((id) => isComplete(per[id]))
      .sort()
      .join(',');
  }
  let badgeSeq = 0;
  // Degradado metálico: colores de arriba a abajo
  const metal = (id, stops) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0.35" y2="1">${stops.map((c, i) => `<stop offset="${Math.round((i / (stops.length - 1)) * 100)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const GOLD = ['#fff6c4', '#ffd84a', '#e3a91b', '#a86d08'];
  const PLAT = ['#ffffff', '#e3ebf5', '#a9b8cc', '#6f8098'];
  const STAR5 = (cx, cy, R, r) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r : R;
      return `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  const BADGES = {
    // Copa con asas, tallo y base, como el trofeo de platino
    platinum: (g) => `<defs>${metal(g, PLAT)}</defs>
      <path d="M14 7h20v9c0 7-4.5 12-10 12S14 23 14 16Z" fill="url(#${g})" stroke="#5b6b82" stroke-width="1.6"/>
      <path d="M14 10H8.5c0 6 2.5 9 6.5 10M34 10h5.5c0 6-2.5 9-6.5 10" fill="none" stroke="url(#${g})" stroke-width="3" stroke-linecap="round"/>
      <path d="M21.5 28h5v6h-5Z" fill="url(#${g})" stroke="#5b6b82" stroke-width="1.2"/>
      <path d="M15 34h18l2 7H13Z" fill="url(#${g})" stroke="#5b6b82" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M18 10c0 6 1 10 3.5 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.85"/>`,
    // Medalla redonda dorada con cintas
    medal: (g) => `<defs>${metal(g, GOLD)}</defs>
      <path d="M15 3h8l4 14h-8ZM33 3h-8l-4 14h8Z" fill="#2f9e3a" stroke="#1d6b25" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="24" cy="30" r="14" fill="url(#${g})" stroke="#8a5a06" stroke-width="1.6"/>
      <circle cx="24" cy="30" r="10" fill="none" stroke="#fff3b8" stroke-width="1.4" opacity="0.9"/>
      <polygon points="${STAR5(24, 30.5, 7, 3)}" fill="#fffbe6" stroke="#b07c0c" stroke-width="0.8"/>`,
    // Estrella dorada (el brillo azul va por CSS, como los íconos de la Memory Card)
    ps2star: (g) => `<defs>${metal(g, GOLD)}</defs>
      <polygon points="${STAR5(24, 25.5, 21, 9)}" fill="url(#${g})" stroke="#9a6406" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M17 18l5-2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`,
    // Sello redondo de borde ondulado con estrella blanca
    seal: (g) => `<defs>${metal(g, GOLD)}</defs>
      <polygon points="${Array.from({ length: 32 }, (_, i) => {
        const a = (i * Math.PI) / 16;
        const rad = i % 2 ? 19.5 : 22;
        return `${(24 + rad * Math.cos(a)).toFixed(1)},${(24 + rad * Math.sin(a)).toFixed(1)}`;
      }).join(' ')}" fill="url(#${g})" stroke="#9a6406" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="24" cy="24" r="15" fill="none" stroke="#fff6c4" stroke-width="1.6"/>
      <polygon points="${STAR5(24, 25, 10, 4.3)}" fill="#fff" stroke="#c98d10" stroke-width="0.8"/>`,
    // Corona con tres puntas y joyas
    crown: (g) => `<defs>${metal(g, GOLD)}</defs>
      <path d="M6 15l9 9 9-14 9 14 9-9-4 22H10Z" fill="url(#${g})" stroke="#9a6406" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M10 37h28v5H10Z" fill="url(#${g})" stroke="#9a6406" stroke-width="1.4"/>
      <circle cx="6" cy="14" r="2.6" fill="#ffd84a" stroke="#9a6406"/><circle cx="24" cy="9" r="2.8" fill="#ffd84a" stroke="#9a6406"/><circle cx="42" cy="14" r="2.6" fill="#ffd84a" stroke="#9a6406"/>
      <circle cx="17" cy="31" r="2.2" fill="#e8344a"/><circle cx="24" cy="30" r="2.6" fill="#2f7fe8"/><circle cx="31" cy="31" r="2.2" fill="#2fb34a"/>`,
    // Estrella dorada con destellos
    star: (g) => `<defs>${metal(g, GOLD)}</defs>
      <polygon points="${STAR5(23, 26, 19, 8)}" fill="url(#${g})" stroke="#9a6406" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M40 4v8M36 8h8M42 36v6M39 39h6" stroke="#fff3a0" stroke-width="2" stroke-linecap="round"/>
      <path d="M16 19l5-2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`,
  };
  function completeBadge(kind, cls = '') {
    const draw = BADGES[kind] || BADGES.star;
    const id = `nhg${++badgeSeq}`; // cada dibujo con su propio degradado (si se repite el id, al borrar uno se pierde en los demás)
    return `<span class="nh-done nh-done-${kind}${cls ? ` ${cls}` : ''}" title="¡Completado al 100 %!"><svg viewBox="0 0 48 48" aria-hidden="true">${draw(id)}</svg></span>`;
  }

  // ---------- Orden de los juegos (uno por consola, guardado en este PC) ----------
  // gameOrder('wii', { manual: true, def: 'manual' }) → { sorts, mode, label, set(m), next(), apply(games, summary), save(lista) }
  // 'manual' = "A mano": tu orden (los juegos nuevos van al final, en el orden de la lista de juegos).
  const GAME_SORTS = [
    { id: 'recent', label: 'Jugado recientemente' },
    { id: 'name', label: 'Nombre' },
    { id: 'hours', label: 'Horas jugadas' },
    { id: 'ach', label: '% de logros' },
  ];
  function achPercent(g, summary) {
    const per = g.appId && summary && summary.perGame && summary.perGame[g.appId];
    return per && per.total ? per.done / per.total : -1; // sin logros: al final
  }
  function gameOrder(consoleId, opts = {}) {
    const key = `nostalhub.${consoleId}.`;
    const read = (k, d) => {
      try {
        const v = localStorage.getItem(key + k);
        return v == null ? d : v;
      } catch {
        return d;
      }
    };
    const write = (k, v) => {
      try {
        localStorage.setItem(key + k, v);
      } catch {}
    };
    const sorts = opts.manual ? [...GAME_SORTS, { id: 'manual', label: 'A mano' }] : GAME_SORTS;
    let mode = read('gameSort', opts.def || 'recent');
    if (!sorts.some((s) => s.id === mode)) mode = opts.def || 'recent';
    let order = [];
    try {
      order = JSON.parse(read('gameOrder', '[]')) || [];
    } catch {}
    const byName = (a, b) => a.name.localeCompare(b.name, 'es');
    const FN = {
      recent: (a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0) || byName(a, b),
      name: byName,
      hours: (a, b) => (b.playtimeMin || 0) - (a.playtimeMin || 0) || byName(a, b),
    };
    return {
      sorts,
      get mode() {
        return mode;
      },
      label(m = mode) {
        return (sorts.find((s) => s.id === m) || sorts[0]).label;
      },
      set(m) {
        if (!sorts.some((s) => s.id === m)) return;
        mode = m;
        write('gameSort', m);
      },
      next() {
        this.set(sorts[(sorts.findIndex((s) => s.id === mode) + 1) % sorts.length].id);
        return mode;
      },
      apply(games, summary) {
        const list = [...(games || [])];
        if (mode === 'ach') return list.sort((a, b) => achPercent(b, summary) - achPercent(a, summary) || byName(a, b));
        if (mode !== 'manual') return list.sort(FN[mode] || FN.recent);
        const base = new Map(list.map((g, i) => [g.id, i]));
        const pos = (g) => (order.includes(g.id) ? order.indexOf(g.id) : 100000 + base.get(g.id));
        return list.sort((a, b) => pos(a) - pos(b));
      },
      // Guarda el orden que se ve como tu orden "A mano"
      save(list) {
        order = list.map((g) => g.id);
        write('gameOrder', JSON.stringify(order));
        this.set('manual');
      },
    };
  }

  // ---------- Fondo propio (PS3, PS4 y 3DS): una imagen de consolas\<id>\fondos\ o el arte de un juego ----------
  // wallpaper(api, 'ps4') → { value, set(v), load(), choices(games), url(games), label(games), openFolder() }
  // value: 'original' | 'file:<archivo>' | 'game:<id del juego>' (guardado en este PC)
  function wallpaper(api, consoleId) {
    const key = `nostalhub.${consoleId}.wallpaper`;
    let files = [];
    let value = 'original';
    try {
      value = localStorage.getItem(key) || 'original';
    } catch {}
    return {
      get value() {
        return value;
      },
      set(v) {
        value = v || 'original';
        try {
          localStorage.setItem(key, value);
        } catch {}
      },
      // Vuelve a leer la carpeta de fondos (por si agregaste imágenes)
      async load() {
        try {
          files = (typeof api.getConsoleBackgrounds === 'function' && (await api.getConsoleBackgrounds(consoleId))) || [];
        } catch {
          files = [];
        }
        return files;
      },
      choices(games) {
        return [
          { value: 'original', label: 'Original' },
          ...files.map((f) => ({ value: `file:${f.file}`, label: f.name, group: 'files' })),
          ...(games || []).filter((g) => g.hero && g.heroIsReal).map((g) => ({ value: `game:${g.id}`, label: g.name, group: 'games' })),
        ];
      },
      url(games, v = value) {
        if (v.startsWith('file:')) {
          const f = files.find((x) => x.file === v.slice(5));
          return f ? f.url : null;
        }
        if (v.startsWith('game:')) {
          const g = (games || []).find((x) => x.id === v.slice(5));
          return g ? g.hero : null;
        }
        return null;
      },
      label(games, v = value) {
        const c = this.choices(games).find((x) => x.value === v);
        return c ? c.label : 'Original';
      },
      openFolder() {
        if (typeof api.open === 'function') api.open(`fondos:${consoleId}`);
      },
    };
  }

  // ---------- Menú de opciones (el mismo en las tres consolas, cada una lo dibuja a su manera) ----------
  // Cada opción: { id, type: 'action' | 'toggle' | 'choice', label, desc, value, options, closes, confirm }
  function optionValueText(it) {
    if (!it) return '';
    if (it.type === 'toggle') return it.value ? 'Activado' : 'Desactivado';
    if (it.type === 'choice') {
      const o = (it.options || []).find((x) => String(x.value) === String(it.value));
      return o ? o.short || o.label : '—';
    }
    return '';
  }

  // Siguiente valor al apretar Enter o ← → sobre una opción
  function optionNextValue(it, dir = 1) {
    if (it.type === 'toggle') return !it.value;
    const opts = it.options || [];
    if (!opts.length) return undefined;
    const i = opts.findIndex((x) => String(x.value) === String(it.value));
    return opts[(i + dir + opts.length) % opts.length].value;
  }

  // ---------- Música (Spotify, Apple Music, YouTube Music…) ----------
  // Lo que muestran las consolas. Con Spotify conectado (api: true) trae además el avance, la cola, etc.
  const SHUFFLE_LABEL = { off: 'En orden', on: 'Aleatorio', smart: 'Aleatorio inteligente' };
  const REPEAT_LABEL = { off: 'No', context: 'La lista', track: 'La canción' };
  function spotifyView(st) {
    st = st || {};
    const app = st.appName || 'Spotify';
    const base = { app, appId: st.app || 'spotify', on: false, cover: null, playing: false, api: false, queue: [], next: null };
    if (st.supported === false) return { ...base, title: app, artist: 'Disponible en Windows' };
    if (!st.running) {
      if (st.app === 'youtube') return { ...base, title: 'Radio de YouTube', artist: st.radio && st.radio.error ? st.radio.error : st.radio && st.radio.ytdlp === false ? 'Falta instalar yt-dlp' : 'Elige una playlist' };
      if (st.app === 'auto') return { ...base, title: 'No suena nada', artist: 'Pon música en cualquier app' };
      return { ...base, title: `${app} está cerrado`, artist: st.app === 'ytmusic' ? 'Ábrelo en el navegador' : 'Ábrelo para ver tu música' };
    }
    const queue = st.queue || [];
    const dev = st.device || null;
    return {
      ...base,
      on: true,
      title: st.title || (st.playing ? 'Reproduciendo' : 'En pausa'),
      artist: st.artist || '',
      album: st.album || '',
      cover: st.cover || null,
      playing: !!st.playing,
      api: !!st.hasApi,
      progressMs: st.progressMs || 0,
      durationMs: st.durationMs || 0,
      at: st.at || Date.now(),
      shuffle: st.smartShuffle ? 'smart' : st.shuffle ? 'on' : 'off',
      repeat: st.repeat || 'off',
      liked: st.liked == null ? null : !!st.liked,
      volume: dev && dev.volume != null ? dev.volume : null,
      canVolume: !!(dev && dev.canVolume !== false && dev.volume != null),
      device: dev ? dev.name : '',
      deviceType: dev ? dev.type : '',
      queue,
      next: queue[0] || null,
    };
  }
  function fmtTime(ms) {
    const t = Math.max(0, Math.floor((ms || 0) / 1000));
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  }
  // Barra de avance de la canción. Se mueve sola (ver el reloj de abajo) con los datos que lleva.
  function progressHtml(v, cls = '') {
    if (!v || !v.api || !v.durationMs) return '';
    const pos = Math.min(v.durationMs, v.progressMs + (v.playing ? Date.now() - v.at : 0));
    return `<div class="mp-prog ${cls}" data-mp data-p="${v.progressMs}" data-d="${v.durationMs}" data-at="${v.at}" data-play="${v.playing ? 1 : 0}">
      <span class="mp-cur">${fmtTime(pos)}</span><span class="mp-bar"><i style="width:${(pos / v.durationMs) * 100}%"></i></span><span class="mp-dur">${fmtTime(v.durationMs)}</span></div>`;
  }
  setInterval(() => {
    document.querySelectorAll('[data-mp]').forEach((el) => {
      const p = Number(el.dataset.p) || 0;
      const d = Number(el.dataset.d) || 0;
      if (!d) return;
      const pos = Math.min(d, p + (el.dataset.play === '1' ? Date.now() - Number(el.dataset.at) : 0));
      const cur = el.querySelector('.mp-cur');
      const bar = el.querySelector('.mp-bar i');
      if (cur) cur.textContent = fmtTime(pos);
      if (bar) bar.style.width = `${(pos / d) * 100}%`;
    });
  }, 500);
  // "Siguiente: Canción — Artista"
  function nextText(v) {
    return v && v.next ? `${v.next.title}${v.next.artist ? ` — ${v.next.artist}` : ''}` : '';
  }
  // Botones extra (con Spotify conectado; la letra, con cualquier canción sonando): { id, icon, label, value, on }
  function musicActions(v) {
    if (!v) return [];
    const letra = v.on && v.title ? [{ id: 'lyrics', icon: 'lyrics', label: 'Letra', value: '' }] : [];
    if (!v.api) return letra;
    const yt = v.appId === 'youtube';
    const out = [
      { id: 'shuffle', icon: v.shuffle === 'smart' ? 'smart' : 'shuffle', label: 'Orden', value: SHUFFLE_LABEL[v.shuffle], on: v.shuffle !== 'off' },
      { id: 'repeat', icon: v.repeat === 'track' ? 'repeat1' : 'repeat', label: 'Repetir', value: REPEAT_LABEL[v.repeat], on: v.repeat !== 'off' },
      ...(yt ? [] : [{ id: 'like', icon: v.liked ? 'heartOn' : 'heart', label: v.liked ? 'En tus Me gusta' : 'Me gusta', value: v.liked ? 'Sí' : 'No', on: !!v.liked }]),
    ];
    if (v.canVolume) out.push({ id: 'voldown', icon: 'volDown', label: 'Bajar volumen', value: `${v.volume} %` }, { id: 'volup', icon: 'volUp', label: 'Subir volumen', value: `${v.volume} %` });
    if (!yt) out.push({ id: 'device', icon: 'device', label: 'Dispositivo', value: v.device || '—' });
    out.push({ id: 'queue', icon: 'queue', label: 'Cola de reproducción', value: v.queue.length ? `${v.queue.length}` : '' }, yt ? { id: 'addqueue', icon: 'plus', label: 'Agregar a la cola', value: '' } : { id: 'playlists', icon: 'playlist', label: 'Playlists', value: '' }, ...letra);
    return out;
  }
  // Hace lo de un botón extra. toast: para avisar (por ejemplo, el aleatorio inteligente).
  async function musicRun(api, id, v, toast = () => {}) {
    const ctl = (cmd, arg) => (typeof api.spotifyControl === 'function' ? api.spotifyControl(cmd, arg) : Promise.resolve(null));
    let r = null;
    if (id === 'queue') return musicSheet('queue', api, { toast });
    if (id === 'device') return musicSheet('device', api, { toast });
    if (id === 'lyrics') return lyricsSheet(api);
    if (id === 'playlists') return playlistsSheet(api, { toast });
    if (id === 'addqueue') return playlistsSheet(api, { toast, focus: true });
    if (id === 'quick') return quickSheet(api, { toast });
    if (id === 'shuffle') {
      if (v && v.shuffle === 'smart') toast('El aleatorio inteligente se apaga desde Spotify; aquí se cambia entre Aleatorio y En orden.');
      r = await ctl('shuffle');
    } else if (id === 'repeat') r = await ctl('repeat');
    else if (id === 'like') r = await ctl('like');
    else if (id === 'volup') r = await ctl('volume', 10);
    else if (id === 'voldown') r = await ctl('volume', -10);
    if (r && r.ok === false && r.message) toast(r.message);
    return r;
  }

  // ---------- Ventanita de la cola y de los dispositivos (la misma para todas las consolas) ----------
  // Cada consola le da su color con variables CSS (--ms-bg, --ms-fg, --ms-acc…, en shell.css).
  let sheet = null;
  function musicSheet(kind, api, { toast = () => {} } = {}) {
    if (sheet) sheet.close();
    const host = document.getElementById('theme-root') || document.body;
    const el = document.createElement('div');
    el.className = `ms-overlay ms-${kind}`;
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon(kind === 'queue' ? 'queue' : 'device')}<span>${kind === 'queue' ? 'Cola de reproducción' : 'Dispositivos'}</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list"></div><div class="ms-foot">↑ ↓ elegir · Enter ${kind === 'queue' ? 'saltar a esa canción' : 'pasar la música ahí'} · Esc cerrar</div></div>`;
    host.appendChild(el);
    const list = el.querySelector('.ms-list');
    let rows = [];
    let sel = 0;
    let st = null;
    function paint() {
      if (kind === 'queue') {
        const v = spotifyView(st);
        rows = v.queue.map((t, i) => ({ cover: t.cover, title: t.title, sub: t.artist, tag: i === 0 ? 'Siguiente' : t.added ? 'Agregada' : '', run: () => run('skipto', i, `Saltando a "${t.title}"…`) }));
        const now = v.on ? `<div class="ms-now">${v.cover ? `<span class="ms-cov" style="background-image:url('${escapeHtml(v.cover)}')"></span>` : `<span class="ms-cov">${npIcon('music')}</span>`}<span class="ms-tx"><small>Sonando ahora</small><b>${escapeHtml(v.title)}</b><em>${escapeHtml(v.artist)}</em></span></div>` : '';
        list.innerHTML = now + (rows.length ? rows.map((r, i) => rowHtml(r, i)).join('') : `<div class="ms-empty">${v.api ? 'No hay canciones en la cola.' : 'Conecta Spotify para ver la cola.'}</div>`);
      } else {
        list.innerHTML = rows.length ? rows.map((r, i) => rowHtml(r, i)).join('') : '<div class="ms-empty">Buscando dispositivos… Si no aparece, abre Spotify en él.</div>';
      }
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i), false));
        b.addEventListener('click', () => rows[Number(b.dataset.i)] && rows[Number(b.dataset.i)].run());
      });
      setSel(Math.min(sel, Math.max(0, rows.length - 1)), false);
    }
    function rowHtml(r, i) {
      return `<button class="ms-row${r.on ? ' on' : ''}" data-i="${i}">${r.cover !== undefined ? `<span class="ms-cov"${r.cover ? ` style="background-image:url('${escapeHtml(r.cover)}')"` : ''}>${r.cover ? '' : npIcon(r.icon || 'music')}</span>` : `<span class="ms-cov ic">${npIcon(r.icon || 'device')}</span>`}<span class="ms-tx"><b>${escapeHtml(r.title)}</b><em>${escapeHtml(r.sub || '')}</em></span>${r.tag ? `<span class="ms-tag">${escapeHtml(r.tag)}</span>` : ''}</button>`;
    }
    function setSel(i, scroll = true) {
      if (!rows.length) return;
      sel = Math.max(0, Math.min(rows.length - 1, i));
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
      const b = list.querySelector(`.ms-row[data-i="${sel}"]`);
      if (b && scroll) b.scrollIntoView({ block: 'nearest' });
    }
    async function run(cmd, arg, msg) {
      if (msg) toast(msg);
      const r = typeof api.spotifyControl === 'function' ? await api.spotifyControl(cmd, arg) : null;
      if (r && r.ok === false && r.message) toast(r.message);
      close();
    }
    const DEV_ICON = { Computer: 'device', Smartphone: 'phone', Speaker: 'speaker', TV: 'tv' };
    async function loadDevices() {
      const devs = (typeof api.spotifyDevices === 'function' ? await api.spotifyDevices() : []) || [];
      rows = devs.map((d) => ({ icon: DEV_ICON[d.type] || 'speaker', title: d.name, sub: d.active ? 'Sonando aquí' : d.type === 'Smartphone' ? 'Teléfono' : d.type === 'Computer' ? 'Computador' : d.type || '', on: d.active, run: () => (d.active ? close() : run('device', d.id, `Pasando la música a ${d.name}…`)) }));
      sel = Math.max(0, rows.findIndex((r) => r.on));
      paint();
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (k === 'ArrowDown') setSel(sel + 1);
      else if (k === 'ArrowUp') setSel(sel - 1);
      else if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        if (rows[sel]) rows[sel].run();
      } else if (k === 'Escape' || k === 'Backspace') {
        e.preventDefault();
        close();
      }
    }
    const off = typeof api.onSpotify === 'function' && kind === 'queue' ? api.onSpotify((s) => ((st = s), paint())) : null;
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      if (off) off();
      if (kind === 'queue' && typeof api.spotifyWatch === 'function') api.spotifyWatch(false);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    if (kind === 'queue') {
      paint();
      // mientras está abierta, la cola se mantiene al día
      if (typeof api.spotifyWatch === 'function') api.spotifyWatch(true).then((s) => s && ((st = s), paint()));
    } else {
      paint();
      loadDevices();
    }
    return sheet;
  }

  // ---------- Playlists y "Agregar a la cola" ----------
  // La misma ventanita de la cola (cada consola le da su estilo con --ms-…).
  // - Spotify: tus playlists (Enter pone una a sonar).
  // - YouTube (src/radio.js), como un bot de Discord: arriba un cuadro para pegar el enlace de un video o de una playlist,
  //   o escribir el nombre de una canción (salen los resultados y eliges). Lo que agregas va a la cola y suena antes que la
  //   playlist; si no suena nada, empieza al tiro. Debajo, tus playlists guardadas (Supr quita la marcada).
  // focus: true = el cursor parte en el cuadro (botón "Agregar a la cola")
  function playlistsSheet(api, { toast = () => {}, focus = false } = {}) {
    if (sheet) sheet.close();
    const host = sheetHost();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-playlists';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('playlist')}<span class="ms-pl-title">Playlists</span><button class="ms-x">${npIcon('close')}</button></div>
      <div class="ms-add" hidden><label class="ms-input">${npIcon('plus')}<input type="text" spellcheck="false" autocomplete="off" placeholder="Pega el enlace de un video o escribe una canción" /></label><div class="ms-estado"></div></div>
      <div class="ms-list"><div class="ms-empty">Cargando…</div></div><div class="ms-foot"></div></div>`;
    host.appendChild(el);
    const list = el.querySelector('.ms-list');
    const foot = el.querySelector('.ms-foot');
    const add = el.querySelector('.ms-add');
    const input = add.querySelector('input');
    const estado = add.querySelector('.ms-estado');
    let rows = [];
    let sel = 0;
    let data = null;
    let results = null; // resultados de una búsqueda por nombre (YouTube)
    let busy = false;
    const call = (fn, ...a) => (typeof api[fn] === 'function' ? api[fn](...a) : Promise.resolve(null));
    const yt = () => data && data.app === 'youtube';
    const dur = (s) => (s ? fmtTime(s * 1000) : '');
    function aviso(text, ok = true) {
      estado.textContent = text || '';
      estado.classList.toggle('bad', !ok);
    }
    function paint() {
      const youtube = yt();
      add.hidden = !youtube || data.status === 'no-ytdlp';
      el.querySelector('.ms-pl-title').textContent = youtube ? 'YouTube' : 'Playlists';
      if (results) {
        rows = results.map((it) => ({ cover: `https://i.ytimg.com/vi/${it.id}/hqdefault.jpg`, title: it.title, sub: [it.channel, dur(it.duration)].filter(Boolean).join(' · '), run: () => enqueue([it], it.title) }));
      } else {
        rows = ((data && data.items) || []).map((pl) => ({
          cover: pl.cover || null,
          icon: 'playlist',
          title: pl.title,
          sub: [pl.count != null ? `${pl.count} ${pl.count === 1 ? 'canción' : 'canciones'}` : '', pl.owner || ''].filter(Boolean).join(' · '),
          tag: pl.current ? 'Sonando' : '',
          id: pl.id,
          run: () => play(pl),
        }));
        if (youtube) rows.push({ icon: 'plus', title: 'Guardar una playlist', sub: 'Para elegirla después desde aquí', run: () => (close(), call('open', 'setup-youtube')) });
        if (data && data.status === 'no-ytdlp') rows.push({ icon: 'plus', title: 'Cómo instalar yt-dlp', sub: 'Los pasos, con un botón que lo hace por ti', run: () => (close(), call('open', 'setup-youtube')) });
      }
      const msg = results
        ? ''
        : !data
          ? 'Cargando…'
          : {
              'no-ytdlp': 'Falta instalar yt-dlp para la Radio de YouTube.',
              off: 'Conecta Spotify (Ajustes → Cuentas) para ver tus playlists.',
              reauth: 'Para ver tus playlists, vuelve a conectar Spotify una vez (Ajustes → Cuentas → Spotify → Volver a conectar).',
              unsupported: 'Las playlists se eligen con Spotify o con YouTube (Ajustes → Sonido → App de música).',
              error: `No se pudieron cargar tus playlists${data.message ? `: ${data.message}` : '.'}`,
            }[data.status] || (data.status === 'ok' && !(data.items || []).length && !youtube ? 'No tienes playlists en Spotify.' : '');
      const head = results ? `<div class="ms-sub">Resultados</div>` : youtube && (data.items || []).length ? '<div class="ms-sub">Tus playlists</div>' : '';
      list.innerHTML = (msg ? `<div class="ms-empty">${escapeHtml(msg)}</div>` : '') + head + rows.map(rowHtml).join('');
      foot.textContent = results ? '↑ ↓ elegir · Enter agregar a la cola · Esc volver' : youtube ? 'Enter en el cuadro: agregar · ↑ ↓ elegir · Enter tocar · Supr quitar · Esc cerrar' : '↑ ↓ elegir · Enter tocar · Esc cerrar';
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i), false));
        b.addEventListener('click', () => rows[Number(b.dataset.i)] && rows[Number(b.dataset.i)].run());
      });
      setSel(Math.min(sel, Math.max(0, rows.length - 1)), false);
    }
    function rowHtml(r, i) {
      const cov = r.cover ? `<span class="ms-cov" style="background-image:url('${escapeHtml(r.cover)}')"></span>` : `<span class="ms-cov ic">${npIcon(r.icon)}</span>`;
      return `<button class="ms-row${r.tag ? ' on' : ''}" data-i="${i}">${cov}<span class="ms-tx"><b>${escapeHtml(r.title)}</b><em>${escapeHtml(r.sub || '')}</em></span>${r.tag ? `<span class="ms-tag">${escapeHtml(r.tag)}</span>` : ''}</button>`;
    }
    function setSel(i, scroll = true) {
      if (!rows.length) return;
      sel = Math.max(0, Math.min(rows.length - 1, i));
      const enInput = document.activeElement === input;
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', !enInput && Number(b.dataset.i) === sel));
      const b = list.querySelector(`.ms-row[data-i="${sel}"]`);
      if (b && scroll) b.scrollIntoView({ block: 'nearest' });
    }
    async function play(pl) {
      toast(`Poniendo "${pl.title}"…`);
      close();
      const r = await call('playPlaylist', pl.id);
      if (r && r.ok === false && r.message) toast(r.message);
    }
    // Lo que pegaste o escribiste: un video o una playlist se agregan; un nombre muestra los resultados
    async function submit() {
      const text = input.value.trim();
      if (!text || busy) return;
      busy = true;
      aviso(/^https?:/i.test(text) ? 'Leyendo el enlace…' : `Buscando "${text}"…`);
      const r = (await call('radioResolve', text)) || { ok: false, message: 'No se pudo.' };
      busy = false;
      if (closed) return;
      if (!r.ok) return aviso(r.message, false);
      if (r.kind === 'search') {
        results = r.items;
        sel = 0;
        aviso('');
        input.blur();
        paint();
        return;
      }
      input.value = '';
      enqueue(r.items, r.kind === 'playlist' ? `${r.items.length} canciones de "${r.title}"` : r.items[0].title);
    }
    async function enqueue(items, que) {
      const r = (await call('radioEnqueue', items)) || { ok: false };
      if (closed) return;
      if (!r.ok) return aviso(r.message || 'No se pudo agregar.', false);
      aviso(r.started ? `Suena: ${que}` : `Se agregó a la cola: ${que}`);
      toast(r.started ? `Suena: ${que}` : `Se agregó a la cola: ${que}`);
      if (results) {
        results = null;
        paint();
        input.focus();
        setSel(sel);
      }
    }
    async function quitar() {
      const r = rows[sel];
      if (results || !r || !r.id || !yt()) return;
      await call('removeYoutubePlaylist', r.id);
      toast(`Se quitó "${r.title}"`);
      load();
    }
    async function load() {
      data = (await call('getPlaylists')) || { status: 'error', items: [] };
      if (closed) return;
      paint();
      if (yt() && !add.hidden && (focus || !(data.items || []).length)) {
        input.focus();
        setSel(sel);
      }
    }
    function key(e) {
      e.stopImmediatePropagation(); // las teclas son solo de esta ventanita (también las letras del cuadro)
      const k = e.key;
      if (document.activeElement === input || e.target === input) {
        if (k === 'Enter') {
          e.preventDefault();
          submit();
        } else if (k === 'ArrowDown' && rows.length) {
          e.preventDefault();
          input.blur();
          setSel(0);
        } else if (k === 'Escape') {
          e.preventDefault();
          close();
        }
        return;
      }
      if (k === 'ArrowDown') setSel(sel + 1);
      else if (k === 'ArrowUp') {
        if (sel === 0 && !add.hidden) {
          input.focus();
          setSel(sel);
        } else setSel(sel - 1);
      } else if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        if (rows[sel]) rows[sel].run();
      } else if (k === 'Delete') quitar();
      else if (k === 'Escape' || k === 'Backspace') {
        e.preventDefault();
        if (results) {
          results = null;
          paint();
        } else close();
      }
    }
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    input.addEventListener('focus', () => setSel(sel, false));
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    load();
    return sheet;
  }

  // ---------- Buscar juego y Juego al azar (la misma ventanita de la cola; cada consola le da su estilo con --ms-…) ----------
  // Arriba el cuadro para escribir; abajo "Juego al azar" y todos los juegos por nombre (con lo escrito, los que calzan).
  // Con el control no se escribe: ↑ ↓ recorre la lista entera. games(): la lista de la consola; open(g): lo que hace la
  // consola al elegir un juego (su ficha o su canal, nunca lo abre directo).
  const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function gameFinder(api, { games = () => [], open = () => {}, toast = () => {} } = {}) {
    if (sheet) sheet.close();
    const host = sheetHost();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-buscar';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('search')}<span>Buscar un juego</span><button class="ms-x">${npIcon('close')}</button></div>
      <div class="ms-add"><label class="ms-input">${npIcon('search')}<input type="text" spellcheck="false" autocomplete="off" placeholder="Escribe el nombre" /></label></div>
      <div class="ms-list"></div><div class="ms-foot">Escribe para buscar · ↑ ↓ elegir · Enter abrir · Esc cerrar</div></div>`;
    host.appendChild(el);
    const list = el.querySelector('.ms-list');
    const input = el.querySelector('input');
    let rows = [];
    let sel = 0;
    const todos = () => (games() || []).filter((g) => g && g.name);
    function azar() {
      const lista = todos();
      if (!lista.length) return;
      const g = lista[Math.floor(Math.random() * lista.length)];
      close();
      toast(`Juego al azar: ${g.name}`);
      open(g);
    }
    function paint() {
      const q = sinTildes(input.value.trim());
      let lista = todos().sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
      if (q) {
        lista = lista.filter((g) => sinTildes(g.name).includes(q));
        // primero los que empiezan con lo escrito
        lista.sort((a, b) => Number(!sinTildes(a.name).startsWith(q)) - Number(!sinTildes(b.name).startsWith(q)));
      }
      rows = lista.map((g) => ({ game: g, title: g.name, sub: playLine(g) || 'Sin jugar todavía', run: () => (close(), open(g)) }));
      if (!q && rows.length) rows.unshift({ icon: 'dice', title: 'Juego al azar', sub: 'Elige uno por ti', run: azar });
      list.innerHTML = rows.length ? rows.map(rowHtml).join('') : `<div class="ms-empty">${q ? `Ningún juego se llama "${escapeHtml(input.value.trim())}".` : 'Todavía no hay juegos.'}</div>`;
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i), false));
        b.addEventListener('click', () => rows[Number(b.dataset.i)] && rows[Number(b.dataset.i)].run());
      });
      setSel(0);
    }
    function rowHtml(r, i) {
      const g = r.game;
      const art = g && ((!g.tileIsVideo && g.tile) || g.header || g.hero);
      const cov = g ? `<span class="ms-cov game"${art ? ` style="background-image:url('${escapeHtml(art)}')"` : ''}>${art ? '' : `<b>${escapeHtml(g.name.charAt(0))}</b>`}</span>` : `<span class="ms-cov ic">${npIcon(r.icon)}</span>`;
      return `<button class="ms-row" data-i="${i}"${g ? ` data-game-id="${escapeHtml(g.id)}"` : ''}>${cov}<span class="ms-tx"><b>${escapeHtml(r.title)}</b><em>${escapeHtml(r.sub || '')}</em></span></button>`;
    }
    function setSel(i, scroll = true) {
      if (!rows.length) return;
      sel = Math.max(0, Math.min(rows.length - 1, i));
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
      const b = list.querySelector(`.ms-row[data-i="${sel}"]`);
      if (b && scroll) b.scrollIntoView({ block: 'nearest' });
    }
    function key(e) {
      e.stopImmediatePropagation(); // las teclas son solo de esta ventanita (también las letras del cuadro)
      const k = e.key;
      const enCuadro = document.activeElement === input || e.target === input;
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        e.preventDefault();
        setSel(sel + (k === 'ArrowDown' ? 1 : -1));
      } else if (k === 'PageDown' || k === 'PageUp') {
        e.preventDefault();
        setSel(sel + (k === 'PageDown' ? 6 : -6));
      } else if (k === 'Enter') {
        e.preventDefault();
        if (rows[sel]) rows[sel].run();
      } else if (k === 'Escape' || (k === 'Backspace' && !input.value)) {
        e.preventDefault();
        close();
      } else if (!enCuadro && k.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        // una letra con el cuadro sin el cursor (se hizo clic en la lista): va al cuadro igual
        e.preventDefault();
        input.value += k;
        input.focus();
        paint();
      } else if (!enCuadro && k === 'Backspace') {
        e.preventDefault();
        input.value = input.value.slice(0, -1);
        paint();
      }
    }
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    input.addEventListener('input', paint);
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    paint();
    setTimeout(() => !closed && input.focus(), 0);
    return sheet;
  }
  // Un juego al azar de la lista, sin abrir la ventanita (los temas que ya tienen su propio botón de azar no lo usan)
  function randomGame(list) {
    const l = (list || []).filter((g) => g && g.name);
    return l.length ? l[Math.floor(Math.random() * l.length)] : null;
  }

  // ---------- Ventana de la letra (la misma ventanita de la cola: cada consola le da su estilo con --ms-…) ----------
  // La letra sale de LRCLIB (src/letras.js, api.getLyrics). Si viene sincronizada (y está el avance de la API de Spotify),
  // se marca la línea que se canta y la lista la sigue; con ↑ ↓ o la rueda se mira el resto, y a los 4 s vuelve sola a la
  // línea actual. Al cambiar de canción se carga la nueva.
  const LYRICS_AHEAD_MS = 300; // la línea se marca un pelín antes de cantarse (así alcanzas a leerla)
  function lyricsLine(lines, pos) {
    let i = -1;
    for (let k = 0; k < lines.length && lines[k].t <= pos; k++) i = k;
    return i;
  }
  function lyricsSheet(api) {
    if (sheet) sheet.close();
    const host = document.getElementById('theme-root') || document.body;
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-lyrics';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('lyrics')}<span class="ly-song">Letra</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list ly-list"></div><div class="ms-foot">↑ ↓ mirar la letra · Esc cerrar</div></div>`;
    host.appendChild(el);
    const list = el.querySelector('.ly-list');
    const song = el.querySelector('.ly-song');
    let st = null;
    let songKey = null;
    let lines = null; // [{ t, text }] si viene sincronizada
    let cur = -1;
    let manualUntil = 0; // hasta cuándo se respeta lo que moviste tú
    let followed = true;
    let closed = false;

    function message(text) {
      lines = null;
      cur = -1;
      list.classList.remove('synced');
      list.innerHTML = `<div class="ms-empty">${escapeHtml(text)}</div>`;
    }
    async function load() {
      const v = spotifyView(st);
      const key = v.on ? `${v.title}\u0000${v.artist}` : '';
      if (key === songKey) return;
      songKey = key;
      song.innerHTML = v.on ? `<b>${escapeHtml(v.title)}</b><em>${escapeHtml(v.artist)}</em>` : 'Letra';
      if (!v.on || !v.title) return message('No hay nada sonando.');
      message('Buscando la letra…');
      const r = typeof api.getLyrics === 'function' ? await api.getLyrics({ title: v.title, artist: v.artist, album: v.album, durationMs: v.durationMs }).catch(() => null) : null;
      if (closed || key !== songKey) return; // cambió la canción mientras se buscaba
      if (!r || r.status === 'error') return message((r && r.message) || 'No se pudo cargar la letra.');
      if (r.status === 'instrumental') return message('Canción instrumental: no tiene letra.');
      if (r.status !== 'ok') return message('No hay letra para esta canción.');
      lines = r.synced || null;
      const rows = lines ? lines.map((l) => l.text) : String(r.plain || '').split(/\r?\n/);
      list.classList.toggle('synced', !!lines);
      list.innerHTML = rows.map((t, i) => `<p class="ly-l${t ? '' : ' gap'}" data-i="${i}">${t ? escapeHtml(t) : lines ? '♪' : ''}</p>`).join('');
      list.scrollTop = 0;
      cur = -1;
      followed = true;
      tick();
    }
    function follow(p) {
      list.scrollTo({ top: p.offsetTop - list.clientHeight / 2 + p.offsetHeight / 2, behavior: 'smooth' });
      followed = true;
    }
    function tick() {
      if (!lines) return;
      const v = spotifyView(st);
      if (!v.api || !v.durationMs) return; // sin el avance de la canción no se puede seguir: queda como letra normal
      const i = lyricsLine(lines, v.progressMs + (v.playing ? Date.now() - v.at : 0) + LYRICS_AHEAD_MS);
      const manual = Date.now() < manualUntil;
      if (i !== cur) {
        cur = i;
        list.querySelectorAll('.ly-l.on').forEach((p) => p.classList.remove('on'));
        list.querySelectorAll('.ly-l').forEach((p) => p.classList.toggle('past', Number(p.dataset.i) < i));
        const p = list.querySelector(`.ly-l[data-i="${i}"]`);
        if (p) p.classList.add('on');
        followed = false;
      }
      if (!followed && !manual) {
        const p = list.querySelector(`.ly-l[data-i="${cur}"]`);
        if (p) follow(p);
        else followed = true;
      }
    }
    const timer = setInterval(tick, 200);
    function scrollBy(dy) {
      list.scrollBy({ top: dy, behavior: 'smooth' });
      manualUntil = Date.now() + 4000;
      followed = false;
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (k === 'ArrowDown') scrollBy(120);
      else if (k === 'ArrowUp') scrollBy(-120);
      else if (k === 'PageDown') scrollBy(500);
      else if (k === 'PageUp') scrollBy(-500);
      else if (k === 'Escape' || k === 'Backspace' || k === 'Enter') {
        e.preventDefault();
        close();
      }
    }
    list.addEventListener('wheel', () => ((manualUntil = Date.now() + 4000), (followed = false)), { passive: true });
    const off = typeof api.onSpotify === 'function' ? api.onSpotify((s) => ((st = s), load())) : null;
    function close() {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      window.removeEventListener('keydown', key, true);
      if (off) off();
      if (typeof api.spotifyWatch === 'function') api.spotifyWatch(false);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    message('Buscando la letra…');
    if (typeof api.spotifyWatch === 'function') api.spotifyWatch(true).then((s) => s && !closed && ((st = s), load()));
    return sheet;
  }

  // ---------- Ventanita de los atajos de la barra de música (Ajustes → Sonido; la barra es src/barra-musica.js) ----------
  // La misma ventanita de la cola (colores --ms-… de cada consola). ↑ ↓ elegir, Enter cambiar (se aprieta la combinación
  // nueva), Supr el de por defecto, Esc cerrar. También se abre desde el menú principal (sin consola).
  const KEY_NAMES = { Control: 'Ctrl', Space: 'Espacio', Up: '↑', Down: '↓', Left: '←', Right: '→', PageUp: 'RePág', PageDown: 'AvPág', Home: 'Inicio', End: 'Fin', Insert: 'Insert', Delete: 'Supr' };
  const accelText = (acc) =>
    String(acc || '')
      .split('+')
      .map((p) => KEY_NAMES[p] || p)
      .join(' + ');
  // La tecla apretada como atajo de Electron ("Control+Alt+M"); null si falta Ctrl/Alt/Shift o la tecla no sirve
  const KEY_CODES = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Space: 'Space', PageUp: 'PageUp', PageDown: 'PageDown', Home: 'Home', End: 'End', Insert: 'Insert', Delete: 'Delete' };
  function keyAccel(e) {
    const c = String(e.code || '');
    const key = /^Key[A-Z]$/.test(c) ? c.slice(3) : /^Digit\d$/.test(c) ? c.slice(5) : /^F([1-9]|1\d|2[0-4])$/.test(c) ? c : KEY_CODES[c];
    const mods = [e.ctrlKey && 'Control', e.altKey && 'Alt', e.shiftKey && 'Shift'].filter(Boolean);
    return key && mods.length ? [...mods, key].join('+') : null;
  }
  // Dónde va una ventanita que también se abre desde el menú principal: la consola abierta o, si no hay, el menú
  function sheetHost() {
    const themeRoot = document.getElementById('theme-root');
    const selector = document.getElementById('selector');
    return themeRoot && themeRoot.hidden && selector && !selector.hidden ? selector : themeRoot || document.body;
  }
  function hotkeysSheet(api) {
    if (sheet) sheet.close();
    const host = sheetHost();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-keys';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('music')}<span>Atajos de la barra de música</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list"></div><div class="ms-foot"></div></div>`;
    host.appendChild(el);
    const list = el.querySelector('.ms-list');
    const foot = el.querySelector('.ms-foot');
    let data = { keys: {}, defaults: {}, actions: [] };
    let sel = 0;
    let capturing = null; // la acción a la que le estás poniendo atajo
    let msg = '';
    let closed = false;
    const HELP = 'Funcionan con el juego abierto · ↑ ↓ elegir · Enter cambiar · Supr el de por defecto · Esc cerrar';

    function paint() {
      list.innerHTML = data.actions
        .map((a, i) => {
          const acc = data.keys[a.id];
          const busy = (data.busy || []).includes(a.id);
          const sub = capturing === a.id ? 'Aprieta la combinación nueva (con Ctrl o Alt)… Esc cancela' : busy ? 'Lo usa otro programa: no va a funcionar, cámbialo' : acc === data.defaults[a.id] ? 'Por defecto' : 'Cambiado';
          return `<button class="ms-row${i === sel ? ' sel' : ''}${capturing === a.id ? ' on' : ''}${busy ? ' busy' : ''}" data-i="${i}"><span class="ms-tx"><b>${escapeHtml(a.label)}</b><em>${escapeHtml(sub)}</em></span><span class="ms-tag">${escapeHtml(accelText(acc))}</span></button>`;
        })
        .join('');
      foot.textContent = msg || HELP;
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => !capturing && setSel(Number(b.dataset.i), false));
        b.addEventListener('click', () => (setSel(Number(b.dataset.i), false), startCapture()));
      });
    }
    function setSel(i, scroll = true) {
      sel = Math.max(0, Math.min(data.actions.length - 1, i));
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
      const b = list.querySelector(`.ms-row[data-i="${sel}"]`);
      if (b && scroll) b.scrollIntoView({ block: 'nearest' });
    }
    function startCapture() {
      const a = data.actions[sel];
      if (!a) return;
      capturing = a.id;
      msg = '';
      if (typeof api.musicBarCapture === 'function') api.musicBarCapture(true); // que Windows no se coma la combinación
      paint();
    }
    function stopCapture() {
      if (!capturing) return;
      capturing = null;
      if (typeof api.musicBarCapture === 'function') api.musicBarCapture(false);
    }
    async function save(id, acc) {
      const r = typeof api.setMusicBarKey === 'function' ? await api.setMusicBarKey(id, acc) : null;
      stopCapture();
      if (r && r.ok) {
        data.keys = r.keys;
        data.busy = (data.busy || []).filter((x) => x !== id);
        msg = '';
      } else msg = (r && r.message) || 'No se pudo guardar el atajo';
      if (!closed) paint();
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (capturing) {
        e.preventDefault();
        if (k === 'Escape') return (stopCapture(), paint());
        if (['Control', 'Alt', 'Shift', 'Meta', 'AltGraph'].includes(k)) return; // todavía falta la tecla
        const acc = keyAccel(e);
        if (acc) return save(capturing, acc);
        msg = 'Usa Ctrl o Alt junto con una letra, un número, una flecha o una tecla F';
        foot.textContent = msg;
        return;
      }
      if (k === 'ArrowDown') setSel(sel + 1);
      else if (k === 'ArrowUp') setSel(sel - 1);
      else if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        startCapture();
      } else if (k === 'Delete') {
        const a = data.actions[sel];
        if (a) save(a.id, null);
      } else if (k === 'Escape' || k === 'Backspace') {
        e.preventDefault();
        close();
      }
    }
    function close() {
      if (closed) return;
      closed = true;
      stopCapture();
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    foot.textContent = HELP;
    if (typeof api.getMusicBarKeys === 'function')
      api.getMusicBarKeys().then((d) => {
        if (closed || !d) return;
        data = d;
        paint();
      });
    return sheet;
  }

  // ---------- Ventanita "Opciones de la barra de música" (Ajustes → Sonido) ----------
  // Lugar y tamaño (← → para cambiar; la barra aparece un momento donde va a quedar), moverla a mano y los atajos.
  function musicBarSheet(api) {
    if (sheet) sheet.close();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-bar';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('music')}<span>Barra de música</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list"></div><div class="ms-foot">← → cambiar · Enter elegir · Esc cerrar · La barra aparece un momento donde va a quedar</div></div>`;
    sheetHost().appendChild(el);
    const list = el.querySelector('.ms-list');
    let st = null;
    let sel = 0;
    let closed = false;
    const label = (arr, id) => (arr.find((x) => x.id === id) || {}).label || '';
    const rows = () => [
      ...(st.whens ? [{ id: 'when', title: 'Cuándo sale', sub: 'Siempre (encima de lo que estés viendo) o solo mientras juegas', value: label(st.whens, st.when), list: st.whens, cur: st.when }] : []),
      { id: 'pos', title: 'Lugar', sub: 'Arriba o abajo, a la izquierda, al centro o a la derecha', value: label(st.positions, st.pos), list: st.positions, cur: st.pos },
      { id: 'size', title: 'Tamaño', sub: 'Chica, normal o grande', value: label(st.sizes, st.size), list: st.sizes, cur: st.size },
      { id: 'move', title: 'Moverla a mano', sub: 'Aparece en la pantalla del juego: arrástrala o muévela con las flechas', run: () => (close(), typeof api.musicBarMove === 'function' && api.musicBarMove()) },
      { id: 'keys', title: 'Atajos', sub: 'Mostrar, letra, pausa, siguiente, anterior y me gusta', run: () => hotkeysSheet(api) },
    ];
    function paint() {
      if (!st) return;
      list.innerHTML = rows()
        .map((r, i) => `<button class="ms-row${i === sel ? ' sel' : ''}" data-i="${i}"><span class="ms-tx"><b>${escapeHtml(r.title)}</b><em>${escapeHtml(r.sub)}</em></span>${r.value ? `<span class="ms-tag">‹ ${escapeHtml(r.value)} ›</span>` : ''}</button>`)
        .join('');
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i)));
        b.addEventListener('click', () => (setSel(Number(b.dataset.i)), act(1)));
      });
    }
    function setSel(i) {
      sel = Math.max(0, Math.min(rows().length - 1, i));
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
    }
    async function act(dir) {
      const r = rows()[sel];
      if (!r) return;
      if (r.run) return dir === 1 ? r.run() : undefined;
      const i = r.list.findIndex((x) => x.id === r.cur);
      const next = r.list[(i + dir + r.list.length) % r.list.length];
      if (typeof api.setMusicBar === 'function') st = (await api.setMusicBar(r.id, next.id)) || st;
      if (!closed) paint();
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (k === 'ArrowDown') setSel(sel + 1);
      else if (k === 'ArrowUp') setSel(sel - 1);
      else if (k === 'ArrowRight') act(1);
      else if (k === 'ArrowLeft') act(-1);
      else if (k === 'Enter' || k === ' ') (e.preventDefault(), act(1));
      else if (k === 'Escape' || k === 'Backspace') (e.preventDefault(), close());
    }
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    if (typeof api.getMusicBar === 'function') api.getMusicBar().then((d) => d && !closed && ((st = d), paint()));
    return sheet;
  }

  // ---------- Capturas de Steam de un juego (como el Álbum de la Switch o las capturas de PS4 / Xbox One) ----------
  // Las que sacas con F12 en Steam. Cuadrícula con las más nuevas primero; Enter la ve grande (← → pasa a la otra), Esc
  // vuelve. Se abre desde las opciones del juego de cada consola, el clic derecho, el editor (□ / I) o la tecla F.
  // g = { id, name } (un juego de la lista).
  const SHOTS_COLS = 4;
  function screenshotsSheet(g, api = window.nostalhub || window.mockNostalHub) {
    if (!g || !api) return null;
    if (sheet) sheet.close();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-shots';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('image')}<span>Capturas · ${escapeHtml(g.name)}</span><button class="ms-shots-dir">Abrir carpeta</button><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list"><div class="ms-empty">Cargando…</div></div><div class="ms-foot">Flechas elegir · Enter ver grande · Esc cerrar</div><div class="ms-shots-big" hidden><img alt="" /><div class="ms-shots-cap"></div></div></div>`;
    sheetHost().appendChild(el);
    const list = el.querySelector('.ms-list');
    const big = el.querySelector('.ms-shots-big');
    let shots = null;
    let sel = 0;
    let closed = false;
    const fecha = (t) => (t ? new Date(t).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
    function paint() {
      if (!shots) return;
      if (!shots.length) {
        list.innerHTML = `<div class="ms-empty">Todavía no hay capturas de este juego.<br>Mientras juegas, aprieta F12 (la tecla de Steam) para sacar una.</div>`;
        return;
      }
      list.innerHTML = `<div class="ms-shots-grid">${shots
        .map((s, i) => `<button class="ms-shot${i === sel ? ' sel' : ''}" data-i="${i}" style="background-image:url('${escapeHtml(s.thumb || s.url)}')" title="${escapeHtml(fecha(s.time))}"></button>`)
        .join('')}</div>`;
      list.querySelectorAll('.ms-shot').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i), false));
        b.addEventListener('click', () => (setSel(Number(b.dataset.i)), ver(true)));
      });
    }
    function setSel(i, scroll = true) {
      if (!shots || !shots.length) return;
      sel = Math.max(0, Math.min(shots.length - 1, i));
      list.querySelectorAll('.ms-shot').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
      const b = list.querySelector('.ms-shot.sel');
      if (b && scroll) b.scrollIntoView({ block: 'nearest' });
      if (!big.hidden) ver(true);
    }
    function ver(on) {
      const s = shots && shots[sel];
      big.hidden = !on || !s;
      if (big.hidden) return;
      big.querySelector('img').src = s.url;
      big.querySelector('.ms-shots-cap').textContent = `${sel + 1} de ${shots.length}${s.time ? ` · ${fecha(s.time)}` : ''}`;
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      const grande = !big.hidden;
      if (k === 'ArrowRight') setSel(sel + 1);
      else if (k === 'ArrowLeft') setSel(sel - 1);
      else if (k === 'ArrowDown' && !grande) setSel(sel + SHOTS_COLS);
      else if (k === 'ArrowUp' && !grande) setSel(sel - SHOTS_COLS);
      else if (k === 'Enter' || k === ' ') (e.preventDefault(), ver(!grande));
      else if (k === 'Escape' || k === 'Backspace') (e.preventDefault(), grande ? ver(false) : close());
      else return;
      e.preventDefault();
    }
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    big.addEventListener('click', () => ver(false));
    el.querySelector('.ms-x').addEventListener('click', close);
    el.querySelector('.ms-shots-dir').addEventListener('click', () => typeof api.openScreenshotsFolder === 'function' && api.openScreenshotsFolder(g.id));
    sheet = { el, close };
    Promise.resolve(typeof api.getScreenshots === 'function' ? api.getScreenshots(g.id) : null).then((r) => {
      shots = (r && r.list) || [];
      if (!closed) paint();
    });
    return sheet;
  }

  // ---------- Ventanita "Novedades" (al abrir una versión nueva) ----------
  // n = { version, notas, url }: las notas del Release de GitHub (Markdown sencillo: títulos #, listas - y **negrita**).
  function newsHtml(notas) {
    const linea = (t) => escapeHtml(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    let html = '';
    let lista = false;
    for (const raw of String(notas || '').split(/\r?\n/)) {
      const l = raw.trim();
      const item = l.match(/^[-*]\s+(.*)/);
      if (item && !lista) (html += '<ul>'), (lista = true);
      if (!item && lista) (html += '</ul>'), (lista = false);
      if (item) html += `<li>${linea(item[1])}</li>`;
      else if (/^#+\s/.test(l)) html += `<h3>${linea(l.replace(/^#+\s*/, ''))}</h3>`;
      else if (l) html += `<p>${linea(l)}</p>`;
    }
    return html + (lista ? '</ul>' : '');
  }
  function newsSheet(api, n = {}) {
    if (sheet) sheet.close();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-news';
    const cuerpo = n.notas ? newsHtml(n.notas) : `<p>NostalHub se actualizó a la versión ${escapeHtml(n.version || '')}.</p>`;
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('plus')}<span>Novedades de la versión ${escapeHtml(n.version || '')}</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list ms-news-body">${cuerpo}</div><div class="ms-foot">↑ ↓ bajar · Enter o Esc cerrar</div></div>`;
    sheetHost().appendChild(el);
    const body = el.querySelector('.ms-news-body');
    let closed = false;
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (k === 'ArrowDown' || k === 'PageDown') (e.preventDefault(), body.scrollBy({ top: 160, behavior: 'smooth' }));
      else if (k === 'ArrowUp' || k === 'PageUp') (e.preventDefault(), body.scrollBy({ top: -160, behavior: 'smooth' }));
      else if (k === 'Escape' || k === 'Backspace' || k === 'Enter' || k === ' ') (e.preventDefault(), close());
    }
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    return sheet;
  }

  // ---------- Ventanita "Buscar juegos de otras consolas" (Ajustes → Emuladores) ----------
  // GameCube (Dolphin) y las de RetroArch: Enter busca los juegos de esa consola (la primera vez pregunta dónde está el
  // emulador o la carpeta, si no los encuentra solo). El aviso de cuántos se agregaron sale como siempre.
  function emulatorsSheet(api) {
    if (sheet) sheet.close();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-emus';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('plus')}<span>Juegos de otras consolas</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list"><div class="ms-empty">Cargando…</div></div><div class="ms-foot">↑ ↓ elegir · Enter buscar sus juegos · Esc cerrar</div></div>`;
    sheetHost().appendChild(el);
    const list = el.querySelector('.ms-list');
    let rows = null;
    let sel = 0;
    let closed = false;
    const cargar = () =>
      Promise.resolve(typeof api.getMoreEmulators === 'function' ? api.getMoreEmulators() : []).then((l) => {
        rows = l || [];
        if (!closed) paint();
      });
    function paint() {
      list.innerHTML = rows
        .map((r, i) => `<button class="ms-row${i === sel ? ' sel' : ''}" data-i="${i}"><span class="ms-tx"><b>${escapeHtml(r.system)}</b><em>Con ${escapeHtml(r.emulator)}${r.games ? ` · ${r.games} ${r.games === 1 ? 'juego' : 'juegos'}` : ''}</em></span><span class="ms-tag">Buscar</span></button>`)
        .join('');
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i)));
        b.addEventListener('click', () => (setSel(Number(b.dataset.i)), buscar()));
      });
    }
    function setSel(i) {
      if (!rows || !rows.length) return;
      sel = Math.max(0, Math.min(rows.length - 1, i));
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
    }
    async function buscar() {
      const r = rows && rows[sel];
      if (!r || typeof api.addMoreEmulator !== 'function') return;
      await api.addMoreEmulator(r.id);
      if (!closed) cargar();
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (k === 'ArrowDown') setSel(sel + 1);
      else if (k === 'ArrowUp') setSel(sel - 1);
      else if (k === 'Enter' || k === ' ') (e.preventDefault(), buscar());
      else if (k === 'Escape' || k === 'Backspace') (e.preventDefault(), close());
    }
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    cargar();
    return sheet;
  }

  // ---------- Ventanita "Juegos ocultos" (Ajustes → Juegos) ----------
  // Los que ocultaste con clic derecho / tecla I → Ocultar. Enter (o clic) en uno lo vuelve a mostrar en todas las consolas.
  function hiddenGamesSheet(api, { toast = () => {} } = {}) {
    if (sheet) sheet.close();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-hidden-games';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('eye')}<span>Juegos ocultos</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list"><div class="ms-empty">Cargando…</div></div><div class="ms-foot">↑ ↓ elegir · Enter mostrar otra vez · Esc cerrar</div></div>`;
    sheetHost().appendChild(el);
    const list = el.querySelector('.ms-list');
    let games = null;
    let sel = 0;
    let closed = false;
    function paint() {
      if (!games) return;
      if (!games.length) {
        list.innerHTML = `<div class="ms-empty">No tienes juegos ocultos.<br>Para ocultar uno: clic derecho o tecla I sobre él → Ocultar.</div>`;
        return;
      }
      sel = Math.max(0, Math.min(games.length - 1, sel));
      list.innerHTML = games
        .map((g, i) => `<button class="ms-row${i === sel ? ' sel' : ''}" data-i="${i}"><span class="ms-tx"><b>${escapeHtml(g.name)}</b><em>${g.uninstalled ? 'Oculto (además no está instalado)' : 'Oculto'}</em></span><span class="ms-tag">Mostrar</span></button>`)
        .join('');
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i)));
        b.addEventListener('click', () => (setSel(Number(b.dataset.i)), mostrar()));
      });
    }
    function setSel(i) {
      if (!games || !games.length) return;
      sel = Math.max(0, Math.min(games.length - 1, i));
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
      const b = list.querySelector('.ms-row.sel');
      if (b) b.scrollIntoView({ block: 'nearest' });
    }
    async function mostrar() {
      const g = games && games[sel];
      if (!g || typeof api.hideGame !== 'function') return;
      const r = await api.hideGame(g.id, false);
      if (!r || !r.ok) return;
      toast(`${g.name} volvió a la lista`);
      games = games.filter((x) => x.id !== g.id);
      if (!closed) paint();
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (k === 'ArrowDown') setSel(sel + 1);
      else if (k === 'ArrowUp') setSel(sel - 1);
      else if (k === 'Enter' || k === ' ') (e.preventDefault(), mostrar());
      else if (k === 'Escape' || k === 'Backspace') (e.preventDefault(), close());
    }
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    Promise.resolve(typeof api.getHiddenGames === 'function' ? api.getHiddenGames() : []).then((l) => {
      games = l || [];
      if (!closed) paint();
    });
    return sheet;
  }

  // ---------- Ajustes rápidos (en "Jugando a…": botón del engranaje del panel de música, tecla A u Options del control) ----------
  // Lo útil mientras juegas, sin cerrar el juego ni salir de la pantalla: la app de música, su volumen, la barra encima del
  // juego (encendida, lugar, tamaño, moverla a mano) y sus atajos. Las opciones salen de las mismas de Ajustes
  // (api.getMenu / api.runMenu: musicApp y musicBar) y de la barra (api.getMusicBar / setMusicBar): no hay nada repetido.
  function quickSheet(api, { toast = () => {} } = {}) {
    if (sheet) sheet.close();
    const el = document.createElement('div');
    el.className = 'ms-overlay ms-quick';
    el.innerHTML = `<div class="ms-box"><div class="ms-head">${npIcon('gear')}<span>Ajustes rápidos</span><button class="ms-x">${npIcon('close')}</button></div><div class="ms-list"></div><div class="ms-foot">↑ ↓ elegir · ← → cambiar · Enter elegir · Esc volver</div></div>`;
    sheetHost().appendChild(el);
    const list = el.querySelector('.ms-list');
    const call = (fn, ...a) => (typeof api[fn] === 'function' ? api[fn](...a) : Promise.resolve(null));
    let menu = []; // las opciones de Ajustes
    let bar = null; // la barra de música (lugar, tamaño…)
    let sp = null; // lo que suena (para el volumen)
    let sel = 0;
    let closed = false;
    const item = (id) => menu.flatMap((s) => s.items || []).find((x) => x.id === id);
    const label = (arr, id) => ((arr || []).find((x) => x.id === id) || {}).label || '';
    function rows() {
      const out = [];
      const app = item('musicApp');
      if (app) {
        const o = app.options.find((x) => String(x.value) === String(app.value)) || {};
        out.push({ title: 'App de música', sub: 'De qué app se muestra la canción y qué controlan los botones', value: o.short || o.label || '', step: (dir) => {
          const i = app.options.findIndex((x) => String(x.value) === String(app.value));
          const next = app.options[(i + dir + app.options.length) % app.options.length];
          return call('runMenu', 'musicApp', next.value).then((m) => m && (menu = m));
        } });
      }
      const v = spotifyView(sp);
      if (v.on && v.canVolume) out.push({ title: `Volumen de ${v.app}`, sub: 'De 10 en 10', value: `${v.volume} %`, step: (dir) => call('spotifyControl', 'volume', dir * 10) });
      const onoff = item('musicBar');
      if (onoff) out.push({ title: 'Barra de música encima del juego', sub: 'Se ve un momento al cambiar de canción, o con su atajo', value: onoff.value ? 'Sí' : 'No', step: () => call('runMenu', 'musicBar', !onoff.value).then((m) => m && (menu = m)) });
      if (bar && (!onoff || onoff.value)) {
        out.push(
          { title: 'Lugar de la barra', sub: 'Arriba o abajo, a la izquierda, al centro o a la derecha', value: label(bar.positions, bar.pos), step: (dir) => cambiarBarra('pos', bar.positions, bar.pos, dir) },
          { title: 'Tamaño de la barra', sub: 'Chica, normal o grande', value: label(bar.sizes, bar.size), step: (dir) => cambiarBarra('size', bar.sizes, bar.size, dir) },
          { title: 'Mover la barra a mano', sub: 'Aparece en la pantalla del juego: arrástrala o muévela con las flechas', run: () => (close(), call('musicBarMove')) }
        );
      }
      out.push({ title: 'Atajos de la música', sub: 'Mostrar la barra, letra, pausa, siguiente, anterior y me gusta', run: () => hotkeysSheet(api) });
      return out;
    }
    async function cambiarBarra(key, arr, cur, dir) {
      const i = (arr || []).findIndex((x) => x.id === cur);
      const next = arr[(i + dir + arr.length) % arr.length];
      bar = (await call('setMusicBar', key, next.id)) || bar;
    }
    function paint() {
      const r = rows();
      sel = Math.max(0, Math.min(sel, r.length - 1));
      list.innerHTML = r.map((x, i) => `<button class="ms-row${i === sel ? ' sel' : ''}" data-i="${i}"><span class="ms-tx"><b>${escapeHtml(x.title)}</b><em>${escapeHtml(x.sub)}</em></span>${x.value ? `<span class="ms-tag">‹ ${escapeHtml(x.value)} ›</span>` : ''}</button>`).join('');
      list.querySelectorAll('.ms-row').forEach((b) => {
        b.addEventListener('mouseenter', () => setSel(Number(b.dataset.i)));
        b.addEventListener('click', () => (setSel(Number(b.dataset.i)), act(1)));
      });
    }
    function setSel(i) {
      sel = Math.max(0, Math.min(rows().length - 1, i));
      list.querySelectorAll('.ms-row').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === sel));
    }
    async function act(dir) {
      const r = rows()[sel];
      if (!r) return;
      if (r.run) return dir === 1 ? r.run() : undefined;
      try {
        await r.step(dir);
      } catch (e) {
        toast(`No se pudo: ${e.message}`);
      }
      if (!closed) paint();
    }
    function key(e) {
      e.stopImmediatePropagation();
      const k = e.key;
      if (k === 'ArrowDown') setSel(sel + 1);
      else if (k === 'ArrowUp') setSel(sel - 1);
      else if (k === 'ArrowRight') act(1);
      else if (k === 'ArrowLeft') act(-1);
      else if (k === 'Enter' || k === ' ') (e.preventDefault(), act(1));
      else if (k === 'Escape' || k === 'Backspace' || k === 'a' || k === 'A') (e.preventDefault(), close());
    }
    const off = typeof api.onSpotify === 'function' ? api.onSpotify((s) => ((sp = s), !closed && paint())) : null;
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', key, true);
      if (off) off();
      el.classList.add('leave');
      setTimeout(() => el.remove(), 180);
      if (sheet && sheet.el === el) sheet = null;
    }
    window.addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => e.target === el && close());
    el.querySelector('.ms-x').addEventListener('click', close);
    sheet = { el, close };
    Promise.all([call('getMenu'), call('getMusicBar'), call('spotifyWatch', true)]).then(([m, b, s]) => {
      call('spotifyWatch', false); // (solo para leer el volumen: el panel de "Jugando a…" ya lo mantiene al día)
      if (closed) return;
      menu = m || [];
      bar = b;
      sp = s;
      paint();
    });
    return sheet;
  }

  // { message } cuando no hay nada que mostrar, o { channel, guild, members }
  function partyView(d) {
    d = d || {};
    const msg = {
      'no-config': 'Configura Discord para ver tu grupo (pasos en el manual).',
      'no-discord': 'Discord no está abierto.',
      connecting: 'Conectando con Discord…',
      off: 'Conectando con Discord…',
      'need-auth': 'Falta aceptar el permiso de Discord (en la PS4 o la Xbox: Grupo).',
      authorizing: 'Acepta la ventana de Discord.',
      error: d.message || 'No se pudo conectar con Discord.',
    }[d.status];
    if (msg) return { message: msg };
    if (!d.channel) return { message: 'No estás en un canal de voz.' };
    return { channel: d.channel.name, guild: d.channel.guild || 'Mensaje directo', members: d.members || [] };
  }


  // Íconos simples (trazo del color del texto)
  const NP_ICONS = {
    eye: '<path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24Z"/><circle cx="24" cy="24" r="6"/>',
    image: '<rect x="6" y="9" width="36" height="30" rx="4"/><circle cx="17" cy="19" r="4"/><path d="M6 33l11-10 9 8 6-5 10 8"/>',
    trophy: '<path d="M15 8h18v10a9 9 0 0 1-18 0Z"/><path d="M15 12H8v3a7 7 0 0 0 7 7M33 12h7v3a7 7 0 0 1-7 7M24 27v7M16 40h16M19 34h10"/>',
    search: '<circle cx="21" cy="21" r="12"/><path d="M30 30l10 10"/>',
    dice: '<rect x="8" y="8" width="32" height="32" rx="7"/><circle cx="17" cy="17" r="2.6" fill="currentColor"/><circle cx="31" cy="31" r="2.6" fill="currentColor"/><circle cx="24" cy="24" r="2.6" fill="currentColor"/><circle cx="31" cy="17" r="2.6" fill="currentColor"/><circle cx="17" cy="31" r="2.6" fill="currentColor"/>',
    music: '<path d="M19 35V11l20-4v23"/><circle cx="14" cy="35" r="5.5" fill="currentColor"/><circle cx="34" cy="30" r="5.5" fill="currentColor"/>',
    headset: '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/><path d="M40 40c0 4-5 6-12 6"/>',
    prev: '<path d="M14 10v28M38 10 18 24l20 14Z" fill="currentColor"/>',
    next: '<path d="M34 10v28M10 10l20 14-20 14Z" fill="currentColor"/>',
    play: '<path d="M15 9l25 15-25 15Z" fill="currentColor"/>',
    pause: '<path d="M14 10h7v28h-7zM27 10h7v28h-7z" fill="currentColor"/>',
    micOff: '<rect x="18" y="6" width="12" height="22" rx="6"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M8 8l32 32"/>',
    shuffle: '<path d="M6 14h7c6 0 9 4 12 10s6 10 12 10h5M6 34h7c3 0 5-1 7-3M28 17c2-2 4-3 9-3h5"/><path d="M37 9l5 5-5 5M37 29l5 5-5 5"/>',
    smart: '<path d="M6 14h7c6 0 9 4 12 10s6 10 12 10h5M6 34h7c3 0 5-1 7-3"/><path d="M37 29l5 5-5 5"/><path d="M36 6l1.6 4.4L42 12l-4.4 1.6L36 18l-1.6-4.4L30 12l4.4-1.6Z" fill="currentColor"/>',
    repeat: '<path d="M8 22v-4a6 6 0 0 1 6-6h24M33 6l6 6-6 6M40 26v4a6 6 0 0 1-6 6H10M15 42l-6-6 6-6"/>',
    repeat1: '<path d="M8 22v-4a6 6 0 0 1 6-6h24M33 6l6 6-6 6M40 26v4a6 6 0 0 1-6 6H10M15 42l-6-6 6-6"/><path d="M22 21l3-2v11" stroke-width="2.8"/>',
    heart: '<path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22Z"/>',
    heartOn: '<path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22Z" fill="currentColor"/>',
    volUp: '<path d="M8 19h7l9-7v24l-9-7H8Z"/><path d="M31 18a8 8 0 0 1 0 12M36 13a15 15 0 0 1 0 22"/>',
    volDown: '<path d="M8 19h7l9-7v24l-9-7H8Z"/><path d="M31 18a8 8 0 0 1 0 12"/>',
    speaker: '<rect x="12" y="5" width="24" height="38" rx="5"/><circle cx="24" cy="29" r="7"/><circle cx="24" cy="14" r="2.5"/>',
    device: '<rect x="6" y="9" width="36" height="24" rx="3"/><path d="M17 41h14M24 33v8"/>',
    phone: '<rect x="14" y="4" width="20" height="40" rx="4"/><path d="M21 38h6"/>',
    tv: '<rect x="5" y="9" width="38" height="25" rx="3"/><path d="M16 41h16"/>',
    queue: '<path d="M7 12h24M7 22h24M7 32h14"/><path d="M30 30v-3l10 6-10 6Z" fill="currentColor"/>',
    close: '<path d="M12 12l24 24M36 12 12 36"/>',
    playlist: '<path d="M7 12h22M7 21h22M7 30h14"/><circle cx="35" cy="34" r="5" fill="currentColor"/><path d="M40 34V14l5 2"/>',
    plus: '<path d="M24 10v28M10 24h28"/>',
    gear: '<circle cx="24" cy="24" r="6.5"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M10.6 37.4l4.2-4.2M33.2 14.8l4.2-4.2"/>',
    lyrics: '<rect x="17" y="5" width="14" height="23" rx="7"/><path d="M10 22a14 14 0 0 0 28 0M24 36v7M17 43h14"/>',
    deaf: '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/><path d="M6 6l36 36"/>',
  };
  function npIcon(name) {
    return `<svg class="np-ic" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${NP_ICONS[name] || ''}</svg>`;
  }

  // Paneles de la pantalla "Jugando a…": Spotify a la izquierda y, a la derecha, dos pestañas: los logros del juego
  // abierto y el Grupo de Discord (solo el Grupo si el juego no tiene logros). Abajo a la derecha, el botón de los Ajustes
  // rápidos. Cada consola les da su propio estilo con CSS (.np-panel, .np-music, .np-party, .np-ach…, .np-quick-btn).
  // start(g, desde): el juego abierto y desde cuándo se juega (los logros ganados después son "de esta partida").
  let npTab = 'ach'; // la última pestaña elegida (la recuerda entre partidas)
  function nowPlaying(container, api, toast = () => {}) {
    const music = document.createElement('aside');
    music.className = 'np-panel np-music';
    const party = document.createElement('aside');
    party.className = 'np-panel np-party';
    const quickBtn = document.createElement('button');
    quickBtn.className = 'np-quick-btn';
    quickBtn.innerHTML = `${npIcon('gear')}<span>Ajustes rápidos</span><kbd class="np-key" data-pad="Options">A</kbd>`;
    quickBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      quickSheet(api, { toast });
    });
    container.append(music, party, quickBtn);
    let sp = null;
    let dc = { status: 'off', channel: null, members: [] };
    let active = false;
    let game = null; // el juego abierto
    let desde = 0;
    let ach = null; // su lista de logros (la respuesta de getAchievements)
    let conLogros = false;
    let achTimer = null;
    let achScroll = 0; // dónde ibas en la lista de los que faltan
    const offs = [];
    const has = (fn) => typeof api[fn] === 'function';

    function renderMusic() {
      const v = spotifyView(sp);
      music.classList.toggle('off', !v.on);
      music.classList.toggle('is-playing', v.playing);
      music.classList.toggle('has-api', v.api);
      // Aleatorio, repetir, me gusta y cola (con la API de Spotify) y la letra (con cualquier canción sonando)
      const minis = (v.api ? ['shuffle', 'repeat', 'like', 'queue'] : [])
        .map((id) => {
          const a = musicActions(v).find((x) => x.id === id);
          return a ? `<button class="np-mini${a.on ? ' on' : ''}" data-mx="${id}" title="${escapeHtml(a.label)}${a.value && id !== 'queue' ? `: ${escapeHtml(a.value)}` : ''}">${npIcon(a.icon)}</button>` : '';
        })
        .join('');
      const lyrics = v.on && v.title ? `<button class="np-mini" data-mx="lyrics" title="Letra">${npIcon('lyrics')}</button>` : '';
      const extra = minis || lyrics ? `<div class="np-extra">${minis}${lyrics}</div>` : '';
      music.innerHTML = `
        <div class="np-head">${npIcon('music')}<span>${escapeHtml(v.app)}</span><em>${v.on ? (v.playing ? 'Sonando' : 'En pausa') : ''}</em></div>
        <div class="np-cover"${v.cover ? ` style="background-image:url('${escapeHtml(v.cover)}')"` : ''}>${v.cover ? '' : npIcon('music')}</div>
        <div class="np-title">${escapeHtml(v.title)}</div>
        <div class="np-artist">${escapeHtml(v.artist)}</div>
        ${progressHtml(v, 'np-prog')}
        ${v.device && v.deviceType && v.deviceType !== 'Computer' ? `<div class="np-dev">${npIcon('speaker')}<span>En ${escapeHtml(v.device)}</span></div>` : ''}
        ${
          v.on
            ? `<div class="np-ctrl">
                <button class="np-btn" data-sp="prev" title="Anterior">${npIcon('prev')}</button>
                <button class="np-btn big" data-sp="toggle" title="Reproducir / pausar">${npIcon(v.playing ? 'pause' : 'play')}</button>
                <button class="np-btn" data-sp="next" title="Siguiente">${npIcon('next')}</button>
              </div>${extra}`
            : v.appId === 'auto'
              ? extra
              : `<div class="np-ctrl"><button class="np-btn wide" data-sp="open">${npIcon('music')}<span>Abrir ${escapeHtml(v.app)}</span></button></div>${extra}`
        }
        ${v.next ? `<div class="np-next"><small>Siguiente</small><span>${escapeHtml(nextText(v))}</span></div>` : ''}`;
      music.querySelectorAll('[data-sp]').forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          const cmd = b.dataset.sp;
          if (has('spotifyControl')) api.spotifyControl(cmd);
          if (cmd === 'toggle' && sp && sp.running) {
            sp = { ...sp, playing: !sp.playing };
            renderMusic();
          }
        })
      );
      music.querySelectorAll('[data-mx]').forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          musicRun(api, b.dataset.mx, v, toast);
        })
      );
    }

    // ---------- Panel derecho: Logros / Grupo ----------
    const palabraLogros = () => (/^(ps3|ps4|vita)$/.test(document.body.dataset.console || '') ? 'Trofeos' : 'Logros');
    function renderParty() {
      party.classList.toggle('has-tabs', conLogros);
      party.classList.toggle('tab-ach', conLogros && npTab === 'ach');
      if (!conLogros) {
        party.innerHTML = grupoHtml(true);
        return;
      }
      const antes = party.querySelector('.np-ach-list');
      if (antes) achScroll = antes.scrollTop;
      const v = partyView(dc);
      const n = v.members ? v.members.length : 0;
      const tab = (id, icon, label, extra = '') =>
        `<button class="np-tab${npTab === id ? ' on' : ''}" data-tab="${id}">${npIcon(icon)}<span>${label}</span>${extra}</button>`;
      party.innerHTML = `<div class="np-head np-tabs">${tab('ach', 'trophy', palabraLogros())}${tab('party', 'headset', 'Grupo', n ? `<em>${n}</em>` : '')}</div>
        ${npTab === 'ach' ? logrosHtml() : grupoHtml(false)}
        <div class="np-tabs-hint"><kbd class="np-key">Q / E</kbd><span>Cambiar</span>${npTab === 'ach' && ach && ach.status === 'ok' ? `<kbd class="np-key" data-pad="L2 / R2">Re Pág / Av Pág</kbd><span>Bajar</span>` : ''}</div>`;
      const lista = party.querySelector('.np-ach-list');
      if (lista) lista.scrollTop = achScroll;
      party.querySelectorAll('[data-tab]').forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          cambiarTab(b.dataset.tab);
        })
      );
    }
    function cambiarTab(id = npTab === 'ach' ? 'party' : 'ach') {
      npTab = id;
      renderParty();
    }
    function grupoHtml(conTitulo) {
      const v = partyView(dc);
      const n = v.members ? v.members.length : 0;
      return `
        ${conTitulo ? `<div class="np-head">${npIcon('headset')}<span>Grupo</span><em>${v.members ? `${n} ${n === 1 ? 'persona' : 'personas'}` : ''}</em></div>` : ''}
        ${
          v.message
            ? `<div class="np-msg">${escapeHtml(v.message)}</div>`
            : `<div class="np-chan"><b>${escapeHtml(v.channel)}</b><small>${escapeHtml(v.guild)}</small></div>
               <div class="np-list">${v.members
                 .map(
                   (m) => `<div class="np-m${m.speaking ? ' talking' : ''}">
                     <span class="np-av" style="background-image:url('${escapeHtml(m.avatar)}')"></span>
                     <span class="np-n">${escapeHtml(m.name)}</span>
                     ${m.deafened ? npIcon('deaf') : m.muted ? npIcon('micOff') : ''}
                   </div>`
                 )
                 .join('')}</div>`
        }`;
    }

    // Cuántos lleva, los últimos 3 que ganó (los de esta partida, marcados) y todos los que le faltan, con qué hay que
    // hacer (la descripción de Steam o RetroAchievements), en una lista con barra: primero los que más gente tiene
    function logrosHtml() {
      if (!ach) return `<div class="np-msg">Cargando…</div>`;
      if (ach.status !== 'ok') return `<div class="np-msg">${achievementMessage(ach)}</div>`;
      const list = ach.list || [];
      const total = list.length;
      const hechos = list.filter((a) => a.done).length;
      const pct = total ? Math.floor((hechos * 100) / total) : 0;
      const ultimos = list.filter((a) => a.done && a.unlockTime).sort((a, b) => b.unlockTime - a.unlockTime).slice(0, 3);
      const enPartida = list.filter((a) => a.done && a.unlockTime > desde).length;
      const faltan = list.filter((a) => !a.done).sort((a, b) => (b.percent == null ? -1 : b.percent) - (a.percent == null ? -1 : a.percent));
      // Los secretos también: su nombre y qué hay que hacer (decisión de Cristóbal; en las otras pantallas siguen escondidos)
      const queHacer = (a) => (a.hidden ? `Secreto: ${a.description || 'Steam no dice qué hay que hacer.'}` : a.description || '—');
      const fila = (a, sub, cls = '', pct = '') => {
        const ic = a.done ? a.icon : a.iconGray || a.icon;
        return `<div class="np-ach-row${cls}${a.done ? '' : ' locked'}"><span class="np-ach-ic"${ic ? ` style="background-image:url('${escapeHtml(ic)}')"` : ''}></span>`
          + `<span class="np-ach-tx"><b>${escapeHtml(a.name)}</b><small>${escapeHtml(sub)}</small></span>${pct}</div>`;
      };
      const pctTxt = (a) => (a.percent != null ? `<em class="np-ach-pct" title="Lo tiene el ${Number(a.percent).toFixed(1).replace('.', ',')} % de los jugadores">${Number(a.percent).toFixed(1).replace('.', ',')} %</em>` : '');
      const agoTxt = (a) => {
        const t = ago(a.unlockTime);
        return t.charAt(0).toUpperCase() + t.slice(1);
      };
      return `<div class="np-ach">
        <div class="np-ach-prog"><b>${hechos}</b><span>de ${total}</span><em>${pct} %</em></div>
        <div class="np-ach-bar"><i style="width:${pct}%"></i></div>
        <div class="np-ach-h"><span>Últimos obtenidos</span>${enPartida ? `<small>${enPartida} en esta partida</small>` : ''}</div>
        ${ultimos.length ? ultimos.map((a) => fila(a, agoTxt(a), a.unlockTime > desde ? ' new' : '')).join('') : `<div class="np-ach-none">Todavía ninguno. ¡Suerte!</div>`}
        ${
          faltan.length
            ? `<div class="np-ach-h"><span>Te faltan ${faltan.length}</span><small>primero los más comunes</small></div>
               <div class="np-ach-list">${faltan.map((a) => fila(a, queHacer(a), ' todo', pctTxt(a))).join('')}</div>`
            : `<div class="np-ach-none all">¡Los tienes todos!</div>`
        }
      </div>`;
    }
    let achPide = 0;
    async function loadAch() {
      if (!game || !game.hasAch || !has('getAchievements')) return;
      const g = game;
      const pide = ++achPide;
      const res = (await api.getAchievements(g.appId)) || { status: 'error', list: [] };
      if (pide !== achPide || g !== game || !active) return;
      if (res.status === 'none') conLogros = false; // (no tiene: queda solo el Grupo)
      else ach = res;
      renderParty();
    }

    if (has('onSpotify'))
      offs.push(
        api.onSpotify((s) => {
          sp = s;
          if (active) renderMusic();
        })
      );
    if (has('onDiscord'))
      offs.push(
        api.onDiscord((s) => {
          dc = s;
          if (active) renderParty();
        })
      );

    offs.push(
      onNewAchievement(
        api,
        () => (active && conLogros && game ? game.appId : null),
        () => {
          npTab = 'ach';
          loadAch();
        }
      )
    );

    // A (Options en el control: gamepad.js usa body.dataset.jugando) abre los Ajustes rápidos; Q / E (L1 / R1)
    // cambian la pestaña del panel derecho
    function onKey(e) {
      if (!active || sheet || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'a') quickSheet(api, { toast });
      else if ((k === 'q' || k === 'e') && conLogros) cambiarTab();
      else if ((e.key === 'PageUp' || e.key === 'PageDown') && listaLogros()) bajarLista(e.key === 'PageUp' ? -1 : 1);
      else return;
      e.stopImmediatePropagation();
      e.preventDefault();
    }
    window.addEventListener('keydown', onKey, true);
    const listaLogros = () => (active && conLogros && npTab === 'ach' ? party.querySelector('.np-ach-list') : null);
    function bajarLista(dir, px) {
      const l = listaLogros();
      if (l) l.scrollBy({ top: px != null ? px : dir * Math.round(l.clientHeight * 0.6), behavior: 'smooth' });
    }
    // La rueda en cualquier parte de "Jugando a…" mueve la lista (el stick derecho del control llega como rueda,
    // donde esté el mouse). Encima de la lista la mueve el navegador solo.
    function onWheel(e) {
      const l = listaLogros();
      if (!l || sheet || l.contains(e.target) || (e.target.closest && e.target.closest('.ms-overlay'))) return;
      e.preventDefault();
      bajarLista(0, e.deltaY);
    }
    window.addEventListener('wheel', onWheel, { passive: false });

    return {
      start(g = null, startedAt = 0) {
        if (active) return;
        active = true;
        document.body.dataset.jugando = '1';
        game = g;
        desde = startedAt || Date.now();
        ach = null;
        achScroll = 0;
        conLogros = !!(g && g.hasAch && has('getAchievements'));
        renderMusic();
        renderParty();
        loadAch();
        // "Hace 3 minutos" al día
        clearInterval(achTimer);
        achTimer = setInterval(() => active && conLogros && npTab === 'ach' && ach && renderParty(), 60000);
        if (has('spotifyWatch')) api.spotifyWatch(true).then((s) => s && ((sp = s), active && renderMusic()));
        if (has('discordWatch')) api.discordWatch(true).then((s) => s && ((dc = s), active && renderParty()));
      },
      stop() {
        if (!active) return;
        active = false;
        clearInterval(achTimer);
        game = null;
        delete document.body.dataset.jugando;
        if (has('spotifyWatch')) api.spotifyWatch(false);
        if (has('discordWatch')) api.discordWatch(false);
      },
      dispose() {
        this.stop();
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('wheel', onWheel);
        offs.forEach((off) => off && off());
        music.remove();
        party.remove();
        quickBtn.remove();
      },
    };
  }

  // Hora y fecha de la pantalla "Jugando a…": "04:35 PM" y "Domingo 18-Oct-2026".
  // Cada tema pone clockHtml() donde quiera; un solo reloj actualiza todos los .np-clock cada segundo.
  const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  function clockTexts(d = new Date()) {
    const two = (n) => String(n).padStart(2, '0');
    const h = d.getHours();
    return {
      time: `${two(h % 12 || 12)}:${two(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`,
      date: `${DAYS[d.getDay()]} ${two(d.getDate())}-${MONTHS[d.getMonth()]}-${d.getFullYear()}`,
    };
  }
  function clockHtml(cls = '') {
    const c = clockTexts();
    return `<div class="np-clock${cls ? ` ${cls}` : ''}"><b class="np-clock-time">${c.time}</b><span class="np-clock-date">${c.date}</span></div>`;
  }
  setInterval(() => {
    const els = document.querySelectorAll('.np-clock');
    if (!els.length) return;
    const c = clockTexts();
    els.forEach((el) => {
      const t = el.querySelector('.np-clock-time');
      const d = el.querySelector('.np-clock-date');
      if (t && t.textContent !== c.time) t.textContent = c.time;
      if (d && d.textContent !== c.date) d.textContent = c.date;
    });
  }, 1000);

  // ---------- Amigos de Steam (lo comparten todas las consolas) ----------
  // Grupos en el orden de Steam. 'on' incluye a los "ocupados".
  const FRIEND_GROUPS = [
    ['game', 'Jugando'],
    ['on', 'En línea'],
    ['away', 'Ausentes'],
    ['off', 'Desconectados'],
  ];
  function friendGroup(f) {
    return f.state === 0 ? 'off' : f.game ? 'game' : f.state === 3 || f.state === 4 ? 'away' : 'on';
  }
  // Para el color del puntito: game | on | busy | away | off
  function friendClass(f) {
    const g = friendGroup(f);
    return g === 'on' && f.state === 2 ? 'busy' : g;
  }
  function friendStatus(f) {
    if (f.state === 0) return f.lastSeen ? `Desconectado · ${ago(f.lastSeen)}` : 'Desconectado';
    if (f.game) return `Jugando a ${f.game}`;
    return { 2: 'Ocupado', 3: 'Ausente', 4: 'Ausente' }[f.state] || 'En línea';
  }
  // Mensaje cuando no hay lista: { t, d, btn: [qué abrir, texto] }
  function friendsMessage(status) {
    switch (status) {
      case 'no-key':
        return { t: 'Conecta tu cuenta de Steam', d: 'Para ver a tus amigos, NostalHub necesita tu clave de API de Steam (la misma de los logros).', btn: ['setup-steam', 'Conectar Steam'] };
      case 'private':
        return { t: 'Tu lista de amigos es privada', d: 'En Steam → tu perfil → Editar perfil → Configuración de privacidad, pon "Lista de amigos" en Pública.', btn: ['steam-profile', 'Abrir mi perfil'] };
      case 'loading':
        return { t: 'Cargando amigos…', d: '' };
      case 'ok':
        return { t: 'Todavía no tienes amigos en Steam', d: '' };
      default:
        return { t: 'No se pudo conectar con Steam', d: 'Revisa tu internet. Se vuelve a intentar sola en unos segundos.' };
    }
  }

  // Lista agrupada para pintar: [{ id: 'game', title: 'Jugando', items: [[amigo, índice], ...] }, ...]
  function friendsGrouped(list) {
    return FRIEND_GROUPS.map(([id, title]) => ({ id, title, items: (list || []).map((f, i) => [f, i]).filter(([f]) => friendGroup(f) === id) })).filter((g) => g.items.length);
  }
  // Lista de amigos que se actualiza sola: feed.watch(true) mientras se ve (cada 30 s), feed.onChange(fn) para repintar.
  function friendsFeed(api) {
    let data = { status: 'loading', list: [] };
    let at = 0;
    let timer = null;
    let loading = null;
    const subs = new Set();
    function load() {
      if (loading) return loading;
      at = Date.now();
      loading = Promise.resolve(typeof api.getFriends === 'function' ? api.getFriends() : null)
        .then((res) => {
          res = res || { status: 'error', list: [] };
          // Si falla una actualización, se queda la última lista buena
          if (res.status === 'ok' || data.status !== 'ok' || res.status !== 'error') data = res;
          at = Date.now();
          subs.forEach((fn) => fn(data));
          return data;
        })
        .catch(() => data)
        .finally(() => (loading = null));
      return loading;
    }
    return {
      get data() {
        return data;
      },
      get list() {
        return data.list || [];
      },
      get online() {
        return (data.list || []).filter((f) => f.state !== 0);
      },
      load,
      refresh(maxAge = 20000) {
        if (Date.now() - at > maxAge) load();
      },
      onChange(fn) {
        subs.add(fn);
        return () => subs.delete(fn);
      },
      watch(on) {
        clearInterval(timer);
        timer = null;
        if (on) {
          this.refresh(5000);
          timer = setInterval(load, 30000);
        }
      },
      dispose() {
        clearInterval(timer);
        subs.clear();
      },
      profile(f) {
        if (f && f.id) api.open(`steam-user:${f.id}`);
      },
      chat(f) {
        if (f && f.id) api.open(`steam-chat:${f.id}`);
      },
    };
  }

  // Sube o baja el volumen de un audio de a poco
  function fadeAudio(a, to, ms, done) {
    const from = a.volume;
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) setTimeout(step, 40);
      else if (done) done();
    };
    step();
  }

  // ---------- Imágenes animadas (.webp, .gif) ----------
  // Varias animaciones pesadas a la vez traban la pantalla (y mientras están ocultas siguen "avanzando": al mostrarlas
  // hay que decodificar cientos de cuadros). Por eso, como en la Wii: el primer cuadro fijo en todos lados y la animación
  // solo en lo marcado. stillBackground(el, url) pone la imagen de fondo (fija si es animada); liveBackground(el, grupo)
  // anima ese elemento y deja fijo el que estaba animado antes en el mismo grupo (null: ninguno animado).
  const isAnimatedUrl = (url) => /\.(webp|gif)(\?|#|$)/i.test(String(url || ''));
  const firstFrames = new Map(); // url → Promise<url del primer cuadro | null>
  function firstFrameUrl(src) {
    if (!firstFrames.has(src)) {
      firstFrames.set(
        src,
        (async () => {
          const img = new Image();
          img.src = src;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = Math.min(640, img.naturalWidth);
          c.height = Math.round((c.width * img.naturalHeight) / img.naturalWidth);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          img.src = '';
          const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
          return blob ? URL.createObjectURL(blob) : null;
        })().catch(() => null)
      );
    }
    return firstFrames.get(src);
  }
  // Sirve para fondos (background-image) y para <img> (src)
  const putPic = (el, url) => (el.tagName === 'IMG' ? (el.src = url || '') : (el.style.backgroundImage = url ? `url("${url}")` : ''));
  function stillBackground(el, url) {
    if (!el) return;
    el.classList.remove('nh-live');
    el.dataset.live = isAnimatedUrl(url) ? url : '';
    if (!el.dataset.live) {
      putPic(el, url);
      return;
    }
    if (el.tagName !== 'IMG') putPic(el, ''); // (un <img> sin src mostraría el ícono de imagen rota)
    firstFrameUrl(url).then((still) => {
      if (el.dataset.live === url && !el.classList.contains('nh-live')) putPic(el, still || url);
    });
  }
  // La animación arranca solo si el elemento sigue marcado después de `espera` ms (pasar rápido con las flechas no carga
  // nada pesado), y se decodifica aparte (img.decode) antes de mostrarse: si no, la pantalla se trababa al pasar.
  const liveEls = new Map(); // grupo → elemento animado ahora
  const liveTimers = new Map(); // grupo → espera en curso
  function liveBackground(el, group = 'general', espera = 450) {
    const prev = liveEls.get(group);
    if (prev === el) return;
    clearTimeout(liveTimers.get(group));
    if (prev && prev.dataset.live) stillBackground(prev, prev.dataset.live);
    liveEls.set(group, el || null);
    if (!el || !el.dataset.live) return;
    const url = el.dataset.live;
    liveTimers.set(
      group,
      setTimeout(() => {
        const img = new Image();
        img.src = url;
        img
          .decode()
          .then(() => {
            if (liveEls.get(group) !== el || el.dataset.live !== url) return;
            el.classList.add('nh-live');
            putPic(el, url);
          })
          .catch(() => {});
      }, espera)
    );
  }

  window.NostalHubUtil = {
    isAnimatedUrl,
    stillBackground,
    liveBackground,
    wait,
    pad2,
    fadeAudio,
    nowPlaying,
    clockHtml,
    clockTexts,
    fmtTime,
    progressHtml,
    nextText,
    musicActions,
    musicRun,
    musicSheet,
    lyricsSheet,
    playlistsSheet,
    quickSheet,
    lyricsLine,
    hotkeysSheet,
    musicBarSheet,
    hiddenGamesSheet,
    emulatorsSheet,
    newsSheet,
    screenshotsSheet,
    accelText,
    keyAccel,
    SHUFFLE_LABEL,
    REPEAT_LABEL,
    FRIEND_GROUPS,
    friendGroup,
    friendClass,
    friendStatus,
    friendsMessage,
    friendsGrouped,
    friendsFeed,
    npIcon,
    spotifyView,
    partyView,
    ago,
    hours,
    playLine,
    escapeHtml,
    achievementMessage,
    onNewAchievement,
    gameFinder,
    randomGame,
    sortAchievements,
    achievementSetHead,
    setHeadHtml,
    withSetHeads,
    skipSetHead,
    gridMove,
    rowWindow,
    achievementTexts,
    isComplete,
    completeBadge,
    completeKey,
    GAME_SORTS,
    gameOrder,
    wallpaper,
    optionValueText,
    optionNextValue,
  };
})();
