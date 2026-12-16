import { hoy, sumar, bonita, nNoches } from './fechas.js';
import { perfil } from './perfil.js';
import { enlaceWhatsApp } from './formularios.js';

// Calculadora de estadía: noches, fechas y mensaje listo.
export function iniciarEstadias() {
  const form = document.querySelector('[data-turnos]'), q = (s) => form.querySelector(s);
  const rango = q('[data-t-noches]'), llegada = q('[data-t-ingreso]');
  llegada.min = hoy();
  const pintar = () => {
    const n = Number(rango.value);
    rango.style.setProperty('--lleno', `${((n - 1) / 29) * 100}%`);
    q('[data-t-numero]').textContent = n;
    q('[data-t-palabra]').textContent = n === 1 ? 'noche' : 'noches';
    form.querySelectorAll('[name=turno]').forEach((r) => { r.checked = Number(r.value) === n; });
    const salida = sumar(llegada.value, n);
    q('[data-t-salida]').textContent = salida ? bonita(salida) : 'elige tu llegada';
    const b = q('[data-t-whatsapp]');
    b.textContent = `Consultar tarifa por ${nNoches(n)}`;
    b.href = enlaceWhatsApp(`Hola, Hoteles Sagitario. ${perfil() === 'empresa' ? 'Represento a una empresa y quisiera una propuesta para alojar a nuestro equipo en una estadía' : 'Quisiera conocer las condiciones y la tarifa para una estadía'} de ${nNoches(n)}.${salida ? `\n\nIngreso: ${bonita(llegada.value)}\nSalida: ${bonita(salida)}` : ''}`);
  };
  form.addEventListener('input', (e) => { if (e.target.name === 'turno') rango.value = e.target.value; pintar(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  q('[data-t-pasar]').addEventListener('click', () => {
    const r = document.querySelector(`[data-formulario=${perfil() === 'empresa' ? 'empresa' : 'reserva'}]`).elements;
    r.ingreso.value = llegada.value || sumar(hoy(), 1);
    r.salida.value = sumar(r.ingreso.value, Number(rango.value));
    r.ingreso.dispatchEvent(new Event('input', { bubbles: true }));
  });
  pintar();
}
