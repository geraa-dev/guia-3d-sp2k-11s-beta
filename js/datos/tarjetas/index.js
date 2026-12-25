/*
  Junta las tarjetas de todos los archivos y los nombres cortos de cada una.
*/

import { tarjetasControl } from './control.js';
import { tarjetasServidor } from './servidor.js';
import { tarjetasEnergia } from './energia.js';
import { tarjetasOptica } from './optica.js';
import { tarjetasEnfriamiento } from './enfriamiento.js';
import { icmpxPorDentro } from './icmpx-por-dentro.js';

// Orden en que se dibujan. Si agregas una y no la pones aquí, queda al final.
const ORDEN = [
  'lcb',
  'fmcb',
  'miniLsb',
  'icmpx',
  'cinemaController',
  'backplane',
  'smpsBoard',
  'mainsBoard',
  'touchPcb',
  'ldm',
  'ldmB1',
  'ldmB2',
  'ldmB8',
  'ldmB7',
  'ldm24',
  'plate1',
  'plate2',
  'plate5',
  'plate7',
  'lightSensor',
  'icmpStorage',
  'icmpPlate',
  'lens',
  'lensHolder',
  'lightProcessor',
  'lpFan',
  'fanB',
  'fanG',
  'fanR',
  'airSensor',
  'rpcFans',
  'rpc',
  'rpcGrey',
  'ccFans',
  'smpsFans',
  'ldmFans',
  'fan9',
  'phosphor',
  'lightSource',
  'foldMirror',
  'peltier7',
  'disk1',
  'disk2',
  'disk3',
  'idCard',
  'sealedSide'
];

const juntas = {
  ...tarjetasControl,
  ...tarjetasServidor,
  ...tarjetasEnergia,
  ...tarjetasOptica,
  ...tarjetasEnfriamiento
};
const ids = [...new Set([...ORDEN, ...Object.keys(juntas)])];

/** Los datos que una tarjeta no trae quedan como lista vacía. */
const completar = tarjeta => ({
  conectores: [],
  componentes: [],
  capacitores: [],
  pinesSueltos: [],
  tornillos: [],
  ...tarjeta
});

/** Todas las piezas que tienen conectores, por su id. */
export const TARJETAS = Object.fromEntries(ids.map(id => [id, completar(juntas[id])]));

/** Tarjetas que van dentro del ICMP-X. Solo se dibujan: no tienen ficha propia. */
export const TARJETAS_INTERNAS = Object.fromEntries(
  Object.entries(icmpxPorDentro).map(([id, tarjeta]) => [id, completar(tarjeta)])
);

/** Nombre corto de cada pieza que tiene conectores. */
export const NOMBRE_CORTO = {
  lcb: 'LCB',
  fmcb: 'FMCB',
  miniLsb: 'miniLSB',
  icmpx: 'ICMP-X',
  cinemaController: 'Cinema controller',
  backplane: 'Backplane',
  smpsBoard: 'Fuente SMPS',
  mainsBoard: 'Entrada de AC',
  touchPcb: 'Pantalla táctil',
  ldm: 'LDM',
  ldmB1: 'LDM, ranura 1',
  ldmB2: 'LDM, ranura 2',
  ldm24: 'LDM, ranura 6',
  ldmB7: 'LDM, ranura 7',
  ldmB8: 'LDM, ranura 8',
  plate1: 'Placa 1',
  plate2: 'Placa 2',
  plate5: 'Placa 5',
  plate7: 'Placa 7',
  lightSensor: 'Sensor de luz',
  icmpPlate: 'Placa de discos',
  icmpStorage: 'Controladora de discos',
  lens: 'Lente',
  lensHolder: 'Portalente',
  lightProcessor: 'Procesador de luz',
  lpFan: 'Ventiladores de la LP',
  fanR: 'Ventilador rojo',
  fanG: 'Ventilador verde',
  fanB: 'Ventilador azul',
  airSensor: 'Sensor de aire',
  rpc: 'Enfriador',
  rpcGrey: 'Cubierta gris',
  rpcFans: 'Enfriador',
  ccFans: 'Tarjetero',
  smpsFans: 'Compartimento SMPS',
  ldmFans: 'LDM',
  fan9: 'Enfriamiento DMD',
  phosphor: 'Rueda de fósforo',
  lightSource: 'Fuente de luz',
  foldMirror: 'Espejo de pliegue',
  peltier7: 'Peltier',
  sealedSide: 'Compartimento sellado',
  disk1: 'Disco 1',
  disk2: 'Disco 2',
  disk3: 'Disco 3',
  idCard: 'Tarjeta de identificación'
};

/** Nombre que se escribe en el letrero del otro extremo del cable. */
export const NOMBRE_DESTINO = {
  rpc: 'Enfriador',
  rpcFans: 'Ventiladores 5 a 8',
  smpsBoard: 'Fuente SMPS',
  smpsFans: 'Ventiladores SMPS',
  backplane: 'Backplane',
  lensHolder: 'Portalente',
  lightSensor: 'Sensor de luz',
  lpFan: 'Ventiladores 13 a 15',
  airSensor: 'Sensor de aire',
  mainsBoard: 'Entrada de AC',
  ccFans: 'Ventiladores 1 a 4',
  fan9: 'Ventilador 9',
  ldm: 'LDM',
  ldm24: 'LDM, ranura 6',
  phosphor: 'Rueda de fósforo',
  lightSource: 'Fuente de luz',
  plate7: 'Placa 7',
  peltier7: 'Peltier',
  miniLsb: 'miniLSB',
  lcb: 'LCB'
};
