/* ════════════════════════════════════════════════════════════════════
   DATOS DEL HOTEL: todo lo editable de la web está en este archivo.

   · Donde veas  null  falta un dato real. La web lo oculta o muestra
     "a consultar" hasta que lo completes; nunca inventa información.
   · Los textos van entre 'comillas'.
   · Después de editar:  npm run build   (genera la carpeta /dist)
   ════════════════════════════════════════════════════════════════════ */

export const hotel = {
  nombre: 'Hoteles Sagitario',
  ciudad: 'Moquegua',

  // ── Contacto ──────────────────────────────────────────────────────
  telefono: '971 111 998',
  telefonoInternacional: '+51971111998',
  whatsapp: '51971111998', // código de país + número, sin espacios ni signos
  correo: null, // ← COMPLETAR: 'reservas@tudominio.com'

  // ── Dirección ─────────────────────────────────────────────────────
  // dirección de la sede principal (Calle Moquegua 369); las tres sedes están más abajo, en «sedes»
  direccion: { calle: 'Calle Moquegua 369', referencia: 'A una cuadra de la Plaza de Armas', ciudad: 'Moquegua', region: 'Moquegua', pais: 'Perú', codigoPostal: '18001' },
  coordenadas: null, // ← COMPLETAR: { lat: -17.19, lng: -70.93 } copiadas desde Google Maps

  // ── Dominio definitivo (necesario para Google y para compartir) ───
  dominio: 'https://anthonyburgos1005-crypto.github.io/hoteles-sagitario', // ← Al tener dominio propio: 'https://www.tudominio.com'

  // ── Redes oficiales. Solo aparecen las que tengan enlace ──────────
  redes: {
    Facebook: null, // ← COMPLETAR
    Instagram: null, // ← COMPLETAR
    TikTok: null,
    YouTube: null,
  },

  // ── Horarios ──────────────────────────────────────────────────────
  horarios: {
    ingreso: null, // ← COMPLETAR: '13:00'
    salida: null, // ← COMPLETAR: '12:00'
    recepcion: null, // ← COMPLETAR: 'Las 24 horas'
    alimentacion: null, // ← COMPLETAR: 'Desayuno de 6:00 a 9:00'
  },

  // ── Integraciones futuras ─────────────────────────────────────────
  integraciones: {
    // Dirección (https) del sistema de reservas que reciba las solicitudes en JSON.
    // Con null, las solicitudes salen por WhatsApp.
    reservasEndpoint: null,
    // Google Analytics 4: 'G-XXXXXXXXXX'. Con null no se carga ningún rastreador.
    googleAnalytics: null,
  },
};

/* ── SEDES Y TARIFAS ─────────────────────────────────────────────────────
   Precios tomados de los tarifarios impresos de cada sede (soles por
   habitación y noche). Las fotos de una sede solo aparecen en esa sede.
   precio: número · capacidad / cama: con null no se muestran.
   fotos: la primera es la principal · video: recorrido corto (src/assets/videos) */
