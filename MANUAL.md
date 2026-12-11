# Manual de NostalHub

NostalHub muestra tus juegos con los menús de 9 consolas: **Wii, PlayStation 2, Xbox 360, PlayStation 3,
PlayStation 4, PS Vita, Nintendo Switch, Nintendo 3DS y Xbox One**. Este manual explica cómo se usa cada una y dónde va cada
archivo que pones a mano.

Todo lo que agregas tú (imágenes, sonidos, modelos, claves) vive en **una sola carpeta de datos**, separada del código:

```
%APPDATA%\NostalHub
```

Para abrirla: pega esa ruta en la barra del Explorador de Windows, o usa **Ajustes → Archivos** en cualquier consola
(también el clic derecho en el ícono de NostalHub junto al reloj de Windows).

> Después de copiar o cambiar un archivo, **no hace falta reiniciar**: la app lo detecta sola en uno o dos segundos.
> La excepción es si cambias el **código** del proyecto: ahí sí hay que cerrar (menú → Salir) y volver a hacer `npm start`.

---

## Novedades de la versión 2.0.0

- **Menú principal con 4 estilos nuevos**: Vitrina, Guía de canales, Museo y Dial (el Clásico sigue). Ajustes → Pantalla.
- **Resumen de horas renovado**: 4 pestañas (Resumen, Juegos, Logros e Historial), logros por día y semana, racha y horas
  por consola (sección 8).
- **Radio de YouTube**, **playlists** y **letra** de la canción (sección 5).
- **"Jugando a…"**: los logros del juego abierto (con qué hay que hacer) y **Ajustes rápidos** abajo a la derecha (sección 8).
- **Renombrar, ocultar y quitar juegos** con clic derecho (sección 7), **Buscar un juego / Juego al azar** en todas las
  consolas y las **capturas de Steam** de cada juego (sección 8).
- **Más emuladores**: GameCube, SNES, NES, Nintendo 64, Game Boy y Game Boy Color (sección 7).
- **Exportar respaldo** y **aviso de versión nueva** (sección 8).
- **Claves cifradas**: tus claves se guardan cifradas con tu cuenta de Windows (sección 3).

## Novedades de la versión 1.4.0

- **Menú principal nuevo, con estilos**: el selector de consolas ahora puede verse como **Estantería** (tarjetas en
  fila, con lo último que jugaste, tus horas de la semana y la canción que suena), como **Panel** (oscuro, con la lista de
  consolas, los juegos que jugaste hace poco, la música, los amigos en línea y la semana), como **Línea de tiempo** (las consolas
  por año, como en un museo), como **Rueda y vista previa** (con una foto real del menú de cada consola) o como el **Clásico**.
  Se cambia en **Ajustes → Pantalla → Estilo del menú principal** (se elige con ← → y se confirma con Enter; sección 1).
  El menú principal tiene **sus propios sonidos**: los de cada consola suenan recién al entrar a ella.
- **Ajustes desde el menú principal**: botón **Ajustes** o tecla **A** (**Options** en el control), sin entrar a una
  consola (sección 8).
- **Horas en los juegos que no son de Steam** (Fortnite, Riot, Minecraft, emuladores…): ahora muestran las horas que contó
  NostalHub; los de Steam siguen con las de Steam (sección 8).
- **Cambiar la imagen de un juego desde el menú principal**: clic derecho sobre su miniatura → Cambiar imágenes →
  **Miniatura** (`miniatura.png`, cuadrada). Si no le pones una, se arma con el fondo y el logo del juego.
- **Consola nueva: Xbox One**, con el menú de 2013 (Pins / Inicio / Tienda, mosaicos de color y "Mi color"). Ver la
  sección 9.
- **PS4**: la fila de funciones (flecha arriba) y el marco del juego elegido ahora se ven como en la consola real.
- **Arreglos**: en la Switch y en la Wii el texto ya no queda un poco borroso después de abrir "Jugando a…", un panel o una
  ventanita; en la Línea de tiempo y el Panel ya no aparecen dos modelos 3D a la vez si cambias rápido de consola.

## Novedades de la versión 1.3.0

- **Juegos de Riot** (VALORANT, League of Legends y Teamfight Tactics): se agregan solos y entran directo, sin apretar
  Jugar (sección 7).
- **Wii: buscar un juego y ver la música** con los botones nuevos de la lupa y la nota (sección 9).
- **Arreglos**: la descripción de la Guía de la Xbox 360 ya no queda tapada, y la música de un juego en la PS3 se apaga
  siempre al salir de la consola.
- **Código ordenado por dentro**: las 8 consolas quedaron separadas por pantallas y con más pruebas automáticas. No
  cambia nada de cómo se ve ni de cómo se usa; sirve para que agregar o arreglar cosas sea más fácil y seguro.

## Novedades de la versión 1.2.0

- **Música propia en el canal de la Wii**: cada juego puede tener su canción, que suena en su canal (sección 9).
- **Logros separados por sets**: el juego base, los DLC de Steam y los subsets de RetroAchievements, cada uno con su título y
  su contador. El 100 % (y el platino) cuenta todos (sección 8).
- **Logros de RetroArch al instante**: el aviso sale apenas ganas el logro, sin esperar (sección 7).
- **Accesos de Epic (`.url`)**: juegos como Fortnite vuelven solos al menú al cerrarlos y cuentan sus horas (sección 7).
- **Arreglos**: los íconos de RetroAchievements (pixel art) se ven nítidos; la PS4 y la PS3 ya no se traban al pasar por juegos
  con fondo animado; el marco del logro marcado ya no se corta en la Wii y la Xbox 360; "Volver al menú" ya no deja de contar
  las horas del juego abierto.
- **Por dentro**: NostalHub quedó más ordenado y con pruebas automáticas, y lo que falla sin verse queda anotado en
  `cache\nostalhub.log` (sirve para encontrar problemas).

## Novedades de la versión 1.1.0

- **Juegos de emulador**: PS2 con PCSX2 y GBA con RetroArch, en todas las consolas (sección 7).
- **RetroAchievements**: los logros de tus juegos de emulador, con su aviso encima del juego y sumados a tu total (sección 7).
- **Resumen de horas**: cuánto has jugado y a qué, tus logros por día y tu historial, por semana, mes y año (sección 8).
- **Mostrar en Discord lo que juegas**: opcional, viene apagado (sección 8).
- **Recortar imágenes** antes de ponérselas a un juego (sección 2).
- **Arreglos**: en la Wii ya no se traba el botón **Menú** con fondos animados, el panel de música ya no se sale de su cuadro
  y las fotos del Grupo ya no se ven estiradas.

---

## Mapa rápido

```
%APPDATA%\NostalHub
├── steam-api-key.txt          ← para pegar tu clave de Steam a mano (se guarda cifrada en .cifrado)
├── discord.txt                ← para pegar tu aplicación de Discord a mano (ídem)
├── *.cifrado                  ← tus claves, cifradas con tu cuenta de Windows        ¡no las compartas!
├── config.json                ← lista de juegos y opciones
├── estadisticas.db            ← tus horas de juego (el Resumen)
├── cache\                     ← cosas que la app descarga sola (y los registros spotify.log y discord.log)
│   └── respaldos\             ← copia diaria de estadisticas.db y config.json (las últimas 7)
├── consolas\                  ← una carpeta por consola del selector
│   ├── wii\  ps2\  x360\  ps3\  ps4\  vita\  switch\  3ds\  xone\
│   │   ├── icono.png  /  modelo.glb   ← imagen o modelo 3D de la consola en el selector
│   │   ├── logo.png                   ← el nombre de la consola en letras
│   │   ├── fondo.jpg                  ← fondo del selector
│   │   ├── musica.mp3                 ← música de fondo del menú
│   │   ├── mover.wav, elegir.wav, volver.wav, pagina.wav, inicio.wav
│   │   ├── gameboot.wav, opciones.wav, error.wav, borde.wav, logro.wav
│   │   ├── intro.mp4                  ← video al entrar a la consola
│   │   └── fondos\                    ← (PS3, PS4 y 3DS) tus imágenes para elegir de fondo
└── personalizar\              ← una carpeta por juego
    └── Nombre del juego\
        ├── canal.png          (Wii; también PS4 y PS Vita)
        ├── fondo.jpg          (Wii, Xbox 360, PS3, PS4, PS Vita, Switch y 3DS)
        ├── logo.png           (Wii, PS2, Xbox 360, PS4, PS Vita, Switch y 3DS)
        ├── video.mp4          (Wii)
        ├── modelo.glb         (PS2)
        ├── caratula.jpg       (Xbox 360; también la PS Vita)
        ├── burbuja.png        (PS Vita)
        ├── cuadrado.png       (Switch y 3DS)
        ├── miniatura.png      (menú principal)
        ├── icono.png          (PS3)
        ├── musica.mp3         (Wii y PS3)
        └── descripcion.txt    (todas)
```

Todos los archivos son **opcionales**. Si no pones nada, se usa lo que se descarga solo (de Steam o, en los juegos de
emulador, por el nombre del archivo) y los sonidos que la app trae hechos con código.

---

## 1. Selector de consolas — `consolas\<consola>\`

Al abrir NostalHub aparece el selector (el menú principal). Su aspecto se elige en **Ajustes → Pantalla → Estilo del
menú principal**: con ← → eliges el estilo y con **Enter** lo confirmas (se cierran los Ajustes y cambia el menú; Esc lo
deja como estaba). El menú toma el color de la consola marcada, pero sus sonidos son propios: los de cada consola
(`mover.wav`, `elegir.wav`…) suenan recién dentro de ella.

- **Vitrina** (el que viene puesto; antes "Estantería"): las consolas de pie en una repisa de vidrio. ← → (o la rueda)
  corren la repisa y la consola marcada sale al frente bajo un foco, con su placa (cuándo entraste por última vez) y el
  botón **Entrar**; Enter o clic para entrar. ↑ sube a los botones de arriba (**Resumen**, **Ordenar** y **Ajustes**). En
  la repisa de abajo, como objetos: la caja de lo último que jugaste (su carátula), tres trofeos con tus **logros más
  recientes** (oro, plata o bronce según qué tan raros son; salen de los últimos juegos con logros que jugaste), el vinilo
  de la música (gira mientras suena; con el mouse: anterior, pausa y siguiente), las fotos de los amigos de Steam en
  línea, la radio del **Grupo** de Discord (late la ficha de quien habla) y tus horas de la semana día por día.
- **Guía de canales** (oscuro; antes "Panel"): como la guía de una tele, las consolas son los canales a la izquierda (↑ ↓
  o ← →; ↓ desde el último baja a **Resumen**, **Ordenar** y **Ajustes**). Al centro, la pantalla "en el aire" con el color,
  el nombre y el modelo de la consola marcada (al cambiar de canal parpadea como una tele), los juegos que jugaste hace poco
  y tus **logros recientes** (con cuántos sacaste esta semana y el total). A la derecha, en vivo: la hora, la canción que
  suena (con sus botones, para el mouse), los amigos de Steam en línea, el **Grupo** de Discord y tus horas de la semana.
  Aquí los Ajustes se abren al centro, con las secciones como pestañas (← →).
