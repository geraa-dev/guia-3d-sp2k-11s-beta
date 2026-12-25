/*
  Las piezas de "Láser".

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

export const laser = [
  {
    id: 'ldmBracket',
    nombre: 'Soporte trasero del LDM',
    nombreIngles: 'LDM bracket',
    enManual: '—',
    numeroParte: SIN_NUMERO,
    pagina: '60',
    categoria: 'Láser',
    quitarAntes: ['rearCover'],
    salida: [0, 2, -4],
    tornilleria: [herraje(1, 'Tornillo', 'Torx T20, al centro del soporte', 'Quitar')],
    herramientas: ['Torx T20'],
    pasos: [
      'Quitar la cubierta trasera.',
      'Solo en SP2K-15S: apartar el marco del ventilador n.º 16 (3 tornillos T20); no hace falta desconectarlo.',
      'Quitar el tornillo del soporte con un Torx T20.',
      'Retirar el soporte.'
    ]
  },
  {
    id: 'ldm',
    nombre: 'Módulo controlador láser (LDM)',
    nombreIngles: 'Laser Driver Module',
    enManual: 'Imagen 2–4 · 2',
    numeroParte: SIN_NUMERO,
    pagina: '60',
    categoria: 'Láser',
    quitarAntes: ['rearCover', 'ldmBracket'],
    lleva: ['ldmCover', 'ldmB1', 'ldmB2', 'ldm24', 'ldmB7', 'ldmB8', 'ldmFans'],
    salida: [0, 0, -6],
    tornilleria: [
      herraje(
        8,
        'Conector',
        'Cara trasera: J9 (a la LCB), AC, tierra y las salidas de las ranuras 1, 2, 6, 7 y 8',
        'Desconectar'
      )
    ],
    herramientas: ['Torx T20'],
    pasos: [
      'Quitar la cubierta trasera.',
      'Solo en SP2K-15S: quitar el marco del ventilador n.º 16 (3 tornillos T20). El 11S no lo lleva.',
      'Quitar el soporte trasero del LDM.',
      'Desconectar todo el cableado del LDM.',
      'Jalar con cuidado el LDM hacia atrás y sacarlo.'
    ],
    advertencias: [
      'No mezclar tarjetas controladoras: cada ranura lleva un tipo con distinta potencia y corriente (pág. 55).'
    ],
    alMontar: [
      'Montaje (pág. 87): meterlo por atrás, reconectar el cableado y volver a poner el soporte con su tornillo T20.'
    ],
    nota: 'Caja de estilo nuevo (tornillos Torx). Va acostado atrás, entre la fuente SMPS y el radiador, debajo de las tarjetas LCB y miniLSB, que se quedan en el proyector. Visto por atrás, la ranura 8 queda arriba y la 1 abajo.'
  },
  {
    id: 'ldmCover',
    nombre: 'Tapa del LDM y rieles de fijación',
    nombreIngles: 'LDM cover plate and fixation rails',
    enManual: '—',
    numeroParte: SIN_NUMERO,
    pagina: '62–63',
    categoria: 'Láser',
    quitarAntes: ['ldm'],
    salida: [4, 0, 0],
    tornilleria: [
      herraje(3, 'Tornillo', 'Cara trasera, Torx T10', 'Quitar'),
      herraje(2, 'Tornillo', 'Canto superior, Torx T10', 'Quitar'),
      herraje(3, 'Tornillo', 'Cara de ventiladores, Torx T10, con 2 lengüetas y roldanas', 'Quitar')
    ],
    herramientas: ['Torx T10'],
    pasos: [
      'Poner el LDM en una superficie firme.',
      'Quitar los 3 tornillos de la cara trasera y los 2 del canto superior con un Torx T10.',
      'Quitar los 3 tornillos de la otra cara; guardar las 2 lengüetas y las roldanas.',
      'Retirar la tapa.',
      'Retirar los 2 rieles de fijación que sujetan las tarjetas.'
    ],
    alMontar: ['No olvidar las 2 roldanas ni las lengüetas de los extremos (pág. 83).'],
    nota: 'En la caja de estilo viejo los tornillos son hexagonales: Allen 2.5 mm.'
  },
  {
    id: 'ldmB1',
    nombre: 'Tarjeta controladora láser azul, ranura 1',
    nombreIngles: 'Blue laser driver board',
    categoria: 'Láser',
    quitarAntes: ['ldm', 'ldmCover'],
    salida: [4, 0, 0]
  },
  {
    id: 'ldmB2',
    nombre: 'Tarjeta controladora láser azul, ranura 2',
    nombreIngles: 'Blue laser driver board',
    categoria: 'Láser',
    quitarAntes: ['ldm', 'ldmCover'],
    salida: [4, 0, 0]
  },
  {
    id: 'ldmB7',
    nombre: 'Tarjeta controladora láser roja, ranura 7',
    nombreIngles: 'Red laser driver board',
    categoria: 'Láser',
    quitarAntes: ['ldm', 'ldmCover'],
    salida: [4, 0, 0]
  },
  {
    id: 'ldmB8',
    nombre: 'Tarjeta controladora láser azul, ranura 8',
    nombreIngles: 'Blue laser driver board',
    categoria: 'Láser',
    quitarAntes: ['ldm', 'ldmCover'],
    salida: [4, 0, 0]
  },
  {
    id: 'ldm24',
    nombre: 'Módulo de +24 V del LDM, ranura 6',
    nombreIngles: '+24V power module',
    categoria: 'Láser',
    quitarAntes: ['ldm', 'ldmCover'],
    salida: [4, 0, 0]
  },
  {
    id: 'lightSource',
    nombre: 'Fuente de luz láser',
    nombreIngles: 'Light source',
    categoria: 'Láser',
    quitarAntes: ['topCover', 'rearCover', 'leftCover', 'rpc', 'dmdCooling'],
    lleva: ['phosphor', 'plate1', 'plate2', 'plate5', 'cold7', 'peltier7', 'plate7'],
    salida: [0, 7, 0]
  },
  {
    id: 'phosphor',
    nombre: 'Rueda de fósforo con su disipador',
    nombreIngles: 'Phosphor wheel assembly',
    categoria: 'Láser',
    quitarAntes: ['topCover', 'rearCover', 'leftCover', 'rpc'],
    salida: [0, 0, -4]
  },
  {
    id: 'plate2',
    nombre: 'Placa láser azul 2',
    nombreIngles: 'Blue laser plate 2',
    categoria: 'Láser',
    quitarAntes: ['topCover', 'leftCover'],
    salida: [0, 5, 0]
  },
  {
    id: 'plate1',
    nombre: 'Placa láser azul 1',
    nombreIngles: 'Blue laser plate 1',
    categoria: 'Láser',
    quitarAntes: ['lightSource'],
    salida: [-4, 1, 0]
  },
  {
    id: 'plate5',
    nombre: 'Placa láser azul 5',
    nombreIngles: 'Blue laser plate 5',
    categoria: 'Láser',
    quitarAntes: ['lightSource'],
    salida: [0, 1, 4]
  },
  {
    id: 'cold7',
    nombre: 'Placa fría de la láser roja 7 (con abrazadera y marco)',
    nombreIngles: 'Red laser cold plate, clamp and bracket',
    categoria: 'Láser',
    quitarAntes: ['topCover'],
    salida: [0, 5, 0]
  },
  {
    id: 'peltier7',
    nombre: 'Elemento Peltier de la láser roja 7',
    nombreIngles: 'Peltier element',
    categoria: 'Láser',
    quitarAntes: ['cold7'],
    salida: [0, 5, 0]
  },
  {
    id: 'plate7',
    nombre: 'Placa láser roja 7',
    nombreIngles: 'Red laser plate 7',
    categoria: 'Láser',
    quitarAntes: ['cold7', 'peltier7'],
    salida: [0, 5, 0]
  }
];
