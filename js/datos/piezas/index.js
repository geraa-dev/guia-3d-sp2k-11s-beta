/*
  Junta las piezas de todas las categorías en una sola lista.

  Para agregar una pieza: escribe sus datos en el archivo de su categoría, su dibujo
  en modelo/piezas/ y su recorrido en datos/recorridos.js, los tres con el mismo id.
*/

import { revisarAbiertas } from '../beta.js';
import { cubiertas } from './cubiertas.js';
import { filtros } from './filtros.js';
import { energia } from './energia.js';
import { laser } from './laser.js';
import { enfriamiento } from './enfriamiento.js';
import { optica } from './optica.js';
import { electronica } from './electronica.js';

// Orden en que se construyen y se separan. Si agregas una pieza y no la pones aquí, queda al final.
const ORDEN = [
  'topCover',
  'leftCover',
  'frontCover',
  'lensHolderCover',
  'rearFilterCover',
  'rearCover',
  'rightCover',
  'operatorCover',
  'mainsCover',
  'smpsCover',
  'sealedSide',
  'sealedTop',
  'leftFilter',
  'frontFilter',
  'dmdFilter',
  'rearFilter',
  'mainsBoard',
  'smps',
  'smpsBoard',
  'smpsFans',
  'ldmBracket',
  'ldm',
  'ldmCover',
  'ldmB1',
  'ldmB2',
  'ldmB7',
  'ldmB8',
  'ldm24',
  'ldmFans',
  'lcb',
  'miniLsb',
  'lightSource',
  'phosphor',
  'plate2',
  'plate1',
  'plate5',
  'cold7',
  'peltier7',
  'plate7',
  'rpc',
  'rpcGrey',
  'rpcFans',
  'dmdCooling',
  'fan9',
  'lpFan',
  'airSensor',
  'lpLid',
  'fanR',
  'fanG',
  'fanB',
  'ccFans',
  'lens',
  'lensHolder',
  'lightPipeCover',
  'slotCovers',
  'lightSensor',
  'foldMirror',
  'lens2',
  'lens3',
  'lens4',
  'notchCover',
  'notchFilter',
  'rodAssembly',
  'intRod',
  'lightProcessor',
  'hsCables',
  'fmcb',
  'fmcbPlate',
  'touchDisplay',
  'touchPcb',
  'lcdPanel',
  'cinemaController',
  'battery',
  'icmpx',
  'icmpPlate',
  'icmpStorage',
  'icmpCap',
  'icmpBattery',
  'disk1',
  'disk2',
  'disk3',
  'partition',
  'idCard',
  'backplane'
];

const lugarDe = id => {
  const i = ORDEN.indexOf(id);
  return i < 0 ? ORDEN.length : i;
};

/** Todas las piezas del proyector. */
export const PIEZAS = [...cubiertas, ...filtros, ...energia, ...laser, ...enfriamiento, ...optica, ...electronica].sort(
  (a, b) => lugarDe(a.id) - lugarDe(b.id)
);

/** Para encontrar una pieza por su id: piezaPorId.lcb */
export const piezaPorId = {};

// Los campos que una pieza no trae quedan como lista vacía.
PIEZAS.forEach(pieza => {
  piezaPorId[pieza.id] = pieza;
  pieza.pasos = pieza.pasos || [];
  pieza.tornilleria = pieza.tornilleria || [];
  pieza.lleva = pieza.lleva || [];
  pieza.salenConElla = pieza.salenConElla || [];
  pieza.herramientas = pieza.herramientas || [];
  pieza.advertencias = pieza.advertencias || [];
  pieza.alMontar = pieza.alMontar || [];
});

/** En qué módulo va montada cada pieza: moduloDe.battery es "cinemaController". */
export const moduloDe = {};

// Anota en qué módulo va cada pieza.
PIEZAS.forEach(pieza => pieza.lleva.forEach(otra => (moduloDe[otra] = pieza.id)));

/** Piezas a las que se llega al quitar esta. */
export const piezasQueLibera = id => PIEZAS.filter(pieza => pieza.quitarAntes.includes(id)).map(pieza => pieza.id);

revisarAbiertas(PIEZAS);
