/*
  Las familias de conectores y sus colores.
*/

import { materialEstandar } from '../materiales.js';

/** Colores de los conectores. */
const COLORES_CONECTOR = {
  blk: 0x1b1c1f,
  wht: 0xddd7c4,
  red: 0xb0261d,
  grn: 0x238047,
  blu: 0x2149a0,
  vio: 0x6b338c,
  brn: 0x693d23,
  yel: 0xcfae2c,
  ora: 0xcf6018,
  nat: 0xcfd4d2
};

/** Materiales de conector ya hechos. */
const matConectores = {};

/** Material de un conector según su color. */
export const matConector = color =>
  matConectores[color] ||
  (matConectores[color] = materialEstandar({
    color: new THREE.Color(COLORES_CONECTOR[color]).convertSRGBToLinear(),
    roughness: 0.5,
    metalness: 0.02
  }));

/**
 * Familias de conectores: [separación entre pines, filas, alto, nombre].
 * Las que tienen separación 0 se dibujan en puertos.js.
 */
export const TIPOS_CONECTOR = {
  PH: [2, 1, 6, 'JST PH'],
  XA: [2.5, 1, 7.5, 'JST XA'],
  PA: [2, 1, 7, 'JST PA'],
  ZH: [1.5, 1, 4.5, 'JST ZH'],
  GH: [1.25, 1, 4.5, 'JST GH'],
  VH: [3.96, 1, 9, 'JST VH'],
  XAD: [2.5, 2, 9, 'JST XAD'],
  UF: [3, 2, 9.5, 'Molex Micro-Fit'],
  MF: [4.2, 2, 11, 'Molex Mini-Fit'],
  MC: [2, 2, 9, 'Molex MicroClasp'],
  DF: [3.96, 1, 9, 'Hirose DF63'],
  HD: [2, 2, 8, 'para cable plano'],
  FP: [1, 1, 5, 'de paso fino'],
  HS: [1.25, 2, 8, 'de alta velocidad, 2 filas'],
  RJ2: [0, 0, 1.6, 'RJ45 doble'],
  RJ1: [0, 0, 1.6, 'RJ45'],
  BNC: [0, 0, 12, 'BNC'],
  HDMI: [0, 0, 1.6, 'HDMI'],
  USB1: [0, 0, 1.6, 'USB tipo A'],
  USB2: [0, 0, 1.6, 'USB tipo A, doble'],
  DB15: [0, 0, 4, 'DB15 hembra'],
  LEDS: [0, 0, 1.2, 'luces'],
  BTN: [0, 0, 3, 'botón'],
  RST: [0, 0, 1, 'botón hundido'],
  FIN: [0, 0, 1, 'contactos dorados de la tarjeta'],
  PCIE: [0, 0, 11, 'ranura para tarjeta'],
  SIM: [0, 0, 2, 'portatarjeta'],
  SD: [0, 0, 2, 'ranura para tarjeta SD'],
  RJV: [0, 0, 13, 'RJ45'],
  USBV: [0, 0, 7, 'USB'],
  FFC: [0, 0, 4, 'para cable plano'],
  SWS: [0, 0, 6, 'de 2 pines'],
  FAST: [0, 0, 13, 'terminal de pala (Faston 6.3 mm)'],
  PWR: [0, 0, 13, 'enchufable, de potencia'],
  TERM: [0, 0, 13, 'regleta de 3 tornillos'],
  M4: [4.2, 2, 10, 'blanco'],
  W1: [2, 1, 7, 'blanco'],
  W2: [3, 1, 9, 'blanco'],
  HDR: [2, 2, 5, 'de pines'],
  SATA: [0, 0, 8, 'SATA de 7 contactos'],
  B2B: [0, 0, 6, 'de tarjeta a tarjeta'],
  PADS: [0, 0, 0.4, 'sin soldar'],
  LEN: [0, 0, 8, 'enchufe eléctrico del lente'],
  NTC: [0, 0, 5, 'sensor de temperatura NTC'],
  SEN: [0, 0, 5, 'sensor'],
  SW: [0, 0, 7, 'interruptor de seguridad'],
  TSW: [0, 0, 6, 'interruptor de temperatura'],
  MOT: [0, 0, 3, 'motor'],
  FANM: [0, 0, 3, 'ventilador'],
  QC: [0, 0, 28, 'acople rápido de manguera'],
  HDC: [0, 0, 5, 'contactos directos'],
  IC: [0, 0, 1.5, 'sensor soldado en la tarjeta']
};
