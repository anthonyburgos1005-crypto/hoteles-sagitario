import { hotel } from '../config/hotel.js';
// Se completa solo cuando "dominio" está definido en src/config/hotel.js
export const GET = () => {
  const url = hotel.dominio ? `<url><loc>${hotel.dominio.replace(/\/$/, '')}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>` : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${url}</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
