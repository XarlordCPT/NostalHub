/* Clic derecho sobre un juego (en cualquier consola) → menú con "Cambiar imágenes", "Editar descripción", "Renombrar",
   "Ocultar" y "Quitar de la lista" (solo los que agregaste tú: Steam y los emuladores los vuelven a agregar).
   La ventana muestra solo las imágenes que se ven en la consola actual (con un botón para ver todas),
   y cada consola le da su propio estilo con CSS (.theme-<id> .ge-…).
   Los temas marcan sus juegos con data-game-id (y el juego abierto con data-game-current). */
(() => {
  const api = window.nostalhub || window.mockNostalHub;
  const stage = document.getElementById('stage');
  const themeRoot = document.getElementById('theme-root');
  if (!api || !stage || !themeRoot) return;
  const esc = window.NostalHubUtil.escapeHtml;
  const call = (fn, ...a) => (typeof api[fn] === 'function' ? api[fn](...a) : Promise.resolve(null));
  const toast = (t) => window.NostalHubUtil.toast && window.NostalHubUtil.toast(t); // (el de shell.js)

  const CONSOLE_NAMES = { wii: 'Wii', ps2: 'PS2', x360: 'Xbox 360', ps4: 'PS4', vita: 'PS Vita', switch: 'Switch', ps3: 'PS3', '3ds': '3DS', xone: 'Xbox One', home: 'el menú principal' };
  // Qué imágenes se ven en cada consola (en orden)
  const BY_CONSOLE = {
    wii: ['tile', 'hero', 'logo', 'video', 'music'],
    ps2: ['model', 'logo'],
    x360: ['cover', 'hero', 'logo'],
    ps4: ['hero', 'logo'],
    vita: ['bubble', 'hero', 'logo'],
    switch: ['square', 'hero', 'logo'],
    ps3: ['icon0', 'hero', 'music'],
    '3ds': ['square', 'hero', 'logo'],
    xone: ['square', 'hero', 'logo'],
    home: ['thumb'], // el menú principal (sin consola): la miniatura de cada juego (si no hay: el fondo con el logo)
  };
  const ALL = ['tile', 'square', 'bubble', 'icon0', 'cover', 'hero', 'logo', 'video', 'model', 'music', 'thumb'];
  // Algunas también se usan en otras consolas aunque no sean "suyas"
  const ALSO = { tile: ['ps4', 'vita'], cover: ['vita'] };
  const SLOTS = {
    tile: { label: 'Canal', hint: 'El cuadrito del menú, tal cual (imagen o video, 16:9). Si lo cambias, también se usa en la PS4 y la PS Vita.', shape: 'wide' },
    hero: { label: 'Fondo', hint: 'Imagen grande sin letras, de fondo (ej. 1920×620 o 1920×1080).', shape: 'wide' },
    logo: { label: 'Logo', hint: 'El título del juego. PNG con fondo transparente.', shape: 'logo' },
    video: { label: 'Video del canal', hint: 'La animación al entrar al canal (mp4, webm o gif; 10 a 20 segundos, sin audio).', shape: 'wide' },
    model: { label: 'Modelo 3D', hint: 'Ícono 3D animado (.glb o .gltf, por ejemplo de Blockbench).', shape: 'square' },
    cover: { label: 'Carátula', hint: 'La caja del juego, vertical (600×900).', shape: 'tall' },
    square: { label: 'Imagen cuadrada', hint: 'El cuadro del juego en la Switch y el icono en la 3DS (ej. 1024×1024). Si no hay, se arma con el fondo y el logo.', shape: 'square' },
    icon0: { label: 'Icono PS3', hint: 'El icono del juego en el menú de la PS3 (320×176). Si no hay, se usa la cabecera de Steam.', shape: 'ps3' },
    music: { label: 'Música', hint: 'Suena en el canal del juego en la Wii y al quedarte sobre él en la PS3 (mp3, ogg, m4a o wav; 30 a 60 segundos, se repite).', shape: 'audio' },
    thumb: { label: 'Miniatura', hint: 'El cuadro del juego en el menú principal (sin entrar a una consola), cuadrado (ej. 600×600). Si no hay, se arma con el fondo y el logo.', shape: 'square' },
    bubble: { label: 'Burbuja', hint: 'Imagen cuadrada; se recorta en círculo (ej. 512×512). Si no hay, se usa la carátula.', shape: 'circle' },
  };

  // Sin consola abierta, el editor se abre sobre el menú principal (#selector) y se llama 'home'
  const selectorEl = document.getElementById('selector');
  const inHome = () => themeRoot.hidden && selectorEl && !selectorEl.hidden;
  const host = () => (inHome() ? selectorEl : themeRoot);
  const themeId = () => (inHome() ? 'home' : (themeRoot.className.match(/theme-(\w+)/) || [])[1] || '');
  const usedIn = (kind) =>
    Object.keys(BY_CONSOLE)
      .filter((c) => BY_CONSOLE[c].includes(kind) || (ALSO[kind] || []).includes(c))
      .map((c) => CONSOLE_NAMES[c]);
  const toStage = (x, y) => {
    const r = stage.getBoundingClientRect();
    return { x: ((x - r.left) * 1920) / r.width, y: ((y - r.top) * 1080) / r.height };
  };

  // ---------- Qué juego es (clic derecho o tecla I) ----------
  function visibleArea(el) {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const w = Math.max(0, Math.min(r.right, s.right) - Math.max(r.left, s.left));
    const h = Math.max(0, Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top));
    return w * h;
  }
  function best(list) {
    let pick = null;
    let area = 0;
    list.forEach((el) => {
      const a = visibleArea(el);
      if (a > area) (area = a), (pick = el);
    });
    return pick;
  }
  function selectedGameId() {
    // 1) el juego que está abierto (pantalla de canal, ficha, tarjeta…)
    const cur = best([...themeRoot.querySelectorAll('[data-game-current]')].filter((e) => e.dataset.gameCurrent && !e.closest('[hidden]')));
    if (cur) return cur.dataset.gameCurrent;
    // 2) el juego marcado
    const sel = best([...themeRoot.querySelectorAll('[data-game-id].sel, [data-game-id].focus, [data-game-id].kfocus, .sel [data-game-id], .focus [data-game-id]')].filter((e) => !e.closest('[hidden]')));
    return sel ? sel.dataset.gameId : null;
  }

  // Los clics y la rueda dentro del menú o la ventana no llegan al menú de la consola de atrás
  function shield(el) {
    ['pointerdown', 'mousedown', 'wheel', 'dblclick'].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation()));
  }

  // ---------- Menú del clic derecho ----------
  let menu = null; // { el, items, sel, id }
  let menuPide = 0;
  async function openMenu(id, x, y, modo = '') {
    closeMenu();
    const pide = ++menuPide;
    const info = await call('getGameCustom', id);
    if (!info || pide !== menuPide) return;
    const el = document.createElement('div');
    el.className = 'ge-ctx';
    const items =
      modo === 'quitar'
        ? [
            { label: 'Sí, quitar', run: () => quitar(id) },
            { label: 'No', run: () => {} },
          ]
        : [
            { label: 'Cambiar imágenes', run: () => openEditor(id) },
            { label: 'Editar descripción', run: () => openEditor(id, { focus: 'desc' }) },
            { label: 'Renombrar', run: () => openEditor(id, { focus: 'name' }) },
            ...(info.type === 'steam' ? [{ label: 'Ver capturas', run: () => capturas(id) }] : []),
            { label: 'Ocultar', run: () => ocultar(id) },
            ...(info.removable ? [{ label: 'Quitar de la lista', run: () => openMenu(id, x, y, 'quitar') }] : []),
            { label: 'Abrir su carpeta', run: () => call('openGameFolder', id) },
          ];
    shield(el);
    el.innerHTML = `<div class="ge-ctx-title"></div>${items.map((it, i) => `<button class="ge-ci" data-i="${i}"><span>${esc(it.label)}</span></button>`).join('')}`;
    el.querySelector('.ge-ctx-title').textContent = modo === 'quitar' ? `¿Quitar ${info.name} de la lista?` : info.name;
    host().appendChild(el);
    const p = toStage(x, y);
    const w = 460;
    const h = 90 + items.length * 78;
    el.style.left = `${Math.min(p.x, 1920 - w - 20)}px`;
    el.style.top = `${Math.min(p.y, 1080 - h - 20)}px`;
    menu = { el, items, sel: 0, id };
    el.querySelectorAll('.ge-ci').forEach((b) => {
      b.addEventListener('mouseenter', () => setMenu(Number(b.dataset.i)));
      b.addEventListener('click', () => pickMenu(Number(b.dataset.i)));
    });
    setMenu(0);
  }
  function setMenu(i) {
    if (!menu) return;
    menu.sel = (i + menu.items.length) % menu.items.length;
    menu.el.querySelectorAll('.ge-ci').forEach((b) => b.classList.toggle('kf', Number(b.dataset.i) === menu.sel));
  }
  function pickMenu(i) {
    const it = menu && menu.items[i];
    closeMenu();
    if (it) it.run();
  }
  function closeMenu() {
    if (menu) menu.el.remove();
    menu = null;
  }

  // ---------- Capturas de Steam (la ventanita común) ----------
  async function capturas(id) {
    const info = await call('getGameCustom', id);
    if (!info) return;
    if (info.type !== 'steam') return toast('Las capturas son las que sacas con Steam (F12): este juego no es de Steam');
    closeEditor();
    window.NostalHubUtil.screenshotsSheet({ id, name: info.name }, api);
  }

  // ---------- Ocultar y quitar ----------
  async function ocultar(id) {
    const r = await call('hideGame', id, true);
    if (!r || !r.ok) return;
    closeEditor();
    toast(`Se ocultó ${r.name}. Para que vuelva: Ajustes → Juegos → Juegos ocultos`);
  }
  async function quitar(id) {
    const r = await call('removeGame', id);
    if (!r || !r.ok) return toast((r && r.message) || 'No se pudo quitar.');
    closeEditor();
    toast(`Se quitó ${r.name}. Sus imágenes y horas quedan guardadas.`);
  }

  // ---------- Ventana para cambiar las imágenes ----------
  let ed = null; // { el, id, info, all, rows, r, c }
  async function openEditor(id, opts = {}) {
    closeEditor();
    const info = await call('getGameCustom', id);
    if (!info) return;
    const el = document.createElement('div');
    el.className = 'ge-wrap';
    el.innerHTML = `<div class="ge-panel"><div class="ge-head"><div class="ge-title"></div><div class="ge-sub"></div></div><div class="ge-body"></div><div class="ge-msg"></div><div class="ge-foot"></div></div>`;
    host().appendChild(el);
    el.addEventListener('pointerdown', (e) => {
      if (e.target === el) closeEditor();
    });
    shield(el);
    ed = { el, id, info, all: false, r: 0, c: 0, rows: [] };
    render();
    if (opts.focus === 'name') {
      const t = el.querySelector('input.ge-text');
      const ri = ed.rows.findIndex((row) => row.includes(t));
      if (ri >= 0) setKf(ri, 0);
      setTimeout(() => t && (t.focus(), t.select()), 50);
    } else if (opts.focus === 'desc') {
      const t = el.querySelector('textarea.ge-text');
      const ri = ed.rows.findIndex((row) => row.includes(t));
      if (ri >= 0) setKf(ri, 0);
      setTimeout(() => t && t.focus(), 50);
    }
  }
  function closeEditor() {
    if (!ed) return;
    closeCrop();
    ed.el.classList.add('leave');
    const el = ed.el;
    ed = null;
    setTimeout(() => el.remove(), 200);
  }

  function slotHtml(kind) {
    const s = SLOTS[kind];
    const st = ed.info.slots[kind] || {};
    const url = st.custom || st.auto;
    let prev;
    if (kind === 'model') prev = st.custom ? `<div class="ge-file">${esc(st.customName)}</div>` : '<div class="ge-empty">Sin modelo</div>';
    else if (kind === 'music') prev = st.custom ? `<div class="ge-file">${esc(st.customName)}</div><audio src="${st.custom}" controls preload="none"></audio>` : '<div class="ge-empty">Sin música</div>';
    else if (url && st.isVideo) prev = `<video src="${url}" muted loop autoplay playsinline></video>`;
    else if (url) prev = `<img src="${url}" alt="" draggable="false" />`;
    else prev = `<div class="ge-empty">${kind === 'video' ? 'Sin video' : 'Sin imagen'}</div>`;
    const none = { video: 'Sin video', model: 'Sin modelo', music: 'Sin música', bubble: 'Automática', square: 'Automática', thumb: 'Automática' }[kind] || 'Sin imagen';
    const state = st.custom ? ({ model: 'Tu modelo', video: 'Tu video', music: 'Tu música' }[kind] || 'Tu imagen') : url ? (kind === 'bubble' ? 'La carátula' : 'La de Steam') : none;
    const clear = st.custom ? `<button class="ge-b" data-a="clear">${st.auto || kind === 'bubble' ? 'Volver a la automática' : 'Quitar'}</button>` : '';
    const used = ed.all ? `<div class="ge-used">Se ve en: ${esc(usedIn(kind).join(', '))}</div>` : '';
    return `<div class="ge-slot${st.custom ? ' is-custom' : ''}" data-kind="${kind}">
      <div class="ge-prev shape-${s.shape}">${prev}<div class="ge-drop">Suelta aquí</div></div>
      <div class="ge-info">
        <div class="ge-name">${esc(s.label)}<span class="ge-state">${state}</span></div>
        <div class="ge-hint">${esc(s.hint)}</div>${used}
        <div class="ge-btns"><button class="ge-b" data-a="pick">Elegir archivo</button>${kind === 'model' || kind === 'music' ? '' : '<button class="ge-b" data-a="paste">Pegar</button>'}${clear}</div>
      </div>
    </div>`;
  }

  function render(keepFocus = false) {
    if (!ed) return;
    const tid = themeId();
    const kinds = ed.all ? ALL : BY_CONSOLE[tid] || ALL;
    const d = ed.info.description;
    ed.el.querySelector('.ge-title').textContent = ed.info.name;
    ed.el.querySelector('.ge-sub').textContent = ed.all ? 'Todas las imágenes, de todas las consolas' : `Lo que se ve en ${CONSOLE_NAMES[tid] || 'esta consola'}`;
    const typed = ed.el.querySelector('textarea.ge-text');
    const draft = typed && typed.dataset.dirty ? typed.value : null;
    const typedName = ed.el.querySelector('input.ge-text');
    const draftName = typedName && typedName.dataset.dirty ? typedName.value : null;
    const n = ed.info;
    ed.el.querySelector('.ge-body').innerHTML = `
      <div class="ge-grid">${kinds.map(slotHtml).join('')}</div>
      <div class="ge-desc">
        <div class="ge-name">Descripción<span class="ge-state">${d.custom ? 'La tuya' : d.steam ? 'La de Steam' : 'Sin descripción'}</span></div>
        <textarea class="ge-text" maxlength="800" spellcheck="true" placeholder="${esc(d.steam ? 'Escribe la tuya, o deja la de Steam' : 'Escribe una descripción para este juego')}"></textarea>
        <div class="ge-btns"><button class="ge-b" data-a="desc-save">Guardar descripción</button>${d.custom ? `<button class="ge-b" data-a="desc-clear">${d.steam ? 'Usar la de Steam' : 'Borrar'}</button>` : ''}</div>
      </div>
      <div class="ge-desc ge-nombre">
        <div class="ge-name">Nombre<span class="ge-state">${n.customName ? 'El tuyo' : 'El original'}</span></div>
        <input class="ge-text" maxlength="80" spellcheck="false" placeholder="${esc(n.originalName || n.name)}" />
        <div class="ge-btns"><button class="ge-b" data-a="name-save">Guardar nombre</button>${n.customName ? `<button class="ge-b" data-a="name-clear">Volver a “${esc(n.originalName)}”</button>` : ''}</div>
      </div>`;
    const inp = ed.el.querySelector('input.ge-text');
    inp.value = draftName != null ? draftName : n.name;
    if (draftName != null) inp.dataset.dirty = '1';
    inp.addEventListener('input', () => (inp.dataset.dirty = '1'));
    const ta = ed.el.querySelector('textarea.ge-text');
    ta.value = draft != null ? draft : d.custom || d.steam || '';
    if (draft != null) ta.dataset.dirty = '1';
    ta.addEventListener('input', () => (ta.dataset.dirty = '1'));
    ed.el.querySelector('.ge-foot').innerHTML = `
      <button class="ge-b" data-a="all">${ed.all ? `Solo ${esc(CONSOLE_NAMES[tid] || 'esta consola')}` : 'Ver todas las consolas'}</button>
      <button class="ge-b" data-a="folder">Abrir carpeta</button>
      ${n.type === 'steam' ? '<button class="ge-b" data-a="shots">Capturas</button>' : ''}
      <button class="ge-b" data-a="hide">Ocultar</button>
      ${n.removable ? '<button class="ge-b" data-a="remove">Quitar de la lista</button>' : ''}
      <span class="ge-gap"></span>
      <button class="ge-b main" data-a="close">Listo</button>`;
    bind();
    buildRows();
    if (keepFocus) setKf(Math.min(ed.r, ed.rows.length - 1), ed.c);
    else setKf(0, 0);
  }

  function msg(text, ok = true) {
    if (!ed) return;
    const m = ed.el.querySelector('.ge-msg');
    m.textContent = text || '';
    m.classList.toggle('bad', !ok);
    m.classList.remove('pop');
    m.offsetWidth;
    m.classList.add('pop');
  }
  async function apply(promise, okText, kind) {
    const res = await promise;
    if (!ed || !res) return;
    if (res.canceled) return;
    if (!res.ok) return msg(res.message || 'No se pudo cambiar.', false);
    if (res.crop) return openCrop(kind, res.crop);
    if (res.info) ed.info = res.info;
    render(true);
    msg(okText);
  }

  function bind() {
    const el = ed.el;
    el.querySelectorAll('.ge-slot').forEach((slot) => {
      const kind = slot.dataset.kind;
      slot.querySelectorAll('[data-a]').forEach((b) =>
        b.addEventListener('click', () => {
          if (b.dataset.a === 'pick') apply(call('pickGameFile', ed.id, kind), 'Listo, ya se ve en el menú.', kind);
          else if (b.dataset.a === 'paste') apply(call('pasteGameFile', ed.id, kind), 'Listo, se usó la imagen copiada.', kind);
          else if (b.dataset.a === 'clear') apply(call('clearGameFile', ed.id, kind), 'Listo, volvió la imagen automática.');
        })
      );
      // Arrastrar un archivo (o una imagen desde el navegador) al cuadro
      const prev = slot.querySelector('.ge-prev');
      prev.addEventListener('dragover', (e) => {
        e.preventDefault();
        slot.classList.add('drag');
      });
      prev.addEventListener('dragleave', () => slot.classList.remove('drag'));
      prev.addEventListener('drop', (e) => {
        e.preventDefault();
        slot.classList.remove('drag');
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        const p = file && api.pathForFile ? api.pathForFile(file) : '';
        const url = (e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain') || '').split('\n')[0].trim();
        if (p) apply(call('setGameFileFrom', ed.id, kind, { path: p }), 'Listo, ya se ve en el menú.', kind);
        else if (url) apply(call('setGameFileFrom', ed.id, kind, { url }), 'Listo, ya se ve en el menú.', kind);
      });
    });
    const ta = el.querySelector('textarea.ge-text');
    el.querySelectorAll('.ge-desc:not(.ge-nombre) [data-a]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.a === 'desc-save') {
          const d = ed.info.description;
          const text = ta.value.trim();
          // si quedó igual a la de Steam, no se guarda una copia
          const same = !d.custom && text === (d.steam || '').trim();
          ta.dataset.dirty = '';
          if (same) return msg('Es la misma descripción de Steam, no hay nada que guardar.');
          apply(call('setGameDescription', ed.id, text), text ? 'Descripción guardada.' : 'Descripción borrada.');
        } else {
          ta.dataset.dirty = '';
          apply(call('setGameDescription', ed.id, ''), ed.info.description.steam ? 'Listo, se usa la descripción de Steam.' : 'Descripción borrada.');
        }
      })
    );
    const inp = el.querySelector('input.ge-text');
    el.querySelectorAll('.ge-nombre [data-a]').forEach((b) =>
      b.addEventListener('click', () => {
        const text = b.dataset.a === 'name-save' ? inp.value.trim() : '';
        inp.dataset.dirty = '';
        if (b.dataset.a === 'name-save' && text === ed.info.name) return msg('Es el mismo nombre, no hay nada que guardar.');
        apply(call('renameGame', ed.id, text), text && text !== ed.info.originalName ? 'Nombre guardado. Ya se ve en todas las consolas.' : 'Listo, volvió el nombre original.');
      })
    );
    el.querySelectorAll('.ge-foot [data-a]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.a === 'hide') return ocultar(ed.id);
        if (b.dataset.a === 'shots') return capturas(ed.id);
        if (b.dataset.a === 'remove') {
          // Dos pasos: el primero solo pregunta
          if (!b.classList.contains('warn')) {
            b.classList.add('warn');
            b.textContent = 'Sí, quitarlo';
            return msg('Se quita de la lista; sus imágenes y horas quedan guardadas. Aprieta otra vez para confirmar.', false);
          }
          return quitar(ed.id);
        }
        if (b.dataset.a === 'all') {
          ed.all = !ed.all;
          render();
          setKf(ed.rows.length - 1, 0);
        } else if (b.dataset.a === 'folder') call('openGameFolder', ed.id);
        else closeEditor();
      })
    );
  }

  // Filas para moverse con las flechas: cada cuadro, la descripción y los botones de abajo
  function buildRows() {
    const el = ed.el;
    ed.rows = [
      ...[...el.querySelectorAll('.ge-slot')].map((s) => [...s.querySelectorAll('.ge-b')]),
      [el.querySelector('textarea.ge-text')],
      [...el.querySelectorAll('.ge-desc:not(.ge-nombre) .ge-b')],
      [el.querySelector('input.ge-text')],
      [...el.querySelectorAll('.ge-nombre .ge-b')],
      [...el.querySelectorAll('.ge-foot .ge-b')],
    ].filter((r) => r.length);
    ed.rows.forEach((row, ri) =>
      row.forEach((b, ci) =>
        b.addEventListener('mouseenter', () => {
          if (ed) setKf(ri, ci, false);
        })
      )
    );
  }
  function setKf(r, c, scroll = true) {
    if (!ed || !ed.rows.length) return;
    ed.r = Math.max(0, Math.min(ed.rows.length - 1, r));
    ed.c = Math.max(0, Math.min(ed.rows[ed.r].length - 1, c));
    ed.el.querySelectorAll('.kf').forEach((x) => x.classList.remove('kf'));
    const t = ed.rows[ed.r][ed.c];
    t.classList.add('kf');
    const slot = t.closest('.ge-slot, .ge-desc');
    ed.el.querySelectorAll('.ge-slot.on, .ge-desc.on').forEach((x) => x.classList.remove('on'));
    if (slot) slot.classList.add('on');
    if (scroll) (slot || t).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // ---------- Recortar la imagen antes de guardarla ----------
  // El marco tiene la forma de ese espacio (o libre): se mueve arrastrándolo o con las flechas y cambia de tamaño con
  // las esquinas, la rueda o Q / E. "Usar completa" guarda el archivo tal cual.
  const CROP_RATIOS = {
    tile: [['16:9', 16 / 9], ['Libre', 0]],
    hero: [['Ancho', 1920 / 620], ['16:9', 16 / 9], ['Libre', 0]],
    logo: [['Libre', 0]],
    cover: [['Caja 2:3', 2 / 3], ['Libre', 0]],
    square: [['Cuadrado', 1]],
    thumb: [['Cuadrado', 1], ['Libre', 0]],
    bubble: [['Círculo', 1]],
    icon0: [['Icono PS3', 320 / 176], ['Libre', 0]],
  };
  const CROP_BOX_W = 1640;
  const CROP_BOX_H = 760;
  const CROP_MAX_SIDE = 4096;
  let crop = null; // { el, kind, data, img, W, H, s, ratios, ri, x, y, w, h, busy }

  async function openCrop(kind, data) {
    closeCrop();
    const img = new Image();
    img.src = data.preview;
    try {
      await img.decode();
    } catch {
      return msg('No se pudo abrir esa imagen.', false);
    }
    if (!ed) return;
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    const s = Math.min(CROP_BOX_W / W, CROP_BOX_H / H);
    const ratios = CROP_RATIOS[kind] || [['Libre', 0]];
    const el = document.createElement('div');
    el.className = `gc-wrap${kind === 'bubble' ? ' round' : ''}`;
    el.innerHTML = `
      <div class="gc-head"><b>Recortar: ${esc(SLOTS[kind].label)}</b><span class="gc-size"></span></div>
      <div class="gc-area"><div class="gc-pic" style="width:${Math.round(W * s)}px;height:${Math.round(H * s)}px">
        <div class="gc-frame"><i class="gc-grid"></i>${['nw', 'ne', 'sw', 'se'].map((c) => `<b class="gc-h ${c}" data-c="${c}"></b>`).join('')}</div>
      </div></div>
      <div class="gc-foot">
        <div class="gc-ratios">${ratios.length > 1 ? ratios.map(([label], i) => `<button class="gc-btn" data-r="${i}">${esc(label)}</button>`).join('') : ''}</div>
        <div class="gc-hints"><span class="gc-key">Q / E</span> Tamaño${ratios.length > 1 ? '<span class="gc-key">O</span> Forma' : ''}<span class="gc-key">Esc</span> Cancelar</div>
        <button class="gc-btn" data-a="whole"><span class="gc-key">I</span> Usar completa</button>
        <button class="gc-btn main" data-a="save"><span class="gc-key">Enter</span> Recortar y guardar</button>
      </div>`;
    el.querySelector('.gc-pic').prepend(img);
    img.className = 'gc-img';
    img.draggable = false;
    ed.el.appendChild(el);
    crop = { el, kind, data, img, W, H, s, ratios, ri: 0, x: 0, y: 0, w: W, h: H, busy: false };
    fitCrop();
    const frame = el.querySelector('.gc-frame');
    frame.addEventListener('pointerdown', cropDrag);
    el.querySelector('.gc-area').addEventListener('wheel', (e) => {
      e.preventDefault();
      sizeCrop(e.deltaY > 0 ? 0.95 : 1.05);
    });
    el.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => setCropRatio(Number(b.dataset.r))));
    el.querySelector('[data-a="whole"]').addEventListener('click', cropWhole);
    el.querySelector('[data-a="save"]').addEventListener('click', cropSave);
  }
  function closeCrop() {
    if (crop) crop.el.remove();
    crop = null;
  }
  const cropRatio = () => crop.ratios[crop.ri][1];
  // El marco más grande de esa forma, al centro
  function fitCrop() {
    const r = cropRatio();
    crop.w = r ? Math.min(crop.W, crop.H * r) : crop.W;
    crop.h = r ? crop.w / r : crop.H;
    crop.x = (crop.W - crop.w) / 2;
    crop.y = (crop.H - crop.h) / 2;
    paintCrop();
  }
  function setCropRatio(i) {
    crop.ri = (i + crop.ratios.length) % crop.ratios.length;
    fitCrop();
  }
  function paintCrop() {
    const { s, x, y, w, h } = crop;
    crop.x = Math.max(0, Math.min(crop.W - w, x));
    crop.y = Math.max(0, Math.min(crop.H - h, y));
    const f = crop.el.querySelector('.gc-frame');
    Object.assign(f.style, { left: `${crop.x * s}px`, top: `${crop.y * s}px`, width: `${w * s}px`, height: `${h * s}px` });
    crop.el.querySelector('.gc-size').textContent = `${Math.round(w)} × ${Math.round(h)}`;
    crop.el.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('on', Number(b.dataset.r) === crop.ri));
  }
  // Cambia el tamaño sin moverse del centro
  function sizeCrop(k) {
    const r = cropRatio();
    const min = Math.min(32, crop.W, crop.H);
    const cx = crop.x + crop.w / 2;
    const cy = crop.y + crop.h / 2;
    let w = crop.w * k;
    let h = crop.h * k;
    if (r) {
      w = Math.max(r >= 1 ? min * r : min, Math.min(w, crop.W, crop.H * r));
      h = w / r;
    } else {
      w = Math.max(min, Math.min(w, crop.W));
      h = Math.max(min, Math.min(h, crop.H));
    }
    Object.assign(crop, { w, h, x: cx - w / 2, y: cy - h / 2 });
    paintCrop();
  }
  function cropDrag(e) {
    if (e.button !== 0 || !crop) return;
    e.preventDefault();
    const corner = e.target.dataset.c;
    const scale = (stage.getBoundingClientRect().width / 1920) * crop.s; // pantalla → píxeles de la imagen
    const start = { px: e.clientX, py: e.clientY, x: crop.x, y: crop.y, w: crop.w, h: crop.h };
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const move = (ev) => {
      if (!crop) return;
      const dx = (ev.clientX - start.px) / scale;
      const dy = (ev.clientY - start.py) / scale;
      if (!corner) {
        crop.x = start.x + dx;
        crop.y = start.y + dy;
      } else {
        // La esquina contraria se queda quieta
        const left = corner.includes('w');
        const up = corner.includes('n');
        const ax = left ? start.x + start.w : start.x;
        const ay = up ? start.y + start.h : start.y;
        const roomW = left ? ax : crop.W - ax;
        const roomH = up ? ay : crop.H - ay;
        const min = Math.min(32, crop.W, crop.H);
        let w = Math.max(min, Math.min(roomW, start.w + (left ? -dx : dx)));
        let h = Math.max(min, Math.min(roomH, start.h + (up ? -dy : dy)));
        const r = cropRatio();
        if (r) {
          w = Math.min(Math.max(w, h * r), roomW, roomH * r);
          h = w / r;
        }
        Object.assign(crop, { w, h, x: left ? ax - w : ax, y: up ? ay - h : ay });
      }
      paintCrop();
    };
    const up = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
      target.removeEventListener('pointercancel', up);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', up);
  }
  async function cropWhole() {
    if (!crop || crop.busy) return;
    crop.busy = true;
    const { data, kind } = crop;
    const res = await call('setGameFileFrom', ed.id, kind, { path: data.source, whole: true });
    closeCrop();
    apply(Promise.resolve(res), 'Listo, se guardó la imagen completa.');
  }
  async function cropSave() {
    if (!crop || crop.busy) return;
    crop.busy = true;
    const { img, x, y, w, h, kind, data } = crop;
    const k = Math.min(1, CROP_MAX_SIDE / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
    // Las fotos siguen como JPG; lo que puede tener transparencia, como PNG
    const jpg = data.ext === '.jpg' || data.ext === '.jpeg';
    const blob = await new Promise((r) => c.toBlob(r, jpg ? 'image/jpeg' : 'image/png', 0.92));
    if (!crop) return;
    if (!blob) {
      crop.busy = false;
      return msg('No se pudo recortar esa imagen.', false);
    }
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const res = await call('cropGameFile', ed.id, kind, bytes, jpg ? '.jpg' : '.png');
    closeCrop();
    apply(Promise.resolve(res), 'Listo, se guardó el recorte.');
  }
  function cropKey(k) {
    const step = Math.max(1, Math.round(Math.min(crop.W, crop.H) / 100));
    if (k === 'Escape' || k === 'Backspace') closeCrop();
    else if (k === 'Enter' || k === ' ') cropSave();
    else if (k === 'i' || k === 'I') cropWhole();
    else if (k === 'o' || k === 'O') setCropRatio(crop.ri + 1);
    else if (k === 'q' || k === 'Q' || k === 'PageUp') sizeCrop(0.95);
    else if (k === 'e' || k === 'E' || k === 'PageDown') sizeCrop(1.05);
    else if (k.startsWith('Arrow')) {
      crop.x += k === 'ArrowLeft' ? -step : k === 'ArrowRight' ? step : 0;
      crop.y += k === 'ArrowUp' ? -step : k === 'ArrowDown' ? step : 0;
      paintCrop();
    }
  }

  // ---------- Teclado (mientras el menú o la ventana están abiertos, el tema no recibe las teclas) ----------
  window.addEventListener(
    'keydown',
    (e) => {
      if (ed && !ed.el.isConnected) ed = null;
      if (crop && !crop.el.isConnected) crop = null;
      if (menu && !menu.el.isConnected) menu = null;
      const setupOpen = document.getElementById('setup') && !document.getElementById('setup').hidden;
      if (setupOpen) return;
      const k = e.key;
      if (crop) {
        e.stopImmediatePropagation();
        e.preventDefault();
        cropKey(k);
        return;
      }
      if (menu) {
        e.stopImmediatePropagation();
        e.preventDefault();
        if (k === 'ArrowDown') setMenu(menu.sel + 1);
        else if (k === 'ArrowUp') setMenu(menu.sel - 1);
        else if (k === 'Enter' || k === ' ') pickMenu(menu.sel);
        else if (k === 'Escape' || k === 'Backspace') closeMenu();
        return;
      }
      if (ed) {
        e.stopImmediatePropagation();
        const ta = ed.el.querySelector('textarea.ge-text');
        const inp = ed.el.querySelector('input.ge-text');
        if (inp && document.activeElement === inp) {
          if (k === 'Escape') {
            e.preventDefault();
            inp.blur();
          } else if (k === 'Enter') {
            e.preventDefault();
            inp.blur();
            ed.el.querySelector('[data-a="name-save"]').click();
          }
          return; // se escribe normal
        }
        if (document.activeElement === ta) {
          if (k === 'Escape') {
            e.preventDefault();
            ta.blur();
          } else if (k === 'Enter' && e.ctrlKey) {
            e.preventDefault();
            ed.el.querySelector('[data-a="desc-save"]').click();
          }
          return; // se escribe normal
        }
        e.preventDefault();
        if (k === 'Escape' || k === 'Backspace') closeEditor();
        else if (k === 'ArrowDown') setKf(ed.r + 1, ed.c);
        else if (k === 'ArrowUp') setKf(ed.r - 1, ed.c);
        else if (k === 'ArrowRight') setKf(ed.r, ed.c + 1);
        else if (k === 'ArrowLeft') setKf(ed.r, ed.c - 1);
        else if (k === 'Enter' || k === ' ') {
          const t = ed.rows[ed.r][ed.c];
          if (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT') t.focus();
          else t.click();
        }
        return;
      }
      // Tecla I: imágenes del juego marcado. Tecla F: sus capturas de Steam
      if ((k === 'i' || k === 'I' || k === 'f' || k === 'F') && !e.ctrlKey && !e.altKey && !themeRoot.hidden && !document.body.classList.contains('playing')) {
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if ((k === 'f' || k === 'F') && document.querySelector('.ms-overlay')) return; // (otra ventanita abierta)
        const id = selectedGameId();
        if (id) {
          e.stopImmediatePropagation();
          e.preventDefault();
          if (k === 'f' || k === 'F') capturas(id);
          else openEditor(id);
        }
      }
    },
    true
  );

  // Clic derecho sobre un juego
  themeRoot.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (ed || document.body.classList.contains('playing')) return;
    const el = e.target.closest('[data-game-id], [data-game-current]');
    const id = el && (el.dataset.gameId || el.dataset.gameCurrent);
    if (id) openMenu(id, e.clientX, e.clientY);
    else closeMenu();
  });
  // Clic derecho sobre un juego del menú principal (los que muestra cada estilo, con data-game-id)
  if (selectorEl)
    selectorEl.addEventListener('contextmenu', (e) => {
      const el = e.target.closest('[data-game-id]');
      if (!el || ed) return;
      e.preventDefault();
      openMenu(el.dataset.gameId, e.clientX, e.clientY);
    });
  // Clic afuera cierra el menú
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (menu && !menu.el.contains(e.target)) closeMenu();
    },
    true
  );

  window.NostalHubGameEditor = { open: openEditor, menu: openMenu };
})();
