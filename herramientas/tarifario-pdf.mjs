// Genera el PDF de tarifarios (una página por sede) con los datos de src/config/hotel.js.
// Uso:  node herramientas/tarifario-pdf.mjs      Salida: public/tarifarios-hoteles-sagitario.pdf
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { sedes, hotel, promociones } from '../src/config/hotel.js';

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const tmp = fs.mkdtempSync(path.join(process.env.TEMP ?? '.', 'pdf-'));
const fotoDe = (n) => ['src/assets/fotos', 'src/assets/videos'].map((d) => `${d}/${n}.jpg`).find((p) => fs.existsSync(p));
const preparar = async (n, w) => { const o = path.join(tmp, `${n}-${w}.jpg`); if (!fs.existsSync(o)) await sharp(fotoDe(n)).resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toFile(o); return pathToFileURL(o).href; };
const fuente = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.resolve('node_modules/@fontsource-variable/mona-sans/files', f)).toString('base64');
const encuadre = { moquegua: '50% 57%', libertad: '50% 94%', urquieta: '50% 86%' };
const logo = `<svg viewBox="0 0 1285 418" fill="currentColor" aria-hidden="true"><path d="M0 418 306 114l93 91-56 59-37-37L115 418Z"/><path d="M333 418V310L645 0l310 310v108h-78v-76L644 114 413 342v76Z"/><path d="m888 205 93-91 304 304h-108L984 224l-43 36Z"/><path d="M593 217h43v43h-43ZM648 217h43v43h-43ZM593 271h43v43h-43ZM648 271h43v43h-43Z"/></svg>`;

