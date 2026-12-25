/*
  Cómo se dibuja cada pieza de "Cubiertas".

  Cada función recibe el grupo vacío de la pieza (g) y le agrega sus formas.
  Las medidas son milímetros del proyector (ver modelo/medidas.js).
*/

import { MEDIO_ANCHO, MEDIO_LARGO, RADIO_ESQUINA } from '../medidas.js';
import { materiales, matHexagonos } from '../materiales.js';
import {
  anillo,
  caja,
  cilindro,
  contorno,
  etiqueta,
  losa,
  placaFrontal,
  placaLateral,
  rectangulo,
  rectanguloRedondo
} from '../geometria.js';
import { tornillos } from '../tornillos.js';
import { cubiertaEsquina, pestillo } from '../accesorios.js';

export const cubiertas = {
  /** Cubierta superior · Top cover */
  topCover(g) {
    const o = rectanguloRedondo(-327, -442, 327, 442, 60);
    const i = rectanguloRedondo(-323, -438, 323, 438, 56);
    losa(g, o, [], 411, 415, materiales.plasticoNegro);
    losa(g, o, [{ poly: i }], 403, 411, materiales.plasticoNegro);
    tornillos(
      g,
      'tornillo',
      [
        [-285, 415, -398],
        [285, 415, -398],
        [-285, 415, 398],
        [285, 415, 398]
      ],
      [0, 1, 0]
    );
    [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1]
    ].forEach(([sx, sz]) => {
      anillo(g, 14, 1.2, 'y', sx * 285, 415, sz * 398, materiales.plasticoGris);
      cilindro(g, 9, 0.8, 'y', sx * 285, 415.2, sz * 398, materiales.negro, 24);
    });
  },

  /** Cubierta lateral izquierda (lado fuente de luz) · Left side cover */
  leftCover(g) {
    placaLateral(g, rectangulo(-388, 52, 388, 402), [[-160, 115, 68, 367]], 3, 325, materiales.plasticoNegro);
    placaLateral(g, rectangulo(-160, 115, 68, 367), [], 0.8, 323, matHexagonos(7));
    const [o, i] = contorno(66, 113, 170, 369, 22);
    placaLateral(g, o, i, 1, 326, materiales.negro);
    caja(g, 325, 325.8, 113, 369, -163, -160, materiales.negro);
    caja(g, 322.4, 325.4, 112, 113.6, -388, 388, materiales.negro);
    [341, 15, -322].forEach(z => pestillo(g, 325, 386, z, 'x'));
    caja(g, 318, 322, 52, 58, -370, 395, materiales.plasticoGris);
    caja(g, 318, 322, 396, 402, -370, 395, materiales.plasticoGris);
  },

  /** Cubierta frontal · Front cover */
  frontCover(g) {
    placaFrontal(g, rectangulo(-258, 52, 6, 402), [], 3, 437, materiales.plasticoNegro);
    caja(g, -258, -254, 52, 402, 428, 437, materiales.plasticoNegro);
    caja(g, 2, 6, 52, 402, 428, 437, materiales.plasticoNegro);
    caja(g, -258, 6, 52, 58, 426, 437, materiales.plasticoGris);
    caja(g, -258, 6, 365, 366.4, 440, 440.4, materiales.negro);
    [-205, -42].forEach(x => pestillo(g, x, 386, 440, 'z'));
    caja(g, -246, -242, 66, 322, 422, 437, materiales.plasticoGris);
    caja(g, -16, -12, 66, 322, 422, 437, materiales.plasticoGris);
  },

  /** Cubierta del portalente · Lens holder cover */
  lensHolderCover(g) {
    placaFrontal(
      g,
      rectangulo(10, 52, MEDIO_ANCHO - RADIO_ESQUINA, 402),
      [{ poly: rectanguloRedondo(30, 88, 252, 378, 26) }],
      3,
      437,
      materiales.plasticoNegro
    );
    cubiertaEsquina(g, 1, 1, 390, MEDIO_ANCHO - RADIO_ESQUINA, 52, 402, 3, materiales.plasticoNegro);
    placaFrontal(
      g,
      rectanguloRedondo(26, 84, 256, 382, 30),
      [{ poly: rectanguloRedondo(30, 88, 252, 378, 26) }],
      34,
      404,
      materiales.plasticoNegro
    );
    caja(g, 10, 13, 52, 402, 404, 437, materiales.plasticoNegro);
    tornillos(g, 'tornillo', [[13, 382, 440]], [0, 0, 1]);
    tornillos(g, 'tornillo', [[322.7, 386, 405]], [0.954, 0, 0.3]);
  },

  /** Cubierta del filtro trasero · Rear filter cover */
  rearFilterCover(g) {
    placaFrontal(g, rectangulo(-84, 54, 274, 102), [], 3, -440, materiales.plasticoNegro);
    caja(g, -84, 274, 54, 58, -438, -428, materiales.plasticoGris);
    caja(g, -84, 274, 98, 102, -438, -428, materiales.plasticoGris);
    [-60, 240].forEach(x => pestillo(g, x, 88, -440, '-z'));
    for (let i = 0; i < 4; i++) {
      caja(g, 86, 96, 72 + i * 5, 74 + i * 5, -440.6, -440, materiales.negro);
    }
  },

  /** Cubierta trasera completa · Rear cover */
  rearCover(g) {
    const e = MEDIO_ANCHO - RADIO_ESQUINA;
    placaFrontal(
      g,
      [
        [-e, 52],
        [-87, 52],
        [-87, 105],
        [e, 105],
        [e, 402],
        [-e, 402],
        [-e, 52]
      ],
      [
        {
          poly: [
            [-e + 6, 132],
            [-e + 26, 112],
            [e - 2, 112],
            [e - 2, 367],
            [-e + 26, 367],
            [-e + 6, 347],
            [-e + 6, 132]
          ]
        }
      ],
      3,
      -440,
      materiales.plasticoNegro
    );
    cubiertaEsquina(g, 1, -1, -390, e, 52, 402, 3, materiales.plasticoNegro);
    cubiertaEsquina(g, -1, -1, -390, -e, 52, 402, 3, materiales.plasticoNegro);
    placaFrontal(g, rectangulo(-e + 4, 110, e - 1, 369), [], 0.8, -438, matHexagonos(7));
    caja(g, -e, e, 109.6, 111, -440.6, -440, materiales.negro);
    caja(g, 2, 32, 376, 398, -441.6, -440, materiales.plasticoBlanco);
    tornillos(g, 'tornillo', [[-322.7, 386, -405]], [-0.954, 0, -0.3]);
    tornillos(g, 'tornillo', [[322.7, 386, -405]], [0.954, 0, -0.3]);
    [-1, 1].forEach(s =>
      caja(g, Math.min(s * 325, s * 325.6), Math.max(s * 325, s * 325.6), 300, 342, -392, -385, materiales.negro)
    );
  },

  /** Cubierta lateral derecha · Right side cover */
  rightCover(g) {
    placaLateral(
      g,
      [
        [-388, 52],
        [-240, 52],
        [-240, 92],
        [-136, 92],
        [-136, 52],
        [40, 52],
        [40, 402],
        [-388, 402],
        [-388, 52]
      ],
      [],
      3,
      -322,
      materiales.plasticoNegro
    );
    const [o, i] = contorno(-74, 88, 64, 367, 22);
    const oc = o.map(p => [Math.min(p[0], 40), p[1]]);
    const ic = i[0].poly.map(p => [Math.min(p[0], 40), p[1]]);
    placaLateral(g, oc, [{ poly: ic }], 1, -325, materiales.negro);
    etiqueta(g, materiales.etiquetaDatos, 72, 216, -325.6, 226, 1, '-x');
    caja(g, -322, -318, 396, 402, -370, 30, materiales.plasticoGris);
    tornillos(
      g,
      'tornillo',
      [
        [-325, 384, -352],
        [-325, 384, -12]
      ],
      [-1, 0, 0]
    );
  },

  /** Cubierta del lado del operador · Operator side cover */
  operatorCover(g) {
    const e = MEDIO_LARGO - RADIO_ESQUINA;
    placaLateral(
      g,
      rectangulo(43, 52, e, 402),
      [{ poly: rectanguloRedondo(52, 88, 374, 367, 12) }],
      3,
      -322,
      materiales.plasticoNegro
    );
    cubiertaEsquina(g, -1, 1, e, -262, 52, 402, 3, materiales.plasticoNegro);
    caja(g, -322, -307, 86, 89, 52, 374, materiales.plasticoNegro);
    caja(g, -322, -307, 366, 369, 52, 374, materiales.plasticoNegro);
    caja(g, -322, -307, 88, 367, 50, 53, materiales.plasticoNegro);
    caja(g, -322, -307, 88, 367, 373, 376, materiales.plasticoNegro);
    placaLateral(
      g,
      rectangulo(50, 86, 376, 369),
      [
        [98, 271, 206, 344],
        [56, 94, 354, 254]
      ],
      2.5,
      -306,
      materiales.plasticoGris
    );
    etiqueta(g, materiales.etiquetaModelo, 40, 14, -309, 322, 250, '-x');
    caja(g, -309.6, -308.5, 316, 328, 300, 320, materiales.plasticoBlanco);
    tornillos(g, 'tornillo', [[-325, 386, 58]], [-1, 0, 0]);
    tornillos(g, 'tornillo', [[-272, 382, 440]], [0, 0, 1]);
  },

  /** Cubierta de entrada de AC · Mains input cover */
  mainsCover(g) {
    placaLateral(
      g,
      [
        [-335, 88],
        [-226, 88],
        [-226, 112],
        [-214, 126],
        [-140, 126],
        [-128, 112],
        [-128, 88],
        [12, 88],
        [12, 150],
        [-335, 150],
        [-335, 88]
      ],
      [],
      2,
      -300,
      materiales.plasticoBrillante
    );
    {
      const t = etiqueta(g, materiales.etiquetaTorques, 347, 62, -302.4, 119, -161.5, '-x');
      t.material = materiales.etiquetaTorques;
      t.visible = true;
    }
    placaLateral(
      g,
      [
        [-226, 88],
        [-128, 88],
        [-128, 112],
        [-140, 126],
        [-214, 126],
        [-226, 112],
        [-226, 88]
      ],
      [],
      0.6,
      -302.6,
      materiales.negro
    );
    tornillos(
      g,
      'tornillo',
      [
        [-303, 100, -329],
        [-303, 100, 6]
      ],
      [-1, 0, 0]
    );
  },

  /** Cubierta de la fuente SMPS · SMPS cover */
  smpsCover(g) {
    placaLateral(
      g,
      rectangulo(-336, 154, 2, 378),
      [{ poly: rectanguloRedondo(-333, 200, -316, 332, 6) }, { poly: rectanguloRedondo(-20, 200, -4, 332, 6) }],
      2,
      -279,
      materiales.galvanizado
    );
    caja(g, -281, -276, 150, 156, -320, -300, materiales.galvanizado);
    caja(g, -281, -276, 150, 156, -40, -20, materiales.galvanizado);
    etiqueta(g, materiales.avisoAltoVoltaje, 34, 18, -281.5, 350, -60, '-x');
    etiqueta(g, materiales.codigoBarras, 46, 20, -281.5, 180, -270, '-x');
    tornillos(
      g,
      'tornillo',
      [
        [-281, 368, -326],
        [-281, 368, -8]
      ],
      [-1, 0, 0]
    );
  },

  /** Tapa lateral del compartimento sellado · Sealed compartment side cover */
  sealedSide(g) {
    placaLateral(g, rectangulo(118, 306, 336, 386), [], 3, 237, materiales.cobreMate);
    placaLateral(
      g,
      [
        [147, 280],
        [322, 280],
        [322, 308],
        [336, 308],
        [336, 314],
        [118, 314],
        [118, 308],
        [147, 308],
        [147, 280]
      ],
      [],
      4,
      241,
      materiales.cobreMate
    );
    caja(g, 237, 243, 360, 386, 122, 332, materiales.cobreMate);
    for (let i = 0; i < 4; i++) {
      caja(g, 237, 239.5, 316, 358, 146 + i * 54, 149 + i * 54, materiales.cobreOscuro);
    }
    caja(g, 240, 244, 286, 300, 196, 236, materiales.cobreOscuro);
    cilindro(g, 9, 3, 'x', 242, 294, 300, materiales.cobreOscuro, 20);
    tornillos(
      g,
      'tornillo',
      [
        [243, 334, 144],
        [243, 334, 322]
      ],
      [1, 0, 0]
    );
  },

  /** Tapa superior del compartimento sellado · Sealed compartment top cover */
  sealedTop(g) {
    const p = [
      [-46, 56],
      [177, 56],
      [177, 113],
      [236, 113],
      [236, 340],
      [-46, 340],
      [-46, 56]
    ];
    losa(g, p, [], 392, 396, materiales.cobreMate);
    caja(g, 16, 148, 396, 399, 243, 331, materiales.cobreMate);
    caja(g, 20, 144, 399, 399.6, 247, 327, materiales.cobreOscuro);
    caja(g, 16, 148, 390, 392, 243, 331, materiales.cobreOscuro);
    [
      [-30, 56],
      [96, 56],
      [206, 113]
    ].forEach(([x, z]) => {
      caja(g, x - 10, x + 10, 383, 396, z - 3, z, materiales.cobreMate);
      caja(g, x - 7, x - 4, 386, 392, z - 5, z - 3, materiales.cobreMate);
      caja(g, x + 4, x + 7, 386, 392, z - 5, z - 3, materiales.cobreMate);
      caja(g, x - 7, x + 7, 386, 388, z - 5, z - 3, materiales.cobreMate);
    });
    [
      [120, 340],
      [214, 340],
      [20, 340]
    ].forEach(([x, z]) => caja(g, x - 9, x + 9, 383, 396, z, z + 3, materiales.cobreMate));
    for (let i = 0; i < 4; i++) {
      caja(g, 30 + i * 42, 31.4 + i * 42, 396, 396.6, 70, 225, materiales.cobreOscuro);
    }
    caja(g, 60, 78, 396, 396.5, 74, 96, materiales.plasticoBlanco);
  }
};
