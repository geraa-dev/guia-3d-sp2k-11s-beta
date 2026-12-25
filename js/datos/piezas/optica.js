/*
  Las piezas de "Óptica".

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

import { herraje, SIN_NUMERO } from '../textos.js';

export const optica = [
  {
    id: 'lens',
    nombre: 'Lente de proyección',
    nombreIngles: 'Projection lens',
    enManual: '—',
    numeroParte: SIN_NUMERO,
    pagina: '235',
    categoria: 'Óptica',
    quitarAntes: [],
    salida: [0, 0, 5],
    tornilleria: [herraje(1, 'Manija', 'Manija de bloqueo del portalente', 'Deslizar a "unlocked"')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Sostener el lente con una mano.',
      'Deslizar la manija de bloqueo hacia afuera y luego a la posición "unlocked".',
      'Sacar el lente con cuidado.',
      'Poner las tapas del lente en ambos lados y la tapa contra polvo en la abertura del proyector.'
    ]
  },
  {
    id: 'lensHolder',
    nombre: 'Portalente motorizado',
    nombreIngles: 'Lens holder',
    categoria: 'Óptica',
    quitarAntes: ['lens', 'frontCover', 'leftCover', 'lensHolderCover'],
    salida: [0, 0, 5]
  },
  {
    id: 'lightPipeCover',
    nombre: 'Cubierta del tubo de luz (con espejo de pliegue)',
    nombreIngles: 'Light pipe cover',
    categoria: 'Óptica',
    quitarAntes: ['topCover', 'leftCover', 'dmdCooling', 'slotCovers'],
    lleva: ['lightSensor', 'foldMirror'],
    salida: [3, 0, 0]
  },
  {
    id: 'slotCovers',
    nombre: 'Tapas de las ranuras de ajuste (2)',
    nombreIngles: 'Adjustment slot covers',
    categoria: 'Óptica',
    quitarAntes: ['topCover', 'leftCover', 'dmdCooling'],
    salida: [2.4, 0.4, 0]
  },
  {
    id: 'lightSensor',
    nombre: 'Sensor de luz (CLO)',
    nombreIngles: 'Light sensor',
    categoria: 'Óptica',
    quitarAntes: ['leftCover'],
    salida: [2, 1, 0]
  },
  {
    id: 'foldMirror',
    nombre: 'Espejo de pliegue',
    nombreIngles: 'Fold mirror',
    categoria: 'Óptica',
    quitarAntes: ['lightPipeCover'],
    salida: [-1.6, 1.4, -1.2]
  },
  {
    id: 'lens2',
    nombre: 'Lente 2 del tubo de luz',
    nombreIngles: 'Light pipe lens 2',
    categoria: 'Óptica',
    quitarAntes: ['lightPipeCover'],
    salida: [3, 0, 0.3]
  },
  {
    id: 'lens3',
    nombre: 'Lente 3 del tubo de luz (zoom)',
    nombreIngles: 'Light pipe lens 3 (zoom)',
    categoria: 'Óptica',
    quitarAntes: ['lightPipeCover'],
    salida: [3, 0, 0.9]
  },
  {
    id: 'lens4',
    nombre: 'Lente 4 del tubo de luz',
    nombreIngles: 'Light pipe lens 4',
    categoria: 'Óptica',
    quitarAntes: ['lightPipeCover'],
    salida: [3, -0.6, 1.2]
  },
  {
    id: 'notchCover',
    nombre: 'Tapa de acceso al filtro notch',
    nombreIngles: 'Notch filter access plate',
    categoria: 'Óptica',
    quitarAntes: ['leftCover'],
    salida: [2.4, 1.2, 0]
  },
  {
    id: 'notchFilter',
    nombre: 'Filtro notch',
    nombreIngles: 'Notch filter',
    categoria: 'Óptica',
    quitarAntes: ['leftCover', 'notchCover'],
    salida: [2.6, 2.2, 0.4]
  },
  {
    id: 'rodAssembly',
    nombre: 'Ensamble de varilla integradora',
    nombreIngles: 'Rod assembly',
    categoria: 'Óptica',
    quitarAntes: ['lightPipeCover'],
    lleva: ['intRod'],
    salida: [4, 0, 0]
  },
  {
    id: 'intRod',
    nombre: 'Varilla integradora',
    nombreIngles: 'Integration rod',
    categoria: 'Óptica',
    quitarAntes: ['rodAssembly'],
    salida: [1.4, 1.2, 0]
  },
  {
    id: 'lightProcessor',
    nombre: 'Procesador de luz (motor DLP)',
    nombreIngles: 'Light processor',
    categoria: 'Óptica',
    quitarAntes: ['topCover', 'leftCover', 'sealedSide', 'sealedTop', 'lpFan', 'hsCables'],
    salida: [0, 7, 0]
  }
];
