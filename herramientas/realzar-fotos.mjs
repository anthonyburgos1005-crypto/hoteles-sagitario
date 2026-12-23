// Retoque de las fotos de las sedes (más rápido que restaurar-fotos.mjs, pensado para fotos de celular nítidas).
// Recorta, quita papeles pegados, neutraliza el color con una zona de pared blanca, abre la luz con un
// hombro suave (sin quemar blancos), da color y nitidez, y amplía 1,5×.
// Uso:  node herramientas/realzar-fotos.mjs [nombre ...]      Fuentes: /fuentes      Salida: src/assets/fotos
// Las fotos que vienen de las versiones profesionales (Sagitario_Fotos_Premium.zip y _02.zip) ya no pasan por aquí: m-king, m-king-suite,
// m-king-florero, m-individual, m-matrimonial*, m-doble, m-familiar*, m-roja*, m-balcon-toalla, u-fachada, u-doble,
// u-familiar*, l-matrimonial, ni ninguna del 22 de diciembre. Para no pisarlas, este script se corre solo con los nombres que se quieran rehacer.
import sharp from 'sharp';
import { revelar, estilos } from './revelado.mjs';

// recorte: [x, y, ancho, alto] en píxeles del original · pared: [x, y, ancho, alto] en 0..1 del recorte
// papeles: zonas a borrar, en píxeles del original. modo 'lados' rellena con el color de los bordes
// izquierdo y derecho (paredes o columnas lisas); modo 'copia' busca al costado un trozo igual (rejas, cerámicos);
// modo 'vertical' rellena con el color de arriba y de abajo (objetos sobre una sábana lisa);
// modo 'desplazar' copia el trozo que está a [dx, dy] píxeles (7.º y 8.º valor) e iguala su tono;
// modo 'abajo' copia la tela de justo debajo e iguala su tono con el borde (objetos sobre un cubrecama con textura).
// cables: [[[x, y], ...], medio ancho, corrimiento] borra cables finos que cruzan la foto (rellena cada fila con sus dos lados).
// perspectiva: { ref: 4 puntos [arriba-izq, arriba-der, abajo-der, abajo-izq] de algo que en la realidad es un rectángulo
//   (un cuadro, una ventana), rect: [ancho, alto] que debe tener, fuerza: 0..1, marco: [x0, y0, x1, y1] alrededor de su centro }
//   endereza las líneas verticales y horizontales; reemplaza a recorte.
// estilo: 'cuarto' (por defecto), 'exterior' o 'detalle'; revelado: valores sueltos que lo ajustan (ver revelado.mjs).
export const fotos = {
  // ── Calle Moquegua 369 (sede principal) ──
  'm-fachada': { estilo: 'exterior', de: 'm-fachada.jpg', recorte: [40, 0, 1160, 1560], sat: 1.08, luz: 1.04, papeles: [[421, 926, 86, 114, 'lados'], [528, 1084, 58, 44, 'copia'], [704, 1008, 40, 148, 'copia']] },
  'm-fachada-alta': { estilo: 'exterior', de: 'm-fachada-alta.jpg', recorte: [0, 0, 1200, 1470], sat: 1.08, luz: 1.04 },
  'm-doble': { de: 'm-doble.jpg', luz: 1.22, sat: 1.0, papeles: [[405, 718, 100, 66, 'desplazar', 120, 0]],
    perspectiva: { ref: [[240, 260], [773, 263], [731, 683], [320, 680]], rect: [480, 440], fuerza: .8, marco: [-440, -380, 660, 500] } },
  'm-king': { de: 'm-king.jpg', pared: [.3, .05, .4, .15], blanco: 220, papeles: [[298, 986, 130, 96, 'desplazar', 322, 0]] },
  'm-king-2': { de: 'm-king-2.jpg', pared: [.3, .02, .3, .12], blanco: 220 },
  'm-sofa': { de: 'm-sofa.jpg', pared: [.3, .02, .3, .08], blanco: 214 },
  'm-roja': { de: 'm-roja.jpg', pared: [.05, .02, .15, .15], blanco: 210 },
  'm-balcon': { estilo: 'exterior', de: 'm-balcon.jpg', sat: 1.08, recorte: [120, 300, 720, 1100],
    cables: [[[[320, 80], [297, 580], [272, 960], [262, 1260], [242, 1560]], 20, 4, { desde: 880, cierre: 7 }], [[[630, 80], [630, 580], [624, 960], [626, 1260], [622, 1560]], 20, 0, { desde: 880, cierre: 7 }]] },
  'm-toalla': { estilo: 'detalle', de: 'm-toalla.jpg', sat: 1.04 },
  'm-flores': { estilo: 'detalle', de: 'm-flores.jpg', pared: [.05, .6, .2, .2], blanco: 216 },
  // ── Calle Libertad 676 ──
  'l-recepcion': { estilo: 'detalle', de: 'l-recepcion.jpg', recorte: [0, 330, 1200, 680], sat: 1.02, luz: 1.06 },
  'l-fachada': { estilo: 'exterior', de: 'l-fachada.jpg', recorte: [0, 0, 1200, 1600], sat: 1.06, luz: 1.03 },
  'l-matrimonial': { de: 'l-matrimonial.jpg', pared: [.84, .03, .12, .12], blanco: 210, papeles: [[336, 686, 46, 46, 'lados']],
    perspectiva: { ref: [[377, 16], [864, 53], [797, 411], [400, 380]], rect: [450, 390], fuerza: .85, marco: [-600, -205, 600, 800] } },
  'l-simple': { de: 'l-simple.jpg', pared: [.65, .12, .15, .15], blanco: 212, recorte: [378, 0, 1222, 1200] },
  // ── Calle Mariano Lino Urquieta 336 ──
  'u-fachada': { estilo: 'exterior', de: 'u-fachada.jpg', sat: 1.06, luz: 1.03 },
  'u-simple': { de: 'u-simple.jpg', recorte: [60, 100, 1140, 885], pared: [.1, .05, .15, .2], blanco: 212, papeles: [[190, 462, 100, 30, 'vertical']] },
  'u-doble': { de: 'u-doble.jpg', recorte: [120, 0, 1360, 1200], pared: [.6, .12, .2, .15], blanco: 212 },
  'u-familiar': { de: 'u-familiar.jpg', recorte: [0, 0, 1480, 1200], pared: [.6, .05, .25, .15], blanco: 212 },
};