- **Museo** (antes "Línea de tiempo"): una sala de museo. Las consolas van por año en la línea de abajo (siempre por fecha
  de salida: aquí no se ordenan ni se mueven, y la línea no da la vuelta); ← → recorren los años y un punto de luz viaja
  hasta la sala elegida. El nombre de la consola es el título de la sala (con qué tiene su menú, sus años, su generación y
  cuándo entraste por última vez), la consola está sobre su pedestal y, a la derecha, fichas de sala con lo último que
  jugaste, la semana, la música, tus **logros recientes**, los amigos en línea y el **Grupo**. ↑ sube a **Resumen** y
  **Ajustes**.
- **Dial** (antes "Rueda y vista previa"): como el dial de una radio antigua. Los nombres de las consolas van en un arco con
  sus marcas y una aguja fija en la marcada; ↑ ↓ giran el dial (el nombre que pasa por la aguja crece). A la derecha, **cómo
  se ve su menú** en una tele: una foto que NostalHub saca sola unos segundos después de que entras a una consola (se guarda
  en `cacheistas\`); hasta que entres una vez, se ve su imagen con su fondo. Debajo: lo último que jugaste, la semana, tu
  último logro, la música (con sus botones), los amigos en línea y el **Grupo**. A la izquierda, la barra de íconos
  (Consolas, Resumen, Ordenar y Ajustes; ← para ir a ella).
- **Clásico**: la consola a la izquierda (empresa, nombre y año) y su imagen a la derecha. ↑ ↓ (o ← →), la rueda o las
  flechas de arriba y abajo para cambiar.

En todos:

- **A**: Ajustes, sin entrar a una consola (sección 8).
- **R**: resumen de horas.
- **O**: ordenar las consolas (personalizado, fecha de salida, nombre o empresa). Con *Mover…* cambias una de lugar
  con las flechas.
- **Esc**: pregunta si quieres cerrar NostalHub (Esc otra vez = cerrar).

Las carpetas se llaman `wii`, `ps2`, `x360`, `ps3`, `ps4`, `vita`, `switch`, `3ds` y `xone`.
Para abrirlas: Ajustes → Archivos → **Carpeta de consolas** (en la Xbox también el mosaico *Íconos de consolas*).

| Archivo | Qué hace | Recomendación |
|---|---|---|
| `icono.png` | La imagen de la consola a la derecha del selector (en vez del control genérico) | PNG con **fondo transparente**, cuadrado, unos 600×600 |
| `logo.png` | El logo con las letras de la consola, en vez del nombre escrito | PNG transparente, ancho (por ejemplo 1200×300) |
| `fondo.jpg` | Fondo propio del selector cuando esa consola está marcada | 1920×1080 |
| `modelo.glb` | **Modelo 3D** de la consola: gira en el selector en vez de `icono.png`. Puedes arrastrarlo con el mouse para girarlo a mano | Un `.glb` (o `.gltf`) descargado, por ejemplo de [Sketchfab](https://sketchfab.com) (filtra por "Downloadable" y descarga en formato glTF/GLB). Da igual el tamaño: la app lo centra y lo ajusta |

> `icono.png` y `logo.png` no tienen que venir del mismo tamaño: la app les **recorta los bordes vacíos** (transparentes, o
> del mismo color del fondo en un `.jpg`) y los agranda o achica para que todos ocupen más o menos la misma superficie.
> Esto funciona con `.png` y `.jpg`; un `.gif`, `.webp` o `.svg` se usa tal cual.

> **¿El modelo viene acostado?** Haz **clic derecho sobre el modelo** en el selector y elige *Pararlo*, *Ponerlo de
> costado*, *Darlo vuelta* o *Como venía el modelo*. Se guarda y sigue girando sobre su propio eje. (La PS Vita viene
> parada por defecto, porque casi todos sus modelos vienen acostados.)
> Si el modelo no carga (archivo dañado o formato raro), se vuelve a mostrar `icono.png`.
> Los modelos de Sketchfab traen sus texturas dentro del `.glb`, y los que usan el material antiguo
> "specular-glossiness" también se ven bien. Si descargas un `.gltf` que viene en una carpeta con texturas, deja
> **toda la carpeta junta** dentro de `consolas\<consola>\`; lo más simple es elegir el formato **GLB** al descargar.

### Música, sonidos y video de inicio

| Archivo | Qué hace |
|---|---|
| `musica.mp3` | Música de fondo **mientras estás en el menú de esa consola**. Se repite, entra y sale con un fundido, y se pausa sola mientras juegas. También sirven `.ogg`, `.m4a`, `.wav`, `.flac` |
| `mover.wav` | Sonido al **pasar el mouse** por algo o **moverte con las flechas** |
| `elegir.wav` | Sonido al **elegir** (clic o Enter) |
| `volver.wav` | Sonido al **volver** (Esc) |
| `pagina.wav` | **Wii y PS Vita**: sonido al **pasar de página** (Wii: menú de canales y Configuración; Vita: páginas de burbujas y al cambiar de tarjeta) |
| `inicio.wav` | Sonido al **terminar de entrar** a la consola: justo después del video de inicio (o al entrar, si no hay video) |
| `gameboot.wav` | Sonido al **abrir un juego** (PS3, Switch y 3DS) |
| `opciones.wav` | **PS3**: al abrir el **menú de opciones** (tecla O) |
| `error.wav` | **PS3, Switch y 3DS**: cuando algo **no se pudo hacer** (por ejemplo, un juego que no abrió) |
| `borde.wav` | **Switch y 3DS**: al chocar con el final de una fila |
| `logro.wav` | El sonido del **aviso de logro** que aparece encima del juego (sección 8). Si es muy bajito, NostalHub lo sube solo (usa una copia en `cache\sonidos\`; tu archivo no se toca) |
| `boton-grupo.wav`, `boton-musica.wav`, `boton-tienda.wav`, `boton-logros.wav`, `boton-software.wav`, `boton-amigos.wav`, `boton-ajustes.wav`, `boton-energia.wav` | **Switch**: el sonido de cada botón redondo al abrirlo (si falta uno, suena `elegir.wav`) |
| `intro.mp4` | Video que se reproduce **cada vez que entras** a esa consola, por ejemplo el arranque de la Xbox 360 en `consolas\x360\intro.mp4`. Se salta con Enter, Esc, espacio o un clic. También sirven `.webm` y `.mov` |

Cada consola trae **sus propios sonidos hechos con código** (inspirados en los de la consola). Si pones un archivo con
uno de estos nombres, se usa el tuyo en vez de ese.

En **Ajustes → Sonido** puedes activar o desactivar la **Música de fondo**, los **Sonidos del menú** y los **Videos de
inicio de las consolas**, y elegir el **volumen** de la música y de los sonidos.

Consejos:
- Los efectos funcionan mejor cortos (menos de medio segundo) y en `.wav`. Para el sonido de mover, recórtalo para que
  empiece justo con el sonido, sin silencio al principio.
- Se aplican solos al copiar el archivo. Si cambias la música mientras estás en esa consola, se reinicia sola.
- Los sonidos originales de las consolas déjalos **solo aquí**, en AppData (no en la carpeta del proyecto).

---

## 2. Imágenes de cada juego — `personalizar\<Nombre del juego>\`

**Lo más fácil, desde la app:** haz **clic derecho sobre un juego** (en cualquier consola) → **Cambiar imágenes**, o
márcalo y presiona la tecla **I**. Se abre una ventana con el estilo de esa consola que muestra **solo las imágenes que
se ven en esa consola**. En cada una puedes **Elegir archivo**, **arrastrar** una imagen encima (también desde el
navegador), **Pegar** una imagen copiada ("Copiar imagen" en el navegador) o **volver a la automática**. Antes de guardar
una imagen puedes **recortarla** (más abajo, *Recortar una imagen*). Abajo está la
**descripción** para escribir la tuya (si la dejas igual o la borras, se usa la de Steam) y el botón **Ver todas las
consolas**. Los cambios se ven al tiro.

Por dentro, la app guarda esos archivos en una carpeta por juego (Ajustes → Archivos → **Carpeta de
personalización**). La carpeta de un juego aparece cuando le cambias algo desde la app (o con **Abrir carpeta** en
esa ventana); también puedes crearla tú con el nombre del juego. Las carpetas vacías se borran solas al abrir
NostalHub. También puedes poner los archivos a mano:

| Archivo | Dónde se ve | Qué hace |
|---|---|---|
| `canal.png` / `canal.jpg` / `canal.mp4` | Wii (también PS4 y PS Vita) | Reemplaza el **cuadrito completo** del menú, tal cual (16:9) |
| `fondo.jpg` / `fondo.png` | Wii, Xbox 360, PS3, PS4, PS Vita, Switch, 3DS | Imagen grande **sin letras** de fondo (ej. 1920×620 o 1920×1080) |
| `logo.png` | Wii, PS2, Xbox 360, PS4, PS Vita, Switch, 3DS | El título del juego. **Fondo transparente** |
| `video.mp4` / `video.webm` / `video.gif` | Wii | La animación al entrar al canal (10–20 s, sin audio) |
| `modelo.glb` / `modelo.gltf` | PS2 | Ícono 3D animado (sección 4) |
| `caratula.jpg` / `caratula.png` | Xbox 360 (y PS Vita) | Carátula vertical de la caja (2:3, ej. 600×900). En la Vita se usa para la burbuja si no hay `burbuja.png` |
| `burbuja.png` / `burbuja.jpg` | PS Vita | La imagen de la **burbuja redonda** (cuadrada, ej. 512×512; se recorta en círculo) |
| `cuadrado.png` / `cuadrado.jpg` | Switch y 3DS | El **cuadro del juego** en la Switch y su **icono** en la 3DS (cuadrado, ej. 1024×1024). Si no está, se arma con el fondo y el logo |
| `miniatura.png` / `miniatura.jpg` | Menú principal (Vitrina, Guía de canales…) | El **cuadro del juego** en el menú principal, sin entrar a una consola (cuadrado, ej. 600×600). Si no está, se arma con el fondo y el logo |
| `icono.png` / `icono.jpg` | PS3 | El **icono del juego** en el menú de la PS3 (rectangular, **320×176**). Si no está, se usa la cabecera de Steam |
| `musica.mp3` | Wii y PS3 | La música del juego, en vez de la de la consola: en la Wii suena en la **pantalla de su canal**, y en la PS3 **al quedarte sobre el juego**. También `.ogg`, `.m4a`, `.wav`. Ideal 30 a 60 segundos; se repite |
| `descripcion.txt` | Todas | La descripción del juego (reemplaza la de Steam) |

Las imágenes también pueden ser `.webp` o `.gif`, incluso animados.

Para volver al arte automático, **borra tu archivo** (o usa *Volver a la automática* en la ventana).

**Dónde conseguir arte:** [SteamGridDB](https://www.steamgriddb.com). Busca el juego y usa estas pestañas:
- **Logos**: para `logo.png`.
- **Heroes**: para `fondo.jpg`.
- **Grids** verticales (600×900): para `caratula.jpg`. Los **cuadrados** sirven para `cuadrado.png`.
- **Icons**: para `burbuja.png`.
- **Grids** horizontales (460×215 o 920×430): sirven para `icono.png` de la PS3 (se recorta un poquito).

### Recortar una imagen

Al elegir, pegar o arrastrar una imagen fija, se abre una pantalla para **recortarla** antes de guardarla. El marco tiene la
forma de ese espacio:

| Espacio | Formas |
|---|---|
| Canal | 16:9 o libre |
| Fondo | Ancho, 16:9 o libre |
| Logo | Libre |
| Carátula | Caja 2:3 o libre |
| Imagen cuadrada | Cuadrado |
| Burbuja | Círculo |
| Icono PS3 | Su medida o libre |

| Qué | Mouse | Teclado | Control |
|---|---|---|---|
| Mover el marco | Arrastrarlo | Flechas | Cruceta |
| Cambiar el tamaño | Esquinas o rueda | Q / E | L1 / R1 |
| Cambiar la forma | Botones de abajo | O | △ |
| Recortar y guardar | *Recortar y guardar* | Enter | ✕ |
| Guardar sin recortar | *Usar completa* | I | □ |
| Cancelar | | Esc | ○ |

Tu archivo original no se toca. Las animaciones (`.gif` y `.webp` animados) y los videos se guardan completos, sin recortar,
porque si no quedaría solo un cuadro.

---

## 3. Conectar Steam — `steam-api-key.txt`

Con la clave de Steam se ven los **logros** de cada juego, el **total de logros**, tus **amigos** y tu nombre y foto.
Las **horas jugadas** y **"jugado hace…"** se ven siempre, aunque no tengas clave (sin clave, el nombre y la foto se
sacan de tu Steam instalado).

**Desde la app:** Ajustes → **Cuentas** → **Conectar Steam** (en la Xbox también el mosaico *Clave de Steam*). Se abre
una ventana con los pasos:

1. **Abrir página de Steam** (te lleva a <https://steamcommunity.com/dev/apikey>; inicia sesión si te lo pide).
2. En "Domain Name" escribe `localhost` (hay un botón para copiarlo), acepta y presiona *Register*.
3. Copia la clave (32 letras y números), presiona **Pegar** y **Guardar y probar**. La app la prueba con Steam y te
   dice si quedó bien y con qué nombre. Si tu perfil es privado, también te avisa.

**A mano:** pega la clave en `steam-api-key.txt` (en la carpeta de datos de NostalHub) y guarda.

**Tus claves van cifradas** (Steam, Discord, Spotify y RetroAchievements): NostalHub las guarda en archivos
`.cifrado` que solo se pueden leer con **tu usuario de Windows en este PC**. Si pegas una clave a mano en
`steam-api-key.txt` o `discord.txt`, la cifra apenas la lee y el archivo vuelve a quedar con sus instrucciones. En otro PC
(o con otro usuario) hay que conectarlas de nuevo; el respaldo no las lleva.

- **Quitar una clave:** Spotify y RetroAchievements tienen *Desconectar* en la ventana de Conectar. Para Steam o Discord,
  borra `steam-api-key.txt.cifrado` o `discord.txt.cifrado` (borrar el `.txt` no basta).
- **No borres `Local State`** de la carpeta de datos: ahí está lo que Windows usa para leer los `.cifrado`. Si se borra,
  hay que volver a conectar las cuentas (tus juegos y horas no se pierden).

> **No compartas la clave con nadie**, ni la pegues en un chat.
> Si los logros dicen que tu perfil es privado: en Steam → tu perfil → *Editar perfil* → *Privacidad*,
> pon **"Detalles de juegos"** en **Público**. Para los amigos, también la **Lista de amigos** en público.

**Logros y horas al día:** al cerrar un juego de Steam, sus logros y horas se actualizan solos a los pocos segundos
(también al ganar un logro y al abrir la lista de logros del juego). Las horas se toman de tu Steam y de los
servidores de Steam (la que esté más al día).

---

## 4. Modelos 3D para la PS2 — `modelo.glb` (Blockbench)

1. En Blockbench crea un **Generic Model**. Da igual el tamaño, porque la app lo centra y lo ajusta.
2. Si quieres animación, hazla en la pestaña **Animate** y ponle de nombre `idle`. Se repite en bucle.
3. **File → Export → Export glTF Model**: formato **binario (.glb)**, con *exportar animaciones* e
   *incrustar texturas* marcados.
4. Guárdalo como `modelo.glb` en `personalizar\<Nombre del juego>\` (o elígelo con clic derecho → Cambiar imágenes).

La app además lo hace girar lento como los íconos originales. Las texturas tipo pixel se ven nítidas.

Prioridad del ícono en la PS2: tu `modelo.glb` → modelo hecho en código (`renderer\models\`, ej. el bloque
neón de Geometry Dash) → `logo.png` / logo de Steam → iniciales. El logo y las iniciales se convierten solos en una
**pieza 3D sólida** (con su borde oscuro), así que se ven bien desde cualquier ángulo al girar.

---

## 5. Música (Spotify, YouTube, Apple Music, YouTube Music)

La sección de música de cada consola y el panel de la izquierda al jugar muestran lo que suena, con su portada y
los botones anterior / pausa / siguiente.

- **Qué app**: Ajustes → Sonido → **App de música**: *Spotify* (la de siempre), *Apple Music*, *YouTube Music* (en
  el navegador), *YouTube* (la Radio de YouTube de NostalHub, más abajo) o *Automático* (la que esté sonando). Funciona con los controles multimedia de Windows (los mismos
  que aparecen al subir el volumen). Con YouTube Music en el navegador, si suena un video en otra pestaña, se puede
  mostrar ese.
- **Portada**: la da Windows (o Spotify, si está conectado). Si no llega, se busca por internet (iTunes y Deezer),
  pero solo si coincide **la misma canción** del mismo artista; si no, mejor no se muestra ninguna. El registro está
  en `cache\spotify.log`.

### Radio de YouTube (como un bot de Discord)

Los videos y playlists de YouTube suenan **dentro de NostalHub**, solo el audio y sin anuncios, en el mismo panel de música que
Spotify, en los menús principales y en la barra encima del juego (con sus atajos). Usa **yt-dlp**, un programa gratis que
se instala una vez: NostalHub no lo trae (como los emuladores). No usa tu cuenta de Google.

1. **Ajustes → Cuentas → YouTube** (o elige *YouTube* en App de música: si falta yt-dlp, se abre sola). Presiona
   **Instalar yt-dlp**: se abre la terminal de Windows con el comando `winget install -e --id yt-dlp.yt-dlp`. Si pregunta
   algo, escribe `Y` y Enter. Cuando termine, ciérrala y presiona **Ya lo instalé**.
2. Ajustes → Sonido → **App de música** → *YouTube*.
3. **Agregar a la cola** (botón del panel de música): en el cuadro **pega el enlace de un video** o **escribe el nombre de
   una canción** (salen los resultados y eliges uno). Lo que agregas suena antes que la playlist; si no suena nada,
   empieza al tiro. Si pegas el enlace de una playlist (o el de una canción que suena dentro de una playlist), se
   agregan todas sus canciones, empezando por esa. En la cola (botón Cola) lo que
   agregaste dice *Agregada*.
4. Para guardar una playlist y elegirla otro día: abre tu playlist en YouTube, copia el enlace (tiene que decir `list=`), pégalo en esa misma ventana y presiona
   **Agregar playlist**. Tiene que ser **pública** u **oculta** (no privada). Quedan guardadas debajo del cuadro de
   **Agregar a la cola** (Supr quita la marcada).

- Hay aleatorio, repetir (la playlist o la canción), volumen propio, la cola (Enter salta a esa canción) y la letra. No
  hay "Me gusta" ni dispositivos. Las teclas multimedia del teclado también la controlan.
- **Si un día deja de sonar** (YouTube cambia cosas seguido): Ajustes → Cuentas → YouTube → **Actualizar yt-dlp**.
- Para un amigo: los mismos pasos en su PC.

### Playlists

El botón **Playlists** del panel de música (en todas las consolas) muestra tus playlists y Enter pone una a sonar:
con **Spotify** conectado, las de tu cuenta; con **YouTube**, las que guardaste. Si conectaste Spotify antes de la 2.0,
la primera vez pide **volver a conectar** Spotify (Ajustes → Cuentas → Spotify → Volver a conectar), para dar permiso de
leer tus playlists.

### Conectar Spotify (debes tener Premium)

Ajustes → Cuentas → **Conectar Spotify**. Spotify pide crear una "app" propia (es gratis, unos 2 minutos):

1. **Abrir Spotify for Developers**, inicia sesión y presiona **Create app**.
2. Ponle de nombre `NostalHub`. En **Redirect URIs** pega `http://127.0.0.1:8957/callback` (hay un botón para
   copiarla) y presiona **Add**. Marca **Web API**, acepta los términos y presiona **Save**.
