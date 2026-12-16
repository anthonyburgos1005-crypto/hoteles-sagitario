// Pestañas a pantalla completa. Avanzan con un toque, con el cursor o con las flechas.
export function iniciarMotivos() {
  const sec = document.querySelector('[data-motivos]'), tabs = [...sec.querySelectorAll('[data-tab]')];
  const elegir = (t, foco) => {
    tabs.forEach((b) => {
      const si = b === t, panel = document.getElementById(b.getAttribute('aria-controls'));
      b.setAttribute('aria-selected', String(si)); b.tabIndex = si ? 0 : -1; panel.classList.toggle('activo', si); panel.inert = !si;
    });
    if (foco) t.focus();
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => elegir(b));
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') elegir(b); });
    b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); elegir(tabs[(i + d + tabs.length) % tabs.length], true); } });
  });
  sec.querySelectorAll('[data-motivo]').forEach((a) => a.addEventListener('click', () => {
    const r = document.querySelector(`[data-formulario=reserva] [name=motivo][value="${a.dataset.motivo}"]`);
    if (r) { r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true })); }
  }));
}
