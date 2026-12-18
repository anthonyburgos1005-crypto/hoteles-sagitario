// Paso 2 de 2: restaura y amplía los recortes de fuentes/recortes → src/assets/fotos.
// No inventa contenido: limpia la compresión, reconstruye bordes al nuevo tamaño y corrige luz y color.
//   node herramientas/restaurar-fotos.mjs [nombre]
import sharp from 'sharp'; import fs from 'node:fs';
const DE = 'fuentes/recortes/', A = 'src/assets/fotos/';
// k: ampliación · ruido: limpieza · blanco: zona de pared (x, y, ancho, alto en 0..1) que debe quedar neutra · luz: exposición (pared → valor)
export const ajustes = {
  'habitacion-cama-grande': { k: 3840 / 1414, ruido: 2.2, blanco: [.575, .12, .09, .2], fuerza: .86, pared: 196, sat: 1.04, cian: 1 },
  'habitacion-una-cama-vertical': { k: 4, ruido: 2.6, blanco: [.02, .13, .5, .05], fuerza: .84, pared: 190, sat: 1.02, cian: 1 },
  'habitacion-una-cama': { k: 4.5, ruido: 2.6, blanco: [.14, .06, .18, .3], fuerza: .84, pared: 194, sat: 1.02, cian: 1 },
  'habitacion-dos-camas': { k: 4.5, ruido: 2.4, blanco: [.18, .24, .16, .16], fuerza: .4, pared: 204, sat: .98 },
  letrero: { k: 4, ruido: 1.8, sat: 1.04 },
  fachada: { k: 4, ruido: 1.8, sat: 1.1, luz: 1.35 },
  'detalle-cama-toallas': { k: 5, ruido: 2.2, blanco: [.62, .06, .25, .3], fuerza: .8, pared: 158, sat: 1.05 },
  'detalle-cuadro': { k: 5, ruido: 2.2, blanco: [.5, .12, .22, .25], fuerza: .8, pared: 166, sat: 1.05 },
  'detalle-dos-camas': { k: 5, ruido: 2.2, blanco: [.2, .15, .3, .18], fuerza: .8, pared: 176, sat: 1.04 },
  'habitacion-dos-camas-cuadros': { k: 5, ruido: 2, blanco: [.75, .2, .12, .12], fuerza: .4, pared: 192, sat: 1.02 },
  'tarjeta-matrimonial': { k: 4, ruido: 2.2, blanco: [.62, .08, .25, .2], fuerza: .7, pared: 200, sat: 1.03 },
  'tarjeta-doble': { k: 4, ruido: 2.2, blanco: [.1, .06, .22, .22], fuerza: .7, pared: 204, sat: 1.02 },
  'tarjeta-king': { k: 4, ruido: 2.2, blanco: [.2, .05, .4, .12], fuerza: .7, pared: 206, sat: 1.02 },
  cochera: { k: 4, ruido: 2.6, sat: 1.0, luz: 1.12 },
  // sedes (fotos del hotel, 1200 × 1600): se duplica el tamaño
  'u-simple': { k: 2, ruido: 1.6, blanco: [.05, .05, .18, .2], fuerza: .7, pared: 206, sat: 1.04 },
  'u-doble': { k: 2, ruido: 1.6, blanco: [.65, .12, .2, .15], fuerza: .7, pared: 206, sat: 1.04 },
  'u-doble-2': { k: 2, ruido: 1.6, blanco: [.05, .08, .2, .2], fuerza: .7, pared: 204, sat: 1.04 },
  'u-matrimonial': { k: 2, ruido: 1.6, blanco: [.6, .03, .3, .15], fuerza: .7, pared: 206, sat: 1.05 },
  'u-matrimonial-2': { k: 2, ruido: 1.6, sat: 1.05, luz: 1.06 },
  'u-familiar': { k: 2, ruido: 1.6, blanco: [.65, .05, .25, .15], fuerza: .7, pared: 206, sat: 1.05 },
  'u-familiar-2': { k: 2, ruido: 1.6, blanco: [.35, .1, .3, .2], fuerza: .7, pared: 204, sat: 1.05 },
  'u-familiar-3': { k: 2, ruido: 1.6, blanco: [.4, .03, .3, .15], fuerza: .7, pared: 206, sat: 1.05 },
  'u-fachada': { k: 2, ruido: 1.4, sat: 1.06 },
  'l-matrimonial': { k: 2, ruido: 1.6, blanco: [.82, .02, .15, .15], fuerza: .6, pared: 204, sat: 1.04 },
  'l-matrimonial-2': { k: 2, ruido: 1.6, blanco: [.02, .02, .12, .18], fuerza: .6, pared: 200, sat: 1.04 },
  'l-simple': { k: 2, ruido: 1.6, blanco: [.65, .12, .15, .15], fuerza: .7, pared: 206, sat: 1.03 },
  'l-recepcion': { k: 2, ruido: 1.6, sat: 1.0, luz: 1.04 },
  'habitacion-ventana-escritorio': { k: 5, ruido: 2, blanco: [.16, .1, .1, .14], fuerza: .4, pared: 182, sat: 1.0 },
};
const lanczos = (x) => { x = Math.abs(x); if (x < 1e-6) return 1; if (x >= 3) return 0; const p = Math.PI * x; return (3 * Math.sin(p) * Math.sin(p / 3)) / (p * p); };
const pesos = (n, m) => { const r = n / m, e = Math.max(1, r), L = []; for (let i = 0; i < m; i++) { const c = (i + .5) * r - .5, a = Math.ceil(c - 3 * e), b = Math.floor(c + 3 * e), w = []; let s = 0; for (let j = a; j <= b; j++) { const v = lanczos((j - c) / e); w.push(v); s += v; } L.push([a, w.map((v) => v / s)]); } return L; };
const cache = new Map(), P = (n, m) => { const k = `${n}/${m}`; if (!cache.has(k)) cache.set(k, pesos(n, m)); return cache.get(k); };
const escalar = (I, w, h, W, H) => { const px = P(w, W), py = P(h, H), T = new Float32Array(W * h), O = new Float32Array(W * H); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const [a, q] = px[x]; let s = 0; for (let i = 0; i < q.length; i++) s += q[i] * I[y * w + Math.min(w - 1, Math.max(0, a + i))]; T[y * W + x] = s; }
  for (let y = 0; y < H; y++) { const [a, q] = py[y]; for (let i = 0; i < q.length; i++) { const f = Math.min(h - 1, Math.max(0, a + i)) * W, v = q[i], o = y * W; for (let x = 0; x < W; x++) O[o + x] += v * T[f + x]; } } return O; };
