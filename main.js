// Proceso principal: ventana en la segunda pantalla, bandeja del sistema,
// arranque con Windows, juegos y arte.

const { app, BrowserWindow, Tray, Menu, screen, ipcMain, shell, session, nativeImage, dialog, clipboard, globalShortcut } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const { Config, displayName } = require('./src/config');
const steam = require('./src/steam');
const media = require('./src/media');
const { Launcher } = require('./src/launcher');
const { PlayLog } = require('./src/playlog');
const { Respaldo } = require('./src/respaldo');
const { Versiones } = require('./src/version');
const emulators = require('./src/emulators');
const opciones = require('./src/opciones');
const registro = require('./src/registro'); // cache\nostalhub.log: lo que falla sin verse
const { RetroAchievements } = require('./src/retroachievements');
const { DiscordPresence } = require('./src/discord-presence');
const { SteamWeb } = require('./src/steamweb');
const { AchievementWatcher, gamerscore, trophyTier } = require('./src/achievements');
const minecraft = require('./src/minecraft');
const { Letras } = require('./src/letras');
const barraMusica = require('./src/barra-musica');
const { MinecraftIcons } = require('./src/minecraft-icons');
const { Overlay } = require('./src/overlay');
const { Spotify, MUSIC_APPS } = require('./src/spotify');
const { Radio } = require('./src/radio');
const { SpotifyWeb } = require('./src/spotify-web');

const IS_DEV = process.argv.includes('--dev');

const APP_NAME = 'NostalHub';
const APP_ID = 'cl.xarlord.nostalhub';
// Nombres anteriores de la app: su carpeta de datos se traspasa sola y su arranque con Windows se quita
const OLD_NAMES = [{ dir: 'Canales', id: 'cl.cristobal.canales' }];

// Cambia las rutas guardadas en config.json que apuntaban a la carpeta vieja
function fixSavedPaths(file, oldDir, newDir) {
  try {
    const low = oldDir.toLowerCase();
    const walk = (v) => {
      if (typeof v === 'string') return v.toLowerCase().startsWith(low) ? newDir + v.slice(oldDir.length) : v;
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
      return v;
    };
    const data = walk(JSON.parse(fs.readFileSync(file, 'utf8')));
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    registro.anotar('carpeta vieja', e); // corre antes de saber la carpeta de datos: sale por la consola
  }
}

// Si existe la carpeta de datos con el nombre viejo y aún no la nueva, la traspasa
// (consolas, imágenes, claves de Steam y Discord, sesión de Discord, ajustes).
function migrateDataDir(appData, newDir) {
  if (fs.existsSync(newDir)) return;
  for (const old of OLD_NAMES) {
    const oldDir = path.join(appData, old.dir);
    if (!fs.existsSync(oldDir)) continue;
    try {
      fs.renameSync(oldDir, newDir);
    } catch {
      try {
        fs.cpSync(oldDir, newDir, { recursive: true }); // si estaba en uso, se copia
      } catch {
        continue;
      }
    }
    fixSavedPaths(path.join(newDir, 'config.json'), oldDir, newDir);
    return;
  }
}

app.setName(APP_NAME);
const USER_DATA = path.join(app.getPath('appData'), APP_NAME);
migrateDataDir(app.getPath('appData'), USER_DATA);
app.setPath('userData', USER_DATA);
if (process.platform === 'win32') app.setAppUserModelId(APP_ID);

// Una sola instancia: si ya está abierta, no abre otra.
if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

const DATA_DIR = app.getPath('userData');
registro.iniciar(DATA_DIR);
const { anotar } = registro;
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const CUSTOM_DIR = path.join(DATA_DIR, 'personalizar');
const CONSOLES_DIR = path.join(DATA_DIR, 'consolas');

const config = new Config(DATA_DIR);
let win = null;
let tray = null;
const launcher = new Launcher((gameId, reason) => {
  send('game:ended', { gameId, reason });
  barraMusica.desactivar(); // se fue "Jugando a…"
  refreshSteamUser(); // actualiza "jugado por última vez" y horas
  // Al cerrar un juego de Steam: sus logros y horas de nuevo (Steam tarda unos segundos en subirlos)
  const g = config.games.find((x) => x.id === gameId);
  if (g && g.appId && g.type === 'steam') {
    const again = () => {
      if (steamUser && steamWeb.key) steamWeb.refreshGame(g.appId, steamUser.steamId).then(sendSummary);
      refreshSteamUser(true);
    };
    setTimeout(again, 4000);
    setTimeout(again, 30000);
  }
});
// Logros de Steam y de RetroAchievements, sumados en un solo total
function allAchievements() {
  const s = steamWeb.summary();
  const r = retro.summary();
  return { done: s.done + r.done, total: s.total + r.total, perGame: { ...s.perGame, ...r.perGame }, hasKey: !!steamWeb.key || retro.connected };
}
function sendSummary() {
  send('steam:summary', allAchievements());
}
const steamWeb = new SteamWeb(DATA_DIR);
const { DiscordVoice } = require('./src/discord');
// Conexión con la API de Spotify (opcional, Premium): cola, avance, aleatorio, repetir, me gusta, volumen, dispositivo
const spotifyWeb = new SpotifyWeb({
  dataDir: DATA_DIR,
  onUpdate: () => {
    if (typeof spotify !== 'undefined') spotify.emit();
    send('spotify:web', spotifyWeb.peek());
  },
  enabled: () => config.data.spotifyApi !== false, // Ajustes → Música → "Spotify conectado directamente"
  log: (line) => spotify && spotify.log(`spotify (api): ${line}`),
});
// Radio de YouTube (src/radio.js): tus playlists de YouTube con yt-dlp. El audio suena en una ventana escondida
// (renderer/radio/) que se crea la primera vez que se toca algo y se queda abierta mientras la app esté abierta.
function radioPlayer() {
  let w = null;
  let listo = false;
  let pendientes = [];
  const enviar = (canal, ...a) => (listo && w && !w.isDestroyed() ? w.webContents.send(canal, ...a) : pendientes.push([canal, a]));
  const ventana = () => {
    if (w && !w.isDestroyed()) return w;
    listo = false;
    w = new BrowserWindow({
      show: false,
      width: 320,
      height: 120,
      skipTaskbar: true,
      webPreferences: { preload: path.join(__dirname, 'radio-preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' },
    });
    w.loadFile(path.join(__dirname, 'renderer', 'radio', 'index.html'));
    w.on('closed', () => ((w = null), (listo = false)));
    return w;
  };
  ipcMain.on('radio:ready', (e) => {
    if (!w || e.sender !== w.webContents) return;
    listo = true;
    for (const [canal, a] of pendientes.splice(0)) w.webContents.send(canal, ...a);
  });
  return {
    load(datos) {
      ventana();
      pendientes = pendientes.filter(([canal]) => canal !== 'radio:load'); // solo la última canción pedida
      enviar('radio:load', datos);
    },
    cmd(nombre, valor) {
      if (w && !w.isDestroyed()) enviar('radio:cmd', nombre, valor);
    },
    dispose() {
      if (w && !w.isDestroyed()) w.destroy();
      w = null;
    },
  };
}
const radio = new Radio({
  dataDir: DATA_DIR,
  config,
  player: radioPlayer(),
  log: (line) => spotify && spotify.log(`radio: ${line}`),
  onUpdate: () => typeof spotify !== 'undefined' && config.data.musicApp === 'youtube' && spotify.emit(),
});
ipcMain.on('radio:evento', (_e, evt) => radio.onPlayer(evt));
const spotify = new Spotify((state) => (send('spotify:update', state), barraMusica.musica(state)), path.join(DATA_DIR, 'cache', 'spotify.log'), {
  getApp: () => config.data.musicApp || 'spotify', // Spotify, Apple Music, YouTube Music, YouTube (radio) o automático
  web: spotifyWeb,
  radio,
  useWeb: () => config.data.spotifyApi !== false,
});
const discord = new DiscordVoice({
  dataDir: DATA_DIR,
  onUpdate: (state) => send('discord:update', state),
  log: (line) => {
    try {
      fs.mkdirSync(path.join(DATA_DIR, 'cache'), { recursive: true });
      fs.appendFileSync(path.join(DATA_DIR, 'cache', 'discord.log'), `${new Date().toISOString().slice(0, 19)}  ${line}\r\n`);
    } catch {}
  },
});

// ---------- Contador de horas y presencia en Discord ----------
const DISCORD_PRESENCE_ID = '1556550846261493780'; // ID (público) de la aplicación "NostalHub" del portal de Discord
const CONSOLE_NAMES = { wii: 'Wii', ps2: 'PS2', x360: 'Xbox 360', ps3: 'PS3', ps4: 'PS4', vita: 'PS Vita', switch: 'Switch', '3ds': '3DS', xone: 'Xbox One' };
const TRACK_EVERY_MS = 15000;
const playLog = new PlayLog(path.join(DATA_DIR, 'estadisticas.db'), (m) => anotar('horas', m));
// Copia diaria de las horas y de config.json en la carpeta cache/respaldos (las últimas 7; nunca las claves)
const respaldo = new Respaldo({ dataDir: DATA_DIR, playLog, log: (m) => anotar('respaldo', m) });
// Versión nueva en GitHub (una vez al día): un aviso y "Descargar NostalHub X" en Ajustes → General. Novedades al actualizar.
const versiones = new Versiones({
  actual: app.getVersion(),
  config,
  log: (m) => anotar('version', m),
  avisar: (n) => send('toast', `Hay una versión nueva de NostalHub (${n.version}). Descárgala en Ajustes → General`),
});
const retro = new RetroAchievements({ dataDir: DATA_DIR, log: (m) => anotar('retro', m) });
const presence = new DiscordPresence({ clientId: DISCORD_PRESENCE_ID, log: (m) => anotar('presencia', m) });
let trackTimer = null;
let tracking = false;

// El juego abierto ahora: el de Steam (aunque se haya abierto por fuera) o el que abrió NostalHub
async function playingGame() {
  const appId = await steam.getRunningAppId();
  const onSteam = appId && config.games.find((g) => g.type === 'steam' && Number(g.appId) === appId);
  if (onSteam) return onSteam;
  const id = launcher.playingId();
  return id ? config.findGame(id) : null;
}
// Con qué se buscan los logros de un juego (el número de Steam, o el de RetroAchievements)
function achievementKey(g) {
  return g.appId || (g.raId && retro.connected ? retro.key(g.raId) : null);
}
function presenceActivity(game) {
  const clip = (s) => String(s).slice(0, 128);
  if (game) {
    const key = achievementKey(game);
    const per = key && allAchievements().perGame[key];
    const emu = game.type === 'emulator' && emulators.EMULATORS[game.emulator];
    const name = displayName(game);
    return {
      details: clip(name.length >= 2 ? name : `Juego ${name}`),
      ...(per && per.total ? { state: `${per.done} de ${per.total} logros` } : emu ? { state: `Emulador de ${emu.system}` } : {}),
      timestamps: { start: Math.round(playLog.cur ? playLog.cur.startedAt / 1000 : Date.now() / 1000) },
      assets:
        game.type === 'steam'
          ? { large_image: `https://cdn.akamai.steamstatic.com/steam/apps/${game.appId}/header.jpg`, large_text: clip(name), small_image: 'nostalhub', small_text: 'NostalHub' }
          : emu && game.media && game.media.cover
            ? { large_image: media.emulatorArtUrl(game.rom, emu.artRepo, 'Named_Boxarts', (game.media || {}).artName), large_text: clip(name), small_image: 'nostalhub', small_text: 'NostalHub' }
            : { large_image: 'nostalhub', large_text: 'NostalHub' },
    };
  }
  const name = CONSOLE_NAMES[config.data.lastConsole];
  return {
    details: name ? `En el menú de ${name}` : 'En el selector de consolas',
    assets: { large_image: 'nostalhub', large_text: 'NostalHub' },
  };
}
// El último juego abierto desde una consola de NostalHub: sus sesiones se anotan con esa consola (Resumen → Por consola)
let launchedFrom = null; // { gameId, console, at }
const LAUNCH_WAIT_MS = 3 * 60 * 1000; // lo que puede tardar un juego en aparecer abierto (Steam, launchers)
async function trackTick() {
  if (tracking) return;
  tracking = true;
  try {
    const game = await playingGame();
    if (!game && launchedFrom && Date.now() - launchedFrom.at > LAUNCH_WAIT_MS) launchedFrom = null; // ya se cerró
    playLog.tick(game && launchedFrom && launchedFrom.gameId === game.id ? { ...game, console: launchedFrom.console } : game);
    retroTick(game);
    presence.set(config.data.discordPresence && DISCORD_PRESENCE_ID ? presenceActivity(game) : null);
  } catch (e) {
    anotar('horas', e);
  }
  tracking = false;
}

// ---------- Juegos de emulador y RetroAchievements (src/juegos-emulador.js) ----------
const juegosEmulador = require('./src/juegos-emulador');
juegosEmulador.registrar({ config, retro, dataDir: DATA_DIR, ventana: () => win, showAchievement, sendSummary, pushGamesSoon, ensureCustomFolders, refreshMedia: (o) => refreshMedia(o), send }); // refreshMedia viene de src/biblioteca.js, más abajo
const { startRetroLog, retroTick, linkRetroGames, refreshRetroTotals, syncEmulatorGames, addEmulatorGames } = juegosEmulador;

function openStats() {
  showWindow();
  send('shell:stats');
}

// En la app instalada, MANUAL.md queda afuera del archivo comprimido (app.asar.unpacked) para poder abrirlo
const MANUAL_FILE = path.join(__dirname, 'MANUAL.md').replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);

