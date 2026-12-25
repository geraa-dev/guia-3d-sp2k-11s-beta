/*
  Lo que no se quita: charola, postes, esquinas, patas y soportes.
*/

import { LENTE_X, LENTE_Y, MEDIO_ANCHO, MEDIO_LARGO, RADIO_ESQUINA, TUBO_X, TUBO_Y } from './medidas.js';
import { escena } from './escena.js';
import { materiales, matNumero, matPuntos } from './materiales.js';
import {
  anillo,
  caja,
  cilindro,
  etiqueta,
  grupo,
  losa,
  losaEntre,
  placaEntre,
  placaFrontal,
  placaLateral,
  rectangulo,
  rectanguloRedondo,
  tubo
} from './geometria.js';
import { rejillaZ } from './accesorios.js';

/** Grupo con todo lo fijo. */
export const chasis = new THREE.Group();

escena.add(chasis);

// Dibuja todas las partes fijas.
{
  const c = chasis;
  const m = materiales.galvanizado;
  c.userData.tornillos = [];

  // Charola de abajo, con la abertura sobre el filtro trasero.
  losa(c, rectangulo(-308, -422, 308, 422), [[-46, -420, 228, -196]], 86, 90, m);
  caja(c, -310, -307, 50, 94, -424, 424, m);
  caja(c, 307, 310, 50, 94, -424, 424, m);
  caja(c, -310, 310, 50, 94, 421, 424, m);
  caja(c, -310, -52, 50, 94, -424, -421, m);
  caja(c, 234, 310, 50, 94, -424, -421, m);
  caja(c, -52, 234, 50, 57, -424, -421, m);
  caja(c, -310, -276, 50, 53, -424, 424, m);
  caja(c, 276, 310, 50, 53, -424, 424, m);
  caja(c, -276, 276, 50, 53, 396, 424, m);
  caja(c, -52, 234, 50, 54, -424, -190, m);

  // Rieles con ganchos para las cubiertas.
  caja(c, -322, -311, 44, 50, -290, 290, materiales.aluminio);
  caja(c, 311, 322, 44, 50, -290, 290, materiales.aluminio);
  caja(c, -180, 180, 44, 50, 425, 436, materiales.aluminio);
  caja(c, -180, 180, 44, 50, -436, -425, materiales.aluminio);

  // Postes de las esquinas, con sus ranuras largas.
  const sl = (z, y0, y1) => ({ poly: rectanguloRedondo(z - 9, y0, z + 9, y1, 5) });
  [-1, 1].forEach(sx =>
    [-1, 1].forEach(sz => {
      const z0 = sz < 0 ? -424 : 373;
      const z1 = sz < 0 ? -373 : 424;
      const zc = sz * 400;
      placaLateral(
        c,
        rectangulo(z0, 92, z1, 376),
        [sl(zc, 106, 176), sl(zc, 206, 276), sl(zc, 300, 342)],
        3,
        sx > 0 ? 310 : -307,
        m
      );
      caja(
        c,
        Math.min(sx * 282, sx * 310),
        Math.max(sx * 282, sx * 310),
        92,
        376,
        Math.min(sz * 421, sz * 424),
        Math.max(sz * 421, sz * 424),
        m
      );
      caja(
        c,
        Math.min(sx * 296, sx * 310),
        Math.max(sx * 296, sx * 310),
        92,
        376,
        Math.min(sz * 373, sz * 376),
        Math.max(sz * 373, sz * 376),
        m
      );
    })
  );

  // Rieles de arriba.
  const rail = (x0, x1, z0, z1) => {
    caja(c, x0, x1, 397, 400, z0, z1, m);
    if (x1 - x0 < z1 - z0) {
      caja(c, x0, x0 + 3, 372, 400, z0, z1, m);
      caja(c, x1 - 3, x1, 372, 400, z0, z1, m);
    } else {
      caja(c, x0, x1, 372, 400, z0, z0 + 3, m);
      caja(c, x0, x1, 372, 400, z1 - 3, z1, m);
    }
  };
  rail(270, 310, -424, 424);
  rail(-310, -288, -424, 424);
  rail(-310, 310, 384, 424);
  rail(-310, 310, -424, -376);
  [
    [285, -398],
    [285, 398],
    [-285, -398],
    [-285, 398],
    [205, 408],
    [30, 410],
    [-150, -412],
    [120, -412]
  ].forEach(([x, z]) => {
    cilindro(c, 8, 10, 'y', x, 406, z, materiales.acero, 20);
    cilindro(c, 4.5, 0.8, 'y', x, 411.2, z, materiales.metalOscuro, 16);
  });
  for (let i = 0; i < 5; i++) {
    [
      [290, -330 + i * 160],
      [-299, -330 + i * 160]
    ].forEach(([x, z]) => {
      cilindro(c, 4, 2.4, 'y', x, 401, z, materiales.acero, 14);
    });
    cilindro(c, 4, 2.4, 'y', -220 + i * 110, 401, 394, materiales.acero, 14);
  }
  [-1, 1].forEach(s => {
    const q = grupo(c, [s * 262, 352, -418], [0, 0, -s * 42]);
    caja(q, -44, 44, -11, 11, -2, 2, m);
  });

  // Asas rojas de las esquinas.
  [-1, 1].forEach(sx =>
    [-1, 1].forEach(sz => {
      const cx = sx * (MEDIO_ANCHO - RADIO_ESQUINA);
      const cz = sz * (MEDIO_LARGO - RADIO_ESQUINA);
      const p = [];
      const L = [];
      for (let q = 0; q <= 10; q++) {
        const a = ((q / 10) * Math.PI) / 2;
        p.push([cx + sx * (RADIO_ESQUINA + 2) * Math.cos(a), cz + sz * (RADIO_ESQUINA + 2) * Math.sin(a)]);
        L.push([cx + sx * (RADIO_ESQUINA - 26) * Math.cos(a), cz + sz * (RADIO_ESQUINA - 26) * Math.sin(a)]);
      }
      const a = [sx * (MEDIO_ANCHO + 2), sz * (MEDIO_LARGO - 150)];
      const b = [sx * (MEDIO_ANCHO - 150), sz * (MEDIO_LARGO + 2)];
      const a2 = [sx * (MEDIO_ANCHO - 26), sz * (MEDIO_LARGO - 150)];
      const b2 = [sx * (MEDIO_ANCHO - 150), sz * (MEDIO_LARGO - 26)];
      losa(c, [a, ...p, b, b2, ...L.reverse(), a2, a], [], 36, 48, materiales.plasticoRojo);
      const mid = [
        [sx * (MEDIO_ANCHO - 3), 42, sz * (MEDIO_LARGO - 150)],
        ...p.map(v => [v[0] - sx * 4, 42, v[1] - sz * 4]),
        [sx * (MEDIO_ANCHO - 150), 42, sz * (MEDIO_LARGO - 3)]
      ];
      tubo(c, mid, 7, materiales.plasticoRojo);
    })
  );

  // Tres patas ajustables.
  [
    [45, 392],
    [-228, -384],
    [240, -384]
  ].forEach(([x, z]) => {
    cilindro(c, 5, 150, 'y', x, 90, z, materiales.acero, 14);
    cilindro(c, 30, 7, 'y', x, 3.5, z, materiales.negro, 32);
    cilindro(c, 16, 14, 'y', x, 14, z, materiales.negro, 24, 10);
  });

  // Soporte de la fuente, jaula del LDM y charola de la LCB.
  caja(c, -296, -216, 150, 153, -336, 4, materiales.galvanizado);
  caja(c, -218, -216, 92, 153, -336, 4, materiales.galvanizado);
  caja(c, -218, -114, 322, 325, -286, 12, m);
  caja(c, -218, -215.8, 325, 334, -286, 12, m);
  caja(c, -116, -114, 325, 334, -286, 12, m);
  caja(c, -218, -114, 325, 334, 10, 12, m);
  caja(c, -218, -114, 325, 334, -72, -70, m);
  placaFrontal(
    c,
    rectangulo(-220, 90, -112, 325),
    [
      { x: -166, y: 165, r: 44 },
      { x: -166, y: 262, r: 44 }
    ],
    2,
    12,
    m
  );
  rejillaZ(c, -166, 165, 16, 42);
  rejillaZ(c, -166, 262, 16, 42);
  caja(c, -220, -217.6, 90, 325, -286, 14, m);
  [
    [-300, -172],
    [-50, -172],
    [-212, -172]
  ].forEach(([z, x]) => cilindro(c, 3, 10, 'y', x, 330, z, materiales.acero, 8));

  // Tarjetero: paredes, guías y pernos (las placas y el backplane son piezas aparte).
  [
    [38, 41],
    [356, 359]
  ].forEach(([a, b]) => {
    caja(c, -300, -72, 92, 284, a, b, materiales.galvanizadoOscuro);
  });
  caja(c, -300, -72, 92, 95, 38, 359, materiales.galvanizado);
  caja(c, -303, -296, 92, 284, 34, 44, materiales.aluminio);
  caja(c, -303, -296, 92, 284, 353, 363, materiales.aluminio);
  [
    [41, 44],
    [353, 356]
  ].forEach(([a, b]) => {
    caja(c, -292, -79, 274, 277, a, b, materiales.galvanizado);
    caja(c, -292, -90, 196, 200, a, b, materiales.aluminio);
    for (let i = 0; i < 8; i++) {
      caja(c, -290, -90, 104 + i * 22, 107 + i * 22, a, b, materiales.negro);
    }
    [148, 223].forEach(y => caja(c, -292, -92, y - 4, y + 6, a, b + (a < 100 ? 3 : 0), materiales.negro));
  });
  placaEntre(
    c,
    rectangulo(38, 92, 359, 306),
    [
      [58, 100, 338, 172],
      [104, 178, 250, 288]
    ],
    -71.5,
    -69,
    materiales.galvanizado
  );
  [54, 342].forEach(z => cilindro(c, 2.6, 18, 'x', -79, 206, z, materiales.acero, 12));
  [-300, -76].forEach(x =>
    [70, 330].forEach(z => cilindro(c, 3, 6, 'y', x + (x < -200 ? 14 : -8), 281, z, materiales.acero, 8))
  );

  // Compartimento sellado, color cobre, según las fotos.
  const cp = materiales.cobreMate;
  placaLateral(
    c,
    [
      [50, 139],
      [340, 139],
      [340, 304],
      [146, 304],
      [136, 310],
      [127, 326],
      [121, 352],
      [118, 391],
      [113, 391],
      [113, 372],
      [110, 362],
      [102, 358],
      [94, 362],
      [91, 372],
      [91, 391],
      [82, 391],
      [82, 372],
      [79, 362],
      [70, 358],
      [61, 362],
      [58, 372],
      [58, 391],
      [50, 391],
      [50, 139]
    ],
    [[111, 180, 242, 281]],
    4,
    -48,
    cp
  );
  caja(c, -60, -48, 300.5, 304, 146, 340, cp);
  [
    ['G', 152],
    ['R', 230],
    ['B', 308]
  ].forEach(([t, z]) => etiqueta(c, matNumero(t, '#c08d79', '#7a4a38'), 12, 12, -54, 304.4, z, '+y'));
  [
    [-54, 190],
    [-54, 270]
  ].forEach(([x, z]) => cilindro(c, 3.6, 2.4, 'y', x, 305, z, materiales.acero, 8));
  [
    [-46, 84],
    [-46, 116]
  ].forEach(([x, z]) => caja(c, x - 2, x + 3, 372, 391, z - 3, z + 3, cp));
  for (let i = 0; i < 4; i++) {
    caja(c, -48, -45, 150, 176, 120 + i * 56, 123 + i * 56, materiales.cobreOscuro);
  }
  placaFrontal(
    c,
    [
      [-52, 139],
      [165, 139],
      [165, 258],
      [177, 258],
      [177, 391],
      [-52, 391],
      [-52, 139]
    ],
    [],
    4,
    52,
    cp
  );
  placaLateral(c, rectangulo(52, 258, 115, 391), [], 4, 177, cp);
  placaFrontal(c, rectangulo(173, 258, 234, 391), [], 4, 111, cp);
  losa(c, rectangulo(161, 111, 234, 250), [], 258, 262, cp);
  placaLateral(c, rectangulo(111, 258, 344, 391), [[126, 288, 328, 384]], 4, 234, cp);
  placaLateral(c, rectangulo(52, 139, 250, 262), [], 4, 165, cp);
  placaFrontal(c, rectangulo(-52, 139, 234, 391), [{ x: LENTE_X, y: LENTE_Y, r: 60 }], 4, 340, cp);
  losa(c, rectangulo(-52, 52, 165, 344), [], 135, 139, cp);
  etiqueta(c, matPuntos(5, 3), 118, 72, 24, 139.6, 246, '+y');
  etiqueta(c, matPuntos(4, 2), 84, 40, 10, 139.6, 150, '+y');
  for (let i = 0; i < 4; i++) {
    caja(c, -20 + i * 50, -17 + i * 50, 139, 150, 56, 340, materiales.cobreOscuro);
  }
  [
    [60, 391],
    [150, 391]
  ].forEach(([x]) => caja(c, x - 12, x + 12, 386, 391, 56, 64, cp));
  caja(c, 182, 214, 336, 362, 103, 107, cp);
  caja(c, 191, 203, 342, 354, 96, 103, materiales.plasticoBlanco);
  [
    [190, 350],
    [208, 350]
  ].forEach(([x, y]) => cilindro(c, 2.6, 2, 'z', x, y, 102.5, materiales.acero, 8));

  // Pared inclinada entre el tubo de luz y el compartimento: por ahí sube la luz.
  {
    const q = grupo(c, [211, 185, 294], [0, 0, 45]);
    losaEntre(q, rectangulo(-67, -44, 62, 46), [{ x: -7.8, y: -1, r: 35 }], 4, 7, cp);
    [
      [-46, -36],
      [31, -36],
      [-46, 36],
      [31, 36]
    ].forEach(([x, z]) => cilindro(q, 4.4, 3, 'y', x, 8.5, z, materiales.fundicionOscura, 14));
    cilindro(q, 2, 8, 'y', -60, 10, 0, materiales.acero, 10);
  }

  // Base del lente, con su refuerzo y su pie.
  {
    const o = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      o.push([LENTE_X + 88 * Math.cos(a), LENTE_Y + 88 * Math.sin(a)]);
    }
    placaFrontal(c, rectanguloRedondo(10, 104, 271, 392, 6), [{ poly: o }], 22, 344, materiales.fundicion);
    for (let i = 0; i < 8; i++) {
      const q = grupo(c, [LENTE_X, LENTE_Y, 355], [0, 0, i * 45]);
      caja(q, 84, 116, -4, 4, -10, 10, materiales.fundicion);
    }
  }
  placaLateral(
    c,
    [
      [362, 364],
      [267, 364],
      [131, 241],
      [131, 216],
      [182, 253],
      [189, 263],
      [273, 347],
      [330, 343],
      [333, 263],
      [333, 253],
      [362, 253],
      [362, 364]
    ],
    [{ x: 150, y: 243, r: 3.4 }],
    14,
    276,
    materiales.fundicion
  );
  placaLateral(
    c,
    [
      [346, 90],
      [407, 90],
      [407, 97],
      [372, 104],
      [352, 118],
      [262, 138],
      [254, 134],
      [254, 128],
      [330, 104],
      [346, 90]
    ],
    [],
    16,
    272,
    materiales.fundicion
  );
  caja(c, 10, 271, 92, 104, 344, 374, materiales.fundicion);
  etiqueta(c, materiales.codigoBarras, 42, 20, 276.5, 352, 338, '+x');
  cilindro(c, 4, 3, 'x', 277, 232, 144, materiales.acero, 10);

  // Cuerpo del tubo de luz: lo cierran su tapa a un lado y el filtro notch arriba.
  const lp = materiales.fundicion;
  placaLateral(
    c,
    [
      [-70, 108],
      [212, 108],
      [250, 140],
      [250, 251],
      [182, 251],
      [124, 208],
      [-70, 208],
      [-70, 108]
    ],
    [],
    3,
    168,
    lp
  );
  caja(c, 168, 268, 204, 208, -70, 124, lp);
  {
    const q = grupo(c, [218, 229.5, 153], [-36.5, 0, 0]);
    caja(q, -50, 50, -4, 0, -36, 36, lp);
  }
  caja(c, 168, 268, 247, 251, 182, 250, lp);
  placaFrontal(
    c,
    [
      [165, 139],
      [268, 242],
      [268, 251],
      [165, 251],
      [165, 139]
    ],
    [],
    4,
    246,
    lp
  );
  placaFrontal(
    c,
    [
      [165, 139],
      [165, 258],
      [268, 258],
      [268, 222],
      [190, 144],
      [165, 139]
    ],
    [],
    4,
    336,
    lp
  );
  caja(c, 168, 268, 108, 112, -70, 206, lp);
  caja(c, 250, 268, 229, 233, 250, 336, lp);
  caja(c, 234, 269, 251, 262, 182, 238, lp);
  caja(c, 234, 269, 251, 262, 328, 340, lp);
  caja(c, 232, 236, 251, 262, 182, 340, lp);
  caja(c, 262, 269, 247, 251, 238, 328, lp);
  for (let i = 0; i < 3; i++) {
    caja(c, 182 + i * 24, 185 + i * 24, 205, 212, -60, 110, materiales.fundicionOscura);
  }
  placaFrontal(c, rectangulo(165, 108, 268, 208), [{ x: TUBO_X, y: TUBO_Y, r: 30 }], 4, -70, lp);
  anillo(c, 31, 2.4, 'z', TUBO_X, TUBO_Y, -70.5, materiales.negro);
  [-52, 96].forEach(z => {
    caja(c, 190, 250, 90, 94, z - 12, z + 12, materiales.galvanizado);
    caja(c, 204, 240, 94, 108, z - 3, z + 3, materiales.galvanizado);
  });
  [128, 205].forEach(z => [34, -34].forEach(d => cilindro(c, 6, 36, 'x', 186, TUBO_Y + d, z, lp, 14)));
  [
    [100, 32],
    [100, -32],
    [-51, 26],
    [-51, -26]
  ].forEach(([z, d]) => cilindro(c, 6, 18, 'x', 177, TUBO_Y + d, z, lp, 14));
  caja(c, 168, 182, TUBO_Y - 42, TUBO_Y + 42, 160, 176, lp);

  c.traverse(objeto => {
    if (objeto.isMesh) {
      objeto.castShadow = !objeto.material.transparent;
      objeto.receiveShadow = true;
    }
  });
}
