// Resumen 2.0 (src/playlog.js): comparación con el período anterior, a qué hora juegas, racha, logros por día y por
// semana, historial de la semana y ficha de un juego. Con una fecha fija: jueves 12 de noviembre de 2026, 23:00.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { PlayLog } = require('../../src/playlog');
const { carpetaTemporal } = require('../ayuda/temporal');

const H = 3600 * 1000;
const AHORA = new Date(2026, 10, 12, 23, 0).getTime(); // jueves
const dia = (d, h = 0, m = 0) => new Date(2026, 10, d, h, m).getTime();

function nuevo(t) {
  let log = null;
  const dir = carpetaTemporal(t, () => log.dispose());
  log = new PlayLog(path.join(dir, 'estadisticas.db'));
  return log;
}
function sesion(log, id, name, a, b, consola = null) {
  log.db.prepare('INSERT INTO sessions (game_id, game_name, app_id, started_at, ended_at, console) VALUES (?, ?, ?, ?, ?, ?)').run(id, name, null, a, b, consola);
}
const logros = (lista) => ({ status: 'ok', list: lista, done: lista.filter((a) => a.done).length, total: lista.length });

test('comparación con la semana pasada, hora y día favoritos, sesión más larga', (t) => {
  const log = nuevo(t);
  sesion(log, 'a', 'Juego A', dia(11, 22), dia(11, 23, 30), 'wii'); // miércoles 22:00–23:30, desde la Wii
  sesion(log, 'b', 'Juego B', dia(12, 21), dia(12, 21, 30)); // jueves 21:00–21:30, abierto por fuera
  sesion(log, 'a', 'Juego A', dia(4, 20), dia(4, 21)); // la semana pasada
  const s = log.stats('week', 0, AHORA);
  assert.equal(s.totalSec, 2 * 3600);
  assert.equal(s.prevTotalSec, 3600);
  assert.equal(s.peakHour, 22);
  assert.deepEqual(s.bestDay, { day: 'Miércoles', sec: 1.5 * 3600 });
  assert.equal(s.longest.name, 'Juego A');
  assert.equal(s.buckets[2].sec, 1.5 * 3600); // miércoles
  assert.equal(s.buckets[2].prevSec, 3600); // el miércoles pasado
  assert.equal(s.heat[2][22], 3600); // miércoles a las 22
  assert.equal(s.heat[2][23], 1800);
  const a = s.top.find((g) => g.id === 'a');
  assert.equal(a.prevSec, 3600);
  assert.equal(a.sessions, 1);
  assert.deepEqual(s.consoles, [{ id: 'wii', sec: 1.5 * 3600 }]); // solo las que se abrieron desde una consola
});

test('la consola desde donde se abrió el juego se guarda en la sesión', (t) => {
  const log = nuevo(t);
  log.tick({ id: 'a', name: 'A', console: 'ps2' }, AHORA - 2 * 60000);
  log.tick({ id: 'a', name: 'A', console: 'ps2' }, AHORA - 60000);
  log.tick(null, AHORA);
  assert.equal(log.db.prepare('SELECT console FROM sessions').get().console, 'ps2');
});

test('racha: días seguidos hasta hoy (o hasta ayer si hoy no jugaste) y los últimos 7', (t) => {
  const log = nuevo(t);
  for (const d of [8, 9, 10, 11]) sesion(log, 'a', 'Juego A', dia(d, 20), dia(d, 21));
  let r = log.streak(AHORA);
  assert.equal(r.days, 4); // hoy (12) no ha jugado: cuenta hasta ayer
  assert.equal(r.today, false);
  assert.deepEqual(r.last7, [false, false, true, true, true, true, false]); // del 6 al 12
  sesion(log, 'a', 'Juego A', dia(12, 10), dia(12, 11));
  r = log.streak(AHORA);
  assert.equal(r.days, 5);
  assert.equal(r.today, true);
});

test('logros: se guardan con su fecha, se cuentan por día, por rareza, por semana y el juego al 100 %', (t) => {
  const log = nuevo(t);
  sesion(log, 'a', 'Juego A', dia(11, 20), dia(11, 23));
  log.saveAchievements({ id: 'a', name: 'Juego A' }, logros([
    { id: '1', name: 'Raro', done: true, unlockTime: dia(11, 21), percent: 4.5, icon: 'x.png' },
    { id: '2', name: 'Común', done: true, unlockTime: dia(11, 22), percent: 60 },
    { id: '3', name: 'Viejo', done: true, unlockTime: dia(1, 12), percent: 20 },
  ]), AHORA);
  log.saveAchievements({ id: 'b', name: 'Juego B' }, logros([{ id: '9', name: 'Pendiente', done: false, unlockTime: null }]), AHORA);
  const s = log.stats('week', 0, AHORA);
  assert.equal(s.achCount, 2);
  assert.equal(s.buckets[2].achievements, 2); // los dos del miércoles
  assert.deepEqual(s.tiers, { oro: 1, plata: 0, bronce: 1 });
  assert.deepEqual(s.completed.map((c) => c.id), ['a']); // 3 de 3: terminado esta semana
  assert.equal(s.achWeeks.length, 10);
  assert.equal(s.achWeeks[9].count, 2);
  assert.equal(s.achWeeks[9].now, true);
  assert.equal(s.top[0].achievements, 2);
  assert.ok(log.achSyncedAt('a') > 0);
  assert.equal(log.achSyncedAt('nunca'), 0);
  // Volver a guardar no los duplica
  log.saveAchievements({ id: 'a', name: 'Juego A' }, logros([{ id: '1', name: 'Raro', done: true, unlockTime: dia(11, 21), percent: 4.5 }]), AHORA);
  assert.equal(log.stats('week', 0, AHORA).achCount, 2);
});

test('historial: los últimos 7 días, del más nuevo al más viejo, con sus sesiones y logros', (t) => {
  const log = nuevo(t);
  sesion(log, 'a', 'Juego A', dia(11, 22), dia(11, 23));
  sesion(log, 'b', 'Juego B', dia(12, 15), dia(12, 16));
  log.saveAchievements({ id: 'a', name: 'Juego A' }, logros([{ id: '1', name: 'L', done: true, unlockTime: dia(11, 22, 30), percent: 50 }]), AHORA);
  const h = log.history(0, AHORA);
  assert.deepEqual(h.days.map((d) => d.label), ['Hoy', 'Ayer', 'Martes', 'Lunes', 'Domingo', 'Sábado', 'Viernes']); // los últimos 7 días
  assert.equal(h.days[1].sessions[0].achievements, 1);
  assert.equal(h.days[1].achievements, 1);
  assert.equal(h.days[0].sec, 3600);
  assert.equal(h.canNext, false);
});

test('ficha de un juego: total, primera vez, horas por mes y últimas sesiones', (t) => {
  const log = nuevo(t);
  sesion(log, 'a', 'Juego A', new Date(2026, 9, 3, 20).getTime(), new Date(2026, 9, 3, 22).getTime()); // octubre
  sesion(log, 'a', 'Juego A', dia(11, 22), dia(11, 23));
  const g = log.gameHistory('a', AHORA);
  assert.equal(g.totalSec, 3 * 3600);
  assert.equal(g.sessions, 2);
  assert.equal(g.months.length, 12);
  assert.equal(g.months[11].sec, 3600); // noviembre
  assert.equal(g.months[10].sec, 2 * 3600); // octubre
  assert.equal(g.recent[0].start, dia(11, 22));
});
