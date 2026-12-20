// Revelado "acogedor" para las fotos del hotel: luz cálida como de lámpara al atardecer, blancos color crema,
// sombras suaves y abiertas (sin negros duros), un brillo difuso en las luces, tonos miel en la madera,
// un charco de luz cálida sobre la cama y bordes que se oscurecen en marrón suave.
// Lo usa realzar-fotos.mjs como último paso. Cada foto puede ajustar los valores con `estilo` o `revelado`.
import sharp from 'sharp';

export const estilos = {
  // habitaciones: cálidas, suaves y envolventes
  cuarto: { calor: 1.35, claridad: .24, mate: .045, brillo: .32, lampara: .62, lx: .5, ly: .5, vineta: .3, techo: .1 },
  // fachadas: luz de tarde, cielo intacto
  exterior: { calor: .75, claridad: .2, mate: .03, brillo: .1, lampara: .18, lx: .5, ly: .7, vineta: .22, techo: 0 },
  // primeros planos (toallas, flores, recepción)
  detalle: { calor: .85, claridad: .18, mate: .05, brillo: .2, lampara: .32, lx: .5, ly: .5, vineta: .3, techo: 0 },
};

const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// curva suave: sube los medios, abre las sombras y deja caer los blancos con delicadeza
const curva = (x, mate) => { const y = x < .5 ? .5 * Math.pow(2 * x, 1.12) : 1 - .5 * Math.pow(2 * (1 - x), 1.18); return mate + (1 - mate * 1.6) * y; };

// img: buffer RGB crudo de W × H. Devuelve un objeto sharp listo para afinar y guardar.
export async function revelar(img, W, H, P) {
  const raw = (b) => sharp(b, { raw: { width: W, height: H, channels: 3 } });
  const blur = await raw(img).blur(Math.max(4, Math.round(W / 45))).raw().toBuffer();
  const out = Buffer.alloc(img.length);
  const c = P.calor;
  for (let i = 0; i < img.length; i += 3) {
    let r = img[i] / 255, g = img[i + 1] / 255, b = img[i + 2] / 255;
    const L0 = .2126 * r + .7152 * g + .0722 * b;
    const Lb = (.2126 * blur[i] + .7152 * blur[i + 1] + .0722 * blur[i + 2]) / 255;
    // un poco de volumen en los medios tonos, sin endurecer
    const w = 4 * L0 * (1 - L0), k = 1 + P.claridad * w * (L0 - Lb) / Math.max(L0, .04);
    r *= k; g *= k; b *= k;
    // balance cálido (como luz de lámpara): más rojo y ámbar, menos azul; más fuerte en medios y luces
    const m = .35 + .65 * Math.min(1, L0 * 1.4);
    r *= 1 + .07 * c * m; g *= 1 + .018 * c * m; b *= 1 - .13 * c * m;
    r = curva(cl(r), P.mate); g = curva(cl(g), P.mate); b = curva(cl(b), P.mate);
    // sombras color chocolate en vez de gris frío
    const L = .2126 * r + .7152 * g + .0722 * b, lo = (1 - L) * (1 - L) * (1 - L);
    r += c * .03 * lo; g += c * .012 * lo; b -= c * .01 * lo;
    // color más rico en medios tonos (madera, telas), sin saturar los blancos
    const sat = 1 + .1 * w, L2 = .2126 * r + .7152 * g + .0722 * b;
    r = L2 + (r - L2) * sat; g = L2 + (g - L2) * sat; b = L2 + (b - L2) * sat;
    out[i] = Math.round(cl(r) * 255); out[i + 1] = Math.round(cl(g) * 255); out[i + 2] = Math.round(cl(b) * 255);
  }
  // brillo difuso: las luces se derraman suavemente (como un filtro de difusión en el lente)
  const luces = await raw(out).linear(1.6, -150).blur(Math.max(6, Math.round(W / 60))).png().toBuffer();
  const lamp = Buffer.from(`<svg width="${W}" height="${H}"><defs><radialGradient id="l" cx="${P.lx * 100}%" cy="${P.ly * 100}%" r="62%"><stop offset="0" stop-color="#ffb46a" stop-opacity="${P.lampara}"/><stop offset=".5" stop-color="#ffc184" stop-opacity="${P.lampara * .4}"/><stop offset="1" stop-color="#ffc184" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#l)"/></svg>`);
  const sombra = Buffer.from(`<svg width="${W}" height="${H}"><defs><radialGradient id="v" cx="50%" cy="55%" r="74%"><stop offset=".48" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a10" stop-opacity="${P.vineta}"/></radialGradient><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a10" stop-opacity="${P.techo}"/><stop offset=".45" stop-color="#2a1a10" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#v)"/><rect width="100%" height="100%" fill="url(#t)"/></svg>`);
  const brillo = await sharp(luces).ensureAlpha(P.brillo).png().toBuffer();
  const png = await raw(out).composite([{ input: brillo, blend: 'screen' }, { input: lamp, blend: 'soft-light' }, { input: sombra, blend: 'multiply' }]).png().toBuffer();
  return sharp(png);
}
