import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { perfil } from './perfil.js';
gsap.registerPlugin(ScrollTrigger);
const salida = 'expo.out';

// Portada del perfil elegido: la foto se asienta despacio mientras aparece el título.
function portada() {
  let linea = null;
  addEventListener('portada:prepara', () => {
    const P = `.portada--${perfil() ?? 'personal'} `; linea?.progress(1).kill();
    linea = gsap.timeline({ paused: true, defaults: { ease: salida } })
      .from(`${P}[data-portada-img]`, { scale: 1.12, duration: 2.8, ease: 'power3.out', clearProps: 'scale' }, 0)
      .from(`${P}.linea > span`, { yPercent: 105, duration: 1.4, stagger: 0.13 }, 0.15)
      .from(`${P}[data-sube]`, { y: 22, opacity: 0, duration: 1.2, stagger: 0.12, clearProps: 'transform' }, 0.5)
      .from('.cabecera > *', { opacity: 0, duration: 1, stagger: 0.06, ease: 'power2.out', clearProps: 'opacity' }, 0.4);
  });
  addEventListener('portada:entra', () => linea?.play());
  document.querySelectorAll('[data-portada-foto]').forEach((f) => gsap.to(f.querySelectorAll('img'), { yPercent: -9, ease: 'none', scrollTrigger: { trigger: f.closest('.portada'), start: 'top top', end: 'bottom top', scrub: true } }));
}

// Títulos: cada línea sube completa detrás de su base.
function titulos() {
  document.querySelectorAll('h2[data-titulo]').forEach((h) => {
    const texto = h.textContent.trim();
    h.setAttribute('aria-label', texto);
    h.innerHTML = '<span aria-hidden="true"></span>';
    texto.split(/\s+/).forEach((p, i) => {
      const a = document.createElement('span'), b = document.createElement('span');
      a.className = 'palabra'; b.textContent = p; a.append(b);
      if (i) h.lastChild.append(' ');
      h.lastChild.append(a);
    });
    const palabras = [...h.querySelectorAll('.palabra > span')];
    ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => {
      const lineas = [...new Set(palabras.map((p) => p.parentElement.offsetTop))];
      gsap.to(palabras, { yPercent: 0, duration: 1.4, ease: salida, delay: (i) => lineas.indexOf(palabras[i].parentElement.offsetTop) * 0.12 });
    } });
    gsap.set(palabras, { yPercent: 115 });
  });
}

export function iniciarAnimaciones() {
  // La luz de los muros nocturnos se enciende al llegar.
  const luz = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && x.target.classList.add('encendido')), { rootMargin: '-25% 0px -25% 0px' });
  document.querySelectorAll('main .muro--noche, .pie .muro--noche').forEach((m) => luz.observe(m));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  portada(); titulos();
  const todos = gsap.utils.toArray, grupos = todos('[data-entra]');
  gsap.set(grupos, { y: 22, opacity: 0 });
  ScrollTrigger.batch(grupos, { start: 'top 90%', once: true, onEnter: (e) => gsap.to(e, { y: 0, opacity: 1, duration: 1.3, ease: salida, stagger: 0.09, overwrite: true, clearProps: 'transform' }) });
  // Las fotos se descubren como al correr una cortina.
  todos('[data-cortina]').forEach((c) => gsap.fromTo(c, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: c, start: 'top 88%', once: true } }));
  gsap.matchMedia().add('(min-width: 800px)', () => {
    todos('[data-parallax]').forEach((i) => gsap.fromTo(i, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
