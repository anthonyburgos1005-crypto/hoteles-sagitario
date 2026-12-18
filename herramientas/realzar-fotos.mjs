// Retoque de las fotos de las sedes (más rápido que restaurar-fotos.mjs, pensado para fotos de celular nítidas).
// Recorta, quita papeles pegados, neutraliza el color con una zona de pared blanca, abre la luz con un
// hombro suave (sin quemar blancos), da color y nitidez, y amplía 1,5×.
// Uso:  node herramientas/realzar-fotos.mjs [nombre ...]      Fuentes: /fuentes      Salida: src/assets/fotos
import sharp from 'sharp';

// recorte: [x, y, ancho, alto] en píxeles del original · pared: [x, y, ancho, alto] en 0..1 del recorte
// papeles: zonas a borrar, en píxeles del original. modo 'lados' rellena con el color de los bordes
// izquierdo y derecho (paredes o columnas lisas); modo 'copia' busca al costado un trozo igual (rejas, cerámicos);
// modo 'vertical' rellena con el color de arriba y de abajo (objetos sobre una sábana lisa).
export const fotos = {
  // ── Calle Moquegua 369 (sede principal) ──
  'm-fachada': { de: 'm-fachada.jpg', recorte: [40, 0, 1160, 1560], sat: 1.08, luz: 1.04, papeles: [[421, 926, 86, 114, 'lados'], [528, 1084, 58, 44, 'copia'], [704, 1008, 40, 148, 'copia']] },
  'm-fachada-alta': { de: 'm-fachada-alta.jpg', recorte: [0, 0, 1200, 1470], sat: 1.08, luz: 1.04 },
  'm-doble': { de: 'm-doble.jpg', recorte: [0, 240, 1200, 750], luz: 1.32, sat: 1.0, papeles: [[449, 720, 40, 20, 'copia'], [449, 740, 40, 15, 'lados']] },
  'm-doble-2': { de: 'm-doble-2.jpg', pared: [.2, .02, .3, .12], blanco: 212 },
  'm-king': { de: 'm-king.jpg', pared: [.3, .05, .4, .15], blanco: 220, papeles: [[300, 990, 128, 90, 'vertical']] },
  'm-king-2': { de: 'm-king-2.jpg', pared: [.3, .02, .3, .12], blanco: 220 },
  'm-king-3': { de: 'm-king-3.jpg', pared: [.3, .02, .3, .1], blanco: 220 },
  'm-patchwork': { de: 'm-patchwork.jpg', pared: [.35, .02, .3, .12], blanco: 214 },
  'm-sofa': { de: 'm-sofa.jpg', pared: [.3, .02, .3, .08], blanco: 214 },
  'm-roja': { de: 'm-roja.jpg', pared: [.05, .02, .15, .15], blanco: 210 },
  'm-balcon': { de: 'm-balcon.jpg', sat: 1.1 },
  'm-toalla': { de: 'm-toalla.jpg', sat: 1.04 },
  'm-flores': { de: 'm-flores.jpg', pared: [.05, .6, .2, .2], blanco: 216 },
  // ── Calle Libertad 676 ──
  'l-recepcion': { de: 'l-recepcion.jpg', recorte: [0, 300, 1200, 960], sat: 1.02, luz: 1.04 },
  'l-fachada': { de: 'l-fachada.jpg', recorte: [0, 0, 1200, 1600], sat: 1.06, luz: 1.03 },
  'l-matrimonial': { de: 'l-matrimonial.jpg', pared: [.82, .02, .15, .15], blanco: 206 },
  'l-matrimonial-2': { de: 'l-matrimonial-2.jpg', pared: [.02, .02, .12, .18], blanco: 206 },
  'l-simple': { de: 'l-simple.jpg', pared: [.65, .12, .15, .15], blanco: 212, recorte: [378, 0, 1222, 1200] },
  // ── Calle Mariano Lino Urquieta 336 ──
  'u-fachada': { de: 'u-fachada.jpg', sat: 1.06, luz: 1.03 },
  'u-simple': { de: 'u-simple.jpg', recorte: [0, 300, 1200, 660], pared: [.05, .05, .18, .2], blanco: 212 },
  'u-doble': { de: 'u-doble.jpg', recorte: [120, 0, 1360, 1200], pared: [.6, .12, .2, .15], blanco: 212 },
  'u-doble-2': { de: 'u-doble-2.jpg', pared: [.05, .08, .2, .2], blanco: 210 },
  'u-matrimonial': { de: 'u-matrimonial.jpg', pared: [.6, .03, .3, .15], blanco: 212 },
  'u-matrimonial-2': { de: 'u-matrimonial-2.jpg', sat: 1.05, luz: 1.06 },
  'u-familiar': { de: 'u-familiar.jpg', recorte: [0, 0, 1480, 1200], pared: [.6, .05, .25, .15], blanco: 212 },
};

