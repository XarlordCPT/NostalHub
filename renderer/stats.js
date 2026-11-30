/* Resumen de horas (NostalHub 2.0): una pantalla que no es de ninguna consola, con 4 pestañas.
   - Resumen: el total y la comparación con el período anterior, racha, hora y día favoritos, sesión más larga, logros,
     horas por día (con el período anterior en contorno), a qué hora juegas (mapa de 7 × 24) y por consola.
   - Juegos: el ranking (ordenar con O) y la ficha del juego marcado (sus horas por mes y sus últimas sesiones).
   - Logros: cuántos sacaste, por rareza y por semana, y los de cada día.
   - Historial: los últimos 7 días como líneas de 24 horas con sus sesiones, y el diario del día marcado.
   Se abre desde el menú principal (botón Resumen o tecla R) o desde Ajustes → General. Los datos: src/playlog.js
   (api.getStats, getStatsHistory, getGameStats). Teclas: Q / E pestañas (L1 / R1), ← → semana, mes, año, todo, Z / C período
   anterior o siguiente (L2 / R2), ↑ ↓ elegir, O ordenar (△), Esc cerrar. */
(() => {
  const api = window.nostalhub || window.mockNostalHub;
  const stage = document.getElementById('stage');
  if (!api || !stage) return;
  const U = window.NostalHubUtil;
  const esc = U.escapeHtml;

  const RANGES = [
    ['week', 'Semana'],
    ['month', 'Mes'],
    ['year', 'Año'],
    ['all', 'Todo'],
  ];
  const TABS = [
    { id: 'resumen', label: 'Resumen', color: '#5ab8ff', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>' },
    { id: 'juegos', label: 'Juegos', color: '#7ad48a', icon: '<svg viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M14 4h36a12 12 0 0 1 11.6 9l2 9.6A9 9 0 0 1 48 29.4L44 25H20l-4 4.4A9 9 0 0 1 .4 22.6l2-9.6A12 12 0 0 1 14 4Z"/></svg>' },
    { id: 'logros', label: 'Logros', color: '#f0c04a', icon: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round"><path d="M14 6h20v12a10 10 0 0 1-20 0Z"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7M24 28v8M16 42h16"/></svg>' },
    { id: 'historial', label: 'Historial', color: '#c49bff', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>' },
  ];
  const ORDENES = [
    ['sec', 'Horas'],
    ['sessions', 'Sesiones'],
    ['last', 'Más reciente'],
    ['achievements', 'Logros'],
  ];
  const PIES = {
    resumen: [['← →', 'Semana, mes, año'], ['Z / C', 'Período anterior o siguiente'], ['Q / E', 'Pestañas'], ['Esc', 'Cerrar']],
    juegos: [['↑ ↓', 'Elegir juego'], ['O', 'Ordenar'], ['← →', 'Semana, mes, año'], ['Q / E', 'Pestañas'], ['Esc', 'Cerrar']],
    logros: [['← →', 'Semana, mes, año'], ['Z / C', 'Período anterior o siguiente'], ['Q / E', 'Pestañas'], ['Esc', 'Cerrar']],
    historial: [['↑ ↓', 'Elegir día'], ['Z / C', '7 días antes o después'], ['Q / E', 'Pestañas'], ['Esc', 'Cerrar']],
  };
  const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const COPA = '<svg viewBox="0 0 48 48"><path d="M14 6h20v12a10 10 0 0 1-20 0Z" fill="currentColor"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M21 28h6v8h-6zM16 36h16v6H16z" fill="currentColor"/></svg>';
  const REFRESH_MS = 30000;

  const box = document.createElement('section');
  box.id = 'stats';
  box.hidden = true;
  box.innerHTML = `
    <header class="st-top">
      <h1>Resumen</h1>
      <nav class="st-tabs"><kbd class="st-key">Q</kbd>${TABS.map((t, i) => `<button class="st-tab" data-i="${i}">${t.icon}<span>${t.label}</span><b class="st-cuenta" hidden></b></button>`).join('')}<kbd class="st-key">E</kbd><i class="st-raya"></i></nav>
      <div class="st-periodo">
        <div class="st-seg">${RANGES.map(([id, label]) => `<button data-r="${id}">${label}</button>`).join('')}</div>
        <div class="st-cuando"><button class="st-nav" data-d="-1" aria-label="Anterior">‹</button><span class="st-cuando-t"></span><button class="st-nav" data-d="1" aria-label="Siguiente">›</button></div>
      </div>
      <button class="st-x" aria-label="Cerrar"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M12 12l24 24M36 12 12 36"/></svg></button>
    </header>
    ${TABS.map((t) => `<section class="st-hoja" data-tab="${t.id}"></section>`).join('')}
    <footer class="st-pie"></footer>`;
  stage.appendChild(box);
  const $ = (s) => box.querySelector(s);
  const hoja = (id) => box.querySelector(`.st-hoja[data-tab="${id}"]`);

  let open = false;
  let tab = 0;
  let range = 'week';
  let offset = 0;
  let data = null;
  let hist = null;
  let histOffset = 0;
  let orden = 'sec';
  let gameSel = 0; // juego marcado (pestaña Juegos)
  let daySel = 0; // día marcado (pestaña Historial)
  let token = 0;
  let histToken = 0;
  let timer = null;
  let games = new Map(); // id → juego (para el arte)
  const fichas = new Map(); // id → ficha del juego (api.getGameStats)

  // ---------- Textos ----------
  function dur(sec) {
    if (sec > 0 && sec < 60) return 'Menos de 1 min';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (!h) return `${m} min`;
    return h >= 100 || !m ? `${h.toLocaleString('es-CL')} h` : `${h} h ${m} min`;
  }
  const corta = (sec) => (sec >= 3600 ? `${String(Math.round(sec / 360) / 10).replace('.', ',')} h` : `${Math.max(1, Math.round(sec / 60))} min`);
  const pad = (n) => String(n).padStart(2, '0');
  const hora = (ms) => {
    const d = new Date(ms);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const diaCorto = (ms) => {
    const d = new Date(ms);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const dif = Math.round((hoy - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    return dif === 0 ? 'Hoy' : dif === 1 ? 'Ayer' : `${DIAS[(d.getDay() + 6) % 7]} ${d.getDate()} ${MESES[d.getMonth()].toLowerCase()}`;
  };
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  // ---------- Arte de cada juego ----------
  function artOf(id) {
    const t = data && data.ok && data.top.find((g) => g.id === id);
    if (t && t.art) return t.art;
    const g = games.get(id);
    return g ? g.header || g.hero || (g.tileIsVideo ? null : g.tile) || g.cover || null : null;
  }
  // Un color propio de cada juego (para cuando no hay imagen)
  function colorOf(id) {
    let h = 0;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return `hsl(${h} 45% 42%)`;
  }
  const artStyle = (id) => {
    const a = artOf(id);
    return a ? `background-image:url('${esc(a)}');background-color:${colorOf(id)}` : `background:linear-gradient(135deg, ${colorOf(id)}, #1b2028)`;
  };
  const consola = (id) => (window.CONSOLES || []).find((c) => c.id === id) || { id, name: id, look: {} };

  // ---------- Arriba: pestañas y período ----------
  function paintHead() {
    const t = TABS[tab];
    box.style.setProperty('--st-acento', t.color);
    box.querySelectorAll('.st-tab').forEach((b, i) => b.classList.toggle('on', i === tab));
    const on = box.querySelector(`.st-tab[data-i="${tab}"]`);
    const raya = $('.st-raya');
    raya.style.left = `${on.offsetLeft + 18}px`;
    raya.style.width = `${Math.max(20, on.offsetWidth - 36)}px`;
    box.querySelectorAll('.st-seg button').forEach((b) => b.classList.toggle('on', b.dataset.r === range));
    const enHist = t.id === 'historial';
    $('.st-seg').style.visibility = enHist ? 'hidden' : '';
    const d = enHist ? hist : data;
    const ok = d && d.ok;
    $('.st-cuando-t').textContent = ok ? d.title : '';
    $('.st-nav[data-d="-1"]').disabled = !(ok && d.canPrev);
    $('.st-nav[data-d="1"]').disabled = !(ok && d.canNext);
    $('.st-cuando').classList.toggle('off', !enHist && range === 'all');
    const cuenta = box.querySelector('.st-tab[data-i="2"] .st-cuenta');
    cuenta.hidden = !(data && data.ok && data.achCount);
    cuenta.textContent = data && data.ok ? data.achCount : '';
    $('.st-pie').innerHTML = PIES[t.id].map(([k, txt]) => `<span><kbd class="st-key">${k}</kbd>${txt}</span>`).join('');
  }

  // ---------- 1. Resumen ----------
  function axis(maxSec) {
    const min = Math.max(1, maxSec / 60);
    const step = [5, 10, 15, 30, 60, 120, 180, 300, 600, 1200, 3000, 6000, 12000, 30000].find((s) => min / s <= 4) || 60000;
    const top = Math.ceil(min / step) * step;
    const ticks = [];
    for (let v = 0; v <= top; v += step) ticks.push(v);
    return { top: top * 60, ticks };
  }
  const tickText = (min) => (min === 0 ? '0' : min < 60 ? `${min} min` : `${(min / 60).toLocaleString('es-CL')} h`);
  // "la semana pasada" si es la actual; "la semana anterior" si ya estás mirando otra
  const ANTES = { week: ['la semana pasada', 'la semana anterior'], month: ['el mes pasado', 'el mes anterior'], year: ['el año pasado', 'el año anterior'] };
  const antes = (d) => (ANTES[d.range] ? ANTES[d.range][d.offset ? 1 : 0] : '');
  function comparacion(d) {
    if (d.prevTotalSec == null || !ANTES[d.range]) return '';
    const dif = d.totalSec - d.prevTotalSec;
    const que = antes(d);
    if (Math.abs(dif) < 60) return `<span class="st-dif">Igual que ${esc(que)}</span>`;
    return `<span class="st-dif ${dif > 0 ? 'sube' : 'baja'}">${dif > 0 ? '▲' : '▼'} ${esc(dur(Math.abs(dif)))} ${dif > 0 ? 'más' : 'menos'} que ${esc(que)}</span>`;
  }
  function pintarResumen(d, animate) {
    const h = Math.floor(d.totalSec / 3600);
    const m = Math.floor((d.totalSec % 3600) / 60);
    const grande = d.totalSec >= 3600 ? `<span>${h.toLocaleString('es-CL')}</span><small>h</small>${m ? `<span>${m}</span><small>min</small>` : ''}` : `<span>${m}</span><small>min</small>`;
    const s = d.streak || { days: 0, last7: [] };
    const tiers = d.tiers || {};
    const unidad = d.range === 'year' || (d.range === 'all' && d.buckets.length > 0 && d.buckets[0].to - d.buckets[0].from > 2 * 86400000) ? 'mes' : 'día';
    const max = Math.max(...d.buckets.map((b) => Math.max(b.sec, b.prevSec || 0)), 0);
    const { top, ticks } = axis(max);
    const muchas = d.buckets.length > 12;
    const peak = d.buckets.reduce((best, b, i) => (b.sec > (d.buckets[best] || { sec: -1 }).sec ? i : best), -1);
    const conPrev = d.buckets.some((b) => b.prevSec != null);
    const heatMax = Math.max(1, ...d.heat.flat());
    const cons = d.consoles || [];
    const consTotal = cons.reduce((n, c) => n + c.sec, 0);
    hoja('resumen').innerHTML = `
      <div class="st-grande"><div class="st-num">${grande}</div><p>jugadas ${esc(d.words)} ${comparacion(d)}</p></div>
      <div class="st-hechos">
        <div><small>Racha</small><b>${plural(s.days, 'día', 'días')}</b><div class="st-racha">${s.last7.map((x) => `<i class="${x ? 'si' : ''}"></i>`).join('')}</div></div>
        <div><small>A qué hora juegas más</small><b>${d.peakHour == null ? '—' : `${pad(d.peakHour)}:00`}</b><span>${d.peakHour == null ? 'Todavía sin horas' : `de ${d.peakHour} a ${(d.peakHour + 1) % 24} h`}</span></div>
        <div><small>Tu día de la semana</small><b>${d.bestDay ? esc(d.bestDay.day) : '—'}</b><span>${d.bestDay ? `${esc(dur(d.bestDay.sec))} jugadas` : ''}</span></div>
        <div><small>Sesión más larga</small><b>${d.longest ? esc(dur(d.longest.sec)) : '—'}</b><span>${d.longest ? `${esc(d.longest.name)}, ${esc(diaCorto(d.longest.at).toLowerCase())}` : ''}</span></div>
        <div><small>Logros</small><b class="st-oro">${d.achCount || 0}</b><span>${[tiers.oro ? plural(tiers.oro, 'raro', 'raros') : '', d.completed && d.completed.length ? `${plural(d.completed.length, 'juego', 'juegos')} al 100 %` : ''].filter(Boolean).join(' · ') || (d.achCount ? '' : 'Ninguno todavía')}</span></div>
      </div>
      <div class="st-panel st-p-dias${animate ? ' crece' : ''}">
        <div class="st-etq">Horas por ${unidad}${conPrev ? `<div class="st-leyenda"><span><i></i>${esc(d.title)}</span><span><i class="ant"></i>${esc(antes(d).replace(/^./, (c) => c.toUpperCase()) || 'Antes')}</span></div>` : ''}</div>
        <div class="st-eje">${ticks.map((t) => `<div style="bottom:${((t * 60) / top) * 100}%"><span>${tickText(t)}</span></div>`).join('')}</div>
        <div class="st-barras${muchas ? ' muchas' : ''}">${d.buckets
          .map((b, i) => {
            const label = !muchas || i === 0 || (i + 1) % 5 === 0;
            return `<div class="st-d" title="${esc(b.title)}: ${esc(dur(b.sec))}">${b.prevSec != null ? `<div class="st-ant" style="height:${(b.prevSec / top) * 100}%"></div>` : ''}${b.sec ? `<div class="st-act${b.now ? ' hoy' : ''}" style="height:${Math.max(0.6, (b.sec / top) * 100)}%;animation-delay:${muchas ? 0 : i * 40}ms">${!muchas || i === peak ? `<b>${esc(corta(b.sec))}</b>` : ''}</div>` : ''}${label ? `<span class="${b.now ? 'hoy' : ''}">${esc(b.label)}</span>` : ''}</div>`;
          })
          .join('')}</div>
      </div>
      <div class="st-panel st-p-horas"><div class="st-etq">A qué hora juegas</div>${d.peakHour == null ? '' : `<div class="st-hora-dato"><b>${d.peakHour}–${d.peakHour + 1} h</b><span>tu hora favorita</span></div>`}
        <div class="st-calor"><span></span>${Array.from({ length: 24 }, (_, hh) => `<span class="h">${hh % 6 === 0 ? hh : ''}</span>`).join('')}${d.heat
          .map((row, di) => `<span>${DIAS[di]}</span>${row.map((v, hh) => `<i style="--v:${(v / heatMax).toFixed(2)}" title="${DIAS[di]} ${hh}:00 · ${v ? esc(dur(v)) : 'nada'}"></i>`).join('')}`)
          .join('')}</div></div>
      <div class="st-panel st-p-consolas"><div class="st-etq">Por consola<small>desde dónde abriste tus juegos</small></div>
        ${
          cons.length
            ? `<div class="st-pila">${cons.map((c) => `<i style="flex:${c.sec};background:${esc((consola(c.id).look || {}).accent || '#8b94a3')}"></i>`).join('')}</div>
               <div class="st-consolas">${cons.slice(0, 4).map((c) => `<div><i style="background:${esc((consola(c.id).look || {}).accent || '#8b94a3')}"></i><span>${esc(consola(c.id).name)}</span><b>${esc(corta(c.sec))}</b><em>${Math.round((c.sec / consTotal) * 100)} %</em></div>`).join('')}</div>`
            : '<p class="st-vacio">Se cuenta desde la 2.0: abre tus juegos desde una consola de NostalHub y aquí verás cuál usas más.</p>'
        }</div>`;
  }

  // ---------- 2. Juegos ----------
  function ordenados(d) {
    const lista = d.top.slice();
    if (orden !== 'sec') lista.sort((a, b) => (b[orden] || 0) - (a[orden] || 0) || b.sec - a.sec);
    return lista;
  }
  function tendencia(g) {
    if (g.prevSec == null) return '';
    if (!g.prevSec) return '<div class="st-tend nuevo">nuevo</div>';
    const dif = g.sec - g.prevSec;
    if (Math.abs(dif) < 60) return '<div class="st-tend">=</div>';
    return `<div class="st-tend ${dif > 0 ? 'sube' : 'baja'}">${dif > 0 ? '▲ +' : '▼ −'}${esc(corta(Math.abs(dif)))}</div>`;
  }
  function pintarJuegos(d) {
    const lista = ordenados(d);
    gameSel = Math.max(0, Math.min(gameSel, lista.length - 1));
    const best = Math.max(1, ...lista.map((g) => g.sec));
    hoja('juegos').innerHTML = `
      <div class="st-orden">Ordenar:${ORDENES.map(([id, label]) => `<button class="${id === orden ? 'on' : ''}" data-o="${id}">${label}</button>`).join('')}</div>
      <div class="st-lista">${
        lista.length
          ? lista
              .map(
                (g, i) => `<div class="st-fila${i === gameSel ? ' sel' : ''}" data-i="${i}" data-game-id="${esc(g.id)}"><div class="st-pos">${i + 1}</div><div class="st-arte" style="${artStyle(g.id)}"></div>
              <div class="st-nom"><b>${esc(g.name)}</b><span>${[plural(g.sessions, 'sesión', 'sesiones'), g.last ? esc(U.ago(g.last)) : '', g.achievements ? plural(g.achievements, 'logro', 'logros') : ''].filter(Boolean).join(' · ')}</span><div class="st-barra"><i style="width:${(g.sec / best) * 100}%"></i></div></div>
              <div class="st-h"><b>${esc(dur(g.sec))}</b><span>${d.totalSec ? Math.round((g.sec / d.totalSec) * 100) : 0} % ${esc(d.words)}</span></div>${tendencia(g)}</div>`
              )
              .join('')
          : '<p class="st-vacio">No jugaste nada en este período.</p>'
      }</div>
      <div class="st-ficha"></div>`;
    hoja('juegos').querySelectorAll('.st-fila').forEach((el) =>
      el.addEventListener('click', () => {
        gameSel = Number(el.dataset.i);
        marcarJuego();
      })
    );
    hoja('juegos').querySelectorAll('.st-orden button').forEach((b) =>
      b.addEventListener('click', () => {
        orden = b.dataset.o;
        gameSel = 0;
        pintarJuegos(data);
      })
    );
    pintarFicha(lista[gameSel]);
  }
  function marcarJuego() {
    const filas = hoja('juegos').querySelectorAll('.st-fila');
    filas.forEach((el, i) => el.classList.toggle('sel', i === gameSel));
    const el = filas[gameSel];
    if (el) el.scrollIntoView({ block: 'nearest' });
    pintarFicha(ordenados(data)[gameSel]);
  }
  async function pintarFicha(g) {
    const box2 = hoja('juegos').querySelector('.st-ficha');
    if (!box2) return;
    if (!g) {
      box2.innerHTML = '';
      return;
    }
    box2.dataset.gameId = g.id;
    let f = fichas.get(g.id);
    if (!f) {
      box2.innerHTML = `<div class="st-portada" style="${artStyle(g.id)}"><h2>${esc(g.name)}</h2></div><div class="st-cuerpo"><p class="st-vacio">Cargando…</p></div>`;
      f = api.getGameStats ? await api.getGameStats(g.id).catch(() => null) : null;
      if (f && f.ok) fichas.set(g.id, f);
      if (box2.dataset.gameId !== g.id || !open) return;
    }
    if (!f || !f.ok) return;
    const maxMes = Math.max(1, ...f.months.map((m) => m.sec));
    const maxSes = Math.max(1, ...f.recent.map((r) => r.end - r.start));
    const primera = f.first ? new Date(f.first) : null;
    box2.innerHTML = `<div class="st-portada" style="${artStyle(g.id)}"><h2>${esc(g.name)}</h2></div><div class="st-cuerpo">
      <div class="st-datos4"><div><b>${esc(corta(f.totalSec))}</b><span>en NostalHub</span></div><div><b>${f.sessions}</b><span>${f.sessions === 1 ? 'sesión' : 'sesiones'}</span></div>
        <div><b>${primera ? `${MESES[primera.getMonth()]} ${primera.getFullYear()}` : '—'}</b><span>primera vez</span></div><div><b>${f.achTotal ? `${f.achDone}/${f.achTotal}` : '—'}</b><span>logros</span></div></div>
      <div class="st-mini"><div class="st-etq">Horas por mes<small>los últimos 12</small></div><div class="st-meses">${f.months.map((m) => `<i class="${m.sec ? '' : 'cero'}" style="${m.sec ? `height:${(m.sec / maxMes) * 100}%` : ''}" title="${esc(m.label)}: ${esc(dur(m.sec))}"></i>`).join('')}</div><div class="st-ejes"><span>${esc(f.months[0].label)}</span><span>${esc(f.months[f.months.length - 1].label)}</span></div></div>
      <div class="st-sesiones"><div class="st-etq">Últimas sesiones</div>${f.recent.map((r) => `<div class="st-ses"><span>${esc(diaCorto(r.start))}, ${hora(r.start)}</span><div class="st-tira" style="width:${((r.end - r.start) / maxSes) * 100}%"></div><b>${esc(dur(Math.round((r.end - r.start) / 1000)))}</b></div>`).join('') || '<p class="st-vacio">Sin sesiones contadas por NostalHub.</p>'}</div></div>`;
  }

  // ---------- 3. Logros ----------
  function logroHtml(a) {
    return `<div class="st-logro ${esc(a.tier)}" data-game-id="${esc(a.gameId)}"><div class="st-ic"${a.icon ? ` style="background-image:url('${esc(a.icon)}')"` : ''}>${a.icon ? '' : COPA}</div><div><b>${esc(a.name)}</b><span>${esc(a.game)}</span></div></div>`;
  }
  function pintarLogros(d) {
    const lista = d.achievements || [];
    const t = d.tiers || { oro: 0, plata: 0, bronce: 0 };
    const prev = d.achPrevCount;
    const difTxt = prev == null || !antes(d) ? '' : d.achCount - prev > 0 ? ` · ${d.achCount - prev} más que ${antes(d)}` : d.achCount - prev < 0 ? ` · ${prev - d.achCount} menos que ${antes(d)}` : '';
    const semMax = Math.max(1, ...(d.achWeeks || []).map((w) => w.count));
    const cabeza = `<div class="st-cabeza"><div class="st-num">${d.achCount || 0}</div>
      <div class="st-txt"><b>${d.achCount === 1 ? 'logro' : 'logros'} ${esc(d.words)}</b><span>${d.achCount ? `en ${plural(d.achGames, 'juego', 'juegos')}${esc(difTxt)}` : 'Steam y RetroAchievements'}</span></div>
      <div class="st-medallas">${[['oro', 'raros'], ['plata', 'poco comunes'], ['bronce', 'comunes']].map(([m, txt]) => `<div class="st-medalla ${m}">${COPA}<div><b>${t[m] || 0}</b><span>${txt}</span></div></div>`).join('')}</div>
      <div class="st-semanas"><div class="st-bs">${(d.achWeeks || []).map((w) => `<i class="${w.now ? 'ahora' : ''}" style="height:${Math.max(3, (w.count / semMax) * 100)}%" title="${w.count}"></i>`).join('')}</div><small>Logros por semana (las últimas 10)</small></div></div>`;
    if (!lista.length && !d.achCount) {
      hoja('logros').innerHTML = `${cabeza}<div class="st-sin-logros"><h2>Sin logros ${esc(d.words)}</h2><p>NostalHub junta tus logros de Steam y RetroAchievements de a poco, en segundo plano: si recién empezaste a usar la 2.0, van apareciendo solos.</p></div>`;
      return;
    }
    const completo = (from, to) => (d.completed || []).filter((c) => c.at >= from && c.at < to);
    let cuerpo;
    if (d.range === 'week') {
      cuerpo = `<div class="st-dias7">${d.buckets
        .map((b) => {
          const del = lista.filter((a) => a.at >= b.from && a.at < b.to);
          const fecha = new Date(b.from);
          return `<div class="st-dia${del.length ? '' : ' vacio'}${b.now ? ' hoy' : ''}"><div class="st-dn"><b>${esc(b.label)}</b><span>${fecha.getDate()} ${MESES[fecha.getMonth()].toLowerCase()}</span></div><div class="st-cnt">${del.length}</div>
            ${completo(b.from, b.to).map((c) => `<div class="st-completo">${COPA}<span>${esc(c.name)} al 100 %</span></div>`).join('')}
            ${del.slice(0, 5).map(logroHtml).join('')}${del.length > 5 ? `<div class="st-mas">y ${del.length - 5} más</div>` : del.length ? '' : '<div class="st-mas">Sin logros</div>'}</div>`;
        })
        .join('')}</div>`;
    } else {
      // Mes, año o todo: cuántos por día (o mes) y los más nuevos
      const max = Math.max(1, ...d.buckets.map((b) => b.achievements || 0));
      cuerpo = `<div class="st-panel st-p-logros-barras"><div class="st-etq">Logros por ${d.range === 'month' ? 'día' : 'mes'}</div><div class="st-lbarras">${d.buckets
        .map((b, i) => `<div title="${esc(b.title)}: ${b.achievements || 0}"><i style="height:${((b.achievements || 0) / max) * 100}%"></i>${d.buckets.length <= 12 || i === 0 || (i + 1) % 5 === 0 ? `<span>${esc(b.label)}</span>` : ''}</div>`)
        .join('')}</div>${(d.completed || []).length ? `<div class="st-completos">${d.completed.map((c) => `<div class="st-completo">${COPA}<span>${esc(c.name)} al 100 % · ${esc(diaCorto(c.at).toLowerCase())}</span></div>`).join('')}</div>` : ''}</div>
        <div class="st-panel st-p-recientes"><div class="st-etq">Los más nuevos</div><div class="st-recientes">${lista
          .slice(-12)
          .reverse()
          .map((a) => `<div class="st-rec">${logroHtml(a)}<em>${esc(diaCorto(a.at))}</em></div>`)
          .join('')}</div></div>`;
    }
    hoja('logros').innerHTML = cabeza + cuerpo;
    hoja('logros').querySelectorAll('.st-ic').forEach((el) => {
      const url = (el.style.backgroundImage || '').slice(5, -2);
      if (!url) return;
      const img = new Image();
      img.onerror = () => ((el.style.backgroundImage = ''), (el.innerHTML = COPA));
      img.src = url;
    });
  }

  // ---------- 4. Historial ----------
  function pintarHistorial(h) {
    const el = hoja('historial');
    if (!h || !h.ok) {
      el.innerHTML = '';
      return;
    }
    if (!h.days.length) {
      el.innerHTML = '<p class="st-vacio">Sin días para mostrar.</p>';
      return;
    }
    daySel = Math.max(0, Math.min(daySel, h.days.length - 1));
    const pos = (ms, from) => ((ms - from) / 86400000) * 100;
    el.innerHTML = `
      <div class="st-horario"><div class="st-horas24">${[0, 3, 6, 9, 12, 15, 18, 21, 24].map((x) => `<span style="left:${(x / 24) * 100}%">${pad(x)}:00</span>`).join('')}</div>
        <div class="st-dias">${h.days
          .map(
            (d, i) => `<div class="st-drow${i === daySel ? ' sel' : ''}" data-i="${i}"><div class="st-lbl"><b>${esc(d.label)}</b><span>${esc(d.date)} · ${d.sec ? esc(dur(d.sec)) : '—'}</span></div><div class="st-pista24">
            ${d.sessions.map((s) => `<div class="st-ses24" style="left:${pos(s.start, d.from)}%;width:${Math.max(0.4, pos(s.end, d.from) - pos(s.start, d.from))}%;${artStyle(s.gameId)}" title="${esc(s.name)} · ${hora(s.start)} a ${hora(s.end)}"><span>${(s.end - s.start) / 3600000 > 1 ? esc(s.name) : ''}</span></div>`).join('')}
            ${d.today ? `<div class="st-ahora" style="left:${pos(h.now, d.from)}%"></div>` : ''}</div></div>`
          )
          .join('')}</div></div>
      <div class="st-diario"></div>`;
    el.querySelectorAll('.st-drow').forEach((r) =>
      r.addEventListener('click', () => {
        daySel = Number(r.dataset.i);
        marcarDia();
      })
    );
    pintarDiario();
  }
  function marcarDia() {
    hoja('historial').querySelectorAll('.st-drow').forEach((r, i) => r.classList.toggle('sel', i === daySel));
    pintarDiario();
  }
  function pintarDiario() {
    const d = hist && hist.ok && hist.days[daySel];
    const el = hoja('historial').querySelector('.st-diario');
    if (!d || !el) return;
    const titulo = d.label === 'Hoy' || d.label === 'Ayer' ? `${d.label}, ${d.long}` : d.long.replace(/^./, (c) => c.toUpperCase());
    el.innerHTML = `<h2>${esc(titulo)}</h2><div class="st-sub">${d.sec ? `${esc(dur(d.sec))} jugadas en ${plural(d.games, 'juego', 'juegos')}${d.achievements ? ` · ${plural(d.achievements, 'logro', 'logros')}` : ''}` : 'No jugaste este día'}</div>
      <div class="st-entradas">${d.sessions
        .map((s) => `<div class="st-entrada" data-game-id="${esc(s.gameId)}"><div class="st-hr">${hora(s.start)}<small>a ${hora(s.end)}</small></div><div class="st-arte" style="${artStyle(s.gameId)}"></div><div><b>${esc(s.name)}</b><span>${esc(dur(Math.round((s.end - s.start) / 1000)))}${s.achievements ? ` · ${plural(s.achievements, 'logro', 'logros')}` : ''}</span>${s.achievements ? `<span class="st-lg">${'<i></i>'.repeat(Math.min(6, s.achievements))}</span>` : ''}</div></div>`)
        .join('')}</div>`;
  }

  // ---------- Dibujar y cargar ----------
  function paint(animate) {
    paintHead();
    box.querySelectorAll('.st-hoja').forEach((h) => h.classList.toggle('on', h.dataset.tab === TABS[tab].id));
    const d = data;
    if (TABS[tab].id === 'historial') return pintarHistorial(hist);
    const el = hoja(TABS[tab].id);
    if (!d) return;
    if (!d.ok) {
      el.innerHTML = '<div class="st-empty"><h2>No se pudo abrir el registro de horas</h2><p>Cierra NostalHub y vuelve a abrirla.</p></div>';
      return;
    }
    if (!d.hasAny) {
      el.innerHTML = '<div class="st-empty"><h2>Todavía no hay horas</h2><p>NostalHub cuenta desde ahora. Juega un rato y aquí vas a ver a qué le has dedicado más tiempo.</p></div>';
      return;
    }
    if (TABS[tab].id === 'resumen') pintarResumen(d, animate);
    else if (TABS[tab].id === 'juegos') pintarJuegos(d);
    else pintarLogros(d);
  }
  async function load(animate = true) {
    const t = ++token;
    const res = typeof api.getStats === 'function' ? await api.getStats(range, offset).catch(() => ({ ok: false })) : { ok: false };
    if (t !== token || !open) return;
    data = res;
    paint(animate);
  }
  async function loadHist() {
    const t = ++histToken;
    const res = typeof api.getStatsHistory === 'function' ? await api.getStatsHistory(histOffset).catch(() => null) : null;
    if (t !== histToken || !open) return;
    hist = res;
    if (TABS[tab].id === 'historial') paint(false);
  }
  async function loadGames() {
    const s = api.getState ? await api.getState().catch(() => null) : null;
    games = new Map(((s && s.games) || []).map((g) => [g.id, g]));
    if (open) paint(false);
  }

  function setTab(i) {
    tab = (i + TABS.length) % TABS.length;
    if (TABS[tab].id === 'historial' && !hist) loadHist();
    paint(true);
  }
  function setRange(r) {
    if (r === range || TABS[tab].id === 'historial') return;
    range = r;
    offset = 0;
    gameSel = 0;
    load();
  }
  function step(dir) {
    if (TABS[tab].id === 'historial') {
      if (!hist || !hist.ok || !(dir < 0 ? hist.canPrev : hist.canNext)) return;
      histOffset += dir;
      daySel = 0;
      return loadHist();
    }
    if (!data || !data.ok || !(dir < 0 ? data.canPrev : data.canNext)) return;
    offset += dir;
    gameSel = 0;
    load();
  }

  // Mientras el Resumen tapa todo, lo de atrás (la consola o el menú principal) no se dibuja: con una pantalla pesada atrás
  // (la Biblioteca de la PS4, con imágenes animadas) aparecían cuadros sin pintar que tintineaban encima del Resumen
  let coverTimer = null;
  function cover(on) {
    clearTimeout(coverTimer);
    if (on) coverTimer = setTimeout(() => document.body.classList.add('st-covering'), 220); // después de aparecer
    else document.body.classList.remove('st-covering');
  }
  function show() {
    if (open) return;
    open = true;
    box.hidden = false;
    box.classList.remove('leave');
    document.body.dataset.stats = '1'; // el control usa otras teclas aquí (gamepad.js)
    cover(true);
    offset = 0;
    histOffset = 0;
    hist = null;
    fichas.clear();
    load();
    loadGames();
    if (TABS[tab].id === 'historial') loadHist();
    timer = setInterval(() => {
      fichas.clear();
      load(false);
      if (TABS[tab].id === 'historial') loadHist();
    }, REFRESH_MS); // las horas suben mientras juegas
  }
  function hide() {
    if (!open) return;
    open = false;
    clearInterval(timer);
    delete document.body.dataset.stats;
    cover(false);
    box.classList.add('leave');
    setTimeout(() => {
      if (!open) box.hidden = true;
    }, 200);
  }

  $('.st-x').addEventListener('click', hide);
  box.querySelectorAll('.st-tab').forEach((b) => b.addEventListener('click', () => setTab(Number(b.dataset.i))));
  box.querySelectorAll('.st-seg button').forEach((b) => b.addEventListener('click', () => setRange(b.dataset.r)));
  box.querySelectorAll('.st-nav').forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.d))));

  window.addEventListener(
    'keydown',
    (e) => {
      if (!open) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const k = e.key;
      const id = TABS[tab].id;
      const at = RANGES.findIndex(([r]) => r === range);
      if (k === 'Escape' || k === 'Backspace') hide();
      else if (k === 'q' || k === 'Q' || k === 'PageUp') setTab(tab - 1);
      else if (k === 'e' || k === 'E' || k === 'PageDown' || k === 'Tab') setTab(tab + 1);
      else if (k === 'z' || k === 'Z') step(-1);
      else if (k === 'c' || k === 'C') step(1);
      else if (k === 'ArrowLeft' && id !== 'historial') setRange(RANGES[(at + RANGES.length - 1) % RANGES.length][0]);
      else if (k === 'ArrowRight' && id !== 'historial') setRange(RANGES[(at + 1) % RANGES.length][0]);
      else if ((k === 'ArrowUp' || k === 'ArrowDown') && id === 'juegos' && data && data.ok) {
        gameSel = Math.max(0, Math.min(data.top.length - 1, gameSel + (k === 'ArrowDown' ? 1 : -1)));
        marcarJuego();
      } else if ((k === 'ArrowUp' || k === 'ArrowDown') && id === 'historial' && hist && hist.ok) {
        daySel = Math.max(0, Math.min(hist.days.length - 1, daySel + (k === 'ArrowDown' ? 1 : -1)));
        marcarDia();
      } else if ((k === 'o' || k === 'O') && id === 'juegos' && data && data.ok) {
        orden = ORDENES[(ORDENES.findIndex(([o]) => o === orden) + 1) % ORDENES.length][0];
        gameSel = 0;
        pintarJuegos(data);
      } else if (/^[1-4]$/.test(k)) setTab(Number(k) - 1);
    },
    true
  );

  if (api.onStats) api.onStats(show);
  window.NostalHubStats = { open: show, close: hide, tab: (i) => setTab(i) };
})();