3. Copia el **Client ID** de tu app, pégalo y presiona **Conectar**. Se abre Spotify en el navegador: **Aceptar**.

Si sale un error de permiso, en tu app de Spotify entra a **User Management** y agrega tu correo de Spotify.
La conexión queda en `spotify.json` (no lo compartas). Con Spotify conectado se suman, en todas las consolas (aunque
la música esté en pausa):

- **Barra de la canción** con el tiempo, y la **canción siguiente**.
- **Cola de reproducción**: elige una canción para saltar hasta ella.
- **Orden**: En orden ↔ Aleatorio. El *Aleatorio inteligente* se ve, pero Spotify solo deja activarlo desde su app.
- **Repetir**: No → La lista → La canción.
- **Me gusta** (el corazón), **volumen** de Spotify y **dispositivo** (pasar la música al PC, al teléfono o a un
  parlante). Si suena en el teléfono, también se ve y se controla desde aquí.

**Letra de la canción**: el botón del **micrófono** (o la opción **Letra**) abre la letra en una ventana al medio de la
pantalla, con los colores de esa consola. Está en el panel de la música de "Jugando a…" y también sin jugar: en la música de
cada consola (Wii, Xbox 360, PS4, PS Vita, Switch, 3DS y Xbox One: un botón más junto a aleatorio, repetir…; PS3: la fila
**Letra** de la columna Música) y en la PS2, que no tiene sección de música, con el botón **Letra** de arriba (tecla **L**,
o **R1** en el control). Si la letra viene sincronizada, se marca la línea que se
está cantando y la ventana la va siguiendo sola (con ↑ ↓ o la rueda miras el resto; a los 4 s vuelve a la línea actual).
Si cambias de canción, se carga la nueva. Esc la cierra. La letra sale de **LRCLIB** (lrclib.net, gratis): NostalHub le
manda solo el nombre de la canción, el artista y la duración. Si no la tiene, dice "No hay letra para esta canción"; las
instrumentales lo dicen; sin internet, "No se pudo cargar la letra". Sin Spotify conectado la letra sale completa, sin
marcar la línea (para eso hace falta saber en qué segundo va la canción).

