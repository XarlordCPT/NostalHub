# CLAUDE.md — NostalHub

Contexto para Claude al trabajar en este proyecto. Léelo entero antes de tocar código.

## Qué es

**NostalHub** es un launcher de juegos de escritorio (Electron, Windows) hecho por **Cristóbal Medina** para su
**segunda pantalla**. Muestra sus juegos de Steam (y otros) con los menús de **9 consolas**: `wii`, `ps2`, `x360`,
`ps3`, `ps4`, `vita`, `switch`, `3ds` y `xone` (Xbox One, menú de 2013). Cada consola imita su menú real (diseño, sonidos, animaciones), y todas
comparten las mismas funciones: juegos, logros de Steam, amigos de Steam, música (Spotify / Apple Music / YouTube
Music), Grupo de Discord, ajustes y aviso de logros encima del juego.

- `MANUAL.md`: manual para el usuario (cómo se usa cada consola y dónde va cada archivo). **Mantenlo al día.**
- `CONSOLA-NUEVA.md`: checklist de todo lo que tiene que tener una consola nueva. Síguelo al agregar una.
- `README.md`: introducción y primera vez (`npm install`, `npm start`).

## Cómo trabajar con Cristóbal

- Escríbele **en español**, corto y claro. Él no necesita detalles técnicos salvo que los pida.
- **Mantén lo simple simple.** Si pide un cambio chico, haz ese cambio, no rediseñes de más (se ha quejado de eso).
- Si dice "**responde en el chat antes de empezar**" o "**no hagas nada, solo responde**": solo responde, no edites.
- Para tareas grandes o ambiguas, pregunta antes de empezar (1–3 preguntas concretas). Para lo claro, hazlo.
- Muéstrale **capturas** de cómo quedó lo visual.
- **Git: él hace commit y push.** Al terminar, dale los comandos listos para copiar:
  ```
  git add -A
  git commit -m "Consola: qué cambió, en español"
  git push
  ```
  Si pide una versión nueva, sube `version` en `package.json` y agrega `git tag vX.Y.Z` + `git push --tags`.
- **Excepción, la rama `limpieza`** (ver `PLAN-LIMPIEZA.md`): ahí Claude hace los commits y el `git push` (permiso de
  Cristóbal), uno por paso y solo si `npm test` pasa entero. `main` lo sigue manejando él.
- No borres archivos suyos. Si algo sobra, muévelo a `_to_delete/` (está en `.gitignore`) y díselo.

## Reglas que no se rompen

- **Claves privadas**: `%APPDATA%\NostalHub\steam-api-key.txt`, `discord.txt`, `retroachievements.json` y
  `spotify.json` (tokens de Spotify). **No los abras, no los leas, no los muestres ni los copies**, y nunca los pidas por chat. Si hay que
  probar algo con ellos, que lo pruebe él o hazlo por la app sin imprimir su contenido. Desde la 2.0 van cifrados con su
  cuenta de Windows (`src/claves.js`: `<archivo>.cifrado`, también `cache\discord-token.json`); la regla es la misma para
  los `.cifrado`. Toda lectura o escritura de una clave pasa por `claves.leer / escribir / borrar` (nunca `fs` directo).
- El `client_secret` de Discord y los tokens de Spotify **nunca** se mandan al renderer (`spotifyWeb.peek()` y
  `setup:get` devuelven solo el estado, sin tokens).
- **Nada de logos de marcas** (PlayStation, Xbox, Nintendo, Steam…) en el arte del proyecto: usa formas propias o
  íconos genéricos. El usuario puede poner los suyos en AppData.
- **Sonidos originales** de Sony/Nintendo/Microsoft: solo en `%APPDATA%\NostalHub\consolas\<id>\`, nunca en el
  repo ni en el instalador. En el código cada tema trae sonidos **hechos con código** (`synth(kind, vol)`).

## Comandos

```
npm install        # la primera vez y cuando cambien las dependencias
npm start          # abre la app
npm run dev        # abre la app con las herramientas de desarrollo
npm run dist       # instalador de Windows (electron-builder, sale en dist/)
```

El instalador (NSIS, en español) se personaliza en `build/installer.nsh` (textos de bienvenida, final y
desinstalar; UTF-8 **con BOM**) y en `build.nsis` de `package.json`. Instalar encima actualiza sin perder
`%APPDATA%\NostalHub`. No tiene firma digital: Windows muestra "Windows protegió su PC" (ver README).
Si después de `npm install` falta `node_modules/electron/dist`, corre `node node_modules/electron/install.js`.

Después de cambiar código de `main.js` / `src/` hay que cerrar la app (menú del ícono → Salir) y volver a abrirla.
Los cambios del renderer se ven con **Ajustes → General → Recargar**.

## Estructura

```
main.js                 Proceso principal: arma y conecta todo. Ventana y pantallas, bandeja, lista de juegos para la
                        interfaz (gamesView), horas y presencia (trackTick), logros encima del juego (ACH_STYLES), la
                        lista de opciones de Ajustes (menuSections) y el resto de los canales IPC
preload.js              Puente seguro: expone window.nostalhub al renderer
overlay-preload.js      Puente de la ventanita de logros
src/config.js           config.json (lista de juegos y opciones)
src/steam.js, vdf.js    Encuentra Steam, lee la biblioteca (.acf/.vdf), horas locales y qué juego corre
src/steamweb.js         Web API de Steam (con clave): logros, totales, perfil, amigos, horas (GetOwnedGames)
src/achievements.js     Detecta logros nuevos al instante leyendo los archivos de Steam (trophyTier, platino)
src/overlay.js          Ventana transparente encima del juego para el aviso de logro (POS por consola)
src/minecraft.js        Minecraft Java (launcher oficial): findLauncher y progresos al instante leyendo
                        .minecraft\logs\latest.log ("[CHAT] <nombre> has made the advancement [X]", solo inglés).
                        Modpacks de Modrinth (findModrinth, modrinthProfiles): un juego por modpack con game.gameDir
                        (%APPDATA%\ModrinthApp\profiles\<modpack>); main.js tiene un MinecraftWatcher por carpeta y los
                        íconos salen de ModrinthApp\meta\versions ("1.21.1-21.1.267"). Nunca leas su app.db (tiene sesiones)
