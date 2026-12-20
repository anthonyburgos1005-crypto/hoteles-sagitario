// Los recorridos se reproducen en silencio solo mientras se ven; con movimiento reducido, quedan quietos con controles.
export function iniciarVideos() {
  const clips = [...document.querySelectorAll('[data-clip]')];
  if (!clips.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { clips.forEach((v) => { v.controls = true; }); return; }
  const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: si }) => {
    if (si && v.offsetParent && !v.closest('.escena__medio:not(.activo)')) v.play().catch(() => { v.controls = true; });
    else v.pause();
  }), { threshold: 0.35 });
  clips.forEach((v) => io.observe(v));
  // Al cambiar de sede, los videos del panel oculto se pausan y los visibles se revisan de nuevo.
  document.addEventListener('sede:cambio', () => clips.forEach((v) => { io.unobserve(v); if (!v.offsetParent) v.pause(); io.observe(v); }));
}
