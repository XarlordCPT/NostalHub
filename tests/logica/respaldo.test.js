// Respaldo automático (src/respaldo.js): una copia por día de estadisticas.db y config.json, las últimas 7, nunca las claves
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Respaldo, hoy } = require('../../src/respaldo');
const { PlayLog } = require('../../src/playlog');

const DIA = 86400000;
function carpeta(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nh-respaldo-'));
  const abiertas = [];
  // Primero se cierran las bases (Windows no deja borrar un archivo abierto) y después se borra la carpeta
  t.after(() => {
    abiertas.forEach((p) => p.dispose());
    fs.rmSync(dir, { recursive: true, force: true });
  });
  fs.writeFileSync(path.join(dir, 'config.json'), '{"games":[]}');
  fs.writeFileSync(path.join(dir, 'steam-api-key.txt'), 'CLAVE-DE-PRUEBA');
  const playLog = new PlayLog(path.join(dir, 'estadisticas.db'));
  abiertas.push(playLog);
  return { dir, playLog, abiertas };
}

test('Exportar respaldo: horas, config.json, personalizar y consolas en una carpeta nueva, sin las claves', async (t) => {
  const { dir, playLog } = carpeta(t);
  fs.mkdirSync(path.join(dir, 'personalizar', 'Juego'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'personalizar', 'Juego', 'logo.png'), 'png');
  fs.mkdirSync(path.join(dir, 'consolas', 'wii'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'consolas', 'wii', 'musica.mp3'), 'mp3');
  fs.writeFileSync(path.join(dir, 'spotify.json'), '{"token":"SECRETO"}');
  const destino = path.join(dir, 'pendrive');
  fs.mkdirSync(destino);
  const r = new Respaldo({ dataDir: dir, playLog });
  const res = await r.exportar(destino, new Date(2026, 0, 15, 10, 5).getTime());
  assert.ok(res.ok, res.message);
  assert.strictEqual(path.basename(res.dir), 'NostalHub respaldo 2026-01-15 10.05');
  assert.deepStrictEqual(fs.readdirSync(res.dir).sort(), ['LEEME.txt', 'config.json', 'consolas', 'estadisticas.db', 'personalizar']);
  assert.strictEqual(fs.readFileSync(path.join(res.dir, 'personalizar', 'Juego', 'logo.png'), 'utf8'), 'png');
  assert.deepStrictEqual(fs.readdirSync(destino), ['NostalHub respaldo 2026-01-15 10.05']); // (sin el .tmp)
  // Otra vez en el mismo minuto: no pisa el anterior
  const otra = await r.exportar(destino, new Date(2026, 0, 15, 10, 5).getTime());
  assert.strictEqual(otra.ok, false);
});

test('copia las horas (con la base abierta) y config.json, sin las claves', (t) => {
  const { dir, playLog, abiertas } = carpeta(t);
  const t0 = Date.now() - 3600000;
  playLog.tick({ id: 'juego-1', name: 'Juego', appId: 10 }, t0);
  playLog.tick({ id: 'juego-1', name: 'Juego', appId: 10 }, t0 + 120000);
  playLog.close(t0 + 120000);
  const r = new Respaldo({ dataDir: dir, playLog });
  const hecho = r.hacer();
  assert.ok(hecho, 'tiene que hacer el respaldo');
  assert.deepStrictEqual(fs.readdirSync(hecho).sort(), ['config.json', 'estadisticas.db']);
  // La copia se puede abrir y tiene la sesión
  const copia = new PlayLog(path.join(hecho, 'estadisticas.db'));
  abiertas.push(copia);
  assert.strictEqual(copia.db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 1);
});

test('una vez por día: el segundo del mismo día no hace nada', (t) => {
  const { dir, playLog } = carpeta(t);
  const r = new Respaldo({ dataDir: dir, playLog });
  const now = Date.now();
  assert.ok(r.hacer(now));
  assert.strictEqual(r.hacer(now + 1000), null);
  assert.strictEqual(r.lista().length, 1);
  assert.strictEqual(r.lista()[0].fecha, hoy(now));
});

test('deja solo los últimos 7 y borra los que quedaron a medias', (t) => {
  const { dir, playLog } = carpeta(t);
  const r = new Respaldo({ dataDir: dir, playLog });
  fs.mkdirSync(path.join(r.dir, '2020-01-01.tmp'), { recursive: true }); // (la app se cerró copiando)
  const now = Date.now();
  for (let i = 9; i >= 0; i--) r.hacer(now - i * DIA);
  const fechas = r.lista().map((x) => x.fecha);
  assert.strictEqual(fechas.length, 7);
  assert.strictEqual(fechas[0], hoy(now));
  assert.strictEqual(fechas[6], hoy(now - 6 * DIA));
  assert.ok(!fs.readdirSync(r.dir).some((n) => n.endsWith('.tmp')));
});