const adelantado = 'La estadía se paga por adelantado.';
export const sedes = [
  {
    id: 'moquegua',
    principal: true,
    nombre: 'Calle Moquegua 369',
    corto: 'Calle Moquegua',
    marca: 'Hotel Sagitario',
    calle: 'Calle Moquegua 369',
    referencia: 'Sede principal, a una cuadra de la Plaza de Armas',
    descripcion: 'Nuestra sede principal, en pleno centro. Habitaciones amplias con pisos claros, baño propio y balcones que miran a la ciudad.',
    rasgos: ['A una cuadra de la Plaza de Armas', 'Cochera exterior en Jr. Moquegua, a media cuadra', 'Habitaciones con baño propio'],
    fachada: 'm-fachada',
    galeria: ['m-fachada-alta', 'm-balcon', 'm-patchwork', 'm-azul', 'm-sofa', 'm-roja', 'm-beige', 'm-toalla', 'm-flores'],
    videos: ['m-bano'],
    cochera: { lugar: 'Jr. Moquegua, a media cuadra del hotel', foto: 'cochera' },
    notas: [adelantado],
    habitaciones: [
      { id: 'individual', nombre: 'Individual', precio: 100, cama: 'Una cama', capacidad: '1 persona', descripcion: 'Para quien viaja solo: cama con cabecera de madera, cortinas amplias y baño propio.', fotos: ['m-individual', 'm-individual-2'], video: 'm-individual' },
      { id: 'matrimonial', nombre: 'Matrimonial', precio: 120, cama: 'Una cama de 2 plazas', capacidad: '2 personas', descripcion: 'Cama de 2 plazas con cabecera de madera, luces de lectura y velador. Tranquila para una pareja.', fotos: ['tarjeta-matrimonial', 'habitacion-una-cama', 'detalle-cama-toallas'] },
      { id: 'king', nombre: 'King', precio: 150, cama: 'Una cama de 3 plazas', capacidad: '2 personas', descripcion: 'La más amplia: cama King, sillón, escritorio, frigobar y ventanales con balcón.', fotos: ['m-king', 'm-king-2', 'tarjeta-king', 'm-king-3'], video: 'm-king' },
      { id: 'doble', nombre: 'Doble', precio: 180, cama: 'Dos camas', capacidad: null, descripcion: 'Dos camas con su velador, para viajar con un amigo, un familiar o un compañero de trabajo.', fotos: ['m-doble', 'm-doble-2'], video: 'm-doble' },
      { id: 'doble-familiar', nombre: 'Doble Familiar', precio: 180, cama: 'Dos camas de 2 plazas', capacidad: null, descripcion: 'Dos camas de 2 plazas para familias o grupos pequeños.', fotos: ['tarjeta-doble', 'habitacion-dos-camas'] },
    ],
  },
  {
    id: 'libertad',
    nombre: 'Calle Libertad 676',
    corto: 'Calle Libertad',
    marca: 'Hotel Gran Sagitario',
    calle: 'Calle Libertad 676',
    referencia: 'Con cochera y ascensor',
    descripcion: 'Edificio moderno de fachada de vidrio, con ascensor y vista a los cerros de Moquegua desde los pisos altos.',
    rasgos: ['Cochera en el mismo edificio', 'Ascensor', 'Vista a los cerros desde los pisos altos'],
    fachada: 'l-fachada',
    galeria: [],
    videos: ['l-recorrido', 'l-matrimonial-2'],
    notas: [adelantado],
    habitaciones: [
      { id: 'simple', nombre: 'Simple', precio: 70, cama: null, capacidad: '1 persona', descripcion: 'Cama con cabecera negra, escritorio de madera, frigobar y ropero amplio.', fotos: ['l-simple'], video: 'l-simple' },
      { id: 'matrimonial', nombre: 'Matrimonial', precio: 100, cama: null, capacidad: '2 personas', descripcion: 'Cama amplia con cabecera de madera, luces de lectura y cuadro de la ciudad.', fotos: ['l-matrimonial', 'l-matrimonial-2'], video: 'l-matrimonial' },
      { id: 'doble', nombre: 'Doble', precio: 120, cama: 'Dos camas de plaza y media', capacidad: null, descripcion: null, fotos: [] },
      { id: 'queen', nombre: 'Queen', precio: 130, cama: 'Cama Queen', capacidad: '2 personas', descripcion: 'Cama Queen con cabecera negra, luces doradas de lectura y escritorio.', fotos: [], video: 'l-queen' },
      { id: 'king', nombre: 'King', precio: 130, cama: 'Cama King', capacidad: '2 personas', descripcion: null, fotos: [] },
      { id: 'doble-familiar', nombre: 'Doble Familiar', precio: 150, cama: 'Dos camas de 2 plazas', capacidad: null, descripcion: null, fotos: [] },
    ],
  },
  {
    id: 'urquieta',
    nombre: 'Calle Mariano Lino Urquieta 336',
    corto: 'Calle Mariano Lino Urquieta',
    marca: 'Hostal Sagitario II',
    calle: 'Calle Mariano Lino Urquieta 336',
    referencia: 'Atención las 24 horas',
    descripcion: 'Habitaciones sencillas y bien cuidadas, con las tarifas más económicas de nuestras sedes y atención las 24 horas.',
    rasgos: ['Atención las 24 horas', 'Nuestras tarifas más económicas'],
    fachada: 'u-fachada',
    galeria: [],
    videos: [],
    notas: [adelantado],
    habitaciones: [
      { id: 'simple', nombre: 'Simple', precio: 60, cama: null, capacidad: '1 persona', descripcion: 'Cama con cabecera tapizada, escritorio y ropero, para quien viaja solo.', fotos: ['u-simple'], video: 'u-simple' },
      { id: 'matrimonial', nombre: 'Matrimonial', precio: 80, cama: null, capacidad: '2 personas', descripcion: 'Cama amplia con cabecera tapizada, televisor, escritorio y ventana con cortinas.', fotos: ['u-matrimonial', 'u-matrimonial-2'], video: 'u-matrimonial' },
      { id: 'doble', nombre: 'Doble', precio: 100, cama: 'Dos camas', capacidad: null, descripcion: 'Dos camas con su velador en medio, para viajar acompañado.', fotos: ['u-doble', 'u-doble-2'] },
      { id: 'doble-familiar', nombre: 'Doble Familiar', precio: 120, cama: 'Dos camas', capacidad: null, descripcion: 'Dos camas, una de ellas amplia, para familias o grupos pequeños.', fotos: ['u-familiar', 'u-familiar-2', 'u-familiar-3'], video: 'u-familiar' },
    ],
  },
];
export const soles = (n) => `S/ ${n}`;
export const desde = (s) => Math.min(...s.habitaciones.map((h) => h.precio));
const lugarDe = (calle) => encodeURIComponent(`${calle}, Moquegua, Perú`);
export const mapaSede = (s) => ({ incrustado: `https://www.google.com/maps?q=${lugarDe(s.calle)}&z=17&hl=es&output=embed`, ruta: `https://www.google.com/maps/dir/?api=1&destination=${lugarDe(s.calle)}` });
// Lista plana para el formulario: valor «sede|habitación»
export const habitaciones = sedes.flatMap((s) => s.habitaciones.map((h) => ({ ...h, sede: s.id, valor: `${s.id}|${h.id}`, texto: `${h.nombre}`, nombreCompleto: `Habitación ${h.nombre} (${s.nombre})` })));
export const promociones = 'Por estadías largas tenemos promociones y ofertas: pregúntanos al cotizar.';

