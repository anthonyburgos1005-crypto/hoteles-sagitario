import { hotel } from '../config/hotel.js';
export const GET = () => new Response(`User-agent: *\nAllow: /\n${hotel.dominio ? `\nSitemap: ${hotel.dominio.replace(/\/$/, '')}/sitemap.xml\n` : ''}`);
