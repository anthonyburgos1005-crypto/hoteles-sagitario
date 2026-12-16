// Convierte las rutas absolutas del inicio en relativas, para que funcione con doble clic
// y también dentro de una subcarpeta del hosting.
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'dist/index.html';
let t = readFileSync(f, 'utf8');
t = t.replaceAll('"/_astro/', '"./_astro/').replaceAll(', /_astro/', ', ./_astro/').replaceAll('(/_astro/', '(./_astro/').replaceAll('href="/favicon.svg"', 'href="./favicon.svg"').replaceAll('href="/apple-touch-icon.png"', 'href="./apple-touch-icon.png"');
writeFileSync(f, t);
// La página de error puede abrirse desde cualquier dirección: usa la ruta completa del sitio.
const { hotel } = await import('../src/config/hotel.js'), base = hotel.dominio ? new URL(hotel.dominio).pathname.replace(/\/$/, '') : '';
if (base) { const e = 'dist/404.html'; writeFileSync(e, readFileSync(e, 'utf8').replaceAll('"/_astro/', `"${base}/_astro/`).replaceAll(', /_astro/', `, ${base}/_astro/`).replaceAll('(/_astro/', `(${base}/_astro/`).replace(/href="\/(?="|favicon|apple)/g, `href="${base}/`)); }
console.log(/["( ]\/_astro\//.test(t) ? 'AVISO: quedan rutas absolutas' : 'dist/index.html listo, rutas relativas');