**Barra de música encima del juego**: arriba de la pantalla del juego (la misma de los avisos de logros) sale una barra con la canción, el artista, el minuto, la canción que viene y un ecualizador, con el
estilo de la última consola que elegiste. Aparece unos segundos cuando empieza el juego, cuando cambia la canción y cuando
aprietas un atajo; después se esconde sola. Por defecto sale **siempre**, también sin jugar (encima de lo que estés viendo
en esa pantalla); si la quieres solo mientras juegas, en sus opciones: *Cuándo sale → Solo al jugar*. Funciona en juegos en **ventana sin bordes** (en pantalla completa exclusiva
Windows no deja dibujar nada encima). Los clics pasan al juego: se maneja con atajos, que funcionan con el juego abierto:

| Atajo (por defecto) | Qué hace |
| --- | --- |
| Ctrl + Alt + B | Deja la barra fija (otra vez: la esconde) |
| Ctrl + Alt + L | Con letra / sin letra: abajo sale la línea que se está cantando y la que viene |
| Ctrl + Alt + P | Reproducir / pausar |
| Ctrl + Alt + → / ← | Canción siguiente / anterior |
| Ctrl + Alt + ↑ | Me gusta (con Spotify conectado) |

En **Ajustes → Sonido**: *Barra de música* (apagarla) y *Opciones de la barra de música*, una ventanita con: **Cuándo
sale** (Siempre o Solo al jugar), **Lugar** (arriba o abajo, a la izquierda, al centro o a la derecha) y **Tamaño** (chica, normal o grande), que se cambian
con ← → y la barra aparece un momento donde va a quedar; **Moverla a mano** (aparece en la pantalla del juego: arrástrala
con el mouse o muévela con las flechas; Enter la deja ahí y Esc deshace) y **Atajos** (eliges uno, Enter, y aprietas la
combinación nueva, con Ctrl o Alt; Supr vuelve al de por defecto). Los atajos se usan mientras la barra está encendida
(con *Solo al jugar*, solo mientras juegas). Si otro programa
ya usa uno (por ejemplo, Claude usa Ctrl + Alt + Espacio), en Atajos sale en rojo con "Lo usa otro programa" y NostalHub no
te deja elegir uno ocupado.

**Ajustes rápidos** (sin cerrar el juego): en "Jugando a…" de cualquier consola, el botón **Ajustes rápidos** de abajo a
la derecha, la tecla **A** u **Options** en el control abren una ventanita con la **app de música**, su **volumen**, la **barra de música**
(encendida, lugar, tamaño y moverla a mano) y sus **atajos**. ← → cambian, Enter elige y Esc (o A otra vez) la cierra.

Para usar solo los botones básicos sin desconectar Spotify: Ajustes → Sonido → **Spotify conectado directamente** →
*Desactivado* (la opción aparece cuando la App de música es Spotify). Si todavía no está conectado, activarla abre
la ventana para conectarlo.

| Consola | Dónde está la música |
| --- | --- |
| Wii | Botón de la **nota** (abajo a la derecha), y en el panel de la izquierda mientras juegas |
| PS2 | En el panel de la izquierda mientras juegas |
| Xbox 360 | Pestaña *home*: el disco, la barra y "Siguiente"; los botones extra a la derecha |
| PS3 | Categoría **Música**: la canción, la siguiente y **Opciones de música** (una pantalla como la de Ajustes; el volumen se cambia con ← →) |
| PS4 | Menú rápido (**P**) → Música |
| PS Vita | Burbuja **Música** (los botones extra abajo; su nombre aparece al marcarlos) |
| Switch | Botón **Música** (↓ para la fila de aleatorio, repetir, me gusta…) |
| 3DS | App **Nintendo 3DS Sonido** |
| Xbox One | Inicio → mosaico **Música** |

---

## 6. Grupo: tu canal de voz de Discord — `discord.txt`

Muestra el canal de voz donde estás, el servidor y quiénes están contigo (con un brillo en quien está hablando y un
ícono si tiene el micrófono silenciado). Necesita la **app de escritorio de Discord abierta**.

| Consola | Dónde está el Grupo |
| --- | --- |
| Wii y PS2 | En el panel de la derecha mientras juegas |
| Xbox 360 | Mosaico **Grupo** de la pestaña *social* |
| PS3 | Categoría **Amigos** → **Grupo** (la primera fila; Enter muestra quiénes están) |
| PS4 | **Grupo** en la fila de funciones (↑) y en el menú rápido (**P**) |
| PS Vita | Burbuja naranja **Grupo** (con un número rojo: cuántas personas hay en tu canal) |
| Switch | Botón redondo **Grupo** |
| 3DS | Atajo **Grupo** (los audífonos, arriba en la pantalla de abajo; el número es cuántos hay en tu canal) |
| Xbox One | Inicio → mosaico **Grupo** |

En todas, mientras juegas, también aparece al lado del juego.

**Conectar Discord** (una sola vez):

1. Entra a <https://discord.com/developers/applications> con tu cuenta de Discord y presiona **New Application**.
   Ponle de nombre `NostalHub` y créala.
2. En el menú de la izquierda entra a **OAuth2**:
   - copia el **Client ID** (es el mismo número que el **ID de la aplicación** de la página principal);
   - en **Client Secret** presiona **Reset Secret** y copia el texto que aparece. **Ojo:** la **Clave pública** de la
     página principal *no* es el secret (si la pegas, NostalHub te avisa);
   - en **Redirects** presiona **Add Redirect**, escribe `http://localhost` y guarda con **Save Changes**. Si falta
     este paso, Discord da el error *Missing "redirect_uri"*.
3. En NostalHub: Ajustes → **Cuentas** → **Conectar Discord** (o el botón *Conectar Discord* de la pantalla de
   Grupo). Pega el Client ID y el Client Secret (botones **Pegar**) y presiona **Guardar y conectar**.
4. Discord te muestra una ventana para autorizar: acéptala. Solo se pide una vez.

> **No compartas el Client Secret con nadie.**
> Discord solo deja usar esta función a la cuenta dueña de la aplicación (y a quienes agregue como testers). Si
> Discord muestra un error de permisos, revisa que la aplicación la hayas creado con la misma cuenta que tienes
> abierta en Discord. Si algo falla, el detalle queda en `cache\discord.log`.

---

## 7. Agregar juegos

**Juegos de Steam:** no hay que hacer nada. Los que ya tenías se agregan al abrir NostalHub, y los que descargues
**mientras NostalHub está abierta aparecen solos** cuando terminan de instalarse (sale un aviso "Nuevo juego").
Si alguno no aparece: Ajustes → Juegos → **Buscar juegos nuevos de Steam**.
Los que **desinstalas** desaparecen de los menús solos, y vuelven (con su arte, sus horas y tus imágenes) cuando los
instalas de nuevo y terminan de descargarse.

**Juegos que no son de Steam**, de dos formas:

1. **Agregándolos a Steam** (en Steam: *Juegos* → *Añadir un juego que no es de Steam a mi biblioteca*).
   NostalHub los toma de ahí solos, con las imágenes que les hayas puesto en Steam (portada, fondo y logo). Se abren
   directo con su `.exe`, así que al cerrarlos vuelves solo al menú.
2. **Desde NostalHub:** Ajustes → Juegos → **Agregar juego o programa**, y elige su `.exe` o su acceso directo. Los accesos
   directos de Epic (`.url`, como el de Fortnite) también sirven: NostalHub vigila los programas de la carpeta del juego,
   vuelve solo al menú unos 15 segundos después de cerrarlo y cuenta sus horas.

Para ponerle arte propio a cualquiera de ellos, usa clic derecho → Cambiar imágenes (sección 2).

### Renombrar, ocultar o quitar un juego

Clic derecho sobre el juego (o tecla **I** / **□** con el juego marcado, para abrir su editor):

- **Renombrar:** escribe el nombre que quieras y **Guardar nombre** (o Enter). Se ve igual en las 9 consolas, el menú
  principal, el Resumen y Discord. **Volver a "…"** deja el nombre original. Tus imágenes siguen en la misma carpeta de
  `personalizar` (la del nombre original).
- **Ocultar:** el juego desaparece de todos los menús, sin borrar nada. Para que vuelva: **Ajustes → Juegos → Juegos
  ocultos**, y elige cuál.
- **Quitar de la lista:** solo en los que agregaste tú (un `.exe`, un acceso directo, Riot o Minecraft). Pregunta antes.
  Sus imágenes y sus horas quedan guardadas, por si lo vuelves a agregar. Los de Steam y los de emulador no se pueden
  quitar, porque vuelven solos al revisar tu biblioteca: para esos está **Ocultar**.

**Juegos de Riot** (VALORANT, League of Legends y Teamfight Tactics): Ajustes → Juegos → **Agregar juegos de Riot**. Agrega
los que tengas instalados. Al elegir uno, NostalHub le pide al Riot Client que lo inicie directo, como si apretaras
**Jugar**. Si el Riot Client está cerrado, lo abre y lo inicia apenas esté listo; si te pide iniciar sesión, hazlo y aprieta
Jugar tú. Al cerrar el juego vuelves solo al menú. En **League of Legends** las horas cuentan solo **dentro de una partida**, no en el cliente
(lobby); NostalHub te deja en "Jugando" mientras el cliente esté abierto, así puedes jugar varias partidas seguidas. No
traen arte automático: pónselo con clic derecho → Cambiar imágenes.

**Minecraft (Java Edition)**, con sus progresos como logros:

1. Ten instalado el **launcher oficial** de Minecraft (el de la Microsoft Store / app de Xbox, o el instalador de
   minecraft.net) y juega con Minecraft **en inglés**.
2. En NostalHub: Ajustes → Juegos → **Agregar Minecraft (Java)**. Aparece "Minecraft" en tus juegos.
3. Ponle arte propio con clic derecho → Cambiar imágenes (NostalHub no trae imágenes de Minecraft).

Al abrirlo se abre el launcher; cuando apretas **Jugar** y después cierras el juego, vuelves solo al menú. Cada
progreso que consigas sale encima del juego con el estilo de tu consola: un progreso normal es **bronce**, una
meta es **plata** y un desafío es **oro**. Funciona en tus mundos y en servidores (si el servidor anuncia los
progresos en el chat); los de otros jugadores no salen. Con otros launchers (Prism, CurseForge…) no funciona; con
la app de **Modrinth** sí (abajo).
Cada aviso trae el ícono del progreso (el mismo objeto que en el juego), sacado de tu Minecraft instalado; los
progresos que agregan los mods salen con la copa.

**Modpacks de Modrinth**: Ajustes → Juegos → **Agregar modpacks de Minecraft (Modrinth)**. Cada modpack de la app de
Modrinth aparece como un juego aparte ("Minecraft: Xars Create Survival"), con sus propias horas, imágenes y progresos.
Al abrirlo se abre la app de Modrinth: ahí aprietas **Jugar** en ese modpack. Si instalas un modpack nuevo, vuelve a
usar la opción (los que ya estaban no se repiten).

**Si juegas en pantalla completa:**
- La pantalla completa normal de Minecraft (F11) no deja que nada se vea encima: ahí los avisos no salen.
- Con un mod de pantalla completa sin bordes, en tarjetas NVIDIA: Panel de control de NVIDIA → Administrar la
  configuración 3D → pestaña de programas → `javaw.exe` → **Método de presentación de Vulkan/OpenGL** →
  **Preferir capas en la cadena de intercambio DXGI** (*Prefer layered on DXGI Swapchain*).
