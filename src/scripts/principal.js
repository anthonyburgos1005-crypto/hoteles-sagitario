import { iniciarAnimaciones } from './animaciones.js';
import { iniciarMotivos } from './motivos.js';
import { iniciarNavegacion } from './navegacion.js';
import { iniciarEntrada } from './entrada.js';
import { perfil, ponerPerfil } from './perfil.js';
import { iniciarVisor } from './visor.js';
import { iniciarFormularios } from './formularios.js';
import { iniciarEstadias } from './estadias.js';
import { iniciarMedicion } from './medicion.js';

// Lo esencial primero: si una animación fallara, la web sigue funcionando.
for (const iniciar of [iniciarMedicion, iniciarFormularios, iniciarEstadias, iniciarVisor, iniciarNavegacion, iniciarMotivos, () => perfil() && ponerPerfil(perfil()), iniciarAnimaciones, iniciarEntrada]) {
  try { iniciar(); } catch (e) { console.error(e); }
}
window.webLista = true;
