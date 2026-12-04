// Contador de horas propio: guarda cada sesión de juego en una base de datos (estadisticas.db) y arma el resumen.
// Cuenta desde que existe esta función: los juegos de Steam aunque se abran por fuera (mientras NostalHub esté
// abierta) y los demás cuando se abren desde NostalHub. Mide tiempo con el juego abierto.

const MAX_GAP_MS = 3 * 60 * 1000; // si pasó más que esto entre revisiones, el PC estuvo suspendido: corta la sesión
const MIN_SESSION_MS = 30 * 1000; // abrir y cerrar al tiro no cuenta

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const DAYS_LONG = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DAY_MS = 86400000;
const MONTHS_LONG = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

class PlayLog {
  constructor(file, log = () => {}) {
    this.log = log;
    this.cur = null; // { id, gameId, startedAt }
    this.lastTick = 0;
    try {
      const { DatabaseSync } = require('node:sqlite');
      this.db = new DatabaseSync(file);
      this.db.exec(`CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY,
        game_id TEXT NOT NULL,
        game_name TEXT NOT NULL,
        app_id TEXT,
        started_at INTEGER NOT NULL,
        ended_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS sessions_ended ON sessions (ended_at);
      CREATE TABLE IF NOT EXISTS achievements (
        game_id TEXT NOT NULL,
        ach_id TEXT NOT NULL,
        game_name TEXT,
        name TEXT,
        icon TEXT,
        percent REAL,
        unlocked_at INTEGER NOT NULL,
        PRIMARY KEY (game_id, ach_id)
      );
      CREATE INDEX IF NOT EXISTS achievements_unlocked ON achievements (unlocked_at);
      CREATE TABLE IF NOT EXISTS ach_games (game_id TEXT PRIMARY KEY, done INTEGER, total INTEGER, synced_at INTEGER);`);
      // Desde qué consola de NostalHub se abrió el juego (wii, ps2…; vacío si se abrió por fuera o antes de la 2.0)
      if (!this.db.prepare('SELECT name FROM pragma_table_info(?) WHERE name = ?').get('sessions', 'console')) this.db.exec('ALTER TABLE sessions ADD COLUMN console TEXT');
    } catch (e) {
      this.db = null;
      this.log(`no se pudo abrir la base de datos de horas: ${e.message}`);
    }
  }

  // Se llama cada ciertos segundos con el juego abierto ahora (o null)
  tick(game, now = Date.now()) {
    if (!this.db) return;
    const slept = this.lastTick && now - this.lastTick > MAX_GAP_MS;
    if (this.cur && (slept || !game || game.id !== this.cur.gameId)) this.close(slept ? this.lastTick : now);
    if (game && !this.cur) {
      const r = this.db
        .prepare('INSERT INTO sessions (game_id, game_name, app_id, started_at, ended_at, console) VALUES (?, ?, ?, ?, ?, ?)')
        .run(game.id, game.customName || game.name, game.appId ? String(game.appId) : null, now, now, game.console || null);
      this.cur = { id: Number(r.lastInsertRowid), gameId: game.id, startedAt: now };
    } else if (this.cur) {
      this.db.prepare('UPDATE sessions SET ended_at = ? WHERE id = ?').run(now, this.cur.id); // si la app se cae, se pierden segundos, no la sesión
    }
    this.lastTick = now;
  }

  // Copia completa de la base en `file` (que no debe existir), aunque esté abierta: para src/respaldo.js
  copiar(file) {
    if (!this.db) throw new Error('la base de horas no está abierta');
    this.db.exec(`VACUUM INTO '${String(file).replace(/'/g, "''")}'`);
  }

  close(at = Date.now()) {
    if (!this.db || !this.cur) return;
    if (at - this.cur.startedAt < MIN_SESSION_MS) this.db.prepare('DELETE FROM sessions WHERE id = ?').run(this.cur.id);
    else this.db.prepare('UPDATE sessions SET ended_at = ? WHERE id = ?').run(at, this.cur.id);
    this.cur = null;
  }

