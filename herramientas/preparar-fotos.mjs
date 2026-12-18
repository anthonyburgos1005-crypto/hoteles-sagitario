// Paso 1 de 2 (el segundo es restaurar-fotos.mjs).
// Extrae fotografías limpias del material entregado (carpeta /fuentes).
// Solo hace falta volver a ejecutarlo si cambian esos archivos.
import sharp from 'sharp';
const F = 'fuentes/', O = 'fuentes/recortes/';
const raw = async (p) => { const { data, info } = await p.removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const A = await raw(sharp(F + '5.jpg').extract({ left: 0, top: 0, width: 1414, height: 772 }));
const B = await raw(sharp(F + '2.webp'));
const px = (I, x, y, c) => I.d[(y * I.w + x) * 3 + c];
const bil = (I, x, y, c) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; if (x0 < 0 || y0 < 0 || x0 + 1 >= I.w || y0 + 1 >= I.h) return null;
  return (px(I, x0, y0, c) * (1 - fx) + px(I, x0 + 1, y0, c) * fx) * (1 - fy) + (px(I, x0, y0 + 1, c) * (1 - fx) + px(I, x0 + 1, y0 + 1, c) * fx) * fy; };
// 1. registro entre las dos versiones de la misma toma (correlación)
const pts = []; for (let y = 190; y < 520; y += 9) for (let x = 450; x < 1040; x += 9) pts.push([x, y]);
const score = (s, ox, oy) => { let n = 0, a = 0, b = 0, aa = 0, bb = 0, ab = 0; for (const [x, y] of pts) { const v = bil(B, x * s + ox, y * s + oy, 1); if (v == null) continue; const u = px(A, x, y, 1); n++; a += u; b += v; aa += u * u; bb += v * v; ab += u * v; } return (n * ab - a * b) / Math.sqrt((n * aa - a * a) * (n * bb - b * b)); };
let best = [1.19, -313, 246, -1]; best[3] = score(...best);
for (const [ds, d] of [[.02, 12], [.01, 5], [.004, 2], [.0015, 1], [.0005, .5]]) for (let k = 0; k < 14; k++) { let imp = false; const [s0, x0, y0] = best; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) { const t = [s0 + a * ds, x0 + b * d, y0 + c * d]; const r = score(...t); if (r > best[3]) { best = [...t, r]; imp = true; } } if (!imp) break; }
console.log('registro', best);
const [s, ox, oy] = best;
// 2. mapa tonal B -> A por canal (tabla media)
const lut = [0, 1, 2].map((c) => { const sum = new Float64Array(256), n = new Float64Array(256); for (let y = 130; y < 520; y += 2) for (let x = 500; x < 1040; x += 2) { const v = bil(B, x * s + ox, y * s + oy, c); const i = Math.round(v); sum[i] += px(A, x, y, c); n[i]++; }
  const l = new Float64Array(256); for (let i = 0; i < 256; i++) { let S = 0, N = 0; for (let r = 0; N < 40 && r < 256; r++) { S = 0; N = 0; for (let j = Math.max(0, i - r); j <= Math.min(255, i + r); j++) { S += sum[j]; N += n[j]; } } l[i] = S / N; } return l; });
