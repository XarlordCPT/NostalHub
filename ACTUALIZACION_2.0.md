# Actualización 2.0 de NostalHub

Lista de todo lo que va en la 2.0: lo que conversó Cristóbal con Claude y lo que encontró la revisión independiente del
proyecto (un agente que lo leyó sin saber de esa conversación). Se marca `[x]` cuando queda hecho y probado.

**Orden acordado:** primero los bocetos de los 4 menús (lo que más interesa), después el resto.

---

## 1. Lo principal (conversado con Cristóbal)

### Menús principales renovados
- [x] Bocetos (mockups en HTML) de los 4 estilos: **Estantería, Panel, Línea de tiempo y Rueda y vista previa**. El
      **Clásico queda como está** (es el primero: legado). Elegidos con nombres nuevos (`mockups/menus-2.0/`): Vitrina,
      Guía de canales, Museo y Dial; los diseños antiguos se borran.
- [x] Mejor diseño y estética, cada estilo con su propia forma.
  - [x] Estantería → **Vitrina**
  - [x] Panel → **Guía de canales**
  - [x] Línea de tiempo → **Museo**
  - [x] Rueda y vista previa → **Dial**
- [x] Los 4 muestran **la misma información** (el Museo sin Ordenar: va siempre por año):
  - la consola marcada
  - el último juego
  - las horas de la semana
  - la música
  - los amigos conectados
  - el Grupo de Discord
  - los logros recientes
  - accesos a Ajustes, Resumen y Ordenar
- [x] Implementarlos después de elegir los bocetos.

### Resumen de horas renovado
- [x] Las horas siguen en `estadisticas.db`: se cambia solo cómo se ven, **sin perder datos**.
  - [x] Respaldo automático antes de tocar nada (`src/respaldo.js`: copia diaria en `cache\respaldos`, las últimas 7).
- [x] Lo que más importa: **logros sacados por día y por semana**, y los **juegos más jugados**, mejor ordenados y
      más fáciles de leer. (Boceto: `mockups/resumen-2.0/`; 4 pestañas: Resumen, Juegos, Logros e Historial.)
- [x] También:
  - horas por día
  - a qué hora juegas más
  - racha de días jugando
  - horas por consola (desde qué consola de NostalHub abriste el juego; se cuenta desde la 2.0)
  - comparación con la semana anterior
  - historial de cada juego

### Radio propia (playlists de YouTube)
- [x] Pegar el enlace de una playlist de YouTube y que suene en NostalHub, como una "app de música" más, al lado de
      Spotify (App de música → YouTube).
- [x] Con **yt-dlp** (decisión de Cristóbal): solo el audio, sin reproductor a la vista, sin anuncios y sin la cuenta de
      Google. Se instala desde Ajustes → Cuentas → YouTube (una terminal con winget), igual para un amigo.
- [x] Se controla desde el panel de música, la **barra de música encima del juego** y sus atajos. La barra muestra lo
      que esté sonando: Spotify o la radio.
- [x] **Playlists** en el panel de música: las de YouTube guardadas y también las de tu cuenta de Spotify.
- [x] Como un bot de Discord: **Agregar a la cola** pegando el enlace de un video, escribiendo el nombre de una canción
      (eliges entre los resultados) o pegando una playlist; lo agregado suena antes que la playlist.

### Ajustes cortos en "Jugando a…"
- [x] Un botón y una tecla en "Jugando a…" que abren una ventanita encima, con lo útil mientras juegas, **sin cerrar el
      juego**:
  - lugar, tamaño y mover la barra de música
  - los atajos
  - el volumen y la app de música

  (Ajustes rápidos: el engranaje del panel de música, la tecla A u Options en el control.)

### Revisión independiente del proyecto
- [x] Un agente revisó el proyecto sin conocer la conversación (sus recomendaciones son las secciones 2, 3 y 4).
- [x] Arreglado: los modpacks de Modrinth perdían su carpeta al reiniciar la app (`gameDir` en `normalizeGame` de
      `src/config.js`), y sus progresos dejaban de salir. Se recuperó la carpeta de los dos modpacks.

---

## 2. Arreglos chicos

- [x] **La lista de juegos se redibuja cada 2 minutos aunque no cambie nada.**
  - Dónde: `refreshSteamUser` → `pushGamesSoon` en `main.js`.
  - Arreglo: mandarla solo si cambió.
  - Por qué: así nació el "Cargando…" para siempre de la Switch, y causa tirones en todas las consolas.
