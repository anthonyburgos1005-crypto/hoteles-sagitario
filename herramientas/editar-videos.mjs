// Edita los videos del hotel con Chrome sin cabeza (no necesita ffmpeg):
// recorta el mejor tramo, endereza la luz y el color, da nitidez, un acercamiento lento,
// viñeta suave y fundido al inicio y al final para que el bucle no salte.
// Uso:  node herramientas/editar-videos.mjs <carpeta-de-videos-originales> [nombre ...]
// Salida: src/assets/videos/<nombre>.mp4 y su portada <nombre>.jpg
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';

// [nombre, archivo original, inicio (s), fin (s), segundo de la portada (opcional)]
export const cortes = [
  ['l-recorrido', 'WhatsApp Video 2026-12-18 at 10.23.52 AM.mp4', 2.8, 9.1],
  ['l-matrimonial', 'WhatsApp Video 2026-12-18 at 10.16.34 AM.mp4', 0, 6],
  ['l-simple', 'WhatsApp Video 2026-12-18 at 10.17.04 AM.mp4', 1.5, 7.5],
  ['l-matrimonial-2', 'WhatsApp Video 2026-12-18 at 10.18.39 AM.mp4', 1.3, 5.6],
  ['l-queen', 'WhatsApp Video 2026-12-18 at 10.19.18 AM.mp4', 2.4, 7.7, 7.1],
  ['u-matrimonial', 'WhatsApp Video 2026-12-18 at 10.45.51 AM.mp4', 0.2, 3.9],
  ['u-simple', 'WhatsApp Video 2026-12-18 at 10.46.01 AM.mp4', 0.2, 3.9],
  ['u-familiar', 'WhatsApp Video 2026-12-18 at 10.46.59 AM.mp4', 1.8, 5.2],
  ['m-bano', 'WhatsApp Video 2026-12-18 at 9.29.59 AM.mp4', 0, 5.5, 3.6],
  ['m-king', 'WhatsApp Video 2026-12-18 at 9.48.25 AM.mp4', 6, 12.3],
  ['m-individual', 'WhatsApp Video 2026-12-18 at 9.31.18 AM.mp4', 5, 10.5],
  ['m-doble', 'WhatsApp Video 2026-12-18 at 9.34.33 AM.mp4', 1, 7],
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
console.log('mp4 H.264:', await ev(`MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.640028')`));

for (const [nombre, archivo, ini, fin, tPortada] of cortes) {
  if (solo.length && !solo.includes(nombre)) continue;
  const fuente = carpetas.map((d) => path.join(d, archivo)).find((p) => fs.existsSync(p));
  if (!fuente) { console.log('falta', archivo); continue; }
  const r = await ev(`(async () => {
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
    v.currentTime = ini; await new Promise((r) => v.onseeked = r); dibujar(ini);
    const tipo = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.640028') ? 'video/mp4;codecs=avc1.640028' : 'video/webm;codecs=vp9';
    const rec = new MediaRecorder(cv.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 2200000 }), trozos = [];
    rec.ondataavailable = (e) => e.data.size && trozos.push(e.data);
    const listo = new Promise((r) => rec.onstop = r);
    await v.play();
    await new Promise((r) => { const paso = (_, m) => { dibujar(m.mediaTime); if (rec.state === 'inactive') rec.start(250); if (m.mediaTime >= fin) { v.pause(); r(); } else v.requestVideoFrameCallback(paso); }; v.requestVideoFrameCallback(paso); });
    await new Promise((r) => setTimeout(r, 120)); rec.stop(); await listo;
    const b = new Blob(trozos, { type: tipo }), datos = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); });
    return { datos, portada, tipo, dur };
  })()`);
  if (!r.datos) console.log('sin datos', r.tipo, r.dur, Object.keys(r));
  if (!r.datos) { fs.writeFileSync(path.join(OUT, `${nombre}.jpg`), Buffer.from(r.portada, 'base64')); console.log(nombre, 'portada'); continue; }
  const ext = r.tipo.startsWith('video/mp4') ? 'mp4' : 'webm';
  fs.writeFileSync(path.join(OUT, `${nombre}.${ext}`), Buffer.from(r.datos, 'base64'));
  fs.writeFileSync(path.join(OUT, `${nombre}.jpg`), Buffer.from(r.portada, 'base64'));
  console.log(nombre, ext, r.dur.toFixed(1) + ' s', (Buffer.from(r.datos, 'base64').length / 1e6).toFixed(2) + ' MB');
}
await c('Browser.close'); await esperar(500); try { ch.kill(); } catch {} fs.rmSync(tmp, { recursive: true, force: true });