// Usuario de Steam de este PC y sus estadísticas locales (última vez jugado, horas)
let steamUser = null;
let localStats = {};
let webPlay = {}; // horas y última vez jugado según los servidores de Steam (más al día que el archivo local)
async function refreshSteamUser(force = false) {
  try {
    const prevAccount = steamUser && steamUser.accountId;
    steamUser = await steam.getSteamUser();
    // Logros al instante: vigila los archivos de logros de esa cuenta
    if (steamUser && steamUser.accountId && (steamUser.accountId !== prevAccount || !achWatcher.watcher)) {
      achWatcher.start(await steam.findSteamPath(), steamUser.accountId);
    }
    localStats = steamUser ? await steam.getLocalAppStats(steamUser.accountId) : {};
    if (steamUser && steamWeb.key) webPlay = await steamWeb.playtimes(steamUser.steamId, force ? 0 : 10 * 60 * 1000);
  } catch (e) {
    anotar('steam', `no se pudo leer el usuario: ${e.message}`);
  }
  pushGamesSoon();
}

// ---------- Logros encima del juego (con el estilo de la consola que estás usando) ----------
// Pantalla donde aparecen: la principal de Windows o la que elijas en Ajustes → Pantalla
function achievementDisplay() {
  const v = config.data.achDisplay;
  if (v && v !== 'primary') {
    const d = sortedDisplays()[Number(v) - 1];
    if (d) return d;
  }
  return screen.getPrimaryDisplay();
}
const overlay = new Overlay({
  dir: __dirname,
  pickDisplay: achievementDisplay,
  // La barra de música y el aviso de logro salen arriba: mientras dura el aviso, la barra se esconde si queda debajo
  onShow: (pos) => barraMusica.tapar(true, pos),
  onHide: () => barraMusica.tapar(false),
});
// Barra de música encima del juego (src/barra-musica.js): en la misma pantalla que los logros, siempre o solo en "Jugando a…"
barraMusica.registrar({ dir: __dirname, config, spotify, pickDisplay: achievementDisplay, send: (...a) => send(...a), anotar, mostrarVentana: () => showWindow() });
const ACH_STYLES = ['x360', 'ps3', 'ps4', 'vita', 'wii', 'ps2', 'switch', '3ds', 'xone']; // las que tienen aviso propio (ver renderer/overlay)
const PLAYSTATION = ['ps3', 'ps4', 'vita'];
function showAchievement(a, { test = false, estilo = null } = {}) {
  if (config.data.achOverlay === false) return test && send('toast', 'Los logros sobre el juego están apagados (Ajustes → Pantalla)');
  const last = estilo || config.data.lastConsole || ''; // (estilo: solo para pruebas)
  const style = ACH_STYLES.includes(last) ? last : 'x360';
  const ss = soundSettings();
  const sound = (consoleAssets([style])[style] || {}).achievement || null;
  const base = { style, sound, volume: Math.max(0.5, ss.sfxVolume || 0.6) };
  overlay.show({ ...base, name: a.name, gamerscore: a.gamerscore, tier: a.tier || 'bronze', icon: a.icon });
  // Completaste todos los logros del juego: en las PlayStation sale además el trofeo de platino
  if (a.completed && PLAYSTATION.includes(style)) {
    const g = a.appId && config.games.find((x) => String(x.appId) === String(a.appId));
    overlay.show({ ...base, name: a.gameName || (g ? displayName(g) : 'Todos los trofeos'), tier: 'platinum', icon: null });
  }
}
// Logros recién ganados: NostalHub los ve al tiro en los archivos de Steam, pero la lista de internet de Steam tarda unos
// segundos (o minutos) en tenerlos. Mientras, la lista que se pide los marca igual como ganados (ver steam:achievements).
const recientes = new Map(); // appId → Map(id del logro → hora)
function recordarLogro(a) {
  if (!a || !a.appId || !a.id) return;
  const k = String(a.appId);
  const m = recientes.get(k) || new Map();
  m.set(String(a.id), a.time || Date.now());
  recientes.set(k, m);
  setTimeout(() => m.delete(String(a.id)), 15 * 60 * 1000); // para entonces Steam ya lo tiene
}
const achWatcher = new AchievementWatcher({
  onUnlock: (a) => {
    showAchievement(a);
    recordarLogro(a);
    steamWeb.forget(String(a.appId)); // la próxima vez que se pida la lista, de nuevo a Steam
    send('steam:achievement', a); // la lista de logros abierta de ese juego se vuelve a pedir (U.onNewAchievement)
    if (steamWeb.bumpTotal(String(a.appId))) sendSummary(); // "20 de 42" al tiro, sin esperar
  },
  log: (...m) => anotar('logros', m.join(' ')),
});
// Minecraft Java: los progresos salen en su log (src/minecraft.js). Solo se vigila si lo agregaste: el normal (.minecraft) y
// cada modpack de Modrinth (su carpeta va en game.gameDir), cada uno con su vigilante.
// El ícono de cada progreso sale del .jar del juego (src/minecraft-icons.js); si no se encuentra, va la copa.
const mcIconsByDir = new Map(); // carpeta con versions\ → MinecraftIcons
function mcIconsFor(gameDir) {
  const inModrinth = path.relative(path.join(minecraft.MODRINTH_DIR, 'profiles'), gameDir).split(path.sep)[0] !== '..';
  const dir = inModrinth ? path.join(minecraft.MODRINTH_DIR, 'meta') : gameDir; // Modrinth guarda los .jar en meta\versions
  if (!mcIconsByDir.has(dir)) mcIconsByDir.set(dir, new MinecraftIcons({ gameDir: dir, cacheDir: path.join(DATA_DIR, 'cache', 'minecraft'), log: (...m) => anotar('minecraft', m.join(' ')) }));
  return mcIconsByDir.get(dir);
}
const mcWatchers = new Map(); // carpeta del juego → MinecraftWatcher
function syncMinecraftWatcher() {
  const dirs = new Set(config.games.filter((g) => g.type === 'minecraft' && !g.hidden).map((g) => g.gameDir || minecraft.GAME_DIR));
  for (const [dir, w] of mcWatchers) {
    if (dirs.has(dir)) continue;
    w.stop();
    mcWatchers.delete(dir);
  }
  for (const dir of dirs) {
    if (mcWatchers.has(dir)) continue;
    const icons = mcIconsFor(dir);
    const w = new minecraft.MinecraftWatcher({
      gameDir: dir,
      onUnlock: async (a) => {
        const icon = await icons.iconFor(a.name, a.version).catch(() => null);
        showAchievement({ ...a, icon: icon ? fileUrl(icon) : null });
      },
      log: (...m) => anotar('minecraft', m.join(' ')),
    });
    mcWatchers.set(dir, w);
    w.start();
    setTimeout(() => icons.index(w.version), 20000); // deja listos los nombres antes del primer progreso
  }
}
// Los modpacks de la app de Modrinth: uno por juego ("Minecraft: Xars Create Survival"), con sus horas y sus progresos
async function addModrinthPacks() {
  const target = minecraft.findModrinth();
  if (!target) return send('toast', 'No se encontró la app de Modrinth');
  const packs = minecraft.modrinthProfiles();
  if (!packs.length) return send('toast', 'La app de Modrinth no tiene modpacks');
  let added = 0;
  for (const p of packs) {
    const id = `minecraft-modrinth-${media.safeId(p.folder)}`;
    const old = config.games.find((g) => g.id === id);
    if (old) {
      Object.assign(old, { target, gameDir: p.dir }); // por si se movió la app
      continue;
    }
    config.games.push({ id, name: `Minecraft: ${p.name}`, type: 'minecraft', target, gameDir: p.dir, args: [], hidden: false, media: {}, custom: {}, mediaCheckedAt: 0 });
    added++;
  }
  config.save();
  ensureCustomFolders();
  syncMinecraftWatcher();
  pushGamesSoon();
  send('toast', added ? (added === 1 ? 'Se agregó 1 modpack de Minecraft' : `Se agregaron ${added} modpacks de Minecraft`) : 'No hay modpacks nuevos en Modrinth');
}
async function addMinecraft() {
  if (config.games.some((g) => g.type === 'minecraft' && !g.gameDir)) return send('toast', 'Minecraft ya está en la lista');
  const target = minecraft.findLauncher();
  if (!target) return send('toast', 'No se encontró el launcher oficial de Minecraft');
  config.games.push({ id: 'minecraft', name: 'Minecraft', type: 'minecraft', target, args: [], hidden: false, media: {}, custom: {}, mediaCheckedAt: 0 });
  config.save();
  ensureCustomFolders();
  syncMinecraftWatcher();
  pushGamesSoon();
  send('toast', 'Se agregó Minecraft');
}
// Logro de prueba (atajo escondido: Ctrl + Alt + Shift + L), funciona aunque estés dentro de un juego
const FAKE = ['Primeros pasos', 'Coleccionista incansable', 'Sin un rasguño', 'Maestro de la velocidad', 'El más rápido del oeste', 'Leyenda de NostalHub'];
global.nostalhubTestAchievement = (o) => testAchievement(o); // (para pruebas automáticas)
// Atajo escondido para probar los logros sobre el juego (Ctrl + Alt + Shift + L): con `npm run dev` siempre; si no, solo
// mientras NostalHub está en primer plano. Antes quedaba tomado en todo Windows y se lo quitaba a cualquier otro programa.
const TEST_ACC = 'CommandOrControl+Alt+Shift+L';
function testShortcut(on) {
  try {
    if (on && !globalShortcut.isRegistered(TEST_ACC)) globalShortcut.register(TEST_ACC, testAchievement);
    else if (!on && globalShortcut.isRegistered(TEST_ACC)) globalShortcut.unregister(TEST_ACC);
  } catch (e) {
    anotar('atajo', e);
  }
}
function testAchievement(o = {}) {
  const pct = [60, 30, 12, 6, 2, 0.5][Math.floor(Math.random() * 6)];
  const { estilo, ...extra } = o && typeof o === 'object' ? o : {}; // estilo: el de otra consola (pruebas automáticas)
  showAchievement({ name: FAKE[Math.floor(Math.random() * FAKE.length)], gamerscore: gamerscore(pct), tier: trophyTier(pct), icon: null, completed: Math.random() < 0.15, ...extra }, { test: true, estilo });
}

