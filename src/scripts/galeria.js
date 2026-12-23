// Tapices: filas completas con cada foto en su proporción real (nada se recorta).
// El CSS ya arma las filas; aquí solo se busca la altura con la que la última fila también queda llena.
const HUECO = 10;
function ajustar(t) {
  const W = t.clientWidth; if (!W) return;
  const rs = [...t.children].filter((p) => !p.hidden).map((p) => +p.style.getPropertyValue('--r'));
  const meta = W < 700 ? W * (t.dataset.tapiz === 'grande' ? .72 : .5) : Math.min(400, Math.max(270, W * .25));
  let mejor = null;
  for (let h = meta * .72; h <= meta * 1.35; h += 2) {
    const filas = [[]]; let ancho = 0;
    for (const r of rs) { const w = r * h, fila = filas.at(-1); if (fila.length && ancho + HUECO + w > W + .5) { filas.push([r]); ancho = w; } else { ancho += (fila.length ? HUECO : 0) + w; fila.push(r); } }
    // altura real de cada fila al estirarse: que sean parejas y cerca de la meta
    const altos = filas.map((f) => (W - HUECO * (f.length - 1)) / f.reduce((a, b) => a + b, 0));
    const costo = altos.reduce((s, a) => s + Math.abs(Math.log(a / meta)), 0) / altos.length + (Math.max(...altos) / Math.min(...altos) - 1) * .5;
    if (!mejor || costo < mejor.costo) mejor = { costo, h, ultima: altos.at(-1) };
  }
  t.style.setProperty('--h', `${mejor.h}px`);
  t.classList.toggle('tapiz--suelto', mejor.ultima > meta * 1.7); // muy pocas fotos: no se agrandan de más
}
export function iniciarGaleria() {
  const ro = new ResizeObserver((es) => es.forEach(({ target }) => { if (target.dataset.w !== String(target.clientWidth)) { target.dataset.w = target.clientWidth; ajustar(target); } }));
  document.querySelectorAll('[data-tapiz]').forEach((t) => { ajustar(t); ro.observe(t); });

  const g = document.querySelector('[data-galeria]'), filtros = document.querySelector('[data-filtros]'); if (!g || !filtros) return;
  const piezas = [...g.children], aviso = document.querySelector('[data-galeria-aviso]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  filtros.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filtro]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    const antes = new Map(piezas.filter((p) => !p.hidden).map((p) => [p, p.getBoundingClientRect()]));
    filtros.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    piezas.forEach((p) => { p.hidden = !!b.dataset.filtro && p.dataset.de !== b.dataset.filtro; });
    ajustar(g);
    const vistas = piezas.filter((p) => !p.hidden); aviso.textContent = `${vistas.length} fotos`;
    if (quieto.matches) return;
    // cada foto viaja desde donde estaba a su nuevo sitio; las que entran aparecen creciendo
    vistas.forEach((p) => {
      const a = antes.get(p), d = p.getBoundingClientRect();
      p.animate(a ? [{ transformOrigin: '0 0', transform: `translate(${a.left - d.left}px, ${a.top - d.top}px) scale(${a.width / d.width})` }, { transformOrigin: '0 0', transform: 'none' }]
        : [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: a ? 620 : 460, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    });
  });
}
