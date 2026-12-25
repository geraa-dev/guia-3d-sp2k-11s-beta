/*
  El desarme guiado: siguiente, anterior, pausa, velocidad y salir.
*/

import { estaAbierta } from '../datos/beta.js';
import { PASO_PREVIO } from '../datos/textos.js';
import { piezaPorId } from '../datos/piezas/index.js';
import { escaparHtml } from '../utiles/textos.js';
import { porId } from '../utiles/pantalla.js';
import { marcarConector } from '../conectores/resaltado.js';
import { app } from '../motor/estado.js';
import { ordenDeDesarme, restaurarFoto } from '../motor/reglas.js';
import { iniciarMovimiento } from '../motor/movimientos.js';
import { aplicarAspecto } from '../motor/aspecto.js';
import { ICONOS } from './iconos.js';
import { reproductor, vistaGeneral } from './camara.js';
import { abrirPieza, marcarPaso, mostrarBotones, mostrarFichaPieza, pasosDe } from './ficha-pieza.js';
import { actualizarHerramientas } from './herramientas.js';

/** Los movimientos que se ponen en la cola para una guía. */
const pedidosDeGuia = ids => ids.map(id => ({ accion: 'quitar', pieza: id, deGuia: true }));

/**
 * Empieza el desarme guiado de una pieza.
 * @param id  la pieza que se quiere sacar
 * @param porPasos  true = paso a paso, false = seguido
 * @param completo  módulo que se está desarmando por completo, si es el caso
 */
export function empezarGuia(id, porPasos, completo) {
  if (app.guia || app.movimiento || app.cola.length || !estaAbierta(id)) {
    return;
  }
  if (app.conector) {
    app.conector = null;
    marcarConector();
    aplicarAspecto();
    mostrarFichaPieza();
  }
  const ids = [...ordenDeDesarme(id), id];
  app.pasoAPaso = porPasos;
  app.enPausa = false;
  app.fotos = [];
  app.guia = {
    piezas: ids,
    indice: 0,
    meta: id,
    moduloCompleto: completo,
    esperaDesconectar: porPasos && !app.desconectado && ids.some(otra => piezaPorId[otra].pasoPrevio !== false)
  };
  app.cola = pedidosDeGuia(ids);
  document.body.classList.add('running');
  mostrarReproductor();
  if (app.guia.esperaDesconectar) {
    vistaGeneral();
  }
}

/** Número del paso que se está viendo (empieza en 0). */
export function pasoActual() {
  const mov = app.movimiento;
  if (!mov) {
    return 0;
  }
  return app.pasoAPaso ? mov.paso : Math.min(mov.pasos - 1, Math.floor(mov.avance * mov.pasos));
}

/** Salta a un paso. */
export function irAPaso(paso) {
  app.movimiento.paso = paso;
  app.movimiento.avance = paso / app.movimiento.pasos;
  app.movimiento.continuo = false;
  app.enPausa = false;
  mostrarReproductor();
}

/** Botón Siguiente. */
export function siguiente() {
  const { guia, movimiento: mov } = app;
  if (!guia) {
    return;
  }
  if (guia.esperaDesconectar) {
    guia.esperaDesconectar = false;
    app.desconectado = true;
    mostrarReproductor();
    return;
  }
  if (guia.terminada) {
    cerrarGuia();
    return;
  }
  if (!mov) {
    return;
  }

  const paso = pasoActual();
  const finDelPaso = (paso + 1) / mov.pasos;
  app.enPausa = false;
  if (paso >= mov.pasos - 1) {
    // Era el último paso: la pieza termina de salir y sigue la que va.
    mov.avance = 1;
    mov.continuo = true;
  } else {
    mov.paso = paso + 1;
    mov.avance = Math.max(mov.avance, finDelPaso);
  }
  mostrarReproductor();
}

/** Botón Anterior. */
export function anterior() {
  const { guia, movimiento } = app;
  if (!guia || guia.esperaDesconectar) {
    return;
  }
  const paso = movimiento ? pasoActual() : 0;
  if (movimiento && paso > 0) {
    irAPaso(paso - 1);
    return;
  }

  const hayPiezaAnterior = guia.indice > 0 || guia.terminada;
  if (!hayPiezaAnterior) {
    if (movimiento) {
      irAPaso(0);
    }
    return;
  }

  // Regresa a como estaba antes de la pieza anterior: una foto por la que va a medias y otra por esa.
  if (movimiento) {
    restaurarFoto(app.fotos.pop());
  }
  restaurarFoto(app.fotos.pop());
  guia.indice = guia.terminada ? guia.piezas.length - 1 : guia.indice - 1;
  guia.terminada = false;
  app.cola = pedidosDeGuia(guia.piezas.slice(guia.indice));

  // Y la vuelve a sacar hasta su último paso.
  const mov = app.cola.shift();
  iniciarMovimiento(mov);
  mov.paso = mov.pasos - 1;
  mov.avance = mov.paso / mov.pasos;
  app.movimiento = mov;
  app.enPausa = false;
  abrirPieza(mov.pieza);
  mostrarReproductor();
}