src/minecraft-icons.js  Ícono de cada progreso desde el .jar del juego (advancement JSON + en_us.json + textura
                        16×16 agrandada sin suavizar), guardado en cache\minecraft\<versión>\
src/emulators.js        Emuladores (EMULATORS: PCSX2, Dolphin para Wii y GameCube 'gc', y RetroArch con retroarchSystem: GBA,
                        SNES, NES, N64, GB, GBC, cada una con su lista de núcleos, usa el primero que tengas): dónde está,
                        carpetas, cómo abrir un juego. MAS_SISTEMAS: los que van en "Buscar juegos de otras consolas"
                        (U.emulatorsSheet, canales emulators:more / emulators:add). Dolphin: discSystem (Wii o GameCube por
                        la cabecera), sus logros al instante con
                        -C Logger.* (su propio dolphin.log, keep + fromEnd: no se borra y solo se lee lo nuevo)
src/retroachievements.js Logros de los juegos de emulador: reconoce por nombre, lista con la forma de Steam, avisos
src/launcher.js         Abre los juegos y avisa cuando terminan (Minecraft: vigila javaw.exe; .url de Epic: los .exe de su
                        carpeta, sacada de IconFile). `dismiss()` (Volver al menú) no corta las horas
src/media.js            Descarga el arte de Steam y busca el arte propio (CUSTOM_FILES)
src/spotify.js          Música por los controles multimedia de Windows (SMTC) + datos de la Web API
src/spotify-smtc.ps1    Ayudante de PowerShell para SMTC (Spotify / Apple Music / YouTube Music / auto)
src/spotify-web.js      Spotify Web API: OAuth PKCE (http://127.0.0.1:8957/callback), cola, me gusta, etc.
src/letras.js           Letra de la canción desde LRCLIB (sin clave): get exacto y si no search (misma duración ± 3 s,
                        prefiere la sincronizada), parseLrc. Canal music:lyrics → api.getLyrics. En el renderer:
                        U.lyricsSheet (la misma ventanita .ms-overlay de la cola, con los colores --ms-… de cada consola),
                        botón 'lyrics' (micrófono) del panel de "Jugando a…" (nowPlaying)
src/barra-musica.js     Barra de música encima del juego: siempre (por defecto, desde iniciar() en app.whenReady) o solo en
                        "Jugando a…" (config.musicBar.when: 'siempre' | 'jugando'; activar al lanzar, desactivar al terminar
                        o al "Volver al menú"; actualizar() la enciende o apaga): ventanita transparente que deja pasar los clics (como overlay.js), estilo de
                        la última consola (ESTILOS), se muestra 6 s al cambiar de canción o con un atajo; atajos globales
                        (globalShortcut) mientras está encendida; lugar (6 fijos o 'free' en fracciones de la pantalla, "Mover
                        la barra"), config.musicBar. Página: renderer/barra/ (barra.css: .b-<consola>), puente barra-preload.js.
                        En Ajustes son solo 2 opciones (el interruptor y "Opciones de la barra de música" → U.musicBarSheet:
                        lugar y tamaño con vista previa, moverla, y U.hotkeysSheet para los atajos). Los atajos se prueban
                        antes de aceptarlos (libre()): Ctrl+Alt+M y Ctrl+Alt+Espacio ya los usaban otros programas (Claude)
src/radio.js            Radio de YouTube, como un bot de Discord: tu cola (this.added: un video, lo que buscas por nombre
                        con ytsearch5 o una playlist entera; resolve + enqueue) suena antes que la playlist elegida. Con yt-dlp (lo instala el usuario, como un emulador:
                        buscarYtDlp en el PATH o en WinGet). yt-dlp lee la playlist (--flat-playlist -J) y da la dirección
                        del audio (-g); suena en una ventana escondida (renderer/radio/, radio-preload.js; radioPlayer de
                        main.js). view() tiene la forma del estado de Spotify: con musicApp 'youtube', src/spotify.js le
                        pasa todo (view, control) y el panel, los menús, la barra y los atajos funcionan igual. Playlists
                        guardadas en config.data.ytPlaylists. Instalar/actualizar: una terminal con el comando, a la vista
src/discord.js          Canal de voz de Discord por RPC local (Grupo)
src/discord-presence.js Presencia en Discord (SET_ACTIVITY) con la app pública DISCORD_PRESENCE_ID de main.js
src/playlog.js          Contador de horas: sesiones en estadisticas.db (node:sqlite, con la consola desde la que se abrió) y
                        el Resumen: stats (período, el anterior, mapa 7×24, racha, logros por día y semana), history (7
                        días) y gameHistory (ficha). Tablas achievements y ach_games: logros con fecha (saveAchievements)
src/respaldo.js         Respaldo diario de estadisticas.db (VACUUM INTO, con la base abierta) y config.json en
                        cache\respaldos\<fecha>\ (las últimas 7; nunca las claves). Se arma en <fecha>.tmp y se renombra.
                        exportar(destino): "Exportar respaldo" (Ajustes → Archivos), también personalizar\ y consolas\
src/version.js          Aviso de versión nueva (GitHub Releases de XarlordCPT/NostalHub, una vez al día: toast y "Descargar
                        NostalHub X" en Ajustes → General, solo abre la página) y Novedades al abrir una versión nueva
                        (notas de su Release → shell:novedades → U.newsSheet). Guarda update*, lastVersion en config.json
src/claves.js           Claves cifradas con safeStorage (DPAPI): leer(file, { tieneClave, plantilla }) cifra la que pegaste a
                        mano y deja la plantilla; escribir, borrar. Solo funciona después de app.whenReady: retro y
                        spotifyWeb se vuelven a leer ahí (recargar()). Fuera de Electron (pruebas) todo sigue en texto
src/registro.js         Registro de errores (cache\nostalhub.log): `anotar('dónde', error)` en vez de un catch vacío
src/editor-juegos.js    Editor de imágenes de cada juego (canales game:custom-*, recorte, descripción) y portapapeles.
                        Renombrar (game:rename → g.customName; `displayName(g)` de config.js es el que se muestra: el `name`
                        original sigue para la carpeta personalizar\ y para buscar en RetroAchievements), ocultar
                        (game:hide, games:hidden) y quitar (game:remove, solo removable(): ni Steam ni emuladores)
src/consolas-archivos.js Archivos de cada consola (CONSOLE_FILES, trimImage, consoleAssets, fondos propios, consoles:*)
src/juegos-emulador.js  Juegos de emulador (sync/addEmulatorGames) y RetroAchievements mientras juegas (startRetroLog,
                        retroTick, linkRetroGames)
src/biblioteca.js       Importar Steam, agregar juego a mano, vigilar la biblioteca de Steam y descargar el arte
src/opciones.js         Convierte las opciones de menuSections(): menú de la bandeja, modelo para las consolas y ejecutar
src/sonido.js           nivelarWav: sube el volumen de un logro.wav bajito (copia en cache\sonidos; lo usa consoleAssets)
src/riot.js             Juegos de Riot (PRODUCTS: valorant, league_of_legends, teamfighttactics): Riot Client y juegos
                        instalados (C:\ProgramData\Riot Games). Tipo 'riot' en el launcher: abre `RiotClientServices.exe
                        --launch-product=<id> --launch-patchline=live` y vigila `open` (sigue jugando) y `playing` (cuentan
                        las horas: en LoL solo `League of Legends.exe`, la partida). Se agregan con addRiotGames (biblioteca).
                        "Jugar" directo: launchProduct (POST /product-launcher/v1/products/<id>/patchlines/live por la
                        conexión local del Riot Client; puerto y contraseña del lockfile, nunca se anota)
renderer/index.html     Carga todo (un <script> y un <link> por tema)
renderer/shell.js/.css  Selector de consolas, escalado del escenario, sonidos, barra de ventana, F3. La lógica del selector
                        (consola marcada, entrar, ordenar, mover, Ajustes con A, Resumen) es de todos los estilos del menú
renderer/inicio/        Menú principal: estilos (window.MenuStyles[id] = { name, mount(root, ctx) → { render, update(animate),
                        key(e) → true si la usó, visible(on), unmount } }; solo dibujan) y sus Ajustes (ajustes.js:
                        NostalHubHomeSettings, mismas opciones de menuSections, aspecto con look-<estilo>). El estilo se elige
                        en Ajustes → Pantalla (config.menuStyle, MENU_STYLES de main.js; 'clasico' = el de shell.js). El
                        menú tiene sus propios sonidos (sonidos.js, VOCES por estilo): no usa los de la consola marcada.
                        Un estilo nuevo: su archivo + .css, su voz en VOCES, su look en ajustes.css (TABS si las secciones
                        van como pestañas), su entrada en MENU_STYLES y en el mock, ← → para cambiar de consola, "Consola
                        nueva:" al principio de su .js y sus pantallas en GENERALES (tests/pantallas.js, query { estilo }).
                        Lo común (íconos, último juego, semana, datos en vivo y música) está en comun.js (HomeKit). Los
                        juegos que muestre llevan data-game-id: el clic derecho abre el editor ('home' en game-editor.js)
renderer/consoles.js    Lista de consolas (id, empresa, nombre, año, colores)
renderer/common.js      window.NostalHubUtil: helpers compartidos (ver abajo)
renderer/gamepad.js     Control (PS5/Xbox): convierte botones en las teclas de cada tema (BY_CONSOLE) y cambia
                        las pistas a ✕ ○ △ □ (HINT_KEYS). Solo con la ventana activa; filtra el doble de Steam Input.
                        El DualSense se lee además directo por WebHID (parseDualSense): con Steam abierto queda en
                        modo 0x31 y la Gamepad API no lo ve. Permiso HID solo para Sony en main.js
renderer/setup.js       Ventana "Conectar Steam / Discord / Spotify"
renderer/stats.js/.css  Resumen de horas: pantalla sin consola (botón del selector, tecla R o Ajustes → General), 4 pestañas
                        (Resumen, Juegos, Logros, Historial). Con body.dataset.stats el control usa L1/R1 = Q/E y L2/R2 = Z/C
renderer/game-editor.js Editor de imágenes por juego (clic derecho o tecla I): BY_CONSOLE, SLOTS. Recorte: CROP_RATIOS;
                        `offerOrSave` de main.js decide qué se recorta (las animaciones se guardan completas)
renderer/console-model.js, models/   Modelos 3D (Three.js) del selector y de los íconos de la PS2
renderer/overlay/       Avisos de logro de cada consola (STYLES, SYNTH, copa del trofeo)
renderer/mock.js        Datos falsos para abrir index.html en un navegador normal (sin Electron)
renderer/themes/<id>/   theme.js + theme.css de cada consola
tests/                  `npm test`: logica/*.test.js (node --test) y pantallas.js (las 9 consolas, capturas comparadas)
```

## Cómo funciona un tema

- `window.Themes['<id>'] = { mount(root, ctx), synth(kind, vol) }`. `mount` devuelve `{ unmount() }`, que **desmonta
  todo** (listeners, timers, `nowPlaying.dispose()`, `feed.dispose()`, WebGL…).
- `ctx = { api, stage, stageRect, toast, openSelector, sound, duckMusic, soundSettings, hasAsset }`.
  `api` es `window.nostalhub` (o el mock).
- **Cada tema va separado por pantallas** dentro de su `theme.js`: `mount` arma un objeto con lo que es de todas (en qué
  pantalla se está, los juegos, el resumen de logros…) y crea cada pantalla con una función aparte (`pantallaInicio`,
  `pantallaLogros`, `pantallaAmigos`…), que guarda lo suyo adentro y devuelve solo lo que usan las otras (`open`, `key`…).
  El objeto se llama `s` (PS2, Switch, Xbox 360), `ds` (3DS), `ps` (PS3), `wii`, `p4` (PS4), `vita` o `xo` (Xbox One). `onKey` queda en
  `mount` y reparte la tecla. Una pantalla nueva = una función nueva, no más código suelto en `mount`.
- Escenario fijo de **1920×1080** (lo escala `shell.js`). La 3DS dibuja sus pantallas nativas de 400×240 y
  320×240 escaladas 1,75 veces (700×420 y 560×420) en su CSS.
- Todo el CSS con prefijo `.theme-<id>`. Si un overlay usa `display:grid/flex`, agrega
  `.theme-<id> [hidden] { display:none !important }`. Reset de botones con `:where(.theme-<id>) button`. Con ese reset no hace falta `!important` para dar color, fondo, borde o relleno a un botón.
- Las opciones de Ajustes se escriben **una sola vez** en `menuSections()` de `main.js`; cada tema las pinta con
  `api.getMenu()` / `api.runMenu()` y `NostalHubUtil.optionValueText / optionNextValue`.
- **Helpers de `NostalHubUtil`** (úsalos, no los dupliques):
  - Música: `spotifyView(estado)`, `progressHtml(v, clase)` (se mueve sola), `nextText`, `musicActions`,
    `musicRun`, `musicSheet('queue'|'device', …)`, `nowPlaying(contenedor, api, toast)` (panel al jugar:
    música a la izquierda; a la derecha, pestañas Logros / Grupo (Q / E, L1 / R1; solo Grupo si el juego no tiene logros), con
    `start(g, desde)`: el juego y la hora de inicio (`res.startedAt` de `launch`) para saber qué logros son "de esta partida".
    El botón `.np-quick-btn` de abajo a la derecha, la tecla A u Options abren `quickSheet`: Ajustes rápidos con la
    app de música, el volumen, la barra y los atajos, leídos de `getMenu`/`getMusicBar`), `SHUFFLE_LABEL`, `REPEAT_LABEL`.
  - Amigos: `friendsFeed(api)` → `{ data, list, online, watch(on), onChange, profile(f), chat(f), dispose }`,
    `friendsGrouped`, `friendClass`, `friendStatus`, `friendsMessage`.
  - Logros: `achievementMessage`, `sortAchievements` (agrupa por `a.set`), `achievementTexts`, `onNewAchievement(api,
    abierto, recargar)` (un logro recién ganado con la lista de ese juego abierta: se vuelve a pedir; cada tema le da
    `vivo()` y `recargar()` a su pantalla de logros). Sets (juego base, DLC,
    subsets): `achievementSetHead(lista, i)` + `setHeadHtml` (títulos dentro de una cuadrícula; ↑ ↓ con `gridMove`), o
    `withSetHeads` + `skipSetHead` (títulos como filas del mismo alto que se saltan al moverse). Juego al 100 %: `isComplete(per)`,
    `completeBadge(tipo, 'on-icon')` (platinum, medal, ps2star, seal, crown, star) y `completeKey(summary)` para
    redibujar los íconos solo cuando cambia qué juegos están completos.
  - Hora y fecha en "Jugando a…": `clockHtml(clase)` (`04:35 PM` + `Domingo 18-Oct-2026`); un solo reloj en
    `common.js` actualiza todos los `.np-clock`. Cada tema le da tamaño y márgenes en su CSS.
  - Orden de juegos: `gameOrder(id, { manual, def })` → `{ sorts, mode, label(), set(m), next(), apply(games,
    summary), save(lista) }` (Jugado recientemente, Nombre, Horas jugadas, % de logros y, con `manual`, A mano).
    Uno por consola, guardado en `localStorage` (`nostalhub.<id>.gameSort` / `gameOrder`).
  - Buscar un juego: `gameFinder(api, { games, open, toast })` (la ventanita de la cola con un cuadro para escribir;
    arriba *Juego al azar*; `open(g)` = lo que hace la consola al elegir, su ficha, nunca abrir el juego). Tecla **B** en
    todas; en el control, L1 en PS2 y Switch (`gamepad.js`), y en las demás en sus opciones (△).
  - Capturas de Steam: `screenshotsSheet(g)` (cuadrícula, Enter grande, ← → pasa). Desde las opciones del juego (PS3,
    Switch, Xbox One, 3DS: solo `g.type === 'steam'`), el botón de la ficha de la PS4, y en todas el clic derecho, el
    botón del editor (□ / I) y la tecla F (`game-editor.js`). Otras ventanitas con la misma forma (`.ms-overlay`):
    `hiddenGamesSheet` (Juegos ocultos), `emulatorsSheet` (otras consolas), `newsSheet` (Novedades). El toast de shell.js
    también está en `NostalHubUtil.toast`.
  - Fondo propio (PS3, PS4, 3DS): `wallpaper(api, id)` → `{ value, set, load(), choices(games), url(games), label,
    openFolder() }`. Lee `consolas\<id>\fondos\` (`api.getConsoleBackgrounds`) o usa el `hero` de un juego.
  - Otros: `partyView`, `hours`, `ago`, `playLine`, `escapeHtml` (también `'`; el 0 se muestra), `npIcon`, `fmtTime`,
    `wait(ms)`, `pad2(n)`, `fadeAudio(audio, volumen, ms, alTerminar)`.
- Datos en vivo: `api.onGamesUpdated`, `api.onGameEnded`, `api.onSteamSummary`, `api.onSteamChanged`,
  `api.onSpotify`, `api.onSpotifyWeb`, `api.onDiscord`. Las fichas de juego tienen que **repintarse** cuando llega
  un resumen nuevo (horas y logros al día después de jugar).
- Marca cada juego con `data-game-id` y el abierto con `data-game-current` (para el editor de imágenes).

## Datos del usuario (`%APPDATA%\NostalHub`)

`config.json`, `estadisticas.db` (horas), `consolas\<id>\` (icono, logo, fondo, modelo, música, sonidos, intro, `logro.wav`, `fondos\`),
`personalizar\<juego>\` (canal, fondo, logo, video, modelo, carátula, burbuja, cuadrado, icono, música,
descripción), `cache\` (arte descargado, `spotify.log`, `discord.log`) y las claves privadas de arriba.

## Cómo probar

0. **`npm test` antes de cada commit** (unos 2 minutos, no abre nada en pantalla ni usa los datos reales):
   - `tests/logica/*.test.js`: pruebas de `src/` y de `common.js` con `node --test` (archivos temporales, API falsas).
   - `tests/pantallas.js`: entra a las 9 consolas con el mock, recorre sus pantallas con el teclado y compara cada captura
     píxel a píxel con `tests/capturas/referencia/` (fecha y azar fijos, animaciones congeladas, 3D y videos escondidos).
     Si un cambio de diseño es a propósito: revisa `tests/capturas/diferencias/` y guarda las nuevas con `npm run test:referencia`.
   - Solo algunas consolas: `npm test -- wii ps2` o `npm run test:pantallas -- wii`. Solo algunas pantallas: `npm run test:pantallas -- --solo=jugando,letra`
     (mientras se trabaja, solo lo que cambió; el `npm test` completo, una vez al final). Pantalla nueva → agrégala a `PANTALLAS`.
0b. **Con la app real** (NostalHub cerrada; se abre en la pantalla de Cristóbal con sus datos, sin mostrar claves):
   `npm run test:app-real` llama a 15 funciones de solo lectura del puente y compara la forma de lo que responden (para
   cambios en `main.js` / `src/`; `-- --base` guarda la referencia). `npm run test:app-real:consolas` entra a las 8
   consolas. **Dentro de una consola, Enter abre un juego de verdad**: solo se aprietan teclas en el selector.
1. **Diseño rápido sin Electron**: abre `renderer/index.html` en un navegador (necesita `node_modules`); usa
   `renderer/mock.js` con juegos, amigos, Spotify y Discord falsos. Si agregas una función nueva, agrégala al mock.
   Sirve para capturas con Playwright a 1920×1080.
2. **De verdad**: `npm run dev`. Ahí funcionan Steam, la música por PowerShell, Discord y los sonidos de AppData.
3. **Logro de prueba**: Ctrl + Alt + Shift + L (con el estilo de la consola actual). **F3** muestra los FPS.
4. Prueba con **teclado, mouse y control** (flechas, Enter, Esc/Retroceso, rueda, clic) y revisa que ninguna capa
   transparente tape clics (`pointer-events`). El control llega como teclas simuladas (`isTrusted` = false): los
   temas no deben depender de `isTrusted` ni de la acción por defecto del navegador.

## Cosas aprendidas (para no repetir errores)

- **Choques de clases CSS**: antes de inventar una clase, busca que no exista ya en ese tema
  (pasó con `.ta-prog` en la 3DS y con `.ps-cfg` en la PS2). Cuando reutilices estilos, acota los selectores.
- Los resets de botón de un tema (`.theme-vita button`) pueden pisar fondos: usa selectores más específicos.
- Steam no escribe `localconfig.vdf` hasta cerrarse: por eso las horas también se piden a la Web API
  (`playtimes`) y se usa la mayor. Al terminar un juego se refrescan logros y horas a los 4 s y a los 30 s.
- Spotify: `hasApi` depende de que la API esté **conectada** (`spotify.webOn()`), no de que haya algo sonando: con
  Spotify en pausa la API no da `playback` y antes salían los botones básicos. Se apaga con `config.spotifyApi`.
  Si Spotify pide esperar (429, `Retry-After` de hasta 3 horas: `web.waiting()`) o la API no responde hace más de 15 s
  (`webFresh()`), la canción y el avance salen de Windows (SMTC). Antes quedaban congelados en la última respuesta de la API.
  Para no llegar a eso: con Windows mostrando la canción la API se consulta cada 5 s (`calm` + `tick` de `spotify-web.js`), y
  cuando Windows avisa otra canción se pregunta al tiro (`commit` de `spotify.js`).
- Animaciones de entrada con `transform: scale(…)`: usa `animation-fill-mode: backwards`, no `both`. Con `both` la animación
  queda pegada al terminar y el navegador puede dejar el texto dibujado a la escala de la animación (más grueso, un poco
  borroso), y solo a veces: hacía fallar al azar las pruebas de la Switch y la Wii en la corrida completa. Las de salida
  (`reverse`, o que terminan escondidas) sí necesitan `forwards`/`both`.
- Volumen del aviso de logro: los sonidos hechos con código (`SYNTH` de `renderer/overlay/overlay.js`) se dibujan primero con
  `OfflineAudioContext`, se mide su pico y se tocan nivelados (`PICO`); los `logro.wav` bajitos se suben con `src/sonido.js`.
  Antes quedaban entre el 6 y el 14 % y no se oían encima del juego. Para probar uno: `nostalhubTestAchievement({ estilo: 'wii' })`.
- Pantallas que tapan todo (el Resumen): lo de atrás se esconde con `visibility: hidden` mientras están abiertas
  (`body.st-covering`). Si no, con una pantalla pesada atrás (Biblioteca de la PS4) aparecían cuadros sin pintar que tintineaban.
- Las `@keyframes` de todos los temas comparten nombre global (todo el CSS se carga junto): usa nombres con prefijo
  (`wii-`, `ps2-`, `x360-`…). `tests/logica/css.test.js` avisa si una se repite o si se usa una que no existe.
- Errores que no se ven en pantalla: `anotar('dónde', e)` de `src/registro.js` (queda en `cache\nostalhub.log`). Un
  `catch {}` vacío solo cuando fallar es normal (borrar algo que ya no está, cerrar una conexión).
- Las partes sacadas de `main.js` (`src/editor-juegos.js`, `consolas-archivos.js`, `juegos-emulador.js`, `biblioteca.js`)
  reciben lo de `main.js` con `registrar(nh)` (`nh.config`, `nh.ventana()`, `nh.pushGamesSoon()`…). Si una función de
  `main.js` se pasa antes de definirse con `const`, pásala como `(x) => funcion(x)` (si no, la app se cae al abrir).
  Sus canales (`ipcMain.handle`) están en esos archivos: `tests/logica/puente.test.js` los busca en `main.js` y `src/`.
- Capturas con una ventana de Electron **oculta** (`show: false`): las animaciones CSS no avanzan y lo que entra con
  animación queda invisible. Usa una ventana visible fuera de la pantalla (`x: -5000`).
- Spotify Web API (2026): la app del dueño necesita **Premium** y hay máximo 5 usuarios por app; "me gusta" usa
  `GET /me/library/contains` y `PUT/DELETE /me/library`. El aleatorio inteligente solo se puede leer.
- La portada de la canción solo se busca por internet si coincide la **misma canción**; si no, mejor ninguna.
- El Grupo de Discord solo funciona para la cuenta dueña de la aplicación (y sus testers). La presencia va en otra
  conexión, con una aplicación pública cuyo ID va en el código (el ID no es secreto; el Client Secret sí).
  El permiso guardado (`discord-token.json`) solo se borra si Discord responde ERROR a AUTHENTICATE (`e.deDiscord`): si la
  conexión se corta a medias (cerrar la app, entrar a una consola) se reintenta. Antes se borraba y había que aceptarlo
  otra vez; pasó al conectarse los menús 2.0 apenas abre la app. Las horas de `discord.log` y `nostalhub.log` son UTC.
- Logro recién ganado: NostalHub lo ve al tiro en los archivos de Steam, pero la lista de la Web API tarda segundos o
  minutos en tenerlo. `main.js` lo anota 15 min en `recientes` y `steam:achievements` lo marca ganado igual; además olvida
  la lista guardada (`steamWeb.forget`). En el mock: `mockNostalHub.__achievement('a13')` (prueba `logro-nuevo`).
- Logros para el Resumen: se guardan con su fecha cada vez que se piden (`steam:achievements`) y `syncAchievements` de
  `main.js` los junta en segundo plano (de a uno: 2,5 s Steam, 8 s RetroAchievements; cada juego una vez al día o si lo
  jugaste después). La consola de cada sesión: `launchedFrom` (el último juego abierto desde una consola) en `trackTick`.
- RetroAchievements responde 429 si se le pregunta mucho seguido: `retro.achievements(key)` guarda cada juego 1 minuto (y
  espera la misma respuesta si ya se está pidiendo); `fresh = true` después de jugar, y `notice` olvida la lista guardada.
  Los logros recientes del menú (`HomeKit.recentAchievements`) se piden de a un juego.
- RetroAchievements: en los juegos de emulador `appId` del renderer es `ra-<número>` (`achievementKey`) y `hasAch` dice
  si tiene logros: las pantallas usan `g.hasAch`, no `g.type === 'steam'`. La clave va en la dirección de la API: nunca
  escribas esa dirección en un registro. La API pregunta cada 45 s. RetroArch además avisa al instante: `startRetroLog` de `main.js` lo abre con
  `--verbose --log-file` y lee `Awarding achievement <id>: <nombre>` (`liveLog` en `emulators.js`). El registro no guarda el
  token ni deja esas opciones en `retroarch.cfg` (probado). PCSX2 sigue solo con la API.
- Imágenes animadas pesadas (`fondo.webp` de cientos de cuadros): mientras están ocultas siguen "avanzando" y al mostrarlas
  hay que decodificar todos los cuadros hasta alcanzar ese punto (más de 1 s). En la Wii: el menú muestra el primer cuadro y
  solo se anima el canal marcado, solo se dibuja la página visible y la transición usa una foto (`setZoomerImage`).
- RetroArch reescribe `retroarch.cfg` al cerrarse y guarda las rutas con `~` (carpeta personal) o `:` (su carpeta): hay
  que expandirlas (`retroarchOption`). Si no, no encuentra ningún juego.
- Dolphin (Wii): sus logros salen en su propio `Logs\dolphin.log` (carpeta de usuario: `portable.txt` → `User\` junto al exe; si
  no, `Documentos\Dolphin Emulator` o `%APPDATA%\Dolphin Emulator`). Se enciende solo para esa partida con `-C Logger.…` (no
  cambia `Logger.ini`; probado: el registro dice "(with token)" pero no el token). **Nunca leas su `RetroAchievements.ini`**
  (tiene el token). RetroAchievements: Wii = consola 19 (GameCube = 16). Con `.wbfs` el hash no calza: hace falta RVZ o ISO.
  El arte de libretro-thumbnails a veces está con una sola región ("(USA)" y no "(USA, Canada)"): `artNames` de `media.js`.
- Horas de cada juego (`playtimeMin` de `gamesView`): los de Steam, las de Steam (la mayor entre `localStats` y la Web API);
  los demás, las que contó NostalHub (`playLog.totals()`, suma de sus sesiones en `estadisticas.db`).
- Horas: `trackTick` de `main.js` revisa cada 15 s qué juego está abierto (`RunningAppID` de Steam o
  `launcher.playingId()`), le avisa a `PlayLog` y actualiza la presencia. Un salto de más de 3 min entre revisiones es
  PC suspendido: corta la sesión.
- Los juegos de Epic pasan por varios programas (Fortnite: Bootstrapper → Launcher → Client): por eso se vigilan todos los de
  la carpeta, con 15 s de margen (`HANDOFF_MS`) antes de dar el juego por cerrado.
- Fortnite a veces se queda pegado al cerrarse ("LogExit: Preparing to exit" y nada más): sin ventana, abierto para siempre,
  y las horas seguían contando (pasó: 2 h de más). En los accesos directos (`.url` y `.lnk`) `watchProcess(…, ventana)` revisa
  cada 30 s si algún programa del juego tiene ventana (`programsWithWindow`, PowerShell `MainWindowHandle`); si la tuvo y lleva
  2 min sin ella, el juego terminó. No uses `tasklist /v`: con un programa pegado tarda casi un minuto.
- Sets de logros: Steam los guarda en `UserGameStatsSchema_<juego>.bin` (`groups` + `groupid` en cada logro; los del juego base
  no traen grupo) → `achWatcher.setsOf`. En RetroAchievements los subsets son otros juegos ("<juego> [Subset - Nombre]", a veces
  "A | B [Subset - …]") y se buscan por nombre en la lista de la consola (`retro.subsets`; `parentOf` lleva un subset a su
  juego). Decisión de Cristóbal: el 100 % / platino es de **todo** el juego (todos los sets); los sets solo ordenan la lista.
- Riot: sus accesos directos (`--launch-product=…`) solo abren el Riot Client en la página del juego; hay que apretar Jugar.
  La ruta del botón Jugar no está en su lista pública (`/swagger/v3/openapi.json`) pero existe: un GET responde 405 y un POST
  abre el juego (probado con TFT). **En las pruebas, siempre `t.mock.method(riot, 'launchProduct', …)`**: con el Riot Client
  abierto (casi siempre lo está), una prueba sin eso abriría el juego de verdad. En Git Bash, rutas que empiezan con `/` como
  argumento se convierten en rutas de Windows: `MSYS_NO_PATHCONV=1`.
- Radio de YouTube: con yt-dlp (decisión de Cristóbal: solo audio, sin la cuenta de Google; NostalHub es para él y sus
  amigos). NostalHub nunca lo instala solo: el botón abre una terminal con `winget install …` y lo acepta el usuario. Sin
  yt-dlp, la pestaña YouTube de "Conectar" (renderer/setup.js) con los pasos. Playlists (U.playlistsSheet): las de
  Spotify necesitan el permiso playlist-read-private (si se conectó antes, `status: 'reauth'`: volver a conectar).
- Battle.net no tiene API pública de amigos: no se puede. YouTube Music tampoco tiene API oficial: se queda con SMTC.
- Para probar la app con otra carpeta de datos **no sirve** cambiar `APPDATA`: Electron pide la carpeta a Windows
  directo y usa el `config.json` real de Cristóbal (solo `src/minecraft.js` sí lee `APPDATA`).
- Menú principal: cada estilo usa sus flechas (el Dial gira con ↑ ↓ y ← va a su barra). Por eso las pruebas
  (`tests/pantallas.js`, `tests/app-real/consolas.js`) marcan la consola con `window.NostalHubSelector.select(id)` (sin teclas) y
  revisan `current()` antes de Enter.
- Xbox One: casi todo se mueve con un solo `move(dir)` que va al `[data-nav]` más cercano de la pantalla actual (y Enter
  hace clic en lo marcado). Una pantalla nueva solo necesita poner `data-nav` en lo elegible. Ojo con las clases que
  también pone `U.friendClass` (`game`, `on`, `off`, `busy`): una fila `.xo-row.game` de logros chocó con un amigo jugando.
- Elegir con `mouseenter` + mover la lista con el teclado = la selección salta al elemento que pasa bajo el mouse
  quieto. `common.js` ya ignora esos avisos después de una tecla (hasta que el mouse se mueva de verdad).
- Ajustes de la Wii: cada página muestra 5 opciones como máximo (`paginar`); una sección más larga sigue en la página
  siguiente con el mismo título. Antes las de abajo quedaban fuera de la pantalla. Las otras consolas tienen lista con scroll,
  pero igual conviene no alargar las secciones: mejor una opción que abra una ventanita (ver la barra de música).
- Las pruebas de pantallas mandan las teclas directo a `window`: así una ventanita que bloquea las teclas (U.musicSheet,
  lyricsSheet, hotkeysSheet…) no alcanza a frenarlas y le llegan también a la consola de atrás. Con el teclado o el control
  de verdad sí se frenan. En esas pruebas, elegir con clic.
- **Saltos de línea**: el repo tiene archivos con CRLF y otros con LF (`git ls-files --eol`). `sed -i` de Git Bash deja LF y
  Python en modo texto escribe CRLF: cualquiera de los dos puede cambiar el archivo entero y el commit sale con miles de
  líneas. Edita con la herramienta Edit, o con Python en binario respetando lo que ya tenía (`'\r\n' in s`), y revisa
  `git diff --stat` antes de dar los comandos de git.
- Switch, ficha de un juego: los logros se comparaban con el objeto del juego (`gameCur !== g`) y la lista de juegos al día
  lo cambia por otra copia: quedaba "Cargando…" para siempre. Se compara por `id` y un repintado espera la misma petición
  (`achReq`). Con datos de prueba no se veía: se probó con la app real (abriendo la ficha con clics, sin Enter).
- Toda pantalla tiene que poder usarse solo con flechas + Enter + Esc (el control llega así). Filas de botones
  horizontales se mueven con ← → (ver `moveQmSub` en la PS4), no con ↑ ↓.
- Con Steam abierto, el DualSense queda en modo 0x31 y la Gamepad API no lo ve: por eso `gamepad.js` lo lee por HID.
- PS2 mientras juegas (`body.playing`): se pausan todas sus animaciones CSS y el motor 3D solo dibuja el ícono grande (`.ps-big`,
  a 30 cuadros). Las ventanitas `.ms-overlay` quedan fuera de la pausa: entran con animación y pausadas quedaban invisibles (la
  letra "se abría en segundo plano"). Las pruebas de pantallas no lo ven porque terminan todas las animaciones antes de la captura.
- Letra fuera de "Jugando a…": `musicActions` trae `lyrics` (con cualquier canción sonando, también sin la API), así sale en la
  música de cada consola; PS3 tiene su fila en la columna Música, la 360 su `.sp-x`, y la PS2 (sin sección de música) el botón de
  arriba (tecla L, R1 en el control).
- PS2: el logo es una pieza 3D sólida (`logoDef` / `logoParts`: cara + una pared por cada píxel del contorno). No
  pongas una "cara de atrás" con el logo al derecho: desde atrás el canto se ve en espejo y no calza (salían líneas
  fantasma). Se usa siempre el frente y la pieza da media vuelta cuando está de canto.
- **El instalador quita las carpetas `examples` de `node_modules`** (regla de electron-builder), y ahí están los
  addons de Three.js (GLTFLoader…). Por eso van con un bloque `{ from, to, filter }` en `build.files` de
  `package.json`. Si usas otro addon de `three/addons/`, agrégalo a ese `filter` y revisa la app empaquetada
  (`npx electron-builder --win --dir`): en `npm start` siempre funciona aunque al instalador le falte.

## Decisiones de Cristóbal

- "Jugando a…" solo para los juegos abiertos desde NostalHub (se descartó mostrarlo con juegos abiertos por fuera: los que
  no son de Steam son difíciles de seguir).
- Spotify es la app de música por defecto; Apple Music, YouTube Music y Automático son opcionales.
- El **Grupo** de Discord nunca va mezclado con la lista de amigos: siempre su propia opción (PS3: fila "Grupo";
  3DS: atajo con audífonos).
- Orden de juegos por consola; **A mano** solo en Wii, PS Vita y 3DS (como las reales). PS3: △ → Ordenar.
- La presencia en Discord viene **apagada**: es pública y cada uno decide. Las horas cuentan desde su implementación.
- Emuladores: los juegos salen en todas las consolas, como los de Steam. NostalHub nunca trae emuladores, juegos ni
  BIOS.
- Epic: sus juegos **no** se agregan solos (descartado: Fortnite y GTA siguen con su acceso directo `.url`).
- Quitar un juego deja sus imágenes propias y sus horas (por si lo vuelve a agregar).
- RetroAchievements: solo el aviso de NostalHub (el del emulador se apaga allá) y sus logros se suman al total de Steam.
- Amigos: sin aviso de "amigo conectado" (ninguna consola lo tenía). Siempre **Ver perfil** y **Enviar mensaje**,
  y fotos con **esquinas redondeadas**.
- Al elegir una canción de la cola se **salta hasta ella**.
- El aviso de logro usa el estilo de la **última consola elegida**.
- En pantalla completa la app también aparece en la barra de tareas de Windows (se puede apagar).
- Menú principal con **estilos a elegir** (Ajustes → Pantalla): Vitrina (por defecto; id `estanteria`, antes Estantería), Guía de canales (id `panel`), Museo (id `linea`), Dial (id
  `rueda`) y Clásico (los de la 2.0: `mockups/menus-2.0/`; los anteriores: `mockups/menu-principal/`; el 3, Mosaico, se descartó). Los Ajustes se abren también desde ahí (A).
  - El Dial muestra una foto real del menú de cada consola: shell.js la pide 3,5 s después de entrar (`api.captureConsoleMenu`,
    `consoles:capture` en main.js → `cacheistas\<id>.jpg`) y se la pasa al estilo con `style.preview(id, url)`.
  - La miniatura de los juegos en el menú es su propia imagen (`thumb`, `miniatura.png`; `HomeKit.paintThumb`), **nunca el Canal**:
    a Cristóbal le gusta el canal con el logo encima del fondo. Sin miniatura: fondo + logo.
  - Un estilo puede tener orden fijo (`fixedOrder: 'year'` en el Museo: no se ordena ni se mueve) y `vertical: true`
    (Mover con ↑ ↓). Las visitas a cada consola las anota shell.js al entrar (`HomeKit.visit`), con cualquier estilo.
  - El menú principal es **aparte de las consolas**: toma el color de la consola marcada, pero los **sonidos son suyos**.
  - El estilo del menú (`confirmChange` en su opción) no cambia al moverse por los valores: se elige y se **confirma con
    Enter**, se cierran los Ajustes y recién ahí cambia (Esc lo deja como estaba). Las demás opciones cambian al tiro.
  - **Cada consola nueva tiene que quedar bien en todos los estilos del menú principal** (ver `CONSOLA-NUEVA.md`, sección 6).