- [x] **La barra de música y el aviso de logro salen en el mismo lugar** (arriba al centro en Wii, Xbox 360, 3DS y Xbox
      One) y se pueden tapar. Esconder la barra mientras dura el aviso.
- [x] **Un logro recién ganado no aparece en la lista de logros abierta.**
  - El aviso `steam:achievement` (`main.js`) se manda, pero nadie lo escucha: falta `onAchievement` en `preload.js`.
  - Hecho: `api.onAchievement` + `U.onNewAchievement` en las 9 consolas (también RetroAchievements); `main.js` marca
    ganados los recién ganados aunque Steam todavía no los tenga (`recientes`). Prueba `logro-nuevo` en cada consola.
  - Es también la base de "Logros del juego abierto en Jugando a…".
- [x] **El atajo del logro de prueba (Ctrl + Alt + Shift + L) queda tomado en todo Windows.** Se lo quita a cualquier
      otro programa. Activarlo solo en modo desarrollo o con NostalHub activa.
- [x] **El reloj de "Jugando a…" vuelve a cero** al recargar o al salir y volver a entrar. Usar la hora real de inicio
      de la sesión (`playLog`).
- [x] **Documentación al día con las 9 consolas.**
  - README: Xbox One en la tabla de consolas y Dolphin (Wii) en la de emuladores.
  - MANUAL: Xbox One en el mapa de carpetas, en los nombres de carpeta, en las tablas de Música, Grupo, Ajustes,
    Ordenar, Logros y Amigos, y en los avisos de logro. Falta la Wii donde se habla de buscar juegos de emulador.
  - `LEEME.txt` de `personalizar\`: falta `caratula`, `burbuja` y `cuadrado`, y `musica.mp3` también sirve en la Wii.
  - El texto de "Logros sobre el juego" dice solo Steam: también sirve con RetroAchievements y Minecraft.
- [x] **Buscar juego y Juego al azar en todas las consolas.**
  - Hoy, buscar está solo en Wii y PS4, y al azar en Wii, Xbox 360, PS4 y Vita.
  - Hacerlo con una ventanita común, como la de la cola de música.
  - Hecho: `U.gameFinder` (Juego al azar arriba) en PS2, Xbox 360, PS3, Vita, Switch, 3DS y Xbox One; Wii y PS4 siguen
    con los suyos. Pruebas `buscar` y `buscar-azar`.
- [x] **PS4 y Xbox 360: amigos con el ayudante común.** Hoy los piden con código propio en vez de `U.friendsFeed`.

---

## 3. Funciones nuevas recomendadas

- [x] **Logros del juego abierto en "Jugando a…"** (mediano). Boceto: `mockups/logros-jugando/` (opción A: pestañas
      Logros / Grupo en el panel derecho; opción B: una tira en el centro). Mostrar:
  - el avance ("23 de 50")
  - los logros sacados en esta sesión
  - 3 o 4 de los que faltan, empezando por los más comunes

  Se hace con un panel común, como el de la música.
  - Hecho con la opción A en `U.nowPlaying` (las 9 consolas); el engranaje de Ajustes rápidos pasó a un botón propio abajo a
    la derecha (pedido de Cristóbal). Pruebas `jugando-logro` y `jugando-grupo`.
- ~~**"Jugando a…" aunque el juego se abra fuera de NostalHub**~~ Descartada (decisión de Cristóbal: los juegos que no
  son de Steam son difíciles de seguir desde afuera).
- [x] **Ocultar, quitar y renombrar juegos desde la app** (chico a mediano).
  - Hoy hay que editar `config.json` a mano.
  - Agregarlo al editor de clic derecho / tecla I.
  - Agregar una lista "Juegos ocultos" en Ajustes → Juegos para volver a mostrarlos.
  - Hecho: clic derecho → Renombrar / Ocultar / Quitar de la lista (solo los agregados a mano), sección Nombre en el editor,
    `customName` en config.json (el `name` original sigue para la carpeta y RetroAchievements), `U.hiddenGamesSheet`.
- [x] **Respaldo de datos** (chico a mediano).
  - [x] Copia diaria de `estadisticas.db` y `config.json` en `cache\respaldos`, guardando las últimas 7.
  - [x] "Exportar respaldo" en Ajustes → Archivos, **sin las claves** (`respaldo.exportar`: también personalizar y consolas).
- [x] **Aviso de versión nueva** (chico). Revisar una vez al día la última versión en GitHub Releases y avisar con un
      botón que abra la página. Además, una pantalla de "Novedades" al abrir una versión nueva.
  - Hecho en `src/version.js`. Ojo: en GitHub solo está publicado el Release v1.0.0; el aviso sale cuando se publique uno
    nuevo (con su instalador) y las Novedades son las notas de ese Release.
- [x] **GameCube con Dolphin** (chico): consola 16 en RetroAchievements y arte de `Nintendo_-_GameCube`. **Más sistemas
      con RetroArch** (SNES, NES, N64, GB/GBC): entradas como la de GBA, con su núcleo.
  - Hecho, sin probar con juegos de verdad (Cristóbal no tiene juegos de esas consolas a mano). En Ajustes → Emuladores →
    "Buscar juegos de otras consolas" (`U.emulatorsSheet`), para no alargar la sección.
- [x] **Capturas de pantalla de Steam por juego** (mediano), como el Álbum de la Switch o las capturas de PS4 / Xbox One.
  - Hecho: `U.screenshotsSheet` (userdata\<cuenta>\760\remote\<appId>\screenshots). Desde las opciones del juego (PS3,
    Switch, Xbox One, 3DS), la ficha de la PS4, el clic derecho, el editor y la tecla F.
- ~~**Agregar juegos de Epic solos**~~ Descartada (decisión de Cristóbal: no le gusta Epic; Fortnite y GTA siguen con su
  acceso directo).

---

## 4. Riesgos

- [x] **Claves sin cifrar.**
  - Steam, Discord, Spotify y RetroAchievements quedan en texto plano en AppData.
  - Cifrarlas con `safeStorage` de Electron (usa la cuenta de Windows).
  - Seguir aceptando una clave pegada a mano en el `.txt` y cifrarla al leerla, para que el manual siga valiendo.
  - Hecho en `src/claves.js` (`<archivo>.cifrado`; también `cache\discord-token.json`). Decisión de Cristóbal: el texto
    se borra (o queda la plantilla vacía para pegar otra) y las claves solo sirven con su usuario de Windows.
- [x] **Las horas no tienen respaldo** y `node:sqlite` todavía no es definitivo en Node. Con el respaldo de la sección 3,
      y probando la app empaquetada cada vez que se suba Electron.
- [x] **Sin aviso de actualizaciones y sin firma digital.** (Aviso hecho; la firma queda fuera: cuesta plata.) Lo primero lo resuelve el aviso de versión nueva. Firmar el
      instalador es opcional y cuesta plata.
- [x] **Permisos del navegador sin limitar.** No hay `setPermissionRequestHandler`, así que Electron acepta solo pedidos
      de micrófono, cámara o notificaciones. Negarlos por defecto (una línea).
  - Hecho: solo portapapeles y pantalla completa, y solo para las páginas de NostalHub (`file://`).
