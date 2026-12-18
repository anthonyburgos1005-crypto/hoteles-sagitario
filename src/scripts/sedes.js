// Pestañas de las sedes (patrón de pestañas accesible: flechas, Inicio y Fin).
// También abren la sede pedida por un enlace #sede-... y por el mapa de ubicaciones.
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function mostrarSede(id, { foco = false } = {}) {
  const pestanas = [...document.querySelectorAll('[data-pestana]')];
  if (!pestanas.some((p) => p.dataset.pestana === id)) return;
  pestanas.forEach((p) => { const si = p.dataset.pestana === id; p.setAttribute('aria-selected', String(si)); p.tabIndex = si ? 0 : -1; if (si && foco) p.focus(); });
  document.querySelectorAll('[data-sede]').forEach((panel) => { panel.hidden = panel.dataset.sede !== id; });
  document.dispatchEvent(new CustomEvent('sede:cambio', { detail: id }));
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export function iniciarSedes() {
  const lista = document.querySelector('[data-pestanas]');
  if (!lista) return;
  const pestanas = [...lista.querySelectorAll('[data-pestana]')];
  lista.addEventListener('click', (e) => { const p = e.target.closest('[data-pestana]'); if (p) mostrarSede(p.dataset.pestana); });
  lista.addEventListener('keydown', (e) => {
    const i = pestanas.indexOf(document.activeElement); if (i < 0) return;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: pestanas.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault(); mostrarSede(pestanas[(j + pestanas.length) % pestanas.length].dataset.pestana, { foco: true });
  });
  // Un enlace a una sede (las fachadas de la portada) la muestra antes de que la página baje hasta ella.
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#sede-"]'); if (a) mostrarSede(a.hash.slice(6)); }, true);
  const desdeHash = () => { const m = location.hash.match(/^#sede-(\w+)/); if (m) mostrarSede(m[1]); };
  addEventListener('hashchange', desdeHash); desdeHash();
}
