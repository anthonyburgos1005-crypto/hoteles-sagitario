// Visor de fotografías: teclado, gestos y cierre al tocar fuera.
export function iniciarVisor() {
  const d = document.querySelector('[data-visor-dialogo]'), q = (s) => d.querySelector(s), img = q('[data-visor-img]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let grupo = [], i = 0, origen = null, x0 = null, arrastro = false;
  const mostrar = (paso = 0) => {
    i = (i + paso + grupo.length) % grupo.length;
    const a = grupo[i];
    img.width = a.dataset.ancho; img.height = a.dataset.alto; img.src = a.href; img.alt = a.dataset.titulo;
    q('[data-visor-titulo]').textContent = a.dataset.titulo; q('[data-visor-cuenta]').textContent = `${i + 1} de ${grupo.length}`;
    if (!quieto.matches) img.animate([{ opacity: 0, transform: paso ? `translateX(${paso * 48}px)` : 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-visor]'); if (!a || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); origen = a;
    grupo = [...document.querySelectorAll(`[data-visor="${a.dataset.visor}"]`)].filter((x) => !x.closest('[hidden]')); i = grupo.indexOf(a);
    d.classList.toggle('visor--una', grupo.length < 2); d.showModal(); document.documentElement.classList.add('quieta'); mostrar();
  });
  q('[data-visor-ant]').onclick = () => mostrar(-1);
  q('[data-visor-sig]').onclick = () => mostrar(1);
  q('[data-visor-cerrar]').onclick = () => d.close();
  d.addEventListener('click', (e) => { if (!arrastro && (e.target === d || e.target.tagName === 'FIGURE')) d.close(); arrastro = false; });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') mostrar(-1); if (e.key === 'ArrowRight') mostrar(1); });
  d.addEventListener('close', () => { document.documentElement.classList.remove('quieta'); origen?.focus({ preventScroll: true }); });
  d.addEventListener('pointerdown', (e) => { x0 = e.clientX; arrastro = false; });
  d.addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 50 && grupo.length > 1) { arrastro = true; mostrar(e.clientX < x0 ? 1 : -1); } x0 = null; });
}
