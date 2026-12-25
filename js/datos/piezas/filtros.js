/*
  Las piezas de "Filtros".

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

import { CUIDADO_FILTRO, FILTRO_MOJADO, herraje, SIN_NUMERO } from '../textos.js';

export const filtros = [
  {
    id: 'leftFilter',
    nombre: 'Filtro lateral izquierdo (metálico lavable)',
    nombreIngles: 'Left side filter',
    enManual: 'Imagen 2–2 · 4',
    numeroParte: SIN_NUMERO,
    pagina: '326',
    categoria: 'Filtros',
    quitarAntes: ['leftCover'],
    salida: [2, 2, 0],
    tornilleria: [herraje(1, 'Gancho', 'Gancho de plástico que traba el filtro en la cubierta', 'Empujar')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Quitar la cubierta lateral izquierda y apoyarla en una superficie firme y plana.',
      'Fijarse dónde queda la etiqueta "This face inside" (toma una foto).',
      'Empujar el gancho de plástico para destrabar el filtro.',
      'Sacar el filtro de la cubierta.',
      CUIDADO_FILTRO
    ],
    advertencias: [
      'Reinstalarlo con la misma orientación: la etiqueta va hacia el interior del proyector.',
      FILTRO_MOJADO
    ]
  },
  {
    id: 'frontFilter',
    nombre: 'Filtro frontal',
    nombreIngles: 'Front dust filter',
    enManual: 'Imagen 2–2 · 4',
    numeroParte: SIN_NUMERO,
    pagina: '324',
    categoria: 'Filtros',
    quitarAntes: ['frontCover'],
    salida: [0, 2, 2],
    pasoPrevio: false,
    tornilleria: [herraje(1, 'Gancho', 'Gancho de plástico del portafiltro', 'Empujar')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Para revisar el filtro no hace falta apagar el proyector.',
      'Quitar la cubierta frontal y apoyarla en una superficie firme y plana.',
      'Empujar el gancho de plástico para destrabar el filtro de la cubierta.',
      'Sacar el filtro.',
      CUIDADO_FILTRO,
      'Al regresarlo, meterlo completo con la flecha de flujo apuntando hacia adentro.'
    ],
    advertencias: [FILTRO_MOJADO],
    nota: 'En zonas donde se come palomitas el aire es grasoso y la grasa se acumula en unos meses.'
  },
  {
    id: 'dmdFilter',
    nombre: 'Filtro DMD (filtro del motor)',
    nombreIngles: 'DMD cooling filter',
    enManual: 'Imagen 2–3 · 5',
    numeroParte: SIN_NUMERO,
    pagina: '325',
    categoria: 'Filtros',
    quitarAntes: ['frontCover'],
    salida: [0, 2, 3],
    pasoPrevio: false,
    tornilleria: [herraje(1, 'Soporte', 'Soporte del filtro', 'Desprender')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Quitar la cubierta frontal: el filtro DMD queda a la vista.',
      'Desprender el filtro de su soporte.',
      CUIDADO_FILTRO,
      'Colocar el filtro limpio completo, con la flecha de flujo hacia adentro.'
    ],
    advertencias: [FILTRO_MOJADO],
    nota: 'Va al frente del ensamble del ventilador del procesador de luz; sus ganchos quedan detrás del marco frontal.'
  },
  {
    id: 'rearFilter',
    nombre: 'Filtro de polvo trasero',
    nombreIngles: 'Rear dust filter',
    enManual: 'Imagen 2–2 · 4',
    numeroParte: SIN_NUMERO,
    pagina: '328',
    categoria: 'Filtros',
    quitarAntes: ['rearFilterCover'],
    salida: [0, 0, -4],
    pasoPrevio: false,
    tornilleria: [herraje(1, 'Gancho', 'Gancho de plástico en la manija del filtro', 'Empujar')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Quitar la cubierta del filtro trasero: el filtro queda a la vista.',
      'Empujar el gancho de plástico de la manija para destrabarlo.',
      'Deslizar el filtro hacia afuera del proyector.',
      CUIDADO_FILTRO
    ],
    advertencias: [FILTRO_MOJADO],
    nota: 'Filtra el aire que entra por abajo al ensamble enfriador (RPC).'
  }
];
