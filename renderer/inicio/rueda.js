/* Menú principal, estilo "Dial" (NostalHub 2.0; antes "Rueda y vista previa": el id sigue siendo 'rueda' para no perder
   el estilo guardado). Como el dial de una radio antigua: los nombres de las consolas van en un arco con sus marcas y una
   aguja fija en la marcada (al girar, el arco se mueve y el nombre que pasa por la aguja crece de a poco). A la derecha,
   la foto real del menú de la consola como una tele (NostalHub la toma unos segundos después de entrar a ella: shell.js →
   api.captureConsoleMenu, cache\vistas\<id>.jpg), y debajo lo de todos los menús: último juego, semana, último logro,
   música, amigos y Grupo. A la izquierda, la barra de íconos (Consolas, Resumen, Ordenar, Ajustes).
   Consola nueva: no necesita nada propio (su foto aparece sola después de entrar una vez). Su nombre se achica solo para
   no pasar de NOMBRE_MAX px de ancho en la aguja.
   Teclas: ↑ ↓ giran el dial; ← va a la barra de la izquierda (↑ ↓ y Enter; → o Esc vuelve). Contrato: ver estanteria.js. */
(() => {
  const U = window.NostalHubUtil;
  const K = window.HomeKit;
  const esc = U.escapeHtml;
  window.MenuStyles = window.MenuStyles || {};

  const HOME = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 16h20a9 9 0 0 1 8.6 11.4l-2 7a4.5 4.5 0 0 1-7.6 1.8L29 32H19l-4 4.2a4.5 4.5 0 0 1-7.6-1.8l-2-7A9 9 0 0 1 14 16Z"/><path d="M15 22v6M12 25h6"/></svg>';
  const TROFEO = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"><path d="M14 6h20v12a10 10 0 0 1-20 0Z"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7M24 28v8M16 42h16M18 36h12v6H18z"/></svg>';
  const RIEL = [
    { a: 'home', label: 'Consolas', icon: HOME },
    { a: 'stats', label: 'Resumen de horas (R)', icon: K.ICON.stats, key: 'R' },
    { a: 'sort', label: 'Ordenar consolas (O)', icon: K.ICON.sort, key: 'O' },
    { a: 'cfg', label: 'Ajustes (A)', icon: K.ICON.cfg, key: 'A', pad: 'Options' },
  ];
  // El dial: el centro del círculo queda fuera de la pantalla, a la izquierda
  const CX = -420;
  const CY = 540;
  const R = 860;
  const GRANDE = 118; // tamaño del nombre en la aguja
  const CHICO = 40; // y lejos de ella
  const NOMBRE_MAX = 420; // ancho máximo del nombre en la aguja (después viene la tele)
  const GIRO_MS = 620;
  const pos = (deg, r = R) => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)];
  // Ángulo según la distancia a la aguja (k con decimales mientras gira): las vecinas a 18°, las demás cada 15°
  const ang = (k) => Math.sign(k) * (18 * Math.min(Math.abs(k), 1) + Math.max(Math.abs(k) - 1, 0) * 15);
  const medidor = document.createElement('canvas').getContext('2d');
  function tope(nombre) {
    medidor.font = `600 ${GRANDE}px 'Segoe UI Variable Display', 'Segoe UI', sans-serif`;
    const w = medidor.measureText(nombre).width - 3 * nombre.length; // (con letter-spacing -3px)
    return Math.min(GRANDE, Math.floor((GRANDE * NOMBRE_MAX) / Math.max(1, w)));
  }
  const inicial = (s) => esc(String(s || '?').trim().charAt(0).toUpperCase() || '?');
  const cara = (x, cls = '') => `<i class="${cls}" title="${esc(x.name)}">${x.avatar ? `<img src="${esc(x.avatar)}" alt="" draggable="false" />` : inicial(x.name)}</i>`;

  window.MenuStyles.rueda = {
    name: 'Dial',
    mount(root, ctx) {
      const { api } = ctx;
      let marcas = '';
      for (let d = -90; d <= 90; d += 3) marcas += '<line />';
      const [ax1, ay1] = pos(0, R - 150);
      const [ax2, ay2] = pos(0, R - 30);
      root.innerHTML = `
        <div class="di">
          <nav class="di-riel">
            <div class="di-yo"></div>
            ${RIEL.map((r) => `<button class="di-b${r.a === 'cfg' ? ' fin' : ''}" data-a="${r.a}" title="${esc(r.label)}">${r.icon}${r.key ? `<kbd${r.pad ? ` data-pad="${r.pad}"` : ''}>${r.key}</kbd>` : ''}</button>`).join('')}
          </nav>
          <div class="di-dial">
            <svg class="di-arco" viewBox="0 0 900 1080"><circle cx="${CX}" cy="${CY}" r="${R - 40}" fill="none" stroke="rgba(234,242,250,0.14)" stroke-width="2"/><g class="di-marcas">${marcas}</g>
              <line x1="${ax1}" y1="${ay1}" x2="${ax2}" y2="${ay2}" class="di-aguja" stroke-width="5" stroke-linecap="round"/><circle cx="${ax2}" cy="${ay2}" r="7" class="di-aguja-punta"/></svg>
            <div class="di-nombres"></div>
          </div>
          <div class="di-info"></div>
          <div class="di-tele"><div class="di-pantalla"><div class="di-imagen"></div></div><div class="di-pie"></div></div>
          <div class="di-franja">
            <div class="di-f-juego"></div>
            <div class="di-f-semana"></div>
            <div class="di-f-logro"></div>
          </div>
          <div class="di-pildoras">
            <div class="di-pildora di-p-musica"></div>
            <div class="di-pildora di-p-amigos"></div>
            <div class="di-pildora di-p-grupo"></div>
          </div>
          <div class="di-pista">↑ ↓ girar el dial · Enter entrar · ← la barra de la izquierda · A ajustes</div>
        </div>`;
      const $ = (s) => root.querySelector(s);
      const caja = $('.di-nombres');
      const lineas = [...root.querySelectorAll('.di-marcas line')];
      const kf = { area: 'dial', riel: 0 };
      let ids = '';
      let nombres = []; // { el, small, tope }
      let giro = 0; // dónde está el dial (con decimales mientras gira)
      let anim = 0;
      let enAire = null;
      let previews = {};
      let juegos = [];
      let cancion = null;
      let data = null;
      let social = null;

      // ---------- El dial ----------
      function render() {
        const list = ctx.consoles();
        ids = list.map((c) => c.id).join();
        caja.innerHTML = list.map((c) => `<div class="di-nombre" data-id="${esc(c.id)}">${esc(c.name)}<small>${c.year || ''}</small></div>`).join('');
        nombres = [...caja.children].map((el, i) => ({ el, small: el.querySelector('small'), tope: tope(list[i].name) }));
        nombres.forEach(({ el }) =>
          el.addEventListener('click', () => {
            const n = ctx.consoles().findIndex((x) => x.id === el.dataset.id);
            if (n === ctx.index()) ctx.enter();
            else ctx.select(n);
          })
        );
        enAire = null;
        update(false);
      }
      function dibujar() {
        const n = nombres.length;
        nombres.forEach(({ el, small, tope: t }, i) => {
          let k = i - giro;
          k = ((((k + n / 2) % n) + n) % n) - n / 2; // da la vuelta: el dial no tiene fin
          const d = ang(k);
          const cerca = Math.max(0, 1 - Math.abs(k)); // 1 en la aguja, 0 a una consola de distancia
          const [x, y] = pos(d, R + 14);
          el.style.left = `${x}px`;
          el.style.top = `${y - cerca * 16}px`;
          el.style.fontSize = `${CHICO + cerca * (t - CHICO)}px`;
          el.style.fontWeight = cerca > 0.5 ? 600 : 300;
          el.style.letterSpacing = `${-cerca * 3}px`;
          el.style.opacity = Math.abs(d) > 52 ? 0 : Math.max(0.14, 1 - Math.abs(d) / 56);
          el.style.pointerEvents = Math.abs(d) > 52 ? 'none' : '';
          small.style.opacity = 1 - cerca;
        });
        // Las marcas giran con el dial (15° por consola)
        const off = -giro * 15;
        const corr = ((off % 3) + 3) % 3;
        lineas.forEach((l, j) => {
          const base = -90 + j * 3;
          const d = base + corr;
          const largo = Math.round(base + off) % 15 === 0 ? 26 : 12;
          const [x1, y1] = pos(d, R - 40);
          const [x2, y2] = pos(d, R - 40 - largo);
          l.setAttribute('x1', x1);
          l.setAttribute('y1', y1);
          l.setAttribute('x2', x2);
          l.setAttribute('y2', y2);
          l.setAttribute('stroke-width', largo > 12 ? 3 : 2);
        });
      }
      // Gira de a poco hasta la consola elegida, por el camino más corto
      function girarA(destino, animar) {
        cancelAnimationFrame(anim);
        const n = nombres.length;
        if (!animar || !n || matchMedia('(prefers-reduced-motion: reduce)').matches) {
          giro = destino;
          return dibujar();
        }
        const desde = giro;
        let hasta = destino;
        if (hasta - desde > n / 2) hasta -= n;
        if (desde - hasta > n / 2) hasta += n;
        const t0 = performance.now();
        const paso = (t) => {
          const p = Math.min(1, (t - t0) / GIRO_MS);
          giro = desde + (hasta - desde) * (1 - Math.pow(1 - p, 3));
          dibujar();
          if (p < 1) anim = requestAnimationFrame(paso);
          else {
            giro = destino;
            dibujar();
          }
        };
        anim = requestAnimationFrame(paso);
      }
      function update(animate = true) {
        const list = ctx.consoles();
        if (list.map((c) => c.id).join() !== ids) return render();
        const index = ctx.index();
        const c = list[index];
        nombres.forEach(({ el }) => el.classList.toggle('sel', !!c && el.dataset.id === c.id));
        girarA(index, animate);
        if (c && c.id !== enAire) marcar(c, animate && enAire !== null);
        paintKf();
        if (data && data.shown()) data.refresh();
      }

      // ---------- La marcada: su información y la tele con la foto de su menú ----------
      function marcar(c, animar) {
        enAire = c.id;
        const look = c.look || {};
        root.style.setProperty('--di-acento', look.accent || '#4cc2ff');
        const visto = K.visits()[c.id];
        $('.di-info').innerHTML = `<div class="di-emp">${esc(c.company)}${c.year ? ` · ${c.year}` : ''}</div><div class="di-fila"><button class="di-entrar" tabindex="-1">Entrar <kbd>Enter</kbd></button><div class="di-dato">${visto ? `Tu última visita: <b>${esc(U.ago(visto))}</b>` : 'Todavía no entras a esta consola'}</div></div>`;
        $('.di-entrar').addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.enter();
        });
        pintarTele(c);
        if (animar && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          for (const el of [$('.di-info'), $('.di-pantalla')]) {
            el.classList.remove('di-cambia');
            void el.offsetWidth;
            el.classList.add('di-cambia');
          }
        }
      }
      function pintarTele(c) {
        const look = c.look || {};
        const img = $('.di-imagen');
        const url = previews[c.id];
        img.classList.toggle('vacia', !url);
        if (url) {
          img.style.background = '';
          img.innerHTML = `<img src="${esc(url)}" alt="" draggable="false" />`;
          img.querySelector('img').onerror = () => (delete previews[c.id], pintarTele(c));
          $('.di-pie').textContent = `Así se ve el menú de la ${c.name}`;
        } else {
          // Todavía no hay foto: su fondo, su imagen y cómo conseguirla
          const a = ctx.assets()[c.id] || {};
          img.style.background = a.background ? `center / cover no-repeat url("${a.background}")` : look.background || look.base || '#222';
          img.innerHTML = `<div class="di-tele-pic"></div><div class="di-tele-tx" style="color:${esc(look.text || '#fff')}">Entra una vez a la ${esc(c.name)} y aquí verás su menú</div>`;
          K.showConsole(img.querySelector('.di-tele-pic'), ctx, c);
          $('.di-pie').textContent = `${c.name}: todavía sin foto de su menú`;
        }
      }
      if (api.getConsolePreviews)
        api.getConsolePreviews().then((p) => {
          previews = p || {};
          const c = ctx.consoles().find((x) => x.id === enAire);
          if (c) pintarTele(c);
        });

      // ---------- Barra de la izquierda ----------
      function paintKf() {
        root.querySelectorAll('.di-b').forEach((b, i) => {
          b.classList.toggle('kf', kf.area === 'riel' && i === kf.riel);
          b.classList.toggle('on', b.dataset.a === 'home' && kf.area === 'dial');
        });
      }
      function runRiel(a) {
        kf.area = 'dial';
        paintKf();
        if (a === 'stats') ctx.openStats();
        else if (a === 'sort') ctx.openSort();
        else if (a === 'cfg') ctx.openSettings();
      }
      root.querySelectorAll('.di-b').forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          runRiel(b.dataset.a);
        })
      );
      K.profile(api, (p) => {
        const yo = $('.di-yo');
        if (!yo) return;
        yo.title = p.name;
        yo.innerHTML = p.avatar ? `<img src="${esc(p.avatar)}" alt="" draggable="false" />` : `<b>${inicial(p.name)}</b>`;
      });
      function key(e) {
        const k = e.key;
        if (kf.area === 'riel') {
          if (k === 'ArrowDown') kf.riel = Math.min(RIEL.length - 1, kf.riel + 1);
          else if (k === 'ArrowUp') kf.riel = Math.max(0, kf.riel - 1);
          else if (k === 'ArrowRight' || k === 'Escape' || k === 'Backspace') kf.area = 'dial';
          else if (k === 'Enter' || k === ' ') {
            e.preventDefault();
            runRiel(RIEL[kf.riel].a);
            return true;
          } else return k === 'ArrowLeft';
          paintKf();
          return true;
        }
        if (k === 'ArrowUp' || k === 'ArrowDown') {
          // El dial no tiene fin: de la última se pasa a la primera (y gira por el camino corto)
          const n = ctx.consoles().length;
          if (n) ctx.select((ctx.index() + (k === 'ArrowDown' ? 1 : -1) + n) % n);
          return true;
        }
        if (k === 'ArrowLeft') {
          kf.area = 'riel';
          kf.riel = 0;
          paintKf();
          return true;
        }
        return k === 'ArrowRight';
      }

      // ---------- Debajo de la tele: último juego, semana y último logro ----------
      const pinta = (sel, html) => {
        const el = $(sel);
        el.innerHTML = html;
        K.fit(el);
        return el;
      };
      function paintJuego(games) {
        juegos = games || [];
        const g = K.recent(juegos)[0];
        const el = pinta('.di-f-juego', `<div class="di-cov"></div><div class="di-tx"><small>Lo último que jugaste</small><b class="fit" data-min="14">${g ? esc(g.name) : 'Todavía nada'}</b><span class="fit" data-min="12">${g ? esc(K.playedLine(g)) : 'Entra a una consola y elige un juego'}</span></div>`);
        if (g) el.dataset.gameId = g.id; // clic derecho → cambiar su imagen
        else delete el.dataset.gameId;
        K.paintThumb(el.querySelector('.di-cov'), g);
        paintLogro();
      }
      function paintSemana(w) {
        const b = (w && w.ok && w.buckets) || [];
        const max = Math.max(1, ...b.map((x) => x.sec));
        pinta('.di-f-semana', `<div class="di-ic">${K.ICON.stats}</div><div class="di-tx"><small>Esta semana</small><b>${K.hoursText(w && w.ok ? w.totalSec : 0)}</b><div class="di-barras">${b.map((x) => `<i class="${x.now ? 'hoy' : ''}" style="height:${Math.max(3, Math.round((x.sec / max) * 30))}px"></i>`).join('')}</div></div>`);
      }
      let logroReq = 0;
      async function paintLogro() {
        const req = ++logroReq;
        const r = await K.recentAchievements(api, juegos, 1).catch(() => null);
        if (req !== logroReq || !root.isConnected) return;
        const a = r && r.list && r.list[0];
        if (!a) return pinta('.di-f-logro', `<div class="di-ic">${TROFEO}</div><div class="di-tx"><small>Logros</small><b>Sin logros recientes</b><span>Juega algo con logros</span></div>`);
        const el = pinta(
          '.di-f-logro',
          `<div class="di-ic ${K.achTier(a)}">${a.icon ? `<img src="${esc(a.icon)}" alt="" draggable="false" />` : TROFEO}</div><div class="di-tx"><small class="fit" data-min="12">Último logro · ${esc(U.ago(a.unlockTime))}</small><b class="fit" data-min="14">${esc(a.name)}</b><span class="fit" data-min="12">${esc([a.game, r.week ? `${r.week} esta semana` : ''].filter(Boolean).join(' · '))}</span></div>`
        );
        const img = el.querySelector('.di-ic img');
        if (img) img.onerror = () => (img.outerHTML = TROFEO);
      }

      // ---------- Abajo: música, amigos y Grupo ----------
      function paintMusica(st) {
        if (st) cancion = st;
        const v = U.spotifyView(cancion || {});
        const el = pinta(
          '.di-p-musica',
          `<div class="di-disco"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}>${v.cover ? '' : K.ICON.music}${v.on && v.playing ? '<span class="di-eq"><i></i><i></i><i></i></span>' : ''}</div>
          <div class="di-tx"><b class="fit" data-min="13">${esc(v.title)}</b><span class="fit" data-min="11">${esc(v.on ? [v.artist, v.app].filter(Boolean).join(' · ') : v.artist)}</span></div>
          ${v.on ? `<div class="di-ctrl"><button data-m="prev" title="Anterior">${U.npIcon('prev')}</button><button class="big" data-m="toggle" title="${v.playing ? 'Pausar' : 'Reproducir'}">${U.npIcon(v.playing ? 'pause' : 'play')}</button><button data-m="next" title="Siguiente">${U.npIcon('next')}</button></div>` : ''}`
        );
        el.querySelectorAll('[data-m]').forEach((b) =>
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            K.musicKey(api, b.dataset.m);
            if (b.dataset.m === 'toggle' && cancion && cancion.running) paintMusica({ ...cancion, playing: !cancion.playing }); // se ve al tiro
          })
        );
      }
      function paintAmigos({ status, online, list }) {
        if (status !== 'ok') return pinta('.di-p-amigos', `<div class="di-tx"><b>Amigos</b><span class="fit" data-min="11">${esc(U.friendsMessage(status).t)}</span></div>`);
        const f = online[0];
        pinta(
          '.di-p-amigos',
          `${online.length ? `<div class="di-caras">${online.slice(0, 3).map((x) => cara(x, x.game ? 'juega' : '')).join('')}</div>` : ''}<div class="di-tx"><b>${online.length ? `${online.length} ${online.length === 1 ? 'amigo' : 'amigos'}` : 'Nadie en línea'}</b><span class="fit" data-min="11">${f ? esc(`${f.name}: ${U.friendStatus(f)}`) : esc(list.length ? `${list.length} desconectados` : 'Amigos de Steam')}</span></div>`
        );
      }
      function paintGrupo(p) {
        if (!p || !p.channel) return pinta('.di-p-grupo', `<div class="di-tx"><b>Grupo</b><span class="fit" data-min="11">${esc((p && p.message) || 'Conectando con Discord…')}</span></div>`);
        const gente = p.members || [];
        const habla = gente.find((m) => m.speaking);
        pinta('.di-p-grupo', `<div class="di-caras">${gente.slice(0, 3).map((m) => cara(m, `${m.speaking ? 'habla' : ''}${m.muted || m.deafened ? ' muda' : ''}`)).join('')}</div><div class="di-tx"><b class="fit" data-min="13">Grupo · ${esc(p.channel)}</b><span class="fit" data-min="11">${esc(habla ? `Habla ${habla.name}` : p.guild || '')}</span></div>`);
      }

      const reajustar = () => setTimeout(() => root.isConnected && K.fit(root), 60);
      if (document.fonts && document.fonts.ready)
        document.fonts.ready.then(() => {
          // (la letra del dial ya cargó: se mide de nuevo cuánto cabe cada nombre)
          const list = ctx.consoles();
          nombres.forEach((n, i) => list[i] && (n.tope = tope(list[i].name)));
          dibujar();
          reajustar();
        });

      render();
      paintSemana(null);
      paintGrupo(null);
      data = K.live(api, { data: ({ games, week }) => (paintJuego(games), paintSemana(week)), games: paintJuego, music: paintMusica });
      social = K.social(api, { friends: paintAmigos, party: paintGrupo });

      return {
        vertical: true, // el dial gira de arriba abajo (Mover usa ↑ ↓)
        render,
        update,
        key,
        // Llegó la foto nueva del menú de una consola (shell.js la toma al entrar)
        preview(id, url) {
          previews[id] = url;
          if (id === enAire) {
            const c = ctx.consoles().find((x) => x.id === id);
            if (c) pintarTele(c);
          }
        },
        visible(on) {
          data.visible(on);
          social.visible(on);
          if (!on) return;
          const c = ctx.consoles().find((x) => x.id === enAire);
          if (c) marcar(c, false); // ("tu última visita" cambió)
          reajustar();
        },
        unmount() {
          cancelAnimationFrame(anim);
          logroReq++;
          data.dispose();
          social.dispose();
          root.innerHTML = '';
          root.style.removeProperty('--di-acento');
        },
      };
    },
  };
})();
