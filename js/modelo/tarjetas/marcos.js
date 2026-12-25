/*
  Dónde está cada tarjeta dentro del proyector y hacia dónde mira.

  En los datos, los conectores se dan en fracciones de la tarjeta (de 0 a 1).
  Los "marcos" pasan esas fracciones a milímetros y luego al lugar real.
*/

import { TARJETAS } from '../../datos/tarjetas/index.js';
import { ESCALA, LENTE_X, LENTE_Y, vector } from '../medidas.js';
import { TIPOS_CONECTOR } from './tipos-conector.js';

/** Arma un marco con tres ejes y un origen. */
const matrizEjes = (X, Y, Z, origen) =>
  new THREE.Matrix4()
    .makeBasis(vector(...X), vector(...Y), vector(...Z))
    .setPosition(origen[0] * ESCALA, origen[1] * ESCALA, origen[2] * ESCALA);

/** Tarjeta parada que mira al lado del operador. */
const marcoOperador = x => matrizEjes([0, 1, 0], [-1, 0, 0], [0, 0, 1], [x, 0, 0]);

/** Tarjeta parada que mira al lado de la fuente de luz. */
const marcoFuente = x => matrizEjes([0, 1, 0], [1, 0, 0], [0, 0, -1], [x, 0, 0]);

/** Tarjeta que mira hacia abajo. */
const marcoVolteado = y => matrizEjes([1, 0, 0], [0, -1, 0], [0, 0, -1], [0, y, 0]);

/** Tarjeta parada que mira hacia atrás. */
const marcoTrasero = z => matrizEjes([0, 1, 0], [0, 0, -1], [-1, 0, 0], [0, 0, z]);

/** Marco en cualquier posición y giro. */
const marcoLibre = (lugar, giro) =>
  new THREE.Matrix4().compose(
    vector(lugar[0] * ESCALA, lugar[1] * ESCALA, lugar[2] * ESCALA),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro.map(grados => (grados * Math.PI) / 180))),
    vector(1, 1, 1)
  );

/** Rectángulo de una tarjeta: borde de arriba, alto, borde izquierdo y ancho. */
const zonaTarjeta = (arriba, alto, izquierda, ancho) => ({
  aMilimetros: (u, v) => [arriba - v * alto, izquierda + u * ancho],
  ancho,
  alto,
  altura: 0,
  giroTexto: 0
});

/** Lugar y giro de cada placa láser. */
const POSICION_PLACAS = {
  plate1: [
    [-62, 211, -114],
    [0, 0, 90]
  ],
  plate2: [
    [106, 210, -36],
    [0, 180, 0]
  ],
  plate5: [
    [106, 157, 4],
    [90, 0, 0]
  ],
  plate7: [
    [-19, 258, -116],
    [0, 0, 0]
  ]
};

/**
 * El marco de cada tarjeta. Campos:
 *   aMilimetros(u, v)  pasa de fracciones (0 a 1) a milímetros
 *   ancho, alto        medidas de la tarjeta
 *   altura             cara de arriba de la tarjeta
 *   giroTexto          cuántos cuartos de vuelta se giran los nombres impresos
 *   matriz             lleva la tarjeta a su lugar (si no va acostada)
 *   colores            los dos verdes del fondo
 *   resolucion         pixeles de la textura
 */
