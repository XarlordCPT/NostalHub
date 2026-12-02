// Radio de YouTube (src/radio.js): enlaces de playlist, títulos, yt-dlp y el reproductor (con un yt-dlp y un reproductor
// falsos: no se conecta a YouTube).
const test = require('node:test');
const assert = require('node:assert/strict');
const { Radio, porQue, listId, videoId, songOf, mezclar, buscarYtDlp, comandoActualizar } = require('../../src/radio');
const { carpetaTemporal } = require('../ayuda/temporal');

test('el número de la playlist sale del enlace (o no es una playlist)', () => {
  assert.equal(listId('https://www.youtube.com/playlist?list=PLabcdefghij123'), 'PLabcdefghij123');
  assert.equal(listId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabcdefghij123&index=3'), 'PLabcdefghij123');
  assert.equal(listId('https://music.youtube.com/playlist?list=OLAK5uy_abcdefghij'), 'OLAK5uy_abcdefghij');
  assert.equal(listId('PLabcdefghij123'), 'PLabcdefghij123');
  assert.equal(listId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(listId('hola'), null);
});

test('título y artista a partir del título del video', () => {
  assert.deepEqual(songOf('Rick Astley - Never Gonna Give You Up (Official Video) (4K Remaster)', 'Rick Astley'), { artist: 'Rick Astley', title: 'Never Gonna Give You Up' });
  assert.deepEqual(songOf('Hollow Knight OST - Greenpath [HD]', 'Juego'), { artist: 'Hollow Knight OST', title: 'Greenpath' });
  assert.deepEqual(songOf('Bohemian Rhapsody (Remastered 2011)', 'Queen - Topic'), { artist: 'Queen', title: 'Bohemian Rhapsody' });
  assert.deepEqual(songOf('Canción sin guion', 'ArtistaVEVO'), { artist: 'Artista', title: 'Canción sin guion' });
});

test('aleatorio: la que suena queda primera y no se repite ninguna', () => {
  const o = mezclar(10, 4);
  assert.equal(o[0], 4);
  assert.deepEqual([...o].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('yt-dlp: se encuentra en el PATH o donde lo deja winget, y cómo se actualiza', () => {
  const existe = (p) => p === 'C:\\Py\\Scripts\\yt-dlp.exe';
  const pip = buscarYtDlp({ env: { PATH: 'C:\\Windows;C:\\Py\\Scripts', LOCALAPPDATA: 'C:\\L' }, existe, leerDir: () => [] });
  assert.deepEqual(pip, { path: 'C:\\Py\\Scripts\\yt-dlp.exe', via: 'pip' });
  assert.equal(comandoActualizar(pip, (p) => p === 'C:\\Py\\python.exe'), '"C:\\Py\\python.exe" -m pip install -U yt-dlp');
  const wg = buscarYtDlp({ env: { PATH: '', LOCALAPPDATA: 'C:\\L' }, existe: (p) => p === 'C:\\L\\Microsoft\\WinGet\\Links\\yt-dlp.exe', leerDir: () => [] });
  assert.equal(wg.via, 'winget');
  assert.equal(comandoActualizar(wg), 'winget upgrade -e --id yt-dlp.yt-dlp');
  assert.equal(buscarYtDlp({ env: { PATH: '', LOCALAPPDATA: 'C:\\L' }, existe: () => false, leerDir: () => [] }), null);
});

// Una radio con 4 canciones de prueba
function nueva(t, { falla = () => false } = {}) {
  const dir = carpetaTemporal(t);
  const config = { data: {}, save() {} };
  const cargadas = [];
  const cmds = [];
  const player = { load: (d) => cargadas.push(d), cmd: (n, v) => cmds.push([n, v]), dispose() {} };
  const entries = ['Banda A - Uno (Official Video)', 'Banda B - Dos', 'Tres', 'Banda D - Cuatro [Lyrics]'].map((title, i) => ({ id: `v${i}`, title, channel: `Canal ${i}`, duration: 100 + i }));
  const run = async (args) => {
    const url = args[args.length - 1];
    if (url.startsWith('ytsearch')) return JSON.stringify({ entries: [1, 2, 3].map((n) => ({ id: `busca${n}xxxxx`, title: `Resultado ${n}`, channel: 'Canal', duration: 200 })) });
    if (args.includes('--flat-playlist')) return JSON.stringify({ title: 'Mi playlist', entries });
    if (args.includes('--print')) return `${url.split('v=')[1]}
Artista X - Suelta (Official Video)
Artista X
180
https://audio.test/suelta
`;
    const id = args[args.length - 1].split('v=')[1];
    if (falla(id)) throw new Error('Video unavailable');
    return `https://audio.test/${id}\n`;
  };
  const r = new Radio({ dataDir: dir, config, player, run });
  r.find = () => ({ path: 'yt-dlp.exe', via: 'exe' });
  return { r, config, cargadas, cmds };
}

test('agregar una playlist: se guarda con su nombre; un enlace sin "list=" no', async (t) => {
  const { r, config } = nueva(t);
  assert.equal((await r.addPlaylist('https://www.youtube.com/watch?v=abc')).ok, false);
  const ok = await r.addPlaylist('https://www.youtube.com/playlist?list=PLabcdefghij123');
  assert.equal(ok.ok, true);
  assert.equal(config.data.ytPlaylists[0].title, 'Mi playlist');
  assert.equal(config.data.ytPlaylists[0].count, 4);
  r.removePlaylist('PLabcdefghij123');
  assert.equal(config.data.ytPlaylists.length, 0);
});

test('tocar: carga el audio, muestra la canción y la cola, y pasa a la siguiente al terminar', async (t) => {
  const { r, cargadas } = nueva(t);
  await r.play('PLabcdefghij123');
  assert.equal(cargadas[0].url, 'https://audio.test/v0');
  r.onPlayer({ type: 'playing', pos: 0, dur: 100 });
  let v = r.view();
  assert.equal(v.app, 'youtube');
  assert.equal(v.title, 'Uno');
  assert.equal(v.artist, 'Banda A');
  assert.equal(v.playing, true);
  assert.equal(v.queue.length, 3);
  assert.equal(v.queue[0].title, 'Dos');
  await r.onPlayer({ type: 'ended' });
  assert.equal(cargadas[cargadas.length - 1].url, 'https://audio.test/v1');
  await r.control('skipto', 1); // la segunda de la cola: "Cuatro"
  assert.equal(r.view().title, 'Cuatro');
  // Al terminar la última, sin repetir, se detiene; "siguiente" a mano vuelve a la primera
  await r.onPlayer({ type: 'ended' });
  assert.equal(r.view().playing, false);
  await r.control('next');
  assert.equal(r.view().title, 'Uno');
});

test('anterior: con más de 3 s vuelve al principio de la canción; si no, a la de antes', async (t) => {
  const { r, cmds } = nueva(t);
  await r.play('PLabcdefghij123');
  await r.control('next');
  r.onPlayer({ type: 'playing', pos: 10, dur: 100 });
  await r.control('prev');
  assert.deepEqual(cmds[cmds.length - 1], ['seek', 0]);
  assert.equal(r.view().title, 'Dos');
  await r.control('prev');
  assert.equal(r.view().title, 'Uno');
});

test('repetir la canción, aleatorio y volumen', async (t) => {
  const { r, config, cmds } = nueva(t);
  await r.play('PLabcdefghij123');
  await r.control('repeat'); // la playlist
  await r.control('repeat'); // la canción
  assert.equal(r.view().repeat, 'track');
  await r.onPlayer({ type: 'ended' });
  assert.equal(r.view().title, 'Uno');
  await r.control('shuffle');
  assert.equal(r.view().shuffle, true);
  assert.equal(r.view().title, 'Uno'); // la que suena no cambia
  await r.control('volume', { value: 35 });
  assert.equal(config.data.radioVolume, 35);
  assert.deepEqual(cmds[cmds.length - 1], ['volume', 0.35]);
  assert.equal((await r.control('like')).ok, false);
});

test('una canción que no se puede tocar se salta; tres seguidas, se rinde con un aviso', async (t) => {
  const { r } = nueva(t, { falla: (id) => id === 'v0' });
  await r.play('PLabcdefghij123');
  assert.equal(r.view().title, 'Dos'); // la primera no se pudo: pasó a la siguiente
  const todas = nueva(t, { falla: () => true });
  await todas.r.play('PLabcdefghij123');
  assert.equal(todas.r.view().playing, false);
  assert.match(todas.r.view().radio.error, /actualiza yt-dlp/);
});

test('el número de un video sale de cualquier enlace de YouTube (y un nombre no es un video)', () => {
  assert.equal(videoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabcdefghij123'), 'dQw4w9WgXcQ'); // video de una playlist: el video
  assert.equal(videoId('https://youtu.be/dQw4w9WgXcQ?si=abc'), 'dQw4w9WgXcQ');
  assert.equal(videoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(videoId('https://music.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(videoId('https://www.youtube.com/playlist?list=PLabcdefghij123'), null);
  assert.equal(videoId('never gonna give'), null);
  assert.equal(videoId('https://vimeo.com/12345678901'), null);
});

test('como un bot: pegar un video, buscar por nombre o pegar una playlist', async (t) => {
  const { r } = nueva(t);
  const v = await r.resolve('https://youtu.be/sueltaxxxxx');
  assert.equal(v.kind, 'video');
  assert.equal(v.items[0].title, 'Artista X - Suelta (Official Video)');
  assert.equal(r.urls.get('sueltaxxxxx').url, 'https://audio.test/suelta'); // la dirección del audio ya quedó lista
  const b = await r.resolve('lofi para estudiar');
  assert.equal(b.kind, 'search');
  assert.equal(b.items.length, 3);
  const p = await r.resolve('https://www.youtube.com/playlist?list=PLabcdefghij123');
  assert.equal(p.kind, 'playlist');
  assert.equal(p.items.length, 4);
  // El enlace de una canción dentro de una playlist: la playlist entera, empezando por esa canción
  const desde = await r.resolve('https://www.youtube.com/watch?v=v2&list=PLabcdefghij123&index=3');
  assert.equal(desde.kind, 'playlist');
  assert.deepEqual(desde.items.map((x) => x.id), ['v2', 'v3', 'v0', 'v1']);
  assert.equal((await r.resolve('https://vimeo.com/123')).ok, false);
  assert.equal((await r.resolve('   ')).ok, false);
});

test('la cola: sin nada sonando empieza al tiro; con una playlist, lo agregado suena antes', async (t) => {
  const { r, cargadas } = nueva(t);
  const a = r.enqueue([{ id: 'sueltaxxxxx', title: 'Artista X - Suelta', channel: 'Artista X', duration: 180 }]);
  assert.equal(a.started, true);
  await new Promise((res) => setImmediate(res));
  assert.equal(r.view().title, 'Suelta');
  assert.equal(r.view().album, 'Tu cola');
  // Se elige una playlist y después se agregan dos: suenan antes que la segunda de la playlist
  await r.play('PLabcdefghij123');
  assert.equal(r.view().title, 'Uno');
  r.enqueue([{ id: 'agregada1xx', title: 'Una', channel: 'A' }, { id: 'agregada2xx', title: 'Otra', channel: 'B' }]);
  const cola = r.view().queue;
  assert.deepEqual(cola.slice(0, 3).map((q) => [q.title, q.added]), [['Una', true], ['Otra', true], ['Dos', false]]);
  await r.onPlayer({ type: 'ended' });
  assert.equal(r.view().title, 'Una');
  // Anterior vuelve a "Uno" y "Una" queda como siguiente
  await r.control('prev');
  assert.equal(r.view().title, 'Uno');
  assert.equal(r.view().queue[0].title, 'Una');
  // Saltar a la segunda de la cola ("Otra"): se salta "Una"
  await r.control('skipto', 1);
  assert.equal(r.view().title, 'Otra');
  await r.control('next');
  assert.equal(r.view().title, 'Dos'); // sigue la playlist donde iba
  assert.ok(cargadas.length > 3);
});

test('sin playlist, al terminar tu cola se detiene; lo próximo que agregues empieza solo', async (t) => {
  const { r } = nueva(t);
  r.enqueue([{ id: 'sueltaxxxxx', title: 'Suelta' }]);
  await new Promise((res) => setImmediate(res));
  await r.onPlayer({ type: 'ended' });
  assert.equal(r.view().playing, false);
  const b = r.enqueue([{ id: 'agregada1xx', title: 'Una' }]);
  assert.equal(b.started, true);
  await new Promise((res) => setImmediate(res));
  assert.equal(r.view().title, 'Una');
});

test('los errores de YouTube se explican en español (restricción de edad, privado, bloqueado)', () => {
  assert.match(porQue('ERROR: [youtube] NTRX1EgZjwY: Sign in to confirm your age. Use --cookies-from-browser'), /restricción de edad/);
  assert.match(porQue('ERROR: [youtube] abc: Private video'), /privado/);
  assert.match(porQue('ERROR: [youtube] abc: Video unavailable'), /borrado o bloqueado/);
  assert.equal(porQue('ERROR: [youtube] NTRX1EgZjwY: Algo raro'), 'No se pudo: Algo raro');
});
