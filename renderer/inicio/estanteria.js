/* Menú principal, estilo "Vitrina" (NostalHub 2.0; antes "Estantería": el id sigue siendo 'estanteria' para no perder
   el estilo guardado en config.json). Las consolas de pie en una repisa de vidrio: la fila se desliza y la marcada sale
   al frente bajo el foco, con su placa y el botón Entrar. En la repisa de abajo, lo de todos los menús como objetos: la
   caja del último juego, los trofeos de los logros recientes, el vinilo de la música (gira mientras suena), las fotos
   de los amigos en línea, la radio del Grupo de Discord (late la voz de quien habla) y el taco de la semana.
   Consola nueva: no necesita nada propio. Revisar que su color (uiAccent) se lea sobre blanco, que su nombre quepa en
   la caja marcada (se achica solo) y que su icono.png / modelo.glb quepan en la caja.
   Lo que es de todos los estilos (qué consola está marcada, entrar, ordenar, mover, Ajustes, Resumen) lo maneja
   shell.js; este archivo solo dibuja. Contrato de un estilo (window.MenuStyles[id]):
     mount(root, ctx) → { render(), update(animate), key(e) → true si la usó, visible(on), unmount() }
   y opcionales: vertical (Mover con ↑ ↓), fixedOrder ('year': orden fijo) y preview(id, url) (foto nueva de un menú). */
