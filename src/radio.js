// Radio de YouTube: tus playlists de YouTube (y lo que vas agregando a la cola, como un bot de Discord: un video, lo que
// buscas por nombre o una playlist entera) suenan en NostalHub con yt-dlp (lo instalas tú, como un emulador: NostalHub
// no lo trae). yt-dlp lee la playlist y da la dirección del audio de cada canción; el audio suena en una ventana escondida
// (renderer/radio/, radio-preload.js) que maneja main.js con un "reproductor" ({ load, cmd, dispose }).
// Lo que entrega view() tiene la misma forma que el estado de Spotify (src/spotify.js): así el panel de música, los menús,
// la barra encima del juego y sus atajos funcionan igual con las dos.
// Sin cuenta de Google: solo playlists públicas u ocultas (no listadas). Sin "me gusta" ni dispositivos.

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const LIST_TTL_MS = 6 * 3600 * 1000; // la lista de canciones de una playlist se guarda 6 h
const URL_TTL_MS = 3 * 3600 * 1000; // la dirección del audio vence a las ~6 h: se usa 3 h como mucho
const QUEUE = 30; // canciones que se muestran en la cola
const MAX_FAILS = 3; // canciones seguidas que no se pudieron tocar antes de rendirse (yt-dlp desactualizado, sin internet…)
const SEARCH = 5; // resultados al buscar por nombre

// ---------- Ayudantes (sin estado: se prueban solos) ----------

// El número de la playlist en un enlace ("...?list=PL..." o el número solo). null si no es de una playlist.
function listId(text) {
  const s = String(text || '').trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    const id = u.searchParams.get('list');
    return id && /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : null;
  } catch {}
  return /^(PL|OL|RD|UU|FL|LL)[A-Za-z0-9_-]{8,}$/.test(s) ? s : null;
}

// El número de un video en un enlace (watch?v=, youtu.be/, shorts/, live/, music.youtube…) o el número solo. null si no.
function videoId(text) {
  const s = String(text || '').trim();
  try {
    const u = new URL(s);
    if (!/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i.test(u.hostname)) return null;
    const v = u.searchParams.get('v');
    if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    const m = /^\/(?:shorts\/|live\/|embed\/)?([A-Za-z0-9_-]{11})(?:\/|$)/.exec(u.pathname);
    if (m && (/youtu\.be$/i.test(u.hostname) || /^\/(shorts|live|embed)\//.test(u.pathname))) return m[1];
    return null;
  } catch {}
  return /^[A-Za-z0-9_-]{11}$/.test(s) && /[0-9_-]|[A-Z].*[a-z]|[a-z].*[A-Z]/.test(s) ? s : null;
}

// Por qué YouTube no dejó: un aviso claro en vez del error de yt-dlp (en inglés)
function porQue(msg) {
  const m = String(msg || '');
  if (/confirm your age|age[- ]restricted|inappropriate for some users/i.test(m))
    return 'Ese video tiene restricción de edad: YouTube pide iniciar sesión para verlo. Búscalo por nombre: otra subida del mismo video suele no tenerla.';
  if (/not a bot/i.test(m)) return 'YouTube pidió confirmar que no eres un bot. Espera unos minutos y prueba de nuevo.';
  if (/private/i.test(m)) return 'Ese video es privado.';
  if (/members[- ]only|join this channel/i.test(m)) return 'Ese video es solo para miembros del canal.';
  if (/unavailable|not available|removed|terminated|copyright/i.test(m)) return 'Ese video no se puede ver (borrado o bloqueado).';
  return `No se pudo: ${m.replace(/^ERROR:\s*(\[[^\]]*\]\s*)?([A-Za-z0-9_-]{11}:\s*)?/, '')}`;
}

// Título y artista a partir del título del video: "Artista - Canción (Official Video)" → { artist, title }.
// Si no tiene guion, el artista es el canal (sin " - Topic" ni "VEVO").
const BASURA = /\s*[([](?:official|oficial|lyrics?|letra|audio|video|videoclip|music video|visualizer|hd|4k|remaster(?:ed)?|mv|m\/v|live|en vivo|color coded)[^)\]]*[)\]]/gi;
function songOf(videoTitle, channel) {
  let t = String(videoTitle || '').replace(BASURA, '').replace(/\s+/g, ' ').trim();
  const ch = String(channel || '').replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').trim();
  const m = t.match(/^(.+?)\s+[-–—|]\s+(.+)$/);
  if (m) return { artist: m[1].trim(), title: m[2].replace(/\s*[|].*$/, '').trim() };
  return { artist: ch, title: t };
}