// ---------- Utilidades ----------

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

function fileUrl(p) {
  if (!p || !fs.existsSync(p)) return null;
  const v = Math.round(fs.statSync(p).mtimeMs);
  // El apóstrofo (Baldur's Gate) rompe los url('…') del CSS: se escribe como %27
  return `${pathToFileURL(p).href.replace(/'/g, '%27')}?v=${v}`;
}

// Nombre de carpeta seguro para Windows a partir del nombre del juego.
function folderName(game) {
  return game.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').replace(/[. ]+$/, '').trim() || media.safeId(game.id);
}

function customFilesFor(game) {
  // Acepta personalizar/<Nombre del juego>/ o personalizar/<id>/
  const byName = media.findCustomFiles(path.join(CUSTOM_DIR, folderName(game)));
  const byId = media.findCustomFiles(path.join(CUSTOM_DIR, media.safeId(game.id)));
  return { ...byId, ...byName };
}

// La carpeta de personalización y su LEEME. La carpeta de cada juego ya no se crea sola: aparece cuando
// eliges una imagen desde la app (clic derecho → Cambiar imágenes → Abrir carpeta) o la creas tú.
function ensureCustomFolders() {
  fs.mkdirSync(CUSTOM_DIR, { recursive: true });
  const readme = path.join(CUSTOM_DIR, 'LEEME.txt');
  const text = [
    'Una carpeta por juego, con el nombre del juego. Se crea sola al cambiar una imagen desde la app',
    '(clic derecho sobre el juego -> Cambiar imágenes), o puedes crearla tú. Deja ahí los archivos que',
    'quieras usar en vez del arte automático:',
    '',
    '  video.mp4 / video.webm / video.gif  -> animación de la pantalla de canal',
    '  fondo.jpg / fondo.png               -> fondo de la pantalla de canal',
    '  logo.png                            -> título (mejor con fondo transparente)',
    '  canal.jpg / canal.png / canal.mp4   -> cuadrito del juego en el menú',
    '  modelo.glb / modelo.gltf            -> modelo 3D (tema PS2), por ejemplo exportado desde Blockbench',
    '  caratula.jpg / caratula.png         -> carátula vertical (Xbox 360)',
    '  burbuja.png                         -> burbuja redonda (PS Vita)',
    '  cuadrado.png                        -> imagen cuadrada (Switch, 3DS y Xbox One)',
    '  descripcion.txt                     -> descripción propia del juego (reemplaza la de Steam)',
    '  icono.png                           -> icono del juego en la PS3 (320×176)',
    '  musica.mp3                          -> música que suena al quedarte sobre el juego (Wii y PS3)',
    '  miniatura.png                       -> cuadro del juego en el menú principal (sin entrar a una consola)',
    '',
    'Los cambios se aplican solos al guardar el archivo. Para volver al arte automático, borra el archivo.',
    '',
  ].join('\r\n');
  try {
    if (!fs.existsSync(readme) || fs.readFileSync(readme, 'utf8') !== text) fs.writeFileSync(readme, text, 'utf8');
  } catch {}
}

// Borra las carpetas de juegos que están completamente vacías (las creaba la app antes, una por juego).
// Las que tienen cualquier archivo no se tocan.
function removeEmptyCustomFolders() {
  let removed = 0;
  try {
    for (const e of fs.readdirSync(CUSTOM_DIR, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const dir = path.join(CUSTOM_DIR, e.name);
      try {
        if (fs.readdirSync(dir).length === 0) {
          fs.rmdirSync(dir); // rmdir solo funciona si está vacía
          removed++;
        }
      } catch {}
    }
  } catch {}
  return removed;
}

// Lo que ve la interfaz (rutas convertidas a file:// y prioridades resueltas).
function gamesView() {
  const own = playLog.totals(); // lo que contó NostalHub (para los juegos que no son de Steam)
  return config.games
    .filter((g) => !g.hidden && !g.uninstalled)
    .map((g) => {
      const c = { ...customFilesFor(g), ...pickExisting(g.custom) };
      const mine = g.type !== 'steam' ? own.get(g.id) : null;
      const m = g.media || {};
      const tile = c.tile || m.tile;
      const video = c.video || null;
      return {
        id: g.id,
        name: displayName(g),
        type: g.type,
        tile: fileUrl(tile),
        tileIsVideo: media.isVideoFile(tile),
        tileIsCustom: !!c.tile, // canal.* propio: se muestra tal cual, sin título encima
        tileTitle: config.data.tileTitle !== false,
        hero: fileUrl(c.hero || m.hero || m.tile),
        heroIsReal: !!(c.hero || m.hero), // false = el fondo es la portada (que ya trae el nombre)
        logo: fileUrl(c.logo || m.logo),
        video: fileUrl(video),
        videoIsGif: !!video && /\.gif$/i.test(video),
        trailer: !video && config.data.trailers ? m.trailer || null : null,
        trailerMp4: !video && config.data.trailers ? m.trailerMp4 || null : null,
        model: fileUrl(c.model),
        description: readDescription(c.description) || m.description || '',
        appId: achievementKey(g),
        hasAch: g.type === 'steam' || !!(g.raId && retro.connected), // tiene lista de logros
        cover: fileUrl(c.cover || m.cover), // carátula vertical (Xbox 360)
        bubble: fileUrl(c.bubble), // burbuja redonda propia (PS Vita)
        square: fileUrl(c.square), // imagen cuadrada propia (Switch)
        thumb: fileUrl(c.thumb), // miniatura propia en el menú principal (miniatura.png)
        icon0: fileUrl(c.icon0), // icono propio de la PS3 (320×176)
        header: fileUrl(m.header), // cabecera horizontal de Steam (460×215)
        music: fileUrl(c.music), // música propia del juego (Wii y PS3)
        lastPlayed: Math.max((g.appId && localStats[g.appId] && localStats[g.appId].lastPlayed) || 0, (g.appId && webPlay[g.appId] && webPlay[g.appId].lastPlayed) || 0, (config.data.launchLog || {})[g.id] || 0, (mine && mine.last) || 0),
        // Horas: los de Steam, las de Steam; los demás (Epic, Riot, emuladores…), las que contó NostalHub
        playtimeMin: g.type === 'steam' ? Math.max((localStats[g.appId] && localStats[g.appId].playtimeMin) || 0, (webPlay[g.appId] && webPlay[g.appId].playtimeMin) || 0) : mine ? Math.round(mine.ms / 60000) : 0,
      };
    });
}

function readDescription(file) {
  if (!file) return '';
  try {
    return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim().slice(0, 800);
  } catch {
    return '';
  }
}

function pickExisting(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) if (v && fs.existsSync(v)) out[k] = v;
  return out;
}

let updateTimer = null;
let lastGamesSent = ''; // la última lista mandada: si no cambió nada, no se manda (cada 2 min se revisa Steam)
function pushGamesSoon() {
  clearTimeout(updateTimer);
  updateTimer = setTimeout(() => {
    const games = gamesView();
    const json = JSON.stringify(games); // (las imágenes llevan su fecha en la dirección: cambiar una cambia la lista)
    if (json === lastGamesSent) return;
    lastGamesSent = json;
    send('games:updated', games);
  }, 400);
}

// ---------- Consolas del selector: sus archivos (src/consolas-archivos.js) ----------
const consolasArchivos = require('./src/consolas-archivos');
consolasArchivos.registrar({ config, dataDir: DATA_DIR, consolesDir: CONSOLES_DIR, fileUrl });
const { consoleAssets, consoleBackgroundsDir } = consolasArchivos;

// ---------- Tu biblioteca: Steam, juegos agregados a mano y su arte (src/biblioteca.js) ----------
const biblioteca = require('./src/biblioteca');
biblioteca.registrar({ config, steamUser: () => steamUser, mediaDir: MEDIA_DIR, ventana: () => win, ensureCustomFolders, pushGamesSoon, send });
const { importSteamGames, addGameFromFile, addRiotGames, watchSteamLibrary, refreshMedia } = biblioteca;

