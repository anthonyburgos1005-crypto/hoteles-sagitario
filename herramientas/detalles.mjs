// Recortes de detalle hechos sobre la foto principal ya restaurada.
import sharp from 'sharp';
const D = 'src/assets/fotos/', r = (de, n, left, top, width, height) => sharp(`${D}${de}.jpg`).extract({ left, top, width, height }).jpeg({ quality: 92, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`${D}${n}.jpg`);
await r('habitacion-cama-grande', 'detalle-cama', 1080, 470, 1620, 1240);
// Encuadres propios de la portada, sin el televisor
import { mkdirSync } from 'node:fs'; mkdirSync('src/assets/portada', { recursive: true });
await r('habitacion-cama-grande', '../portada/ancha', 960, 350, 2880, 1611);
await r('habitacion-cama-grande', '../portada/alta', 1230, 350, 1330, 1611);
await r('habitacion-cama-grande', 'detalle-ropero', 2640, 60, 1200, 1600);