export const MARCOS = {
  lcb: {
    aMilimetros: (u, v) => [-119 - v * 99, -272 + u * 198],
    altura: 338,
    ancho: 198,
    alto: 99,
    giroTexto: 0,
    colores: ['#12492f', '#0c3522']
  },
  fmcb: {
    aMilimetros: (u, v) => [-92 - v * 180, 56 + u * 286],
    altura: 294.4,
    ancho: 286,
    alto: 180,
    giroTexto: 0,
    colores: ['#0d6430', '#084a22']
  },
  miniLsb: {
    aMilimetros: (u, v) => [-122 - u * 92, 4 - v * 70],
    altura: 338,
    ancho: 92,
    alto: 70,
    giroTexto: -1,
    colores: ['#0f6a32', '#094c23']
  },
  icmpx: { ...zonaTarjeta(200, 105, 47, 305), matriz: marcoOperador(-306) },
  icmpF: { ...zonaTarjeta(-84, 8, 60, 280), altura: 178.6 },
  icmpB: { ...zonaTarjeta(-92, 211, 62, 274), altura: 178.6, colores: ['#0f7036', '#0a5227'] },

  // El ICMP-X por abajo: tarjeta principal, tarjeta de video, controladora de discos y lo que va parado en la placa de discos.
  icmpU: {
    ...zonaTarjeta(-92, 211, -336, 274),
    matriz: marcoVolteado(176.8),
    sinPlaca: 1,
    resolucion: 1792,
    colores: ['#0d6430', '#084a22']
  },
  icmpM: {
    ...zonaTarjeta(-135, 165, -271, 207),
    matriz: marcoVolteado(150),
    resolucion: 1536,
    colores: ['#2a8a3c', '#1c6a2b']
  },
  storage: {
    ...zonaTarjeta(-126, 169, -334, 60),
    matriz: marcoVolteado(150),
    resolucion: 768,
    colores: ['#0a5a44', '#06402f'],
    contorno: [
      [0, 0],
      [1, 0],
      [1, 0.82],
      [0.63, 0.82],
      [0.63, 1],
      [0, 1],
      [0, 0]
    ],
    caras: [
      [0, 0, 1, 0.82],
      [0, 0.82, 0.63, 1]
    ]
  },
  hddBp: {
    ...zonaTarjeta(135, 34, -332, 268),
    matriz: marcoFuente(-186),
    resolucion: 1280,
    colores: ['#0d6430', '#084a22']
  },
  secB: { ...zonaTarjeta(-92, 34, 216, 114), altura: 108.2, resolucion: 768, colores: ['#12823c', '#0b5f2a'] },
  secF: { ...zonaTarjeta(-84, 8, 216, 114), altura: 108.2 },
  cinemaController: { ...zonaTarjeta(247, 43, 47, 305), matriz: marcoOperador(-306) },
  ccF: { ...zonaTarjeta(-84, 8, 60, 280), altura: 208 },
  ccB: { ...zonaTarjeta(-84, 218, 62, 274), altura: 208, colores: ['#0d6430', '#084a22'] },
  backplane: {
    ...zonaTarjeta(300, 206, 46, 304),
    matriz: marcoOperador(-75),
    colores: ['#0d6a34', '#084a22'],
    resolucion: 1536
  },
  backplaneS: {
    ...zonaTarjeta(279, 97, -241, 129),
    matriz: marcoFuente(-62),
    colores: ['#0d5a2c', '#083f1d'],
    resolucion: 768
  },
  smpsBoard: {
    ...zonaTarjeta(373, 213, -330, 320),
    matriz: marcoOperador(-226),
    colores: ['#0f5136', '#0a3a26'],
    resolucion: 1536
  },
  mainsBoard: {
    ...zonaTarjeta(148, 54, -330, 338),
    matriz: marcoOperador(-248),
    colores: ['#0d6430', '#084a22'],
    resolucion: 1536
  },
  touchPcb: {
    ...zonaTarjeta(333, 79, -258, 161),
    matriz: marcoFuente(-286.4),
    colores: ['#0f8a3a', '#0a6b2c'],
    resolucion: 1280
  },
  ldm: { ...zonaTarjeta(314, 204, 118, 98), matriz: marcoTrasero(-284) },
  lightSensor: {
    ...zonaTarjeta(244, 32, -309, 53),
    matriz: marcoFuente(275),
    colores: ['#0d6430', '#084a22'],
    resolucion: 512
  }
};

MARCOS.ldmFace = MARCOS.ldm;

/** Hacia dónde abre un conector: L izquierda, R derecha, U arriba, D abajo, T hacia afuera de la tarjeta. */
const SALIDAS = { L: [0, -1], R: [0, 1], U: [1, 0], D: [-1, 0], T: null };

/** Tarjetas giradas, donde esas letras apuntan a otro lado. */
const SALIDAS_ESPECIALES = { miniLsb: { L: [1, 0], R: [-1, 0], U: [0, 1], D: [0, -1], T: null } };

