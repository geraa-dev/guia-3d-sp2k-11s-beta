/*
  La demostración: un recorrido que corre solo y enseña lo más vistoso de la guía.

  Usa las mismas funciones que los botones. Cada paso espera a que termine el anterior,
  por eso está escrita con async/await.
*/

import { esCelular, porId } from '../utiles/pantalla.js';
import { moduloDe } from '../datos/piezas/index.js';
import { vector } from '../modelo/medidas.js';
import { rayoLuz } from '../modelo/rayo-luz.js';
import { app, vista } from '../motor/estado.js';
import { piezasFuera } from '../motor/reglas.js';
import { aplicarAspecto } from '../motor/aspecto.js';
import { enfocarPieza, vistaGeneral } from './camara.js';
import { volverALista } from './ficha-pieza.js';
import { cerrarGuia, empezarGuia, salirDeGuia } from './guia.js';
import { actualizarHerramientas, rearmarTodo, separarTodo } from './herramientas.js';
import { ajustarPanel } from './panel-celular.js';

/** La pieza que se desarma en la demostración. */
const PIEZA_DEMO = 'ldmCover';

/** true mientras corre. Al ponerla en false, el recorrido se detiene en la siguiente espera. */
let corriendo = false;

/** Se lanza para salir del recorrido desde cualquier paso. */
class Cancelada extends Error {}

/** Espera unos segundos, o hasta que se cumpla algo. */
async function esperar(condicion, maximo = 60) {
  const inicio = performance.now();
  const listo = () => {
    const segundos = (performance.now() - inicio) / 1000;
    return typeof condicion === 'number' ? segundos >= condicion : condicion() || segundos > maximo;
  };
  while (!listo()) {
    await new Promise(seguir => setTimeout(seguir, 80));
    if (!corriendo) {
      throw new Cancelada();
    }
  }
}

/** ¿Ya no hay nada en movimiento? */
const estaQuieto = () => !app.movimiento && !app.cola.length && !app.rearmando;

/** Cambia el texto de la barra. Sin texto, la esconde. */
function decir(texto) {
  porId('demo').hidden = !texto;
  porId('demoT').textContent = texto;
}

/** Prende y apaga "Ver por dentro" y "Camino de luz". */
function ver({ porDentro = false, luz = false }) {
  vista.xray = porDentro;
  vista.beam = luz;
  rayoLuz.visible = luz;
  aplicarAspecto();
  actualizarHerramientas();
}

/** Los pasos de la demostración. */
async function recorrido() {
  if (piezasFuera().length) {
    rearmarTodo();
    await esperar(estaQuieto);
  }

  decir('El SP2K-11S en 3D. Se puede girar, acercar y tocar.');
  vistaGeneral(vector(9, 4.6, 13));
  await esperar(2.8);
  vistaGeneral(vector(13, 5, -7));
  await esperar(2.6);

  decir('Por dentro. Lo del contorno naranja llega en las próximas versiones.');
  ver({ porDentro: true });
  vistaGeneral(vector(-6, 5.5, -13));
  await esperar(3.4);
  vistaGeneral(vector(-13, 6, 6));
  await esperar(3.2);

  decir('El camino de la luz: del láser a la pantalla.');
  ver({ porDentro: true, luz: true });
  vistaGeneral(vector(11, 7, 9));
  await esperar(4.6);

  // El desarme guiado tiene su propia barra, así que esta se esconde.
  ver({});
  decir('');
  app.velocidad = 1;
  empezarGuia(PIEZA_DEMO, false);
  await esperar(() => !app.guia || app.guia.terminada);
  if (!app.guia) {
    throw new Cancelada(); // Tocaron "Salir" en la barra del desarme.
  }
  await esperar(1);
  enfocarPieza(moduloDe[PIEZA_DEMO]); // El LDM ya abierto, con sus tarjetas a la vista.
  await esperar(3);
  cerrarGuia();

  separarTodo();
  decir('Todo lo que ya se puede desarmar en esta beta.');
  await esperar(estaQuieto);
  await esperar(3.6);

  decir('Y todo regresa a su lugar.');
  rearmarTodo();
  await esperar(estaQuieto);
  await esperar(1.6);
}

/** Empieza la demostración. */
export async function empezarDemostracion() {
  if (corriendo || app.guia || !estaQuieto()) {
    return;
  }
  corriendo = true;
  const antes = { ...vista, velocidad: app.velocidad };
  document.body.classList.add('en-demo');
  volverALista();
  if (esCelular()) {
    ajustarPanel(0);
  }

  try {
    await recorrido();
  } catch (error) {
    if (!(error instanceof Cancelada)) {
      throw error;
    }
  } finally {
    // Pase lo que pase, deja todo como estaba.
    corriendo = false;
    decir('');
    document.body.classList.remove('en-demo');
    app.velocidad = antes.velocidad;
    if (app.guia) {
      salirDeGuia();
    }
    ver({ porDentro: antes.xray, luz: antes.beam });
    volverALista();
    if (piezasFuera().length) {
      rearmarTodo();
    }
    vistaGeneral();
    if (esCelular()) {
      ajustarPanel(1);
    }
  }
}

/** La detiene. */
export const detenerDemostracion = () => {
  corriendo = false;
};

porId('demoX').onclick = detenerDemostracion;

// Escape también la detiene. Va antes que los demás atajos del teclado.
addEventListener(
  'keydown',
  evento => {
    if (corriendo && !app.guia) {
      evento.stopImmediatePropagation();
      if (evento.key === 'Escape') {
        detenerDemostracion();
      }
    }
  },
  true
);
