// Lectura y escritura de config.json (en %APPDATA%\NostalHub).

const fs = require('fs');
const path = require('path');

const DEFAULTS = {
  version: 1,
  // "auto" = la pantalla secundaria (prefiere la de la derecha).
  // También puede ser el número que aparece en el menú "Pantalla" de la bandeja.
  display: 'auto',
  fullscreen: true, // en pantalla completa: true = cubre la barra de tareas
  // 'fullscreen' (toda la pantalla) o 'window' (ventana que se mueve y cambia de tamaño)
  windowMode: 'fullscreen',
  windowBounds: null, // dónde quedó la ventana la última vez (modo ventana)
  autoStart: true,
  // Al abrir, agrega solo los juegos de Steam instalados que todavía no estén en la lista.
  importSteamAutomatically: true,
  // Reproduce el tráiler de Steam en la pantalla de canal (necesita internet).
  trailers: true,
  // En el menú, cada canal = fondo del juego + su logo (o el nombre) encima.
  // false = usa la portada de Steam tal cual.
  tileTitle: true,
  // Última consola elegida en el selector (queda marcada al prender)
  lastConsole: 'wii',
  games: [],
};

class Config {
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, 'config.json');
    this.data = null;
  }

  load() {
    fs.mkdirSync(this.dir, { recursive: true });
    let raw = {};
    let error = null;
    if (fs.existsSync(this.file)) {
      try {
        raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('no es una lista de opciones { … }');
      } catch (e) {
        error = e;
      }
    }
    if (error) {
      // Quedó mal editado: se respalda una vez y NO se guarda encima hasta que lo arregles (antes tus juegos
      // y ajustes se reemplazaban por los de fábrica). Al guardarlo bien, se recarga solo.
      if (!this.broken) {
        const backup = this.file.replace(/\.json$/, `.roto-${Date.now()}.json`);
        try {
          fs.copyFileSync(this.file, backup);
        } catch {}
        console.error(`config.json inválido, respaldado en ${backup}:`, error.message);
      }
      this.broken = error.message;
      if (this.data) return this.data; // con la app abierta: sigue con lo que tenía
      raw = {};
    } else {
      this.broken = null;
    }
    this.data = { ...DEFAULTS, ...raw };
    this.data.games = (this.data.games || []).map(normalizeGame);
    return this.data;
  }

  save() {
    if (this.broken) return; // no pisar tu config.json mientras tenga un error
    const tmp = this.file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), 'utf8');
    fs.renameSync(tmp, this.file);
    this.lastWriteMs = fs.statSync(this.file).mtimeMs;
  }

  get games() {
    return this.data.games;
  }

  findGame(id) {
    return this.data.games.find((g) => g.id === id);
  }
}

// Adivina el tipo según la ruta (para juegos agregados a mano sin "type").
function detectType(target = '') {
  if (/^steam:\/\/rungameid\/\d+/i.test(target)) return 'steam';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(target)) return 'url';
  if (/\.exe$/i.test(target)) return 'exe';
  return 'shortcut';
}

function normalizeGame(g, i) {
  const name = g.name || 'Sin nombre';
  let type = g.type || detectType(g.target);
  let appId = g.appId;
  if (!appId && type === 'steam' && g.target) appId = (g.target.match(/rungameid\/(\d+)/i) || [])[1];
  const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    id: g.id || (appId ? `steam-${appId}` : `juego-${slug || i}`),
    name,
    customName: g.customName || undefined, // el nombre que le pusiste tú (Renombrar); name sigue siendo el original
    type, // steam | shortcut | exe | url | minecraft | emulator
    appId: appId ? String(appId) : undefined,
    target: g.target || undefined, // ruta del .lnk/.exe o URL
    args: g.args || [],
    hidden: !!g.hidden, // lo ocultaste tú
    uninstalled: g.uninstalled ? true : undefined, // juego de Steam desinstalado: no se muestra hasta que lo reinstales
    media: g.media || {},   // lo que se descarga solo
    custom: g.custom || {}, // lo que eliges tú (tiene prioridad)
    mediaCheckedAt: g.mediaCheckedAt || 0,
    // Juegos que no son de Steam pero que agregaste a Steam: su número en Steam y la carpeta donde se abre
    steamShortcut: g.steamShortcut || undefined,
    startDir: g.startDir || undefined,
    // Juego de emulador: cuál y el archivo del juego
    emulator: g.emulator || undefined,
    rom: g.rom || undefined,
    raId: g.raId || undefined, // su número en RetroAchievements
    // Juego de Riot: cuál (valorant, league_of_legends, teamfighttactics) y su versión (live)
    product: g.product || undefined,
    patchline: g.patchline || undefined,
    // Modpack de Modrinth: su carpeta (sin esto, al reabrir la app se perdía y sus progresos se buscaban en .minecraft)
    gameDir: g.gameDir || undefined,
  };
}

// El nombre que se muestra: el tuyo (Renombrar) o el original. El original (name) se sigue usando para la carpeta
// personalizar\<juego> y para encontrar el juego en RetroAchievements, y Steam o los emuladores lo pueden reescribir.
function displayName(g) {
  return (g && (g.customName || g.name)) || '';
}

module.exports = { Config, normalizeGame, detectType, displayName, DEFAULTS };
