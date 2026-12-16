import { defineConfig } from 'astro/config';
import { hotel } from './src/config/hotel.js';

export default defineConfig({
  site: hotel.dominio || undefined,
  build: { inlineStylesheets: 'always' },
  // El JavaScript va dentro del HTML: la página abre incluso con doble clic, sin servidor.
  vite: { build: { assetsInlineLimit: (archivo) => (/\.(m?js|ts)$|astro_type=script/.test(archivo) ? true : false) } },
});
