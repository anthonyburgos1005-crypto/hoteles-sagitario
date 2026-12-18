// Genera la imagen que se ve al compartir la web (og.jpg) y el icono para celulares.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const trazos = readFileSync('src/components/Logo.astro', 'utf8').match(/<path[^>]+>/g).join('').replace(/class="[^"]*"/g, '');
const capa = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#11161d" stop-opacity=".9"/><stop offset=".75" stop-color="#11161d" stop-opacity=".25"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><g transform="translate(80 250) scale(.22)" fill="#e2b98f">${trazos}</g><g font-family="Segoe UI, Arial" fill="#fff"><text x="78" y="440" font-size="72" font-weight="400">Hoteles Sagitario</text><text x="80" y="506" font-size="34">Tu descanso también forma parte del viaje</text></g></svg>`);
const tira = await Promise.all(['m-fachada', 'l-fachada', 'u-fachada'].map((n) => sharp(`src/assets/fotos/${n}.jpg`).resize(400, 630, { fit: 'cover', position: 'centre' }).toBuffer()));
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#151c25' } }).composite(tira.map((input, i) => ({ input, left: i * 400, top: 0 }))).jpeg().toBuffer().then((b) => sharp(b).composite([{ input: capa }]).jpeg({ quality: 84 }).toFile('public/og.jpg'));
// (og.jpg: las tres fachadas con el nombre encima)
await sharp('public/favicon.svg', { density: 300 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
