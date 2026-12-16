import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { destinoDe } from './perfil.js';
gsap.registerPlugin(ScrollTrigger);

export function iniciarNavegacion() {
  const $ = (s) => document.querySelector(s), raiz = document.documentElement;
  const cab = $('[data-cabecera]'), menu = $('[data-menu]'), boton = $('[data-menu-boton]'), flot = $('[data-flotante]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Desplazamiento suave solo con ratón; en el celular manda el sistema.
  let lenis = null;
  if (!quieto && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.115 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  // Mientras la entrada está abierta, la página no se mueve.
  const seguir = () => (raiz.classList.contains('entrando') ? lenis?.stop() : lenis?.start());
  new MutationObserver(seguir).observe(raiz, { attributes: true, attributeFilter: ['class'] }); seguir();

  const abrir = (si) => {
    boton.setAttribute('aria-expanded', String(si)); boton.querySelector('.oculto').textContent = si ? 'Cerrar menú' : 'Abrir menú';
    menu.classList.toggle('abierto', si); menu.inert = !si; raiz.classList.toggle('quieta', si); cab.classList.toggle('con-menu', si);
    if (si) lenis?.stop(); else seguir();
  };
  boton.addEventListener('click', () => abrir(boton.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.inert) { abrir(false); boton.focus(); } });
  matchMedia('(min-width: 1240px)').addEventListener('change', () => abrir(false));

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2) return;
    const hash = destinoDe(a.hash), destino = $(hash); if (!destino) return;
    e.preventDefault(); if (!menu.inert) abrir(false);
    if (lenis) lenis.scrollTo(destino, { duration: 1.3 });
    else destino.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
    history.replaceState(null, '', hash);
    if (!destino.hasAttribute('tabindex')) destino.tabIndex = -1;
    destino.focus({ preventScroll: true });
  });

  // sección activa en el menú
  const enlaces = new Map([...document.querySelectorAll('[data-nav]')].map((a) => [a.dataset.nav, a]));
  const ver = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; enlaces.forEach((a) => a.removeAttribute('aria-current')); enlaces.get(e.target.id)?.setAttribute('aria-current', 'true'); }), { rootMargin: '-45% 0px -54% 0px' });
  document.querySelectorAll('main > section[id]').forEach((s) => ver.observe(s));

  // El botón flotante aparece al bajar y se retira donde ya hay un formulario o contacto.
  const tapan = new Set(), portada = $('#inicio');
  const decidir = () => { cab.classList.toggle('solida', scrollY > portada.offsetHeight - 90); flot.classList.toggle('visible', scrollY > innerHeight * 0.6 && !tapan.size); };
  const obs = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? tapan.add(e.target) : tapan.delete(e.target))); decidir(); }, { rootMargin: '-20% 0px -10% 0px' });
  document.querySelectorAll('#propuesta, #reservar, .ubicacion, .pie').forEach((s) => obs.observe(s));
  addEventListener('scroll', decidir, { passive: true }); decidir();
}