// Orden aleatorio de 0..n-1 con `primero` adelante (la que suena no cambia al activar el aleatorio)
function mezclar(n, primero = null, rnd = Math.random) {
  const out = Array.from({ length: n }, (_, i) => i).filter((i) => i !== primero);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return primero == null ? out : [primero, ...out];
}

// ¿Dónde está yt-dlp? En el PATH (winget lo deja en WinGet\Links; pip, en la carpeta Scripts de Python) o donde lo deja
// winget. → { path, via: 'winget' | 'pip' | 'exe' } o null
function buscarYtDlp({ env = process.env, existe = fs.existsSync, leerDir = fs.readdirSync } = {}) {
  const local = env.LOCALAPPDATA || '';
  const candidatos = [];
  for (const dir of String(env.PATH || env.Path || '').split(';')) if (dir) candidatos.push(path.join(dir, 'yt-dlp.exe'));
  candidatos.push(path.join(local, 'Microsoft', 'WinGet', 'Links', 'yt-dlp.exe'));
  try {
    const pk = path.join(local, 'Microsoft', 'WinGet', 'Packages');
    for (const d of leerDir(pk)) if (/^yt-dlp\.yt-dlp_/i.test(d)) candidatos.push(path.join(pk, d, 'yt-dlp.exe'));
  } catch {}
  const p = candidatos.find((c) => {
    try {
      return existe(c);
    } catch {
      return false;
    }
  });
  if (!p) return null;
  return { path: p, via: /winget/i.test(p) ? 'winget' : /python/i.test(p) || /[\\/]Scripts[\\/]/i.test(p) ? 'pip' : 'exe' };
}

// Cómo actualizar yt-dlp según cómo se instaló: el comando que se abre en una terminal
function comandoActualizar(info, existe = fs.existsSync) {
  if (!info) return null;
  if (info.via === 'winget') return 'winget upgrade -e --id yt-dlp.yt-dlp';
  if (info.via === 'pip') {
    const py = path.join(path.dirname(path.dirname(info.path)), 'python.exe');
    return `"${existe(py) ? py : 'python'}" -m pip install -U yt-dlp`;
  }
  return `"${info.path}" -U`;
}
const COMANDO_INSTALAR = 'winget install -e --id yt-dlp.yt-dlp';

class Radio {
  // config: el de main.js (config.data.ytPlaylists, radioVolume). player: { load({ url, volume, title, artist, cover }),
  // cmd(nombre, valor), dispose() }.
  // run(args) → Promise<stdout> (yt-dlp; en las pruebas, uno falso). onUpdate(): avisa que cambió algo.
  constructor({ dataDir, config, player = null, run = null, log = () => {}, onUpdate = () => {} }) {
    this.config = config;
    this.player = player;
    this.log = log;
    this.onUpdate = onUpdate;
    this.cacheDir = path.join(dataDir, 'cache', 'radio');
    this.runOverride = run;
    this.ytdlp = undefined; // undefined = sin buscar todavía
    this.list = null; // { id, title, items: [{ id, title, channel, duration }] }
    this.now = null; // lo que suena (de tu cola o de la playlist)
    this.fromList = false;
    this.added = []; // tu cola: lo que agregaste (suena antes que la playlist)
    this.history = []; // lo que ya sonó: { item, fromList, pos }
    this.stopped = false; // se acabó todo (lo próximo que agregues empieza solo)
    this.order = [];
    this.pos = 0;
    this.playing = false;
    this.posMs = 0;
    this.at = Date.now();
    this.durMs = 0;
    this.loading = false;
    this.fails = 0;
    this.error = null;
    this.shuffle = false;
    this.repeat = 'off'; // 'off' | 'context' (la playlist) | 'track' (la canción)
    this.urls = new Map(); // id del video → { url, at }
    this.token = 0; // para no tocar una canción que se pidió antes que la última
  }

  get volume() {
    const v = Number(this.config.data.radioVolume);
    return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 70;
  }
  get playlists() {
    return Array.isArray(this.config.data.ytPlaylists) ? this.config.data.ytPlaylists : [];
  }