const gauss = (I, w, h, s) => { const r = Math.ceil(s * 2.6), g = []; let t = 0; for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); g.push(v); t += v; } const T = new Float32Array(w * h), O = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let q = 0; for (let i = -r; i <= r; i++) q += g[i + r] * I[y * w + Math.min(w - 1, Math.max(0, x + i))]; T[y * w + x] = q / t; } for (let y = 0; y < h; y++) for (let i = -r; i <= r; i++) { const f = Math.min(h - 1, Math.max(0, y + i)) * w, v = g[i + r] / t, o = y * w; for (let x = 0; x < w; x++) O[o + x] += v * T[f + x]; } return O; };
// promedio entre zonas parecidas: borra bloques de compresión sin borrar bordes
const limpiar = (I, w, h, sg, R = 6) => { const O = new Float32Array(w * h), q = (x, y) => I[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))], hh = (sg * 1.05) ** 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let S = 0, W = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { let d = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) d += (q(x + a, y + b) - q(x + i + a, y + j + b)) ** 2; const p = Math.exp(-Math.max(0, d / 9 - sg * sg * .35) / hh); S += p * q(x + i, y + j); W += p; } O[y * w + x] = S / W; } return O; };
const bil = (I, w, h, x, y) => { x = Math.min(w - 1.001, Math.max(0, x)); y = Math.min(h - 1.001, Math.max(0, y)); const a = x | 0, b = y | 0, f = x - a, g = y - b, o = b * w + a; return (I[o] * (1 - f) + I[o + 1] * f) * (1 - g) + (I[o + w] * (1 - f) + I[o + w + 1] * f) * g; };
// acerca los píxeles hacia el centro de cada borde: bordes finos sin halos
const afinar = (I, w, h, s, f) => { const G = gauss(I, w, h, s * .55), M = new Float32Array(w * h); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const o = y * w + x; M[o] = Math.min(1, Math.hypot(G[o + 1] - G[o - 1], G[o + w] - G[o - w]) * s / 46); } const B = gauss(M, w, h, s * .6), O = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x; if (x < 1 || y < 1 || x > w - 2 || y > h - 2) { O[o] = I[o]; continue; } let dx = (B[o + 1] - B[o - 1]) * f * s * s, dy = (B[o + w] - B[o - w]) * f * s * s; const l = Math.hypot(dx, dy), mx = s * .7; if (l > mx) { dx *= mx / l; dy *= mx / l; } O[o] = bil(I, w, h, x - dx, y - dy); } return O; };
const alisar = (I, w, h, sr) => { const O = new Float32Array(I), D = [[1, 0, 1], [0, 1, 1], [1, 1, .7], [1, -1, .7], [2, 0, .5], [0, 2, .5]]; for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const o = y * w + x, c = I[o]; let S = c, W = 1; for (const [a, b, p] of D) for (const s of [1, -1]) { const v = I[o + s * (a + b * w)], d = (v - c) / sr, q = p / (1 + d * d * d * d); S += q * v; W += q; } O[o] = S / W; } return O; };

