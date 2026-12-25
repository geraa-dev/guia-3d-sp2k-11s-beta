/*
  La memoria de la guía: qué está pasando ahora y dónde está cada pieza.

  "app" guarda lo que cambia mientras se usa. Está en un solo objeto para que
  cualquier archivo lo pueda leer y cambiar, y para que sea fácil de revisar.
*/

import { PIEZAS } from '../datos/piezas/index.js';
import { vector } from '../modelo/medidas.js';

export const app = {
  // --- Qué está pasando
  cola: [], // movimientos que esperan su turno
  movimiento: null, // el que se está viendo, o null
  guia: null, // el desarme guiado en curso, o null
  registro: [], // lo que se puede deshacer
  historial: [], // piezas en el orden en que han salido
  fotos: [], // cómo estaba todo antes de cada pieza, para el botón Anterior
  rearmando: 0, // más de 0 mientras "Rearmar" regresa todo

  // --- Desarme guiado
  enPausa: false,
  pasoAPaso: true, // true: espera a que toquen Siguiente
  velocidad: 1, // 0.5, 1, 2 o 4
  desconectado: false, // ya confirmó que cortó la corriente

  // --- Lo que está abierto
  pieza: null, // id de la pieza elegida
  conector: null, // { pieza, id } o { pieza, todos: true }
  codigo: null, // { codigo, escrito, causa }
  volverA: null, // el código desde donde se llegó a la pieza

  // --- Lista
  pestana: 'piezas', // piezas, cn (conectores) o err (códigos)
  categoria: 'Todas', // filtro de Piezas
  filtroConector: 'Todos', // filtro de Conectores
  grupoCodigos: 'Todos', // filtro de Códigos

  // --- Pantalla y cámara
  ancho: 1, // del recuadro 3D, en pixeles
  alto: 1,
  corrimiento: [0, 0], // cuánto se corre la vista por los paneles
  altoPanel: 0, // alto del panel en el celular
  vuelo: null, // viaje de la cámara en curso
  toque: null, // dónde se puso el dedo
  ultimaActividad: 0, // para dejar de dibujar si nadie toca nada
  ultimoCuadro: performance.now(), // hora del cuadro anterior
  sombrasPendientes: 3 // cuadros en los que falta recalcular sombras
};

/** Interruptores de la barra de herramientas. */
export const vista = { xray: false, only: false, beam: false, nums: false, hide: false };

/**
 * Dónde está cada pieza. Campos:
 *   donde           'dentro', 'fuera' o 'montada' (fuera, pero sobre su módulo)
 *   enModulo        en qué módulo va montada
 *   salioCon        si salió arrastrada por otra pieza, cuál
 *   posicion, giro  su lugar actual, contado desde su sitio
 *   tornillosFuera  de 0 (puestos) a 1 (fuera)
 */
export const estados = {};

// Al empezar, todas las piezas están dentro.
PIEZAS.forEach(
  pieza =>
    (estados[pieza.id] = {
      donde: 'dentro',
      enModulo: null,
      salioCon: null,
      posicion: vector(0, 0, 0),
      giro: [0, 0, 0],
      tornillosFuera: 0
    })
);
