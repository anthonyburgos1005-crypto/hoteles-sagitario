import { hoy, sumar, noches, bonita, nNoches } from './fechas.js';
import { perfil } from './perfil.js';
import { medir } from './medicion.js';

const config = () => JSON.parse(document.getElementById('datos-hotel').textContent);
export const enlaceWhatsApp = (texto) => `https://wa.me/${config().whatsapp}?text=${encodeURIComponent(texto)}`;

const linea = (t, v) => (v ? `${t}: ${v}\n` : '');
const fechas = (d) => `${linea('Ingreso', bonita(d.ingreso))}${linea('Salida', bonita(d.salida))}${linea('Estadía', nNoches(noches(d.ingreso, d.salida)))}`;
const sedeDe = (d) => (d.sede ? JSON.parse(document.querySelector('[data-resumen]')?.dataset.sedes ?? '{}')[d.sede] ?? d.sede : '');
const tipoDe = (d) => (d.tipo ? JSON.parse(document.querySelector('[data-resumen]').dataset.precios)[d.tipo]?.nombre : '');
const redactar = {
  reserva: (d) => `Hola, Hoteles Sagitario. Quisiera una cotización.\n\n${linea('Nombre', d.nombre)}${linea('Celular', d.celular)}${linea('Correo para la cotización', d.correo)}${linea('Sede', sedeDe(d) || 'Cualquiera')}${fechas(d)}${linea('Huéspedes', d.huespedes)}${linea('Habitaciones', d.habitaciones)}${linea('Habitación de interés', tipoDe(d))}${linea('Tarifa de referencia', document.querySelector('[data-r=tarifa]')?.textContent)}${linea('Motivo', d.motivo)}${linea('Alimentación', d.alimentacion)}${linea('Lavandería', d.lavanderia)}${linea('Comentarios', d.comentarios)}\nPor favor, envíenme la cotización a mi correo. Quedo a la espera.`,
  empresa: (d) => `Hola, Hoteles Sagitario. Solicito una propuesta corporativa de alojamiento.\n\n${linea('Empresa', d.empresa)}${linea('Contacto', d.contacto)}${linea('Correo para la propuesta', d.correo)}${linea('Sede preferida', { moquegua: 'Calle Moquegua 369', libertad: 'Calle Libertad 676', urquieta: 'Calle Mariano Lino Urquieta 336' }[d.sede] || 'La que convenga')}${linea('Trabajadores', d.trabajadores)}${fechas(d)}${linea('Alimentación', d.alimentacion)}${linea('Observaciones', d.observaciones)}\nPor favor, envíenme la propuesta a mi correo. Quedo a la espera.`,
};

/* Punto único de envío. Cuando exista un sistema de reservas o PMS, basta con poner su
   dirección en integraciones.reservasEndpoint: recibirá { tipo, noches, estado, ...datos }. */
async function enviar(tipo, datos) {
  const { endpoint } = config();
  if (endpoint) {
    const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo, estado: 'pendiente', noches: noches(datos.ingreso, datos.salida), ...datos }) });
    if (!r.ok) throw new Error(`Respuesta ${r.status}`);
    return { via: 'sistema' };
  }
  const url = enlaceWhatsApp(redactar[tipo](datos));
  window.open(url, '_blank', 'noopener');
  return { via: 'whatsapp', url };
}

const faltan = { ingreso: 'Elige la fecha de ingreso.', salida: 'Elige la fecha de salida.', nombre: 'Escribe tu nombre.', celular: 'Escribe tu número de celular.', empresa: 'Escribe el nombre de la empresa.', contacto: 'Escribe con quién coordinamos.', correo: 'Escribe tu correo: ahí te enviamos la cotización.', trabajadores: 'Indica cuántos trabajadores son.' };
function revisar(campo, form) {
  const v = campo.value.trim(), n = campo.name;
  if (campo.validity.badInput) return campo.type === 'date' ? 'Revisa la fecha.' : 'Escribe solo números.';
  if (campo.required && !v) return faltan[n] ?? 'Completa este dato.';
  if (!v) return '';
  if (n === 'celular') { const d = v.replace(/\D/g, ''); if (d.length < 9 || d.length > 15 || /[^\d\s()+-]/.test(v)) return 'Debe tener 9 dígitos, o incluir el código de país.'; }
  if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Revisa el correo, parece incompleto.';
  if (campo.type === 'number') { const x = Number(v); if (!Number.isInteger(x) || x < Number(campo.min) || x > Number(campo.max)) return `Escribe un número entre ${campo.min} y ${campo.max}.`; }
  if (n === 'ingreso' && v < hoy()) return 'La fecha de ingreso ya pasó.';
  if (n === 'salida' && form.elements.ingreso.value && v <= form.elements.ingreso.value) return 'La salida debe ser posterior al ingreso.';
  return '';
}
function marcar(campo, error) {
  campo.setAttribute('aria-invalid', String(!!error));
  const p = document.getElementById(`${campo.id}-error`); if (p) p.textContent = error;
  return !error;
}