async function restaurar(n) {
  const c = ajustes[n], { data, info } = await sharp(`${DE}${n}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true }), w = info.width, h = info.height, N = w * h, t0 = Date.now();
  let Y = new Float32Array(N), U = new Float32Array(N), V = new Float32Array(N); for (let i = 0; i < N; i++) { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2], y = .299 * r + .587 * g + .114 * b; Y[i] = y; U[i] = b - y; V[i] = r - y; }
  Y = limpiar(Y, w, h, c.ruido); U = gauss(limpiar(U, w, h, c.ruido * 1.6, 4), w, h, .7); V = gauss(limpiar(V, w, h, c.ruido * 1.6, 4), w, h, .7);
  const W = Math.round(w * c.k), H = Math.round(h * c.k), k = c.k; let X = escalar(Y, w, h, W, H);
  for (let v = 0; v < 3; v++) { X = afinar(X, W, H, k, (v ? .55 : .95) * (k > 4.6 ? .6 : 1)); const d = escalar(X, W, H, w, h); for (let i = 0; i < N; i++) d[i] = Y[i] - d[i]; const e = escalar(d, w, h, W, H); for (let i = 0; i < X.length; i++) X[i] += e[i] * .85; X = alisar(X, W, H, 3.2); if (k > 5) X = alisar(X, W, H, 3.5); }
  // color de borde definido: la crominancia sigue a la luminancia nueva
  const u = escalar(U, w, h, W, H), q = escalar(V, w, h, W, H);
  // equilibrio de blancos y exposición medidos sobre la pared
  let gr = 1, gg = 1, gb = 1, gan = c.luz ?? 1;
  if (c.blanco) { const [bx, by, bw, bh] = c.blanco; let R = 0, G = 0, B = 0, m = 0; for (let y = Math.floor(by * h); y < (by + bh) * h; y++) for (let x = Math.floor(bx * w); x < (bx + bw) * w; x++) { const o = y * w + x; R += Y[o] + V[o]; B += Y[o] + U[o]; G += Y[o] - (.299 * V[o] + .114 * U[o]) / .587; m++; } R /= m; G /= m; B /= m; const L = .299 * R + .587 * G + .114 * B, f = c.fuerza; gr = 1 + (L * 1.012 / R - 1) * f; gg = 1 + (L / G - 1) * f; gb = 1 + (L * .975 / B - 1) * f; gan = c.pared / L; console.log(n, 'pared', R | 0, G | 0, B | 0, 'ganancia', gan.toFixed(2)); }
  // contraste local amplio: volumen y profundidad
  const cha = Math.max(1, Math.round(W / 420)), cw = Math.round(W / cha), ch = Math.round(H / cha), amb = escalar(gauss(escalar(X, W, H, cw, ch), cw, ch, 9), cw, ch, W, H), fin = gauss(X, W, H, Math.max(1, k * .32));
  const O = Buffer.alloc(W * H * 3); let sem = 7; const az = () => ((sem = (sem * 16807) % 2147483647) / 2147483647); const S = c.sat;
  for (let i = 0; i < W * H; i++) { let y = X[i]; const local = y - amb[i]; y += local * .14 + (y - fin[i]) * (k > 4.6 ? .45 : .9); y = Math.max(0, Math.min(255, y)); let r = (y + q[i]) * gr, g = (y - (.299 * q[i] + .114 * u[i]) / .587) * gg, b = (y + u[i]) * gb; const l0 = Math.max(1, .299 * r + .587 * g + .114 * b);
    // exposición con hombro suave: abre la luz sin quemar blancos ni lavar sombras
    let z = (l0 / 255) * gan; if (z > .72) z = .72 + .28 * (1 - Math.exp(-(z - .72) / .28)); z = z + .34 * (z - .44) * z * (1 - z); z = Math.max(0, Math.min(1, z));
    const L = z * 255 + (az() + az() - 1) * (k > 4.6 ? 5 : 3) * (1 - Math.abs(z - .45)), e = Math.min(gan, (z * 255) / l0) * (.72 + .28 * Math.min(1, z / .3));
    let dr = (r - l0) * e * S, dg = (g - l0) * e * S, db = (b - l0) * e * S;
    if (c.cian && dr < 0 && (db > 0 || z > .5)) { const q0 = db > 0 ? .25 : Math.max(.25, 1 - (z - .5) * 5); dr *= q0; dg *= q0; db *= q0; } // quita el reflejo celeste de los focos
    const som = (1 - z) * (1 - z) * z; dr += 5 * som; db -= 3 * som;
    O[i * 3] = Math.max(0, Math.min(255, L + dr)); O[i * 3 + 1] = Math.max(0, Math.min(255, L + dg)); O[i * 3 + 2] = Math.max(0, Math.min(255, L + db)); }
  await sharp(O, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 92, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`${A}${n}.jpg`); console.log(n, `${w}x${h} → ${W}x${H}`, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
for (const n of process.argv[2] ? process.argv.slice(2) : Object.keys(ajustes)) await restaurar(n);