/* ── COCHERA (sede principal) ───────────────────────────────────────── */
export const cochera = { nombre: 'Cochera exterior', lugar: 'Jr. Moquegua, a media cuadra del hotel', foto: 'cochera' };

/* ── SERVICIOS ADICIONALES ─────────────────────────────────────────────
   Tomados del afiche del hotel ("Incluye: ascensor, desayuno, cochera,
   TV, wifi, frigobar"). Borra la línea del que ya no ofrezcas.          */
export const incluidos = ['Desayuno', 'Wifi', 'Cochera exterior', 'Ascensor', 'TV', 'Frigobar'];

/* ── FOTOGRAFÍAS ───────────────────────────────────────────────────────
   Los archivos están en src/assets/fotos. Para cambiar una foto,
   reemplaza el archivo conservando su nombre.                           */
export const textoFotos = {
  'habitacion-cama-grande': 'Habitación con cama grande, ropero de madera y frigobar',
  'habitacion-una-cama': 'Habitación con una cama, mesa y silla de madera',
  'habitacion-una-cama-vertical': 'Cama con cabecera de madera junto a la ventana',
  'habitacion-dos-camas': 'Habitación con dos camas, escritorio y cortinas',
  'habitacion-dos-camas-cuadros': 'Dos camas con cubrecamas a cuadros y cuadro de paisaje',
  'habitacion-ventana-escritorio': 'Habitación con ventanas amplias y escritorio',
  'detalle-cama-toallas': 'Cama preparada con toallas dobladas en forma de corazón',
  'detalle-cuadro': 'Cama tendida, lámpara encendida y cuadro en la pared',
  'detalle-dos-camas': 'Dos camas tendidas con cabeceras de madera',
  'detalle-cama': 'Cama grande con almohadas y lámpara de lectura',
  'detalle-ropero': 'Ropero de madera con espejo y cajones',
  'tarjeta-king': 'Habitación King con cama de 3 plazas y cabecera tapizada',
  'tarjeta-matrimonial': 'Habitación Matrimonial con cama de 2 plazas y luces de lectura',
  'tarjeta-doble': 'Habitación Doble Familiar con dos camas de 2 plazas',
  cochera: 'Portón de la cochera exterior en Jr. Moquegua, de noche',
  'm-fachada': 'Fachada de la sede de Calle Moquegua 369 con el letrero de Sagitario Hotels',
  'm-fachada-alta': 'Balcones de madera de la sede de Calle Moquegua 369',
  'm-individual': 'Habitación Individual de la sede Calle Moquegua',
  'm-individual-2': 'Cama de la habitación Individual con toallas bordadas',
  'm-doble': 'Habitación Doble con dos camas en la sede Calle Moquegua',
  'm-doble-2': 'Dos camas con toallas bordadas de Hoteles Sagitario',
  'm-king': 'Habitación King con cama amplia en la sede Calle Moquegua',
  'm-king-2': 'Sillón y escritorio de la habitación King',
  'm-king-3': 'Habitación King amplia con ventanales',
  'm-patchwork': 'Habitación con cubrecama de retazos en la sede Calle Moquegua',
  'm-azul': 'Habitación con cubrecama azul y frigobar',
  'm-sofa': 'Habitación con sillón y televisor',
  'm-roja': 'Habitación con dos camas y balcón',
  'm-beige': 'Habitación con cama de 2 plazas y velador de madera',
  'm-balcon': 'Vista desde el balcón de la sede Calle Moquegua',
  'm-toalla': 'Toalla bordada de Suite Sagitario',
  'm-flores': 'Arreglo de plantas en la sede Calle Moquegua',
  'l-fachada': 'Fachada de vidrio de la sede Calle Libertad 676 con su cochera',
  'l-simple': 'Habitación Simple de la sede Calle Libertad',
  'l-matrimonial': 'Habitación Matrimonial de la sede Calle Libertad',
  'l-matrimonial-2': 'Cama matrimonial con toallas en la sede Calle Libertad',
  'u-fachada': 'Fachada del Hostal Sagitario II, atención las 24 horas',
  'u-simple': 'Habitación Simple del Hostal Sagitario II',
  'u-matrimonial': 'Habitación Matrimonial del Hostal Sagitario II',
  'u-matrimonial-2': 'Cama matrimonial con toallas bordadas',
  'u-doble': 'Habitación Doble con dos camas del Hostal Sagitario II',
  'u-doble-2': 'Dos camas con toallas bordadas',
  'u-familiar': 'Habitación Doble Familiar del Hostal Sagitario II',
  'u-familiar-2': 'Dos camas de la habitación Doble Familiar',
  'u-familiar-3': 'Cama con toallas en la habitación Doble Familiar',
  letrero: 'Letrero de Sagitario Hotels en la entrada',
  fachada: 'Fachada de Hoteles Sagitario con balcones de madera',
};