  // ---------- yt-dlp ----------
  find(force = false) {
    if (force || this.ytdlp === undefined) this.ytdlp = buscarYtDlp();
    return this.ytdlp;
  }
  run(args, timeout = 90000) {
    if (this.runOverride) return this.runOverride(args);
    const y = this.find();
    if (!y) return Promise.reject(new Error('Falta instalar yt-dlp'));
    return new Promise((res, rej) =>
      execFile(y.path, [...args, '--no-warnings'], { windowsHide: true, timeout, maxBuffer: 64 * 1024 * 1024 }, (err, out, errOut) => {
        if (err) return rej(new Error(String(errOut || err.message).split('\n').filter(Boolean).pop() || err.message));
        res(String(out));
      })
    );
  }
  // Lo que muestra la ventana de "Conectar": si está yt-dlp, cómo actualizarlo y las playlists guardadas
  info() {
    const y = this.find(true);
    return { found: !!y, via: y ? y.via : null, install: COMANDO_INSTALAR, update: comandoActualizar(y), playlists: this.playlists };
  }

  // ---------- Playlists guardadas ----------
  async loadList(id, force = false) {
    const file = path.join(this.cacheDir, `lista-${id}.json`);
    if (!force) {
      try {
        const c = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (Date.now() - c.at < LIST_TTL_MS && c.items && c.items.length) return c;
      } catch {}
    }
    const out = await this.run(['--flat-playlist', '-J', `https://www.youtube.com/playlist?list=${id}`]);
    const j = JSON.parse(out);
    const items = (j.entries || [])
      .filter((e) => e && e.id && e.title && !/^\[(private|deleted) video\]$/i.test(e.title))
      .map((e) => ({ id: String(e.id), title: String(e.title), channel: String(e.channel || e.uploader || ''), duration: Number(e.duration) || 0 }));
    const c = { at: Date.now(), id, title: String(j.title || 'Playlist de YouTube'), items };
    try {
      fs.mkdirSync(this.cacheDir, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(c));
    } catch {}
    return c;
  }
  async addPlaylist(url) {
    const id = listId(url);
    if (!id) return { ok: false, message: 'Ese enlace no es de una playlist: tiene que tener "list=" (abre la playlist en YouTube y copia el enlace de arriba).' };
    if (!this.find(true)) return { ok: false, message: 'Primero instala yt-dlp (paso 1).' };
    let c;
    try {
      c = await this.loadList(id, true);
    } catch (e) {
      this.log(`no se pudo leer la playlist ${id}: ${e.message}`);
      return { ok: false, message: /private|privad|does not exist|unavailable/i.test(e.message) ? 'YouTube no deja ver esa playlist: tiene que ser pública u oculta (no privada).' : `No se pudo leer la playlist: ${e.message}` };
    }
    if (!c.items.length) return { ok: false, message: 'La playlist está vacía (o todos sus videos son privados).' };
    const p = { id, title: c.title, count: c.items.length, cover: `https://i.ytimg.com/vi/${c.items[0].id}/hqdefault.jpg` };
    this.config.data.ytPlaylists = [p, ...this.playlists.filter((x) => x.id !== id)];
    this.config.save();
    return { ok: true, playlist: p };
  }
  removePlaylist(id) {
    this.config.data.ytPlaylists = this.playlists.filter((x) => x.id !== id);
    this.config.save();
    return { ok: true };
  }

