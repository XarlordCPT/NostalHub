// Aviso de versión nueva y "Novedades".
// - Una vez al día se pregunta a GitHub cuál es la última versión publicada (los Releases del repositorio; sin cuenta ni
//   clave). Si es más nueva que esta: un aviso y la opción "Descargar NostalHub X" en Ajustes → General, que abre la página
//   del Release en el navegador. NostalHub nunca descarga ni instala nada sola.
// - Al abrir una versión nueva (instalaste encima): "Novedades", con las notas de su Release en GitHub. La primera vez que
//   se instala no sale nada.
// Lo que se recuerda va en config.json: update ({ version, url }), updateCheckedAt, updateNotified y lastVersion.

const REPO = 'XarlordCPT/NostalHub';
const API = `https://api.github.com/repos/${REPO}/releases`;
const DIA_MS = 24 * 3600 * 1000;
const REVISAR_MS = 6 * 3600 * 1000; // la app puede quedar abierta días: cada tanto se ve si ya pasó un día
const PRIMERO_MS = 60 * 1000; // la primera, un rato después de abrir

// "v1.10.2" → [1, 10, 2]
function partes(v) {
  return String(v || '')
    .trim()
    .replace(/^v/i, '')
    .split(/[.-]/)
    .slice(0, 3)
    .map((n) => parseInt(n, 10) || 0);
}
// ¿a es más nueva que b?
function esMasNueva(a, b) {
  const x = partes(a);
  const y = partes(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

async function pedirGitHub(url) {
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'NostalHub' } });
  if (!res.ok) throw new Error(`GitHub respondió ${res.status}`);
  return res.json();
}

class Versiones {
  // actual: app.getVersion(). avisar({ version, url }): una vez por versión nueva. pedir(url): para las pruebas.
  constructor({ actual, config, log = () => {}, pedir = pedirGitHub, avisar = () => {} }) {
    this.actual = actual;
    this.config = config;
    this.log = log;
    this.pedir = pedir;
    this.avisar = avisar;
    this.timers = [];
  }

  // La versión que hay para descargar ({ version, url }), o null
  nueva() {
    const u = this.config.data.update;
    return u && u.version && esMasNueva(u.version, this.actual) ? u : null;
  }

  async revisar(now = Date.now(), forzar = false) {
    const d = this.config.data;
    if (!forzar && d.updateCheckedAt && now - d.updateCheckedAt < DIA_MS) return this.nueva();
    try {
      const r = await this.pedir(`${API}/latest`);
      d.updateCheckedAt = now;
      d.update = r && r.tag_name ? { version: String(r.tag_name).replace(/^v/i, ''), url: r.html_url || `https://github.com/${REPO}/releases` } : null;
      this.config.save();
    } catch (e) {
      this.log(`no se pudo revisar si hay versión nueva: ${e.message}`);
      return this.nueva();
    }
    const n = this.nueva();
    if (n && d.updateNotified !== n.version) {
      d.updateNotified = n.version;
      this.config.save();
      this.avisar(n);
    }
    return n;
  }

  // ¿Se abrió una versión nueva? → { version, notas, url } una sola vez; null si es la misma o la primera instalación.
  // Las versiones de antes de la 2.0 no guardaban lastVersion: si ya hay juegos en config.json, es una actualización.
  async novedades() {
    const d = this.config.data;
    const antes = d.lastVersion || ((d.games || []).length ? 'anterior' : null);
    if (antes === this.actual) return null;
    d.lastVersion = this.actual;
    this.config.save();
    if (!antes) return null;
    try {
      const r = await this.pedir(`${API}/tags/v${this.actual}`);
      return { version: this.actual, notas: String((r && r.body) || '').trim(), url: (r && r.html_url) || null };
    } catch (e) {
      this.log(`no se pudieron leer las novedades: ${e.message}`);
      return { version: this.actual, notas: '', url: null };
    }
  }

  iniciar() {
    this.timers.push(setTimeout(() => this.revisar(), PRIMERO_MS));
    this.timers.push(setInterval(() => this.revisar(), REVISAR_MS));
    this.timers.forEach((t) => t.unref && t.unref());
  }

  detener() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }
}

module.exports = { Versiones, esMasNueva, REPO };