// Galería por filas: [foto, proporción ancho/alto]. Cada fila se ajusta sola a todo el ancho.
export const galeria = [
  [['tarjeta-king', 1.34], ['fachada', 0.82], ['tarjeta-matrimonial', 1.34]],
  [['letrero', 1.35], ['habitacion-una-cama-vertical', 0.74], ['habitacion-dos-camas', 1.3]],
  [['detalle-ropero', 0.75], ['tarjeta-doble', 1.34], ['habitacion-cama-grande', 1.85]],
  [['habitacion-una-cama', 1.3], ['detalle-cama', 1.3]],
  [['detalle-cama-toallas', 1.3], ['habitacion-dos-camas-cuadros', 0.74], ['detalle-cuadro', 1.14], ['detalle-dos-camas', 1.3]],
];

/* ── PREGUNTAS FRECUENTES ───────────────────────────────────────────── */
// [pregunta, respuesta, perfil]: perfil 'personal' o 'empresa'; sin perfil aparece en ambos.
export const preguntas = [
  ['¿Mi reserva queda confirmada al enviar el formulario?', 'Todavía no. El formulario prepara tu solicitud y la envía por WhatsApp. El hotel revisa la disponibilidad y te envía la cotización a tu correo.'],
  ['¿Puedo ir con mi familia o en pareja?', 'Por supuesto. Recibimos a familias, parejas y viajeros. Cuéntanos cuántos son y te indicamos la habitación que mejor les acomoda.', 'personal'],
    ['¿Cuánto cuesta la noche?', 'Depende de la sede y la habitación: en Calle Mariano Lino Urquieta desde S/ 60, en Calle Libertad desde S/ 70 y en la sede principal de Calle Moquegua desde S/ 100 por noche. Los precios de cada habitación están en la sección de sedes y en el tarifario en PDF.'],
  ['¿La estadía se paga por adelantado?', 'Sí, en las tres sedes la estadía se paga por adelantado.'],
  ['¿Pueden alojar a un grupo de trabajadores?', 'Sí, atendemos solicitudes de empresas y contratistas. Indícanos cuántas personas son y las fechas, y preparamos una propuesta según la disponibilidad.', 'empresa'],
    ['¿Tienen descuentos por estadías largas?', 'Sí. Por estadías largas tenemos promociones y ofertas. Escríbenos tus fechas y te enviamos la cotización a tu correo.'],
  ['¿De qué depende la tarifa corporativa?', 'Del número de personas, las fechas y la duración de la estadía. Con esos datos el hotel prepara la propuesta.', 'empresa'],
    ['¿Tienen cochera?', 'Sí. La sede principal tiene cochera exterior en Jr. Moquegua, a media cuadra del hotel, y la sede de Calle Libertad tiene cochera en el mismo edificio. Avísanos al reservar si vienes en vehículo.'],
  ['¿Cuántas sedes tienen?', 'Tres, todas en Moquegua: la principal en Calle Moquegua 369, a una cuadra de la Plaza de Armas; Calle Libertad 676; y Calle Mariano Lino Urquieta 336.'],
  ['¿Tienen servicio de alimentación?', 'Sí. Marca la opción en el formulario y te informaremos sobre horarios y modalidades para tu estadía.'],
  ['¿Puedo lavar mi ropa?', 'Contamos con servicio de lavandería. Cuéntanos qué necesitas lavar y con qué frecuencia para coordinarlo.'],
];

