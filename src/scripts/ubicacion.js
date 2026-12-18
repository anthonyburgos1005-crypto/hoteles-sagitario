// Elegir una sede en la tarjeta de ubicación mueve el mapa a esa sede.
export function iniciarUbicacion() {
  const mapa = document.querySelector('[data-mapa]'), botones = [...document.querySelectorAll('[data-ver-sede]')];
  if (!mapa) return;
  botones.forEach((b) => b.addEventListener('click', () => {
    botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    mapa.src = b.dataset.mapaSrc; mapa.title = b.dataset.mapaTitulo;
  }));
}