// ---------- Pantallas y ventana ----------

function sortedDisplays() {
  return screen.getAllDisplays().sort((a, b) => a.bounds.x - b.bounds.x || a.bounds.y - b.bounds.y);
}

function pickDisplay() {
  const displays = sortedDisplays();
  const primary = screen.getPrimaryDisplay();
  if (config.data.display !== 'auto') {
    const d = displays[Number(config.data.display) - 1];
    if (d) return d;
  }
  const others = displays.filter((d) => d.id !== primary.id);
  if (!others.length) return null;
  const right = others.find((d) => d.bounds.x >= primary.bounds.x + primary.bounds.width);
  return right || others[others.length - 1];
}

const isWindowMode = () => config.data.windowMode === 'window';
// Se comporta como ventana (se mueve, se minimiza, barra de arriba) si elegiste "Ventana", o si en
// pantalla completa no está su pantalla (queda un solo monitor): así no tapa el monitor principal.
// Al volver la segunda pantalla, vuelve sola a pantalla completa.
const actsAsWindow = () => isWindowMode() || !pickDisplay();

// Lo que la barra de arriba necesita saber (modo ventana y si está maximizada)
function windowState() {
  return { mode: actsAsWindow() ? 'window' : 'fullscreen', maximized: !!win && !win.isDestroyed() && win.isMaximized() };
}
function sendWindowState() {
  send('win:state', windowState());
}

// Modo ventana: vuelve a donde estaba (si esa posición sigue dentro de alguna pantalla) o 1280×720 al centro
function placeAsWindow() {
  win.setSkipTaskbar(false); // con barra de tareas, para poder minimizarla y volver
  win.setResizable(true);
  win.setMaximizable(true);
  if (win.isMaximized()) return sendWindowState();
  const b = config.data.windowBounds;
  const fits = b && screen.getAllDisplays().some((d) => b.x < d.workArea.x + d.workArea.width - 80 && b.x + b.width > d.workArea.x + 80 && b.y >= d.workArea.y - 10 && b.y < d.workArea.y + d.workArea.height - 80);
  if (fits) win.setBounds(b);
  else {
    const wa = (pickDisplay() || screen.getPrimaryDisplay()).workArea;
    const w = Math.min(1280, wa.width - 80);
    const h = Math.round((w * 9) / 16);
    win.setBounds({ x: wa.x + Math.round((wa.width - w) / 2), y: wa.y + Math.round((wa.height - h) / 2), width: w, height: h });
  }
  if (config.data.windowMaximized) win.maximize();
  sendWindowState();
}

function placeWindow() {
  if (!win) return;
  const d = pickDisplay();
  if (isWindowMode() || !d) return placeAsWindow();
  if (win.isMaximized()) win.unmaximize();
  win.setResizable(false);
  win.setMaximizable(false);
  win.setSkipTaskbar(config.data.showInTaskbar === false); // en la barra de Windows (salvo que lo apagues), para traerla adelante con un clic
  sendWindowState();
  const area = config.data.fullscreen ? d.bounds : d.workArea;
  win.setBounds(area);
  // Segunda pasada: en Windows con escalas distintas por monitor a veces queda corrido.
  setTimeout(() => win && !win.isDestroyed() && win.setBounds(area), 300);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1920,
    height: 1080,
    show: false,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    minWidth: 640,
    minHeight: 360,
    skipTaskbar: true,
    autoHideMenuBar: true,
    backgroundColor: '#ebebeb',
    title: 'NostalHub',
    icon: path.join(__dirname, 'assets', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required', // la música de fondo suena sin tener que hacer clic primero
    },
  });
  placeWindow();
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  if (!IS_DEV) {
    win.on('focus', () => testShortcut(true));
    win.on('blur', () => testShortcut(false));
  }
  win.once('ready-to-show', () => {
    placeWindow();
    win.showInactive(); // aparece sin robarle el foco a lo que estés haciendo
    if (IS_DEV) win.webContents.openDevTools({ mode: 'detach' });
  });
  // Los enlaces nunca abren ventanas nuevas dentro de la app: las páginas web se abren en el navegador
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // La ventana nunca se va a otra página (por ejemplo, al soltar un archivo fuera del editor de imágenes)
  win.webContents.on('will-navigate', (e, url) => {
    if (url !== win.webContents.getURL()) e.preventDefault();
  });
  // Alt+F4 no la cierra: la app vive en la bandeja. Para cerrarla, "Salir".
  win.on('close', (e) => {
    if (!isQuitting) e.preventDefault();
  });
  win.on('closed', () => (win = null));
  // Modo ventana: recuerda dónde la dejaste y su tamaño
  let saveTimer = null;
  const remember = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!win || win.isDestroyed() || !actsAsWindow() || win.isMinimized()) return;
      config.data.windowMaximized = win.isMaximized();
      if (!win.isMaximized()) config.data.windowBounds = win.getBounds();
      config.save();
    }, 500);
  };
  win.on('move', remember);
  win.on('resize', remember);
  win.on('maximize', () => (remember(), sendWindowState()));
  win.on('unmaximize', () => (remember(), sendWindowState()));
}

// Botones de la barra de arriba (modo ventana)
ipcMain.handle('win:state', () => windowState());
// Mover la ventana arrastrando la barra (se hace a mano: más confiable que la "zona de arrastre" de Windows)
ipcMain.handle('win:drag-start', (_e, sx, sy) => {
  if (!win || win.isDestroyed() || !actsAsWindow()) return null;
  if (win.isMaximized()) {
    // Arrastrar estando maximizada: vuelve a su tamaño, con el mouse en la misma proporción de la barra
    const full = win.getBounds();
    const ratio = full.width ? (sx - full.x) / full.width : 0.5;
    win.unmaximize();
    const b = config.data.windowBounds || { width: 1280, height: 720 };
    const nb = { x: Math.round(sx - b.width * ratio), y: Math.round(sy - 20), width: b.width, height: b.height };
    win.setBounds(nb);
    return nb;
  }
  return win.getBounds();
});
ipcMain.on('win:drag-move', (_e, x, y, w, h) => {
  if (!win || win.isDestroyed() || !actsAsWindow() || win.isMaximized()) return;
  win.setBounds({ x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) }); // con el tamaño fijo (si no, Windows lo agranda al cambiar de pantalla)
});
ipcMain.handle('win:control', (_e, action) => {
  if (!win || win.isDestroyed()) return null;
  if (action === 'minimize') win.minimize();
  else if (action === 'maximize') {
    if (!actsAsWindow()) return windowState();
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  } else if (action === 'close') {
    isQuitting = true;
    app.quit();
  }
  return windowState();
});

let isQuitting = false;
app.on('before-quit', () => {
  globalShortcut.unregisterAll();
  achWatcher.stop();
  for (const w of mcWatchers.values()) w.stop();
  clearInterval(trackTimer);
  respaldo.detener();
  versiones.detener();
  playLog.dispose();
  presence.dispose();
  overlay.destroy();
  barraMusica.destroy();
  isQuitting = true;
  spotify.dispose();
  radio.dispose();
  spotifyWeb.dispose();
  discord.dispose();
});

function showWindow() {
  if (!win) createWindow();
  else {
    if (win.isMinimized()) win.restore();
    win.showInactive();
    placeWindow();
  }
}

// ---------- Arranque con Windows ----------

function loginItemOptions() {
  // En desarrollo (npm start) hay que decirle a Windows qué carpeta abrir con electron.exe.
  return app.isPackaged ? {} : { path: process.execPath, args: [path.resolve(app.getAppPath())] };
}

function applyAutoStart() {
  if (process.platform !== 'win32' && process.platform !== 'darwin') return;
  app.setLoginItemSettings({ openAtLogin: !!config.data.autoStart, name: APP_ID, ...loginItemOptions() });
  // Quita el arranque con Windows que quedó registrado con el nombre anterior (si no, se abriría dos veces)
  if (process.platform === 'win32') {
    for (const old of OLD_NAMES) app.setLoginItemSettings({ openAtLogin: false, name: old.id, ...loginItemOptions() });
  }
}

// ---------- Opciones (menú de la bandeja y menú de ajustes de cada consola) ----------
// Las opciones se escriben una sola vez, como datos. De aquí salen:
// - el menú normal de Windows (clic derecho en el ícono junto al reloj), y
// - el menú con el estilo de cada consola (engranaje de la Wii, Guía de la Xbox, Configuración de la PS2).
// Tipos: 'action' (hace algo), 'toggle' (activado / desactivado) y 'choice' (elegir una entre varias).

