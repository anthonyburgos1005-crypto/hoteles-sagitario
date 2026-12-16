import { gsap } from 'gsap';
import { perfil, ponerPerfil } from './perfil.js';
import { medir } from './medicion.js';

const raiz = document.documentElement, avisar = (n) => dispatchEvent(new Event(n));
export function iniciarEntrada() {
  const e = document.querySelector('[data-entrada]'), q = (s) => e.querySelector(s), todos = (s) => [...e.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, resto = [...document.body.children].filter((x) => x !== e && x.tagName !== 'SCRIPT');
  const marca = q('[data-e-marca]'), puertas = todos('.puerta'), saltar = q('[data-e-saltar]'), titulo = q('[data-e-titulo]'), muro = q('[data-muro]'), ventana = q('[data-e-ventana]');
  let linea = null, abriendo = false;

  const bloquear = (si) => resto.forEach((x) => { x.inert = si || x.matches('[data-menu]'); });
  const cerrar = () => { raiz.classList.remove('entrando', 'quieta'); e.removeAttribute('style'); bloquear(false); abriendo = false; const i = document.getElementById('inicio'); i.tabIndex = -1; i.focus({ preventScroll: true }); };

  // Abre un hueco en la pared: primero el ancho de la puerta, después toda la pantalla.
  const abrir = (caja) => {
    if (abriendo) return;
    abriendo = true; linea?.pause(); avisar('portada:prepara'); scrollTo({ top: 0, behavior: 'instant' });
    if (quieto) { avisar('portada:entra'); cerrar(); return; }
    const c = caja.getBoundingClientRect(), medio = c.left + c.width / 2, v = { a: medio, b: medio, t: c.top, d: c.bottom };
    const recortar = () => { e.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${v.a}px ${v.t}px, ${v.b}px ${v.t}px, ${v.b}px ${v.d}px, ${v.a}px ${v.d}px, ${v.a}px ${v.t}px)`; };
    recortar();
    gsap.timeline({ onUpdate: recortar, onComplete: cerrar })
      .to(v, { a: c.left, b: c.right, duration: 0.75, ease: 'power3.inOut' })
      .add(() => avisar('portada:entra'), 0.75)
      .to(v, { a: 0, b: innerWidth, t: 0, d: innerHeight, duration: 1.05, ease: 'expo.inOut' }, 0.62);
  };
  const preguntar = () => { e.classList.add('lista'); saltar.hidden = true; titulo.focus({ preventScroll: true }); };

  puertas.forEach((b) => b.addEventListener('click', () => { if (abriendo) return; const p = b.dataset.elegirPerfil; ponerPerfil(p); medir('perfil', { perfil: p }); abrir(b); }));

  // Cambio desde el menú o el pie: la ventana del logotipo se enciende y abre el otro recorrido.
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-perfil-boton]'); if (!b || abriendo || b.dataset.perfilBoton === perfil()) return;
    const menu = document.querySelector('[data-menu-boton]'), p = b.dataset.perfilBoton; if (menu.getAttribute('aria-expanded') === 'true') menu.click();
    medir('perfil', { perfil: p });
    const listo = () => { ponerPerfil(p); scrollTo({ top: 0, behavior: 'instant' }); history.replaceState(null, '', location.pathname); };
    if (quieto) { listo(); avisar('portada:prepara'); avisar('portada:entra'); return; }
    e.classList.remove('lista'); e.classList.add('breve'); raiz.classList.add('entrando', 'quieta'); saltar.hidden = true; muro.classList.add('encendido');
    gsap.set(marca, { clearProps: 'transform' }); gsap.set(marca, { visibility: 'visible' }); gsap.set('.entrada__techos path', { strokeDashoffset: 0, fillOpacity: 1 }); gsap.set('.entrada__vidrios path', { opacity: 0 });
    gsap.timeline().fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' }).add(listo).to('.entrada__vidrios path', { opacity: 1, duration: 0.25, stagger: 0.1 }).add(() => abrir(ventana), '+=0.2');
  });

  if (!raiz.classList.contains('entrando')) { avisar('portada:prepara'); avisar('portada:entra'); return; }
  raiz.classList.add('quieta'); bloquear(true);
  const conocido = perfil();
  if (quieto) { muro.classList.add('encendido'); gsap.set(marca, { visibility: 'visible' }); if (conocido) { cerrar(); } else preguntar(); return; }
  e.classList.toggle('breve', !!conocido);

  const empezar = () => {
    const c = marca.getBoundingClientRect(), escala = Math.min(innerWidth < 800 ? 1.25 : 2.5, (innerWidth - 40) / c.width, (innerHeight * 0.62) / c.height);
    gsap.set('.entrada__techos path', { strokeDasharray: 1, strokeDashoffset: 1, fillOpacity: 0 });
    linea = gsap.timeline();
    if (!conocido) linea.set(marca, { y: innerHeight / 2 - (c.top + c.height / 2), scale: escala }, 0);
    linea.set(marca, { visibility: 'visible' }, 0)
      .fromTo(todos('.muro__fijo img'), { scale: 1.1 }, { scale: 1, duration: 4.5, ease: 'power2.out' }, 0)
      .to('.entrada__techos path', { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', stagger: { each: 0.14, from: 'center' } }, 0.5)
      .to('.entrada__techos path', { fillOpacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.07 }, 1.35)
      .fromTo('.entrada__vidrios path', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.13 }, 0.1)
      .add(() => muro.classList.add('encendido'), 1.1)
      .from('.entrada__nombre b', { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.026 }, 1.45)
      .from('[data-e-lema]', { opacity: 0, y: 10, duration: 0.9, ease: 'expo.out' }, 2);
    if (conocido) { linea.add(() => abrir(ventana), 2.7); return; }
    linea.addLabel('pregunta', 3.5)
      .to(marca, { y: 0, scale: 1, duration: 1.2, ease: 'expo.inOut' }, 'pregunta')
      .add(preguntar, 'pregunta+=0.5')
      .fromTo(titulo, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out' }, 'pregunta+=0.7')
      .fromTo(puertas, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', stagger: 0.12, clearProps: 'clipPath' }, 'pregunta+=0.5')
      .fromTo(todos('.puerta__texto'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12 }, 'pregunta+=1.2');
  };
  const adelantar = () => { if (!conocido && linea && linea.time() < linea.labels.pregunta) { muro.classList.add('encendido'); linea.play('pregunta'); } };
  saltar.hidden = !!conocido; saltar.addEventListener('click', adelantar);
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape') adelantar(); });
  Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 700))]).then(empezar);
}
