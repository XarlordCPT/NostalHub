// Puente de la ventana escondida donde suena la Radio de YouTube (src/radio.js): recibe qué tocar y avisa cómo va.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('radio', {
  onLoad: (cb) => ipcRenderer.on('radio:load', (_e, p) => cb(p)),
  onCmd: (cb) => ipcRenderer.on('radio:cmd', (_e, name, value) => cb(name, value)),
  ready: () => ipcRenderer.send('radio:ready'),
  send: (evt) => ipcRenderer.send('radio:evento', evt),
});