const L = (c, v) => { const i = Math.min(254, Math.floor(v)); return lut[c][i] + (lut[c][i + 1] - lut[c][i]) * (v - i); };
const brown = [0, 1, 2].map((c) => px(A, 140, 40, c)); console.log('caoba', brown);
const out = Buffer.from(A.d);
const set = (x, y, c, v) => { out[(y * A.w + x) * 3 + c] = Math.max(0, Math.min(255, Math.round(v))); };
const get = (x, y, c) => out[(y * A.w + x) * 3 + c];
// 3. deshacer el degradado caoba inferior: alfa por fila
let al = new Float64Array(A.h);
for (let y = 500; y < A.h; y++) { let num = 0, den = 0; for (let x = 420; x < 1040; x += 3) for (let c = 0; c < 3; c++) { const v = bil(B, x * s + ox, y * s + oy, c); if (v == null) continue; const p = L(c, v); num += (px(A, x, y, c) - p) * (brown[c] - p); den += (brown[c] - p) ** 2; } al[y] = Math.max(0, Math.min(.9, num / den)); }
const sm = al.map((_, y) => { let t = 0, n = 0; for (let j = Math.max(0, y - 10); j <= Math.min(A.h - 1, y + 10); j++) { t += al[j]; n++; } return t / n; });
console.log('alfa', [540, 600, 650, 700, 740, 770].map((y) => sm[y].toFixed(2)));
for (let y = 500; y < A.h; y++) for (let x = 0; x < A.w; x++) for (let c = 0; c < 3; c++) set(x, y, c, (px(A, x, y, c) - sm[y] * brown[c]) / (1 - sm[y]));
// 4. cinta: parte translúcida por inversión, parte opaca con la otra toma y prolongando la pared
const cx = 269.5, half = 166;
const yTop = (x) => 285 - Math.abs(x - cx) / half * 60, yBot = (x) => 403 - Math.abs(x - cx) / half * 60;
let aS = 0, aN = 0; for (let x = 275; x < 425; x += 2) for (let y = Math.ceil(yTop(x)) + 5; y < yBot(x) - 5; y += 2) for (let c = 0; c < 3; c++) { const v = bil(B, x * s + ox, y * s + oy, c); if (v == null) continue; const p = L(c, v); aS += (px(A, x, y, c) - p) * (brown[c] - p); aN += (brown[c] - p) ** 2; }
const a2 = aS / aN; console.log('alfa cinta', a2);
const x0B = Math.ceil(-ox / s) + 2;
for (let x = 102; x <= 437; x++) { const t = yTop(x), b = yBot(x);
  for (let y = 0; y <= b + 2 && y < A.h; y++) for (let c = 0; c < 3; c++) {
    const v = x >= x0B ? bil(B, x * s + ox, y * s + oy, c) : null;
    if (v != null) { const tv = x > 395 && y < 93 - (x - 395) * .5; set(x, y, c, tv ? 24 + (y % 3) : L(c, v)); }
    else if (y > t + 3 && y < b - 3) set(x, y, c, (px(A, x, y, c) - a2 * brown[c]) / (1 - a2)); } }
// bordes de la cinta translúcida
for (let x = 100; x < x0B; x++) { const b = Math.floor(yBot(x)) - 5;
  for (let y = b; y <= b + 9; y++) for (let c = 0; c < 3; c++) set(x, y, c, (get(x, b - 2, c) * (b + 9 - y) + get(x, b + 11, c) * (y - b)) / 9); }
// zona opaca izquierda: prolongar la pared siguiendo la inclinación real de la columna
const slope = .165, R0 = 292, RN = 40;
for (let y = 230; y < 350; y++) for (let x = 99; x <= 108; x++) for (let c = 0; c < 3; c++) set(x, y, c, (get(98, y, c) * (108 - x) + get(109, y, c) * (x - 98)) / 10);
for (let y = R0 - 1; y >= 0; y--) { const d = R0 - 1 - y, m = d % (2 * RN), ry = R0 + (m < RN ? m : 2 * RN - 1 - m);
  for (let x = 102; x < x0B; x++) { const sx = x + slope * (ry - y), fx = Math.floor(sx), f = sx - fx; for (let c = 0; c < 3; c++) set(x, y, c, get(fx, ry, c) * (1 - f) + get(fx + 1, ry, c) * f); } }
// igualar el tono en ambas costuras con una rampa
const avg = (x, w, y, c) => { let S = 0, n = 0; for (let j = Math.max(0, y - 14); j <= y + 14; j++) for (let i = x; i < x + w; i++) { S += get(i, j, c); n++; } return S / n; };
const dif = []; for (let y = 0; y < R0; y++) dif.push([0, 1, 2].map((c) => [avg(92, 9, y, c) - avg(104, 9, y, c), avg(x0B + 2, 7, Math.max(y, 36), c) - avg(x0B - 9, 7, Math.max(y, 36), c)]));
for (let y = 0; y < R0; y++) { const edge = Math.round(183 - slope * (250 - y)); const fade = Math.min(1, (R0 - y) / 30);
  for (let x = 102; x < x0B; x++) for (let c = 0; c < 3; c++) { const [l, r] = dif[y][c]; const k = x < edge ? l * (1 - (x - 102) / Math.max(1, edge - 102)) : r * ((x - edge) / (x0B - edge)); set(x, y, c, get(x, y, c) + k * fade); } }
