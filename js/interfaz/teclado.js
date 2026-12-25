/*
  Atajos del teclado:

    /          buscar                Escape   salir o regresar
    Enter      quitar la pieza       Z        deshacer
    ← →        paso anterior y siguiente; sin guía, gira la vista
    Espacio    siguiente paso o pausa
*/

import { vector } from '../modelo/medidas.js';
import { camara, controles } from '../modelo/escena.js';
import { soltarConector } from '../conectores/resaltado.js';
import { app, estados } from '../motor/estado.js';
import { vistaGeneral } from './camara.js';
import { buscador } from './lista.js';
import { volver, volverALista } from './ficha-pieza.js';
import { anterior, empezarGuia, mostrarReproductor, salirDeGuia, siguiente } from './guia.js';
import { deshacer } from './herramientas.js';

/** Escape: cierra lo que esté abierto, de lo último a lo primero. */
function salir() {
  if (app.guia) {
    salirDeGuia();
  } else if (app.conector) {
    soltarConector(true);
  } else if (app.pieza) {
    volver();
  } else if (app.codigo) {
    volverALista();
  }
}

/** Gira la vista hacia un lado. */
function girarVista(radianes) {
  const mirada = camara.position.clone().sub(controles.target);
  vistaGeneral(mirada.applyAxisAngle(vector(0, 1, 0), radianes));
}

/** Espacio: en paso a paso avanza; en "Ver seguido" pausa. */
function avanzarOPausar() {
  if (app.pasoAPaso) {
    siguiente();
  } else {
    app.enPausa = !app.enPausa;
    mostrarReproductor();
  }
}

addEventListener('keydown', evento => {
  const { target: donde, key: tecla } = evento;
  const escribiendo = donde.matches('input,textarea');
  const conOtraTecla = evento.ctrlKey || evento.metaKey || evento.altKey;
  if (escribiendo || conOtraTecla || document.querySelector('dialog[open]')) {
    return;
  }

  switch (tecla) {
    case '/':
      evento.preventDefault();
      if (!app.guia) {
        volverALista();
        buscador.focus();
        buscador.select();
      }
      return;
    case 'Escape':
      salir();
      return;
    case 'z':
    case 'Z':
      deshacer();
      return;
    case 'ArrowRight':
      evento.preventDefault();
      app.guia ? siguiente() : girarVista(0.5);
      return;
    case 'ArrowLeft':
      evento.preventDefault();
      app.guia ? anterior() : girarVista(-0.5);
      return;
  }

  // Con un botón seleccionado, Enter y Espacio son para ese botón.
  if (donde.matches('button,summary')) {
    return;
  }
  if (tecla === ' ' && app.guia) {
    evento.preventDefault();
    avanzarOPausar();
  } else if (tecla === 'Enter' && app.pieza && !app.guia && estados[app.pieza].donde !== 'fuera') {
    empezarGuia(app.pieza, true);
  }
});
