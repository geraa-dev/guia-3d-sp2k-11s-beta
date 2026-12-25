/*
  Cómo se dibuja cada pieza de "Óptica".

  Cada función recibe el grupo vacío de la pieza (g) y le agrega sus formas.
  Las medidas son milímetros del proyector (ver modelo/medidas.js).
*/

import { ESCALA, ESPEJO_Z, LENTE_X, LENTE_Y, TUBO_X, TUBO_Y } from '../medidas.js';
import { materiales, matNumero } from '../materiales.js';
import {
  anillo,
  anilloY,
  caja,
  cilindro,
  etiqueta,
  grupo,
  grupoOrientado,
  laminaInclinada,
  losaEntre,
  marcoHueco,
  placaFrontal,
  placaLateral,
  rectangulo,
  rectanguloRedondo,
  torneado,
  tubo
} from '../geometria.js';
import { tornillos } from '../tornillos.js';
import { calcomania, lenteDelTubo, manguera, tarjetaSatelite } from '../accesorios.js';
import { dibujarTarjeta } from '../tarjetas/tarjeta.js';

export const optica = {
  /** Procesador de luz (motor DLP) · Light processor */
  lightProcessor(g) {
    // Marco del frente con la salida de ocho lados, el soporte y la entrada de luz.
    {
      const o = [];
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        o.push([LENTE_X + 44 * Math.cos(a), LENTE_Y + 44 * Math.sin(a)]);
      }
      placaFrontal(g, rectanguloRedondo(76, 196, 186, 316, 6), [{ poly: o }], 8, 316, materiales.metalOscuro);
      placaFrontal(g, rectanguloRedondo(84, 204, 178, 308, 4), [{ poly: o }], 4, 324, materiales.acero);
    }
    [
      [82, 202],
      [180, 202],
      [82, 310],
      [180, 310]
    ].forEach(([x, y]) => cilindro(g, 5, 60, 'z', x, y, 288, materiales.metalOscuro, 14));
    caja(g, 80, 182, 196, 202, 176, 316, materiales.metalOscuro);
    caja(g, 70, 190, 190, 196, 250, 310, materiales.fundicionOscura);

    // Prisma TIR: la luz entra en diagonal desde el tubo.
    {
      const q = grupo(g, [LENTE_X, LENTE_Y, ESPEJO_Z], [0, 0, 45]);
      caja(q, -34, 34, -46, 34, -26, 26, materiales.prisma);
      losaEntre(q, rectangulo(-42, -34, 42, 34), [[-31, -24, 31, 24]], -52, -47, materiales.metalOscuro);
      caja(q, -31, 31, -48.5, -47, -24, 24, materiales.vidrio);
    }

    // Prisma de color con los tres DMD.
    const BL = grupo(g, [LENTE_X, LENTE_Y, 205], [0, 0, -26.7]);
    caja(BL, -35, 35, -42, 42, -42, 44, materiales.prisma);
    [
      [0, 1],
      [0, -1]
    ].forEach(([, s]) => {
      const q = grupo(BL, [0, 0, 0], [0, 0, s * 24]);
      caja(q, -34, 34, -0.5, 0.5, -40, 40, materiales.lenteVerdoso);
    });
    [1, -1].forEach(s => {
      caja(BL, -36, 36, Math.min(s * 44, s * 50), Math.max(s * 44, s * 50), -32, 32, materiales.metalOscuro);
      caja(BL, -25, 25, Math.min(s * 50, s * 54), Math.max(s * 50, s * 54), -20, 20, materiales.laton);
      caja(BL, -44, 44, Math.min(s * 54, s * 57), Math.max(s * 54, s * 57), -34, 38, materiales.acero);
      [
        [-40, -30],
        [40, -30],
        [-40, 34],
        [40, 34]
      ].forEach(([x, z]) => cilindro(BL, 3.2, 22, 'y', x, s * 54, z, materiales.acero, 10));
    });
    caja(BL, -32, 32, -36, 36, -50, -44, materiales.metalOscuro);
    caja(BL, -20, 20, -25, 25, -54, -50, materiales.laton);
    caja(BL, -38, 38, -44, 44, -57, -54, materiales.acero);

    // Tarjetas de los DMD: azul arriba, rojo abajo y verde atrás.
    tarjetaSatelite(grupo(BL, [0, 66, 0]));
    tarjetaSatelite(grupo(BL, [0, -66, 0], [0, 0, 180]), 1);
    tarjetaSatelite(grupo(BL, [0, 0, -68], [-90, 0, 0]), 2);

    // Dos soportes negros a los lados (tornillos A y B arriba) y los postes hexagonales.
    [
      [222, 250],
      [166, 196]
    ].forEach(([a, b], i) => {
      placaLateral(
        g,
        [
          [a, 186],
          [b, 186],
          [b, 300],
          [b - 6, 330],
          [a + 6, 330],
          [a, 300],
          [a, 186]
        ],
        [[a + 9, 214, b - 9, 262]],
        5,
        58 - i * 6,
        materiales.negro
      );
      [
        [a + 7, 206],
        [b - 7, 206],
        [a + 7, 280],
        [b - 7, 280]
      ].forEach(([z, y]) => cilindro(g, 3.6, 6, 'x', 50 - i * 6, y, z, materiales.acero, 6));
    });
    placaLateral(g, rectangulo(196, 196, 222, 310), [], 3, 60, materiales.acero);
    caja(g, 50, 84, 190, 196, 166, 250, materiales.metalOscuro);
    [
      [58, 184],
      [58, 238]
    ].forEach(([x, z]) => caja(g, x - 14, x + 20, 326, 331, z - 10, z + 10, materiales.negro));

    // Perillas de convergencia 1 a 3 (azules) y 4 a 6 (verdes). La 2, 3, 5 y 6 van alargadas.
    [
      ['1', '#2f8fd0', 94, 366, 196],
      ['2', '#2f8fd0', 224, 374, 300],
      ['3', '#2f8fd0', 210, 386, 322],
      ['4', '#1f8f4d', 56, 346, 150],
      ['5', '#1f8f4d', -26, 342, 84],
      ['6', '#1f8f4d', -14, 330, 76]
    ].forEach(([t, c, x, y, z]) => {
      calcomania(g, t, c, x, y, z, 11);
      cilindro(g, 10, 4, 'y', x, y - 3, z, materiales.acero, 28);
      cilindro(g, 5, 8, 'y', x, y - 8, z, materiales.acero, 14);
    });
    tubo(
      g,
      [
        [224, 362, 300],
        [222, 340, 290],
        [206, 312, 270],
        [182, 292, 240]
      ],
      3.4,
      materiales.plasticoAbrazadera
    );
    tubo(
      g,
      [
        [210, 374, 322],
        [208, 346, 312],
        [194, 316, 286],
        [176, 300, 250]
      ],
      3.4,
      materiales.plasticoAbrazadera
    );
    tubo(
      g,
      [
        [94, 354, 196],
        [96, 338, 200]
      ],
      3.4,
      materiales.plasticoAbrazadera
    );
    tubo(
      g,
      [
        [56, 334, 150],
        [66, 304, 152]
      ],
      3.4,
      materiales.plasticoAbrazadera
    );
    tubo(
      g,
      [
        [-26, 330, 84],
        [-20, 290, 92],
        [20, 250, 120],
        [72, 236, 140]
      ],
      3.4,
      materiales.plasticoAbrazadera
    );
    tubo(
      g,
      [
        [-14, 318, 76],
        [-6, 270, 86],
        [30, 226, 118],
        [76, 214, 140]
      ],
      3.4,
      materiales.plasticoAbrazadera
    );

    // Circuito de enfriamiento: entra y sale por las dos muescas de la esquina de atrás.
    manguera(
      g,
      [
        [142, 342, 180],
        [110, 366, 150],
        [60, 378, 122],
        [8, 378, 106],
        [-48, 368, 102],
        [-74, 360, 90],
        [-78, 356, 66],
        [-58, 352, 44],
        [-26, 350, 30],
        [-9, 350, 16]
      ],
      9,
      [[140, 342, 180, 'x']]
    );
    manguera(
      g,
      [
        [176, 326, 166],
        [164, 352, 128],
        [110, 374, 92],
        [40, 378, 74],
        [-48, 368, 70],
        [-78, 356, 60],
        [-88, 342, 44],
        [-82, 333, 24]
      ],
      9,
      [[176, 328, 166, 'y']]
    );
    cilindro(g, 12.5, 10, 'z', -81, 332, 22, materiales.conexionGris, 24);
    cilindro(g, 12.5, 10, 'z', -9, 350, 8, materiales.conexionGris, 24);
    cilindro(g, 14, 5, 'z', -9, 350, 14, materiales.magenta, 24);
    cilindro(g, 14, 5, 'z', -82, 333, 28, materiales.wB, 24);
    manguera(
      g,
      [
        [120, 350, 176],
        [84, 372, 150],
        [36, 362, 130],
        [14, 310, 122],
        [22, 236, 126],
        [60, 186, 150],
        [84, 170, 184]
      ],
      8
    );
    manguera(
      g,
      [
        [150, 232, 118],
        [120, 206, 96],
        [70, 190, 100],
        [56, 176, 150],
        [76, 164, 190]
      ],
      8
    );
    manguera(
      g,
      [
        [170, 316, 160],
        [186, 290, 130],
        [180, 250, 112],
        [160, 240, 116]
      ],
      8
    );

    // Cables de los sensores de temperatura, con sus tres conectores arriba.
    [
      [150, 338, 170],
      [128, 280, 120],
      [70, 186, 186]
    ].forEach(([x, y, z], i) => {
      tubo(
        g,
        [
          [x, y, z],
          [x * 0.7 + 20, y + 20, z - 20],
          [64, 360 - i * 5, 142],
          [56, 358 - i * 4, 142 + i * 14]
        ],
        1.3,
        materiales.wO
      );
      tubo(
        g,
        [
          [x + 2, y + 2, z],
          [x * 0.7 + 23, y + 22, z - 18],
          [66, 361 - i * 5, 143],
          [57, 359 - i * 4, 143 + i * 14]
        ],
        1.3,
        materiales.wO
      );
    });
    [
      ['A', 58, 184],
      ['B', 58, 238]
    ].forEach(([t, x, z]) => etiqueta(g, matNumero(t, '#222'), 7, 7, x + 16, 331.6, z, '+y'));
    tornillos(
      g,
      'tornillo',
      [
        [52, 331, 184],
        [52, 331, 238]
      ],
      [0, 1, 0]
    );
    tornillos(g, 'cautivo', [[196, 196, 262]], [0, 1, 0]);
    cilindro(g, 9, 4, 'y', 196, 198, 262, materiales.plasticoBlanco, 24);
  },

  /** Tapas de las ranuras de ajuste (2) · Adjustment slot covers */
  slotCovers(g) {
    [
      [185, 246],
      [60, 103]
    ].forEach(([a, b]) => {
      const c = (a + b) / 2;
      placaLateral(
        g,
        [
          [a, 134],
          [c - 7, 134],
          [c - 7, 131],
          [c + 7, 131],
          [c + 7, 134],
          [b, 134],
          [b, 184],
          [c + 7, 184],
          [c + 7, 187],
          [c - 7, 187],
          [c - 7, 184],
          [a, 184],
          [a, 134]
        ],
        [],
        2,
        273.4,
        materiales.galvanizado
      );
      [144, 174].forEach(y => cilindro(g, 5, 1.4, 'x', 274, y, c, materiales.acero, 6));
    });
    tornillos(
      g,
      'corto',
      [
        [273.4, 144, 215.5],
        [273.4, 174, 215.5],
        [273.4, 144, 81.5],
        [273.4, 174, 81.5]
      ],
      [1, 0, 0]
    );
  },

  /** Sensor de luz (CLO) · Light sensor */
  lightSensor(g) {
    dibujarTarjeta(g, 'lightSensor');
    caja(g, 275, 277, 226, 240, 280, 292, materiales.negro);
    caja(g, 277, 277.2, 230, 236, 283, 289, materiales.metalOscuro);
    caja(g, 275, 276.6, 217, 224, 262, 270, materiales.negro);
    cilindro(g, 5, 3, 'x', 266, 228, 282, materiales.negro, 16);
  },

  /** Cubierta del tubo de luz (con espejo de pliegue) · Light pipe cover */
  lightPipeCover(g) {
    placaLateral(
      g,
      [
        [-72, 110],
        [140, 110],
        [140, 100],
        [212, 100],
        [331, 221],
        [331, 251],
        [182, 251],
        [124, 208],
        [-72, 206],
        [-72, 110]
      ],
      [
        [66, 142, 98, 176],
        [196, 142, 232, 176],
        [158, 130, 182, 188]
      ],
      3,
      271,
      materiales.aluminio
    );

    // Placa con el orificio, que entra por la cubierta.
    placaLateral(g, rectangulo(155, 117, 186, 198), [], 2, 273, materiales.amarilloClaro);
    placaFrontal(
      g,
      rectangulo(186, 116, 268, 199),
      [{ x: TUBO_X, y: TUBO_Y, r: 33 }],
      2,
      168,
      materiales.amarilloClaro
    );
    [
      [170, 186],
      [170, 132]
    ].forEach(([z, y]) => {
      cilindro(g, 4, 2, 'x', 274, y - 8, z, materiales.acero, 12);
      cilindro(g, 2.6, 1, 'x', 273.6, y + 4, z, materiales.metalOscuro, 12);
    });

    // Ceja doblada que carga el espejo de pliegue.
    laminaInclinada(
      g,
      [
        [271, 221, 331],
        [271, 100, 210],
        [190, 100, 291],
        [190, 147, 338],
        [264, 221, 338]
      ],
      [-0.577, 0.577, -0.577],
      2.5,
      materiales.aluminio
    );
    tornillos(
      g,
      'corto',
      [
        [271, 116, -64],
        [271, 200, -64],
        [271, 116, 24],
        [271, 200, 24],
        [271, 117, 134],
        [271, 199, 132],
        [271, 104, 206],
        [271, 242, 190],
        [271, 243, 324],
        [271, 204, 322]
      ],
      [1, 0, 0]
    );
  },

  /** Espejo de pliegue · Fold mirror */
  foldMirror(g) {
    const q = grupoOrientado(g, [TUBO_X, TUBO_Y, ESPEJO_Z], [-0.577, 0.577, -0.577], [0, 0.7071, 0.7071]);
    const oc = (a, b, c) => [
      [-a, -b + c],
      [-a + c, -b],
      [a - c, -b],
      [a, -b + c],
      [a, b - c],
      [a - c, b],
      [-a + c, b],
      [-a, b - c],
      [-a, -b + c]
    ];
    losaEntre(q, oc(41, 44, 18), [], -5, 0, materiales.espejo);
    losaEntre(q, oc(43, 46, 19), [], -10, -5, materiales.metalOscuro);
    [
      [-30, -30],
      [30, -30],
      [0, 34]
    ].forEach(([x, z]) => {
      cilindro(q, 2.6, 26, 'y', x, -22, z, materiales.acero, 12);
      [-11.6, -14.4].forEach(y => cilindro(q, 5.5, 2.4, 'y', x, y, z, materiales.plasticoBlanco, 18));
      for (let t = 0; t < 4; t++) {
        anillo(q, 4.6, 0.7, 'y', x, -17 - t * 1.6, z, materiales.acero);
      }
    });
    tornillos(
      g,
      'tuerca',
      [
        [-30, -30],
        [30, -30],
        [0, 34]
      ].flatMap(([x, z]) =>
        // Dos tuercas por poste, una sobre otra
        [-26, -32.5].map(y => {
          const lugar = new THREE.Vector3(x * ESCALA, y * ESCALA, z * ESCALA)
            .applyQuaternion(q.quaternion)
            .add(q.position);
          return [lugar.x / ESCALA, lugar.y / ESCALA, lugar.z / ESCALA];
        })
      ),
      [0.577, -0.577, 0.577]
    );
  },

  /** Lente 2 del tubo de luz · Light pipe lens 2 */
  lens2(g) {
    lenteDelTubo(g, 128, materiales.vidrio, 0);
  },

  /** Lente 3 del tubo de luz (zoom) · Light pipe lens 3 (zoom) */
  lens3(g) {
    lenteDelTubo(g, 205, materiales.vidrio, 1);
  },

  /** Lente 4 del tubo de luz · Light pipe lens 4 */
  lens4(g) {
    const q = grupo(g, [TUBO_X, TUBO_Y, ESPEJO_Z], [0, 0, 45]);
    losaEntre(q, rectanguloRedondo(-42, -42, 42, 42, 10), [{ x: 0, y: 0, r: 33 }], 27, 32, materiales.fundicionOscura);
    for (let i = 0; i < 4; i++) {
      caja(q, -40, -34, 25, 27, -24 + i * 14, -20 + i * 14, materiales.fundicionOscura);
    }
    anilloY(q, 33.5, 2, 26.5, materiales.verde);
    cilindro(q, 33, 6, 'y', 0, 30, 0, materiales.vidrio, 44);
    caja(q, 38, 50, 27, 32, -6, 6, materiales.fundicionOscura);
    const c = 0.7071;
    tornillos(
      g,
      'corto',
      [
        [-35, -35],
        [35, -35],
        [-35, 35],
        [35, 35]
      ].map(([x, z]) => [TUBO_X + c * x - c * 26.5, TUBO_Y + c * x + c * 26.5, ESPEJO_Z + z]),
      [c, -c, 0]
    );
  },

  /** Tapa de acceso al filtro notch · Notch filter access plate */
  notchCover(g) {
    placaLateral(g, rectangulo(236, 251, 330, 263.5), [], 1.6, 270.8, materiales.galvanizado);
    caja(g, 233, 270.8, 262, 263.6, 236, 330, materiales.galvanizado);
    [
      [262, 300],
      [262, 258]
    ].forEach(([x, z]) => cilindro(g, 2.4, 0.8, 'y', x, 263.8, z, materiales.metalOscuro, 10));
    caja(g, 240, 252, 263.6, 264.6, 276, 290, materiales.galvanizadoOscuro);
    tornillos(
      g,
      'corto',
      [
        [270.8, 257, 307],
        [270.8, 257, 255]
      ],
      [1, 0, 0]
    );
  },

  /** Filtro notch · Notch filter */
  notchFilter(g) {
    const q = grupo(g, [TUBO_X, TUBO_Y, ESPEJO_Z], [0, 0, 45]);
    caja(
      q,
      -34,
      56,
      42,
      43.4,
      -32,
      32,
      new THREE.MeshPhysicalMaterial({
        color: 0x7fe0a0,
        metalness: 0.1,
        roughness: 0.04,
        transparent: true,
        opacity: 0.45,
        clearcoat: 1
      })
    );
    losaEntre(
      q,
      [
        [-40, -36],
        [80, -36],
        [80, -14],
        [88, -14],
        [88, 14],
        [80, 14],
        [80, 36],
        [-40, 36],
        [-40, -36]
      ],
      [[-32, -30, 54, 30]],
      40.4,
      42,
      materiales.acero
    );
    {
      const e = grupo(q, [86, 41, 0]);
      caja(e, 0, 2, -10, 12, -17, 17, materiales.acero);
      cilindro(e, 8, 8, 'x', 7, 2, 0, materiales.metalOscuro, 24);
      cilindro(e, 5.5, 1.4, 'x', 11.6, 2, 0, materiales.acero, 20);
      caja(e, 10.8, 12.6, 1.2, 2.8, -5, 5, materiales.negro);
      cilindro(e, 4, 1, 'x', 2.4, 8, 12, materiales.verde, 18);
      caja(e, 2, 2.6, -9, -6, -5, 5, materiales.negro);
    }
  },

  /** Ensamble de varilla integradora · Rod assembly */
  rodAssembly(g) {
    const y = TUBO_Y;
    const x = TUBO_X;

    // Soporte cuadrado al frente y redondo atrás.
    marcoHueco(g, x - 38, x + 38, y - 38, y + 38, 54, 108, 7, materiales.fundicion);
    marcoHueco(g, x - 38, x + 38, y - 38, y + 38, 54, 60, 16, materiales.fundicion);
    marcoHueco(g, x - 38, x + 38, y - 38, y + 38, 102, 108, 14, materiales.fundicion);
    [-1, 1].forEach(b => caja(g, x + 30, x + 44, y + b * 32 - 7, y + b * 32 + 7, 92, 108, materiales.fundicion));
    caja(g, x + 38, x + 40, y - 20, y + 20, 64, 100, materiales.metalOscuro);
    caja(g, x + 40, x + 41, y - 14, y + 14, 78, 84, materiales.negro);
    torneado(
      g,
      [
        [20, 0],
        [30, 0],
        [30, 14],
        [20, 14],
        [20, 0]
      ],
      'z',
      x,
      y,
      -58,
      materiales.fundicion
    );
    [1, -1].forEach(b => {
      caja(g, x + 20, x + 42, y + b * 26 - 6, y + b * 26 + 6, -58, -44, materiales.fundicion);
      caja(g, x - 42, x - 26, y + b * 10 - 5, y + b * 10 + 5, -58, -44, materiales.fundicion);
    });
    tornillos(
      g,
      'tornillo',
      [
        [x + 44, y + 32, 100],
        [x + 44, y - 32, 100],
        [x + 42, y + 26, -51],
        [x + 42, y - 26, -51]
      ],
      [1, 0, 0]
    );
  },

  /** Varilla integradora · Integration rod */
  intRod(g) {
    const y = TUBO_Y;
    const x = TUBO_X;
    const o = materiales.naranja;
    cilindro(g, 24, 38, 'z', x, y, 88, o, 36);
    cilindro(g, 17, 4, 'z', x, y, 109, materiales.metalOscuro, 30);
    cilindro(g, 12, 2, 'z', x, y, 111.5, materiales.vidrio, 30);
    cilindro(g, 19, 16, 'z', x, y, -51, o, 30);
    [
      [-13, -10],
      [10, 13]
    ].forEach(([a, b]) => {
      caja(g, x + a, x + b, y - 13, y + 13, -44, 70, o);
    });
    caja(g, x - 13, x + 13, y - 13, y - 10, -44, 70, o);
    [-20, 14, 48].forEach(z => caja(g, x - 13, x + 13, y + 10, y + 13, z - 6, z + 6, o));
    caja(g, x - 8, x + 8, y - 8, y + 8, -59, 72, materiales.vidrioBarra);
    cilindro(g, 4, 8, 'x', x + 27, y + 2, 84, materiales.verde, 14);
    [
      [x + 30, y + 12, 72],
      [x + 30, y - 12, 98],
      [x + 24, y + 10, -51]
    ].forEach(p => {
      cilindro(g, 3, 6, 'x', p[0], p[1], p[2], materiales.negro, 10);
      cilindro(g, 1.4, 1, 'x', p[0] + 3.2, p[1], p[2], materiales.metalOscuro, 6);
    });
  },

  /** Portalente motorizado · Lens holder */
  lensHolder(g) {
    const q = grupo(g, [0, LENTE_Y - 250, 13]);
    const Y = 250;
    placaFrontal(
      q,
      rectanguloRedondo(6, 118, 256, 376, 12),
      [{ x: LENTE_X, y: Y, r: 64 }],
      12,
      354,
      materiales.metalOscuro
    );
    for (let i = 0; i < 7; i++) {
      caja(q, 8, 32, 136 + i * 34, 140 + i * 34, 366, 374, materiales.metalOscuro);
      caja(q, 230, 254, 136 + i * 34, 140 + i * 34, 366, 374, materiales.metalOscuro);
    }
    for (let i = 0; i < 6; i++) {
      caja(q, 40 + i * 34, 44 + i * 34, 120, 142, 366, 374, materiales.metalOscuro);
      caja(q, 40 + i * 34, 44 + i * 34, 354, 374, 366, 374, materiales.metalOscuro);
    }
    placaFrontal(q, rectangulo(24, 146, 238, 352), [{ x: LENTE_X, y: Y, r: 62 }], 8, 368, materiales.negro);
    {
      const s = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        s.push([LENTE_X + 98 * Math.cos(a), Y + 98 * Math.sin(a)]);
      }
      placaFrontal(q, s, [{ x: LENTE_X, y: Y, r: 54 }], 6, 382, materiales.plasticoBrillante);
      placaFrontal(
        q,
        s.map(([x, y]) => [LENTE_X + (x - LENTE_X) * 0.93, Y + (y - Y) * 0.93]),
        [{ x: LENTE_X, y: Y, r: 56 }],
        2,
        388,
        materiales.negro
      );
    }
    for (let i = 0; i < 5; i++) {
      anillo(q, 53 - i * 0.6, 1, 'z', LENTE_X, Y, 370 + i * 4, materiales.metalOscuro);
    }
    anillo(q, 55, 2.6, 'z', LENTE_X, Y, 390, materiales.aluminio);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      cilindro(q, 2, 3, 'z', LENTE_X + 78 * Math.cos(a), Y + 78 * Math.sin(a), 390, materiales.metalOscuro, 10);
    }

    // Tornillos Scheimpflug: seguros A, B y C (8 mm) con el ajuste de 5 mm al centro.
    [
      ['A', LENTE_X - 60, Y + 60],
      ['B', LENTE_X + 66, Y + 50],
      ['C', LENTE_X - 20, Y - 80]
    ].forEach(([t, x, y]) => {
      cilindro(q, 13, 8, 'z', x, y, 392, materiales.metalOscuro, 28);
      cilindro(q, 9, 7, 'z', x, y, 398, materiales.acero, 6);
      cilindro(q, 5, 1, 'z', x, y, 402, materiales.metalOscuro, 6);
      cilindro(q, 2.6, 2, 'z', x, y, 402.4, materiales.acero, 12);
      etiqueta(q, matNumero(t, '#222'), 8, 8, x + 17, y + 11, 390.8, '+z');
    });
    caja(q, LENTE_X - 54, LENTE_X - 16, Y + 64, Y + 80, 386, 399, materiales.negro);
    caja(q, LENTE_X - 50, LENTE_X - 20, Y + 68, Y + 77, 399, 400, materiales.laton);
    for (let i = 0; i < 7; i++) {
      cilindro(q, 1, 3, 'z', LENTE_X - 47 + i * 4, Y + 72.5, 401, materiales.acero, 8);
    }

    // Palanca del seguro.
    caja(q, LENTE_X + 48, LENTE_X + 86, Y + 12, Y + 26, 390, 400, materiales.aluminio);
    cilindro(q, 8, 30, 'x', LENTE_X + 78, Y + 19, 402, materiales.aluminio, 24);
    cilindro(q, 9, 5, 'x', LENTE_X + 94, Y + 19, 402, materiales.negro, 24);
    caja(q, LENTE_X + 34, LENTE_X + 68, Y - 70, Y - 54, 390, 394, materiales.metalOscuro);
    cilindro(q, 4, 3, 'z', LENTE_X + 42, Y - 62, 395, materiales.acero, 12);
    cilindro(q, 4, 3, 'z', LENTE_X + 60, Y - 62, 395, materiales.acero, 12);

    // Motores del lente: X a la izquierda, Y abajo; y las barras guía.
    caja(q, 254, 284, 242, 288, 358, 398, materiales.metalOscuro);
    cilindro(q, 17, 28, 'z', 269, 266, 411, materiales.negro, 28);
    cilindro(q, 7, 4, 'z', 269, 266, 427, materiales.metalOscuro, 20);
    cilindro(q, 5, 64, 'y', 262, 212, 372, materiales.acero, 16);
    caja(q, 252, 274, 176, 190, 362, 382, materiales.fundicionOscura);
    caja(q, 252, 274, 236, 246, 362, 382, materiales.fundicionOscura);
    caja(q, 84, 142, 104, 140, 358, 398, materiales.metalOscuro);
    cilindro(q, 15, 38, 'x', 162, 122, 378, materiales.negro, 28);
    cilindro(q, 5, 70, 'x', 206, 116, 370, materiales.acero, 16);
    caja(q, 60, 82, 108, 128, 362, 382, materiales.fundicionOscura);

    tornillos(
      g,
      'tornillo',
      [
        [16, 138, 379],
        [246, 138, 379],
        [16, 370, 379],
        [246, 370, 379]
      ],
      [0, 0, 1]
    );
  },

  /** Lente de proyección · Projection lens */
  lens(g) {
    const y = LENTE_Y;
    torneado(
      g,
      [
        [0, 0],
        [50, 0],
        [50, 40],
        [74, 42],
        [78, 48],
        [78, 86],
        [72, 92],
        [62, 94],
        [62, 100],
        [0, 100]
      ],
      'z',
      LENTE_X,
      y,
      368,
      materiales.plasticoNegro
    );
    caja(g, LENTE_X - 46, LENTE_X + 46, y + 60, y + 84, 412, 452, materiales.plasticoNegro);
    {
      const q = grupo(g, [LENTE_X - 34, y + 70, 432], [0, 0, 45]);
      caja(q, -9, 9, -20, 20, -19.6, 19.6, materiales.plasticoNegro);
    }
    {
      const q = grupo(g, [LENTE_X + 34, y + 70, 432], [0, 0, -45]);
      caja(q, -9, 9, -20, 20, -19.6, 19.6, materiales.plasticoNegro);
    }
    etiqueta(g, materiales.etiquetaModelo, 34, 15, LENTE_X + 8, y + 84.6, 434, '+y');
    etiqueta(g, materiales.codigoBarras, 18, 18, LENTE_X - 26, y + 84.6, 434, '+y');
    cilindro(g, 60, 10, 'z', LENTE_X, y, 467, materiales.negro, 72);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const q = grupo(g, [LENTE_X + 61 * Math.cos(a), y + 61 * Math.sin(a), 467], [0, 0, (a * 180) / Math.PI]);
      caja(q, -2, 2, -1.3, 1.3, -5, 5, materiales.negro);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      cilindro(g, 2, 2, 'z', LENTE_X + 53 * Math.cos(a), y + 53 * Math.sin(a), 472.6, materiales.metalOscuro, 10);
    }
    torneado(
      g,
      [
        [0, 0],
        [47, 0],
        [47, 28],
        [45, 30],
        [45, 56],
        [47, 58],
        [47, 82],
        [43, 92],
        [40.5, 92],
        [40, 84],
        [0, 80]
      ],
      'z',
      LENTE_X,
      y,
      470,
      materiales.plasticoBrillante
    );
    anillo(g, 46.8, 1.2, 'z', LENTE_X, y, 524, materiales.plasticoRojo);
    cilindro(g, 47.5, 18, 'z', LENTE_X, y, 542, materiales.moleteado, 72);
    cilindro(g, 39.5, 2, 'z', LENTE_X, y, 552, materiales.vidrio, 56);
    anillo(g, 40.6, 1.4, 'z', LENTE_X, y, 556, materiales.acero);
    cilindro(g, 30, 2, 'z', LENTE_X, y, 540, materiales.lenteVerdoso, 44);
    caja(g, LENTE_X - 9, LENTE_X + 9, y + 50, y + 58, 372, 380, materiales.metalOscuro);
    caja(g, LENTE_X - 52, LENTE_X - 20, y + 44, y + 54, 404, 410, materiales.laton);
  }
};