function menuSections() {
  const displays = sortedDisplays();
  const primary = screen.getPrimaryDisplay();
  const setOption = (key, value) => {
    config.data[key] = value;
    config.save();
  };
  const sound = (key) => (v) => (setOption(key, v), send('settings:changed', soundSettings()));
  const near = (a, b) => Math.abs(a - b) < 0.01;
  const ss = soundSettings();

  return [
    {
      id: 'general',
      title: 'General',
      items: [
        { id: 'show', type: 'action', label: 'Mostrar el menú', trayOnly: true, run: showWindow },
        ...(versiones.nueva()
          ? [
              {
                id: 'update',
                type: 'action',
                label: `Descargar NostalHub ${versiones.nueva().version}`,
                desc: 'Hay una versión nueva. Abre su página: baja el instalador y ábrelo (se instala encima, tus datos se quedan).',
                run: () => {
                  const url = versiones.nueva().url;
                  if (/^https:\/\/github\.com\//.test(url)) shell.openExternal(url);
                },
              },
            ]
          : []),
        {
          id: 'consoles',
          type: 'action',
          label: 'Cambiar de consola',
          desc: 'Vuelve al selector de consolas.',
          closes: true,
          run: () => (showWindow(), send('shell:selector')),
        },
        { id: 'open-stats', type: 'action', label: 'Resumen de horas', desc: 'Cuánto has jugado y a qué, por semana, mes y año.', closes: true, run: openStats },
        { id: 'reload', type: 'action', label: 'Recargar', desc: 'Vuelve a cargar la pantalla, por si algo se ve raro.', closes: true, run: () => win && win.reload() },
        { id: 'open-manual', type: 'action', label: 'Abrir manual', desc: 'Dónde va cada archivo que pones a mano.', run: () => shell.openPath(MANUAL_FILE) },
        { id: 'quit', type: 'action', label: 'Salir de NostalHub', desc: 'Cierra la app. Vuelve a abrirla desde su acceso directo, o se abre sola al prender el PC.', confirm: true, run: () => app.quit() },
      ],
    },
    {
      id: 'games',
      title: 'Juegos',
      items: [
        {
          id: 'import',
          type: 'action',
          label: 'Buscar juegos nuevos de Steam',
          desc: 'Agrega los juegos de Steam instalados y los que agregaste a Steam como "juego que no es de Steam".',
          run: async () => {
            const added = await importSteamGames();
            const n = added.length;
            send('toast', n ? `Se agregaron ${n} juego${n === 1 ? '' : 's'}` : 'No hay juegos nuevos');
            pushGamesSoon();
            refreshMedia();
          },
        },
        {
          id: 'add-game',
          type: 'action',
          label: 'Agregar juego o programa',
          desc: 'Elige el .exe o el acceso directo de un juego que no es de Steam.',
          run: () => addGameFromFile(),
        },
        {
          id: 'add-riot',
          type: 'action',
          label: 'Agregar juegos de Riot',
          desc: 'VALORANT, League of Legends y Teamfight Tactics. Se abren por el Riot Client y vuelven solos al menú.',
          run: () => addRiotGames(),
        },
        {
          id: 'add-minecraft',
          type: 'action',
          label: 'Agregar Minecraft (Java)',
          desc: 'Con el launcher oficial. Sus progresos salen como logros encima del juego (Minecraft en inglés).',
          run: () => addMinecraft(),
        },
        {
          id: 'add-modrinth',
          type: 'action',
          label: 'Agregar modpacks de Minecraft (Modrinth)',
          desc: 'Cada modpack de la app de Modrinth como un juego aparte, con sus horas y sus progresos encima del juego.',
          run: () => addModrinthPacks(),
        },
        {
          id: 'hidden-games',
          type: 'action',
          label: 'Juegos ocultos',
          desc: 'Los que ocultaste (clic derecho o tecla I sobre un juego → Ocultar). Elige uno para que vuelva a aparecer.',
          closes: true,
          run: () => (showWindow(), send('shell:hidden-games')),
        },
        {
          id: 'art',
          type: 'action',
          label: 'Volver a descargar el arte',
          desc: 'Descarga otra vez las imágenes de Steam de todos los juegos.',
          run: () => {
            send('toast', 'Descargando arte…');
            refreshMedia({ force: true });
          },
        },
        {
          id: 'tileTitle',
          type: 'toggle',
          label: 'Título encima de cada canal',
          desc: 'En la Wii, pone el logo del juego encima de su imagen de fondo.',
          value: config.data.tileTitle !== false,
          set: (v) => (setOption('tileTitle', v), pushGamesSoon()),
        },
        {
          id: 'trailers',
          type: 'toggle',
          label: 'Mostrar tráileres de Steam',
          desc: 'Usa el tráiler de Steam como animación del juego (necesita internet).',
          value: !!config.data.trailers,
          set: (v) => (setOption('trailers', v), pushGamesSoon()),
        },
      ],
    },
    {
      id: 'screen',
      title: 'Pantalla',
      items: [
        {
          id: 'menuStyle',
          type: 'choice',
          label: 'Estilo del menú principal',
          desc: 'Cómo se ve el menú donde eliges la consola.',
          confirmChange: true, // en el menú principal se elige y se confirma con Enter (cambia todo el menú de una vez)
          options: MENU_STYLES.map(([value, label]) => ({ value, label })),
          value: ss.menuStyle,
          set: sound('menuStyle'),
        },
        {
          id: 'windowMode',
          type: 'choice',
          label: 'Modo',
          desc: 'Pantalla completa, o una ventana que puedes mover, achicar y minimizar (los botones salen al llevar el mouse arriba).',
          options: [
            { value: 'fullscreen', label: 'Pantalla completa' },
            { value: 'window', label: 'Ventana' },
          ],
          value: isWindowMode() ? 'window' : 'fullscreen',
          set: (v) => (setOption('windowMode', v === 'window' ? 'window' : 'fullscreen'), placeWindow()),
        },
        {
          id: 'display',
          type: 'choice',
          label: 'Pantalla',
          desc: 'En qué pantalla se muestra NostalHub.',
          options: [
            { value: 'auto', label: 'Automática (la secundaria)', short: 'Automática' },
            ...displays.map((d, i) => ({
              value: String(i + 1),
              label: `Pantalla ${i + 1} — ${d.size.width}×${d.size.height}${d.id === primary.id ? ' (principal)' : ''}`,
              short: `Pantalla ${i + 1}`,
            })),
          ],
          value: config.data.display === 'auto' ? 'auto' : String(config.data.display),
          set: (v) => (setOption('display', v === 'auto' ? 'auto' : Number(v)), placeWindow()),
        },
        ...(isWindowMode()
          ? []
          : [
              {
                id: 'fullscreen',
                type: 'toggle',
                label: 'Cubrir la barra de tareas',
                desc: 'Desactívalo si quieres ver la barra de Windows abajo.',
                value: !!config.data.fullscreen,
                set: (v) => (setOption('fullscreen', v), placeWindow()),
              },
              {
                id: 'showInTaskbar',
                type: 'toggle',
                label: 'Mostrar en la barra de Windows',
                desc: 'Aparece como app abierta en la barra de tareas: un clic y vuelve adelante si algo la tapa.',
                value: config.data.showInTaskbar !== false,
                set: (v) => (setOption('showInTaskbar', !!v), placeWindow()),
              },
            ]),
        {
          id: 'achOverlay',
          type: 'toggle',
          label: 'Logros sobre el juego',
          desc: 'Cuando ganas un logro (de Steam, de RetroAchievements o un progreso de Minecraft), aparece encima del juego con el estilo de la consola que estás usando. Pon el juego en "ventana sin bordes". Para probarlo: Ctrl + Alt + Shift + L con NostalHub al frente.',
          value: config.data.achOverlay !== false,
          set: (v) => setOption('achOverlay', !!v),
        },
        {
          id: 'achDisplay',
          type: 'choice',
          label: 'Pantalla de los logros',
          desc: 'En qué pantalla aparecen los logros (la del juego).',
          options: [
            { value: 'primary', label: 'La principal de Windows', short: 'Principal' },
            ...displays.map((d, i) => ({ value: String(i + 1), label: `Pantalla ${i + 1} — ${d.size.width}×${d.size.height}${d.id === primary.id ? ' (principal)' : ''}`, short: `Pantalla ${i + 1}` })),
          ],
          value: config.data.achDisplay ? String(config.data.achDisplay) : 'primary',
          set: (v) => setOption('achDisplay', v),
        },
        {
          id: 'autoStart',
          type: 'toggle',
          label: 'Iniciar con Windows',
          desc: 'Abre NostalHub sola al prender el PC.',
          value: !!config.data.autoStart,
          set: (v) => (setOption('autoStart', v), applyAutoStart()),
        },
      ],
    },
    {
      id: 'sound',
      title: 'Sonido',
      items: [
        { id: 'music', type: 'toggle', label: 'Música de fondo', desc: 'La música de cada consola (musica.mp3).', value: ss.music, set: sound('music') },
        { id: 'sounds', type: 'toggle', label: 'Sonidos del menú', desc: 'Los sonidos al moverte, elegir y volver.', value: ss.sounds, set: sound('sounds') },
        { id: 'intros', type: 'toggle', label: 'Videos de inicio de las consolas', desc: 'El video (intro.mp4) al entrar a una consola.', value: ss.intros, set: sound('intros') },
        {
          id: 'musicVolume',
          type: 'choice',
          label: 'Volumen de la música',
          options: [
            ['Bajo', 0.15],
            ['Medio', 0.35],
            ['Alto', 0.6],
            ['Máximo', 1],
          ].map(([label, v]) => ({ value: v, label })),
          value: [0.15, 0.35, 0.6, 1].find((v) => near(v, ss.musicVolume)),
          set: (v) => sound('musicVolume')(Number(v)),
        },
        {
          id: 'sfxVolume',
          type: 'choice',
          label: 'Volumen de los sonidos',
          options: [
            ['Bajo', 0.3],
            ['Medio', 0.6],
            ['Alto', 1],
          ].map(([label, v]) => ({ value: v, label })),
          value: [0.3, 0.6, 1].find((v) => near(v, ss.sfxVolume)),
          set: (v) => sound('sfxVolume')(Number(v)),
        },
        {
          id: 'musicApp',
          type: 'choice',
          label: 'App de música',
          desc: 'De qué app se muestra la canción en la sección Música y al jugar. Automático: la que esté sonando.',
          options: [
            { value: 'spotify', label: 'Spotify' },
            { value: 'apple', label: 'Apple Music' },
            { value: 'ytmusic', label: 'YouTube Music (en el navegador)', short: 'YouTube Music' },
            { value: 'youtube', label: 'YouTube (tus playlists, con yt-dlp)', short: 'YouTube' },
            { value: 'auto', label: 'Automático (la que esté sonando)', short: 'Automático' },
          ],
          value: MUSIC_APPS[config.data.musicApp] ? config.data.musicApp : 'spotify',
          set: (v) => {
            setOption('musicApp', MUSIC_APPS[v] ? v : 'spotify');
            spotify.poll();
            spotify.emit();
            if (v === 'youtube' && !radio.find(true)) openSetup('youtube'); // falta yt-dlp: los pasos para instalarlo
          },
        },
        // Solo con Spotify: usar (o no) la conexión directa con su API
        ...(!MUSIC_APPS[config.data.musicApp] || config.data.musicApp === 'spotify'
          ? [
              {
                id: 'spotifyApi',
                type: 'toggle',
                label: 'Spotify conectado directamente',
                desc: spotifyWeb.connected
                  ? 'Muestra la cola, el avance, aleatorio, repetir, me gusta, volumen y dispositivos. Apagado: solo los botones básicos.'
                  : 'Todavía no está conectado. Actívalo para conectar tu Spotify (debes tener Premium).',
                value: spotifyWeb.connected && config.data.spotifyApi !== false,
                set: (v) => {
                  if (v && !spotifyWeb.connected) return openSetup('spotify');
                  setOption('spotifyApi', !!v);
                  spotifyWeb.syncTimer();
                  spotify.emit();
                },
              },
            ]
          : []),
        ...barraMusica.opciones(), // la barra de música encima del juego: encendida, lugar, moverla y sus atajos
      ],
    },
    {
      id: 'emulators',
      title: 'Implementación de Emuladores',
      short: 'Emuladores', // para las consolas donde no cabe el nombre completo
      items: [
        {
          id: 'add-pcsx2',
          type: 'action',
          label: 'Buscar juegos de PS2 (PCSX2)',
          desc: 'Agrega los juegos nuevos de tus carpetas de PCSX2. Al elegir uno, se abre directo en el emulador.',
          run: () => addEmulatorGames('pcsx2'),
        },
        {
          id: 'add-gba',
          type: 'action',
          label: 'Buscar juegos de GBA (RetroArch)',
          desc: 'Agrega los juegos de la carpeta de RetroArch, con su núcleo mGBA. Al elegir uno, se abre directo en el emulador.',
          run: () => addEmulatorGames('gba'),
        },
        {
          id: 'add-wii',
          type: 'action',
          label: 'Buscar juegos de Wii (Dolphin)',
          desc: 'Agrega los juegos de Wii de las carpetas de Dolphin (los de GameCube no). Al elegir uno, se abre directo en el emulador.',
          run: () => addEmulatorGames('wii'),
        },
        {
          id: 'add-more',
          type: 'action',
          label: 'Buscar juegos de otras consolas',
          desc: 'GameCube (Dolphin) y SNES, NES, Nintendo 64, Game Boy y Game Boy Color (RetroArch, con el núcleo de cada una).',
          closes: true,
          run: () => (showWindow(), send('shell:emulators')),
        },
      ],
    },
    {
      id: 'accounts',
      title: 'Cuentas',
      items: [
        { id: 'setup-steam', type: 'action', label: 'Conectar Steam (logros)', desc: 'Pega tu clave de Steam aquí mismo para ver tus logros, tu nombre y tu foto.', closes: true, run: () => openSetup('steam') },
        { id: 'setup-spotify', type: 'action', label: 'Conectar Spotify (debes tener Premium)', desc: 'Para ver la cola, el avance de la canción, aleatorio, repetir, me gusta, volumen y dispositivos.', closes: true, run: () => openSetup('spotify') },
        { id: 'setup-retro', type: 'action', label: 'Conectar RetroAchievements', desc: 'Para ver y recibir los logros de tus juegos de emulador. Tu cuenta también tiene que estar iniciada en el emulador.', closes: true, run: () => openSetup('retro') },
        { id: 'setup-discord', type: 'action', label: 'Conectar Discord (grupo)', desc: 'Conecta tu Discord para ver tu canal de voz y quiénes están contigo.', closes: true, run: () => openSetup('discord') },
        ...(DISCORD_PRESENCE_ID
          ? [
              {
                id: 'discordPresence',
                type: 'toggle',
                label: 'Mostrar en Discord lo que juegas',
                desc: 'Tu estado dice que usas NostalHub, con el juego y tus logros. Lo ve cualquiera que abra tu perfil. Necesita Discord abierto.',
                value: !!config.data.discordPresence,
                set: (v) => (setOption('discordPresence', !!v), trackTick()),
              },
            ]
          : []),
      ],
    },
    {
      id: 'files',
      title: 'Archivos',
      items: [
        { id: 'open-custom', type: 'action', label: 'Carpeta de personalización', desc: 'Logos, fondos, videos y modelos de cada juego.', run: () => (ensureCustomFolders(), shell.openPath(CUSTOM_DIR)) },
        {
          id: 'open-consoles',
          type: 'action',
          label: 'Carpeta de consolas',
          desc: 'Íconos, música, sonidos y videos de inicio de cada consola.',
          run: () => (fs.mkdirSync(CONSOLES_DIR, { recursive: true }), shell.openPath(CONSOLES_DIR)),
        },
        { id: 'open-config', type: 'action', label: 'Abrir config.json', desc: 'Lista de juegos y opciones.', run: () => shell.openPath(config.file) },
        {
          id: 'export-backup',
          type: 'action',
          label: 'Exportar respaldo',
          desc: 'Copia tus horas, tu lista de juegos y tus imágenes a una carpeta que elijas (un pendrive, la nube…). Sin tus claves.',
          run: async () => {
            const r = await dialog.showOpenDialog(win, { title: '¿Dónde guardo el respaldo?', properties: ['openDirectory', 'createDirectory'] });
            if (r.canceled || !r.filePaths[0]) return;
            send('toast', 'Exportando el respaldo…');
            const res = await respaldo.exportar(r.filePaths[0]);
            send('toast', res.ok ? 'Respaldo listo' : res.message);
            if (res.ok) shell.openPath(res.dir);
          },
        },
        { id: 'devtools', type: 'action', label: 'Herramientas de desarrollo', desc: 'Para ver errores.', run: () => win && win.webContents.openDevTools({ mode: 'detach' }) },
      ],
    },
  ];
}

// Menú normal de Windows (bandeja) y el de cada consola, armados con las mismas opciones (src/opciones.js)
function buildMenu() {
  return Menu.buildFromTemplate(opciones.plantillaBandeja(menuSections(), () => app.quit()));
}
function menuModel() {
  return opciones.modelo(menuSections());
}
ipcMain.handle('menu:model', () => menuModel());
ipcMain.handle('menu:run', async (_e, id, value) => {
  try {
    await opciones.ejecutar(menuSections(), id, value);
  } catch (e) {
    send('toast', `No se pudo: ${e.message}`);
  }
  return menuModel();
});

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', process.platform === 'win32' ? 'icon.ico' : 'icon.png'));
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
  tray.setToolTip(`NostalHub v${app.getVersion()}`);
  tray.on('click', showWindow);
  tray.on('right-click', () => tray.popUpContextMenu(buildMenu()));
}