  // ---------- Tocar ----------
  // Como un bot de Discord: lo que agregas (un video, lo que buscaste o una playlist entera) va a tu cola (this.added) y
  // suena primero; cuando se acaba, sigue la playlist elegida (this.list, en this.order desde this.pos). this.now es lo que
  // suena y this.history lo que ya sonó (para "anterior").
  current() {
    return this.now || null;
  }
  listItem(p) {
    return this.list ? this.list.items[this.order[p]] : null;
  }
  async play(id) {
    let c;
    try {
      c = await this.loadList(id);
    } catch (e) {
      this.log(`playlist ${id}: ${e.message}`);
      this.error = `No se pudo leer la playlist: ${e.message}`;
      this.emit();
      return { ok: false, message: this.error };
    }
    if (!c.items.length) return { ok: false, message: 'La playlist está vacía.' };
    this.list = c;
    this.order = this.shuffle ? mezclar(c.items.length) : c.items.map((_, i) => i);
    this.fails = 0;
    this.error = null;
    const saved = this.playlists.find((p) => p.id === id);
    if (saved && (saved.count !== c.items.length || saved.title !== c.title)) {
      Object.assign(saved, { title: c.title, count: c.items.length });
      this.config.save();
    }
    this.config.data.radioLast = id;
    this.config.save();
    return this.playAt(0);
  }
  async streamUrl(videoId) {
    const c = this.urls.get(videoId);
    if (c && Date.now() - c.at < URL_TTL_MS) return c.url;
    const out = await this.run(['-f', 'bestaudio[ext=m4a]/bestaudio', '-g', '--no-playlist', `https://www.youtube.com/watch?v=${videoId}`], 60000);
    const url = out.split('\n').map((l) => l.trim()).find((l) => /^https?:/.test(l));
    if (!url) throw new Error('yt-dlp no dio la dirección del audio');
    this.urls.set(videoId, { url, at: Date.now() });
    return url;
  }
  // Toca la canción `pos` de la playlist
  playAt(pos, intento = 0) {
    if (!this.list) return { ok: false };
    this.pos = Math.max(0, Math.min(this.order.length - 1, pos));
    return this.playItem(this.listItem(this.pos), { fromList: true, intento });
  }
  async playItem(item, { fromList = false, intento = 0, history = intento === 0 } = {}) {
    if (!item) return { ok: false };
    if (history && this.now && this.now !== item) {
      this.history.push({ item: this.now, fromList: this.fromList, pos: this.pos });
      if (this.history.length > 50) this.history.shift();
    }
    this.now = item;
    this.fromList = fromList;
    this.stopped = false;
    const t = ++this.token;
    this.loading = true;
    this.posMs = 0;
    this.at = Date.now();
    this.durMs = (item.duration || 0) * 1000;
    this.emit();
    try {
      const url = await this.streamUrl(item.id);
      if (t !== this.token) return { ok: true };
      const s = songOf(item.title, item.channel);
      if (this.player) this.player.load({ url, volume: this.volume / 100, title: s.title, artist: s.artist, cover: `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg` });
      this.playing = true;
      this.loading = false;
      this.emit();
      this.prefetch();
      return { ok: true };
    } catch (e) {
      if (t !== this.token) return { ok: true };
      this.log(`no se pudo tocar "${item.title}": ${e.message}`);
      return this.failed(intento);
    }
  }
  // La siguiente se pide antes, para que el cambio de canción sea al tiro
  prefetch() {
    const next = this.added[0] || this.listItem(this.pos + 1);
    if (next) this.streamUrl(next.id).catch(() => {});
  }
  // No se pudo tocar: una vez más con una dirección nueva y, si no, la siguiente (hasta MAX_FAILS seguidas)
  failed(intento) {
    const item = this.current();
    if (item) this.urls.delete(item.id);
    if (intento === 0) return this.fromList ? this.playAt(this.pos, 1) : this.playItem(item, { intento: 1 });
    this.fails++;
    if (this.fails >= MAX_FAILS) {
      this.playing = false;
      this.loading = false;
      this.error = 'No se pudo tocar la música. Si YouTube cambió algo, actualiza yt-dlp (Ajustes → Cuentas → YouTube).';
      this.emit();
      return { ok: false, message: this.error };
    }
    return this.advance(1);
  }
  advance(dir) {
    if (dir > 0) {
      if (this.added.length) return this.playItem(this.added.shift());
      if (!this.list) return this.stop();
      let p = this.pos + 1;
      if (p >= this.order.length) {
        if (this.repeat === 'off' && this.ended) return this.stop();
        if (this.shuffle) this.order = mezclar(this.order.length);
        p = 0;
      }
      return this.playAt(p);
    }
    // Anterior: lo que sonó antes (y lo que suena vuelve a quedar como siguiente)
    const prev = this.history.pop();
    if (prev) {
      if (this.now && !this.fromList) this.added.unshift(this.now);
      if (prev.fromList) this.pos = prev.pos;
      return this.playItem(prev.item, { fromList: prev.fromList, history: false });
    }
    if (this.list && this.fromList) return this.playAt(this.pos > 0 ? this.pos - 1 : this.order.length - 1);
    return this.seek0();
  }
  seek0() {
    if (this.player) this.player.cmd('seek', 0);
    this.posMs = 0;
    this.at = Date.now();
    this.emit();
    return { ok: true };
  }
  stop() {
    this.playing = false;
    this.stopped = true; // se acabó todo: lo próximo que agregues empieza solo
    if (this.player) this.player.cmd('pause');
    this.emit();
    return { ok: true };
  }

