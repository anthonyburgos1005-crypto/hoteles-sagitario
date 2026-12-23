// Edita los videos del hotel con Chrome sin cabeza (no necesita ffmpeg):
// recorta el mejor tramo, endereza la luz y el color, da nitidez, un acercamiento lento,
// viñeta suave y fundido al inicio y al final para que el bucle no salte.
// Uso:  node herramientas/editar-videos.mjs <carpeta-de-videos-originales> [nombre ...]
// Salida: src/assets/videos/<nombre>.mp4 y su portada <nombre>.jpg
import { armarMp4 } from './mp4.mjs';
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';

// [nombre, archivo original, inicio (s), fin (s), segundo de la portada (opcional)]
export const cortes = [
  ['l-recorrido', 'WhatsApp Video 2026-12-18 at 10.23.52 AM.mp4', 2.8, 9.1],
  ['l-matrimonial-2', 'WhatsApp Video 2026-12-18 at 10.18.39 AM.mp4', 1.3, 5.6],
  ['u-matrimonial', 'WhatsApp Video 2026-12-18 at 10.45.51 AM.mp4', 1.9, 3.3],
  ['u-simple', 'WhatsApp Video 2026-12-18 at 10.46.01 AM.mp4', 1.4, 3.2],
  ['m-king', 'WhatsApp Video 2026-12-18 at 9.48.25 AM.mp4', 6, 12.3],
  ['m-doble', 'WhatsApp Video 2026-12-18 at 9.34.33 AM.mp4', 3.0, 5.6],
  // 22 de diciembre: solo tramos sin papel, baño, personas ni movimientos bruscos
  ['l-king', 'WhatsApp Video 2026-12-22 at 10.38.30 PM.mp4', 2.3, 7.4, 4.1],
  ['l-king-cisnes', 'WhatsApp Video 2026-12-22 at 10.36.34 PM.mp4', 1.6, 6.1, 4.3],
  ['l-matrimonial-3', 'WhatsApp Video 2026-12-22 at 10.38.17 PM.mp4', 0.9, 4.8, 4.6],
  ['l-pasillo', 'WhatsApp Video 2026-12-22 at 10.37.11 PM.mp4', 1.4, 6.4, 2.1],
  ['l-ascensor', 'WhatsApp Video 2026-12-22 at 10.37.06 PM.mp4', 0.6, 4.1, 2.6],
  ['l-comun', 'WhatsApp Video 2026-12-22 at 10.37.13 PM.mp4', 0.1, 3.2, 0.6],
  ['m-matrimonial', 'IMG_9152.mp4', 5.9, 12.5, 7.2],
  ['m-individual', 'IMG_9159.mp4', 0.3, 4.2, 3.6],
];

