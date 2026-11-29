/* Menú principal, estilo "Guía de canales" (NostalHub 2.0; antes "Panel": el id sigue siendo 'panel' para no perder el
   estilo guardado). Como la guía de una tele: las consolas son los canales (izquierda, con Resumen / Ordenar / Ajustes
   abajo), al centro la pantalla "en el aire" teñida con el color de la consola (al cambiar de canal parpadea como una
   tele), los juegos jugados hace poco y los logros recientes; a la derecha lo que pasa en vivo: la hora, la música, los
   amigos en línea, el Grupo de Discord y la semana. Los paneles van hundidos en el marco, como en un aparato.
   Consola nueva: no necesita nada propio. Revisar que su color (uiAccent) se vea sobre fondo oscuro, que su nombre quepa en
   la pantalla (se achica solo) y que su icono.png / modelo.glb se vean arriba a la derecha de la pantalla.
   Teclas: ↑ ↓ y ← → cambian de canal; ↓ desde el último baja a los atajos de abajo. Contrato: ver estanteria.js. */
(() => {
  const U = window.NostalHubUtil;
  const K = window.HomeKit;
  const esc = U.escapeHtml;
  window.MenuStyles = window.MenuStyles || {};

  const ATAJOS = [
    { a: 'stats', label: 'Resumen de horas', key: 'R' },
    { a: 'sort', label: 'Ordenar canales', key: 'O' },
    { a: 'cfg', label: 'Ajustes', key: 'A', pad: 'Options' },
  ];
  const RECIENTES = 4; // juegos en "Jugados hace poco"
  const AMIGOS = 3; // amigos en línea a la derecha
  const IC = {
    juegos: '<svg viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><path d="M14 4h36a12 12 0 0 1 11.6 9l2 9.6A9 9 0 0 1 48 29.4L44 25H20l-4 4.4A9 9 0 0 1 .4 22.6l2-9.6A12 12 0 0 1 14 4Z"/><path d="M16 12v10M11 17h10" stroke-linecap="round"/></svg>',
    trofeo: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"><path d="M14 6h20v12a10 10 0 0 1-20 0Z"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7M24 28v8M16 42h16M18 36h12v6H18z"/></svg>',
    amigos: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><circle cx="18" cy="17" r="7"/><path d="M5 40c1.5-8 7-12 13-12s11.5 4 13 12"/><circle cx="34" cy="15" r="5.5"/><path d="M33 26c5 0 9 3.5 10 10"/></svg>',
    grupo: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect x="6" y="28" width="8" height="12" rx="3"/><rect x="34" y="28" width="8" height="12" rx="3"/></svg>',
  };
  // El color de la consola tal cual (sobre fondo oscuro se leen bien también los claros, como la PS3 y la PS4)
  const acentoOscuro = (c) => (c.look && c.look.accent) || '#4cc2ff';
  const inicial = (s) => esc(String(s || '?').trim().charAt(0).toUpperCase() || '?');

  window.MenuStyles.panel = {
    name: 'Guía de canales',
    mount(root, ctx) {
      const { api } = ctx;
      root.innerHTML = `
        <div class="gu">
          <aside class="gu-canales">
            <div class="gu-marca">NostalHub</div>
            <div class="gu-lista"><div class="gu-indicador"></div></div>
            <div class="gu-atajos">${ATAJOS.map((b) => `<button class="gu-at" data-a="${b.a}">${K.ICON[b.a]}<span>${b.label}</span><kbd${b.pad ? ` data-pad="${b.pad}"` : ''}>${b.key}</kbd></button>`).join('')}</div>
          </aside>
          <main class="gu-centro">
            <section class="gu-aire">
              <div class="gu-aire-fondo"></div>
              <div class="gu-senal"><i><b style="height:6px"></b><b style="height:10px"></b><b style="height:14px"></b><b style="height:18px"></b></i><span></span></div>
              <div class="gu-modelo"></div>
              <div class="gu-contenido">
                <h1 class="gu-nombre"></h1>
                <p class="gu-frase"></p>
                <div class="gu-fila"><button class="gu-entrar" tabindex="-1">Entrar <kbd>Enter</kbd></button><div class="gu-dato"></div></div>
              </div>
            </section>
            <div class="gu-bloques">
              <section class="gu-hueco gu-bloque"><h3>${IC.juegos}Jugados hace poco</h3><div class="gu-juegos"></div></section>
              <section class="gu-hueco gu-bloque"><h3>${IC.trofeo}Logros recientes</h3><div class="gu-logros"></div></section>
            </div>
          </main>
          <aside class="gu-vivo">
            ${U.clockHtml('gu-reloj')}
            <section class="gu-hueco gu-panel gu-musica"></section>
            <section class="gu-hueco gu-panel gu-amigos"></section>
            <section class="gu-hueco gu-panel gu-grupo"></section>
            <section class="gu-hueco gu-panel gu-semana"></section>
          </aside>
        </div>`;
      const $ = (s) => root.querySelector(s);
      const lista = $('.gu-lista');
      const kf = { area: 'lista', at: 0 }; // ↓ desde el último canal baja a los atajos
      let ids = ''; // las consolas dibujadas
      let enAire = null; // la consola que está en la pantalla
      let juegos = [];
      let data = null;
      let social = null;
      let cancion = null;

      // ---------- Canales ----------
      function render() {
        const consoles = ctx.consoles();
        ids = consoles.map((c) => c.id).join();
        lista.querySelectorAll('.gu-canal').forEach((el) => el.remove());
        lista.insertAdjacentHTML(
          'beforeend',
          consoles.map((c, i) => `<button class="gu-canal" data-id="${esc(c.id)}" style="--c:${esc(acentoOscuro(c))}"><span class="gu-n">${i + 1}</span><span class="gu-c"></span><span class="gu-cn">${esc(c.name)}</span><span class="gu-a">${c.year || ''}</span></button>`).join('')
        );
        lista.querySelectorAll('.gu-canal').forEach((b) =>
          b.addEventListener('click', () => {
            const n = ctx.consoles().findIndex((x) => x.id === b.dataset.id);
            if (n === ctx.index()) ctx.enter();
            else ctx.select(n);
          })
        );
        enAire = null;
        update(false);
      }
      function update(animate = true) {
        const consoles = ctx.consoles();
        if (consoles.map((c) => c.id).join() !== ids) return render(); // cambió el orden (Ordenar o Mover)
        const index = ctx.index();
        const c = consoles[index];
        let sel = null;
        lista.querySelectorAll('.gu-canal').forEach((b) => {
          const on = c && b.dataset.id === c.id;
          b.classList.toggle('sel', on);
          if (on) sel = b;
        });
        const ind = $('.gu-indicador');
        ind.style.transition = animate ? '' : 'none';
        if (sel) ind.style.top = `${sel.offsetTop}px`;
        if (!animate) void ind.offsetWidth;
        if (c && c.id !== enAire) sintonizar(c, index, animate && enAire !== null);
        paintKf();
        if (data && data.shown()) data.refresh();
      }

      // ---------- En el aire: la consola marcada ----------
      function sintonizar(c, index, animar) {
        enAire = c.id;
        const a = ctx.assets()[c.id] || {};
        const acento = acentoOscuro(c);
        root.style.setProperty('--gu-acento', acento);
        const fondo = $('.gu-aire-fondo');
        fondo.style.backgroundImage = a.background ? `url("${a.background}")` : '';
        fondo.classList.toggle('on', !!a.background);
        $('.gu-senal span').textContent = `Canal ${index + 1} · ${c.company}${c.year ? `, ${c.year}` : ''}`;
        const nombre = $('.gu-nombre');
        nombre.classList.toggle('logo', !!a.logo);
        nombre.innerHTML = a.logo ? `<img src="${esc(a.logo)}" alt="${esc(c.name)}" draggable="false" />` : `<span class="fit" data-min="64">${esc(c.name)}</span>`;
        const img = nombre.querySelector('img');
        if (img) img.onerror = () => ((nombre.innerHTML = `<span class="fit" data-min="64">${esc(c.name)}</span>`), nombre.classList.remove('logo'), K.fit(nombre));
        const t = K.visits()[c.id];
        $('.gu-frase').textContent = t ? `Entraste ${U.ago(t)}.` : 'Todavía no entras a este canal.';
        K.showConsole($('.gu-modelo'), ctx, c);
        K.fit($('.gu-aire'));
        if (animar && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const aire = $('.gu-aire');
          aire.classList.remove('gu-zap');
          void aire.offsetWidth;
          aire.classList.add('gu-zap');
        }
      }
      $('.gu-entrar').addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.enter();
      });

      // ---------- Atajos de abajo (Resumen, Ordenar, Ajustes) ----------
      function paintKf() {
        root.querySelectorAll('.gu-at').forEach((b, i) => b.classList.toggle('kf', kf.area === 'atajos' && i === kf.at));
        root.classList.toggle('gu-en-atajos', kf.area === 'atajos');
      }
      function runAtajo(a) {
        if (a === 'stats') ctx.openStats();
        else if (a === 'sort') ctx.openSort();
        else if (a === 'cfg') ctx.openSettings();
      }
      root.querySelectorAll('.gu-at').forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          runAtajo(b.dataset.a);
        })
      );
      function key(e) {
        const k = e.key;
        const n = ctx.consoles().length;
        if (kf.area === 'atajos') {
          if (k === 'ArrowDown') kf.at = Math.min(ATAJOS.length - 1, kf.at + 1);
          else if (k === 'ArrowUp') {
            if (kf.at > 0) kf.at--;
            else kf.area = 'lista';
          } else if (k === 'Escape' || k === 'Backspace') kf.area = 'lista';
          else if (k === 'Enter' || k === ' ') {
            e.preventDefault();
            kf.area = 'lista';
            paintKf();
            runAtajo(ATAJOS[kf.at].a);
            return true;
          } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
            kf.area = 'lista';
            ctx.select(ctx.index() + (k === 'ArrowRight' ? 1 : -1));
          } else return false;
          paintKf();
          return true;
        }
        if (k === 'ArrowDown' && ctx.index() >= n - 1) {
          kf.area = 'atajos';
          kf.at = 0;
          paintKf();
          return true;
        }
        if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowLeft') {
          ctx.select(ctx.index() + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1));
          return true;
        }
        return false;
      }

      // ---------- Jugados hace poco y logros recientes ----------
      function paintJuegos(games) {
        juegos = games || [];
        const rec = K.recent(juegos).slice(0, RECIENTES);
        const box = $('.gu-juegos');
        const g = rec[0];
        $('.gu-dato').innerHTML = g ? `Lo último que jugaste: <b>${esc(g.name)}</b>, ${esc(U.ago(g.lastPlayed))}` : '';
        if (!rec.length) box.innerHTML = '<div class="gu-vacio">Todavía no juegas nada: entra a un canal y elige un juego.</div>';
        else {
          box.innerHTML = rec
            .map((x) => `<div class="gu-juego" data-game-id="${esc(x.id)}" title="${esc(x.name)}"><div class="gu-juego-arte"></div>${x.playtimeMin ? `<small>${esc(U.hours(x.playtimeMin).replace(' jugadas', '').replace(' jugados', ''))}</small>` : ''}<span>${esc(x.name)}</span></div>`)
            .join('');
          box.querySelectorAll('.gu-juego').forEach((el, i) => K.paintThumb(el.querySelector('.gu-juego-arte'), rec[i]));
        }
        paintLogros();
      }
      let logrosReq = 0;
      async function paintLogros() {
        const req = ++logrosReq;
        const r = await K.recentAchievements(api, juegos, 3).catch(() => null);
        if (req !== logrosReq || !root.isConnected) return;
        const list = (r && r.list) || [];
        const box = $('.gu-logros');
        const filas = list
          .map((a) => `<div class="gu-logro ${K.achTier(a)}" data-game-id="${esc(a.gameId)}"><div class="gu-ic">${a.icon ? `<img src="${esc(a.icon)}" alt="" draggable="false" />` : IC.trofeo}</div><div class="gu-lt"><b class="fit" data-min="13">${esc(a.name)}</b><span class="fit" data-min="11">${esc([a.game, K.achRarity(a)].filter(Boolean).join(' · '))}</span></div><em>${esc(U.ago(a.unlockTime))}</em></div>`)
          .join('');
        const pct = r && r.total ? Math.round((r.done / r.total) * 100) : 0;
        box.innerHTML = `${filas || '<div class="gu-vacio">Sin logros recientes: juega algo con logros y aparecen aquí.</div>'}
          ${r && r.total ? `<div class="gu-res"><div><b>${r.week}</b><span>esta semana</span></div><div class="gu-barra"><i style="width:${pct}%"></i></div><div><b>${r.done}</b><span>de ${r.total} en total</span></div></div>` : ''}`;
        box.querySelectorAll('.gu-ic img').forEach((img) => (img.onerror = () => (img.outerHTML = IC.trofeo)));
        K.fit(box);
      }

      // ---------- En vivo: música, amigos, Grupo y la semana ----------
      function paintMusica(st) {
        if (st) cancion = st;
        const v = U.spotifyView(cancion || {});
        const box = $('.gu-musica');
        box.innerHTML = `<h3>${K.ICON.music}<span class="fit" data-min="14">${v.on ? `${v.playing ? 'Suena' : 'En pausa'} en ${esc(v.app)}` : 'Música'}</span>${v.on && v.playing ? '<span class="gu-eq"><i></i><i></i><i></i><i></i></span>' : ''}</h3>
          <div class="gu-m"><div class="gu-cov"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}>${v.cover ? '' : K.ICON.music}</div><div class="gu-mt"><b class="fit" data-min="14">${esc(v.title)}</b><span class="fit" data-min="12">${esc(v.artist)}</span></div></div>
          ${U.progressHtml(v, 'gu-prog')}
          ${v.on ? `<div class="gu-ctrl"><button data-m="prev" title="Anterior">${U.npIcon('prev')}</button><button class="big" data-m="toggle" title="${v.playing ? 'Pausar' : 'Reproducir'}">${U.npIcon(v.playing ? 'pause' : 'play')}</button><button data-m="next" title="Siguiente">${U.npIcon('next')}</button></div>` : ''}`;
        box.querySelectorAll('[data-m]').forEach((b) =>
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            K.musicKey(api, b.dataset.m);
            if (b.dataset.m === 'toggle' && cancion && cancion.running) paintMusica({ ...cancion, playing: !cancion.playing }); // se ve al tiro
          })
        );
        K.fit(box);
      }
      function paintAmigos({ status, online, list }) {
        const box = $('.gu-amigos');
        const head = `<h3>${IC.amigos}Amigos${status === 'ok' ? `<small>${online.length} en línea</small>` : ''}</h3>`;
        if (status !== 'ok') return (box.innerHTML = `${head}<div class="gu-msg">${esc(U.friendsMessage(status).t)}</div>`);
        if (!online.length) return (box.innerHTML = `${head}<div class="gu-msg">${list.length ? 'Nadie conectado ahora' : 'Todavía no tienes amigos en Steam'}</div>`);
        box.innerHTML =
          head +
          online
            .slice(0, AMIGOS)
            .map((f) => `<div class="gu-amigo${f.game ? ' juega' : ''}"><i>${f.avatar ? `<img src="${esc(f.avatar)}" alt="" draggable="false" />` : inicial(f.name)}</i><div><b class="fit" data-min="13">${esc(f.name)}</b><span class="fit" data-min="11">${esc(U.friendStatus(f))}</span></div></div>`)
            .join('');
        K.fit(box);
      }
      function paintGrupo(p) {
        const box = $('.gu-grupo');
        if (!p || !p.channel) return (box.innerHTML = `<h3>${IC.grupo}Grupo</h3><div class="gu-msg">${esc((p && p.message) || 'Conectando con Discord…')}</div>`);
        const gente = p.members || [];
        const habla = gente.find((m) => m.speaking);
        box.innerHTML = `<h3>${IC.grupo}<span class="fit" data-min="14">Grupo · ${esc(p.channel)}</span><small>${gente.length}</small></h3>
          <div class="gu-voces">${gente
            .slice(0, 5)
            .map((m) => `<i class="${m.speaking ? 'habla' : ''}${m.muted || m.deafened ? ' muda' : ''}" title="${esc(m.name)}">${m.avatar ? `<img src="${esc(m.avatar)}" alt="" draggable="false" />` : inicial(m.name)}</i>`)
            .join('')}<span class="fit" data-min="12">${esc(habla ? `Habla ${habla.name}` : p.guild || '')}</span></div>`;
        K.fit(box);
      }
      function paintSemana(w) {
        const b = (w && w.ok && w.buckets) || [];
        const max = Math.max(1, ...b.map((x) => x.sec));
        const top = w && w.top && w.top[0];
        $('.gu-semana').innerHTML = `<h3>${K.ICON.stats}Esta semana</h3>
          <div class="gu-tot"><b>${K.hoursText(w && w.ok ? w.totalSec : 0)}</b><span class="fit" data-min="11">${top ? `Más jugado: ${esc(top.name)}` : ''}</span></div>
          <div class="gu-barras">${b.map((x) => `<div class="${x.now ? 'hoy' : ''}"><i style="height:${Math.max(5, Math.round((x.sec / max) * 52))}px"></i>${esc(String(x.label || '').charAt(0))}</div>`).join('')}</div>`;
        K.fit($('.gu-semana'));
      }

      const reajustar = () => setTimeout(() => root.isConnected && K.fit(root), 60);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(reajustar);

      render();
      paintSemana(null);
      paintGrupo(null);
      data = K.live(api, { data: ({ games, week }) => (paintJuegos(games), paintSemana(week)), games: paintJuegos, music: paintMusica });
      social = K.social(api, { friends: paintAmigos, party: paintGrupo });

      return {
        vertical: true, // los canales van de arriba abajo (Mover usa ↑ ↓)
        render,
        update,
        key,
        visible(on) {
          data.visible(on);
          social.visible(on);
          if (on) reajustar();
        },
        unmount() {
          logrosReq++;
          data.dispose();
          social.dispose();
          root.innerHTML = '';
          root.style.removeProperty('--gu-acento');
          root.classList.remove('gu-en-atajos');
        },
      };
    },
  };
})();
