// Borra objetos pequeños de una foto (papel higiénico, controles remotos) reconstruyendo la zona
// con parches de la misma foto (relleno por ejemplos). No inventa nada: copia tela, madera o toalla de al lado.
// Uso:  node herramientas/borrar-objetos.mjs <entrada> <salida> '[{"p":[[x,y],…],"v":[x0,y0,x1,y1],"no":[[x0,y0,x1,y1]]}]'
//   p: polígono a borrar · si: rectángulos de donde se copian los parches
//   con  t:[[rect]]  trasplanta un trozo entero de esos rectángulos, elige el que mejor calza y funde la luz (d:[dx,dy] lo fija; aj: objetos vecinos que no deben teñir)
//   con  c:[dx,dy]  copia tal cual el trozo que está a esa distancia (borde suavizado); con  m:1  rellena suave (telas lisas)
import sharp from 'sharp';
const [ent, sal, js] = process.argv.slice(2); const zonas = JSON.parse(js);
const { data, info } = await sharp(ent).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, I = Float32Array.from(data);
const dentro = (p, x, y) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) s = !s; } return s; };
const prohibido = new Uint8Array(W * H);
for (const z of zonas) { const xs = z.p.map((q) => q[0]), ys = z.p.map((q) => q[1]); for (let y = Math.min(...ys); y <= Math.max(...ys); y++) for (let x = Math.min(...xs); x <= Math.max(...xs); x++) if (dentro(z.p, x, y)) prohibido[y * W + x] = 1; }
for (const z of zonas) {
  const r = z.r ?? 6, falta = new Uint8Array(W * H), conf = new Float32Array(W * H).fill(1);
  const xs = z.p.map((q) => q[0]), ys = z.p.map((q) => q[1]), bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
  let n = 0; for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (dentro(z.p, x, y)) { falta[y * W + x] = 1; conf[y * W + x] = 0; n++; }
  if (z.t || z.d) {
    const pix = [], anillo = [], cerca = (x, y) => (z.aj ?? []).some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
    for (let y = by0 - 3; y <= by1 + 3; y++) for (let x = bx0 - 3; x <= bx1 + 3; x++) { const i = y * W + x; if (falta[i]) pix.push([x, y]); else if (!cerca(x, y)) { let s = false; for (let v = -3; v <= 3 && !s; v++) for (let u = -3; u <= 3; u++) if (falta[i + v * W + u]) { s = true; break; } if (s) anillo.push(i); } }
    let mejor = z.d, bd = 1e15;
    if (!mejor) for (const [a, b, c, d] of z.t) for (let dy = b - by0 + 4; dy <= d - by1 - 4; dy++) for (let dx = a - bx0 + 4; dx <= c - bx1 - 4; dx++) { if (Math.abs(dx) <= bx1 - bx0 + 4 && Math.abs(dy) <= by1 - by0 + 4) continue; const o = dy * W + dx; let s = 0, m = [0, 0, 0];
      for (const i of anillo) for (let ch = 0; ch < 3; ch++) m[ch] += I[(i + o) * 3 + ch] - I[i * 3 + ch]; m = m.map((q) => q / anillo.length);
      for (const i of anillo) { for (let ch = 0; ch < 3; ch++) { const e = I[(i + o) * 3 + ch] - I[i * 3 + ch] - m[ch]; s += e * e; } if (s > bd) break; } if (s < bd) { bd = s; mejor = [dx, dy]; } }
    console.log(sal.split('/').pop(), 'desplazamiento', mejor);
    const o = mejor[1] * W + mejor[0], K = new Float32Array(I.length); // K: corrección de luz (Laplace sobre la diferencia en el borde)
    const libre = new Uint8Array(W * H); for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) { const i = y * W + x; if (falta[i]) continue; if (cerca(x, y)) libre[i] = 1; else for (let ch = 0; ch < 3; ch++) K[i * 3 + ch] = I[i * 3 + ch] - I[(i + o) * 3 + ch]; }
    const S2 = new Float32Array(K); for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) { const i = y * W + x; if (falta[i] || libre[i]) continue; for (let ch = 0; ch < 3; ch++) { let a = 0, n2 = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const k = i + v * W + u; if (falta[k] || cerca(x + u, y + v)) continue; a += I[k * 3 + ch] - I[(k + o) * 3 + ch]; n2++; } S2[i * 3 + ch] = n2 ? a / n2 : 0; } } K.set(S2);
    for (let k = 0; k < 1200; k++) for (const [x, y] of pix) { const i = y * W + x; for (let ch = 0; ch < 3; ch++) { let a = 0, n2 = 0; for (const q of [i - 1, i + 1, i - W, i + W]) if (!libre[q]) { a += K[q * 3 + ch]; n2++; } if (n2) K[i * 3 + ch] += 1.7 * (a / n2 - K[i * 3 + ch]); } }
    const copia = Float32Array.from(I); for (const [x, y] of pix) { const i = y * W + x; for (let ch = 0; ch < 3; ch++) I[i * 3 + ch] = copia[(i + o) * 3 + ch] + K[i * 3 + ch]; prohibido[i] = 0; }
    continue;
  }
  if (z.c || z.m) {
    const B = 6, w = bx1 - bx0 + 1 + 2 * B, h = by1 - by0 + 1 + 2 * B, x0 = bx0 - B, y0 = by0 - B, sale = new Float32Array(w * h * 3);
    if (z.m) { // membrana: resuelve Laplace con los bordes de la foto y agrega un grano leve
      const L = new Float32Array(I); for (let k = 0; k < 1500; k++) for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { const i = y * W + x; if (falta[i]) for (let ch = 0; ch < 3; ch++) { const a = i * 3 + ch; L[a] += 1.85 * ((L[a - 3] + L[a + 3] + L[a - W * 3] + L[a + W * 3]) / 4 - L[a]); } }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const g = (Math.random() - .5) * (z.grano ?? 4); for (let ch = 0; ch < 3; ch++) sale[(y * w + x) * 3 + ch] = L[((y0 + y) * W + x0 + x) * 3 + ch] + g; }
    } else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let ch = 0; ch < 3; ch++) sale[(y * w + x) * 3 + ch] = I[((y0 + y + z.c[1]) * W + x0 + x + z.c[0]) * 3 + ch] + (z.luz ?? 0);
    const f = z.f ?? 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0, t = 0; for (let v = -f; v <= f; v++) for (let u = -f; u <= f; u++) { t++; a += falta[(y0 + y + v) * W + x0 + x + u]; }
      a = z.m ? falta[(y0 + y) * W + x0 + x] : Math.min(1, falta[(y0 + y) * W + x0 + x] ? .5 + a / t / 2 + .1 : a / t); if (a) for (let ch = 0; ch < 3; ch++) { const k = ((y0 + y) * W + x0 + x) * 3 + ch; I[k] = I[k] * (1 - a) + sale[(y * w + x) * 3 + ch] * a; } }
    for (let i = 0; i < W * H; i++) if (falta[i]) prohibido[i] = 0;
    continue;
  }
  const [vx0, vy0, vx1, vy1] = [Math.min(...z.si.map((q) => q[0])), Math.min(...z.si.map((q) => q[1])), Math.max(...z.si.map((q) => q[2])), Math.max(...z.si.map((q) => q[3]))];
  const fuentes = [];
  for (let y = Math.max(r, vy0); y < Math.min(H - r, vy1); y++) for (let x = Math.max(r, vx0); x < Math.min(W - r, vx1); x++) {
    let ok = !z.si || z.si.some(([a, b, c, d]) => x - r >= a && x + r <= c && y - r >= b && y + r <= d);
    for (let v = -r; v <= r && ok; v++) for (let u = -r; u <= r; u++) if (prohibido[(y + v) * W + x + u]) { ok = false; break; }
    if (ok) fuentes.push(x, y);
  }
  const g = (i) => I[i * 3] * .3 + I[i * 3 + 1] * .59 + I[i * 3 + 2] * .11;
  while (n > 0) {
    let mejor = -1, bx = 0, by = 0;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * W + x; if (!falta[i]) continue;
      if (falta[i - 1] && falta[i + 1] && falta[i - W] && falta[i + W]) continue;
      let c = 0, gx = 0, gy = 0, mg = 0;
      for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const k = i + v * W + u; if (falta[k]) continue; c += conf[k];
        if (!falta[k + 1] && !falta[k + W] && !falta[k - 1] && !falta[k - W]) { const a = g(k + 1) - g(k - 1), b = g(k + W) - g(k - W), m = a * a + b * b; if (m > mg) { mg = m; gx = a; gy = b; } } }
      let nx = falta[i + 1] - falta[i - 1], ny = falta[i + W] - falta[i - W]; const l = Math.hypot(nx, ny) || 1;
      const d = Math.abs(-gy * nx / l + gx * ny / l) / 255 + .02, pr = (c / ((2 * r + 1) ** 2)) * d;
      if (pr > mejor) { mejor = pr; bx = x; by = y; }
    }
    const con = [], sin = []; let c = 0;
    for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const k = (by + v) * W + bx + u; if (falta[k]) sin.push(v * W + u); else { con.push(v * W + u); c += conf[k]; } }
    const p = by * W + bx; let bd = 1e12, q = 0;
    for (let s = 0; s < fuentes.length; s += 2) { const f = fuentes[s + 1] * W + fuentes[s]; let d = 0;
      d += .012 * con.length * Math.hypot(fuentes[s] - bx, fuentes[s + 1] - by); // prefiere lo cercano: misma luz
      for (let t = 0; t < con.length && d < bd; t++) { const a = (p + con[t]) * 3, b = (f + con[t]) * 3; const e = I[a] - I[b], h = I[a + 1] - I[b + 1], o = I[a + 2] - I[b + 2]; d += e * e + h * h + o * o; }
      if (d < bd) { bd = d; q = f; } }
    for (const o of sin) { const a = p + o, b = q + o; for (let ch = 0; ch < 3; ch++) I[a * 3 + ch] = I[b * 3 + ch]; falta[a] = 0; conf[a] = c / ((2 * r + 1) ** 2); n--; }
  }
}
await sharp(Buffer.from(Uint8ClampedArray.from(I)), { raw: { width: W, height: H, channels: 3 } }).png().toFile(sal);
