/*
  Cómo se dibuja cada pieza de "Láser".

  Cada función recibe el grupo vacío de la pieza (g) y le agrega sus formas.
  Las medidas son milímetros del proyector (ver modelo/medidas.js).
*/

import { alturaRanura, TUBO_X, TUBO_Y } from '../medidas.js';
import { matCuadros, materiales } from '../materiales.js';
import {
  anillo,
  caja,
  cilindro,
  etiqueta,
  grupo,
  losa,
  placaFrontal,
  placaLateral,
  rectangulo,
  tubo
} from '../geometria.js';
import { tornillos } from '../tornillos.js';
import { aletasCirculares, cablesSueltos, manguera, placaLaser } from '../accesorios.js';
import { conectoresEnOtraCara } from '../tarjetas/conectores.js';
import { dibujarTarjeta, textosEnCara } from '../tarjetas/tarjeta.js';

/** Tarjeta que va en una ranura del LDM. La 1 es la de abajo y la 8 la de arriba. */
function modulosLdm(g, n, tag) {
  const y = alturaRanura(n);
  conectoresEnOtraCara(g, 'ldm', n === 6 ? 'ldm24' : 'ldmB' + n);
  caja(g, -208, -124, y - 9, y - 7.4, -272, -106, materiales.circuito);
  caja(g, -208, -124, y + 7, y + 8.4, -272, -106, materiales.aluminio);
  caja(g, -126, -124, y - 9, y + 8, -272, -106, materiales.aluminio);
  for (let i = 0; i < 5; i++) {
    cilindro(
      g,
      6,
      40,
      'z',
      -134 - i * 15,
      y,
      -250 + (i % 2) * 46,
      i % 2 ? materiales.metalOscuro : materiales.capacitorAzul,
      14
    );
  }
  caja(g, -200, -150, y - 7, y + 5, -150, -116, materiales.aluminio);
  caja(g, -210, -206, y - 6, y + 4, -250, -170, materiales.plasticoBlanco);
  caja(g, -124, -123.4, y - 5, y + 4, -200, -150, tag);
  tornillos(g, 'tornillo', [], [0, 1, 0]);
}