  // Lo jugado de cada juego (contado por NostalHub): Map(id del juego → { ms, last }). Incluye la sesión que va en curso.
  totals() {
    const out = new Map();
    if (!this.db) return out;
    try {
      for (const r of this.db.prepare('SELECT game_id, SUM(ended_at - started_at) AS ms, MAX(ended_at) AS last FROM sessions GROUP BY game_id').all()) out.set(r.game_id, { ms: Number(r.ms) || 0, last: Number(r.last) || 0 });
    } catch (e) {
      this.log(`no se pudieron leer las horas por juego: ${e.message}`);
    }
    return out;
  }

  dispose() {
    this.close();
    if (this.db) this.db.close();
    this.db = null;
  }

  // Desde y hasta del período, sus barras y su título. offset: 0 = el actual, -1 = el anterior…
  period(range, offset, first, now = new Date()) {
    const y = now.getFullYear();
    const m = now.getMonth();
    const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const sameDay = (a, b) => day(a).getTime() === day(b).getTime();
    if (range === 'year') {
      const yr = y + offset;
      const buckets = MONTHS.map((label, i) => ({ label, title: `${MONTHS_LONG[i]} ${yr}`, from: new Date(yr, i, 1), to: new Date(yr, i + 1, 1), now: yr === y && i === m }));
      return { from: new Date(yr, 0, 1), to: new Date(yr + 1, 0, 1), title: String(yr), words: offset === 0 ? 'este año' : `en ${yr}`, buckets };
    }
    if (range === 'month') {
      const from = new Date(y, m + offset, 1);
      const to = new Date(y, m + offset + 1, 1);
      const count = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
      const name = `${MONTHS_LONG[from.getMonth()]} ${from.getFullYear()}`;
      const buckets = Array.from({ length: count }, (_, i) => {
        const a = new Date(from.getFullYear(), from.getMonth(), i + 1);
        return { label: String(i + 1), title: `${DAYS[a.getDay()]} ${i + 1} de ${MONTHS_LONG[a.getMonth()].toLowerCase()}`, from: a, to: new Date(from.getFullYear(), from.getMonth(), i + 2), now: sameDay(a, now) };
      });
      return { from, to, title: name, words: offset === 0 ? 'este mes' : `en ${name.toLowerCase()}`, buckets };
    }
    if (range === 'all') {
      const start = first ? new Date(first) : now;
      const months = (y - start.getFullYear()) * 12 + m - start.getMonth() + 1;
      // Con más de 2 años de datos, una barra por año
      if (months > 24) {
        const buckets = [];
        for (let yr = start.getFullYear(); yr <= y; yr++) buckets.push({ label: String(yr), title: String(yr), from: new Date(yr, 0, 1), to: new Date(yr + 1, 0, 1), now: yr === y });
        return { from: buckets[0].from, to: new Date(y + 1, 0, 1), title: 'Todo', words: 'en total', buckets };
      }
      const buckets = Array.from({ length: months }, (_, i) => {
        const a = new Date(start.getFullYear(), start.getMonth() + i, 1);
        return { label: MONTHS[a.getMonth()], title: `${MONTHS_LONG[a.getMonth()]} ${a.getFullYear()}`, from: a, to: new Date(a.getFullYear(), a.getMonth() + 1, 1), now: a.getFullYear() === y && a.getMonth() === m };
      });
      return { from: buckets[0].from, to: new Date(y, m + 1, 1), title: 'Todo', words: 'en total', buckets };
    }
    // Semana de lunes a domingo
    const dow = (now.getDay() + 6) % 7;
    const from = new Date(y, m, now.getDate() - dow + 7 * offset);
    const to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 7);
    const last = new Date(to.getFullYear(), to.getMonth(), to.getDate() - 1);
    const buckets = Array.from({ length: 7 }, (_, i) => {
      const a = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
      return { label: DAYS[a.getDay()], title: `${DAYS[a.getDay()]} ${a.getDate()} de ${MONTHS_LONG[a.getMonth()].toLowerCase()}`, from: a, to: new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1), now: sameDay(a, now) };
    });
    const dates = `${from.getDate()} ${MONTHS[from.getMonth()]} – ${last.getDate()} ${MONTHS[last.getMonth()]} ${last.getFullYear()}`;
    return {
      from,
      to,
      title: offset === 0 ? 'Esta semana' : offset === -1 ? 'La semana pasada' : dates,
      words: offset === 0 ? 'esta semana' : offset === -1 ? 'la semana pasada' : `del ${dates}`,
      buckets,
    };
  }

  // ---------- Logros (para el Resumen: cuántos sacaste cada día y cada semana) ----------
  // Steam y RetroAchievements dan la fecha de cada logro ganado; se guardan aquí para poder contarlos por día sin volver a
  // preguntarle a nadie. game: { id, name }; res: lo que devuelve steamweb / retroachievements ({ status, list, done, total })
  saveAchievements(game, res, now = Date.now()) {
    if (!this.db || !game || !res || res.status !== 'ok') return 0;
    let n = 0;
    try {
      const ins = this.db.prepare(`INSERT INTO achievements (game_id, ach_id, game_name, name, icon, percent, unlocked_at) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(game_id, ach_id) DO UPDATE SET game_name = excluded.game_name, name = excluded.name, icon = excluded.icon, percent = excluded.percent, unlocked_at = excluded.unlocked_at`);
      const list = res.list || [];
      this.db.exec('BEGIN');
      for (const a of list) {
        if (!a.done || !a.unlockTime) continue;
        ins.run(String(game.id), String(a.id), String(game.customName || game.name || ''), String(a.name || ''), a.icon || null, a.percent == null ? null : Number(a.percent), Number(a.unlockTime));
        n++;
      }
      const done = res.done != null ? Number(res.done) : list.filter((a) => a.done).length;
      const total = res.total != null ? Number(res.total) : list.length;
      this.db
        .prepare('INSERT INTO ach_games (game_id, done, total, synced_at) VALUES (?, ?, ?, ?) ON CONFLICT(game_id) DO UPDATE SET done = excluded.done, total = excluded.total, synced_at = excluded.synced_at')
        .run(String(game.id), done, total, now);
      this.db.exec('COMMIT');
    } catch (e) {
      try {
        this.db.exec('ROLLBACK');
      } catch {}
      this.log(`no se pudieron guardar los logros de ${game.name}: ${e.message}`);
      return 0;
    }
    return n;
  }
  // Cuándo se guardaron por última vez los logros de un juego (0 = nunca)
  achSyncedAt(gameId) {
    if (!this.db) return 0;
    const r = this.db.prepare('SELECT synced_at AS t FROM ach_games WHERE game_id = ?').get(String(gameId));
    return (r && Number(r.t)) || 0;
  }

  // Sesiones que tocan [a, b)
  rowsBetween(a, b) {
    return this.db.prepare('SELECT * FROM sessions WHERE ended_at > ? AND started_at < ? ORDER BY started_at').all(a, b);
  }

  // Racha: cuántos días seguidos jugaste hasta hoy (si hoy todavía no, hasta ayer) y los últimos 7 días (del más viejo a hoy)
  streak(nowMs = Date.now()) {
    const now = new Date(nowMs);
    const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const since = day0(new Date(nowMs - 400 * DAY_MS)).getTime();
    const played = new Set();
    for (const r of this.db.prepare('SELECT started_at, ended_at FROM sessions WHERE ended_at > ?').all(since)) {
      for (let d = day0(new Date(Math.max(r.started_at, since))); d.getTime() < r.ended_at; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) played.add(key(d));
    }
    const ago = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
    const last7 = Array.from({ length: 7 }, (_, i) => played.has(key(ago(6 - i))));
    let n = 0;
    let i = played.has(key(ago(0))) ? 0 : 1;
    while (played.has(key(ago(i)))) n++, i++;
    return { days: n, today: played.has(key(ago(0))), last7 };
  }

  // Resumen de un período. Las sesiones que cruzan el borde (medianoche, fin de mes…) se reparten.
  stats(rangeArg, offsetArg, nowMs = Date.now()) {
    if (!this.db) return { ok: false };
    const now = new Date(nowMs);
    const range = ['week', 'month', 'year', 'all'].includes(rangeArg) ? rangeArg : 'week';
    const offset = range === 'all' ? 0 : Math.min(0, Math.trunc(Number(offsetArg)) || 0);
    const first = this.db.prepare('SELECT MIN(started_at) AS t FROM sessions').get().t;
    const p = this.period(range, offset, first, now);
    const from = p.from.getTime();
    const to = p.to.getTime();
    const rows = this.rowsBetween(from, to);
    const overlap = (r, a, b) => Math.max(0, Math.min(r.ended_at, b) - Math.max(r.started_at, a));
    const sec = (ms) => Math.round(ms / 1000);
    const byGame = new Map();
    const days = new Set();
    const heat = Array.from({ length: 7 }, () => Array(24).fill(0)); // [lunes..domingo][hora]
    const byConsole = new Map(); // consola de NostalHub → ms
    let total = 0;
    let longest = null;
    for (const r of rows) {
      const ms = overlap(r, from, to);
      if (!ms) continue;
      total += ms;
      const g = byGame.get(r.game_id) || { id: r.game_id, name: r.game_name, ms: 0, sessions: 0, last: 0 };
      g.ms += ms;
      g.sessions += 1;
      g.name = r.game_name; // el nombre más reciente
      g.last = Math.max(g.last, Math.min(r.ended_at, to));
      if (r.console) byConsole.set(r.console, (byConsole.get(r.console) || 0) + ms);
      byGame.set(r.game_id, g);
      if (!longest || ms > longest.ms) longest = { id: r.game_id, name: r.game_name, ms, at: Math.max(r.started_at, from) };
      const end = Math.min(r.ended_at, to);
      for (let d = new Date(Math.max(r.started_at, from)); d.getTime() < end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
      // A qué hora: se reparte por hora del reloj
      for (let t = Math.max(r.started_at, from); t < end; ) {
        const d = new Date(t);
        const next = Math.min(end, new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + 1).getTime());
        heat[(d.getDay() + 6) % 7][d.getHours()] += next - t;
        t = next;
      }
    }
    // El período anterior (para comparar)
    let prev = null;
    if (range !== 'all') {
      const q = this.period(range, offset - 1, first, now);
      const a = q.from.getTime();
      const b = q.to.getTime();
      const prevRows = this.rowsBetween(a, b);
      const prevGames = new Map();
      let prevTotal = 0;
      for (const r of prevRows) {
        const ms = overlap(r, a, b);
        prevTotal += ms;
        prevGames.set(r.game_id, (prevGames.get(r.game_id) || 0) + ms);
      }
      prev = {
        totalSec: sec(prevTotal),
        games: prevGames,
        buckets: q.buckets.map((x) => sec(prevRows.reduce((n, r) => n + overlap(r, x.from.getTime(), x.to.getTime()), 0))),
        achievements: this.db.prepare('SELECT COUNT(*) AS n FROM achievements WHERE unlocked_at >= ? AND unlocked_at < ?').get(a, b).n,
      };
    }
    // Hora favorita y día de la semana favorito
    const hours = Array.from({ length: 24 }, (_, h) => heat.reduce((n, row) => n + row[h], 0));
    const weekdays = heat.map((row) => row.reduce((n, v) => n + v, 0));
    const peakHour = total ? hours.indexOf(Math.max(...hours)) : null;
    const bestDay = total ? weekdays.indexOf(Math.max(...weekdays)) : null;
    // Logros del período
    const achFrom = range === 'all' ? 0 : from; // en "Todo", también los logros de antes de que NostalHub contara horas
    const achRows = this.db.prepare('SELECT * FROM achievements WHERE unlocked_at >= ? AND unlocked_at < ? ORDER BY unlocked_at').all(achFrom, to);
    const tier = (pct) => (pct == null ? 'bronce' : pct < 10 ? 'oro' : pct < 35 ? 'plata' : 'bronce');
    const achievements = achRows.map((a) => ({ gameId: a.game_id, game: a.game_name, id: a.ach_id, name: a.name, icon: a.icon, percent: a.percent, tier: tier(a.percent), at: Number(a.unlocked_at) }));
    const tiers = { oro: 0, plata: 0, bronce: 0 };
    achievements.forEach((a) => tiers[a.tier]++);
    const achByGame = new Map();
    achievements.forEach((a) => achByGame.set(a.gameId, (achByGame.get(a.gameId) || 0) + 1));
    const completed = this.db
      .prepare(`SELECT a.game_id AS id, MAX(a.game_name) AS name, MAX(a.unlocked_at) AS at FROM achievements a JOIN ach_games g ON g.game_id = a.game_id
        WHERE g.total > 0 AND g.done >= g.total GROUP BY a.game_id HAVING MAX(a.unlocked_at) >= ? AND MAX(a.unlocked_at) < ?`)
      .all(achFrom, to)
      .map((c) => ({ id: c.id, name: c.name, at: Number(c.at) }));
    // Logros por semana: las 10 semanas que terminan con la del final del período
    const endDay = new Date(Math.min(to, nowMs + DAY_MS) - 1);
    const monday = new Date(endDay.getFullYear(), endDay.getMonth(), endDay.getDate() - ((endDay.getDay() + 6) % 7));
    const achWeeks = Array.from({ length: 10 }, (_, i) => {
      const a = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - 7 * (9 - i));
      const b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 7);
      return { from: a.getTime(), count: this.db.prepare('SELECT COUNT(*) AS n FROM achievements WHERE unlocked_at >= ? AND unlocked_at < ?').get(a.getTime(), b.getTime()).n, now: nowMs >= a.getTime() && nowMs < b.getTime() };
    });
    const top = [...byGame.values()].sort((a, b) => b.ms - a.ms);
    return {
      ok: true,
      range,
      offset,
      title: p.title,
      words: p.words,
      from,
      to,
      canPrev: range !== 'all' && first != null && from > first,
      canNext: range !== 'all' && offset < 0,
      hasAny: first != null,
      totalSec: sec(total),
      prevTotalSec: prev ? prev.totalSec : null,
      sessions: rows.length,
      games: top.length,
      days: days.size,
      longest: longest && { id: longest.id, name: longest.name, sec: sec(longest.ms), at: longest.at },
      top: top.slice(0, 100).map((g) => ({ id: g.id, name: g.name, sec: sec(g.ms), sessions: g.sessions, last: g.last, prevSec: prev ? sec(prev.games.get(g.id) || 0) : null, achievements: achByGame.get(g.id) || 0 })),
      buckets: p.buckets.map((b, i) => ({
        label: b.label,
        title: b.title,
        now: !!b.now,
        from: b.from.getTime(),
        to: b.to.getTime(),
        sec: sec(rows.reduce((n, r) => n + overlap(r, b.from.getTime(), b.to.getTime()), 0)),
        prevSec: prev && prev.buckets.length === p.buckets.length ? prev.buckets[i] : null,
        achievements: achievements.filter((a) => a.at >= b.from.getTime() && a.at < b.to.getTime()).length,
      })),
      heat: heat.map((row) => row.map(sec)),
      consoles: [...byConsole].map(([id, ms]) => ({ id, sec: sec(ms) })).sort((a, b) => b.sec - a.sec),
      peakHour,
      bestDay: bestDay == null ? null : { day: DAYS_LONG[(bestDay + 1) % 7], sec: sec(weekdays[bestDay]) },
      streak: this.streak(nowMs),
      achievements: achievements.slice(-500),
      achCount: achievements.length,
      achPrevCount: prev ? prev.achievements : null,
      achGames: achByGame.size,
      tiers,
      completed,
      achWeeks,
    };
  }

  // Historial: 7 días con sus sesiones, del más nuevo al más viejo. offset 0 = los últimos 7 (hasta hoy), -1 = los 7 de
  // antes… (siempre 7 filas: con semanas de lunes a domingo, un lunes se veía un solo día)
  history(offsetArg, nowMs = Date.now()) {
    if (!this.db) return { ok: false };
    const now = new Date(nowMs);
    const offset = Math.min(0, Math.trunc(Number(offsetArg)) || 0);
    const first = this.db.prepare('SELECT MIN(started_at) AS t FROM sessions').get().t;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dia = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
    const buckets = Array.from({ length: 7 }, (_, i) => ({ from: dia(offset * 7 - i), to: dia(offset * 7 - i + 1) })); // del más nuevo al más viejo
    const viejo = buckets[6].from;
    const nuevo = buckets[0].from;
    const title = offset === 0 ? 'Los últimos 7 días' : `${viejo.getDate()} ${MONTHS[viejo.getMonth()]} – ${nuevo.getDate()} ${MONTHS[nuevo.getMonth()]} ${nuevo.getFullYear()}`;
    const achStmt = this.db.prepare('SELECT COUNT(*) AS n FROM achievements WHERE game_id = ? AND unlocked_at >= ? AND unlocked_at < ?');
    const dayAch = this.db.prepare('SELECT COUNT(*) AS n FROM achievements WHERE unlocked_at >= ? AND unlocked_at < ?');
    const days = buckets.map((b) => {
        const a = b.from.getTime();
        const z = b.to.getTime();
        const diff = Math.round((today - a) / DAY_MS);
        const sessions = this.rowsBetween(a, z).map((r) => ({
          gameId: r.game_id,
          name: r.game_name,
          start: Math.max(r.started_at, a),
          end: Math.min(r.ended_at, z),
          achievements: achStmt.get(r.game_id, r.started_at, r.ended_at + 60000).n,
        }));
        const d = b.from;
        return {
          from: a,
          label: diff === 0 ? 'Hoy' : diff === 1 ? 'Ayer' : DAYS_LONG[d.getDay()],
          date: `${DAYS[d.getDay()].toLowerCase()} ${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}`,
          long: `${DAYS_LONG[d.getDay()].toLowerCase()} ${d.getDate()} de ${MONTHS_LONG[d.getMonth()].toLowerCase()}`,
          today: diff === 0,
          sec: Math.round(sessions.reduce((n, s) => n + (s.end - s.start), 0) / 1000),
          games: new Set(sessions.map((s) => s.gameId)).size,
          achievements: dayAch.get(a, z).n,
          sessions,
        };
      });
    return { ok: true, offset, title, canPrev: first != null && viejo.getTime() > first, canNext: offset < 0, now: nowMs, days };
  }

  // Ficha de un juego: todo lo que contó NostalHub, sus horas por mes (los últimos 12), sus últimas sesiones y sus logros
  gameHistory(gameId, nowMs = Date.now()) {
    if (!this.db) return { ok: false };
    const id = String(gameId);
    const now = new Date(nowMs);
    const all = this.db.prepare('SELECT COUNT(*) AS n, SUM(ended_at - started_at) AS ms, MIN(started_at) AS first, MAX(ended_at) AS last FROM sessions WHERE game_id = ?').get(id);
    const months = Array.from({ length: 12 }, (_, i) => {
      const a = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      const b = new Date(a.getFullYear(), a.getMonth() + 1, 1);
      const ms = this.db.prepare('SELECT SUM(MIN(ended_at, ?) - MAX(started_at, ?)) AS ms FROM sessions WHERE game_id = ? AND ended_at > ? AND started_at < ?').get(b.getTime(), a.getTime(), id, a.getTime(), b.getTime()).ms;
      return { label: `${MONTHS[a.getMonth()]} ${a.getFullYear()}`, sec: Math.round((Number(ms) || 0) / 1000) };
    });
    const recent = this.db.prepare('SELECT started_at, ended_at FROM sessions WHERE game_id = ? ORDER BY started_at DESC LIMIT 5').all(id).map((r) => ({ start: r.started_at, end: r.ended_at }));
    const ach = this.db.prepare('SELECT done, total FROM ach_games WHERE game_id = ?').get(id);
    return {
      ok: true,
      id,
      totalSec: Math.round((Number(all.ms) || 0) / 1000),
      sessions: Number(all.n) || 0,
      first: all.first == null ? null : Number(all.first),
      last: all.last == null ? null : Number(all.last),
      months,
      recent,
      achDone: ach ? ach.done : null,
      achTotal: ach ? ach.total : null,
    };
  }
}

module.exports = { PlayLog };
