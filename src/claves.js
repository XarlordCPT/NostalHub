// Claves privadas cifradas con tu cuenta de Windows (safeStorage de Electron; en Windows usa DPAPI): steam-api-key.txt,
// discord.txt, retroachievements.json, spotify.json y cache\discord-token.json.
// - Cada una se guarda cifrada en "<archivo>.cifrado". Solo se puede leer con tu usuario de Windows en este PC.
// - El archivo normal queda solo para pegar una clave a mano (como dice el manual): si trae una clave (tieneClave), se cifra
//   y el archivo vuelve a quedar con su plantilla vacía, o se borra si no tiene plantilla.
// - Antes de borrar el texto se comprueba que lo cifrado se lee igual. Si algo falla, el archivo normal se queda como estaba.
// - Si Windows no puede cifrar (raro), o fuera de Electron (las pruebas), todo sigue en texto como antes.
// - safeStorage funciona recién cuando la app está lista (app.whenReady): lo que se lee antes tiene que volver a leerse
//   después (retro.recargar(), spotifyWeb.recargar() en main.js).
// Nunca anota el contenido de una clave en el registro: solo el nombre del archivo y el error.

const fs = require('fs');
const path = require('path');

const SUFIJO = '.cifrado';

let cifrador = null; // { disponible(), cifrar(texto) → Buffer, descifrar(Buffer) → texto }
function porDefecto() {
  try {
    const { safeStorage } = require('electron');
    if (safeStorage && typeof safeStorage.encryptString === 'function') {
      return {
        disponible: () => {
          try {
            return safeStorage.isEncryptionAvailable();
          } catch {
            return false;
          }
        },
        cifrar: (t) => safeStorage.encryptString(t),
        descifrar: (b) => safeStorage.decryptString(b),
      };
    }
  } catch {}
  return { disponible: () => false };
}
const c = () => cifrador || (cifrador = porDefecto());
const activo = () => c().disponible();
// Para las pruebas: un cifrador de mentira (o null para volver al de Electron)
function usar(otro) {
  cifrador = otro;
  memo.clear();
}

const memo = new Map(); // archivo → { firma, texto } (Steam pide su clave en cada consulta)

function borrarArchivo(f) {
  try {
    fs.rmSync(f, { force: true });
  } catch {}
}
function escribirArchivo(f, texto) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.tmp`;
  fs.writeFileSync(tmp, texto);
  fs.renameSync(tmp, f);
}
// Cifra `texto` en <archivo>.cifrado y comprueba que se lee igual (si no, error y no se toca nada más)
function guardarCifrado(file, texto) {
  const k = c();
  const datos = k.cifrar(String(texto));
  if (k.descifrar(Buffer.from(datos)) !== String(texto)) throw new Error('lo cifrado no se lee igual');
  escribirArchivo(file + SUFIJO, datos);
  const st = fs.statSync(file + SUFIJO);
  memo.set(file, { firma: `${st.mtimeMs}:${st.size}`, texto: String(texto) }); // (así no se descifra de nuevo)
}
// Deja el archivo normal sin la clave: con su plantilla, o borrado
function limpiarPlano(file, plantilla) {
  if (plantilla != null) escribirArchivo(file, plantilla);
  else borrarArchivo(file);
}

// El texto de la clave, o null si no hay (o no se puede leer).
// tieneClave(texto): si el archivo normal trae una clave pegada a mano (si no, se usa la cifrada).
function leer(file, { tieneClave = (t) => !!String(t).trim(), plantilla = null, log = () => {} } = {}) {
  let plano = null;
  try {
    plano = fs.readFileSync(file, 'utf8');
  } catch {}
  // 1) Pegada a mano en el archivo normal (o todavía sin cifrar): se usa y, si se puede, se cifra
  if (plano != null && tieneClave(plano)) {
    if (activo()) {
      try {
        guardarCifrado(file, plano);
        limpiarPlano(file, plantilla);
      } catch (e) {
        log(`no se pudo cifrar ${path.basename(file)}: ${e.message}`);
      }
    }
    return plano;
  }
  // 2) La cifrada
  const cf = file + SUFIJO;
  let st = null;
  try {
    st = fs.statSync(cf);
  } catch {
    return plano; // (no hay: lo que tenga el archivo normal, por ejemplo su plantilla)
  }
  const firma = `${st.mtimeMs}:${st.size}`;
  const m = memo.get(file);
  if (m && m.firma === firma) return m.texto;
  if (!activo()) return null; // (todavía no está lista la app, o Windows no puede descifrar)
  try {
    const texto = c().descifrar(fs.readFileSync(cf));
    memo.set(file, { firma, texto });
    return texto;
  } catch (e) {
    log(`no se pudo descifrar ${path.basename(cf)}: ${e.message}`);
    return null;
  }
}

// Guarda la clave (cifrada si se puede). plantilla: lo que queda en el archivo normal, para pegar a mano.
function escribir(file, texto, { plantilla = null } = {}) {
  if (activo()) {
    guardarCifrado(file, texto);
    limpiarPlano(file, plantilla);
  } else {
    escribirArchivo(file, String(texto));
    borrarArchivo(file + SUFIJO);
    memo.delete(file);
  }
}

// Borra la clave (la normal y la cifrada)
function borrar(file) {
  borrarArchivo(file);
  borrarArchivo(file + SUFIJO);
  memo.delete(file);
}

module.exports = { leer, escribir, borrar, usar, activo, SUFIJO };
