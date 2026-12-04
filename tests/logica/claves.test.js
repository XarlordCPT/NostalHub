// Claves cifradas (src/claves.js) con un cifrador de mentira (el de verdad es el de Windows, por Electron)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const claves = require('../../src/claves');
const { SteamWeb } = require('../../src/steamweb');

// "Cifra" dándolo vuelta y en base64: basta para ver que el archivo no queda en texto
const MENTIRA = {
  disponible: () => true,
  cifrar: (t) => Buffer.from(Buffer.from(String(t), 'utf8').reverse().toString('base64'), 'utf8'),
  descifrar: (b) => Buffer.from(Buffer.from(b.toString('utf8'), 'base64')).reverse().toString('utf8'),
};
function carpeta(t, cifrador = MENTIRA) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nh-claves-'));
  claves.usar(cifrador);
  t.after(() => {
    claves.usar(null);
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return dir;
}
const CLAVE = '0123456789ABCDEF0123456789ABCDEF';

test('una clave pegada a mano se cifra y el .txt queda con su plantilla (sin la clave)', (t) => {
  const dir = carpeta(t);
  const f = path.join(dir, 'steam-api-key.txt');
  fs.writeFileSync(f, `# instrucciones\r\n${CLAVE}\r\n`);
  const opts = { tieneClave: (x) => x.includes(CLAVE.slice(0, 8)), plantilla: '# instrucciones\r\n' };
  assert.strictEqual(claves.leer(f, opts), `# instrucciones\r\n${CLAVE}\r\n`);
  assert.strictEqual(fs.readFileSync(f, 'utf8'), '# instrucciones\r\n');
  assert.ok(!fs.readFileSync(f + claves.SUFIJO, 'utf8').includes(CLAVE), 'el .cifrado no tiene la clave en texto');
  // La segunda vez sale de la cifrada
  assert.strictEqual(claves.leer(f, opts), `# instrucciones\r\n${CLAVE}\r\n`);
});

test('sin plantilla (los .json) el archivo normal se borra; escribir y borrar', (t) => {
  const dir = carpeta(t);
  const f = path.join(dir, 'spotify.json');
  fs.writeFileSync(f, '{"refreshToken":"secreto"}');
  assert.strictEqual(claves.leer(f), '{"refreshToken":"secreto"}');
  assert.ok(!fs.existsSync(f));
  claves.escribir(f, '{"refreshToken":"otro"}');
  assert.ok(!fs.existsSync(f));
  assert.strictEqual(claves.leer(f), '{"refreshToken":"otro"}');
  claves.borrar(f);
  assert.strictEqual(claves.leer(f), null);
  assert.deepStrictEqual(fs.readdirSync(dir), []);
});

test('si cifrar falla, el archivo normal se queda como estaba', (t) => {
  const dir = carpeta(t, { ...MENTIRA, cifrar: () => Buffer.from('roto') });
  const f = path.join(dir, 'discord.txt');
  fs.writeFileSync(f, 'client_secret=abc');
  const anotado = [];
  assert.strictEqual(claves.leer(f, { log: (m) => anotado.push(m) }), 'client_secret=abc');
  assert.strictEqual(fs.readFileSync(f, 'utf8'), 'client_secret=abc');
  assert.ok(!fs.existsSync(f + claves.SUFIJO));
  assert.match(anotado[0], /no se pudo cifrar discord\.txt/);
  assert.ok(!anotado[0].includes('abc'), 'el registro no tiene la clave');
});

test('antes de que la app esté lista (sin cifrado) se lee el texto, y la cifrada todavía no', (t) => {
  let listo = false;
  const dir = carpeta(t, { ...MENTIRA, disponible: () => listo });
  const f = path.join(dir, 'retroachievements.json');
  fs.writeFileSync(f, '{"user":"x"}');
  assert.strictEqual(claves.leer(f), '{"user":"x"}');
  assert.ok(fs.existsSync(f), 'sin cifrado no se toca');
  listo = true;
  assert.strictEqual(claves.leer(f), '{"user":"x"}');
  assert.ok(!fs.existsSync(f));
  listo = false;
  assert.strictEqual(claves.leer(f), '{"user":"x"}', 'ya leída: queda en memoria');
});

test('Steam: la clave guardada desde la app queda cifrada y se sigue leyendo', (t) => {
  const dir = carpeta(t);
  const steam = new SteamWeb(dir);
  steam.ensureKeyFile();
  assert.strictEqual(steam.key, null);
  fs.appendFileSync(steam.keyFile, CLAVE + '\r\n'); // pegada a mano, como dice el manual
  assert.strictEqual(steam.key, CLAVE);
  assert.ok(!fs.readFileSync(steam.keyFile, 'utf8').includes(CLAVE), 'el .txt ya no la tiene');
  assert.strictEqual(steam.key, CLAVE);
});
