/* Menú principal, estilo "Museo" (NostalHub 2.0; antes "Línea de tiempo": el id sigue siendo 'linea' para no perder el
   estilo guardado). Una sala de museo: el nombre de la consola es el título de la sala, la consola en su pedestal (la
   luz respira), lo de todos los menús en fichas de sala a la derecha (último juego, semana, música, logros recientes,
   amigos y Grupo) y los años en la línea de abajo, por donde un punto de luz viaja hasta la sala elegida.
   Las consolas van siempre por fecha de salida (fixedOrder): en este estilo no se ordenan ni se mueven, y la línea no da
   la vuelta (en la primera, ← no hace nada).
   Consola nueva: agregar su frase y su generación en FICHA; su year en consoles.js es su lugar en la línea. Revisar que
   su nombre quepa en la línea de abajo.
   Teclas: ← → recorren los años, ↑ sube a los botones de arriba. Contrato de un estilo: ver estanteria.js. */
(() => {
  const U = window.NostalHubUtil;
  const K = window.HomeKit;
  const esc = U.escapeHtml;
  window.MenuStyles = window.MenuStyles || {};

  // Lo que dice la sala de cada consola: su generación y una frase sobre su menú en NostalHub
  const FICHA = {
    ps2: { gen: 6, txt: 'Los íconos 3D de tus juegos flotando en la Memory Card, con su luz azul de fondo.' },
    x360: { gen: 7, txt: 'Pestañas que se deslizan, la Guía con el botón del centro y el sonido de cada logro.' },
    wii: { gen: 7, txt: 'Tus juegos como canales en una cuadrícula, el reloj grande abajo y la música de cada canal.' },
    ps3: { gen: 7, txt: 'La barra de categorías que cruza la pantalla, la ola de colores y la música de cada juego.' },
    vita: { gen: 8, txt: 'Burbujas repartidas en páginas y tarjetas que se abren como en la portátil.' },
    '3ds': { gen: 8, txt: 'Las dos pantallas: arriba el juego marcado y abajo la cuadrícula para elegir.' },
    ps4: { gen: 8, txt: 'La fila de juegos sobre su fondo grande, las funciones arriba y tus trofeos.' },
    xone: { gen: 8, txt: 'Mosaicos de colores con Pins, Inicio y Tienda, en el color que elijas.' },
    switch: { gen: 8, txt: 'Los cuadros de tus juegos en una fila, los botones redondos y su tema claro u oscuro.' },
  };
  const BOTONES = [
    { a: 'stats', label: 'Resumen', key: 'R' },
    { a: 'cfg', label: 'Ajustes', key: 'A', pad: 'Options' },
  ];
  // La línea: las consolas repartidas de IZQ a DER (centro de cada hito)
  const IZQ = 170;
  const DER = 1750;
  const IC = {
    juego: '<svg viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><path d="M14 4h36a12 12 0 0 1 11.6 9l2 9.6A9 9 0 0 1 48 29.4L44 25H20l-4 4.4A9 9 0 0 1 .4 22.6l2-9.6A12 12 0 0 1 14 4Z"/></svg>',
    trofeo: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"><path d="M14 6h20v12a10 10 0 0 1-20 0Z"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7M24 28v8M16 42h16M18 36h12v6H18z"/></svg>',
    copa: '<svg viewBox="0 0 48 48"><path d="M14 6h20v12a10 10 0 0 1-20 0Z" fill="currentColor"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M21 28h6v8h-6zM16 36h16v6H16z" fill="currentColor"/></svg>',
    amigos: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><circle cx="18" cy="17" r="7"/><path d="M5 40c1.5-8 7-12 13-12s11.5 4 13 12"/><circle cx="34" cy="15" r="5.5"/><path d="M33 26c5 0 9 3.5 10 10"/></svg>',
    grupo: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/></svg>',
  };
  const inicial = (s) => esc(String(s || '?').trim().charAt(0).toUpperCase() || '?');
  const cara = (x, cls = '') => `<i class="${cls}" title="${esc(x.name)}">${x.avatar ? `<img src="${esc(x.avatar)}" alt="" draggable="false" />` : inicial(x.name)}</i>`;

  window.MenuStyles.linea = {
    name: 'Museo',
    mount(root, ctx) {
      const { api } = ctx;
      root.innerHTML = `
        <div class="mu">
          <header class="mu-top">
            <div class="mu-marca">NostalHub<small>Sala de consolas</small></div>
            ${U.clockHtml('mu-reloj')}
            ${BOTONES.map((b) => `<button class="mu-btn" data-a="${b.a}">${K.ICON[b.a]}<span>${b.label}</span><kbd${b.pad ? ` data-pad="${b.pad}"` : ''}>${b.key}</kbd></button>`).join('')}
          </header>
          <section class="mu-sala"></section>
          <div class="mu-pedestal"><div class="mu-luz"></div><div class="mu-pieza"></div><div class="mu-columna"></div><div class="mu-placa"></div></div>
          <section class="mu-fichas">
            <div class="mu-ficha mu-f-juego"></div>
            <div class="mu-ficha mu-f-semana"></div>
            <div class="mu-ficha ancha mu-f-musica"></div>
            <div class="mu-ficha ancha mu-f-logros"></div>
            <div class="mu-ficha mu-f-amigos"></div>
            <div class="mu-ficha mu-f-grupo"></div>
          </section>
          <div class="mu-linea"><div class="mu-eje"></div><div class="mu-luz-linea"></div></div>
          <div class="mu-pista">← → recorrer los años · Enter entrar · ↑ los botones de arriba · A ajustes · R resumen</div>
        </div>`;
      const $ = (s) => root.querySelector(s);
      const linea = $('.mu-linea');
      const kf = { area: 'linea', btn: 0 };
      let ids = '';
      let enSala = null;
      let juegos = [];
      let cancion = null;
      let data = null;
      let social = null;
      const X = (i, n) => (n > 1 ? IZQ + i * ((DER - IZQ) / (n - 1)) : (IZQ + DER) / 2);

      // ---------- La línea del tiempo ----------
      function render() {
        const list = ctx.consoles();
        ids = list.map((c) => c.id).join();
        linea.querySelectorAll('.mu-hito').forEach((el) => el.remove());
        linea.insertAdjacentHTML(
          'beforeend',
          list.map((c, i) => `<button class="mu-hito" data-id="${esc(c.id)}" style="left:${X(i, list.length)}px"><span class="mu-anio">${c.year || ''}</span><span class="mu-punto"></span><span class="mu-nom">${esc(c.name)}</span></button>`).join('')
        );
        linea.querySelectorAll('.mu-hito').forEach((el) =>
          el.addEventListener('click', () => {
            const n = ctx.consoles().findIndex((x) => x.id === el.dataset.id);
            if (n === ctx.index()) ctx.enter();
            else ctx.select(n);
          })
        );
        enSala = null;
        update(false);
      }
      function update(animate = true) {
        const list = ctx.consoles();
        if (list.map((c) => c.id).join() !== ids) return render();
        const index = ctx.index();
        const c = list[index];
        linea.querySelectorAll('.mu-hito').forEach((el) => el.classList.toggle('sel', !!c && el.dataset.id === c.id));
        const luz = $('.mu-luz-linea');
        luz.style.transition = animate ? '' : 'none';
        luz.style.left = `${X(index, list.length)}px`;
        if (!animate) void luz.offsetWidth;
        if (c && c.id !== enSala) sala(c, animate && enSala !== null);
        paintKf();
        if (data && data.shown()) data.refresh();
      }

      // ---------- La sala y la consola sobre su pedestal ----------
      function sala(c, animar) {
        enSala = c.id;
        const a = ctx.assets()[c.id] || {};
        const f = FICHA[c.id] || {};
        root.style.setProperty('--mu-acento', ctx.uiAccent(c.look || {}));
        const cls = animar && !matchMedia('(prefers-reduced-motion: reduce)').matches ? ' mu-cambia' : '';
        const edad = c.year ? new Date().getFullYear() - c.year : null;
        const visto = K.visits()[c.id];
        const nombre = a.logo ? `<h1 class="mu-logo${cls}"><img src="${esc(a.logo)}" alt="${esc(c.name)}" draggable="false" /></h1>` : `<h1 class="fit${cls}" data-min="90">${esc(c.name)}</h1>`;
        $('.mu-sala').innerHTML = `<div class="mu-rotulo${cls}">Sala ${c.year || ''} · ${esc(c.company)}</div>${nombre}${f.txt ? `<p class="${cls.trim()}">${esc(f.txt)}</p>` : ''}
          <div class="mu-datos">${[
            edad != null ? `<div><b>${edad}</b><span>${edad === 1 ? 'año' : 'años'}</span></div>` : '',
            f.gen ? `<div><b>${f.gen}.ª</b><span>generación</span></div>` : '',
            visto ? `<div><b>${esc(U.ago(visto).replace(/^hace /, ''))}</b><span>desde tu última visita</span></div>` : '<div><b>—</b><span>sin visitas aún</span></div>',
          ].join('')}</div>
          <button class="mu-entrar" tabindex="-1">Entrar a la sala <kbd>Enter</kbd></button>`;
        const img = $('.mu-logo img');
        if (img) img.onerror = () => (img.parentElement.outerHTML = `<h1 class="fit" data-min="90">${esc(c.name)}</h1>`);
        $('.mu-entrar').addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.enter();
        });
        $('.mu-placa').textContent = `${c.name}${c.year ? `, ${c.year}` : ''}`;
        K.showConsole($('.mu-pieza'), ctx, c);
        if (cls) {
          const p = $('.mu-pieza');
          p.classList.remove('mu-sube');
          void p.offsetWidth;
          p.classList.add('mu-sube');
        }
        K.fit($('.mu-sala'));
      }

      // ---------- Botones de arriba ----------
      function paintKf() {
        root.querySelectorAll('.mu-btn').forEach((b, i) => b.classList.toggle('kf', kf.area === 'arriba' && i === kf.btn));
      }
      function runBtn(a) {
        if (a === 'stats') ctx.openStats();
        else if (a === 'cfg') ctx.openSettings();
      }
      root.querySelectorAll('.mu-btn').forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          runBtn(b.dataset.a);
        })
      );
      function key(e) {
        const k = e.key;
        if (kf.area === 'arriba') {
          if (k === 'ArrowLeft') kf.btn = Math.max(0, kf.btn - 1);
          else if (k === 'ArrowRight') kf.btn = Math.min(BOTONES.length - 1, kf.btn + 1);
          else if (k === 'ArrowDown' || k === 'Escape' || k === 'Backspace') kf.area = 'linea';
          else if (k === 'Enter' || k === ' ') {
            e.preventDefault();
            kf.area = 'linea';
            paintKf();
            runBtn(BOTONES[kf.btn].a);
            return true;
          } else return k === 'ArrowUp';
          paintKf();
          return true;
        }
        if (k === 'ArrowLeft' || k === 'ArrowRight') {
          // La línea del tiempo no da la vuelta
          const n = ctx.index() + (k === 'ArrowRight' ? 1 : -1);
          if (n >= 0 && n < ctx.consoles().length) ctx.select(n);
          return true;
        }
        if (k === 'ArrowUp') {
          kf.area = 'arriba';
          kf.btn = BOTONES.length - 1;
          paintKf();
          return true;
        }
        return k === 'ArrowDown';
      }

      // ---------- Fichas de sala ----------
      const ficha = (sel, html) => {
        const el = $(sel);
        el.innerHTML = html;
        K.fit(el);
        return el;
      };
      function paintJuego(games) {
        juegos = games || [];
        const g = K.recent(juegos)[0];
        const el = ficha('.mu-f-juego', `<h4>${IC.juego}Lo último que jugaste</h4>${g ? `<div class="mu-fila"><div class="mu-cov"></div><div class="mu-tx"><b class="fit" data-min="13">${esc(g.name)}</b><span class="fit" data-min="11">${esc(K.playedLine(g))}</span></div></div>` : '<span>Todavía nada: entra a una sala y elige un juego.</span>'}`);
        if (g) {
          el.dataset.gameId = g.id; // clic derecho → cambiar su imagen
          K.paintThumb(el.querySelector('.mu-cov'), g);
        } else delete el.dataset.gameId;
        paintLogros();
      }
      function paintSemana(w) {
        const b = (w && w.ok && w.buckets) || [];
        const max = Math.max(1, ...b.map((x) => x.sec));
        const top = w && w.top && w.top[0];
        ficha('.mu-f-semana', `<h4>${K.ICON.stats}Esta semana</h4><b class="mu-num">${K.hoursText(w && w.ok ? w.totalSec : 0)}</b><div class="mu-barras">${b.map((x) => `<i class="${x.now ? 'hoy' : ''}" style="height:${Math.max(3, Math.round((x.sec / max) * 40))}px"></i>`).join('')}</div>${top ? `<span class="fit" data-min="11">Más jugado: ${esc(top.name)}</span>` : ''}`);
      }
      function paintMusica(st) {
        if (st) cancion = st;
        const v = U.spotifyView(cancion || {});
        const el = ficha(
          '.mu-f-musica',
          `<h4>${K.ICON.music}${v.on ? `${v.playing ? 'Suena' : 'En pausa'} en ${esc(v.app)}` : 'Música'}${v.on && v.playing ? '<span class="mu-eq"><i></i><i></i><i></i><i></i></span>' : ''}</h4>
          <div class="mu-fila"><div class="mu-cov"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}>${v.cover ? '' : K.ICON.music}</div><div class="mu-tx"><b class="fit" data-min="13">${esc(v.title)}</b><span class="fit" data-min="11">${esc(v.artist)}</span></div>
          ${v.on ? `<div class="mu-ctrl"><button data-m="prev" title="Anterior">${U.npIcon('prev')}</button><button class="big" data-m="toggle" title="${v.playing ? 'Pausar' : 'Reproducir'}">${U.npIcon(v.playing ? 'pause' : 'play')}</button><button data-m="next" title="Siguiente">${U.npIcon('next')}</button></div>` : ''}</div>
          ${U.progressHtml(v, 'mu-prog')}`
        );
        el.querySelectorAll('[data-m]').forEach((b) =>
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            K.musicKey(api, b.dataset.m);
            if (b.dataset.m === 'toggle' && cancion && cancion.running) paintMusica({ ...cancion, playing: !cancion.playing }); // se ve al tiro
          })
        );
      }
      let logrosReq = 0;
      async function paintLogros() {
        const req = ++logrosReq;
        const r = await K.recentAchievements(api, juegos, 3).catch(() => null);
        if (req !== logrosReq || !root.isConnected) return;
        const list = (r && r.list) || [];
        ficha(
          '.mu-f-logros',
          `<h4>${IC.trofeo}Logros recientes${r && r.week ? `<small>${r.week} esta semana</small>` : ''}</h4>${
            list.length
              ? list.map((a) => `<div class="mu-logro ${K.achTier(a)}">${IC.copa}<div class="mu-lt"><b>${esc(a.name)}</b><span>${esc(a.game)}</span></div><em>${esc(U.ago(a.unlockTime))}</em></div>`).join('')
              : '<span>Sin logros recientes: juega algo con logros y aparecen aquí.</span>'
          }`
        );
      }
      function paintAmigos({ status, online, list }) {
        if (status !== 'ok') return ficha('.mu-f-amigos', `<h4>${IC.amigos}Amigos en línea</h4><span>${esc(U.friendsMessage(status).t)}</span>`);
        const f = online[0];
        ficha(
          '.mu-f-amigos',
          `<h4>${IC.amigos}Amigos en línea</h4><b>${online.length ? `${online.length} ${online.length === 1 ? 'conectado' : 'conectados'}` : 'Nadie conectado'}</b><span class="fit" data-min="11">${f ? esc(`${f.name}: ${U.friendStatus(f)}`) : esc(list.length ? `Tus ${list.length} amigos están desconectados` : 'Todavía no tienes amigos en Steam')}</span>${online.length ? `<div class="mu-caras">${online.slice(0, 6).map((x) => cara(x, x.game ? 'juega' : '')).join('')}</div>` : ''}`
        );
      }
      function paintGrupo(p) {
        if (!p || !p.channel) return ficha('.mu-f-grupo', `<h4>${IC.grupo}Grupo</h4><span>${esc((p && p.message) || 'Conectando con Discord…')}</span>`);
        const gente = p.members || [];
        const habla = gente.find((m) => m.speaking);
        ficha('.mu-f-grupo', `<h4>${IC.grupo}Grupo</h4><b class="fit" data-min="13">${esc(p.channel)}</b><span class="fit" data-min="11">${esc([p.guild, habla ? `habla ${habla.name}` : ''].filter(Boolean).join(' · '))}</span><div class="mu-caras">${gente.slice(0, 6).map((m) => cara(m, `${m.speaking ? 'habla' : ''}${m.muted || m.deafened ? ' muda' : ''}`)).join('')}</div>`);
      }

      const reajustar = () => setTimeout(() => root.isConnected && K.fit(root), 60);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(reajustar);

      render();
      paintSemana(null);
      paintGrupo(null);
      data = K.live(api, { data: ({ games, week }) => (paintJuego(games), paintSemana(week)), games: paintJuego, music: paintMusica });
      social = K.social(api, { friends: paintAmigos, party: paintGrupo });

      return {
        fixedOrder: 'year', // siempre por fecha de salida
        render,
        update,
        key,
        visible(on) {
          data.visible(on);
          social.visible(on);
          if (!on) return;
          // Al volver de una consola, la sala se repinta ("desde tu última visita" cambió)
          const c = ctx.consoles().find((x) => x.id === enSala);
          if (c) sala(c, false);
          reajustar();
        },
        unmount() {
          logrosReq++;
          data.dispose();
          social.dispose();
          root.innerHTML = '';
          root.style.removeProperty('--mu-acento');
        },
      };
    },
  };
})();