function resumen(form) {
  const d = Object.fromEntries(new FormData(form)), caja = document.querySelector('[data-resumen]');
  const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320;
  const poner = (k, t) => { const el = caja.querySelector(`[data-r="${k}"]`); if (el.textContent === t) return; el.textContent = t; el.animate([{ opacity: 0.2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  const n = noches(d.ingreso, d.salida), plural = (x, a, b) => `${x || 0} ${Number(x) === 1 ? a : b}`;
  poner('noches', n > 0 ? String(n) : ''); poner('noches-texto', n > 0 ? (n === 1 ? 'noche de descanso' : 'noches de descanso') : 'Elige tus fechas');
  poner('ingreso', bonita(d.ingreso) || 'Por elegir'); poner('salida', bonita(d.salida) || 'Por elegir');
  poner('personas', `${plural(d.huespedes, 'huésped', 'huéspedes')}, ${plural(d.habitaciones, 'habitación', 'habitaciones')}`);
  const precios = JSON.parse(caja.dataset.precios), elegido = precios[d.tipo], sedes = JSON.parse(caja.dataset.sedes);
  poner('sede', d.sede ? sedes[d.sede] : elegido ? sedes[elegido.sede] : 'Cualquiera'); poner('tipo', elegido?.nombre ?? 'Aún no lo sé'); poner('motivo', d.motivo);
  // Tarifa de referencia: precio por noche de la tarjeta del hotel × noches × habitaciones. La confirma el hotel.
  const p = elegido?.precio, hab = Math.max(1, Number(d.habitaciones) || 1), lista = Object.values(precios).filter((x) => !d.sede || x.sede === d.sede), minimo = Math.min(...lista.map((x) => x.precio));
  poner('tarifa', p ? (n > 0 ? `S/ ${p * n * hab} por ${n === 1 ? 'la noche' : `${n} noches`}${hab > 1 ? ` y ${hab} habitaciones` : ''}` : `S/ ${p} por noche`) : `Desde S/ ${minimo} por noche`);
  const s = [d.alimentacion !== 'No' && 'alimentación', d.lavanderia !== 'No' && 'lavandería'].filter(Boolean).join(' y ');
  const promo = caja.querySelector('[data-r=promo]'); promo.hidden = !(n >= 7); if (n >= 7) poner('promo', `Para ${n} noches tenemos promociones y ofertas: te las incluimos en la cotización.`);
  const fotos = [...caja.querySelectorAll('[data-foto-tipo], [data-foto-sede]')], sedeVista = d.sede || elegido?.sede, elegida = (d.tipo && fotos.find((f) => f.dataset.fotoTipo === d.tipo)) || (sedeVista && fotos.find((f) => f.dataset.fotoSede === sedeVista)) || fotos[0];
  fotos.forEach((f) => f.classList.toggle('activa', f === elegida));
  poner('servicios', s ? `Hospedaje, ${s}` : 'Solo hospedaje');
}

export function iniciarFormularios() {
  document.querySelectorAll('[data-formulario]').forEach((form) => {
    const tipo = form.dataset.formulario, estado = form.querySelector('[data-estado]'), boton = form.querySelector('[type=submit]');
    const { ingreso, salida } = form.elements, campos = [...form.elements].filter((c) => c.name && c.type !== 'radio');
    const cambio = () => {
      ingreso.min = hoy(); salida.min = sumar(ingreso.value || hoy(), 1);
      if (tipo === 'reserva') resumen(form);
      else { const n = noches(ingreso.value, salida.value); form.querySelector('[data-noches]').textContent = n > 0 ? `Estadía de ${nNoches(n)}` : ''; }
    };
    form.addEventListener('input', (e) => {
      cambio();
      if (e.target.getAttribute('aria-invalid') === 'true') marcar(e.target, revisar(e.target, form));
      if (e.target === ingreso && salida.value) marcar(salida, revisar(salida, form));
    });
    form.addEventListener('focusout', (e) => { if (campos.includes(e.target) && e.target.value) marcar(e.target, revisar(e.target, form)); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const malos = campos.filter((c) => !marcar(c, revisar(c, form)));
      if (malos.length) { estado.textContent = malos.length === 1 ? 'Falta corregir un dato.' : `Faltan corregir ${malos.length} datos.`; malos[0].focus(); return; }
      const datos = Object.fromEntries([...new FormData(form)].map(([c, v]) => [c, String(v).trim()]));
      boton.disabled = true;
      try {
        const r = await enviar(tipo, datos);
        medir(tipo === 'empresa' ? 'solicitud_empresa' : 'solicitud_reserva', { noches: noches(datos.ingreso, datos.salida), motivo: datos.motivo });
        estado.textContent = r.via === 'whatsapp' ? 'Tu solicitud está escrita en WhatsApp: solo falta que presiones enviar. Queda pendiente hasta que el hotel la confirme. ' : 'Recibimos tu solicitud. Queda pendiente hasta que el hotel la confirme.';
        if (r.url) estado.append(Object.assign(document.createElement('a'), { href: r.url, target: '_blank', rel: 'noopener', textContent: '¿No se abrió? Ábrelo aquí.' }));
      } catch { estado.textContent = 'No se pudo enviar la solicitud. Inténtalo otra vez o escríbenos por WhatsApp.'; }
      boton.disabled = false;
    });
    cambio();
  });
  // Barras de la portada: pasan las fechas al formulario de cada perfil.
  document.querySelectorAll('[data-barra]').forEach((barra) => {
    const b = barra.elements, r = document.querySelector(`[data-formulario=${barra.dataset.barra}]`).elements;
    b.ingreso.min = hoy(); b.salida.min = sumar(hoy(), 1);
    b.ingreso.addEventListener('input', () => { if (!b.ingreso.value) return; b.salida.min = sumar(b.ingreso.value, 1); if (b.salida.value && b.salida.value <= b.ingreso.value) b.salida.value = b.salida.min; });
    barra.addEventListener('submit', (e) => {
      e.preventDefault();
      for (const n of ['ingreso', 'salida', 'huespedes', 'trabajadores']) if (b[n]?.value) r[n].value = b[n].value;
      r.ingreso.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('.cabecera__reservar').click();
    });
  });
  // Elegir una habitación o una sede desde las fichas de las sedes llena el formulario del perfil.
  const llenar = (sede, tipo, texto) => {
    if (perfil() === 'empresa') { const s = document.getElementById('e-sede'); if (s) s.value = sede; if (texto) { const o = document.getElementById('e-observaciones'), t = `Interés: ${texto}.`; if (!o.value.includes(t)) o.value = `${o.value} ${t}`.trim(); } return; }
    const s = document.getElementById('r-sede'), t = document.getElementById('r-tipo');
    s.value = sede; if (tipo !== undefined) t.value = tipo; else if (t.value && !t.value.startsWith(`${sede}|`)) t.value = '';
    s.dispatchEvent(new Event('input', { bubbles: true }));
  };
  document.querySelectorAll('[data-elegir]').forEach((a) => a.addEventListener('click', () => llenar(a.dataset.elegir.split('|')[0], a.dataset.elegir, a.dataset.elegirTexto)));
  document.querySelectorAll('[data-cotizar-sede]').forEach((a) => a.addEventListener('click', () => llenar(a.dataset.cotizarSede)));
  // Una habitación elegida define la sede; una sede elegida limpia la habitación de otra sede.
  const rs = document.getElementById('r-sede'), rt = document.getElementById('r-tipo');
  rt?.addEventListener('change', () => { if (rt.value) rs.value = rt.value.split('|')[0]; });
  rs?.addEventListener('change', () => { if (rt.value && rs.value && !rt.value.startsWith(`${rs.value}|`)) rt.value = ''; });
}