(() => {
  const U = window.NostalHubUtil;
  const esc = U.escapeHtml;
  window.MenuStyles = window.MenuStyles || {};

  const K = window.HomeKit;
  const ICON = K.ICON;
  const BOTONES = [
    { a: 'stats', label: 'Resumen', key: 'R' },
    { a: 'sort', label: 'Ordenar', key: 'O' },
    { a: 'cfg', label: 'Ajustes', key: 'A', pad: 'Options' },
  ];
  // Las cajas de la repisa: chicas y la marcada grande; la fila se corre para dejar la marcada al centro
  const CAJA = 170;
  const CAJA_SEL = 320;
  const GAP = 26;
  const NOMBRE = { chico: 18, grande: 42 }; // tamaño del nombre (se achica si no cabe)
  const COPA = '<svg class="vit-copa" viewBox="0 0 48 48"><path d="M14 6h20v12a10 10 0 0 1-20 0Z" fill="currentColor"/><path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M21 28h6v8h-6zM16 36h16v6H16z" fill="currentColor"/></svg>';
  const COPAS = [92, 76, 66]; // alto de los 3 trofeos (el más nuevo, el más grande)

  // Cuánto mide un texto con una letra (para achicar el nombre de la consola sin esperar a que la caja crezca)
  const medidor = document.createElement('canvas').getContext('2d');
  function tamano(texto, peso, base, ancho) {
    medidor.font = `${peso} ${base}px Bahnschrift, 'Segoe UI', sans-serif`;
    const w = medidor.measureText(texto).width;
    return w > ancho ? Math.max(Math.round(base * 0.55), Math.floor((base * ancho) / w)) : base;
  }
  const inicial = (s) => esc(String(s || '?').trim().charAt(0).toUpperCase() || '?');

  window.MenuStyles.estanteria = {
    name: 'Vitrina',
    mount(root, ctx) {
      const { api } = ctx;
      root.innerHTML = `
        <div class="vit">
          <div class="vit-fondo"></div>
          <header class="vit-top">
            <div class="vit-marca">NostalHub</div>
            ${U.clockHtml('vit-reloj')}
            <div class="vit-acciones">${BOTONES.map((b) => `<button class="vit-btn" data-a="${b.a}">${ICON[b.a]}<span>${b.label}</span><kbd${b.pad ? ` data-pad="${b.pad}"` : ''}>${b.key}</kbd></button>`).join('')}<div class="vit-yo" hidden></div></div>
          </header>
          <div class="vit-repisa vit-r1"><div class="vit-foco"></div><div class="vit-ventana"><div class="vit-fila"></div></div><div class="vit-tabla"></div></div>
          <div class="vit-placa"><div class="vit-placa-tx"></div><button class="vit-entrar" tabindex="-1">Entrar <kbd>Enter</kbd></button></div>
          <div class="vit-repisa vit-r2">
            <div class="vit-objetos">
              <div class="vit-obj vit-o-juego"><div class="vit-juego"></div><div class="vit-tag"></div></div>
              <div class="vit-obj vit-o-logros"><div class="vit-trofeos"></div><div class="vit-tag"></div></div>
              <div class="vit-obj vit-o-musica"><div class="vit-vinilo"><div class="vit-disco"></div><div class="vit-funda"></div></div><div class="vit-tag vit-tag-ancha"></div></div>
              <div class="vit-obj vit-o-amigos"><div class="vit-fotos"></div><div class="vit-tag"></div></div>
              <div class="vit-obj vit-o-grupo"><div class="vit-radio"><div class="vit-rejilla"></div><div class="vit-voces"></div></div><div class="vit-tag"></div></div>
              <div class="vit-obj vit-o-semana"><div class="vit-taco"></div><div class="vit-tag"></div></div>
            </div>
            <div class="vit-tabla"></div>
          </div>
          <div class="vit-pista">← → elegir consola · Enter entrar · ↑ botones de arriba · A ajustes · R resumen · O ordenar</div>
        </div>`;
      const $ = (s) => root.querySelector(s);
      const fila = $('.vit-fila');
      const kf = { area: 'repisa', btn: 0 }; // ↑ lleva a los botones de arriba
      let data = null; // datos en vivo (HomeKit.live)
      let social = null; // amigos y Grupo (HomeKit.social)
      let orden = ''; // las consolas dibujadas (para redibujar si cambian)
      let antes = -1; // la consola marcada en el último dibujo (para animar solo si cambió)
      let juegos = [];
      let musica = null; // la última vista de la música (U.spotifyView)
      let ajusteTimer = null;

      // ---------- La repisa de las consolas ----------
      function render() {
        const list = ctx.consoles();
        const assets = ctx.assets();
        orden = list.map((c) => c.id).join();
        fila.innerHTML = '';
        list.forEach((c) => {
          const a = assets[c.id] || {};
          const caja = document.createElement('div');
          caja.className = 'vit-caja home-model';
          caja.dataset.id = c.id;
          caja.style.setProperty('--c', ctx.uiAccent(c.look || {}));
          caja.style.setProperty('--n', `${tamano(c.name, 500, NOMBRE.chico, CAJA - 24)}px`);
          caja.style.setProperty('--n-sel', `${tamano(c.name, 700, NOMBRE.grande, CAJA_SEL - 40)}px`);
          caja.innerHTML = `<div class="vit-ic"></div><span class="vit-n">${esc(c.name)}</span>${a.logo ? `<img class="vit-logo" src="${esc(a.logo)}" alt="" draggable="false" />` : ''}<em>${esc(c.company)}${c.year ? `, ${c.year}` : ''}</em>`;
          if (a.logo) {
            caja.classList.add('has-logo');
            caja.querySelector('.vit-logo').onerror = () => caja.classList.remove('has-logo');
          }
          const ic = caja.querySelector('.vit-ic');
          const showImage = () => {
            ic.querySelectorAll('.sel-model').forEach((m) => m.remove());
            if (a.icon) {
              const img = document.createElement('img');
              img.src = a.icon;
              img.alt = '';
              img.draggable = false;
              img.onerror = () => ((ic.innerHTML = ctx.GAMEPAD_SVG), ic.classList.add('pad'));
              ic.appendChild(img);
            } else {
              ic.innerHTML = ctx.GAMEPAD_SVG;
              ic.classList.add('pad');
            }
          };
          // Modelo 3D (consolas/<id>/modelo.glb): gira en la marcada y sus vecinas
          if (a.model && window.ConsoleModel) window.ConsoleModel.attach(ic, a.model, showImage, ctx.modelTilt(c.id));
          else showImage();
          caja.addEventListener('click', () => {
            const n = ctx.consoles().findIndex((x) => x.id === c.id);
            if (n === ctx.index()) ctx.enter();
            else ctx.select(n);
          });
          fila.appendChild(caja);
        });
        antes = -1;
        update(false);
      }

      function update(animate = true) {
        const list = ctx.consoles();
        const ids = list.map((c) => c.id);
        if (ids.slice().sort().join() !== orden.split(',').sort().join()) return render(); // cambiaron las consolas
        if (ids.join() !== orden) {
          // solo cambió el orden (Ordenar o Mover): las cajas se ponen en su lugar nuevo
          orden = ids.join();
          ids.forEach((id) => fila.appendChild(fila.querySelector(`.vit-caja[data-id="${id}"]`)));
        }
        const index = ctx.index();
        const cajas = [...fila.children];
        cajas.forEach((caja, i) => {
          const n = Math.abs(i - index);
          caja.classList.toggle('sel', n === 0);
          caja.classList.toggle('active', n === 0); // (el modelo 3D se dibuja en la marcada y las vecinas)
          caja.classList.toggle('near', n >= 1 && n <= 4); // (las que se ven en la repisa: su modelo 3D también se dibuja)
        });
        fila.style.transition = animate ? '' : 'none';
        fila.style.transform = `translateX(${960 - (index * (CAJA + GAP) + CAJA_SEL / 2)}px)`;
        if (!animate) void fila.offsetWidth;
        const c = list[index];
        if (c) {
          const a = ctx.assets()[c.id] || {};
          const acento = ctx.uiAccent(c.look || {});
          root.style.setProperty('--vit-acento', acento);
          root.style.setProperty('--vit-sobre', K.textOn(acento)); // la letra del botón Entrar
          const fondo = $('.vit-fondo');
          fondo.style.backgroundImage = a.background ? `url("${a.background}")` : '';
          fondo.classList.toggle('on', !!a.background);
          paintPlaca(c);
        }
        if (animate && index !== antes && !quieto()) {
          for (const [el, cls] of [[cajas[index], 'vit-llega'], [$('.vit-foco'), 'vit-parpadea'], [$('.vit-placa-tx'), 'vit-cambia']]) {
            if (!el) continue;
            el.classList.remove(cls);
            void el.offsetWidth;
            el.classList.add(cls);
          }
        }
        antes = index;
        paintKf();
        if (data && data.shown()) data.refresh();
      }
      const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

      // La placa en el borde de la repisa: el nombre y cuándo entraste por última vez
      function paintPlaca(c) {
        const t = K.visits()[c.id];
        const linea = [`${c.company}${c.year ? `, ${c.year}` : ''}`, t ? `Entraste ${U.ago(t)}` : 'Todavía no entras a esta consola'].join(' · ');
        $('.vit-placa-tx').innerHTML = `<b class="fit" data-min="18">${esc(c.name)}</b><span class="fit" data-min="14">${esc(linea)}</span>`;
        K.fit($('.vit-placa'));
      }
      $('.vit-entrar').addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.enter();
      });

      // ---------- Botones de arriba ----------
      function paintKf() {
        root.querySelectorAll('.vit-btn').forEach((b, i) => b.classList.toggle('kf', kf.area === 'arriba' && i === kf.btn));
        root.classList.toggle('vit-arriba', kf.area === 'arriba');
      }
      function runBtn(a) {
        if (a === 'stats') ctx.openStats();
        else if (a === 'sort') ctx.openSort();
        else if (a === 'cfg') ctx.openSettings();
      }
      root.querySelectorAll('.vit-btn').forEach((b) =>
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
          else if (k === 'ArrowDown' || k === 'Escape' || k === 'Backspace') kf.area = 'repisa';
          else if (k === 'Enter' || k === ' ') {
            e.preventDefault();
            kf.area = 'repisa';
            paintKf();
            runBtn(BOTONES[kf.btn].a);
            return true;
          } else return k === 'ArrowUp';
          paintKf();
          return true;
        }
        if (k === 'ArrowLeft' || k === 'ArrowRight') {
          ctx.select(ctx.index() + (k === 'ArrowRight' ? 1 : -1));
          return true;
        }
        if (k === 'ArrowUp') {
          kf.area = 'arriba';
          paintKf();
          return true;
        }
        return k === 'ArrowDown';
      }

      // ---------- La repisa de abajo ----------
      // La etiqueta de un objeto: el título y una línea (se achican si no caben). aviso: la línea es un mensaje largo
      // (Discord cerrado, falta conectar Steam…) y va en dos renglones
      const tag = (sel, b, span, extra = '', aviso = false) => {
        const el = $(`${sel} .vit-tag`);
        el.innerHTML = `<b class="fit" data-min="12">${b}</b>${span != null ? `<span class="${aviso ? 'vit-aviso' : 'fit'}" data-min="11">${span}</span>` : ''}${extra}`;
        K.fit(el);
      };

      // La caja del último juego (su carátula; si no tiene, su miniatura)
      function paintJuego(games) {
        juegos = games || [];
        const g = K.recent(juegos)[0];
        const caja = $('.vit-juego');
        const obj = $('.vit-o-juego');
        if (!g) {
          delete obj.dataset.gameId;
          K.paintThumb(caja, null); // (la deja vacía)
          caja.classList.add('vacia');
          tag('.vit-o-juego', 'Todavía nada', 'Entra a una consola y elige un juego');
          return;
        }
        caja.classList.remove('vacia');
        obj.dataset.gameId = g.id; // clic derecho → cambiar su imagen
        if (g.cover) {
          caja.innerHTML = '';
          caja.classList.remove('hk-compo');
          U.stillBackground(caja, g.cover);
        } else K.paintThumb(caja, g);
        caja.classList.toggle('apaisada', !g.cover);
        tag('.vit-o-juego', esc(g.name), esc(`Jugado ${K.playedLine(g)}`));
        paintLogros();
      }

      // Los trofeos de los logros recientes (el color, según qué tan raro es; el más nuevo brilla de vez en cuando)
      let logrosReq = 0;
      async function paintLogros() {
        const req = ++logrosReq;
        const r = await K.recentAchievements(api, juegos, 3).catch(() => null);
        if (req !== logrosReq || !root.isConnected) return;
        const list = (r && r.list) || [];
        $('.vit-trofeos').innerHTML = COPAS.map((t, i) => {
          const a = list[i];
          return `<div class="vit-trofeo ${a ? K.achTier(a) : 'vacio'}${i === 0 && a ? ' nuevo' : ''}" style="--t:${t}px"${a ? ` title="${esc(a.name)}"` : ''}>${COPA}<div class="vit-base"><span>${a ? esc(a.game) : '—'}</span></div></div>`;
        }).join('');
        const a = list[0];
        if (a) tag('.vit-o-logros', esc(a.name), esc([`Último logro ${U.ago(a.unlockTime)}`, K.achRarity(a)].filter(Boolean).join(' · ')));
        else tag('.vit-o-logros', 'Sin logros recientes', 'Juega algo con logros y aparecen aquí');
      }

      // El vinilo: la portada de la canción en la funda y el disco que gira mientras suena
      function paintMusica(st) {
        const v = U.spotifyView(st || {});
        musica = v;
        const obj = $('.vit-o-musica');
        obj.classList.toggle('suena', v.on && v.playing);
        obj.classList.toggle('off', !v.on);
        const funda = $('.vit-funda');
        funda.style.backgroundImage = v.cover ? `url("${v.cover}")` : '';
        funda.classList.toggle('con-portada', !!v.cover);
        funda.innerHTML = `${v.cover ? '' : ICON.music}<div class="vit-ctrl">
            <button data-m="prev" title="Anterior">${U.npIcon('prev')}</button>
            <button data-m="toggle" class="big" title="${v.playing ? 'Pausar' : 'Reproducir'}">${U.npIcon(v.playing ? 'pause' : 'play')}</button>
            <button data-m="next" title="Siguiente">${U.npIcon('next')}</button></div>`;
        tag('.vit-o-musica', esc(v.title), esc(v.on ? [v.artist, v.app].filter(Boolean).join(' · ') : v.artist), U.progressHtml(v, 'vit-prog'));
      }
      $('.vit-funda').addEventListener('click', (e) => {
        const b = e.target.closest('[data-m]');
        if (!b) return;
        e.stopPropagation();
        if (musica && musica.on) K.musicKey(api, b.dataset.m);
      });

      // Las fotos de los amigos en línea (azul: jugando)
      function paintAmigos({ status, online, list }) {
        $('.vit-fotos').innerHTML = online
          .slice(0, 4)
          .map((f, i) => `<div class="vit-foto${f.game ? ' juega' : ''}" style="--r:${[-5, 3, -2, 4][i]}deg" title="${esc(f.name)}"><i>${f.avatar ? `<img src="${esc(f.avatar)}" alt="" draggable="false" />` : inicial(f.name)}</i></div>`)
          .join('') || '<div class="vit-foto vacia" style="--r:-3deg"><i></i></div>';
        if (online.length) tag('.vit-o-amigos', `${online.length} ${online.length === 1 ? 'amigo' : 'amigos'} en línea`, esc(`${online[0].name}: ${U.friendStatus(online[0])}`));
        else if (status === 'ok' && list.length) tag('.vit-o-amigos', 'Nadie en línea', `Tus ${list.length} amigos están desconectados`);
        else tag('.vit-o-amigos', 'Amigos', esc(U.friendsMessage(status).t), '', true);
      }

      // La radio del Grupo de Discord: una ficha por persona; la de quien habla late
      function paintGrupo(p) {
        const gente = (p && p.members) || [];
        $('.vit-voces').innerHTML = gente
          .slice(0, 4)
          .map((m) => `<i class="${m.speaking ? 'habla' : ''}${m.muted || m.deafened ? ' muda' : ''}" title="${esc(m.name)}">${m.avatar ? `<img src="${esc(m.avatar)}" alt="" draggable="false" />` : inicial(m.name)}</i>`)
          .join('');
        $('.vit-o-grupo').classList.toggle('off', !p || !p.channel);
        if (p && p.channel) {
          const habla = gente.find((m) => m.speaking);
          tag('.vit-o-grupo', esc(`Grupo · ${p.channel}`), esc([`${gente.length} ${gente.length === 1 ? 'persona' : 'personas'}`, habla ? `habla ${habla.name}` : p.guild].join(' · ')));
        } else tag('.vit-o-grupo', 'Grupo', esc((p && p.message) || 'Conectando con Discord…'), '', true);
      }

      // El taco de la semana: una barra por día (hoy, del color de la consola)
      function paintSemana(w) {
        const b = (w && w.ok && w.buckets) || [];
        const max = Math.max(1, ...b.map((x) => x.sec));
        $('.vit-taco').innerHTML = b.map((x) => `<div class="${x.now ? 'hoy' : ''}"><i style="height:${Math.max(4, Math.round((x.sec / max) * 74))}px"></i>${esc(String(x.label || '').charAt(0))}</div>`).join('');
        const top = w && w.top && w.top[0];
        const total = w && w.ok ? w.totalSec : 0;
        tag('.vit-o-semana', total ? `${K.hoursText(total)} esta semana` : 'Sin horas esta semana', top ? esc(`Más jugado: ${top.name}`) : 'Juega algo y se anota aquí');
      }

      K.profile(api, (p) => {
        const yo = $('.vit-yo');
        if (!yo) return;
        yo.hidden = false;
        yo.title = p.name;
        yo.innerHTML = p.avatar ? `<img src="${esc(p.avatar)}" alt="" draggable="false" />` : `<b>${inicial(p.name)}</b>`;
      });

      // Al volver a mostrarse (o al cargar la letra), el texto se vuelve a medir
      const reajustar = () => {
        clearTimeout(ajusteTimer);
        ajusteTimer = setTimeout(() => K.fit(root), 60);
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(reajustar);

      render();
      paintSemana(null);
      paintGrupo(null);
      data = K.live(api, { data: ({ games, week }) => (paintJuego(games), paintSemana(week)), games: paintJuego, music: paintMusica });
      social = K.social(api, { friends: paintAmigos, party: paintGrupo });

      return {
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
          clearTimeout(ajusteTimer);
          data.dispose();
          social.dispose();
          root.innerHTML = '';
          root.style.removeProperty('--vit-acento');
          root.style.removeProperty('--vit-sobre');
          root.classList.remove('vit-arriba');
        },
      };
    },
  };
})();
