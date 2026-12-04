// Puente seguro entre la interfaz (renderer) y el proceso principal.
const { contextBridge, ipcRenderer, webUtils } = require('electron');

function on(channel) {
  return (cb) => {
    const handler = (_e, payload) => cb(payload);
    ipcRenderer.on(channel, handler);
    return () => ipcRenderer.removeListener(channel, handler);
  };
}

contextBridge.exposeInMainWorld('nostalhub', {
  getState: () => ipcRenderer.invoke('state:get'),
  launch: (id) => ipcRenderer.invoke('game:launch', id),
  dismissPlaying: () => ipcRenderer.invoke('game:dismiss'),
  openMenu: () => ipcRenderer.invoke('menu:popup'),
  getMenu: () => ipcRenderer.invoke('menu:model'),
  runMenu: (id, value) => ipcRenderer.invoke('menu:run', id, value),
  onGamesUpdated: on('games:updated'),
  onGameEnded: on('game:ended'),
  onToast: on('toast'),
  // Selector de consolas
  getConsoleAssets: (ids) => ipcRenderer.invoke('consoles:get', ids),
  selectConsole: (id) => ipcRenderer.invoke('console:select', id),
  setModelTilt: (id, tilt) => ipcRenderer.invoke('consoles:model-tilt', id, tilt),
  getConsoleBackgrounds: (id) => ipcRenderer.invoke('consoles:backgrounds', id), // fondos propios (PS3, PS4, 3DS)
  captureConsoleMenu: (id) => ipcRenderer.invoke('consoles:capture', id), // foto del menú de la consola abierta
  getConsolePreviews: () => ipcRenderer.invoke('consoles:previews'), // { consola: foto de su menú }
  onShowSelector: on('shell:selector'),
  onConsolesUpdated: on('consoles:updated'),
  getFreeSpace: () => ipcRenderer.invoke('system:free-space'),
  quitApp: () => ipcRenderer.invoke('app:quit'),
  open: (what) => ipcRenderer.invoke('app:open', what),
  // Steam (perfil, logros y amigos)
  getSteamProfile: () => ipcRenderer.invoke('steam:profile'),
  getAchievements: (appId) => ipcRenderer.invoke('steam:achievements', appId),
  getAchievementSummary: () => ipcRenderer.invoke('steam:summary'),
  getFriends: () => ipcRenderer.invoke('steam:friends'),
  onSteamSummary: on('steam:summary'),
  onSteamChanged: on('steam:changed'),
  onAchievement: on('steam:achievement'), // un logro recién ganado (Steam, RetroAchievements): { appId, id, name… }
  // Spotify
  spotifyWatch: (on) => ipcRenderer.invoke('spotify:watch', on),
  spotifyControl: (cmd, arg) => ipcRenderer.invoke('spotify:control', cmd, arg),
  spotifyDevices: () => ipcRenderer.invoke('spotify:devices'),
  // Playlists del panel de música (las de tu Spotify o las de YouTube guardadas) y la Radio de YouTube
  getPlaylists: () => ipcRenderer.invoke('music:playlists'),
  playPlaylist: (id) => ipcRenderer.invoke('music:play-playlist', id),
  onPlaylists: on('shell:playlists'),
  getRadioInfo: () => ipcRenderer.invoke('radio:info'),
  addYoutubePlaylist: (url) => ipcRenderer.invoke('radio:add', url),
  removeYoutubePlaylist: (id) => ipcRenderer.invoke('radio:remove', id),
  radioResolve: (text) => ipcRenderer.invoke('radio:resolve', text),
  radioEnqueue: (items) => ipcRenderer.invoke('radio:enqueue', items),
  radioTerminal: (which) => ipcRenderer.invoke('radio:terminal', which),
  getLyrics: (song) => ipcRenderer.invoke('music:lyrics', song),
  // Atajos de la barra de música encima del juego (src/barra-musica.js)
  getMusicBarKeys: () => ipcRenderer.invoke('musicbar:keys'),
  setMusicBarKey: (id, acc) => ipcRenderer.invoke('musicbar:key-set', id, acc),
  musicBarCapture: (on) => ipcRenderer.invoke('musicbar:capture', !!on),
  getMusicBar: () => ipcRenderer.invoke('musicbar:get'),
  setMusicBar: (key, value) => ipcRenderer.invoke('musicbar:set', key, value),
  musicBarMove: () => ipcRenderer.invoke('musicbar:move'),
  onMusicBar: on('shell:musicbar'), // Ajustes → Sonido → Opciones de la barra de música
  onSpotifyWeb: on('spotify:web'),
  onSpotify: on('spotify:update'),
  // Discord (grupo de la PS4)
  discordWatch: (on) => ipcRenderer.invoke('discord:watch', on),
  discordAuthorize: () => ipcRenderer.invoke('discord:authorize'),
  onDiscord: on('discord:update'),
  // Imágenes y descripción de cada juego (clic derecho → Cambiar imágenes)
  getGameCustom: (id) => ipcRenderer.invoke('game:custom-get', id),
  pickGameFile: (id, kind) => ipcRenderer.invoke('game:custom-pick', id, kind),
  setGameFileFrom: (id, kind, from) => ipcRenderer.invoke('game:custom-from', id, kind, from),
  pasteGameFile: (id, kind) => ipcRenderer.invoke('game:custom-paste', id, kind),
  clearGameFile: (id, kind) => ipcRenderer.invoke('game:custom-clear', id, kind),
  cropGameFile: (id, kind, bytes, ext) => ipcRenderer.invoke('game:custom-crop', id, kind, bytes, ext),
  setGameDescription: (id, text) => ipcRenderer.invoke('game:description-set', id, text),
  openGameFolder: (id) => ipcRenderer.invoke('game:open-folder', id),
  renameGame: (id, text) => ipcRenderer.invoke('game:rename', id, text), // vacío: vuelve el nombre original
  hideGame: (id, on) => ipcRenderer.invoke('game:hide', id, on),
  removeGame: (id) => ipcRenderer.invoke('game:remove', id), // solo los que agregaste tú (info.removable)
  getHiddenGames: () => ipcRenderer.invoke('games:hidden'),
  getMoreEmulators: () => ipcRenderer.invoke('emulators:more'), // GameCube, SNES, NES, N64, Game Boy y Color
  addMoreEmulator: (id) => ipcRenderer.invoke('emulators:add', id),
  onEmulators: on('shell:emulators'), // Ajustes → Emuladores → Buscar juegos de otras consolas
  getScreenshots: (id) => ipcRenderer.invoke('game:screenshots', id), // capturas de Steam: { status, list: [{ url, thumb, time }] }
  openScreenshotsFolder: (id) => ipcRenderer.invoke('game:screenshots-folder', id),
  onHiddenGames: on('shell:hidden-games'), // Ajustes → Juegos → Juegos ocultos
  onNews: on('shell:novedades'), // recién actualizada: { version, notas, url }
  // La ruta de un archivo que arrastraste (solo los del disco: uno armado en la página no tiene ruta). Se le avisa a
  // main.js, que solo acepta en el editor de imágenes las rutas que pasaron por aquí (o las que él mismo ofreció)
  pathForFile: (file) => {
    try {
      const p = webUtils.getPathForFile(file);
      if (p) ipcRenderer.send('game:custom-allow', p);
      return p;
    } catch {
      return '';
    }
  },
  // Conectar Steam y Discord desde la app
  getSetup: () => ipcRenderer.invoke('setup:get'),
  saveSteamKey: (key) => ipcRenderer.invoke('setup:steam', key),
  saveDiscord: (data) => ipcRenderer.invoke('setup:discord', data),
  connectSpotify: (clientId) => ipcRenderer.invoke('setup:spotify', clientId),
  disconnectSpotify: () => ipcRenderer.invoke('setup:spotify-disconnect'),
  saveRetro: (user, key) => ipcRenderer.invoke('setup:retro', user, key),
  disconnectRetro: () => ipcRenderer.invoke('setup:retro-disconnect'),
  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  writeClipboard: (text) => ipcRenderer.invoke('clipboard:write', text),
  onSetup: on('shell:setup'),
  // Resumen de horas
  getStats: (range, offset) => ipcRenderer.invoke('stats:get', range, offset),
  getStatsHistory: (offset) => ipcRenderer.invoke('stats:history', offset),
  getGameStats: (id) => ipcRenderer.invoke('stats:game', id),
  onStats: on('shell:stats'),
  // Ventana (modo ventana: minimizar, maximizar, cerrar)
  getWindowState: () => ipcRenderer.invoke('win:state'),
  windowControl: (action) => ipcRenderer.invoke('win:control', action),
  onWindowState: on('win:state'),
  windowDragStart: (sx, sy) => ipcRenderer.invoke('win:drag-start', sx, sy),
  windowDragMove: (x, y, w, h) => ipcRenderer.send('win:drag-move', x, y, w, h),
  // Sonido
  getSettings: () => ipcRenderer.invoke('settings:get'),
  onSettings: on('settings:changed'),
});