const [dirs, ...solo] = process.argv.slice(2);
const carpetas = dirs.split(';');
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = path.resolve('src/assets/videos'); fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TEMP ?? '.', 'edv-'));
const puerto = 9600 + Math.floor(Math.random() * 300);
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${tmp}`, '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
let l; for (let i = 0; i < 60 && !l; i++) { await esperar(200); l = await fetch(`http://127.0.0.1:${puerto}/json`).then((r) => r.json()).then((x) => x.find((t) => t.type === 'page')).catch(() => null); }
const ws = new WebSocket(l.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const c = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, (d) => r(d.result ?? d)); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const r = await c('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result?.value; };

// Página de edición: un video fuente y un lienzo de 720 × 1280
const pagina = path.join(tmp, 'editor.html');
fs.writeFileSync(pagina, `<!doctype html><body style="margin:0;background:#000">
<svg width="0" height="0" style="position:absolute"><filter id="nitidez" color-interpolation-filters="sRGB"><feConvolveMatrix order="3" kernelMatrix="0 -0.55 0 -0.55 3.2 -0.55 0 -0.55 0" preserveAlpha="true"/></filter></svg>
<video id="v" muted playsinline></video><canvas id="c" width="720" height="1280"></canvas></body>`);
await c('Page.navigate', { url: pathToFileURL(pagina).href }); await esperar(800);

for (const [nombre, archivo, ini, fin, tPortada] of cortes) {
  if (solo.length && !solo.includes(nombre)) continue;
  const fuente = carpetas.map((d) => path.join(d, archivo)).find((p) => fs.existsSync(p));
  if (!fuente) { console.log('falta', archivo); continue; }
  const cortar = () => ev(`(async () => {
    const v = document.getElementById('v'), cv = document.getElementById('c'), x = cv.getContext('2d', { alpha: false });
    v.src = ${JSON.stringify(pathToFileURL(fuente).href)}; await new Promise((r) => v.readyState >= 1 ? r() : v.onloadedmetadata = r);
    const ini = ${ini}, fin = Math.min(${fin}, v.duration - 0.05), dur = fin - ini, W = cv.width, H = cv.height;
    const vig = x.createRadialGradient(W / 2, H * .46, H * .22, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,14,20,.42)');
    const dibujar = (t) => {
      const p = Math.min(1, Math.max(0, (t - ini) / dur)), z = 1.035 + p * 0.05; // acercamiento lento
      const s = Math.max(W / v.videoWidth, H / v.videoHeight) * z, w = v.videoWidth * s, h = v.videoHeight * s;
      x.filter = 'url(#nitidez) brightness(1.07) contrast(1.07) saturate(1.12)';
      x.imageSmoothingQuality = 'high'; x.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); x.filter = 'none';
      x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,214,160,.16)'; x.fillRect(0, 0, W, H); // luz cálida
      x.globalCompositeOperation = 'source-over'; x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const f = Math.min(1, (t - ini) / .45, (fin - t) / .45); if (f < 1) { x.fillStyle = 'rgba(21,28,37,' + (1 - Math.max(0, f)) + ')'; x.fillRect(0, 0, W, H); }
    };
    // portada: el cuadro del medio, sin fundido
    v.currentTime = ${tPortada ?? 'ini + dur * .5'}; await new Promise((r) => v.onseeked = r);
    { const p = .5, z = 1.06, s = Math.max(W / v.videoWidth, H / v.videoHeight) * z, w = v.videoWidth * s, h = v.videoHeight * s;
      x.filter = 'url(#nitidez) brightness(1.07) contrast(1.07) saturate(1.12)'; x.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); x.filter = 'none';
      x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,214,160,.16)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.fillStyle = vig; x.fillRect(0, 0, W, H); }
    const portada = cv.toDataURL('image/jpeg', .9).split(',')[1];
    if (${!!process.env.SOLO_PORTADA}) return { portada, dur };
    // cuadro por cuadro: no depende de la velocidad de la computadora
    const FPS = 30, n = Math.floor(dur * FPS), cuadros = []; let avcC, fallo;
    const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
    const enc = new VideoEncoder({ error: (e) => { fallo = String(e); }, output: (k, m) => { if (m?.decoderConfig?.description && !avcC) avcC = b64(new Uint8Array(m.decoderConfig.description)); const u = new Uint8Array(k.byteLength); k.copyTo(u); cuadros.push([k.type === 'key', b64(u)]); } });
    enc.configure({ codec: 'avc1.640028', width: W, height: H, framerate: FPS, bitrate: 2200000, latencyMode: 'realtime', avc: { format: 'avc' } });
    for (let i = 0; i < n && !fallo; i++) {
      const t = ini + (i + .5) / FPS; v.currentTime = t; await new Promise((r) => v.onseeked = r); dibujar(t);
      const q = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(q, { keyFrame: i % 60 === 0 }); q.close();
      if (enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 5));
    }
    await enc.flush(); return { cuadros, avcC, portada, dur, fallo };
  })()`);
  const r = await cortar();
  fs.writeFileSync(path.join(OUT, `${nombre}.jpg`), Buffer.from(r.portada, 'base64'));
  if (process.env.SOLO_PORTADA) { console.log(nombre, 'portada'); continue; }
  if (r.fallo || !r.cuadros?.length) { console.log('ERROR', nombre, r.fallo); continue; }
  const mp4 = armarMp4({ avcC: Buffer.from(r.avcC, 'base64'), cuadros: r.cuadros.map(([clave, d]) => ({ clave, datos: Buffer.from(d, 'base64') })), ancho: 720, alto: 1280, fps: 30 });
  fs.writeFileSync(path.join(OUT, `${nombre}.mp4`), mp4);
  console.log(nombre, (r.cuadros.length / 30).toFixed(1) + ' s', (mp4.length / 1e6).toFixed(2) + ' MB');
}
await Promise.race([c('Browser.close'), esperar(1500)]); await esperar(300); try { ch.kill(); } catch {} try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
