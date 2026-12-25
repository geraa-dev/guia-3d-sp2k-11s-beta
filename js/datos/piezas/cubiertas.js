/*
  Las piezas de "Cubiertas".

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

export const cubiertas = [
  {
    id: 'topCover',
    nombre: 'Cubierta superior',
    nombreIngles: 'Top cover',
    enManual: 'Imagen 2–2 · 1',
    numeroParte: SIN_NUMERO,
    pagina: '310',
    categoria: 'Cubiertas',
    quitarAntes: [],
    salida: [0, 9, 0],
    tornilleria: [herraje(4, 'Tornillo', 'Torx T20, uno en cada esquina', 'Quitar')],
    herramientas: ['Torx T20'],
    pasos: ['Quitar los 4 tornillos de la cubierta superior con un Torx T20.', 'Levantar la cubierta y retirarla.'],
    alMontar: [
      'Montaje (pág. 311): usar las guías para orientarla, solo entra en una posición. Apretar los 4 tornillos T20.'
    ]
  },
  {
    id: 'leftCover',
    nombre: 'Cubierta lateral izquierda (lado fuente de luz)',
    nombreIngles: 'Left side cover',
    enManual: 'Imagen 2–2 · 7',
    numeroParte: SIN_NUMERO,
    pagina: '300',
    categoria: 'Cubiertas',
    quitarAntes: [],
    lleva: ['leftFilter'],
    salida: [4, 0, 0],
    tornilleria: [herraje(3, 'Manija', 'Manijas con gancho de plástico en el borde superior', 'Destrabar')],
    herramientas: ['Sin herramienta (un desarmador plano ayuda a destrabar)'],
    pasos: [
      'Destrabar la cubierta empujando los ganchos de plástico de las 3 manijas.',
      'Inclinar hacia afuera la parte superior de la cubierta.',
      'Levantar la cubierta y retirarla.'
    ],
    alMontar: [
      'Montaje (pág. 319): apoyarla en el gancho inferior del bastidor, inclinarla sobre los ganchos superiores y empujar hasta que traben las manijas.'
    ],
    nota: 'Lleva dentro el filtro metálico lavable que alimenta el ensamble de enfriamiento DMD: filtro y cubierta salen juntos.'
  },
  {
    id: 'frontCover',
    nombre: 'Cubierta frontal',
    nombreIngles: 'Front cover',
    enManual: 'Imagen 2–2 · 8',
    numeroParte: SIN_NUMERO,
    pagina: '302',
    categoria: 'Cubiertas',
    quitarAntes: [],
    lleva: ['frontFilter'],
    salida: [0, 0, 4],
    tornilleria: [herraje(2, 'Manija', 'Manijas con gancho de plástico en el borde superior', 'Destrabar')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Destrabar la cubierta empujando los ganchos de plástico de las manijas.',
      'Inclinar hacia afuera la parte superior.',
      'Levantar la cubierta y retirarla.'
    ],
    alMontar: [
      'Montaje (pág. 317): apoyarla en el gancho inferior, inclinarla sobre los ganchos superiores del bastidor y empujar hasta que traben las manijas.'
    ],
    nota: 'Si solo vas a revisar o cambiar el filtro, no hace falta apagar el proyector.'
  },
  {
    id: 'lensHolderCover',
    nombre: 'Cubierta del portalente',
    nombreIngles: 'Lens holder cover',
    enManual: 'Imagen 2–2 · 9',
    numeroParte: SIN_NUMERO,
    pagina: '244',
    categoria: 'Cubiertas',
    quitarAntes: ['lens', 'frontCover', 'leftCover'],
    salida: [0, 0, 4],
    tornilleria: [
      herraje(2, 'Tornillo', 'Torx T20 en los costados (se alcanzan sin la cubierta frontal y la izquierda)', 'Quitar')
    ],
    herramientas: ['Torx T20'],
    pasos: [
      'Quitar el lente.',
      'Quitar la cubierta frontal y la izquierda para llegar a los 2 tornillos de la cubierta del portalente.',
      'Quitar los 2 tornillos con un Torx T20.',
      'Retirar la cubierta hacia el frente.'
    ]
  },
  {
    id: 'rearFilterCover',
    nombre: 'Cubierta del filtro trasero',
    nombreIngles: 'Rear filter cover',
    enManual: 'Imagen 2–2 · 3',
    numeroParte: SIN_NUMERO,
    pagina: '304',
    categoria: 'Cubiertas',
    quitarAntes: [],
    salida: [0, 0, -4],
    pasoPrevio: false,
    tornilleria: [herraje(2, 'Manija', 'Manijas con gancho de plástico', 'Destrabar')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Si solo vas a revisar el filtro, no hace falta apagar el proyector.',
      'Destrabar la cubierta empujando los ganchos de plástico de las manijas.',
      'Inclinar hacia afuera la parte superior, levantar la cubierta y retirarla.'
    ],
    alMontar: [
      'Montaje (pág. 316): apoyarla en el gancho inferior del bastidor, inclinarla sobre los ganchos a cada lado del filtro y empujar hasta que traben las manijas.'
    ]
  },
  {
    id: 'rearCover',
    nombre: 'Cubierta trasera completa',
    nombreIngles: 'Rear cover',
    enManual: 'Imagen 2–2 · 2',
    numeroParte: SIN_NUMERO,
    pagina: '306',
    categoria: 'Cubiertas',
    quitarAntes: [],
    salida: [0, 0, -5],
    tornilleria: [
      herraje(2, 'Tornillo', 'Torx T20, uno en cada costado, arriba, donde la cubierta dobla la esquina', 'Quitar')
    ],
    herramientas: ['Torx T20'],
    pasos: [
      'Quitar los 2 tornillos de la parte superior con un Torx T20.',
      'Inclinar hacia afuera la parte superior de la cubierta.',
      'Levantar la cubierta y retirarla.'
    ],
    alMontar: [
      'Montaje (pág. 315): apoyarla en los ganchos inferiores con la cubierta un poco inclinada, cerrarla y apretar los 2 tornillos T20.'
    ],
    nota: 'Es la rejilla de salida de aire: detrás están los ventiladores del enfriador (RPC) y el LDM.'
  },
  {
    id: 'rightCover',
    nombre: 'Cubierta lateral derecha',
    nombreIngles: 'Right side cover',
    enManual: 'Imagen 2–2 · 5',
    numeroParte: SIN_NUMERO,
    pagina: '307',
    categoria: 'Cubiertas',
    quitarAntes: [],
    salida: [-5, 0, 0],
    tornilleria: [herraje(2, 'Tornillo', 'Torx T20 en la parte superior', 'Quitar')],
    herramientas: ['Torx T20'],
    pasos: [
      'Quitar los 2 tornillos de la parte superior con un Torx T20.',
      'Inclinar hacia afuera la parte superior de la cubierta.',
      'Levantar la cubierta y retirarla.'
    ],
    alMontar: [
      'Montaje (pág. 314): apoyarla en los ganchos inferiores con la cubierta inclinada para verlos, cerrarla y apretar los 2 tornillos T20.'
    ],
    nota: 'Detrás quedan la fuente SMPS y la entrada de AC.'
  },
  {
    id: 'operatorCover',
    nombre: 'Cubierta del lado del operador',
    nombreIngles: 'Operator side cover',
    enManual: 'Imagen 2–2 · 6',
    numeroParte: SIN_NUMERO,
    pagina: '308',
    categoria: 'Cubiertas',
    quitarAntes: ['frontCover', 'rightCover'],
    salida: [-5, 0, 0],
    tornilleria: [herraje(2, 'Tornillo', 'Torx T20 en la parte superior', 'Quitar')],
    herramientas: ['Torx T20'],
    pasos: [
      'Quitar la cubierta frontal y la lateral derecha.',
      'Quitar los 2 tornillos de la parte superior con un Torx T20.',
      'Inclinar hacia afuera la parte superior.',
      'Levantar la cubierta y retirarla.'
    ],
    alMontar: [
      'Montaje (pág. 312): apoyarla en el gancho inferior del bastidor un poco inclinada para ver el gancho, cerrarla y apretar los 2 tornillos T20.'
    ],
    nota: 'Es un marco que dobla la esquina delantera: por su ventana se ven la pantalla táctil y los paneles del tarjetero.'
  },
  {
    id: 'mainsCover',
    nombre: 'Cubierta de entrada de AC',
    nombreIngles: 'Mains input cover',
    enManual: 'Imagen 2–3 · 1',
    numeroParte: SIN_NUMERO,
    pagina: '37',
    categoria: 'Cubiertas',
    quitarAntes: ['rightCover'],
    salida: [-4, 0, 0],
    tornilleria: [herraje(2, 'Tornillo', 'Torx T20', 'Quitar')],
    herramientas: ['Torx T20'],
    pasos: [
      'Verificar que el proyector esté desconectado de la red.',
      'Quitar la cubierta lateral derecha.',
      'Quitar los 2 tornillos de la cubierta de entrada de AC con un Torx T20.',
      'Retirar la cubierta: las conexiones eléctricas quedan accesibles.'
    ],
    nota: 'Su etiqueta muestra las conexiones con y sin UPS y los torques: 1.2 Nm en la regleta principal y 0.5 Nm en la de UPS.'
  },
  {
    id: 'smpsCover',
    nombre: 'Cubierta de la fuente SMPS',
    nombreIngles: 'SMPS cover',
    enManual: 'Imagen 2–3 · 2',
    numeroParte: SIN_NUMERO,
    pagina: '47',
    categoria: 'Cubiertas',
    quitarAntes: ['rightCover'],
    salida: [-4, 0, 0],
    tornilleria: [
      herraje(2, 'Tornillo', 'Torx T10', 'Quitar'),
      herraje(1, 'Ganchos', 'Ganchos de la cubierta', 'Liberar deslizando hacia arriba')
    ],
    herramientas: ['Torx T10'],
    pasos: [
      'Quitar la cubierta lateral derecha.',
      'Quitar los 2 tornillos de la cubierta SMPS con un Torx T10.',
      'Deslizar la cubierta hacia arriba para soltar los ganchos y retirarla.'
    ]
  },
  {
    id: 'sealedSide',
    nombre: 'Tapa lateral del compartimento sellado',
    nombreIngles: 'Sealed compartment side cover',
    enManual: 'Imagen 2–3 · 4',
    numeroParte: SIN_NUMERO,
    pagina: '183',
    categoria: 'Cubiertas',
    quitarAntes: ['leftCover', 'topCover'],
    salida: [3, 0, 0],
    tornilleria: [herraje(2, 'Tornillo', 'Torx T20', 'Quitar')],
    herramientas: ['Torx T20'],
    pasos: [
      'Con la cubierta superior y la izquierda ya retiradas.',
      'Quitar los 2 tornillos de la tapa lateral con un Torx T20.',
      'Levantar la tapa y retirarla.'
    ],
    advertencias: ['Solo técnico calificado: este compartimento protege del polvo al procesador de luz.']
  },
  {
    id: 'sealedTop',
    nombre: 'Tapa superior del compartimento sellado',
    nombreIngles: 'Sealed compartment top cover',
    enManual: 'Imagen 2–3 · 3',
    numeroParte: SIN_NUMERO,
    pagina: '184',
    categoria: 'Cubiertas',
    quitarAntes: ['sealedSide'],
    salida: [0, 6, 0],
    tornilleria: [herraje(6, 'Gancho', 'Ganchos que la sujetan', 'Liberar')],
    herramientas: ['Sin herramienta'],
    pasos: [
      'Retirar primero la tapa lateral del compartimento sellado.',
      'Deslizar la tapa superior un poco hacia afuera para liberar los 6 ganchos.',
      'Levantarla y retirarla.'
    ],
    alMontar: [
      'Al cerrar el compartimento (pág. 207) revisar que los 6 ganchos entren y que no quede ningún cable prensado.'
    ]
  }
];
