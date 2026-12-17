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
  direccion: { calle: 'Calle Libertad 676', referencia: 'A una cuadra de la Plaza de Armas', ciudad: 'Moquegua', region: 'Moquegua', pais: 'Perú', codigoPostal: '18001' },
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

/* ── HABITACIONES ──────────────────────────────────────────────────────
   Nombres, camas y tarifas tomados de la tarjeta digital del hotel.
   precio: soles por noche (número). Con null la web dice "Según fechas".
   capacidad: con null la web dice "Te la confirmamos al consultar".      */
export const habitaciones = [
  {
    id: 'king',
    nombre: 'Habitación King',
    descripcion: 'La más amplia para dos: cama King de 3 plazas con cabecera tapizada, luces de lectura y ropero de madera con espejo.',
    cama: 'Una cama de 3 plazas',
    capacidad: '2 personas',
    precio: 150,
    incluye: ['Televisor', 'Frigobar', 'Ropero con espejo', 'Escritorio y silla', 'Teléfono'],
    fotos: ['tarjeta-king', 'habitacion-cama-grande', 'detalle-ropero'],
  },
  {
    id: 'matrimonial',
    nombre: 'Habitación Matrimonial',
    descripcion: 'Cama de 2 plazas con cabecera de madera, luces de lectura y velador. Cómoda y tranquila para una pareja o para quien viaja solo.',
    cama: 'Una cama de 2 plazas',
    capacidad: '2 personas',
    precio: 120,
    incluye: ['Velador', 'Luces de lectura', 'Mesa y silla', 'Teléfono'],
    fotos: ['tarjeta-matrimonial', 'habitacion-una-cama', 'detalle-cama-toallas'],
  },
  {
    id: 'doble-familiar',
    nombre: 'Habitación Doble Familiar',
    descripcion: 'Dos camas de 2 plazas para familias, amigos o compañeros de trabajo: cada quien con su cama y su luz.',
    cama: 'Dos camas de 2 plazas',
    capacidad: null, // ← COMPLETAR: '4 personas'
    precio: 180,
    incluye: ['Velador', 'Luz individual', 'Teléfono'],
    fotos: ['tarjeta-doble', 'habitacion-dos-camas', 'habitacion-dos-camas-cuadros'],
  },
];
export const soles = (n) => `S/ ${n}`;

/* ── COCHERA ─────────────────────────────────────────────────────────── */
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
  ['¿Mi reserva queda confirmada al enviar el formulario?', 'Todavía no. El formulario prepara tu solicitud y la envía por WhatsApp. El hotel revisa la disponibilidad y te confirma por ese mismo medio.'],
  ['¿Puedo ir con mi familia o en pareja?', 'Por supuesto. Recibimos a familias, parejas y viajeros. Cuéntanos cuántos son y te indicamos la habitación que mejor les acomoda.', 'personal'],
  ['¿Cuánto cuesta la noche?', 'La Matrimonial está a S/ 120, la King a S/ 150 y la Doble Familiar a S/ 180 por noche. Escríbenos con tus fechas para confirmar la disponibilidad.', 'personal'],
  ['¿Pueden alojar a un grupo de trabajadores?', 'Sí, atendemos solicitudes de empresas y contratistas. Indícanos cuántas personas son y las fechas, y preparamos una propuesta según la disponibilidad.', 'empresa'],
  ['¿Puedo quedarme varias semanas?', 'Sí. Las condiciones y la tarifa dependen de la duración, por eso conviene consultarlas con tus fechas.', 'personal'],
  ['¿De qué depende la tarifa corporativa?', 'Del número de personas, las fechas y la duración de la estadía. Con esos datos el hotel prepara la propuesta.', 'empresa'],
  ['¿Tienen cochera?', 'Sí, cochera exterior en Jr. Moquegua, a media cuadra del hotel. Avísanos al reservar si vienes en vehículo.'],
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
