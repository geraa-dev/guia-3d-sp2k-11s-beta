/*
  Cómo se dibuja cada pieza de "Enfriamiento".

  Cada función recibe el grupo vacío de la pieza (g) y le agrega sus formas.
  Las medidas son milímetros del proyector (ver modelo/medidas.js).
*/

import { ESCALA } from '../medidas.js';
import { texRadiador } from '../texturas.js';
import { materiales, materialEstandar } from '../materiales.js';
import {
  anillo,
  caja,
  cilindro,
  etiqueta,
  grupo,
  losa,
  losaEntre,
  placaFrontal,
  placaLateral,
  rectangulo,
  rectanguloRedondo,
  tubo
} from '../geometria.js';
import { tornillos } from '../tornillos.js';
import {
  cablesSueltos,
  contornoTapaLp,
  manguera,
  rejillaX,
  rejillaZ,
  ventilador,
  ventiladorLp
} from '../accesorios.js';

export const enfriamiento = {
  /** Ventiladores del compartimento SMPS (2) · SMPS compartment fans */
  smpsFans(g) {
    caja(g, -280, -214, 222, 226, 6, 36, materiales.galvanizado);
    caja(g, -280, -214, 356, 360, 6, 36, materiales.galvanizado);
    caja(g, -280, -277, 222, 360, 6, 8, materiales.galvanizado);
    ventilador(g, 62, [-246, 325, 21], 'z', 25, false);
    ventilador(g, 62, [-246, 258, 21], 'z', 25, false);
    rejillaZ(g, -246, 325, 7, 28, -1);
    rejillaZ(g, -246, 258, 7, 28, -1);
    placaFrontal(g, rectangulo(-279, 226, -213, 356), [[-275, 230, -217, 352]], 22, 34, materiales.negro);
    cablesSueltos(
      g,
      [
        [-215, 300, 22],
        [-200, 320, 30],
        [-180, 330, 40]
      ],
      ['wR', 'wK', 'wY'],
      2
    );
  },

  /** Ventiladores del LDM (2) · LDM fans */
  ldmFans(g) {
    [165, 262].forEach(y => {
      ventilador(g, 92, [-166, y, -10], 'z', 25, false);
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1]
      ].forEach(([a, b]) => cilindro(g, 2.6, 34, 'z', -166 + a * 41, y + b * 41, -10, materiales.plasticoBlanco, 8));
    });
    cablesSueltos(
      g,
      [
        [-128, 300, -18],
        [-124, 312, -30],
        [-150, 310, -60],
        [-200, 300, -70]
      ],
      ['wR', 'wK', 'wY', 'wB'],
      2
    );
  },

  /** Ventiladores del enfriador (5, 6, 7 y 8) · Cooler assembly fans */
  rpcFans(g) {
    placaFrontal(g, rectangulo(-84, 146, 248, 384), [{ x: 12, y: 190, r: 0.1 }], 2, -392, materiales.negro);
    [
      [2, 204],
      [162, 204],
      [2, 326],
      [162, 326]
    ].forEach(([x, y]) => ventilador(g, 118, [x, y, -374], 'z', 32, false));
    caja(g, -84, 248, 144, 148, -392, -356, materiales.negro);
    caja(g, -84, 248, 382, 386, -392, -356, materiales.negro);
    caja(g, 80, 84, 146, 384, -392, -356, materiales.negro);
    caja(g, -84, 248, 263, 267, -392, -356, materiales.negro);
    tornillos(
      g,
      'tornillo',
      [
        [-76, 378, -356],
        [82, 378, -356],
        [240, 378, -356],
        [-76, 152, -356],
        [82, 152, -356],
        [240, 152, -356]
      ],
      [0, 0, 1]
    );
  },

  /** Ensamble enfriador con bomba (RPC) · Cooler assembly (Radiator, Pump, Compensator) */
  rpc(g) {
    const m = materialEstandar({ map: texRadiador, metalness: 0.4, roughness: 0.6 });
    caja(g, -70, 250, 90, 378, -416, -396, m);
    for (let i = 0; i < 27; i++) {
      caja(g, -72, 252, 91 + i * 11, 93 + i * 11, -418, -394, materiales.aluminio);
    }
    [262, -82].forEach(x => {
      cilindro(g, 12, 296, 'y', x, 234, -406, materiales.fundicion, 28);
      cilindro(g, 12.6, 8, 'y', x, 384, -406, materiales.fundicionOscura, 28);
      cilindro(g, 8, 10, 'y', x, 91, -406, materiales.fundicionOscura, 16);
      caja(g, x - 14, x + 14, 84, 88, -420, -392, materiales.galvanizado);
    });
    caja(g, -72, 252, 378, 382, -418, -392, materiales.galvanizado);
    caja(g, -72, 252, 86, 90, -418, -392, materiales.galvanizado);

    // Capucha negra, con el perfil de la foto de lado.
    const hood = [
      [-352, 392],
      [-342, 392],
      [-326, 346],
      [-286, 294],
      [-266, 184],
      [-262, 126],
      [-352, 126],
      [-352, 392]
    ];
    [-88, 248].forEach(x => placaLateral(g, hood, [], 4, x + 4, materiales.plasticoBrillante));
    const skin = (a, b) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const q = grupo(
        g,
        [80, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2],
        [(Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI, 0, 0]
      );
      caja(q, -168, 168, -L / 2, L / 2, -1.5, 1.5, materiales.plasticoBrillante);
      return q;
    };
    skin([-342, 392], [-326, 346]);
    {
      const q = skin([-326, 346], [-286, 294]);
      for (let i = 0; i < 6; i++) {
        caja(q, -150 + i * 60, -147 + i * 60, -30, 30, 1, 6, materiales.plasticoBrillante);
      }
    }
    {
      const q = skin([-286, 294], [-266, 184]);
      for (let i = 0; i < 6; i++) {
        caja(q, -150 + i * 60, -147 + i * 60, -54, 54, 1, 5, materiales.plasticoBrillante);
      }
    }
    skin([-266, 184], [-262, 126]);
    caja(g, -84, 248, 388, 392, -352, -342, materiales.plasticoBrillante);
    [
      [-60, 376],
      [40, 376],
      [150, 376],
      [230, 376]
    ].forEach(([x, y]) => {
      caja(g, x - 8, x + 8, y - 8, y + 10, -338, -330, materiales.negro);
      caja(g, x - 4, x + 4, y - 2, y + 4, -330, -327, materiales.plasticoBrillante);
    });
    etiqueta(g, materiales.codigoBarras, 26, 52, -10, 392.5, -347, '+y');
    caja(g, 234, 248, 288, 340, -300, -288, materiales.plasticoBrillante);
    [
      [250, 330, -306],
      [250, 214, -286]
    ].forEach(([x, y, z]) => {
      caja(g, x, x + 10, y - 5, y + 5, z - 9, z + 9, materiales.negro);
      cilindro(g, 2.2, 16, 'z', x + 8, y, z - 4, materiales.acero, 8);
    });

    // Fijación de arriba, con tornillo cautivo.
    caja(g, -20, 260, 392, 396, -420, -404, materiales.galvanizado);
    tornillos(
      g,
      'tornillo',
      [
        [44, 396, -412],
        [126, 396, -412]
      ],
      [0, 1, 0]
    );
    caja(g, 248, 264, 96, 124, -300, -262, materiales.negro);
    caja(g, 264, 266, 102, 118, -290, -272, materiales.metalOscuro);
    tornillos(g, 'cautivo', [[266, 112, -258]], [1, 0, 0]);

    // Bomba en su soporte.
    cilindro(g, 31, 54, 'x', 190, 342, -250, materiales.plasticoBrillante, 48);
    cilindro(g, 33.5, 6, 'x', 216, 342, -250, materiales.negro, 48);
    cilindro(g, 28, 5, 'x', 221, 342, -250, materiales.negro, 48);
    cilindro(g, 5, 4, 'x', 225, 342, -250, materiales.plasticoBrillante, 16);
    cilindro(g, 34, 18, 'x', 158, 342, -250, materiales.negro, 48);
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ].forEach(([a, b]) => {
      cilindro(g, 4, 62, 'x', 186, 342 + a * 26, -250 + b * 26, materiales.negro, 12);
      cilindro(g, 2.4, 4, 'x', 219, 342 + a * 26, -250 + b * 26, materiales.acero, 8);
    });
    {
      const s = new THREE.Mesh(
        new THREE.CylinderGeometry(31.5 * ESCALA, 31.5 * ESCALA, 34 * ESCALA, 24, 1, true, -0.4, 1.2),
        materiales.codigoBarras
      );
      s.rotation.set(0, 0, Math.PI / 2);
      s.position.set(194 * ESCALA, 342 * ESCALA, -250 * ESCALA);
      g.add(s);
    }
    caja(g, 140, 214, 296, 310, -300, -248, materiales.galvanizado);
    {
      const q = grupo(g, [178, 318, -296], [38, 0, 0]);
      caja(q, -36, 36, -24, 24, -2, 2, materiales.galvanizado);
      [
        [-26, 14],
        [26, 14],
        [-26, -14]
      ].forEach(([x, y]) => {
        cilindro(q, 5, 9, 'z', x, y, 5, materiales.negro, 14);
        cilindro(q, 3.4, 4, 'z', x, y, 11, materiales.acero, 8);
      });
    }
    cablesSueltos(
      g,
      [
        [226, 334, -246],
        [236, 350, -268],
        [190, 384, -280],
        [100, 384, -280],
        [10, 372, -272],
        [-48, 366, -264]
      ],
      ['wR', 'wK', 'wY', 'wB'],
      1.6,
      0.8
    );

    // Compensador: carcasa de fundición y cinco gomas.
    {
      const c = grupo(g, [40, 272, -236], [-12, 0, 0]);
      caja(c, -78, 78, -74, 74, -26, -22, materiales.galvanizado);
      placaFrontal(c, rectanguloRedondo(-72, -70, 72, 70, 8), [], 6, -22, materiales.fundicion);
      placaFrontal(c, rectanguloRedondo(-62, -58, 62, 58, 18), [], 36, -16, materiales.fundicion);
      placaFrontal(c, rectanguloRedondo(-54, -50, 54, 50, 16), [], 5, 20, materiales.fundicion);
      [
        [-20, 20],
        [16, 20],
        [-36, -12],
        [0, -12],
        [34, -12]
      ].forEach(([x, y]) => {
        cilindro(c, 12, 5, 'z', x, y, 26, materiales.negro, 28);
        anillo(c, 12, 1.4, 'z', x, y, 28, materiales.negro);
        caja(c, x - 1.6, x + 1.6, y - 6, y + 6, 28.2, 29.4, materiales.metalOscuro);
      });
      [
        [-67, -65],
        [67, -65],
        [-67, 65],
        [67, 65],
        [-67, 0],
        [67, 0]
      ].forEach(([x, y]) => {
        cilindro(c, 5, 6, 'z', x, y, -13, materiales.acero, 6);
        cilindro(c, 7, 1.5, 'z', x, y, -15, materiales.acero, 16);
      });
      for (let i = 0; i < 5; i++) {
        caja(c, -64, 64, -46 + i * 23, -43 + i * 23, -16, 8, materiales.fundicion);
      }
      etiqueta(c, materiales.codigoBarras, 20, 12, -34, 42, 26, '+z');
    }

    // Mangueras: T, vuelta, regreso del radiador y salida de la bomba.
    cilindro(g, 13, 26, 'x', 138, 346, -252, materiales.espuma, 24);
    cilindro(g, 9, 30, 'x', 104, 347, -255, materiales.cobre, 24);
    cilindro(g, 9, 20, 'z', 100, 347, -246, materiales.cobre, 20);
    [124, 88].forEach(x => {
      cilindro(g, 15, 10, 'x', x, 347, -254, materiales.plasticoAbrazadera, 24);
      caja(g, x - 5, x + 5, 360, 368, -258, -250, materiales.plasticoAbrazadera);
    });
    manguera(
      g,
      [
        [84, 347, -256],
        [34, 344, -264],
        [-20, 340, -262],
        [-62, 334, -244],
        [-86, 320, -262],
        [-96, 300, -310],
        [-90, 290, -392]
      ],
      10.5,
      [[-86, 290, -398, 'z']]
    );
    manguera(
      g,
      [
        [100, 347, -238],
        [82, 346, -198],
        [44, 346, -148],
        [0, 346, -128],
        [-40, 345, -134],
        [-68, 340, -166],
        [-80, 320, -196],
        [-78, 300, -206]
      ],
      10.5,
      [[-78, 298, -207, 'y']]
    );
    manguera(
      g,
      [
        [150, 356, -222],
        [128, 356, -196],
        [98, 354, -150],
        [54, 352, -116],
        [16, 351, -78],
        [-4, 350, -44]
      ],
      10.5,
      [[-7, 350, -38, 'z']]
    );
    cilindro(g, 12.5, 38, 'z', -9, 350, -14, materiales.conexionGris, 24);
    cilindro(g, 14.5, 12, 'z', -9, 350, -20, materiales.conexionGris, 24);
    cilindro(g, 14, 5, 'z', -9, 350, -32, materiales.magenta, 24);
    cablesSueltos(
      g,
      [
        [156, 384, -338],
        [60, 398, -350],
        [-40, 398, -350],
        [-88, 374, -336],
        [-110, 346, -292]
      ],
      ['wR', 'wO', 'wK', 'wR', 'wO', 'wK', 'wW'],
      4,
      1.5
    );
    [
      [190, 388, -336],
      [168, 394, -330],
      [-78, 386, -332],
      [-92, 374, -322]
    ].forEach(([x, y, z]) => caja(g, x - 8, x + 8, y - 6, y + 6, z - 7, z + 7, materiales.plasticoBlanco));
  },

  /** Cubierta gris del enfriador (entrada de aire) · Grey polypropylene cover */
  rpcGrey(g) {
    const m = materiales.espumaRigida;
    const y0 = 90;
    const y1 = 122;
    caja(g, -84, 248, y0, y1, -388, -356, m);
    caja(g, -84, 248, y0, y1, -216, -186, m);
    caja(g, -84, -54, y0, y1, -388, -186, m);
    caja(g, 218, 248, y0, y1, -388, -186, m);
    caja(g, 70, 94, y0, y1, -388, -186, m);
    caja(g, -88, 252, y0, y0 + 9, -392, -182, m);
    caja(g, -40, 54, y1, y1 + 3, -214, -190, m);
    caja(g, 110, 204, y1, y1 + 3, -214, -190, m);
    [
      [-84, -300],
      [248, -300]
    ].forEach(([x, z]) => {
      const s = x < 0 ? -1 : 1;
      caja(g, Math.min(x, x + s * 8), Math.max(x, x + s * 8), y1 - 14, y1 + 8, z - 16, z + 16, materiales.negro);
      caja(
        g,
        Math.min(x + s * 8, x + s * 10),
        Math.max(x + s * 8, x + s * 10),
        y1 - 6,
        y1 + 2,
        z - 9,
        z + 9,
        materiales.metalOscuro
      );
    });
    {
      const q = grupo(g, [82, 126, -300], [0, 24, 0]);
      caja(q, -34, 34, 0, 3, -3, 3, materiales.plasticoBlanco);
      caja(q, 30, 44, -3, 5, -4, 4, materiales.plasticoBlanco);
      cilindro(q, 2, 10, 'x', 50, 1, 0, materiales.acero, 8);
    }
    tubo(
      g,
      [
        [30, 126, -314],
        [0, 130, -330],
        [-50, 128, -340],
        [-84, 132, -352]
      ],
      1.4,
      materiales.plasticoAbrazadera
    );
  },

  /** Ensamble de enfriamiento DMD (Extra RF) · DMD cooling assembly */
  dmdCooling(g) {
    const m = materiales.plasticoBrillante;
    placaLateral(g, rectangulo(-186, 72, 52, 392), [{ x: -28, y: 300, r: 60 }], 4, 304, m);
    [
      [40, 1],
      [-68, 1],
      [-178, 1],
      [48, 0],
      [-175, 0]
    ].forEach(([z, t]) => {
      caja(g, 300, 313.5, t ? 374 : 62, t ? 394 : 82, z - 10, z + 10, materiales.negro);
    });
    caja(g, 304, 308, 72, 76, -186, 52, m);
    caja(g, 304, 308, 388, 392, -186, 52, m);
    caja(g, 304, 308, 72, 392, 48, 52, m);
    caja(g, 304, 308, 72, 392, -186, -182, m);
    caja(g, 304, 305.4, 72, 392, -108, -105, materiales.negro);
    placaLateral(
      g,
      rectanguloRedondo(-68, 132, -2, 190, 5),
      [{ poly: rectanguloRedondo(-63, 137, -7, 185, 4) }],
      3,
      307,
      materiales.negro
    );
    placaLateral(
      g,
      [
        [-104, 232],
        [-104, 300],
        [-108, 300],
        [-108, 308],
        [-142, 308],
        [-142, 300],
        [-146, 300],
        [-146, 280],
        [-142, 280],
        [-142, 262],
        [-146, 262],
        [-146, 232],
        [-104, 232]
      ],
      [],
      2,
      306.5,
      materiales.amarilloClaro
    );
    caja(g, 306, 307, 236, 239, -128, -121, materiales.metalOscuro);
    caja(g, 302, 308, 90, 118, -110, -18, materiales.negro);
    caja(g, 303.8, 304.6, 106, 113, 14, 30, materiales.plasticoBlanco);

    // Ducto de aire negro, redondeado arriba. El 11S no lleva radiador adentro.
    placaFrontal(
      g,
      [
        [196, 226],
        [298, 226],
        [298, 378],
        [240, 388],
        [212, 382],
        [196, 362],
        [196, 226]
      ],
      [],
      130,
      -82,
      m
    );
    cilindro(g, 17, 128, 'z', 216, 366, -17, materiales.plasticoBrillante, 28);
    caja(g, 195, 300, 300, 303, -83, 49, materiales.negro);
    caja(g, 206, 298, 240, 372, 46, 74, m);
    for (let i = 0; i < 6; i++) {
      caja(g, 298, 303, 246 + i * 24, 249 + i * 24, 46, 76, materiales.negro);
    }
    etiqueta(g, materiales.codigoBarras, 52, 26, 256, 386, -16, '+y');
    tornillos(
      g,
      'tornillo',
      [
        [313.5, 384, 40],
        [313.5, 384, -68],
        [313.5, 384, -178],
        [313.5, 72, 48],
        [313.5, 72, -175]
      ],
      [1, 0, 0]
    );
  },

  /** Ventilador 9 del ensamble de enfriamiento DMD · DMD cooling assembly fan */
  fan9(g) {
    ventilador(g, 124, [288, 300, -28], 'x', 26, false);
    rejillaX(g, 272, 300, -28, 58);
    cilindro(g, 9, 1.4, 'x', 301.6, 300, -28, materiales.metalOscuro, 28);
    cilindro(g, 3.2, 2.2, 'x', 302.4, 300, -28, materiales.laton, 16);
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ].forEach(([a, b]) => cilindro(g, 2.8, 40, 'x', 292, 300 + a * 53, -28 + b * 53, materiales.negro, 10));
    tubo(
      g,
      [
        [288, 358, -84],
        [276, 386, -104],
        [214, 392, -116],
        [140, 388, -112],
        [40, 376, -88],
        [-20, 362, -62],
        [-54, 358, -59]
      ],
      3,
      materiales.plasticoAbrazadera
    );
    caja(g, 282, 294, 354, 366, -88, -78, materiales.negro);
  },

  /** Ensamble del ventilador del procesador de luz · Light processor fan assembly */
  lpFan(g) {
    const p = contornoTapaLp();
    losa(g, p, [], 306, 308, materiales.plasticoBrillante);
    const wall = (a, b) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = grupo(
        g,
        [(a[0] + b[0]) / 2, 347, (a[1] + b[1]) / 2],
        [0, (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, 0]
      );
      caja(w, -L / 2, L / 2, -41, 41, -1.5, 1.5, materiales.plasticoBrillante);
    };
    for (let i = 2; i < p.length - 2; i++) {
      wall(p[i], p[i + 1]);
    }
    wall([-86, 117], [-152, 117]);
    caja(g, -262, -40, 306, 310, 366, 390, materiales.cobreMate);
    caja(g, -262, -40, 386, 390, 366, 390, materiales.cobreMate);
    for (let i = 0; i < 6; i++) {
      caja(g, -262 + i * 43.6, -258.6 + i * 43.6, 308, 390, 366, 390, materiales.cobreMate);
    }
    caja(g, -46, -40, 306, 390, 116, 372, materiales.cobreMate);
    for (let i = 0; i < 3; i++) {
      caja(g, -48, -38, 304, 308, 142 + i * 72, 186 + i * 72, materiales.cobreOscuro);
    }
    [
      [-90, 114],
      [-246, 300],
      [-120, 376]
    ].forEach(([x, z]) => caja(g, x - 10, x + 10, 384, 389, z - 8, z + 8, materiales.cobreMate));
    [-230, -90].forEach(x => caja(g, x - 9, x + 9, 390, 396, 384, 394, materiales.cobreMate));
    for (let i = 0; i < 4; i++) {
      caja(g, -240 + i * 44, -238 + i * 44, 308, 316, 126 + i * 6, 366, materiales.negro);
    }

    // Cubierta de cobre sobre el ventilador de atrás.
    {
      const o = [
        [-40, 224],
        [-14, 204],
        [-26, 116],
        [-86, 113],
        [-78, 217],
        [-40, 224]
      ];
      losaEntre(
        g,
        o,
        [
          {
            poly: [
              [-42, 220],
              [-18, 202],
              [-29, 120],
              [-82, 117],
              [-75, 214],
              [-42, 220]
            ]
          }
        ],
        374,
        388,
        materiales.cobreMate
      );
      losaEntre(g, o, [], 388, 391.5, materiales.cobreMate);
      caja(g, -60, -40, 391.5, 393, 160, 172, materiales.cobreOscuro);
    }
    tornillos(
      g,
      'cautivo',
      [
        [-250, 308, 130],
        [-250, 308, 350],
        [-66, 308, 122]
      ],
      [0, 1, 0]
    );
  },

  /** Tapa del ensamble del ventilador · Fan assembly top cover */
  lpLid(g) {
    const p = contornoTapaLp();
    p.splice(1, 1, [-40, 222], [-78, 216], [-86, 116]);
    p[p.length - 1] = p[0];
    losa(g, p, [], 388, 391, materiales.plasticoBrillante);
    [0, 1, 2, 3, 4, 5].forEach(i => {
      const q = grupo(g, [-112 - (i % 2) * 46, 391.4, 202 + Math.floor(i / 2) * 58], [0, 40, 0]);
      caja(q, -26, 26, -0.2, 0.6, -1.2, 1.2, materiales.negro);
    });
    caja(g, -252, -42, 391, 392.4, 196, 199, materiales.negro);
    cilindro(g, 3, 1, 'y', -176, 391.6, 260, materiales.metalOscuro, 14);
    etiqueta(g, materiales.codigoBarras, 30, 12, -214, 391.6, 330, '+y');
    tornillos(
      g,
      'corto',
      [
        [-52, 391, 236],
        [-52, 391, 362]
      ],
      [0, 1, 0]
    );
  },

  /** Ventilador del DMD azul · Blue DMD fan */
  fanB(g) {
    ventiladorLp(g, 70, 312, ['B', '#2f6fc0'], materiales.wB);
  },

  /** Ventilador del DMD rojo · Red DMD fan */
  fanR(g) {
    ventiladorLp(g, 80, 232, ['R', '#c8321f'], materiales.wR);
  },

  /** Ventilador del DMD verde · Green DMD fan */
  fanG(g) {
    ventiladorLp(g, 70, 152, ['G', '#1f8f4d'], materiales.wG, -12);
  },

  /** Sensor de entrada de aire · Air inlet sensor */
  airSensor(g) {
    {
      const q = grupo(g, [-238, 392, 126], [0, -40, 0]);
      caja(q, -20, 20, 0, 1.6, -12, 12, materiales.circuito);
      caja(q, -8, 6, 1.6, 7, -6, 6, materiales.negro);
      cilindro(q, 2.6, 8, 'y', -1, 10, 0, materiales.negro, 12);
    }
    tubo(
      g,
      [
        [-239, 401, 126],
        [-247, 407, 130],
        [-262, 398, 136],
        [-266, 368, 140],
        [-262, 330, 146],
        [-246, 309, 158]
      ],
      2.8,
      materiales.plasticoBlanco
    );
    tornillos(
      g,
      'corto',
      [
        [-248, 393.6, 110],
        [-229, 393.6, 133],
        [-256, 393.6, 124]
      ],
      [0, 1, 0]
    );
  },

  /** Ventiladores del tarjetero (4) · Card cage fans holder */
  ccFans(g) {
    placaFrontal(
      g,
      rectangulo(-286, 92, -68, 276),
      [
        { x: -228, y: 138, r: 49 },
        { x: -122, y: 138, r: 49 },
        { x: -228, y: 241, r: 49 },
        { x: -122, y: 241, r: 49 }
      ],
      3,
      382,
      materiales.plasticoBrillante
    );
    [
      [-228, 138],
      [-122, 138],
      [-228, 241],
      [-122, 241]
    ].forEach(([x, y]) => {
      ventilador(g, 102, [x, y, 369], 'z', 25, false);
      rejillaZ(g, x, y, 386, 49);
    });
    caja(g, -289, -286, 92, 276, 358, 390, materiales.plasticoBrillante);
    caja(g, -68, -65, 92, 276, 358, 390, materiales.plasticoBrillante);
    {
      const q = grupo(g, [-177, 282, 372], [16, 0, 0]);
      caja(q, -112, 112, -2, 2, -20, 22, materiales.plasticoBrillante);
      etiqueta(q, materiales.codigoBarras, 56, 18, -8, 2.4, 2, '+y');
      caja(q, 34, 46, 2, 2.6, -6, 8, materiales.plasticoBlanco);
      caja(q, 50, 60, 2, 2.6, -6, 8, materiales.plasticoBlanco);
    }
    {
      const q = grupo(g, [-190, 204, 396], [0, 0, 14]);
      caja(q, -60, -6, -3, 3, -2, 2, materiales.plasticoBlanco);
      caja(q, -10, -4, -3, 14, -2, 2, materiales.plasticoBlanco);
      caja(q, -10, 56, 8, 14, -2, 2, materiales.plasticoBlanco);
      caja(q, 50, 66, 4, 18, -2, 2, materiales.plasticoBlanco);
    }
    [
      [-60, 130],
      [-60, 180],
      [-292, 150],
      [-292, 210]
    ].forEach(([x, y]) => caja(g, x - 4, x + 4, y - 5, y + 5, 372, 382, materiales.negro));
    tornillos(
      g,
      'tornillo',
      [
        [-280, 98, 385],
        [-74, 98, 385],
        [-280, 270, 385],
        [-74, 270, 385]
      ],
      [0, 0, 1]
    );
  }
};
