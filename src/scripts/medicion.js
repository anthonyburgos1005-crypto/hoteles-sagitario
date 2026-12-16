// Registra consultas y clics. Con Google Analytics configurado se envían solos;
// sin él quedan en window.dataLayer, listos para Tag Manager.
export const medir = (evento, datos = {}) => {
  if (window.gtag) window.gtag('event', evento, datos);
  else (window.dataLayer ??= []).push({ event: evento, ...datos });
};
export const iniciarMedicion = () =>
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-evento]'); if (el) medir(el.dataset.evento); });