// El degradado va como imagen: algunos lectores de PDF pintan de rosado los degradados con transparencia.
const velo = 'data:image/png;base64,' + (await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="400"><linearGradient id="g" x2="0" y2="1"><stop stop-color="#151c25" stop-opacity="0"/><stop offset="1" stop-color="#151c25" stop-opacity=".93"/></linearGradient><rect width="8" height="400" fill="url(#g)"/></svg>')).png().toBuffer()).toString('base64');

const paginas = [];
for (const s of sedes) {
  const fachada = await preparar(s.fachada, 1100);
  const filas = [];
  for (const h of s.habitaciones) {
    const m = h.fotos[0] ?? h.videos?.[0];
    filas.push(`<li>${m ? `<img src="${await preparar(m, 420)}" alt="">` : '<span class="sinfoto">' + logo + '</span>'}
      <div><strong>${h.nombre}</strong>${[h.cama, h.capacidad].filter(Boolean).length ? `<small>${[h.cama, h.capacidad].filter(Boolean).join(', ')}</small>` : ''}</div>
      <p class="precio"><small>S/</small>${h.precio}<span>por noche</span></p></li>`);
  }
  paginas.push(`<section class="pagina">
    <header><div class="marca">${logo}<span>Hoteles Sagitario</span></div><p>${s.principal ? 'Sede principal' : 'Sede'} en Moquegua</p></header>
    <div class="portada"><img src="${fachada}" alt="" style="object-position: ${encuadre[s.id] ?? '50% 50%'}"><div class="titulo"><p class="nombre-marca">${s.marca}</p><h1>${s.nombre}</h1><p class="ref">${s.referencia}</p></div></div>
    <div class="cuerpo">
      <h2>Tarifario</h2>
      <ul class="lista">${filas.join('')}</ul>
      <div class="notas"><p>Precios por habitación y por noche. ${s.notas.join(' ')}</p><p class="promo">${promociones}</p></div>
    </div>
    <footer><p>Reservas y cotizaciones por WhatsApp <strong>${hotel.telefono}</strong></p><p>${s.calle}, Moquegua</p></footer>
  </section>`);
}

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face { font-family: Mona; src: url(${fuente('mona-sans-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 900; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Mona, sans-serif; color: #151c25; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pagina { width: 210mm; height: 297mm; display: grid; grid-template-rows: auto 80mm minmax(0, 1fr) auto; background: #f5f6f6; page-break-after: always; overflow: hidden; }
header { display: flex; justify-content: space-between; align-items: center; padding: 9mm 14mm 6mm; background: #151c25; color: #f5f6f6; font-size: 9.5pt; }
header p { color: #e2b98f; }
.marca { display: flex; align-items: center; gap: 3mm; font-weight: 560; font-size: 11pt; }
.marca svg { width: 15mm; color: #e2b98f; }
.portada { position: relative; background: #151c25; }
.portada img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 42%; opacity: .92; }
.titulo { position: absolute; inset: auto 0 0; padding: 18mm 14mm 7mm; background: url(${velo}) 0 0 / 100% 100%; color: #fff; }
.nombre-marca { color: #e2b98f; font-weight: 600; font-size: 10pt; }
h1 { font-weight: 320; font-size: 29pt; letter-spacing: -.03em; line-height: 1.05; margin: 1.5mm 0 1.5mm; }
.ref { font-size: 10.5pt; color: #e4e8eb; }
.cuerpo { padding: 7mm 14mm 0; display: flex; flex-direction: column; }
h2 { font-weight: 320; font-size: 20pt; letter-spacing: -.02em; color: #7a3f27; margin-bottom: 4mm; }
.lista { display: grid; gap: 2mm; }
.lista li { display: grid; grid-template-columns: 30mm 1fr auto; gap: 5mm; align-items: center; background: #fff; padding-right: 6mm; min-height: 18mm; }
.lista img, .sinfoto { width: 30mm; height: 18mm; object-fit: cover; display: block; }
.sinfoto { display: grid; place-items: center; background: #232d38; color: #e2b98f; }
.sinfoto svg { width: 13mm; opacity: .7; }
.lista strong { display: block; font-size: 12.5pt; font-weight: 580; }
.lista small { font-size: 9pt; color: #465260; }
.precio { text-align: right; font-size: 21pt; font-weight: 330; letter-spacing: -.02em; color: #7a3f27; line-height: 1; }
.precio small { font-size: 10pt; font-weight: 600; margin-right: 1mm; }
.precio span { display: block; font-size: 7.5pt; font-weight: 500; letter-spacing: 0; color: #465260; margin-top: 1mm; }
.notas { margin-top: auto; padding: 5mm 0 6mm; font-size: 9pt; color: #465260; display: grid; gap: 2.5mm; }
.promo { background: #7a3f27; color: #fff; padding: 3mm 4mm; font-weight: 560; font-size: 9.5pt; }
footer { display: flex; justify-content: space-between; padding: 5mm 14mm 7mm; background: #151c25; color: #c3ccd4; font-size: 9pt; }
footer strong { color: #ffd992; font-weight: 600; }
</style></head><body>${paginas.join('')}</body></html>`;
const pagina = path.join(tmp, 'tarifario.html'); fs.writeFileSync(pagina, html);

const puerto = 9800 + Math.floor(Math.random() * 150);
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${path.join(tmp, 'perfil')}`, '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
let l; for (let i = 0; i < 60 && !l; i++) { await esperar(200); l = await fetch(`http://127.0.0.1:${puerto}/json`).then((r) => r.json()).then((x) => x.find((t) => t.type === 'page')).catch(() => null); }
const ws = new WebSocket(l.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const c = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, (d) => r(d.result ?? d)); ws.send(JSON.stringify({ id: i, method, params })); });
await c('Page.navigate', { url: pathToFileURL(pagina).href }); await esperar(2500);
const r = await c('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/tarifarios-hoteles-sagitario.pdf', Buffer.from(r.data, 'base64'));
if (process.argv.includes('--vista')) for (let k = 0; k < sedes.length; k++) { await c('Emulation.setDeviceMetricsOverride', { width: 794, height: 1123, deviceScaleFactor: 1, mobile: false }); await c('Runtime.evaluate', { expression: `scrollTo(0, ${k * 1123})` }); await esperar(300); const s = await c('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`.git/pdf-${k}.jpg`, Buffer.from(s.data, 'base64')); }
await c('Browser.close'); await esperar(500); try { ch.kill(); } catch {} try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
console.log('PDF listo:', (fs.statSync('public/tarifarios-hoteles-sagitario.pdf').size / 1e6).toFixed(2), 'MB');
