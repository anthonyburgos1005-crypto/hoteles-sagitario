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
  dominio: 'https://hotelessagitario.com', // dominio propio (comprado en Porkbun, conectado a GitHub Pages)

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
   fotos: la primera es la principal · videos: recorridos cortos (src/assets/videos) */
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
    galeria: ['m-balcon-vista', 'm-roja-balcon', 'm-pasillo', 'm-fachada-alta', 'm-roja', 'm-balcon-toalla', 'm-roja-toalla', 'm-cuadro-rio', 'm-cuadro-cascada', 'm-pina'],
    videos: [],
    cochera: { lugar: 'Jr. Moquegua, a media cuadra del hotel' },
    notas: [adelantado],
    habitaciones: [
      { id: 'individual', nombre: 'Individual', precio: 100, cama: 'Una cama', capacidad: '1 persona', descripcion: 'Para quien viaja solo: cama con cabecera de madera, cortinas amplias y baño propio.', fotos: ['m-individual', 'm-individual-toalla', 'm-individual-bordado'], videos: ['m-individual'] },
      { id: 'matrimonial', nombre: 'Matrimonial', precio: 120, cama: 'Una cama de 2 plazas', capacidad: '2 personas', descripcion: 'Cama de 2 plazas con cabecera de madera, luces de lectura y velador. Tranquila para una pareja.', fotos: ['m-matrimonial', 'm-matrimonial-flores', 'm-matrimonial-toalla'], videos: ['m-matrimonial'] },
      { id: 'king', nombre: 'King', precio: 150, cama: 'Una cama de 3 plazas', capacidad: '2 personas', descripcion: 'La más amplia: cama King, sillón, escritorio, frigobar y ventanales con balcón.', fotos: ['m-king', 'm-king-cisnes', 'm-king-corazon', 'm-king-suite', 'm-king-amplia', 'm-king-sillon', 'm-king-espejo', 'm-king-azul', 'm-king-florero'] },
      { id: 'doble', nombre: 'Doble', precio: 180, cama: 'Dos camas', capacidad: null, descripcion: 'Dos camas con su velador, para viajar con un amigo, un familiar o un compañero de trabajo.', fotos: ['m-doble'], videos: ['m-doble'] },
      { id: 'doble-familiar', nombre: 'Doble Familiar', precio: 180, cama: 'Dos camas de 2 plazas', capacidad: null, descripcion: 'Dos camas de 2 plazas para familias o grupos pequeños.', fotos: ['m-familiar-camas', 'm-familiar', 'm-familiar-marfil', 'm-familiar-2', 'm-familiar-sillon', 'm-familiar-velador'] },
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
    galeria: ['l-florero', 'l-pasillo'],
    videos: ['l-recorrido', 'l-ascensor', 'l-pasillo', 'l-comun'],
    notas: [adelantado],
    habitaciones: [
      { id: 'simple', nombre: 'Simple', precio: 70, cama: null, capacidad: '1 persona', descripcion: 'Cama con cabecera negra, luces de lectura y una mesa para trabajar.', fotos: ['l-simple'] },
      { id: 'matrimonial', nombre: 'Matrimonial', precio: 100, cama: null, capacidad: '2 personas', descripcion: 'Cama amplia con cabecera de madera, luces de lectura, escritorio, frigobar y ropero.', fotos: ['l-matrimonial-2', 'l-matrimonial', 'l-matrimonial-bordado'], videos: ['l-matrimonial-3', 'l-matrimonial-2'] },
      { id: 'doble', nombre: 'Doble', precio: 120, cama: 'Dos camas de plaza y media', capacidad: null, descripcion: 'Dos camas con cabecera negra y luz de lectura cada una, ropero y mesa.', fotos: ['l-doble'] },
      { id: 'queen', nombre: 'Queen', precio: 130, cama: 'Cama Queen', capacidad: '2 personas', descripcion: 'Cama Queen con cabecera negra, luces doradas de lectura, sillón y escritorio junto a la ventana.', fotos: ['l-queen', 'l-queen-sillon', 'l-queen-flores'] },
      { id: 'king', nombre: 'King', precio: 130, cama: 'Cama King', capacidad: '2 personas', descripcion: 'Cama King con cabecera de madera de pared a pared, luces doradas, ropero amplio, escritorio y frigobar.', fotos: ['l-king', 'l-king-vista', 'l-king-corazon'], videos: ['l-king', 'l-king-cisnes'] },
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
      { id: 'simple', nombre: 'Simple', precio: 60, cama: null, capacidad: '1 persona', descripcion: 'Cama con cabecera tapizada, escritorio y ropero, para quien viaja solo.', fotos: ['u-simple'] },
      { id: 'matrimonial', nombre: 'Matrimonial', precio: 80, cama: null, capacidad: '2 personas', descripcion: 'Cama amplia con cabecera tapizada, televisor, escritorio y ventana con cortinas.', fotos: ['u-matrimonial'], videos: ['u-matrimonial'] },
      { id: 'doble', nombre: 'Doble', precio: 100, cama: 'Dos camas', capacidad: null, descripcion: 'Dos camas con su velador en medio, para viajar acompañado.', fotos: ['u-doble', 'u-doble-2'] },
      { id: 'doble-familiar', nombre: 'Doble Familiar', precio: 120, cama: 'Dos camas', capacidad: null, descripcion: 'Dos camas, una de ellas amplia, para familias o grupos pequeños.', fotos: ['u-familiar', 'u-familiar-2', 'u-familiar-toalla'] },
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
export const cochera = { nombre: 'Cochera exterior', lugar: 'Jr. Moquegua, a media cuadra del hotel' };

/* ── SERVICIOS ADICIONALES ─────────────────────────────────────────────
   Tomados del afiche del hotel ("Incluye: ascensor, desayuno, cochera,
   TV, wifi, frigobar"). Borra la línea del que ya no ofrezcas.          */
export const incluidos = ['Desayuno', 'Wifi', 'Cochera exterior', 'Ascensor', 'TV', 'Frigobar'];

/* ── FOTOGRAFÍAS ───────────────────────────────────────────────────────
   Los archivos están en src/assets/fotos. Para cambiar una foto,
   reemplaza el archivo conservando su nombre.                           */
export const textoFotos = {
  'm-fachada': 'Fachada de la sede de Calle Moquegua 369 con el letrero de Sagitario Hotels',
  'm-fachada-alta': 'Balcones de madera de la sede de Calle Moquegua 369',
  'm-doble': 'Habitación Doble con dos camas en la sede Calle Moquegua',
  'm-king': 'Habitación King con cama amplia en la sede Calle Moquegua',
  'm-king-suite': 'Habitación King con escritorio y toalla bordada de Suite Sagitario',
  'm-king-florero': 'Cama King con florero junto al velador',
  'm-individual': 'Habitación Individual con cortinas y luz de lectura, sede Calle Moquegua',
  'm-matrimonial': 'Habitación Matrimonial con cabecera de madera y luces de lectura, sede Calle Moquegua',
  'm-matrimonial-toalla': 'Cama de 2 plazas de la habitación Matrimonial, sede Calle Moquegua',
  'm-familiar': 'Habitación Doble Familiar con dos camas, sede Calle Moquegua',
  'm-familiar-2': 'Habitación Doble Familiar con escritorio y ventanales, sede Calle Moquegua',
  'm-roja': 'Habitación con dos camas de colcha roja, sede Calle Moquegua',
  'm-roja-toalla': 'Toalla bordada de Hoteles Sagitario sobre la cama',
  'm-balcon-toalla': 'Toalla de Suite Sagitario frente al balcón de la sede Calle Moquegua',
  'm-king-cisnes': 'Habitación King con dos cisnes de toalla sobre la cama, sede Calle Moquegua',
  'm-king-corazon': 'Cisnes de toalla que forman un corazón, habitación King de Calle Moquegua',
  'm-king-amplia': 'Habitación King amplia con escritorio y sillón al fondo, sede Calle Moquegua',
  'm-king-sillon': 'Sillón y escritorio de la habitación King, sede Calle Moquegua',
  'm-king-espejo': 'Ropero y espejo de la habitación King, sede Calle Moquegua',
  'm-king-azul': 'Habitación con cama amplia, colcha azul y velador de madera, sede Calle Moquegua',
  'm-individual-toalla': 'Figura de toalla sobre la cama de la habitación Individual, sede Calle Moquegua',
  'm-individual-bordado': 'Sábana bordada de Hoteles Sagitario, habitación Individual',
  'm-matrimonial-flores': 'Velador con florero junto a la cama de la habitación Matrimonial, sede Calle Moquegua',
  'm-familiar-camas': 'Habitación Doble Familiar con dos camas de 2 plazas, sede Calle Moquegua',
  'm-familiar-marfil': 'Habitación Doble Familiar con colchas marfil y toalla bordada, sede Calle Moquegua',
  'm-familiar-velador': 'Velador con florero entre las dos camas de la Doble Familiar, sede Calle Moquegua',
  'm-familiar-sillon': 'Habitación con dos camas amplias y sillón, sede Calle Moquegua',
  'm-pasillo': 'Pasillo de la sede Calle Moquegua 369',
  'm-balcon-vista': 'Vista a los cerros de Moquegua desde un balcón de Calle Moquegua 369',
  'm-roja-balcon': 'Habitación con salida al balcón y vista a la ciudad, sede Calle Moquegua',
  'm-cuadro-rio': 'Cuadro de un río entre montañas en la sede Calle Moquegua',
  'm-cuadro-cascada': 'Cuadro de una cascada en la sede Calle Moquegua',
  'm-pina': 'Adorno de Navidad en la escalera de la sede Calle Moquegua',
  'l-king': 'Habitación King con cisnes de toalla, sede Calle Libertad',
  'l-king-vista': 'Habitación King completa, con ventana y piso de madera, sede Calle Libertad',
  'l-king-corazon': 'Cisnes de toalla que forman un corazón, habitación King de Calle Libertad',
  'l-queen': 'Habitación Queen con sillón y escritorio, sede Calle Libertad',
  'l-queen-sillon': 'Sillón junto a la cama de la habitación Queen, sede Calle Libertad',
  'l-queen-flores': 'Flores amarillas en el velador de la habitación Queen, sede Calle Libertad',
  'l-doble': 'Habitación Doble con dos camas y colchas a cuadros, sede Calle Libertad',
  'l-simple': 'Habitación Simple con luces de lectura, sede Calle Libertad',
  'l-matrimonial-2': 'Habitación Matrimonial con flor de toallas sobre la cama, sede Calle Libertad',
  'l-matrimonial-bordado': 'Sábana bordada de Hoteles Sagitario en la sede Calle Libertad',
  'l-florero': 'Florero con plumas de pavo real junto al ascensor, sede Calle Libertad',
  'l-pasillo': 'Pasillo luminoso de la sede Calle Libertad',
  'u-simple': 'Habitación Simple con cabecera tapizada y colcha plateada, Hostal Sagitario II',
  'u-doble-2': 'Habitación Doble con colchas plateadas, Hostal Sagitario II',
  'u-matrimonial': 'Habitación Matrimonial con colcha dorada, Hostal Sagitario II',
  'l-fachada': 'Fachada de vidrio de la sede Calle Libertad 676 con su cochera',
  'l-matrimonial': 'Habitación Matrimonial de la sede Calle Libertad',
  'u-fachada': 'Fachada del Hostal Sagitario II, atención las 24 horas',
  'u-doble': 'Habitación Doble con dos camas del Hostal Sagitario II',
  'u-familiar': 'Habitación Doble Familiar con dos camas del Hostal Sagitario II',
  'u-familiar-2': 'Cama con cabecera tapizada de la habitación Doble Familiar, Hostal Sagitario II',
  'u-familiar-toalla': 'Toalla bordada de Hoteles Sagitario en el Hostal Sagitario II',
};

/* ── GALERÍA ───────────────────────────────────────────────────────────
   Las fotos más bonitas de las tres sedes: [foto, sede, nombre corto].
   Se acomodan solas en filas completas, sin recortar ninguna.            */
export const galeria = [
  ['l-king', 'libertad', 'King'],
  ['m-king', 'moquegua', 'King'],
  ['m-balcon-vista', 'moquegua', 'Vista desde el balcón'],
  ['l-queen', 'libertad', 'Queen'],
  ['m-king-cisnes', 'moquegua', 'King'],
  ['u-familiar', 'urquieta', 'Doble Familiar'],
  ['l-doble', 'libertad', 'Doble'],
  ['m-matrimonial-flores', 'moquegua', 'Matrimonial'],
  ['l-king-corazon', 'libertad', 'King'],
  ['m-familiar-camas', 'moquegua', 'Doble Familiar'],
  ['u-simple', 'urquieta', 'Simple'],
  ['l-queen-flores', 'libertad', 'Queen'],
  ['u-doble', 'urquieta', 'Doble'],
  ['m-king-amplia', 'moquegua', 'King'],
  ['l-simple', 'libertad', 'Simple'],
  ['l-matrimonial-2', 'libertad', 'Matrimonial'],
  ['m-roja-balcon', 'moquegua', 'Habitación con balcón'],
  ['u-familiar-2', 'urquieta', 'Doble Familiar'],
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
