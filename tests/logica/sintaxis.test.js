// Que main.js, los preload y src/ se puedan leer (sin abrir la app): un error de escritura en main.js hace que la app no
// abra, y las otras pruebas no lo notan porque leen main.js como texto (pasó con un comentario que quedó partido).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..', '..');
const archivos = ['main.js', 'preload.js', 'overlay-preload.js', 'barra-preload.js', ...fs.readdirSync(path.join(RAIZ, 'src')).filter((f) => f.endsWith('.js')).map((f) => `src/${f}`)];

test('main.js, los preload y src/ no tienen errores de escritura', () => {
  for (const f of archivos) {
    const p = path.join(RAIZ, f);
    if (!fs.existsSync(p)) continue;
    assert.doesNotThrow(() => new vm.Script(`(function (exports, require, module, __filename, __dirname) {${fs.readFileSync(p, 'utf8')}\n})`, { filename: f }), `${f} tiene un error de escritura`);
  }
});
