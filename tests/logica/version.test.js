// Aviso de versión nueva y Novedades (src/version.js): con GitHub falso
const test = require('node:test');
const assert = require('node:assert');
const { Versiones, esMasNueva } = require('../../src/version');

const DIA = 86400000;
function config(data = {}) {
  return { data: { ...data }, guardadas: 0, save() { this.guardadas++; } };
}

test('esMasNueva compara número por número (1.10 es más nueva que 1.9)', () => {
  assert.strictEqual(esMasNueva('v1.10.0', '1.9.3'), true);
  assert.strictEqual(esMasNueva('2.0.0', '2.0.0'), false);
  assert.strictEqual(esMasNueva('1.4.0', 'v1.4.1'), false);
  assert.strictEqual(esMasNueva('2.0', '1.99.99'), true);
});

test('avisa una sola vez por versión y no pregunta de nuevo hasta el otro día', async () => {
  const c = config();
  const avisos = [];
  let preguntas = 0;
  const v = new Versiones({
    actual: '1.4.0',
    config: c,
    pedir: async () => (preguntas++, { tag_name: 'v2.0.0', html_url: 'https://github.com/x/y/releases/tag/v2.0.0' }),
    avisar: (n) => avisos.push(n.version),
  });
  const t0 = Date.now();
  assert.deepStrictEqual(await v.revisar(t0), { version: '2.0.0', url: 'https://github.com/x/y/releases/tag/v2.0.0' });
  await v.revisar(t0 + 3600000); // (mismo día: no pregunta)
  await v.revisar(t0 + DIA + 1); // otro día: pregunta, pero ya avisó de esa versión
  assert.strictEqual(preguntas, 2);
  assert.deepStrictEqual(avisos, ['2.0.0']);
});

test('con la misma versión o una más vieja publicada no hay nada; si GitHub falla, tampoco', async () => {
  const c = config();
  const v = new Versiones({ actual: '1.4.0', config: c, pedir: async () => ({ tag_name: 'v1.0.0' }) });
  assert.strictEqual(await v.revisar(), null);
  const mal = new Versiones({ actual: '1.4.0', config: config(), pedir: async () => { throw new Error('sin internet'); } });
  assert.strictEqual(await mal.revisar(), null);
});

test('Novedades: solo al abrir una versión nueva (no la primera vez que se instala)', async () => {
  const c = config();
  const pedidas = [];
  const pedir = async (url) => (pedidas.push(url), { body: '- Logros en Jugando a\n- Renombrar juegos', html_url: 'u' });
  assert.strictEqual(await new Versiones({ actual: '1.4.0', config: c, pedir }).novedades(), null); // primera instalación
  assert.strictEqual(await new Versiones({ actual: '1.4.0', config: c, pedir }).novedades(), null); // la misma
  const n = await new Versiones({ actual: '2.0.0', config: c, pedir }).novedades();
  assert.deepStrictEqual(n, { version: '2.0.0', notas: '- Logros en Jugando a\n- Renombrar juegos', url: 'u' });
  assert.ok(pedidas[0].endsWith('/releases/tags/v2.0.0'));
  assert.strictEqual(await new Versiones({ actual: '2.0.0', config: c, pedir }).novedades(), null); // ya se mostró
  // Desde la 1.4.0 (no guardaba lastVersion) con juegos: es una actualización, sí salen
  const vieja = config({ games: [{ id: 'steam-1' }] });
  assert.strictEqual((await new Versiones({ actual: '2.0.0', config: vieja, pedir }).novedades()).version, '2.0.0');
});
