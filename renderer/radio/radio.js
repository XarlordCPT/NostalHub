// Ventana escondida de la Radio de YouTube: toca la dirección de audio que le manda main.js y le avisa cómo va
// (cada segundo, al empezar, al pausar, al terminar y si falla). Las teclas multimedia del teclado llegan aquí
// (Windows ve el audio de esta ventana) y se mandan como comandos.
(() => {
  const a = document.getElementById('audio');
  const send = (type, extra = {}) => window.radio.send({ type, pos: a.currentTime || 0, dur: a.duration || 0, ...extra });
  window.radio.onLoad(({ url, volume, title, artist, cover }) => {
    a.src = url;
    a.volume = Math.max(0, Math.min(1, Number(volume) || 0));
    a.play().catch((e) => send('error', { message: e.message }));
    if ('mediaSession' in navigator && title)
      navigator.mediaSession.metadata = new MediaMetadata({ title, artist: artist || '', artwork: cover ? [{ src: cover, sizes: '480x360', type: 'image/jpeg' }] : [] });
  });
  window.radio.onCmd((name, value) => {
    if (name === 'play') a.play().catch((e) => send('error', { message: e.message }));
    else if (name === 'pause') a.pause();
    else if (name === 'seek') a.currentTime = Number(value) || 0;
    else if (name === 'volume') a.volume = Math.max(0, Math.min(1, Number(value) || 0));
  });
  a.addEventListener('playing', () => send('playing'));
  a.addEventListener('pause', () => !a.ended && send('paused'));
  a.addEventListener('ended', () => send('ended'));
  a.addEventListener('error', () => {
    const e = a.error;
    send('error', { message: e ? `código ${e.code}${e.message ? `: ${e.message}` : ''}` : 'sin detalle' });
  });
  setInterval(() => !a.paused && send('time'), 1000);
  if ('mediaSession' in navigator)
    for (const [accion, cmd] of [['play', 'toggle'], ['pause', 'toggle'], ['nexttrack', 'next'], ['previoustrack', 'prev']])
      navigator.mediaSession.setActionHandler(accion, () => send('cmd', { cmd }));
  window.radio.ready();
})();