/** Sale de la guía. La pieza a medias regresa a su lugar; las que ya salieron se quedan fuera. */
export function salirDeGuia() {
  if (!app.guia) {
    return;
  }
  app.cola = [];
  if (app.movimiento && app.movimiento.deGuia) {
    app.movimiento.deRegreso = true;
    app.enPausa = false;
  } else if (!app.movimiento) {
    cerrarGuia();
  }
  if (app.guia && !app.movimiento) {
    cerrarGuia();
  }
}

/** Cierra la barra del desarme guiado. */
export function cerrarGuia() {
  const meta = app.guia && (app.guia.moduloCompleto || app.guia.meta);
  app.guia = null;
  app.fotos = [];
  app.enPausa = false;
  document.body.classList.remove('running');
  mostrarReproductor();
  if (meta) {
    abrirPieza(meta, false);
  }
  actualizarHerramientas();
}

/** Un botón de la barra. "clave" es su nombre en AL_TOCAR, más abajo. */
const boton = (clave, texto, { principal = false, etiqueta = '' } = {}) =>
  `<button type="button" class="key${principal ? ' pri' : ''}" data-p="${clave}"${etiqueta ? ` aria-label="${etiqueta}"` : ''}>${texto}</button>`;

/** Título, texto y botones de la barra, según en qué va la guía. */
function contenido() {
  const { guia, movimiento: mov } = app;

  if (guia.esperaDesconectar) {
    return {
      titulo: '<b>Antes de empezar</b>',
      texto: PASO_PREVIO,
      botones: [boton('salir', 'Cancelar'), boton('siguiente', 'Ya está desconectado', { principal: true })]
    };
  }

  const atras = boton('anterior', `${ICONOS.prev}Anterior`);
  if (guia.terminada) {
    return {
      titulo: '<b>Listo</b>',
      texto: guia.moduloCompleto
        ? piezaPorId[guia.moduloCompleto].desarmeTotal.alTerminar
        : `${piezaPorId[guia.meta].nombre}: ya está fuera.`,
      botones: [atras, boton('rearmar', 'Rearmar esto'), boton('siguiente', 'Terminar', { principal: true })]
    };
  }

  const pieza = mov && piezaPorId[mov.pieza];
  const paso = pasoActual();
  const total = guia.piezas.length;
  const esUltimo = mov && guia.indice === total - 1 && paso === mov.pasos - 1;
  const cualPieza = total > 1 ? `Pieza ${guia.indice + 1} de ${total} · ` : '';

  const botones = app.pasoAPaso
    ? [
        boton('siguiente', (esUltimo ? 'Terminar' : 'Siguiente') + ICONOS.next, { principal: true }),
        boton('modo', `${ICONOS.play}Ver seguido`)
      ]
    : [
        boton('pausa', app.enPausa ? `${ICONOS.play}Seguir` : `${ICONOS.pause}Pausa`, { principal: true }),
        boton('siguiente', ICONOS.next, { etiqueta: 'Siguiente paso' }),
        boton('velocidad', `${app.velocidad === 0.5 ? '½' : app.velocidad}×`, { etiqueta: 'Velocidad' }),
        boton('modo', 'Paso a paso')
      ];
  return {
    titulo: pieza ? `${cualPieza}<b>${escaparHtml(pieza.nombre)}</b> · paso ${paso + 1} de ${pieza.pasos.length}` : '',
    texto: pieza ? pasosDe(pieza)[paso] : '',
    botones: [atras, ...botones, boton('salir', 'Salir')]
  };
}

/** Pinta la barra del desarme guiado: avance, texto del paso y botones. */
export function mostrarReproductor() {
  const { guia } = app;
  reproductor.hidden = !guia;
  if (guia) {
    const { titulo, texto, botones } = contenido();
    porId('segs').innerHTML = guia.piezas
      .map((_, i) => `<i style="--p:${guia.terminada || i < guia.indice ? 100 : 0}%"></i>`)
      .join('');
    porId('plh').innerHTML = titulo;
    porId('plt').textContent = texto;
    porId('plc').innerHTML = botones.join('');
    marcarPaso();
  }
  mostrarBotones();
}

/** Velocidades de "Ver seguido", en el orden en que cambian. */
const VELOCIDADES = [1, 2, 4, 0.5];

/** Qué hace cada botón de la barra. */
const AL_TOCAR = {
  siguiente,
  anterior,
  salir: salirDeGuia,
  pausa() {
    app.enPausa = !app.enPausa;
    mostrarReproductor();
  },
  velocidad() {
    app.velocidad = VELOCIDADES[(VELOCIDADES.indexOf(app.velocidad) + 1) % VELOCIDADES.length];
    mostrarReproductor();
  },
  modo() {
    const paso = pasoActual();
    app.pasoAPaso = !app.pasoAPaso;
    if (app.movimiento) {
      app.movimiento.paso = paso;
      app.movimiento.continuo = false;
    }
    app.enPausa = false;
    mostrarReproductor();
  },
  rearmar() {
    const ids = app.guia.piezas.slice().reverse();
    cerrarGuia();
    ids.forEach(id => app.cola.push({ accion: 'montar', pieza: id, rapido: true }));
    mostrarBotones();
  }
};

porId('plc').onclick = evento => {
  const tocado = evento.target.closest('button');
  if (tocado) {
    AL_TOCAR[tocado.dataset.p]();
  }
};