async function realzar(n) {
  const c = fotos[n], img = sharp('fuentes/' + c.de).rotate();
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, d = Buffer.from(data);
  const at = (x, y, k) => d[(y * W + x) * 3 + k];
  // 1. papeles pegados
  for (const [x0, y0, w, h, modo, sx = 0, sy = 0] of c.papeles ?? []) {
    if (modo === 'abajo' || modo === 'desplazar') {
      const fe = 20, dx = modo === 'abajo' ? 0 : sx, dy = modo === 'abajo' ? h + 24 : sy;
      const m = (ox, oy) => { const s = [0, 0, 0]; let n = 0; for (let y = y0 - fe; y < y0 + h + fe; y++) for (let x = x0 - fe; x < x0 + w + fe; x++) if (y < y0 || y >= y0 + h || x < x0 || x >= x0 + w) { for (let k = 0; k < 3; k++) s[k] += at(x + ox, y + oy, k); n++; } return s.map((v) => v / n); };
      const a0 = m(0, 0), a1 = m(dx, dy), off = a0.map((v, k) => v - a1[k]), src = [];
      for (let y = y0 - fe; y < y0 + h + fe; y++) for (let x = x0 - fe; x < x0 + w + fe; x++) src.push([0, 1, 2].map((k) => at(x + dx, y + dy, k) + off[k]));
      let i = 0; for (let y = y0 - fe; y < y0 + h + fe; y++) for (let x = x0 - fe; x < x0 + w + fe; x++, i++) { const a = Math.min(1, (Math.min(x - x0 + fe, x0 + w + fe - 1 - x, y - y0 + fe, y0 + h + fe - 1 - y) + 1) / (fe + 1)); for (let k = 0; k < 3; k++) d[(y * W + x) * 3 + k] = Math.max(0, Math.min(255, Math.round(src[i][k] * a + at(x, y, k) * (1 - a)))); }
      continue;
    }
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
      for (let dx = sx ? sx - 8 : -160; dx <= (sx ? sx + 8 : 160); dx++) { if (Math.abs(dx) < w + 8) continue; let s = 0; for (const [x, y] of anillo) for (let k = 0; k < 3; k++) s += (at(x, y, k) - at(x + dx, y, k)) ** 2; if (s < mejor[0]) mejor = [s, dx]; }
      const dx = mejor[1], fe = 4;
      for (let y = y0 - fe; y < y0 + h + fe; y++) for (let x = x0 - fe; x < x0 + w + fe; x++) {
        const a = Math.min(1, (Math.min(x - x0 + fe, x0 + w + fe - 1 - x, y - y0 + fe, y0 + h + fe - 1 - y) + 1) / (fe + 1));
        for (let k = 0; k < 3; k++) d[(y * W + x) * 3 + k] = Math.round(at(x + dx, y, k) * a + at(x, y, k) * (1 - a));
      }
    }
  }
  for (const [pts, hw, dx0 = 0, rep] of c.cables ?? []) { // rep: { desde: y, dx: [..] } copia desde un elemento repetido (balaustres)
    // por bloques de 8 filas: busca en la misma franja horizontal el trozo cuyo borde coincide mejor y lo copia
    const xcen = (y) => { let k = pts.findIndex((p) => p[1] > y); if (k <= 0) k = k === 0 ? 1 : pts.length - 1; const [a, b] = [pts[k - 1], pts[k]]; return Math.round(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + dx0); };
    const orig = Buffer.from(d), o3 = (x, y, q) => orig[(y * W + x) * 3 + q];
    for (let y0 = 0; y0 < H; y0 += 8) {
      const y1 = Math.min(H, y0 + 8), xc = xcen(y0 + 4), x0 = xc - hw, x1 = xc + hw; if (x0 < 8 || x1 > W - 9) continue;
      if (rep?.cierre && y0 >= rep.desde) { // cierre horizontal (máximo y luego mínimo): borra líneas finas oscuras y respeta lo ancho
        const k = rep.cierre;
        const lum = (c) => c[0] + c[1] + c[2], pasa = (arr, mayor) => arr.map((_, i) => { let v = arr[i]; for (let e = -k; e <= k; e++) { const c = arr[Math.max(0, Math.min(arr.length - 1, i + e))]; if (mayor ? lum(c) > lum(v) : lum(c) < lum(v)) v = c; } return v; });
        for (let y = y0; y < y1; y++) { const ext = 3 * k, arr = []; for (let x = x0 - ext; x <= x1 + ext; x++) arr.push([o3(x, y, 0), o3(x, y, 1), o3(x, y, 2)]);
          const r = pasa(pasa(pasa(pasa(arr, true), false), false), true); // cierre (líneas oscuras) y apertura (focos claros)
          for (let x = x0; x <= x1; x++) for (let q = 0; q < 3; q++) d[(y * W + x) * 3 + q] = r[x - x0 + ext][q];
        }
        continue;
      }
      let mejor = [Infinity, 0];
      const cand = rep && y0 >= rep.desde ? rep.dx.flatMap((v) => [-3, -2, -1, 0, 1, 2, 3].map((e) => v + e)) : Array.from({ length: 441 }, (_, i) => i - 220);
      for (const dx of cand) { if (Math.abs(dx) < 2 * hw + 10 || x0 + dx - 6 < 0 || x1 + dx + 6 >= W) continue; let s = 0;
        for (let y = Math.max(0, y0 - 2); y < Math.min(H, y1 + 2); y++) for (const x of [x0 - 6, x0 - 4, x0 - 2, x1 + 2, x1 + 4, x1 + 6]) for (let q = 0; q < 3; q++) s += (o3(x, y, q) - o3(x + dx, y, q)) ** 2;
        s *= 1 + Math.abs(dx) / 600; if (s < mejor[0]) mejor = [s, dx]; }
      const dx = mejor[1];
      for (let y = y0; y < y1; y++) for (let x = x0 - 3; x <= x1 + 3; x++) { const a = Math.min(1, (Math.min(x - x0 + 3, x1 + 3 - x) + 1) / 4); for (let q = 0; q < 3; q++) d[(y * W + x) * 3 + q] = Math.round(o3(x + dx, y, q) * a + o3(x, y, q) * (1 - a)); }
    }
  }
  let s = sharp(d, { raw: { width: W, height: H, channels: 3 } }), rw, rh;
  if (c.perspectiva) {
    const { ref, rect, fuerza = 1, marco } = c.perspectiva, cx = ref.reduce((a, p) => a + p[0], 0) / 4, cy = ref.reduce((a, p) => a + p[1], 0) / 4;
    const R4 = [[-rect[0] / 2, -rect[1] / 2], [rect[0] / 2, -rect[1] / 2], [rect[0] / 2, rect[1] / 2], [-rect[0] / 2, rect[1] / 2]];
    const dst = ref.map((p, i) => [(1 - fuerza) * (p[0] - cx) + fuerza * R4[i][0], (1 - fuerza) * (p[1] - cy) + fuerza * R4[i][1]]);
    // homografía destino -> origen (8 incógnitas, eliminación gaussiana)
    const A = []; dst.forEach(([u, v], i) => { const [x, y] = ref[i]; A.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x], [0, 0, 0, u, v, 1, -u * y, -v * y, y]); });
    for (let i = 0; i < 8; i++) { let m = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let k = i; k < 9; k++) A[r][k] -= f * A[i][k]; } }
    const h = A.map((r, i) => r[8] / r[i]);
    const [mx0, my0, mx1, my1] = marco; rw = mx1 - mx0; rh = my1 - my0; const o = Buffer.alloc(rw * rh * 3);
    for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) {
      const u = mx0 + i + .5, v = my0 + j + .5, w = h[6] * u + h[7] * v + 1, x = (h[0] * u + h[1] * v + h[2]) / w - .5, y = (h[3] * u + h[4] * v + h[5]) / w - .5;
      const xi = Math.max(0, Math.min(W - 2, Math.floor(x))), yi = Math.max(0, Math.min(H - 2, Math.floor(y))), fx = Math.max(0, Math.min(1, x - xi)), fy = Math.max(0, Math.min(1, y - yi));
      for (let q = 0; q < 3; q++) o[(j * rw + i) * 3 + q] = Math.round(at(xi, yi, q) * (1 - fx) * (1 - fy) + at(xi + 1, yi, q) * fx * (1 - fy) + at(xi, yi + 1, q) * (1 - fx) * fy + at(xi + 1, yi + 1, q) * fx * fy);
    }
    s = sharp(o, { raw: { width: rw, height: rh, channels: 3 } });
  } else {
    const [rx, ry, rw0, rh0] = c.recorte ?? [0, 0, W, H]; rw = rw0; rh = rh0;
    s = sharp(await s.extract({ left: rx, top: ry, width: rw, height: rh }).raw().toBuffer(), { raw: { width: rw, height: rh, channels: 3 } });
  }
  // 2. balance de blancos y exposición medidos en la pared
  let g = [1, 1, 1];
  if (c.pared) {
    const [px, py, pw, ph] = c.pared, z = await s.clone().extract({ left: Math.round(px * rw), top: Math.round(py * rh), width: Math.round(pw * rw), height: Math.round(ph * rh) }).stats();
    const m = z.channels.slice(0, 3).map((ch) => ch.mean), L = .299 * m[0] + .587 * m[1] + .114 * m[2];
    g = m.map((v) => (L / v) * .72 + .28); // neutraliza el 72 % del tinte
    const e = (c.blanco * .88) / L; g = g.map((v) => v * e);
    console.log(n, 'pared', m.map((v) => v | 0).join(','), 'exposición', e.toFixed(2));
  } else g = [.9 * (c.luz ?? 1.03), .9 * (c.luz ?? 1.03), .9 * (c.luz ?? 1.03)];
  // hombro suave: curva por tabla para abrir la luz sin quemar los blancos
  const lut = (gan) => Array.from({ length: 256 }, (_, i) => { const v = (i / 255) * gan; const t = v <= .78 ? v : .78 + (1 - .78) * (1 - Math.exp(-(v - .78) / (1 - .78))); return Math.round(Math.min(1, t) * 255); });
  const tablas = g.map(lut), raw = await s.raw().toBuffer();
  for (let i = 0; i < raw.length; i++) raw[i] = tablas[i % 3][raw[i]];
  const anchoFinal = Math.round(rw * 1.5);
  const base = await sharp(raw, { raw: { width: rw, height: rh, channels: 3 } })
    .modulate({ saturation: c.sat ?? 1.06 })
    .resize({ width: anchoFinal, kernel: 'lanczos3' })
    .raw().toBuffer({ resolveWithObject: true });
  // 3. revelado de hotel (luz, color, volumen) y afinado final
  const P = { ...estilos[c.estilo ?? 'cuarto'], ...c.revelado };
  await (await revelar(base.data, base.info.width, base.info.height, P))
    .sharpen({ sigma: 1.1, m1: .5, m2: 2.4, x1: 2.5, y2: 12, y3: 18 })
    .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(`${process.env.SALIDA ?? 'src/assets/fotos'}/${n}.jpg`);
}
for (const n of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(fotos)) await realzar(n);