export const laser = {
  /** Soporte trasero del LDM · LDM bracket */
  ldmBracket(g) {
    caja(g, -186, -110, 382, 385, -372, -286, materiales.galvanizado);
    caja(g, -186, -110, 338, 385, -374, -371, materiales.galvanizado);
    caja(g, -188, -185, 340, 385, -372, -286, materiales.galvanizado);
    caja(g, -111, -108, 340, 385, -372, -286, materiales.galvanizado);
    [-182, -116].forEach(x => caja(g, x - 2, x + 2, 314, 342, -374, -352, materiales.galvanizado));
    caja(g, -196, -100, 328, 340, -352, -286, materiales.galvanizado);
    tornillos(g, 'tornillo', [[-148, 366, -374]], [0, 0, -1]);
    tornillos(g, 'tornillo', [], [0, 1, 0]);
  },

  /** Módulo controlador láser (LDM) · Laser Driver Module */
  ldm(g) {
    const m = materiales.galvanizadoOscuro;
    caja(g, -216, -214, 110, 314, -282, 4, m);
    caja(g, -216, -118, 312, 314, -282, 4, m);
    caja(g, -216, -118, 110, 112, -282, 4, m);
    caja(g, -216, -118, 110, 314, -284, -282, matCuadros(6, 13));
    placaFrontal(
      g,
      rectangulo(-216, 110, -118, 314),
      [
        { x: -166, y: 165, r: 43 },
        { x: -166, y: 262, r: 43 }
      ],
      2,
      4,
      m
    );
    caja(g, -213, -211, 114, 310, -276, -22, materiales.circuito);

    // Tarjeta principal y PFC, frente a las ranuras.
    for (let i = 0; i < 4; i++) {
      cilindro(g, 11, 34, 'x', -192, 140 + i * 46, -78, materiales.metalOscuro, 20);
    }
    for (let i = 0; i < 3; i++) {
      cilindro(g, 14, 30, 'x', -194, 160 + i * 50, -46, materiales.plasticoBlanco, 24);
      cilindro(g, 14.4, 24, 'x', -196, 160 + i * 50, -46, materiales.negro, 24);
    }
    caja(g, -206, -176, 120, 132, -96, -30, materiales.aluminio);
    caja(g, -206, -170, 288, 302, -96, -30, materiales.aluminio);

    // Ranuras vacías: 3, 4 y 5.
    [3, 4, 5].forEach(i => {
      const y = alturaRanura(i);
      caja(g, -210, -124, y - 1, y + 1, -272, -108, materiales.galvanizado);
      caja(g, -126, -124, y - 9, y + 9, -272, -108, materiales.galvanizado);
      caja(g, -158, -137, y - 4.5, y + 4.5, -285, -284, materiales.negro);
    });

    // Cara de atrás: cable de la LCB, entrada de AC, tierra y el número de cada ranura.
    conectoresEnOtraCara(g, 'ldm', 'ldm');
    textosEnCara(g, 'ldm', [
      ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ['' + n, 0.115, (314 - alturaRanura(n)) / 204, 6]),
      ['J9', 0.86, 0.085, 5.5],
      ['AC', 0.8, 0.815, 5.5]
    ]);
    etiqueta(g, materiales.codigoBarras, 70, 34, -216.4, 250, -120, '-x');
    tornillos(g, 'tornillo', [], [0, 1, 0]);
  },

  /** Tapa del LDM y rieles de fijación · LDM cover plate and fixation rails */
  ldmCover(g) {
    caja(g, -118, -115.5, 108, 316, -284, 6, materiales.galvanizadoOscuro);
    caja(g, -115.5, -110, 150, 162, -262, -10, materiales.galvanizadoOscuro);
    caja(g, -115.5, -110, 262, 274, -262, -10, materiales.galvanizadoOscuro);
    caja(g, -124, -119, 116, 308, -262, -254, materiales.amarilloClaro);
    caja(g, -124, -119, 116, 308, -128, -120, materiales.amarilloClaro);
    placaLateral(g, rectangulo(-250, 200, -190, 240), [], 0.4, -115, materiales.plasticoBlanco);
    tornillos(
      g,
      'tornillo',
      [
        [-122, 300, -285],
        [-122, 212, -285],
        [-122, 124, -285]
      ],
      [0, 0, -1]
    );
    tornillos(
      g,
      'tornillo',
      [
        [-126, 316, -200],
        [-126, 316, -60]
      ],
      [0, 1, 0]
    );
    tornillos(
      g,
      'tornillo',
      [
        [-122, 300, 6],
        [-122, 212, 6],
        [-122, 124, 6]
      ],
      [0, 0, 1]
    );
  },

  /** Tarjeta controladora láser azul, ranura 1 · Blue laser driver board */
  ldmB1(g) {
    modulosLdm(g, 1, materiales.wB);
  },

  /** Tarjeta controladora láser azul, ranura 2 · Blue laser driver board */
  ldmB2(g) {
    modulosLdm(g, 2, materiales.wB);
  },

  /** Módulo de +24 V del LDM, ranura 6 · +24V power module */
  ldm24(g) {
    modulosLdm(g, 6, materiales.amarillo);
  },

  /** Tarjeta controladora láser roja, ranura 7 · Red laser driver board */
  ldmB7(g) {
    modulosLdm(g, 7, materiales.wR);
  },

  /** Tarjeta controladora láser azul, ranura 8 · Blue laser driver board */
  ldmB8(g) {
    modulosLdm(g, 8, materiales.wB);
  },

  /** Fuente de luz láser · Light source */
  lightSource(g) {
    const h = [
      [92, 118],
      [108, 100],
      [246, 100],
      [258, 114],
      [258, 206],
      [232, 286],
      [112, 286],
      [92, 262],
      [92, 118]
    ];
    placaFrontal(g, h, [], 86, -170, materiales.fundicion);
    for (let i = 0; i < 11; i++) {
      caja(g, 114 + i * 10.6, 117.6 + i * 10.6, 284, 299, -168, -88, materiales.fundicion);
    }
    for (let i = 0; i < 6; i++) {
      caja(g, 257, 264, 120 + i * 14, 123 + i * 14, -164, -90, materiales.fundicion);
    }
    for (let i = 0; i < 4; i++) {
      caja(g, 100, 250, 104 + i * 2, 105 + i * 2, -86, -84, materiales.fundicionOscura);
    }
    cilindro(g, 31, 8, 'z', TUBO_X, TUBO_Y, -80, materiales.fundicion, 40);
    anillo(g, 26, 3, 'z', TUBO_X, TUBO_Y, -76, materiales.plasticoRojo);
    cilindro(g, 24, 3, 'z', TUBO_X, TUBO_Y, -76.5, materiales.lenteVerdoso, 40);
    anillo(g, 33, 3.2, 'z', TUBO_X, TUBO_Y, -73, materiales.acero);
    caja(g, TUBO_X - 7, TUBO_X + 7, TUBO_Y + 32, TUBO_Y + 44, -78, -68, materiales.acero);
    etiqueta(g, materiales.codigoBarras, 46, 20, 176, 287, -128, '+y');

    // Ducto que se hace angosto hacia el combinador rojo.
    losa(
      g,
      [
        [94, -166],
        [94, -94],
        [22, -86],
        [22, -144],
        [94, -166]
      ],
      [],
      172,
      252,
      materiales.fundicion
    );
    for (let i = 0; i < 5; i++) {
      caja(g, 28 + i * 13, 31 + i * 13, 252, 257, -146 - i * 3, -90, materiales.fundicion);
    }
    caja(g, 86, 264, 90, 94, -176, -78, materiales.galvanizado);
    [104, 242].forEach(x => caja(g, x - 3, x + 3, 94, 102, -168, -90, materiales.galvanizado));
    caja(g, -60, 24, 90, 94, -146, -80, materiales.galvanizado);
    [-46, 8].forEach(x => caja(g, x - 4, x + 4, 94, 170, -120, -100, materiales.galvanizado));
    caja(g, 60, 152, 90, 94, -78, 4, materiales.galvanizado);

    // Combinadores: el A lleva las placas 7 y 1; el B, las placas 2 y 5.
    caja(g, -62, 24, 168, 258, -146, -82, materiales.aluminio);
    placaFrontal(g, rectangulo(-56, 174, 18, 252), [], 1.4, -82, materiales.galvanizado);
    [
      [-52, 180],
      [14, 180],
      [-52, 246],
      [14, 246]
    ].forEach(([x, y]) => cilindro(g, 3, 3, 'z', x, y, -80, materiales.acero, 10));
    caja(g, 62, 150, 104, 210, -76, 4, materiales.aluminio);
    placaLateral(g, rectangulo(-70, 110, -2, 204), [], 1.4, 62, materiales.galvanizado);
    for (let i = 0; i < 4; i++) {
      caja(g, 59.6, 60.6, 118 + i * 20, 130 + i * 20, -52, -26, materiales.metalOscuro);
    }
    [
      [-66, 114],
      [-6, 114],
      [-66, 200],
      [-6, 200]
    ].forEach(([z, y]) => cilindro(g, 3, 3, 'x', 59.6, y, z, materiales.acero, 10));
    for (let i = 0; i < 4; i++) {
      caja(g, 150, 152, 116 + i * 22, 119 + i * 22, -72, 0, materiales.fundicion);
    }

    // Mangueras negras entre placas.
    const bh = (p, r = 6) => tubo(g, p, r, materiales.plasticoAbrazadera);
    bh([
      [-96, 232, -94],
      [-112, 252, -88],
      [-104, 284, -86],
      [-70, 296, -88],
      [-44, 290, -96]
    ]);
    bh([
      [2, 290, -98],
      [24, 292, -80],
      [44, 270, -66],
      [74, 262, -58],
      [84, 250, -56]
    ]);
    bh([
      [126, 250, -56],
      [150, 252, -40],
      [160, 214, 14],
      [150, 184, 36],
      [130, 176, 38]
    ]);
    bh([
      [82, 140, 38],
      [58, 132, 46],
      [34, 128, 10],
      [20, 120, -60],
      [60, 106, -130],
      [110, 104, -178]
    ]);
    bh([
      [-96, 190, -94],
      [-108, 170, -96],
      [-104, 140, -120],
      [-60, 122, -150],
      [0, 120, -170]
    ]);

    // Manguera del procesador de luz (cincho azul) y manguera al enfriador (cincho verde).
    manguera(
      g,
      [
        [-30, 292, -98],
        [-52, 318, -88],
        [-80, 328, -76],
        [-94, 330, -50],
        [-88, 331, -20],
        [-80, 332, -2]
      ],
      8.5
    );
    cilindro(g, 12, 30, 'z', -80, 332, 6, materiales.conexionGris, 24);
    cilindro(g, 13.5, 7, 'z', -80, 332, -4, materiales.wB, 24);
    manguera(
      g,
      [
        [0, 120, -170],
        [-40, 130, -184],
        [-70, 180, -196],
        [-78, 240, -204],
        [-78, 268, -208]
      ],
      8.5
    );
    cilindro(g, 12, 28, 'y', -78, 282, -208, materiales.conexionGris, 24);
    cilindro(g, 13.5, 7, 'y', -78, 272, -208, materiales.wG, 24);
    cablesSueltos(
      g,
      [
        [62, 226, -68],
        [40, 262, -70],
        [14, 276, -74],
        [-8, 284, -72],
        [-40, 300, -60],
        [-100, 336, -46]
      ],
      ['wO', 'wR', 'wY', 'wK', 'wO', 'wR', 'wK', 'wY'],
      6,
      1.5
    );
    cablesSueltos(
      g,
      [
        [-66, 264, -86],
        [-88, 280, -78],
        [-104, 310, -60],
        [-108, 334, -40]
      ],
      ['wR', 'wR', 'wO', 'wK'],
      4,
      1.5
    );
    tornillos(
      g,
      'tornillo',
      [
        [98, 94, -172],
        [-54, 94, -88]
      ],
      [0, 1, 0]
    );
    tornillos(g, 'cautivo', [[TUBO_X, TUBO_Y + 44, -73]], [0, 1, 0]);
  },

  /** Rueda de fósforo con su disipador · Phosphor wheel assembly */
  phosphor(g) {
    aletasCirculares(g, 190, 188, -216, -174, 32, 76, 60, materiales.aluminio);
    anillo(g, 74, 2.2, 'z', 190, 188, -196, materiales.fundicion);
    cilindro(g, 36, 6, 'z', 190, 188, -219, materiales.fundicion, 40);
    cilindro(g, 24, 4, 'z', 190, 188, -223, materiales.fundicionOscura, 40);
    cilindro(g, 40, 6, 'z', 190, 188, -172, materiales.fundicion, 40);
    {
      const me = etiqueta(g, materiales.etiquetaModelo, 26, 12, 190, 264.8, -195, '+y');
      me.rotation.z = Math.PI / 2;
    }
    [
      [150, 118],
      [172, 110]
    ].forEach(([x, y]) => {
      cilindro(g, 6, 18, 'y', x, y + 2, -190, materiales.enfriadorCafe, 16);
      cilindro(g, 8.5, 7, 'y', x, y - 4, -190, materiales.conexionGris, 18);
    });
    manguera(
      g,
      [
        [150, 112, -190],
        [140, 100, -192],
        [118, 98, -186],
        [110, 104, -178]
      ],
      7.5
    );
    manguera(
      g,
      [
        [172, 104, -190],
        [160, 96, -200],
        [110, 98, -206],
        [50, 106, -198],
        [0, 120, -170]
      ],
      7.5
    );

    tornillos(
      g,
      'tornillo',
      [
        [190, 252, -220],
        [134, 156, -220],
        [246, 156, -220]
      ],
      [0, 0, -1]
    );
  },

  /** Placa láser azul 1 · Blue laser plate 1 */
  plate1(g) {
    placaLaser(grupo(g, [-62, 211, -114], [0, 0, 90]), '1', '#2146b0', 'pc');
    dibujarTarjeta(g, 'plate1');
    tornillos(
      g,
      'corto',
      [
        [-80, 180, -133],
        [-79, 248, -147],
        [-79, 248, -94],
        [-79, 174, -147],
        [-79, 174, -94]
      ],
      [-1, 0, 0]
    );
  },

  /** Placa láser azul 2 · Blue laser plate 2 */
  plate2(g) {
    placaLaser(grupo(g, [106, 210, -36], [0, 180, 0]), '2', '#2146b0', 'pc');
    dibujarTarjeta(g, 'plate2');
    tornillos(
      g,
      'corto',
      [
        [74, 228, -17],
        [69, 227, -2],
        [143, 227, -2],
        [69, 227, -54],
        [143, 227, -54]
      ],
      [0, 1, 0]
    );
  },

  /** Placa láser azul 5 · Blue laser plate 5 */
  plate5(g) {
    placaLaser(grupo(g, [106, 157, 4], [90, 0, 0]), '5', '#2146b0', 'pc');
    dibujarTarjeta(g, 'plate5');
    tornillos(
      g,
      'corto',
      [
        [138, 176, 22],
        [69, 190, 21],
        [143, 190, 21],
        [69, 137, 21],
        [143, 137, 21]
      ],
      [0, 0, 1]
    );
  },

  /** Placa fría de la láser roja 7 (con abrazadera y marco) · Red laser cold plate, clamp and bracket */
  cold7(g) {
    placaLaser(grupo(g, [-19, 258, -116], [0, 0, 0]), '7', '#e0451c', 'c2');
    tubo(
      g,
      [
        [8, 280, -134],
        [26, 288, -138],
        [40, 300, -120],
        [36, 310, -90]
      ],
      1.4,
      materiales.wB
    );
    tornillos(
      g,
      'corto',
      [
        [13, 280, -135],
        [4, 284, -104],
        [-56, 275, -150],
        [18, 275, -150],
        [-56, 275, -98],
        [18, 275, -98]
      ],
      [0, 1, 0]
    );
  },

  /** Elemento Peltier de la láser roja 7 · Peltier element */
  peltier7(g) {
    placaLaser(grupo(g, [-19, 258, -116], [0, 0, 0]), '7', '#e0451c', 't');
  },

  /** Placa láser roja 7 · Red laser plate 7 */
  plate7(g) {
    placaLaser(grupo(g, [-19, 258, -116], [0, 0, 0]), '7', '#e0451c', 'p');
    dibujarTarjeta(g, 'plate7');
  }
};
