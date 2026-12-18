# Hoteles Sagitario: sitio web

Sitio estático hecho con Astro. Se publica subiendo la carpeta `dist` a cualquier hosting.

## Ver la web
Abre `dist/index.html` con doble clic. No necesita servidor.

## Cambiar datos
Todo lo editable está en `src/config/hotel.js`: teléfono, WhatsApp, correo, dirección, dominio, redes, horarios, habitaciones, precios, preguntas y testimonios.
Donde dice `null // ← COMPLETAR` falta un dato real. Mientras siga así, la web lo oculta o muestra "a consultar".

Después de editar:

    npm install      (solo la primera vez)
    npm run build    (genera de nuevo la carpeta dist)

## Entrada y perfiles
Al abrir la web se presenta el logotipo y se pregunta "¿Cómo nos visitas?". Cada respuesta muestra un recorrido distinto, y se puede cambiar desde el menú o el pie de página.

- Enlace directo para empresas: `?para=empresas` al final de la dirección. Para huéspedes: `?para=huespedes`.
- La pregunta se hace una vez por visita; al recargar solo se ve una presentación corta.
- En el código, `data-para="personal"` o `data-para="empresa"` marca lo que ve cada público. Los textos de la entrada están en `src/components/Entrada.astro` y los de las portadas en `src/components/Portada.astro`.

## Cambiar fotos
Reemplaza el archivo en `src/assets/fotos` conservando el nombre. Para 4K real, usa la foto original de la cámara o del celular (3840 px de ancho).
La portada usa dos encuadres propios en `src/assets/portada`: `ancha.jpg` (computadora) y `alta.jpg` (celular).
No ejecutes `npm run fotos` después: volvería a crear las fotos a partir de los archivos originales de `fuentes`.

## Publicar
La web está en https://hotelessagitario.com y se actualiza sola en un par de minutos cada vez que se sube un cambio a GitHub. La dirección anterior (anthonyburgos1005-crypto.github.io/hoteles-sagitario) lleva al dominio.

### Dominio
- hotelessagitario.com está registrado en Porkbun (vence el 18 de diciembre de 2027, con renovación automática).
- DNS en Porkbun: cuatro registros A del dominio a 185.199.108.153, 185.199.109.153, 185.199.110.153 y 185.199.111.153, y un CNAME de `www` a `anthonyburgos1005-crypto.github.io`.
- En GitHub: Settings → Pages → Custom domain = hotelessagitario.com, con "Enforce HTTPS".
- `dominio` en `src/config/hotel.js` debe coincidir con el dominio.

## Conectar un sistema de reservas
En `hotel.js`, `integraciones.reservasEndpoint` acepta la dirección https que recibirá cada solicitud en JSON. Con `null`, las solicitudes salen por WhatsApp.

## Imágenes referenciales
La taza de café y las toallas son imágenes digitales, no fotografías del hotel; el pie de página lo indica. Se cambian reemplazando `mesa.jpg` y `ropa.jpg` en `src/assets/fondos`. Las paredes y la madera de fondo también son digitales y se generan con `npm run bodegones`.

    npm run bodegones   vuelve a generarlas en 4K (necesita Google Chrome y tarjeta gráfica)
    npm run compartir   imagen que se ve al compartir el enlace

## Sedes, tarifas, fotos y videos

- Las tres sedes, sus habitaciones y precios están en `src/config/hotel.js`, en `sedes`. Cada sede tiene sus propias fotos y videos, que nunca se mezclan con las de otra.
- `node herramientas/realzar-fotos.mjs [nombre]` retoca las fotos de las sedes (recorte, papeles borrados, luz, color, nitidez) desde `/fuentes`.
- `node herramientas/editar-videos.mjs "<carpeta de videos>" [nombre]` edita los recorridos en video (tramo, luz, color, nitidez, acercamiento lento y fundidos).
- `node herramientas/tarifario-pdf.mjs` genera `public/tarifarios-hoteles-sagitario.pdf`, una página por sede, con los mismos precios de la web.