// Marcos de las placas láser.
Object.entries(POSICION_PLACAS).forEach(([id, lugar]) => {
  MARCOS[id] = {
    aMilimetros: (u, v) => [37 - u * 74, 37 - v * 13],
    ancho: 74,
    alto: 13,
    altura: 6.6,
    giroTexto: 0,
    matriz: marcoLibre(...lugar),
    colores: ['#0f6a32', '#094c23'],
    resolucion: 640
  };
  SALIDAS_ESPECIALES[id] = SALIDAS_ESPECIALES.miniLsb;
});

/** Otro nombre de marcoLibre, para marcos dentro de otros. */
const marcoRelativo = (p, r) => marcoLibre(p, r);

/** Marcos de las tres tarjetas de los DMD, que van giradas con el prisma. */
const MARCOS_SATELITE = (() => {
  const b = marcoRelativo([LENTE_X, LENTE_Y, 205], [0, 0, -26.7]);
  return {
    satB: b.clone().multiply(marcoRelativo([0, 66, 0], [0, 0, 0])),
    satR: b.clone().multiply(marcoRelativo([0, -66, 0], [0, 0, 180])),
    satG: b.clone().multiply(marcoRelativo([0, 0, -68], [-90, 0, 0]))
  };
})();

/** Rectángulo de un conector, en milímetros de su tarjeta. */
const cajaEnTarjeta = (marco, conector) => {
  const desde = MARCOS[marco].aMilimetros(conector.zona[0], conector.zona[1]);
  const hasta = MARCOS[marco].aMilimetros(conector.zona[2], conector.zona[3]);
  return [
    Math.min(desde[0], hasta[0]),
    Math.max(desde[0], hasta[0]),
    Math.min(desde[1], hasta[1]),
    Math.max(desde[1], hasta[1])
  ];
};

// Los conectores que no van en una tarjeta (a media línea, en sensores, motores...) llevan su propio marco.
Object.entries(TARJETAS).forEach(([id, tarjeta]) =>
  tarjeta.conectores.forEach(conector => {
    if (!conector.lugar) {
      return;
    }
    const [punto, mira, largo] = conector.lugar;
    const ejeY = vector(...mira).normalize();
    const ejeX = vector(...largo);
    const tipo = TIPOS_CONECTOR[conector.tipo];
    ejeX.addScaledVector(ejeY, -ejeX.dot(ejeY)).normalize();
    const ejeZ = ejeX.clone().cross(ejeY);
    const ancho = conector.tamano
      ? conector.tamano[0]
      : Math.max(1, Math.ceil(conector.pines / Math.max(1, tipo[1])) - 1) * tipo[0] + 5.6;
    const alto = conector.tamano ? conector.tamano[1] : Math.max(1, tipo[1]) * tipo[0] + 4.2;
    const medidas = conector.tamano || (tipo[0] ? [ancho, alto] : [14, 8]);
    const matriz = new THREE.Matrix4()
      .makeBasis(ejeX, ejeY, ejeZ)
      .setPosition(punto[0] * ESCALA, punto[1] * ESCALA, punto[2] * ESCALA);
    if (conector.enSatelite) {
      matriz.premultiply(MARCOS_SATELITE[conector.enSatelite]);
    }
    conector.marco = id + '~' + conector.id;
    conector.zona = [0, 0, 1, 1];
    MARCOS[conector.marco] = {
      aMilimetros: (u, v) => [(u - 0.5) * medidas[0], (v - 0.5) * medidas[1]],
      ancho: medidas[0],
      alto: medidas[1],
      altura: 0,
      matriz,
      sinPlaca: 1
    };
  })
);

// La cuenta al revés: del proyector a la tarjeta.
Object.values(MARCOS).forEach(marco => {
  if (marco.matriz) {
    marco.inversa = marco.matriz.clone().invert();
  }
});

// Guarda en cada conector su rectángulo, hacia dónde abre y su altura.
Object.entries(TARJETAS).forEach(([id, tarjeta]) =>
  tarjeta.conectores.forEach(conector => {
    conector.pieza = id;
    const marco = (conector.marco = conector.marco || id);
    conector.caja = cajaEnTarjeta(marco, conector);
    conector.direccion = (SALIDAS_ESPECIALES[marco] || SALIDAS)[conector.abre];
    conector.alto = TIPOS_CONECTOR[conector.tipo][2];
    conector.altura = MARCOS[marco].altura + (conector.desnivel || 0);
  })
);