/* ── TESTIMONIOS ───────────────────────────────────────────────────────
   Solo reales y con permiso. La sección aparece al agregar el primero:
   { texto: '…', nombre: '…', detalle: 'Supervisor, estadía de 3 semanas' } */
export const testimonios = [];

/* ── Utilidades ─────────────────────────────────────────────────────── */
export const wa = (mensaje) => `https://wa.me/${hotel.whatsapp}?text=${encodeURIComponent(mensaje)}`;
export const direccionCompleta = `${hotel.direccion.calle}, ${hotel.direccion.ciudad}, ${hotel.direccion.pais}, ${hotel.direccion.codigoPostal}`;
const lugar = encodeURIComponent(hotel.coordenadas ? `${hotel.coordenadas.lat},${hotel.coordenadas.lng}` : direccionCompleta);
export const mapa = {
  incrustado: `https://www.google.com/maps?q=${lugar}&z=17&hl=es&output=embed`,
  ver: `https://www.google.com/maps/search/?api=1&query=${lugar}`,
  ruta: `https://www.google.com/maps/dir/?api=1&destination=${lugar}`,
};
export const mensajes = {
  general: 'Hola, Hoteles Sagitario. Quisiera consultar disponibilidad para una estadía en Moquegua.',
  empresa: 'Hola, Hoteles Sagitario. Escribo de parte de una empresa y quisiera una propuesta corporativa de alojamiento en Moquegua.\n\nEmpresa: \nNúmero de trabajadores: \nFecha de ingreso: \nFecha de salida: \n¿Requieren alimentación?: ',
};
