import { ScrollTrigger } from 'gsap/ScrollTrigger';
// Dos recorridos en una misma página: "personal" (huéspedes) y "empresa".
// Se puede enlazar directo con  ?para=empresas  o  ?para=huespedes
const raiz = document.documentElement;
export const perfil = () => raiz.dataset.perfil;
export const destinoDe = (hash) => (perfil() === 'empresa' && hash === '#reservar' ? '#propuesta' : perfil() === 'personal' && hash === '#propuesta' ? '#reservar' : hash);

export function ponerPerfil(p) {
  raiz.dataset.perfil = p;
  try { sessionStorage.setItem('sagitario-perfil', p); } catch { /* sin almacenamiento */ }
  document.querySelectorAll('[data-perfil-boton]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.perfilBoton === p)));
  document.querySelectorAll('a[data-wa-empresa]').forEach((a) => { a.dataset.waPersonal ??= a.href; a.href = p === 'empresa' ? a.dataset.waEmpresa : a.dataset.waPersonal; });
  const base = document.querySelector(`[data-para="${p}"] input[data-base]`);
  if (base) { base.checked = true; base.dispatchEvent(new Event('input', { bubbles: true })); }
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
