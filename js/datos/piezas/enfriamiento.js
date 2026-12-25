/*
  Las piezas de "Enfriamiento".

  Campos de cada pieza:
    id             nombre interno; los demás archivos la buscan por él
    nombre         como sale en la guía; nombreIngles, como sale en el manual
    enManual       número en los dibujos del manual (págs. 17 y 18)
    numeroParte, pagina, categoria
    quitarAntes    piezas que estorban: hay que quitarlas primero
    salida         hacia dónde sale [x, y, z], si no tiene recorrido en datos/recorridos.js
    tornilleria    qué soltar: herraje(cantidad, tipo, detalle, acción)
    herramientas, pasos, advertencias, alMontar, nota
    lleva          piezas que salen montadas en esta
    salenConElla   piezas que se quitan solas cuando sale esta
    porAbajo       true si hay que voltear su módulo para sacarla
*/

export const enfriamiento = [
  {
    id: 'smpsFans',
    nombre: 'Ventiladores del compartimento SMPS (2)',
    nombreIngles: 'SMPS compartment fans',
    categoria: 'Enfriamiento',
    quitarAntes: ['rightCover', 'topCover', 'smps'],
    salida: [-3, 0, -1]
  },
  {
    id: 'ldmFans',
    nombre: 'Ventiladores del LDM (2)',
    nombreIngles: 'LDM fans',
    categoria: 'Enfriamiento',
    quitarAntes: ['ldm', 'ldmCover'],
    salida: [2, 2, 2]
  },
  {
    id: 'rpc',
    nombre: 'Ensamble enfriador con bomba (RPC)',
    nombreIngles: 'Cooler assembly (Radiator, Pump, Compensator)',
    categoria: 'Enfriamiento',
    quitarAntes: ['topCover', 'rearCover'],
    lleva: ['rpcGrey', 'rpcFans'],
    salida: [0, 0, -6]
  },
  {
    id: 'rpcGrey',
    nombre: 'Cubierta gris del enfriador (entrada de aire)',
    nombreIngles: 'Grey polypropylene cover',
    categoria: 'Enfriamiento',
    quitarAntes: ['rpc'],
    salida: [0, -2, 2]
  },
  {
    id: 'rpcFans',
    nombre: 'Ventiladores del enfriador (5, 6, 7 y 8)',
    nombreIngles: 'Cooler assembly fans',
    categoria: 'Enfriamiento',
    quitarAntes: ['rpc', 'rpcGrey'],
    salida: [0, 5, 0]
  },
  {
    id: 'dmdCooling',
    nombre: 'Ensamble de enfriamiento DMD (Extra RF)',
    nombreIngles: 'DMD cooling assembly',
    categoria: 'Enfriamiento',
    quitarAntes: ['topCover', 'leftCover'],
    lleva: ['fan9'],
    salida: [4, 0, 0]
  },
  {
    id: 'fan9',
    nombre: 'Ventilador 9 del ensamble de enfriamiento DMD',
    nombreIngles: 'DMD cooling assembly fan',
    categoria: 'Enfriamiento',
    quitarAntes: ['dmdCooling'],
    salida: [1.8, 0.6, 0]
  },
  {
    id: 'lpFan',
    nombre: 'Ensamble del ventilador del procesador de luz',
    nombreIngles: 'Light processor fan assembly',
    categoria: 'Enfriamiento',
    quitarAntes: ['topCover', 'frontCover', 'dmdFilter'],
    lleva: ['lpLid', 'fanR', 'fanG', 'fanB', 'airSensor'],
    salida: [0, 6, 0]
  },
  {
    id: 'airSensor',
    nombre: 'Sensor de entrada de aire',
    nombreIngles: 'Air inlet sensor',
    categoria: 'Enfriamiento',
    quitarAntes: ['topCover'],
    salida: [-1.4, 3, -0.6]
  },
  {
    id: 'lpLid',
    nombre: 'Tapa del ensamble del ventilador',
    nombreIngles: 'Fan assembly top cover',
    categoria: 'Enfriamiento',
    quitarAntes: ['lpFan'],
    salida: [-1, 2, 0]
  },
  {
    id: 'fanR',
    nombre: 'Ventilador del DMD rojo',
    nombreIngles: 'Red DMD fan',
    categoria: 'Enfriamiento',
    quitarAntes: ['lpFan', 'lpLid'],
    salida: [1.7, 1.6, 0]
  },
  {
    id: 'fanG',
    nombre: 'Ventilador del DMD verde',
    nombreIngles: 'Green DMD fan',
    categoria: 'Enfriamiento',
    quitarAntes: ['lpFan', 'lpLid'],
    salida: [1.7, 1.6, -0.7]
  },
  {
    id: 'fanB',
    nombre: 'Ventilador del DMD azul',
    nombreIngles: 'Blue DMD fan',
    categoria: 'Enfriamiento',
    quitarAntes: ['lpFan', 'lpLid'],
    salida: [1.7, 1.6, 0.7]
  },
  {
    id: 'ccFans',
    nombre: 'Ventiladores del tarjetero (4)',
    nombreIngles: 'Card cage fans holder',
    categoria: 'Enfriamiento',
    quitarAntes: ['topCover', 'frontCover', 'lpFan'],
    salida: [0, 5, 1]
  }
];
