/*
  Cómo se dibuja cada pieza de "Filtros".

  Cada función recibe el grupo vacío de la pieza (g) y le agrega sus formas.
  Las medidas son milímetros del proyector (ver modelo/medidas.js).
*/

import { materiales, matMalla, matPliegues } from '../materiales.js';
import { caja, etiqueta, losa, placaFrontal, placaLateral, rectangulo } from '../geometria.js';

export const filtros = {
  /** Filtro lateral izquierdo (metálico lavable) · Left side filter */
  leftFilter(g) {
    placaLateral(g, rectangulo(-158, 118, 64, 364), [[-148, 128, 54, 354]], 9, 321, materiales.negro);
    placaLateral(g, rectangulo(-148, 128, 54, 354), [], 1.2, 317, matMalla(9));
    caja(g, 311, 321, 239, 243, -148, 54, materiales.negro);
    etiqueta(g, materiales.caraInterior, 64, 16, 311.6, 336, -30, '-x');
    caja(g, 310, 321, 230, 252, 54, 62, materiales.plasticoRojo);
  },

  /** Filtro frontal · Front dust filter */
  frontFilter(g) {
    placaFrontal(g, rectangulo(-240, 70, -18, 318), [[-230, 80, -28, 308]], 12, 424, materiales.negro);
    placaFrontal(g, rectangulo(-230, 80, -28, 308), [], 3, 428, matPliegues(16, 1));
    caja(g, -131, -127, 80, 308, 424, 436, materiales.negro);
    caja(g, -140, -118, 318, 326, 424, 436, materiales.negro);
  },

  /** Filtro DMD (filtro del motor) · DMD cooling filter */
  dmdFilter(g) {
    caja(g, -262, -60, 322, 388, 390, 418, materiales.plasticoBrillante);
    placaFrontal(g, rectangulo(-256, 327, -66, 383), [], 2, 418, matPliegues(20, 1));
    for (let i = 0; i < 9; i++) {
      caja(g, -256 + i * 23.7 - 1, -256 + i * 23.7 + 1, 327, 383, 420, 422, materiales.negro);
    }
    caja(g, -256, -66, 354, 356, 420, 422, materiales.negro);
    [-230, -92].forEach(x => caja(g, x - 8, x + 8, 388, 394, 392, 404, materiales.negro));
  },

  /** Filtro de polvo trasero · Rear dust filter */
  rearFilter(g) {
    caja(g, -48, 230, 60, 84, -430, -424, materiales.negro);
    caja(g, -48, 230, 60, 84, -196, -190, materiales.negro);
    caja(g, -48, -42, 60, 84, -430, -190, materiales.negro);
    caja(g, 224, 230, 60, 84, -430, -190, materiales.negro);
    caja(g, 88, 94, 60, 84, -430, -190, materiales.negro);
    losa(g, rectangulo(-42, -424, 224, -196), [], 70, 74, matMalla(9));
    caja(g, 72, 112, 62, 82, -438, -430, materiales.plasticoRojo);
  }
};
