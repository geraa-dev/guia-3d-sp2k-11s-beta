/*
  Junta los constructores de todas las piezas en un solo objeto.
  constructores.lcb(grupo) dibuja la LCB, constructores.lens(grupo) dibuja el lente, etc.
*/

import { cubiertas } from './cubiertas.js';
import { filtros } from './filtros.js';
import { energia } from './energia.js';
import { laser } from './laser.js';
import { enfriamiento } from './enfriamiento.js';
import { optica } from './optica.js';
import { electronica } from './electronica.js';

export const constructores = {
  ...cubiertas,
  ...filtros,
  ...energia,
  ...laser,
  ...enfriamiento,
  ...optica,
  ...electronica
};