// ---------- IPC ----------

ipcMain.handle('state:get', () => ({ games: gamesView() }));

// Espacio libre del disco donde están la mayoría de tus juegos (para el tema PS2)
ipcMain.handle('system:free-space', async () => {
  let target = DATA_DIR;
  try {
    const installed = await steam.listInstalledGames();
    const count = {};
    for (const g of installed) {
      const root = path.parse(g.library).root || g.library;
      count[root] = (count[root] || 0) + 1;
    }
    const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    if (best) target = best[0];
  } catch {}
  try {
    const st = await fs.promises.statfs(target);
    return { bytes: Number(st.bavail) * Number(st.bsize), drive: path.parse(target).root };
  } catch {
    return { bytes: null };
  }
});

// Estilos del menú principal (renderer/inicio/ y el clásico de shell.js). El primero es el que viene puesto.
const MENU_STYLES = [
  ['estanteria', 'Vitrina'], // (antes "Estantería": el id se queda para no perder lo guardado)
  ['panel', 'Guía de canales'], // (antes "Panel")
  ['linea', 'Museo'], // (antes "Línea de tiempo")
  ['rueda', 'Dial'], // (antes "Rueda y vista previa")
  ['clasico', 'Clásico'],
];

// ---------- Sonido (música, efectos, videos de inicio) y estilo del menú principal ----------
function soundSettings() {
  const d = config.data;
  return {
    music: d.music !== false,
    sounds: d.sounds !== false,
    intros: d.intros !== false,
    musicVolume: typeof d.musicVolume === 'number' ? d.musicVolume : 0.35,
    sfxVolume: typeof d.sfxVolume === 'number' ? d.sfxVolume : 0.6,
    menuStyle: MENU_STYLES.some(([id]) => id === d.menuStyle) ? d.menuStyle : MENU_STYLES[0][0],
  };
}
ipcMain.handle('settings:get', () => soundSettings());

ipcMain.handle('console:select', (_e, id) => {
  config.data.lastConsole = String(id);
  config.save();
});

// Foto del menú de cada consola (para la vista previa del menú principal "Rueda"): la toma el renderer unos segundos
// después de entrar a una consola. Se guarda chica en cacheistas\<consola>.jpg
const PREVIEW_DIR = path.join(DATA_DIR, 'cache', 'vistas');
ipcMain.handle('consoles:capture', async (_e, id) => {
  if (!CONSOLE_NAMES[id] || !win || win.isDestroyed() || win.isMinimized() || !win.isVisible()) return null;
  try {
    const img = await win.webContents.capturePage();
    if (img.isEmpty()) return null;
    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
    const file = path.join(PREVIEW_DIR, `${id}.jpg`);
    fs.writeFileSync(file, img.resize({ width: 960, quality: 'good' }).toJPEG(82));
    return `${fileUrl(file)}?v=${Date.now()}`;
  } catch (e) {
    anotar('vistas', e);
    return null;
  }
});
ipcMain.handle('consoles:previews', () => {
  const out = {};
  for (const id of Object.keys(CONSOLE_NAMES)) {
    const file = path.join(PREVIEW_DIR, `${id}.jpg`);
    try {
      out[id] = `${fileUrl(file)}?v=${Math.round(fs.statSync(file).mtimeMs)}`;
    } catch {}
  }
  return out;
});

