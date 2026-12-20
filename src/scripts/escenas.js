// Escenas de habitación: la foto completa sobre su propio fondo difuminado.
// Se recorren con flechas, miniaturas, deslizando el dedo o con el teclado; con el mouse, el fondo y la foto
// se mueven apenas (profundidad). Tocar la foto la abre en el visor a pantalla completa.
export function iniciarEscenas() {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('[data-escena]').forEach((esc) => {
    const medios = [...esc.querySelectorAll('[data-medio]')], fondos = [...esc.querySelectorAll('.escena__fondo img')];
    const minis = [...esc.querySelectorAll('[data-ir]')], cuenta = esc.querySelector('[data-cuenta]'), escenario = esc.querySelector('[data-escenario]');
    const capaFondo = esc.querySelector('.escena__fondo');
    let i = 0;
    const ir = (j, dir = 0) => {
      if (medios.length < 2) return;
      j = (j + medios.length) % medios.length; if (j === i) return;
      const antes = medios[i]; i = j; const ahora = medios[i];
      medios.forEach((m, k) => { const si = k === i; m.classList.toggle('activo', si); m.inert = !si; });
      fondos.forEach((f, k) => f.classList.toggle('activo', k === i));
      minis.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      if (cuenta) cuenta.textContent = i + 1;
      antes.querySelector('video')?.pause();
      const v = ahora.querySelector('video'); if (v && !quieto.matches) v.play().catch(() => { v.controls = true; });
      if (!quieto.matches && dir) ahora.firstElementChild?.animate([{ opacity: 0, transform: `translateX(${dir * 40}px) scale(.98)` }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    esc.addEventListener('click', (e) => {
      const b = e.target.closest('[data-paso], [data-ir]'); if (!b) return;
      if (b.dataset.paso) ir(i + +b.dataset.paso, +b.dataset.paso);
      else ir(+b.dataset.ir, +b.dataset.ir > i ? 1 : -1);
    });
    esc.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') { ir(i + 1, 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { ir(i - 1, -1); e.preventDefault(); }
    });
    // deslizar con el dedo sobre la foto
    let x0 = null, y0 = null, deslizo = false;
    escenario.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; deslizo = false; } });
    escenario.addEventListener('pointerup', (e) => {
      if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { deslizo = true; ir(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    escenario.addEventListener('click', (e) => { if (deslizo) { e.preventDefault(); e.stopPropagation(); deslizo = false; } }, true);
    // profundidad con el mouse: se mueven solo dos capas, con transform
    if (fino.matches && !quieto.matches) {
      let mx = 0, my = 0, cx = 0, cy = 0, rq = 0;
      const paso = () => {
        cx += (mx - cx) * .08; cy += (my - cy) * .08;
        capaFondo.style.transform = `translate3d(${cx * -22}px, ${cy * -16}px, 0) scale(1.04)`;
        const img = medios[i].querySelector('.foto__img, video');
        if (img) img.style.transform = `perspective(1400px) rotateY(${cx * 2.4}deg) rotateX(${cy * -2.4}deg)`;
        rq = Math.abs(mx - cx) + Math.abs(my - cy) > .002 ? requestAnimationFrame(paso) : 0;
      };
      esc.addEventListener('pointermove', (e) => { const r = esc.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; if (!rq) rq = requestAnimationFrame(paso); });
      esc.addEventListener('pointerleave', () => { mx = 0; my = 0; if (!rq) rq = requestAnimationFrame(paso); });
    }
  });
}