- [x] **El editor de imágenes acepta cualquier ruta de archivo** (`game:custom-from` en `src/editor-juegos.js`). Hoy el
      riesgo es bajo. Limitarlo a archivos arrastrados o elegidos en la ventana de Windows.
  - Hecho: `preload.js` avisa la ruta de un archivo arrastrado (`game:custom-allow`) y solo esas (y las que ofrece el
    recorte) se aceptan, por 30 minutos.
- [x] **Capturas de referencia de las pruebas.** No están en git y una mal guardada no se nota (pasó con la Xbox One).
      Antes de la 2.0, revisarlas a ojo una vez en las 9 consolas.
  - Hecho (4-dic-2026): las 277 revisadas en hojas por consola, ninguna mal guardada.
- [x] **Revisión final de la 2.0** por un agente revisor: visto bueno con 7 arreglos (Novedades al actualizar desde la
      1.4.0, mensajes si no se puede guardar una clave, no quitar el juego abierto, vigilantes de Minecraft al ocultar o
      quitar, y en el manual cómo quitar una clave y no borrar `Local State`). Todos hechos.

---

## 5. Al terminar

- [ ] `npm test` entero, y probar con la app real lo que toca `main.js` / `src/`.
- [ ] Subir `version` a `2.0.0` en `package.json`, `MANUAL.md` con las novedades, `git tag v2.0.0`.