async function realzar(n) {
  const c = fotos[n], img = sharp('fuentes/' + c.de).rotate();
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, d = Buffer.from(data);
  const at = (x, y, k) => d[(y * W + x) * 3 + k];
  // 1. papeles pegados
  for (const [x0, y0, w, h, modo] of c.papeles ?? []) {
    if (modo === 'vertical') {
      // rellena con el color de arriba y de abajo (sábanas y superficies lisas con objetos encima)
      for (let x = x0; x < x0 + w; x++) {
        const T = [0, 1, 2].map((k) => (at(x, y0 - 3, k) + at(x, y0 - 2, k) + at(x, y0 - 1, k)) / 3), B = [0, 1, 2].map((k) => (at(x, y0 + h, k) + at(x, y0 + h + 1, k) + at(x, y0 + h + 2, k)) / 3);
        for (let y = y0; y < y0 + h; y++) { const s = (y - y0 + .5) / h; for (let k = 0; k < 3; k++) d[(y * W + x) * 3 + k] = Math.round(T[k] * (1 - s) + B[k] * s + (Math.random() - .5) * 3); }
      }
    } else if (modo === 'lados') {
      for (let y = y0; y < y0 + h; y++) {
        const L = [0, 1, 2].map((k) => (at(x0 - 3, y, k) + at(x0 - 2, y, k) + at(x0 - 1, y, k)) / 3), R = [0, 1, 2].map((k) => (at(x0 + w, y, k) + at(x0 + w + 1, y, k) + at(x0 + w + 2, y, k)) / 3);
        for (let x = x0; x < x0 + w; x++) { const t = (x - x0 + .5) / w; for (let k = 0; k < 3; k++) d[(y * W + x) * 3 + k] = Math.round(L[k] * (1 - t) + R[k] * t + (Math.random() - .5) * 3); }
      }
    } else {
      // busca el desplazamiento horizontal cuyo borde coincide mejor (rejas y patrones repetidos)
      const anillo = []; for (let y = y0 - 6; y < y0 + h + 6; y++) for (let x = x0 - 6; x < x0 + w + 6; x++) if (y < y0 || y >= y0 + h || x < x0 || x >= x0 + w) anillo.push([x, y]);
      let mejor = [Infinity, 0];
      for (let dx = -160; dx <= 160; dx++) { if (Math.abs(dx) < w + 8) continue; let s = 0; for (const [x, y] of anillo) for (let k = 0; k < 3; k++) s += (at(x, y, k) - at(x + dx, y, k)) ** 2; if (s < mejor[0]) mejor = [s, dx]; }
      const dx = mejor[1], fe = 4;
      for (let y = y0 - fe; y < y0 + h + fe; y++) for (let x = x0 - fe; x < x0 + w + fe; x++) {
        const a = Math.min(1, (Math.min(x - x0 + fe, x0 + w + fe - 1 - x, y - y0 + fe, y0 + h + fe - 1 - y) + 1) / (fe + 1));
        for (let k = 0; k < 3; k++) d[(y * W + x) * 3 + k] = Math.round(at(x + dx, y, k) * a + at(x, y, k) * (1 - a));
      }
    }
  }
  let s = sharp(d, { raw: { width: W, height: H, channels: 3 } });
  const [rx, ry, rw, rh] = c.recorte ?? [0, 0, W, H];
  s = sharp(await s.extract({ left: rx, top: ry, width: rw, height: rh }).raw().toBuffer(), { raw: { width: rw, height: rh, channels: 3 } });
  // 2. balance de blancos y exposición medidos en la pared
  let g = [1, 1, 1];
  if (c.pared) {
    const [px, py, pw, ph] = c.pared, z = await s.clone().extract({ left: Math.round(px * rw), top: Math.round(py * rh), width: Math.round(pw * rw), height: Math.round(ph * rh) }).stats();
    const m = z.channels.slice(0, 3).map((ch) => ch.mean), L = .299 * m[0] + .587 * m[1] + .114 * m[2];
    g = m.map((v) => (L / v) * .72 + .28); // neutraliza el 72 % del tinte
    const e = c.blanco / L; g = g.map((v) => v * e);
    console.log(n, 'pared', m.map((v) => v | 0).join(','), 'exposición', e.toFixed(2));
  } else g = [c.luz ?? 1.03, c.luz ?? 1.03, c.luz ?? 1.03];
  // hombro suave: curva por tabla para abrir la luz sin quemar los blancos
  const lut = (gan) => Array.from({ length: 256 }, (_, i) => { const v = (i / 255) * gan; const t = v <= .78 ? v : .78 + (1 - .78) * (1 - Math.exp(-(v - .78) / (1 - .78))); return Math.round(Math.min(1, t) * 255); });
  const tablas = g.map(lut), raw = await s.raw().toBuffer();
  for (let i = 0; i < raw.length; i++) raw[i] = tablas[i % 3][raw[i]];
  const anchoFinal = Math.round(rw * 1.5);
  await sharp(raw, { raw: { width: rw, height: rh, channels: 3 } })
    .modulate({ saturation: c.sat ?? 1.06 })
    .linear(1.05, -6) // un poco más de contraste
    .resize({ width: anchoFinal, kernel: 'lanczos3' })
    .sharpen({ sigma: 1.1, m1: .5, m2: 2.4, x1: 2.5, y2: 12, y3: 18 })
    .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(`src/assets/fotos/${n}.jpg`);
}
for (const n of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(fotos)) await realzar(n);
