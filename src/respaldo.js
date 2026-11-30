// Respaldo automático de los datos que no se pueden recuperar: las horas (estadisticas.db) y la lista de juegos y opciones
// (config.json). Una vez al día, en cache\respaldos\<año-mes-día>\, guardando los últimos DIAS. Nunca copia las claves
// (steam-api-key.txt, discord.txt, retroachievements.json, spotify.json): solo esos dos archivos.
// La base se copia con VACUUM INTO (una copia completa y ordenada aunque la app la esté usando); se arma en una carpeta
// <fecha>.tmp y recién al terminar se renombra, así nunca queda un respaldo a medias con nombre de bueno.

const fs = require('fs');
const path = require('path');

const DIAS = 7;
const REVISAR_MS = 6 * 3600 * 1000; // cada cuánto se revisa si ya cambió el día (la app puede quedar abierta días)
const PRIMERO_MS = 30 * 1000; // el primero, un rato después de abrir (para no atrasar el arranque)
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n) => String(n).padStart(2, '0');
const hoy = (now) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

class Respaldo {
  // playLog: el de main.js (su base se copia con playLog.copiar). log(texto): para el registro de errores.
  constructor({ dataDir, playLog, dias = DIAS, log = () => {} }) {
    this.dataDir = dataDir;
    this.dir = path.join(dataDir, 'cache', 'respaldos');
    this.playLog = playLog;
    this.dias = dias;
    this.log = log;
    this.timers = [];
  }

  // Los respaldos que hay, del más nuevo al más viejo: [{ fecha, dir }]
  lista() {
    let nombres = [];
    try {
      nombres = fs.readdirSync(this.dir);
    } catch {
      return [];
    }
    return nombres
      .filter((n) => FECHA.test(n))
      .sort()
      .reverse()
      .map((fecha) => ({ fecha, dir: path.join(this.dir, fecha) }));
  }

  // Hace el respaldo de hoy si todavía no está. → la carpeta nueva, o null si ya estaba o no se pudo
  hacer(now = Date.now()) {
    const fecha = hoy(now);
    const final = path.join(this.dir, fecha);
    if (fs.existsSync(final)) return null;
    const tmp = `${final}.tmp`;
    try {
      fs.rmSync(tmp, { recursive: true, force: true }); // uno que quedó a medias (la app se cerró copiando)
      fs.mkdirSync(tmp, { recursive: true });
      const config = path.join(this.dataDir, 'config.json');
      if (fs.existsSync(config)) fs.copyFileSync(config, path.join(tmp, 'config.json'));
      if (this.playLog && this.playLog.db) this.playLog.copiar(path.join(tmp, 'estadisticas.db'));
      fs.renameSync(tmp, final);
    } catch (e) {
      this.log(`no se pudo hacer el respaldo: ${e.message}`);
      try {
        fs.rmSync(tmp, { recursive: true, force: true });
      } catch {}
      return null;
    }
    this.limpiar();
    return final;
  }

  // Borra los respaldos más viejos (deja los últimos `dias`) y los .tmp que quedaron de otros días
  limpiar() {
    for (const r of this.lista().slice(this.dias)) {
      try {
        fs.rmSync(r.dir, { recursive: true, force: true });
      } catch (e) {
        this.log(`no se pudo borrar el respaldo ${r.fecha}: ${e.message}`);
      }
    }
    try {
      for (const n of fs.readdirSync(this.dir)) if (n.endsWith('.tmp')) fs.rmSync(path.join(this.dir, n), { recursive: true, force: true });
    } catch {}
  }

  iniciar() {
    this.timers.push(setTimeout(() => this.hacer(), PRIMERO_MS));
    this.timers.push(setInterval(() => this.hacer(), REVISAR_MS));
    this.timers.forEach((t) => t.unref && t.unref());
  }

  detener() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }
}

module.exports = { Respaldo, hoy };
