// Convierte las rutas absolutas del inicio en relativas, para que funcione con doble clic
// y también dentro de una subcarpeta del hosting.
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'dist/index.html';
let t = readFileSync(f, 'utf8');
t = t.replaceAll('"/_astro/', '"./_astro/').replaceAll(', /_astro/', ', ./_astro/').replaceAll('(/_astro/', '(./_astro/').replaceAll('href="/favicon.svg"', 'href="./favicon.svg"').replaceAll('href="/apple-touch-icon.png"', 'href="./apple-touch-icon.png"');
writeFileSync(f, t);
console.log(/["( ]\/_astro\//.test(t) ? 'AVISO: quedan rutas absolutas' : 'dist/index.html listo, rutas relativas');