ipcMain.handle('game:launch', async (_e, id) => {
  const game = config.findGame(id);
  if (!game) return { ok: false, error: 'Juego no encontrado' };
  try {
    // ¿Ya estabas jugando a este juego? (lo abriste antes, volviste al menú o recargaste) El reloj de "Jugando a…" sigue
    // desde que empezó la sesión, no desde cero.
    const desde = playLog.cur && playLog.cur.gameId === game.id ? playLog.cur.startedAt : null;
    config.data.launchLog = { ...(config.data.launchLog || {}), [game.id]: Date.now() };
    launchedFrom = { gameId: game.id, console: config.data.lastConsole || null, at: Date.now() };
    config.save();
    pushGamesSoon();
    const r = await launcher.launch(game, startRetroLog(game));
    if (r && r.ok) barraMusica.activar(); // "Jugando a…": la barra de música encima del juego
    return r && r.ok ? { ...r, startedAt: desde || Date.now() } : r;
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('game:dismiss', () => (barraMusica.desactivar(), launcher.dismiss()));

// Resumen de horas: el período pedido, con el arte de cada juego
ipcMain.handle('stats:get', (_e, range, offset) => {
  const res = playLog.stats(String(range || ''), offset);
  if (!res.ok) return res;
  const art = new Map(gamesView().map((g) => [g.id, g.header || g.hero || (g.tileIsVideo ? null : g.tile) || g.cover || null]));
  return { ...res, top: res.top.map((g) => ({ ...g, art: art.get(g.id) || null })) };
});
// Historial (los días de una semana con sus sesiones) y la ficha de un juego
ipcMain.handle('stats:history', (_e, offset) => playLog.history(offset));
ipcMain.handle('stats:game', (_e, id) => playLog.gameHistory(String(id || '')));

ipcMain.handle('app:quit', () => app.quit());

// ---------- Cambiar imágenes y descripción de un juego (src/editor-juegos.js) ----------
const editorJuegos = require('./src/editor-juegos');
editorJuegos.registrar({ config, dataDir: DATA_DIR, customDir: CUSTOM_DIR, ventana: () => win, folderName, customFilesFor, readDescription, fileUrl, pushGamesSoon, jugando: () => launcher.playingId(), juegosCambiaron: () => syncMinecraftWatcher() });

// ---------- Conectar Steam y Discord desde la app (sin abrir archivos) ----------
function openSetup(which) {
  showWindow();
  if (win) win.focus(); // para poder escribir en los cuadros de texto
  send('shell:setup', which);
}
ipcMain.handle('setup:get', async () => {
  const web = steamUser && steamWeb.key ? await steamWeb.profile(steamUser.steamId) : null;
  return {
    steam: { hasKey: !!steamWeb.key, foundUser: !!steamUser, name: (web && web.name) || (steamUser && steamUser.name) || null },
    discord: (({ clientId, hasSecret }) => ({ clientId, hasSecret, state: discord.state }))(discord.peek()), // nunca se manda el secret
    spotify: spotifyWeb.peek(), // sin tokens
    retro: retro.peek(), // sin la clave
    youtube: radio.info(), // yt-dlp y las playlists guardadas
  };
});
ipcMain.handle('setup:retro', async (_e, user, key) => {
  const res = await retro.connect(user, key);
  if (res.ok) {
    linkRetroGames();
    pushGamesSoon();
    sendSummary();
  }
  return res;
});
ipcMain.handle('setup:retro-disconnect', () => {
  retro.disconnect();
  pushGamesSoon();
  sendSummary();
  return retro.peek();
});
ipcMain.handle('setup:spotify', async (_e, clientId) => {
  const res = await spotifyWeb.authorize(String(clientId || ''));
  // Recién conectado: se usa la conexión directa (aunque antes la hubieras apagado)
  if (res && res.ok && config.data.spotifyApi === false) {
    config.data.spotifyApi = true;
    config.save();
    spotifyWeb.syncTimer();
    spotify.emit();
  }
  return res;
});
ipcMain.handle('setup:spotify-disconnect', () => (spotifyWeb.disconnect(), spotifyWeb.peek()));
ipcMain.handle('setup:steam', async (_e, key) => {
  const res = await steamWeb.saveKey(String(key || ''), steamUser && steamUser.steamId);
  if (res.ok) {
    send('steam:changed');
    refreshAchievementTotals();
  }
  return res;
});
ipcMain.handle('setup:discord', (_e, data) => discord.saveKeys(data || {}));
ipcMain.handle('clipboard:read', async () => (await editorJuegos.clipboardText()).slice(0, 300));
ipcMain.handle('clipboard:write', async (_e, text) => {
  try {
    await clipboard.writeText(String(text || '').slice(0, 300));
  } catch {}
});

// ---------- Steam (perfil y logros) ----------
ipcMain.handle('steam:profile', async () => {
  const u = steamUser;
  const web = u ? await steamWeb.profile(u.steamId) : null;
  return {
    steamId: u ? u.steamId : null,
    name: (web && web.name) || (u && u.name) || 'Jugador',
    avatar: (web && web.avatar) || (u && fileUrl(u.avatarFile)) || null,
    hasKey: !!steamWeb.key,
  };
});

ipcMain.handle('steam:friends', () => steamWeb.friends(steamUser && steamUser.steamId));
// Ajustes → Emuladores → Buscar juegos de otras consolas (U.emulatorsSheet): cuáles hay y cuántos juegos tienes de cada una
ipcMain.handle('emulators:more', () =>
  emulators.MAS_SISTEMAS.map((id) => {
    const e = emulators.EMULATORS[id];
    const n = config.games.filter((g) => g.type === 'emulator' && g.emulator === id && !g.uninstalled).length;
    return { id, system: e.system, emulator: e.name, games: n };
  })
);
ipcMain.handle('emulators:add', async (_e, id) => {
  if (emulators.MAS_SISTEMAS.includes(id)) await addEmulatorGames(id);
});

// Capturas de pantalla de Steam de un juego (U.screenshotsSheet): las sacas con F12 mientras juegas
async function capturasDe(id) {
  const g = config.games.find((x) => x.id === id);
  if (!g || g.type !== 'steam' || !g.appId) return { status: 'not-steam', dir: null, list: [] };
  const user = steamUser || (await steam.getSteamUser());
  const r = await steam.listScreenshots(user && user.accountId, g.appId);
  return { status: r.list.length ? 'ok' : 'none', dir: r.dir, list: r.list };
}
ipcMain.handle('game:screenshots', async (_e, id) => {
  const r = await capturasDe(id);
  return { status: r.status, list: r.list.map((s) => ({ url: fileUrl(s.file), thumb: fileUrl(s.thumb), time: s.time })) };
});
ipcMain.handle('game:screenshots-folder', async (_e, id) => {
  const r = await capturasDe(id);
  if (r.dir && fs.existsSync(r.dir)) return shell.openPath(r.dir);
  send('toast', 'Este juego todavía no tiene capturas: sácalas con F12 mientras juegas');
});

ipcMain.handle('steam:achievements', async (_e, appId) => {
  const ra = /^ra-/.test(String(appId));
  let r = ra ? await retro.achievements(String(appId)) : await steamWeb.achievements(String(appId), steamUser && steamUser.steamId);
  // Sets de Steam (juego base y DLC): cada logro lleva el nombre de su set
  const sets = !ra && r && r.status === 'ok' ? achWatcher.setsOf(String(appId)) : null;
  if (sets && sets.size) r = { ...r, list: r.list.map((a) => (sets.has(a.id) ? { ...a, set: sets.get(a.id) } : a)) };
  // Logros secretos: la Web API no dice qué hay que hacer; sale del archivo de Steam ("Jugando a…" lo muestra, las
  // demás pantallas lo siguen escondiendo con achievementTexts)
  if (!ra && r && r.status === 'ok' && r.list.some((a) => a.hidden && !a.description)) {
    const descs = achWatcher.descriptionsOf(String(appId));
    if (descs.size) r = { ...r, list: r.list.map((a) => (a.hidden && !a.description && descs.has(a.id) ? { ...a, description: descs.get(a.id) } : a)) };
  }
  // Recién ganados que Steam todavía no tiene en su lista: se marcan igual
  const rec = !ra && r && r.status === 'ok' && recientes.get(String(appId));
  if (rec && rec.size) {
    const list = r.list.map((a) => (!a.done && rec.has(String(a.id)) ? { ...a, done: true, unlockTime: rec.get(String(a.id)) } : a));
    r = { ...r, list, done: list.filter((a) => a.done).length };
  }
  if (r && r.status === 'ok') {
    sendSummary(); // al mirar la lista, el contador de la ficha también se pone al día
    const g = config.games.find((x) => achievementKey(x) === String(appId));
    if (g) playLog.saveAchievements(g, r); // con su fecha, para el Resumen (logros por día)
  }
  return r;
});

// ---------- Logros para el Resumen: se recuperan solos, de a uno, en segundo plano ----------
// Cada juego con logros se revisa una vez cada ACH_SYNC_EVERY, o antes si lo jugaste después (primero los jugados hace poco). Despacio, para
// no llegar al límite de Steam ni de RetroAchievements (429). Lo que se guarda: src/playlog.js → saveAchievements.
const ACH_SYNC_EVERY = 20 * 3600 * 1000;
const ACH_SYNC_STEP = { steam: 2500, ra: 8000 };
let achSyncing = false;
async function syncAchievements() {
  if (achSyncing || isQuitting) return;
  achSyncing = true;
  try {
    const view = new Map(gamesView().map((g) => [g.id, g]));
    const list = config.games
      .filter((g) => !g.hidden && achievementKey(g) && (view.get(g.id) || {}).hasAch)
      .sort((a, b) => ((view.get(b.id) || {}).lastPlayed || 0) - ((view.get(a.id) || {}).lastPlayed || 0));
    for (const g of list) {
      if (isQuitting) break;
      const synced = playLog.achSyncedAt(g.id);
      if (Date.now() - synced < ACH_SYNC_EVERY && ((view.get(g.id) || {}).lastPlayed || 0) <= synced) continue; // al día (y no lo jugaste después)
      const key = String(achievementKey(g));
      const ra = /^ra-/.test(key);
      if (!ra && !(steamUser && steamWeb.key)) continue;
      const r = ra ? await retro.achievements(key) : await steamWeb.achievements(key, steamUser.steamId);
      if (r && (r.status === 'ok' || r.status === 'none')) playLog.saveAchievements(g, r.status === 'ok' ? r : { status: 'ok', list: [], done: 0, total: 0 });
      await new Promise((res) => setTimeout(res, ra ? ACH_SYNC_STEP.ra : ACH_SYNC_STEP.steam));
    }
  } catch (e) {
    anotar('logros-resumen', e);
  }
  achSyncing = false;
}

ipcMain.handle('steam:summary', () => allAchievements());

// ---------- Spotify ----------
ipcMain.handle('spotify:watch', (_e, on) => spotify.watch(!!on));
// ---------- Playlists (panel de música): las de tu cuenta de Spotify o las de YouTube que guardaste ----------
function openPlaylists() {
  showWindow();
  if (config.data.musicApp === 'youtube' && !radio.find(true)) openSetup('youtube');
  else send('shell:playlists');
  return { ok: true };
}
ipcMain.handle('music:playlists', async () => {
  const app = config.data.musicApp || 'spotify';
  if (app === 'youtube') {
    const cur = radio.list && radio.list.id;
    return { app, status: radio.find(true) ? 'ok' : 'no-ytdlp', items: radio.playlists.map((p) => ({ ...p, current: p.id === cur })) };
  }
  if (app === 'spotify') {
    if (!spotifyWeb.connected) return { app, status: 'off', items: [] };
    return { app, ...(await spotifyWeb.playlists()) };
  }
  return { app, status: 'unsupported', items: [] };
});
ipcMain.handle('music:play-playlist', (_e, id) => (config.data.musicApp === 'youtube' ? radio.play(String(id || '')) : spotifyWeb.playContext(String(id || ''))));
// Radio de YouTube: la ventana de "Conectar" (Ajustes → Cuentas → YouTube)
ipcMain.handle('radio:info', () => radio.info());
ipcMain.handle('radio:add', (_e, url) => radio.addPlaylist(String(url || '')));
ipcMain.handle('radio:remove', (_e, id) => radio.removePlaylist(String(id || '')));
// Agregar a la cola, como un bot: un video, lo que buscas por nombre o una playlist entera
ipcMain.handle('radio:resolve', (_e, text) => radio.resolve(String(text || '').slice(0, 500)));
ipcMain.handle('radio:enqueue', (_e, items) => radio.enqueue(items));
// Instalar o actualizar yt-dlp: se abre una terminal con el comando, a la vista (lo aceptas tú; NostalHub no instala nada solo)
ipcMain.handle('radio:terminal', (_e, which) => {
  const info = radio.info();
  const cmd = which === 'update' ? info.update : info.install;
  if (!cmd) return { ok: false, message: 'No encontré yt-dlp para actualizarlo.' };
  try {
    const { spawn } = require('child_process');
    spawn('cmd.exe', ['/c', 'start', '"NostalHub · yt-dlp"', 'cmd.exe', '/k', `echo ${which === 'update' ? 'Actualizando' : 'Instalando'} yt-dlp... && ${cmd}`], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
    return { ok: true };
  } catch (e) {
    anotar('radio', e);
    return { ok: false, message: e.message };
  }
});

ipcMain.handle('spotify:control', (_e, cmd, arg) => (config.data.musicApp === 'youtube' && cmd === 'open' ? openPlaylists() : spotify.control(String(cmd), arg && typeof arg === 'object' ? { value: Number(arg.value) } : Number.isFinite(Number(arg)) ? Number(arg) : arg != null ? String(arg) : undefined)));
ipcMain.handle('spotify:devices', () => spotifyWeb.devices());
// Letra de la canción (src/letras.js, desde LRCLIB): la pide la ventana de la letra de cualquier consola
const letras = new Letras({ agente: `NostalHub/${app.getVersion()}`, log: (m) => anotar('letras', m) });
ipcMain.handle('music:lyrics', (_e, q) => letras.buscar(q && typeof q === 'object' ? { title: q.title, artist: q.artist, album: q.album, durationMs: Number(q.durationMs) || 0 } : {}));

// ---------- Discord (canal de voz para la PS4) ----------
ipcMain.handle('discord:watch', (_e, on) => discord.watch(!!on));
ipcMain.handle('discord:authorize', () => discord.authorize());

// ---------- Abrir carpetas y archivos desde los menús ----------
ipcMain.handle('app:open', (_e, what) => {
  switch (what) {
    case 'custom':
      ensureCustomFolders();
      return shell.openPath(CUSTOM_DIR);
    case 'consoles':
      fs.mkdirSync(CONSOLES_DIR, { recursive: true });
      return shell.openPath(CONSOLES_DIR);
    case 'config':
      return shell.openPath(config.file);
    case 'data':
      return shell.openPath(DATA_DIR);
    case 'manual':
      return shell.openPath(MANUAL_FILE);
    case 'apikey':
    case 'setup-steam':
      return openSetup('steam');
    case 'discord':
    case 'setup-discord':
      return openSetup('discord');
    case 'setup-youtube':
      return openSetup('youtube');
    case 'setup-spotify':
      return openSetup('spotify');
    case 'setup-retro':
      return openSetup('retro');
    case 'retro-settings':
      return shell.openExternal('https://retroachievements.org/settings');
    case 'spotify-dashboard':
      return shell.openExternal('https://developer.spotify.com/dashboard');
    case 'apikey-file':
      return shell.openPath(steamWeb.ensureKeyFile());
    case 'discord-file':
      return shell.openPath(discord.ensureKeyFile());
    case 'steam-apikey-page':
      return shell.openExternal('https://steamcommunity.com/dev/apikey');
    case 'discord-app':
      return shell.openExternal('discord://');
    case 'discord-portal':
      return shell.openExternal('https://discord.com/developers/applications');
    case 'steam-friends':
      return shell.openExternal('steam://open/friends');
    case 'steam-store':
      return shell.openExternal('steam://store');
    case 'steam-activity':
      return shell.openExternal('steam://url/SteamIDControlPage');
    case 'steam-profile':
      return shell.openExternal(steamUser ? `steam://url/SteamIDPage/${steamUser.steamId}` : 'steam://open/main');
    default: {
      // Carpeta de fondos propios de una consola: 'fondos:<id>'
      const f = /^fondos:([a-z0-9]{2,12})$/.exec(String(what || ''));
      if (f) return shell.openPath(consoleBackgroundsDir(f[1]));
      // Perfil de un amigo: 'steam-user:<id de 17 números>'; chat con él: 'steam-chat:<id>'
      const m = /^steam-(user|chat):(\d{17})$/.exec(String(what || ''));
      if (!m) return null;
      return shell.openExternal(m[1] === 'chat' ? `steam://friends/message/${m[2]}` : `steam://url/SteamIDPage/${m[2]}`);
    }
  }
});

function refreshAchievementTotals() {
  if (!steamUser || !steamWeb.key) return;
  const ids = config.games
    .filter((g) => g.type === 'steam' && g.appId && !g.hidden && !g.uninstalled)
    .sort((a, b) => ((localStats[b.appId] || {}).lastPlayed || 0) - ((localStats[a.appId] || {}).lastPlayed || 0))
    .map((g) => g.appId);
  const last = {};
  for (const id of ids) last[id] = Math.max((localStats[id] || {}).lastPlayed || 0, (webPlay[id] || {}).lastPlayed || 0);
  steamWeb.refreshTotals(ids, steamUser.steamId, sendSummary, last);
}

ipcMain.handle('menu:popup', () => {
  if (win) buildMenu().popup({ window: win });
});

// ---------- Inicio ----------

// config.json tiene un error (editado a mano): se avisa y no se guarda encima hasta que lo arregles
function warnBrokenConfig() {
  send('toast', 'config.json quedó mal escrito (revisa comas, comillas y llaves). No se guarda nada hasta que lo arregles');
}

app.on('second-instance', showWindow);

app.whenReady().then(async () => {
  // Las claves van cifradas con tu cuenta de Windows (src/claves.js) y recién ahora se pueden leer: las que se leyeron al
  // crear su conexión se vuelven a leer
  retro.recargar();
  spotifyWeb.recargar();
  respaldo.iniciar();
  versiones.iniciar();
  // Logros para el Resumen: un rato después de abrir y cada 30 min (solo revisa los que no están al día)
  setTimeout(syncAchievements, 90 * 1000);
  setInterval(syncAchievements, 30 * 60 * 1000);
  if (IS_DEV) testShortcut(true); // (sin --dev, solo con NostalHub en primer plano: ver createWindow)
  config.load();
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  ensureCustomFolders();
  removeEmptyCustomFolders();
  syncMinecraftWatcher();

  // Los tráileres de Steam vienen de otro dominio: les permitimos cargar en la ventana.
  session.defaultSession.webRequest.onHeadersReceived({ urls: ['https://*.steamstatic.com/*'] }, (details, cb) => {
    const headers = {};
    for (const [k, v] of Object.entries(details.responseHeaders || {})) {
      if (k.toLowerCase() !== 'access-control-allow-origin') headers[k] = v;
    }
    headers['Access-Control-Allow-Origin'] = ['*'];
    cb({ responseHeaders: headers });
  });

  // Control de PS5 leído directo (renderer/gamepad.js): con Steam abierto, el navegador no lo ve como control.
  // Solo se da permiso a los controles de Sony, y solo para leerlos.
  session.defaultSession.setDevicePermissionHandler((d) => d.deviceType === 'hid' && !!d.device && d.device.vendorId === 0x054c);
  // Permisos que piden las páginas: solo el portapapeles (pegar o copiar una clave en "Conectar") y la pantalla completa,
  // y solo para las páginas de NostalHub. Micrófono, cámara, avisos, ubicación… se niegan siempre.
  const PERMITIDOS = new Set(['clipboard-read', 'clipboard-sanitized-write', 'fullscreen']);
  session.defaultSession.setPermissionRequestHandler((wc, permiso, cb, detalles) => {
    const url = (detalles && detalles.requestingUrl) || (wc && wc.getURL()) || '';
    cb(PERMITIDOS.has(permiso) && url.startsWith('file://'));
  });

  createWindow();
  createTray();
  barraMusica.iniciar(); // con "Siempre", la barra de música queda encendida desde ya (sus atajos también)
  applyAutoStart();
  if (config.broken) win.webContents.once('did-finish-load', () => setTimeout(warnBrokenConfig, 1500));
  // Recién actualizada: las novedades de esta versión (las notas de su Release en GitHub)
  win.webContents.once('did-finish-load', async () => {
    const n = await versiones.novedades();
    if (n) setTimeout(() => send('shell:novedades', n), 2500);
  });

  screen.on('display-added', placeWindow);
  screen.on('display-removed', placeWindow);
  screen.on('display-metrics-changed', placeWindow);

  // Si cambias algo en la carpeta de personalización, se actualiza solo.
  try {
    fs.watch(CUSTOM_DIR, { recursive: true }, pushGamesSoon);
  } catch (e) {
    anotar('personalizar', `no se puede vigilar la carpeta (los cambios no se verán solos): ${e.message}`);
  }

  // Íconos y fondos de consolas
  fs.mkdirSync(CONSOLES_DIR, { recursive: true });
  let consolesTimer = null;
  try {
    fs.watch(CONSOLES_DIR, { recursive: true }, () => {
      clearTimeout(consolesTimer);
      consolesTimer = setTimeout(() => send('consoles:updated'), 400);
    });
  } catch (e) {
    anotar('consolas', `no se puede vigilar la carpeta (los cambios no se verán solos): ${e.message}`);
  }

  // Si editas config.json a mano con la app abierta, se recarga al guardar.
  fs.watchFile(config.file, { interval: 1500 }, (cur) => {
    if (!cur.mtimeMs || cur.mtimeMs === config.lastWriteMs) return;
    config.lastWriteMs = cur.mtimeMs;
    const wasBroken = config.broken;
    config.load();
    if (config.broken) return warnBrokenConfig();
    if (wasBroken) send('toast', 'config.json quedó bien de nuevo');
    ensureCustomFolders();
    syncMinecraftWatcher();
    applyAutoStart();
    send('settings:changed', soundSettings());
    placeWindow();
    pushGamesSoon();
  });

  if (config.data.importSteamAutomatically) {
    const added = await importSteamGames();
    if (added.length) pushGamesSoon();
  }
  refreshMedia();
  watchSteamLibrary();

  // Perfil de Steam, horas jugadas y logros
  await refreshSteamUser();
  refreshAchievementTotals();
  setInterval(() => (refreshSteamUser(), refreshAchievementTotals(), refreshRetroTotals()), 2 * 60 * 1000);
  trackTick();
  trackTimer = setInterval(trackTick, TRACK_EVERY_MS);
  // Juegos nuevos en las carpetas de los emuladores que ya agregaste
  Object.keys(config.data.emulators || {}).forEach((id) => emulators.EMULATORS[id] && syncEmulatorGames(id));
  linkRetroGames();
  steamWeb.ensureKeyFile();
  fs.watchFile(steamWeb.keyFile, { interval: 2000 }, () => {
    send('steam:changed');
    refreshAchievementTotals();
  });
});

// La app sigue viva en la bandeja aunque no haya ventana.
app.on('window-all-closed', () => {});