- Lo más seguro: en Ajustes → Pantalla → **Pantalla de los logros**, elige tu otra pantalla (la de NostalHub).

**A mano en `config.json`** (si prefieres): Ajustes → Archivos → **Abrir config.json**. Dentro de
`"games": [ ... ]` agrega una entrada:

```json
{ "name": "Mi juego", "target": "C:\\Users\\Xarlord\\Desktop\\Mi juego.lnk" }
```

- `target` puede ser un acceso directo `.lnk`, un `.exe` o una URL de otro launcher.
- En las rutas, cada `\` va doble: `\\`. Si el archivo queda mal escrito, NostalHub te avisa, guarda una
  copia (`config.roto-….json`) y **no guarda nada encima** hasta que lo arregles; al guardarlo bien, se recarga solo.
- **Ocultar o renombrar un juego:** mejor desde la app (clic derecho, arriba). A mano: `"hidden": true` lo oculta y
  `"customName": "Otro nombre"` le cambia el nombre que se ve.
- **Cambiar el orden:** cada consola tiene su opción para ordenar (sección 8, *Ordenar los juegos*).

### Juegos de emulador (PS2, GBA, Wii, GameCube y más)

NostalHub no trae emuladores, juegos ni BIOS: abre lo que ya tienes. El emulador tiene que estar instalado y funcionando.

| Sistema | Emulador | Archivos | Dónde busca tus juegos |
|---|---|---|---|
| PS2 | **PCSX2** | `.iso`, `.chd`, `.cso`, `.zso`, `.gz`, `.cue`, `.mdf` | Las carpetas que configuraste en PCSX2 (Ajustes → Lista de juegos) |
| GBA | **RetroArch** con el núcleo **mGBA** | `.gba` | La carpeta inicial de RetroArch (Settings → Directory → File Browser) |
| Wii | **Dolphin** | `.rvz`, `.iso`, `.wbfs`, `.wia`, `.gcz`, `.ciso` (los de GameCube van aparte) | Las carpetas de su lista de juegos (Opciones → Configuración → Rutas) |
| GameCube | **Dolphin** | `.rvz`, `.iso`, `.gcz`, `.ciso`, `.wia`, `.gcm` | Las mismas carpetas de Dolphin (distingue Wii de GameCube solo) |
| SNES | **RetroArch** con **Snes9x** (o bsnes) | `.sfc`, `.smc` | La carpeta inicial de RetroArch |
| NES | **RetroArch** con **Mesen** (o FCEUmm, Nestopia) | `.nes` | La carpeta inicial de RetroArch |
| Nintendo 64 | **RetroArch** con **Mupen64Plus-Next** (o ParaLLEl N64) | `.z64`, `.n64`, `.v64` | La carpeta inicial de RetroArch |
| Game Boy / Color | **RetroArch** con **Gambatte** (o SameBoy, mGBA) | `.gb` / `.gbc` | La carpeta inicial de RetroArch |

1. En RetroArch, baja el núcleo de cada consola (mGBA para GBA, Snes9x, Mesen…): **Main Menu → Online Updater → Core
   Downloader**. Si falta, NostalHub te avisa cuál.
2. **Ajustes → Implementación de Emuladores → Buscar juegos de PS2 (PCSX2)**, **Buscar juegos de GBA (RetroArch)** o
   **Buscar juegos de Wii (Dolphin)**. Las demás (GameCube, SNES, NES, Nintendo 64, Game Boy y Color) están en
   **Buscar juegos de otras consolas**: elige una y aprieta Enter. Si no encuentra el emulador, te pregunta dónde está (Dolphin portable lo busca solo
   en Documentos, Escritorio y Descargas). Si no tiene ninguna carpeta configurada, te pregunta dónde están tus juegos.
3. Los juegos aparecen en todas las consolas. Al elegir uno se abre directo en el emulador, a pantalla completa, y al
   cerrarlo vuelves al menú. Sus horas se cuentan en el Resumen.
4. Si agregas otro juego a esas carpetas, aparece solo al abrir NostalHub, o al tiro apretando de nuevo ese botón. Los que
   borres se esconden.

La carátula y las imágenes se descargan por el **nombre del archivo**, así que funcionan mejor con nombres tipo
`Guitar Hero (USA).iso` (si el nombre trae varias regiones, como `(USA, Canada)`, también se busca solo con la primera). Si
alguna no aparece, ponla con clic derecho → Cambiar imágenes.

**En qué pantalla sale (PS2):** en la pantalla donde dejaste la ventana de PCSX2. Para cambiarla, abre PCSX2 por su cuenta,
déjalo en la otra pantalla y ciérralo.

**Control en RetroArch:**
- Si no reconoce tu control de PS5: **Settings → Drivers → Controller** → **sdl2**. Después ciérralo con **Main Menu → Quit
  RetroArch** y ábrelo de nuevo.
- Para salir de un juego con el control, configura una combinación en **Settings → Input → Hotkeys → Menu Toggle (Controller
  Combo)**, por ejemplo L3 + R3. Abre el menú de RetroArch, y ahí eliges **Quit RetroArch**.

**Logros (RetroAchievements):** con tu cuenta, tus juegos de emulador muestran sus logros en todas las consolas, con el
sello del 100 %, y se suman a tu total junto con los de Steam.

1. En el emulador, activa los logros e inicia sesión (PCSX2: **Ajustes → Logros**; RetroArch: **Settings → Achievements**;
   Dolphin: **Herramientas → Logros**). Apaga ahí sus notificaciones si no quieres ver el aviso doble (en Dolphin, los avisos
   salen como mensajes en pantalla: **Opciones → Configuración → Interfaz → Mostrar mensajes en pantalla**).
   - **Wii:** RetroAchievements solo reconoce el juego si es una copia completa en **`.rvz` o `.iso`**: con `.wbfs` (recortado)
     Dolphin dice que el juego no tiene logros. Dolphin no convierte un WBFS: hay que bajarlo en RVZ.
2. En NostalHub, **Ajustes → Cuentas → Conectar RetroAchievements**: pega tu usuario y tu **Web API Key**. La ventana trae
   un botón para abrir la página donde está. No la compartas con nadie.

Los juegos se reconocen por su nombre; si alguno no aparece, se reconoce solo cuando lo juegas un par de minutos. Solo
avisa los juegos que abres desde NostalHub. No todos los juegos tienen logros ahí.

**Cuánto tarda el aviso encima del juego:**
- **RetroArch:** al instante. NostalHub lo abre con su registro activado solo para esa partida, lo lee mientras juegas y lo
  borra al terminar (no guarda tu cuenta ni tu token).
- **Dolphin:** al instante, igual que RetroArch: lo abre con su registro de logros encendido solo para esa partida (tu
  configuración de Dolphin no cambia) y, si estaba vacío, lo deja vacío al terminar. No guarda tu token.
- **PCSX2:** hasta un minuto, porque NostalHub tiene que preguntarle a RetroAchievements cada cierto rato.

---

## 8. Ajustes y funciones de todas las consolas

### Dónde están los ajustes

Son las mismas opciones del menú del ícono junto al reloj, con el estilo de cada consola:

| Consola | Cómo se abre | Cómo se usa |
|---|---|---|
| Menú principal (sin consola) | Botón **Ajustes** o la tecla **A** (**Options** en el control) | Secciones a la izquierda y opciones a la derecha: ↑ ↓ elegir, → o Enter entra a la sección, ← → cambian una opción de elegir, Esc vuelve |
| Wii | Botón del **engranaje** (abajo a la izquierda) | "Configuración de NostalHub" con una página por sección. Al elegir una opción se abre su pantalla con **Atrás / Confirmar** |
| PS2 | Botón **Configuración** (abajo a la derecha) o la tecla **C** | "Configuración del sistema": ↑ ↓ elegir, ← → cambiar, Enter aceptar |
| Xbox 360 | Mosaico **Ajustes** (home o settings) o la tecla **G** | **La Guía**: pestañas con íconos (Q / E o ← →), Enter cambia la opción |
| PS3 | Categoría **Ajustes** | Cada opción es un elemento del XMB. Ahí también están los **Ajustes de tema** (fondo, color y ola) |
| PS4 | **Ajustes** en la fila de funciones (↑) o en el menú rápido (**P**) | Lista de categorías con íconos; las casillas se marcan con Enter y las de elegir abren una lista. La primera, **Temas**, es para el fondo |
| PS Vita | Burbuja **Ajustes** o el menú rápido (**P**) | Se abre como tarjeta: categorías → opciones; Esc vuelve a las categorías |
| Switch | Botón redondo **Ajustes** | Categorías a la izquierda y opciones a la derecha. Ahí está el **Tema** (claro u oscuro) |
| 3DS | App **Configuración de la consola** (o la casita con el pincel, para el tema) | Tema de las pantallas, fondo personalizado, color de la carcasa y las opciones de NostalHub |
| Xbox One | Inicio → *Más* → **Configuración** | **Mi color** (el de los mosaicos) y las opciones de NostalHub |

Las secciones son: **General** (cambiar de consola, resumen de horas, recargar, abrir este manual, salir), **Juegos** (buscar juegos
nuevos, agregar un juego, volver a descargar el arte, título encima de cada canal de la Wii, tráileres de Steam),
**Pantalla**, **Sonido**, **Implementación de Emuladores** (buscar juegos de PS2 y GBA), **Cuentas** (Steam, Spotify,
RetroAchievements, Discord y mostrar en Discord lo que juegas) y **Archivos** (las carpetas, `config.json` y las
herramientas de desarrollo). "Salir de NostalHub" siempre pregunta antes de cerrar.

### Ordenar los juegos

Cada consola guarda su propio orden: **Jugado recientemente**, **Nombre**, **Horas jugadas** o **% de logros** (los
que no tienen logros van al final). En la Wii, la PS Vita y la 3DS también se puede ordenar **A mano**, como en las
consolas reales: eliges *Mover* y llevas el juego a otro lugar.

| Consola | Cómo se ordena |
| --- | --- |
| Wii | Botón de las **flechas** (abajo, al lado del engranaje) o tecla **O**. *Mover* toma el canal marcado: flechas o clic en otro lugar para llevarlo, **Enter** lo deja, **Esc** cancela |
| PS2 | Botón **Ordenar** (arriba a la derecha) o tecla **O**: cada vez cambia al orden siguiente |
| Xbox 360 | En **Mis juegos**, tecla **O** (o clic en *Ordenar* abajo): cambia al orden siguiente |
| PS3 | **O** (el triángulo) sobre un juego → **Ordenar** |
| PS4 | Inicio: **O** o *Ordenar* abajo a la derecha (elige qué 5 juegos se ven). Biblioteca: el botón de arriba a la derecha, **S** u **O** |
| PS Vita | **O** en el inicio, o **mantén apretada** una burbuja con el mouse. *Mover* lleva la burbuja con las flechas o un clic; **Enter** la deja |
| Switch | **Todo el software**: tecla **S** |
| 3DS | **O** o **X** sobre un juego → **Ordenar** o **Mover** (flechas para llevarlo, **A** lo deja, **B** cancela) |
| Xbox One | **O** en cualquier mosaico (sobre un juego: sus opciones → Ordenar). En **Pins** quedan en el orden que elijas |

### Buscar un juego o uno al azar

Todas las consolas tienen **Buscar un juego**: una ventanita con un cuadro para escribir parte del nombre (no importan
las tildes). Sin escribir nada salen **Juego al azar** (arriba) y todos tus juegos por nombre; con el control, ↑ ↓ y
✕. Al elegir uno se abre su ficha (o sus opciones), no el juego: así decides si jugarlo.

| Consola | Dónde |
| --- | --- |
| Wii | La **lupa** y el **dado** de abajo (los suyos de siempre) |
| PS2 | Botón **Buscar** (arriba a la derecha), tecla **B** o **L1** |
| Xbox 360 | Mosaico **Buscar** en *home*, o tecla **B** |
| PS3 | **O** (el triángulo) sobre un juego → **Buscar un juego**, o tecla **B** |
| PS4 | Biblioteca → **Buscar**; *Juego al azar* en el menú rápido (los suyos de siempre) |
| PS Vita | **O** en el inicio → **Buscar un juego**, o tecla **B**. *Juego al azar* tiene su burbuja |
| Switch | **O** sobre un juego → **Buscar un juego**, tecla **B** o **L1** |
| 3DS | **O** o **X** sobre un juego → **Buscar un juego**, o tecla **B** |
| Xbox One | **O** sobre un juego → **Buscar un juego**, o tecla **B** |

### Fondo propio (PS3, PS4 y 3DS)

Como los temas de esas consolas: pon tus imágenes (JPG o PNG, ideal 1920×1080) en `consolas\<consola>\fondos\` y
elígelas en la consola. También puedes usar el **arte de uno de tus juegos** de fondo.

| Consola | Dónde |
| --- | --- |
| PS3 | Ajustes → **Ajustes de tema** → **Fondo**. Con un fondo propio aparece **Ola encima del fondo** (activar o apagar la ola). *Carpeta de fondos* la abre |
| PS4 | Ajustes → **Temas** → **Fondo** (y *Abrir carpeta de fondos*) |
| 3DS | Configuración de la consola → **Fondo personalizado**: la imagen va en las dos pantallas (abajo, más suave para que se vean los íconos) |

### Resumen de horas

Una pantalla que no es de ninguna consola, con 4 pestañas. Se abre con el botón **Resumen** del menú principal (tecla
**R**, **Create** en el control) o en **Ajustes → General → Resumen de horas**.

- **Resumen**: el total y cuánto más o menos que el período anterior, tu racha de días seguidos, a qué hora juegas más, tu
  día de la semana, la sesión más larga y los logros. Abajo, las horas por día (con el período anterior en contorno), un mapa
  de a qué hora juegas cada día y **por consola**: cuánto jugaste desde cada consola de NostalHub (se cuenta desde la 2.0;
  los juegos abiertos por fuera no tienen consola).
- **Juegos**: el ranking del período (**O** ordena por horas, sesiones, más reciente o logros) y, a la derecha, la ficha del
  juego marcado: su total en NostalHub, la primera vez que lo jugaste, sus horas por mes y sus últimas sesiones.
- **Logros**: cuántos sacaste (raros, poco comunes y comunes) y los de las últimas 10 semanas. En la semana, los logros de
  cada día, marcando cuando terminas un juego al 100 %. NostalHub guarda tus logros de Steam y RetroAchievements con su
  fecha: los antiguos los va juntando solo, de a poco y en segundo plano (no hace falta hacer nada).
- **Historial**: los últimos 7 días como líneas de 24 horas con tus sesiones, y el diario del día marcado (qué jugaste, a
  qué hora y cuántos logros sacaste).
- Teclas: **Q / E** (L1 / R1) cambian de pestaña · **← →** semana, mes, año o todo · **Z / C** (L2 / R2) período anterior o
  siguiente · **↑ ↓** elegir juego o día · **Esc** cierra. Todo se puede hacer con clics.
- **Cuenta desde la versión 1.1.0**, y se guarda en `estadisticas.db`. Al desinstalar NostalHub no se borra.
- **Respaldo automático:** una vez al día NostalHub guarda una copia de `estadisticas.db` y `config.json` en
  `cache\respaldos\<fecha>\` y deja las últimas 7 (nunca copia tus claves). Para recuperar algo: cierra NostalHub y
  copia el archivo de la fecha que quieras encima del de `%APPDATA%\NostalHub`.
- Tiene que estar NostalHub abierta. Los juegos de Steam se cuentan aunque los abras desde Steam; los demás, cuando los
  abres desde NostalHub y se puede saber cuándo se cierran. Eso incluye los accesos `.url` de Epic cuyo ícono es el programa
  del juego, pero no otros enlaces de launchers. **Volver al menú** no detiene la cuenta: sigue hasta que cierras el juego.
- Mide el tiempo con el juego abierto, aunque no lo estés usando. Las sesiones de menos de 30 segundos no cuentan.
- **Horas de cada juego** (las que salen en el menú de cada consola y en el principal): los juegos de **Steam** muestran
  las horas de Steam; los demás (Epic, Riot, Minecraft, emuladores, programas) muestran las que contó NostalHub.

### Mostrar en Discord lo que juegas

En **Ajustes → Cuentas → Mostrar en Discord lo que juegas**. Viene apagado. Tu estado de Discord dice que usas NostalHub,
con el juego, cuánto llevas y tus logros de ese juego; en el menú, en qué consola estás. Lo ve
cualquiera que abra tu perfil. Necesita la **app de escritorio de Discord abierta** y no hay que conectar nada: es aparte
del Grupo. Si Discord también detecta el juego por su cuenta, puede que se vean los dos.

### Pantalla completa o ventana

En **Ajustes → Pantalla**:
- **Modo → Pantalla completa** (como siempre). Ahí mismo eliges si **cubre la barra de tareas** de Windows o no, y si
  aparece como **app abierta en la barra de Windows** (si algo la tapa, un clic ahí y vuelve adelante).
- **Modo → Ventana**: se puede mover, cambiar de tamaño y minimizar, y recuerda dónde la dejaste. Arriba hay una barra
  **escondida**: lleva el mouse al borde de arriba y baja con **minimizar, maximizar y cerrar** (con el estilo de cada
  consola). Arrástrala para mover la ventana; doble clic la maximiza. **Cerrar** sale de NostalHub.
- **Pantalla**: en cuál monitor se muestra (*Automática* = la secundaria). Si apagas o desconectas la segunda
  pantalla, NostalHub queda como **ventana** en la principal (se puede mover y minimizar) y vuelve sola a pantalla
  completa cuando la conectas de nuevo.
- **Iniciar con Windows**.

### Logros del juego mientras juegas

En "Jugando a…", el panel de la derecha tiene dos pestañas: **Logros** (en PS3, PS4 y PS Vita, **Trofeos**) y **Grupo**
(tu canal de Discord). Se cambia con **Q / E**, **L1 / R1** en el control o con un clic. En Logros se ve:

- Cuántos llevas del juego ("21 de 31") y el porcentaje.
- Los **últimos 3 que ganaste**; los de esta partida, marcados en amarillo. Al ganar uno, la lista se actualiza sola y
  vuelve a la pestaña Logros.
- **Todos los que te faltan**, con **qué hay que hacer** (la descripción de Steam o RetroAchievements) y cuántos jugadores
  lo tienen; primero los más comunes (los más fáciles). Los **secretos** también, marcados con "Secreto:". La lista se baja con la rueda del
  mouse, **Re Pág / Av Pág** o **L2 / R2** (y el stick derecho) en el control.

Si el juego no tiene logros, el panel muestra solo el Grupo, como antes. NostalHub recuerda la última pestaña que elegiste.

### Logros sobre el juego

- Cuando ganas un logro (de Steam, de RetroAchievements o un progreso de Minecraft), aparece **encima del juego** el aviso
  de la **última consola que elegiste**:
  - **Xbox 360**: arriba al centro, "Logro desbloqueado" con los puntos G según qué tan raro es.
  - **PS3** (arriba a la derecha), **PS4** (arriba a la izquierda) y **PS Vita** (arriba a la derecha): "Has obtenido
    un trofeo" con la copa de **bronce, plata u oro** según qué tan raro es. Si con ese logro completas el juego,
    sale además el trofeo de **platino**.
  - Las que no tenían logros tienen uno hecho a su estilo: **Wii** (cartel blanco con borde celeste, arriba al
    centro), **PS2** (panel azul que brilla, arriba a la derecha), **Switch** (notificación oscura, arriba a la
    izquierda) y **3DS** (aviso blanco con la luz azul parpadeando, arriba al centro).
  - **Xbox One**: arriba al centro, "Logro desbloqueado" con los puntos G.
- En Steam se detecta **al instante** leyendo los archivos de logros que guarda en tu PC (no necesita internet). En
  RetroArch también es al instante, y en PCSX2 tarda hasta un minuto (sección 7).
- El juego tiene que estar en **ventana sin bordes** ("Borderless" / "Ventana completa"). En pantalla completa
  "exclusiva" no se ve encima (muchos juegos con DirectX 12 sí funcionan).
- **Ajustes → Pantalla**: activar o desactivar **Logros sobre el juego** y elegir la **Pantalla de los logros**.
- **Prueba**: **Ctrl + Alt + Shift + L** (con NostalHub en primer plano) muestra un logro falso con el estilo de la consola en
  la que estás. Si la barra de música queda en el mismo lugar que el aviso, se esconde mientras dura y después vuelve.
- Sonido: el tuyo en `consolas\<consola>\logro.wav` (si es muy bajito, se sube solo para que se oiga encima del juego); si
  no, uno hecho con código (suena igual de fuerte en todas las consolas).

### Lista de logros de cada juego

Cuando consigues **todos** los logros de un juego, aparece un sello especial en su ícono, en su ficha y en la lista
de logros: **trofeo de platino** (PS3, PS4 y PS Vita), **medalla dorada** (Xbox 360), **estrella dorada**
(PS2 y 3DS), **sello dorado** (Wii) y **corona dorada** (Switch). Los juegos de emulador con RetroAchievements tienen su
lista en los mismos lugares.

**Sets de logros:** si un juego tiene más de un grupo de logros, la lista los separa con un título y su propio contador
(por ejemplo *Juego base*, y después cada DLC). Salen los **sets de Steam** (para los juegos que ya los usan) y los
**subsets de RetroAchievements**, como *Professor Oak Challenge* en Pokémon Rojo Fuego. El total del juego y su sello del
100 % (el platino) son de **todo** el juego: cuentan los logros de todos sus sets.

| Consola | Dónde |
| --- | --- |
| Wii | Botón redondo **Logros** en la pantalla del canal (o ↓) |
| PS2 | **Logros** en la ficha del juego |
| Xbox 360 | **Logros** en la ficha del juego |
| PS3 | **Colección de trofeos** (arriba en *Juego*), o **O** → Logros sobre un juego |
| PS4 | **Trofeos** en la fila de funciones, o en la ficha del juego (↓) |
| PS Vita | Burbuja **Trofeos**, y en la tarjeta de cada juego |
| Switch | Botón redondo **Logros**, o la pestaña *Logros* de cada juego |
| 3DS | App **Logros**, o el atajo **Notas de juego** |
| Xbox One | Inicio → *Más* → **Logros**, o **Logros** en la ficha de cada juego |

### Amigos de Steam

Tus amigos de Steam con el estilo de cada consola, ordenados como en Steam: jugando (y a qué), en línea, ausentes y
al final los desconectados (con hace cuánto). Puedes abrir su **perfil** o su **chat** de Steam. La lista se
actualiza cada 30 segundos.

| Consola | Dónde está | Perfil / mensaje |
| --- | --- | --- |
| Wii | Botón del **sobre** (abajo a la derecha) o tecla **A** | ← → para elegir el botón, Enter |
| PS2 | Botón **Amigos** abajo o tecla **A** | Enter abre la ventanita con los dos botones |
| Xbox 360 | Mosaico **Amigos** de la pestaña *social* | ← → para elegir el botón, Enter |
| PS3 | Categoría **Amigos** (el Grupo va aparte, en la primera fila) | Enter: perfil · **O**: opciones (perfil o mensaje) |
| PS4 | *Amigos* en la fila de funciones, y en el **menú rápido** (P) | ← → para elegir el botón, Enter |
| PS Vita | Burbuja **Amigos** (se abre como tarjeta) | ← → para elegir el botón, Enter |
| Switch | Botón redondo **Amigos** | Enter abre las opciones |
| 3DS | Atajo **Lista de amigos** (arriba en la pantalla de abajo) | Enter abre la ventanita |
| Xbox One | Inicio → tu **perfil** (o las fotos de arriba a la izquierda) | Enter abre las opciones |

- Necesita tu clave de Steam y que tu **lista de amigos** sea pública (Steam → Editar perfil → Configuración de
  privacidad).
- Si un amigo tiene sus juegos en privado, sale "En línea" aunque esté jugando (Steam no dice a qué).

### Capturas de pantalla (Steam)

Las capturas que sacas con **F12** mientras juegas (la tecla de Steam) se ven en NostalHub, como el Álbum de la Switch:

- **PS3, Switch, Xbox One y 3DS:** en las opciones del juego → **Capturas**.
- **PS4:** en la ficha del juego (↓), botón **Capturas**.
- **Cualquier consola:** clic derecho sobre el juego → **Ver capturas**, el botón **Capturas** del editor (**I** / **□**),
  o la tecla **F** con el juego marcado.

Las más nuevas salen primero. Flechas para elegir, **Enter** la ve en grande (← → pasa a la otra), **Esc** vuelve.
**Abrir carpeta** abre la carpeta de Steam donde están. Solo en los juegos de Steam.

### Exportar respaldo

NostalHub guarda solo una copia diaria de tus horas y tu lista de juegos (las últimas 7, en `cache\respaldos`). Para
llevarte todo a otro lado (un pendrive, la nube, otro PC): **Ajustes → Archivos → Exportar respaldo** y elige la carpeta.
Crea una carpeta "NostalHub respaldo <fecha>" con tus horas, `config.json` y tus carpetas `personalizar` y `consolas`, más
un `LEEME.txt` con los pasos para devolverlo. **No lleva tus claves** (Steam, Discord, Spotify, RetroAchievements): al
devolverlo, vuelve a conectarlas.

### Versión nueva

Una vez al día NostalHub revisa si hay una versión nueva publicada en GitHub. Si hay, sale un aviso y aparece
**Descargar NostalHub X** en **Ajustes → General** (y en el menú del ícono junto al reloj): abre la página para bajar el
instalador. NostalHub nunca descarga ni instala nada sola. Al abrir la versión nueva sale una ventanita con sus
**Novedades**.

### Mientras juegas

Al abrir un juego, cada consola muestra su pantalla de "jugando" con el tiempo que llevas y, debajo, la hora y la fecha
(por ejemplo `04:35 PM  Domingo 18-Oct-2026`). A los lados aparecen la
**música** (izquierda) y tu **Grupo de Discord** (derecha). Al cerrar el juego vuelves solo al menú (también con
los accesos directos `.lnk` a un `.exe` y los `.url` de Epic). Con otros enlaces de launchers no se puede saber cuándo
terminan: usa **Volver al menú**.

---

## 9. Cómo se usa cada consola

### Wii

- **Menú de canales**: 12 canales por página (4 × 3). Las flechas eligen un canal (↓ desde la última fila baja a los
  botones de abajo); **RePág / AvPág** (L1 / R1 en el control) o la rueda pasan de página. Abajo, el reloj y los
  botones redondos: **engranaje** (ajustes), **flechas** (ordenar los canales), **lupa** (buscar un juego),
  **nota** (música), **sobre** (amigos de Steam) y **dado** (juego al azar).
- **Buscar un juego** (la lupa): escribe parte del nombre (no importan las tildes) y elige con ↑ ↓; **Enter** abre su
  canal. Sin escribir nada salen todos por nombre, así también se usa con el control. Esc vuelve.
- **Música** (la nota): la canción que suena en Spotify o en la app que elegiste (Ajustes → Sonido), con anterior,
  pausa y siguiente; con Spotify conectado, también la barra, la siguiente canción, aleatorio, repetir, me gusta,
  volumen, dispositivo y la cola (↑ ↓ cambian de fila). La nota tiene un **puntito** mientras suena algo.
- Si un canal tiene una imagen animada (`.webp` o `.gif`), en el menú muestra su primer cuadro y **se anima al marcarlo**.
- **Pantalla del canal**: al elegir un juego se abre su canal con el fondo, el logo y la animación (`video.mp4` o el
  tráiler de Steam, si los activaste). Botones **Menú**, **Iniciar** y **Logros** (↓). ← → cambian de canal.
- **Música del canal**: clic derecho o **I** sobre el juego → **Música** → **Elegir archivo**. Suena en vez de la música de la
  Wii mientras estás en ese canal; si un juego no tiene, sigue la de la Wii.

### PlayStation 2

- **Memory Card**: tus juegos en una grilla de 5 columnas, cada uno con su ícono 3D (sección 4) o su logo.
- **Ficha del juego** (Enter): el ícono grande, horas, barra de logros y descripción, con **Iniciar**, **Logros** y
  **Volver**.
- Abajo a la derecha: **Amigos** (tecla **A**) y **Configuración** (tecla **C**). Arriba a la derecha: **Ordenar**
  (tecla **O**).

### Xbox 360

- Tres pestañas que se cambian con **Q / E** (o RePág / AvPág):
  - **home**: *Jugar* (el último juego), *Buscar* (adentro está *Juego al azar*), la **música**, *Recientes*, *Mis juegos*, *Perfil*, *Ajustes* y
    *Consolas*.
  - **social**: **Amigos**, **Grupo**, *Tienda*, *Mi perfil*, tu tarjeta con el total de logros y los jugados
    recientemente.
  - **settings**: Ajustes, Perfil de Steam, Personalización, Íconos de consolas, Clave de Steam, Manual, Cambiar
    consola y Apagar.
- **Mis juegos / Recientes**: estante de carátulas (← →). Enter abre la **ficha**: *Jugar*, *Logros* y *Volver*. En
  *Mis juegos*, **O** cambia el orden.
- **G** abre la **Guía** (ajustes) desde cualquier parte.

### PlayStation 3

- **Categorías** en fila: Usuarios, Ajustes, Música, Juego, PlayStation Network (tienda y novedades de Steam) y
  Amigos (primero tu **Grupo** de Discord, que se abre aparte, y después tus amigos de Steam). ← → para cambiar, ↑ ↓
  para recorrer sus opciones.
- **Juego**: arriba está la **Colección de trofeos** y después tus juegos (en el orden que elegiste). Si te quedas
  un segundo sobre un juego, aparece su **fondo** a pantalla completa y suena su **música** (`musica.mp3`, si le pusiste).
- **O** (el triángulo): **opciones** del juego: Iniciar, Información, Logros, Cambiar imágenes y **Ordenar**.
- **Fondo**: el color cambia **cada mes** como en la PS3, y es más oscuro de noche. Para dejar un color fijo:
  **Ajustes → Ajustes de tema → Color**. Ahí también puedes apagar el **Brillo según la hora**, o poner un **fondo
  propio** (una imagen o el arte de un juego) con o sin la ola.
- **Encendido**: al entrar aparece la ola con destellos (Enter o un clic lo salta). Si tienes `intro.mp4` en
  `consolas\ps3\`, o apagaste los videos de inicio, entra directo.

### PlayStation 4

- **Menú principal**: 5 de tus juegos (los más recientes, o según el orden que elijas con **O**) y al final la
  **Biblioteca**. ← → para moverte, Enter para jugar.
  - **↓** abre la ficha del juego: horas, trofeos (tus logros de Steam), descripción, *Iniciar* y *Trofeos*.
  - **↑** muestra la fila de funciones: Tienda, Amigos, Grupo, Perfil, Trofeos, Ajustes y Energía.
- **Biblioteca**: todos tus juegos, con filtros a la izquierda (Todos, Juegos, Aplicaciones, Jugados
  recientemente, Con trofeos: solo los que de verdad tienen logros), **Buscar** (escribe el nombre) y el orden arriba
  a la derecha (o la tecla **S**).
- **Fondo propio**: Ajustes → **Temas** → **Fondo**.
- **Menú rápido**: tecla **P** o el botón de abajo a la derecha. Tiene Sonido, Música, Grupo, Amigos, Juego al azar,
  Biblioteca, Cambiar de consola, Ajustes y Energía. → entra a las opciones de la derecha.
- **Con el mouse**: un clic elige un cuadro; con el cuadro ya elegido, clic en *Iniciar* para jugar o en la imagen
  para ver la ficha.

### PS Vita

- **Pantalla de bloqueo**: al entrar, despega la esquina de arriba a la derecha arrastrándola con el mouse, o
  presiona Enter / haz clic.
- **Inicio**: páginas de burbujas que se recorren **de arriba a abajo** (puntitos a la izquierda). La primera página
  tiene las apps: Grupo, Música, Tienda, Amigos, Biblioteca, Juego al azar, Trofeos, Perfil, Ajustes y Consolas.
  Desde la segunda están tus juegos, los más recientes primero (o en el orden que elijas con **O**, también a mano).
- **Abrir**: la burbuja va al centro, gira y se abre como **tarjeta** (LiveArea). La de un juego tiene la puerta con
  **Iniciar**, tu actividad, sus trofeos y la descripción.
- **Tarjetas**: cada app que abres queda a la derecha del inicio (hasta 5; al abrir la sexta se cierra la más
  antigua). Arriba, en la barra negra, salen sus burbujitas: clic para ir a una. Con el teclado, **Q / E** o ← → en
  los bordes. Para **cerrar** una tarjeta, **despega su esquina** de arriba a la derecha (arrastrando o con un clic) o
  presiona **Retroceso**.
- **Menú rápido** (**P**): sube desde abajo con la música, el volumen (← →), música de fondo y sonidos, Cambiar de
  consola, Ajustes y Energía.
- **Avisos** (el círculo azul de la esquina, o **N**): juegos nuevos, cuando entras a un canal de voz y cuánto jugaste.

### Nintendo Switch

- **Inicio**: fila con tus 5 juegos más recientes y al final **Todo el software**. ← → para moverte, Enter para jugar.
- **↓** baja a los **botones redondos**: Grupo, Música, Tienda, Logros, Todo el software, Amigos, Ajustes y Energía.
- **O** (o +) sobre un juego: sus opciones (Iniciar, Información del software, Logros…). La **ficha** del juego tiene
  pestañas: *Iniciar*, *Información del software*, *Logros* y *Cambiar imágenes*.
- **Todo el software**: grilla con todos tus juegos (Enter abre la ficha); **S** cambia el orden.
- **Tema** claro u oscuro: Ajustes → Tema.

### Nintendo 3DS

- Se ve la consola abierta con sus **dos pantallas**: arriba el banner del icono marcado (con profundidad 3D que
  sigue al mouse; el **deslizador 3D** a la derecha de la pantalla la sube o la apaga) y abajo la cuadrícula de iconos.
- Primero van las apps: **Configuración de la consola** (tema de las pantallas, color de la carcasa y las opciones de
  NostalHub), **Nintendo eShop** (Steam), **Registro de actividad** (tus horas por juego), **Nintendo 3DS Sonido**
  (la música), **Logros** y **Cambiar de consola**. Después tus juegos, los más recientes primero (o en el orden que
  elijas, también a mano: **O** o **X** sobre un juego → *Ordenar* o *Mover*).
- **Barra de arriba** de la pantalla de abajo, como en la 3DS:
  - a la izquierda la **casita con el pincel** (tema);
  - los accesos chiquitos: **Notas de juego** (logros), **Lista de amigos** (amigos de Steam), **Grupo** (tu canal
    de voz de Discord), **Notificaciones**, **Navegador** (actividad de Steam) y **Perfil**;
  - a la derecha, dos botones para el **tamaño de los íconos**: los cuatro cuadritos los achican y el cuadrado
    grande los agranda (de 1 a 6 filas). El que ya no sirve se ve apagado.
- **Abajo** está solo la **barra de páginas**: arrástrala con el mouse, o haz clic donde quieras ir.
- Los botones de la carcasa funcionan con clic: cruceta, **A** (abrir), **B** (volver), **X** o **START** (opciones
  del juego), **Y** (íconos más grandes), **SELECT** (íconos más chicos), **HOME** (vuelve al menú) y el botón de
  **encendido** (cambiar de consola o apagar).
- El icono de cada juego es la misma imagen cuadrada de la Switch (`cuadrado.png`).

### Xbox One

- Es el menú con el que salió la consola en 2013: fondo oscuro y **mosaicos** de color. Arriba a la izquierda se ven
  las fotos de tus amigos conectados y a la derecha la hora.
- Tiene tres páginas, que se cambian con **Q / E** (o yendo más allá del borde con ← →, o con la rueda):
  - **Pins**: tus juegos en el orden que elijas (hasta 15).
  - **Inicio**: a la izquierda tu **perfil** (tu foto, tus logros y cuántos amigos hay en línea: al elegirlo se abre
    **Amigos**); al centro, en grande, **lo último que jugaste** y debajo otros cuatro recientes; a la derecha
    **Mis juegos** (todos, en cuadrícula), **Música** y **Grupo** (tu canal de voz de Discord); y en la columna
    *Más*: **Logros**, **Configuración** y **Energía** (cambiar de consola, reiniciar o apagar).
  - **Tienda**: la tienda de Steam, las novedades de tus amigos, tu perfil y *Cambiar de consola*.
- **Enter** sobre un juego abre su **ficha** (Iniciar, Logros, Imágenes). **O** sobre un juego abre sus opciones
  (iniciar directo, ver la ficha, logros, cambiar imágenes y ordenar); en cualquier otro mosaico, **O** cambia el orden.
- **Configuración → Mi color** cambia el color de los mosaicos y botones (verde, azul, turquesa, morado, rosa, rojo,
  naranja o gris). Se recuerda y solo cambia esta consola.
- Cada juego usa tu imagen cuadrada (`cuadrado.png`, la misma de la Switch y la 3DS); si no hay, el fondo con el logo
  encima o la carátula. El mosaico grande usa el fondo (`fondo.jpg`) con el logo.
- Un juego con todos sus logros lleva la **medalla dorada**, como en la Xbox 360.

---

## 10. Control (PS5, PS4, Xbox…)

Conecta tu control (por cable o Bluetooth) y úsalo en el selector y en todas las consolas. Funciona cuando
NostalHub está **activa**: haz clic en ella una vez (o ábrela desde el ícono junto al reloj). Así nunca se mueve sola
mientras usas el control en otra cosa o en un juego.

| Botón | Qué hace |
|---|---|
| Cruceta o stick izquierdo | Moverse (mantenerlo apretado = repetir) |
| ✕ | Aceptar (Enter) |
| ○ | Volver (Esc). En "¿Cerrar NostalHub?", ○ **cancela** |
| △ | Opciones del juego (tecla O) |
| □ | Cambiar imágenes del juego (tecla I) |
| L1 / R1 | Pestaña, página o tarjeta anterior / siguiente (Xbox 360 y PS Vita: Q / E). En la PS2 y la Switch, L1 = Buscar |
| L2 / R2 | Subir / bajar rápido (RePág / AvPág) |
| Options | Menú de la consola: Guía (Xbox 360), menú rápido (PS4 y PS Vita), Configuración (PS2), Ajustes (selector) |
| Create | Ordenar (tecla S); en la Wii y la PS2, Amigos; en el selector, el Resumen de horas |
| Stick derecho | Como la rueda del mouse |

En la Wii, la PS2, la PS Vita, la 3DS, la Xbox 360 (Mis juegos) y el inicio de la PS4, **△** abre el orden de los
juegos. En el selector, **△** ordena las consolas y **Options** abre los Ajustes.

- Cuando usas el control, las pistas de la pantalla muestran sus botones (✕ ○ △ □); si vuelves al teclado,
  vuelven las teclas.
- Mientras juegas, solo ✕ y ○ funcionan (para **Volver al menú**), y solo si NostalHub está activa.
- Si Steam también convierte tu control en teclas (su "configuración de escritorio"), NostalHub lo nota y no
  cuenta cada botón dos veces.
- **Con Steam abierto** el control de PS5 igual funciona: Steam lo cambia a un modo que Windows no muestra como
  control, así que NostalHub lo lee directo (solo lo lee, no cambia nada del control).
- **En los juegos de emulador** el control lo maneja el emulador. Si RetroArch no reconoce el de PS5, mira la sección 7.

---

## 11. Teclas

| Dónde | Teclas |
|---|---|
| Selector de consolas | Flechas elegir (Vitrina: ← →, y ↑ a los botones de arriba) · Enter entrar · **A** ajustes · **O** ordenar las consolas · **R** resumen de horas · **Esc** pregunta si cerrar la app (Esc otra vez = cerrar) |
| Resumen de horas | **Q / E** (L1 / R1) pestañas · ← → semana, mes, año o todo · **Z / C** (L2 / R2) período anterior o siguiente · ↑ ↓ elegir · △ ordenar los juegos · Esc cerrar |
| Recortar una imagen | Flechas mover · **Q / E** o la rueda cambiar el tamaño · **O** forma · **I** usar completa · Enter recortar y guardar · Esc cancelar |
| Cualquier consola | **Clic derecho** sobre un juego, o **I** con el juego marcado: cambiar imágenes, descripción y nombre, ocultar o quitar · **F** capturas de Steam del juego marcado · **F3** FPS · **Ctrl + Alt + Shift + L** logro de prueba |
| Wii | Flechas elegir canal (↓ a los botones de abajo) · RePág / AvPág páginas · ← → cambiar de canal (dentro de un canal) · Enter abrir / iniciar · ↓ logros (en el canal) · **A** amigos · **O** ordenar · Esc volver (en el menú: selector) |
| PS2 | Flechas moverse · Enter elegir · **A** amigos · **C** configuración · **O** ordenar · **B** buscar · Esc volver (en la Memory Card: selector) |
| Xbox 360 | Flechas moverse · **Q / E** cambiar de pestaña · **G** la Guía · Enter seleccionar · **O** ordenar (Mis juegos) · **B** buscar · Esc volver |
| PS3 | ← → categorías · ↑ ↓ opciones · Enter elegir / iniciar · **O** opciones (el triángulo) · **B** buscar · Esc volver (en la barra: selector) |
| PS4 | ← → juegos · **↑** funciones · **↓** ficha del juego · Enter jugar · **P** menú rápido · **O** ordenar el inicio · **S** orden (Biblioteca) · Esc volver (en el menú principal: selector) |
| PS Vita | Flechas entre burbujas (↑ ↓ en los bordes, la rueda o RePág / AvPág cambian de página) · Enter abrir · **O** ordenar (inicio) · **B** buscar · **Q / E** cambiar de tarjeta · **Retroceso** cerrar la tarjeta · **P** menú rápido · **N** avisos · Esc inicio (en el inicio: selector) |
| Switch | ← → juegos · **↓** botones redondos · Enter iniciar · **O** opciones del juego · **S** ordenar (Todo el software) · **B** buscar · Esc volver (en el inicio: selector) |
| Xbox One | Flechas moverse por los mosaicos · **Q / E** cambiar de página (Pins / Inicio / Tienda) · Enter elegir · **O** opciones del juego u ordenar · **B** buscar · Esc volver (en el inicio: selector) |
| 3DS | Flechas por la cuadrícula · Enter abrir · **O** o **X** opciones del juego · **B** buscar · **+** o **Y** íconos más grandes · **−** íconos más chicos · Esc volver (en el menú: selector) |

---

## 12. Si algo no se ve bien

- **Arte raro o faltante:** Ajustes → Juegos → *Volver a descargar el arte*.
- **Juegos nuevos de Steam:** Ajustes → Juegos → *Buscar juegos nuevos de Steam*.
- **La barra de tareas tapa el menú:** Ajustes → Pantalla → desactiva *Cubrir la barra de tareas*.
- **Algo se ve raro:** Ajustes → General → *Recargar*.
- **No aparece un juego de emulador:** revisa que esté en la carpeta que usa el emulador (sección 7) y aprieta de nuevo
  *Buscar juegos…* en Ajustes → Implementación de Emuladores.
- **RetroArch no reconoce el control de PS5:** cambia su driver a **sdl2** (sección 7).
- **No salen los logros de un juego de emulador:** revisa que tu cuenta esté iniciada en el emulador y en NostalHub, y
  que el juego tenga logros en RetroAchievements. En PCSX2 el aviso tarda hasta un minuto.
- **La portada de la canción no es la del álbum:** revisa `cache\spotify.log`; con Spotify conectado la portada sale
  directo de Spotify.
- **Ver errores:** Ajustes → Archivos → *Herramientas de desarrollo*, o `npm run dev`.
- **¿Va fluido?** Presiona **F3** en cualquier pantalla: abajo a la izquierda aparecen los **FPS** (cuadros por
  segundo; lo normal es lo mismo que tu monitor, por ejemplo 60) y el cuadro más lento del último segundo. F3 otra vez
  lo esconde.