  // ---------- Agregar a la cola (lo que pegas o escribes) ----------
  // → { ok, kind: 'video' | 'playlist' | 'search', items, title } o { ok: false, message }
  async resolve(text) {
    const s = String(text || '').trim();
    if (!s) return { ok: false, message: 'Pega un enlace o escribe el nombre de una canción.' };
    if (!this.find()) return { ok: false, message: 'Falta instalar yt-dlp (Ajustes → Cuentas → YouTube).' };
    try {
      const vid = videoId(s);
      const lid = listId(s);
      // Un enlace con playlist (también el de una canción que suena dentro de una: watch?v=…&list=…) agrega la playlist
      // entera, empezando por esa canción
      if (lid) {
        const c = await this.loadList(lid);
        let desde = vid;
        try {
          desde = new URL(s).searchParams.get('v') || vid;
        } catch {}
        const i = desde ? c.items.findIndex((x) => x.id === desde) : -1;
        const items = i > 0 ? [...c.items.slice(i), ...c.items.slice(0, i)] : c.items;
        if (items.length) return { ok: true, kind: 'playlist', title: c.title, items };
      }
      if (vid) return { ok: true, kind: 'video', items: [await this.videoInfo(vid)] };
      if (/^https?:\/\//i.test(s)) return { ok: false, message: 'Ese enlace no es de un video ni de una playlist de YouTube.' };
      const j = JSON.parse(await this.run(['--flat-playlist', '-J', `ytsearch${SEARCH}:${s}`]));
      const items = (j.entries || []).filter((e) => e && e.id && e.title).map((e) => ({ id: String(e.id), title: String(e.title), channel: String(e.channel || e.uploader || ''), duration: Number(e.duration) || 0 }));
      return items.length ? { ok: true, kind: 'search', items } : { ok: false, message: 'No encontré nada con ese nombre.' };
    } catch (e) {
      this.log(`no se pudo agregar "${s.slice(0, 80)}": ${e.message}`);
      return { ok: false, message: porQue(e.message) };
    }
  }
  // Un video: su nombre, canal y duración, y de paso la dirección del audio (así suena al tiro)
  async videoInfo(id) {
    const out = await this.run(['-f', 'bestaudio[ext=m4a]/bestaudio', '--no-playlist', '--print', '%(id)s', '--print', '%(title)s', '--print', '%(channel,uploader)s', '--print', '%(duration)s', '--print', 'urls', `https://www.youtube.com/watch?v=${id}`], 60000);
    const [vid, title, channel, duration, ...rest] = out.split('\n').map((l) => l.trim());
    const url = rest.find((l) => /^https?:/.test(l));
    if (url) this.urls.set(vid || id, { url, at: Date.now() });
    return { id: vid || id, title: title || 'Video de YouTube', channel: channel && channel !== 'NA' ? channel : '', duration: Number(duration) || 0 };
  }
  // Agrega a tu cola. Si no suena nada, empieza al tiro. → { ok, count, started }
  enqueue(items) {
    const limpios = (Array.isArray(items) ? items : [])
      .filter((x) => x && /^[A-Za-z0-9_-]{6,}$/.test(String(x.id)))
      .slice(0, 500)
      .map((x) => ({ id: String(x.id), title: String(x.title || 'Video de YouTube'), channel: String(x.channel || ''), duration: Number(x.duration) || 0 }));
    if (!limpios.length) return { ok: false, message: 'No había nada para agregar.' };
    this.added.push(...limpios);
    const started = !this.now || this.stopped;
    if (started) this.advance(1);
    else {
      this.emit();
      if (this.added.length === limpios.length) this.prefetch();
    }
    return { ok: true, count: limpios.length, started };
  }

  // Lo que avisa la ventana del audio
  onPlayer(evt) {
    if (!evt || !this.now) return;
    if (evt.type === 'time' || evt.type === 'playing' || evt.type === 'paused') {
      this.posMs = Math.round((Number(evt.pos) || 0) * 1000);
      this.at = Date.now();
      if (evt.dur && Number.isFinite(evt.dur)) this.durMs = Math.round(evt.dur * 1000);
      if (evt.type === 'playing') {
        this.playing = true;
        this.fails = 0;
        this.error = null;
        this.retried = null;
      }
      if (evt.type === 'paused') this.playing = false;
      this.emit();
    } else if (evt.type === 'ended') {
      if (this.repeat === 'track') return this.fromList ? this.playAt(this.pos) : this.playItem(this.now, { history: false });
      this.ended = true;
      const r = this.advance(1);
      this.ended = false;
      return r;
    } else if (evt.type === 'error') {
      this.log(`el audio falló (${evt.message || 'sin detalle'})`);
      // La primera vez se reintenta con una dirección nueva (puede haber vencido); la segunda, se pasa a la siguiente
      const item = this.current();
      const otraVez = !!item && this.retried === item.id;
      this.retried = item ? item.id : null;
      return this.failed(otraVez ? 1 : 0);
    } else if (evt.type === 'cmd') {
      return this.control(evt.cmd); // teclas multimedia del teclado (Windows le avisa a la ventana del audio)
    }
  }

  // ---------- Controles (los mismos nombres que Spotify) ----------
  async control(cmd, arg) {
    switch (cmd) {
      case 'playlist':
        return this.play(String(arg || ''));
      case 'toggle':
        if (!this.now || this.stopped) {
          if (this.added.length || (this.list && this.stopped)) return this.advance(1);
          const last = this.config.data.radioLast || (this.playlists[0] && this.playlists[0].id);
          return last ? this.play(last) : { ok: false, message: 'Agrega una canción o elige una playlist de YouTube.' };
        }
        if (this.loading) return { ok: true };
        this.playing = !this.playing;
        if (this.player) this.player.cmd(this.playing ? 'play' : 'pause');
        this.at = Date.now();
        this.emit();
        return { ok: true };
      case 'next':
        return this.advance(1);
      case 'prev': {
        const pos = this.posMs + (this.playing ? Date.now() - this.at : 0);
        if (pos > 3000) return this.seek0();
        return this.advance(-1);
      }
      case 'shuffle': {
        this.shuffle = !this.shuffle;
        if (this.list) {
          const cur = this.fromList ? this.order[this.pos] : null;
          this.order = this.shuffle ? mezclar(this.order.length, cur) : this.list.items.map((_, i) => i);
          this.pos = cur == null ? (this.shuffle ? -1 : this.pos) : this.shuffle ? 0 : cur;
        }
        this.emit();
        return { ok: true };
      }
      case 'repeat':
        this.repeat = { off: 'context', context: 'track', track: 'off' }[this.repeat];
        this.emit();
        return { ok: true };
      case 'volume': {
        const v = Math.round(Math.max(0, Math.min(100, arg && typeof arg === 'object' ? Number(arg.value) || 0 : this.volume + (Number(arg) || 0))));
        this.config.data.radioVolume = v;
        this.config.save();
        if (this.player) this.player.cmd('volume', v / 100);
        this.emit();
        return { ok: true };
      }
      case 'skipto': {
        // La cola que se ve: primero lo que agregaste y después lo que sigue de la playlist
        const n = Math.max(0, Number(arg) || 0);
        if (n < this.added.length) {
          this.added.splice(0, n);
          return this.playItem(this.added.shift());
        }
        const k = n - this.added.length;
        this.added = [];
        return this.playAt(this.pos + 1 + k);
      }
      case 'like':
      case 'device':
        return { ok: false, message: 'Eso no se puede con YouTube.' };
      default:
        return { ok: false };
    }
  }

  // ---------- Lo que ve la interfaz (misma forma que src/spotify.js) ----------
  view() {
    const base = { supported: true, app: 'youtube', appName: 'YouTube', radio: { ytdlp: this.ytdlp === undefined ? null : !!this.ytdlp, error: this.error, playlist: this.list ? this.list.title : null, added: this.added.length } };
    const item = this.current();
    if (!item) return { ...base, running: false, playing: false, title: '', artist: '', cover: null };
    const s = songOf(item.title, item.channel);
    const cover = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    const fila = (it, added) => {
      const q = songOf(it.title, it.channel);
      return { title: q.title, artist: q.artist, cover: cover(it.id), added };
    };
    const queue = this.added.slice(0, QUEUE).map((it) => fila(it, true));
    if (this.list) for (let i = this.pos + 1; i < this.order.length && queue.length < QUEUE; i++) queue.push(fila(this.listItem(i), false));
    return {
      ...base,
      running: true,
      playing: this.playing && !this.loading && !this.stopped,
      title: s.title,
      artist: s.artist,
      album: this.fromList && this.list ? this.list.title : 'Tu cola',
      cover: cover(item.id),
      hasApi: true,
      progressMs: this.posMs,
      durationMs: this.durMs,
      at: this.at,
      shuffle: this.shuffle,
      repeat: this.repeat,
      liked: null,
      device: { name: 'NostalHub', type: 'Computer', volume: this.volume, canVolume: true },
      queue,
    };
  }
  emit() {
    this.onUpdate(this.view());
  }

  dispose() {
    this.token++;
    if (this.player) this.player.dispose();
  }
}

module.exports = { Radio, porQue, listId, videoId, songOf, mezclar, buscarYtDlp, comandoActualizar, COMANDO_INSTALAR };