// parte del televisor que tapaba el rótulo: se funde entre sus dos lados
const med = (x0, x1, y, c) => { let S = 0, n = 0; for (let j = Math.max(0, y - 3); j <= y + 3; j++) for (let x = x0; x <= x1; x++) { S += get(x, j, c); n++; } return S / n; };
for (let y = 0; y < 93; y++) { const fin = Math.min(437, Math.floor(395 + (93 - y) / .5)), izq = [0, 1, 2].map((c) => med(389, 394, y, c)), der = [0, 1, 2].map((c) => (y < 68 ? med(439, 444, y, c) : izq[c])); for (let x = 395; x <= fin; x++) { const k = (x - 395) / 43, s = k * k * (3 - 2 * k), g = (Math.sin(x * 12.9 + y * 78.2) * 43758.5 % 1) * 2; for (let c = 0; c < 3; c++) set(x, y, c, izq[c] * (1 - s) + der[c] * s + g); } }
const base = sharp(out, { raw: { width: A.w, height: A.h, channels: 3 } });
// Recortes a tamaño original, sin ampliar. La restauración y el tamaño final los hace restaurar-fotos.mjs
const { mkdirSync } = await import('node:fs'); mkdirSync(O, { recursive: true });
await base.clone().extract({ left: 0, top: 0, width: 1414, height: 722 }).png().toFile(O + 'habitacion-cama-grande.png');
const rec = (f, l, t, w, h, n) => sharp(F + f).extract({ left: l, top: t, width: w, height: h }).removeAlpha().png().toFile(O + n + '.png');
await rec('5.jpg', 0, 788, 388, 962, 'habitacion-una-cama-vertical');
await rec('5.jpg', 462, 1132, 431, 331, 'habitacion-dos-camas');
await rec('5.jpg', 922, 1132, 431, 331, 'habitacion-una-cama');
await rec('1.webp', 118, 122, 560, 478, 'letrero');
await rec('1.webp', 1090, 0, 612, 630, 'fachada');
// miniaturas: se recorta el rótulo superior
await rec('4.jpg', 0, 56, 206, 150, 'detalle-cama-toallas');
await rec('9.jpg', 0, 26, 206, 180, 'detalle-cuadro');
await rec('3.jpg', 0, 54, 206, 152, 'detalle-dos-camas');
await rec('11.jpg', 67, 6, 137, 194, 'habitacion-dos-camas-cuadros');
await rec('10.jpg', 14, 62, 178, 132, 'habitacion-ventana-escritorio');
// tarjeta digital del hotel (capturas de celular): solo la foto, sin bordes ni botones
await rec('12.jpg', 42, 238, 656, 490, 'tarjeta-matrimonial');
await rec('13.jpg', 42, 394, 656, 490, 'tarjeta-doble');
await rec('14.jpg', 42, 238, 656, 490, 'tarjeta-king');
// cochera: se deja fuera el letrero del local vecino
await rec('15.jpg', 190, 412, 511, 492, 'cochera');
// sedes: fotos enviadas por el hotel (celular, 1200 × 1600)
await rec('u-simple.jpg', 0, 60, 1200, 1540, 'u-simple');
await rec('u-doble.jpg', 0, 0, 1600, 1200, 'u-doble');
await rec('u-doble-2.jpg', 0, 0, 1200, 1600, 'u-doble-2');
await rec('u-matrimonial.jpg', 0, 0, 1200, 1600, 'u-matrimonial');
await rec('u-matrimonial-2.jpg', 0, 0, 1200, 1600, 'u-matrimonial-2');
await rec('u-familiar.jpg', 0, 0, 1600, 1200, 'u-familiar');
await rec('u-familiar-2.jpg', 0, 0, 1200, 1600, 'u-familiar-2');
await rec('u-familiar-3.jpg', 0, 0, 1200, 1600, 'u-familiar-3');
await rec('u-fachada.jpg', 0, 0, 1200, 1600, 'u-fachada');
await rec('l-matrimonial.jpg', 0, 0, 1200, 1600, 'l-matrimonial');
await rec('l-matrimonial-2.jpg', 0, 0, 1200, 1600, 'l-matrimonial-2');
await rec('l-simple.jpg', 0, 0, 1600, 1200, 'l-simple');
// recepción: se deja fuera la cabeza de la recepcionista
await rec('l-recepcion.jpg', 0, 300, 1200, 1020, 'l-recepcion');
