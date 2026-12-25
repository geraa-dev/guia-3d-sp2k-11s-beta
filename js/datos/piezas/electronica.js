/*
  Las piezas de "Electrónica".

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

export const electronica = [
  {
    id: 'lcb',
    nombre: 'Tarjeta de control láser (LCB)',
    nombreIngles: 'Laser Control Board',
    categoria: 'Electrónica',
    quitarAntes: ['topCover'],
    salida: [0, 6, 0]
  },
  {
    id: 'miniLsb',
    nombre: 'Tarjeta mini Light Source (miniLSB / control Peltier)',
    nombreIngles: 'mini Light Source Board',
    categoria: 'Electrónica',
    quitarAntes: ['topCover'],
    salida: [0, 6, 0]
  },
  {
    id: 'hsCables',
    nombre: 'Cables de datos de alta velocidad (9)',
    nombreIngles: 'High-speed data cables',
    categoria: 'Electrónica',
    quitarAntes: ['topCover', 'leftCover', 'sealedSide', 'sealedTop'],
    salida: [0, 5, -0.6]
  },
  {
    id: 'fmcb',
    nombre: 'Tarjeta de control de ventiladores y motores (FMCB)',
    nombreIngles: 'Fan and motor control board',
    categoria: 'Electrónica',
    quitarAntes: ['topCover', 'lpFan'],
    salida: [0, 6, 0]
  },
  {
    id: 'fmcbPlate',
    nombre: 'Placa de la FMCB',
    nombreIngles: 'FMCB partition plate',
    categoria: 'Electrónica',
    quitarAntes: ['topCover', 'rightCover', 'frontCover', 'operatorCover', 'lpFan', 'touchDisplay'],
    lleva: ['fmcb'],
    salida: [-4, 1, 0]
  },
  {
    id: 'touchDisplay',
    nombre: 'Pantalla táctil (placa completa)',
    nombreIngles: 'Touch display',
    categoria: 'Electrónica',
    quitarAntes: ['rightCover', 'frontCover', 'operatorCover'],
    lleva: ['touchPcb', 'lcdPanel'],
    salida: [-4, 0, 0]
  },
  {
    id: 'touchPcb',
    nombre: 'Tarjeta de la pantalla táctil',
    nombreIngles: 'Touch display circuit board',
    categoria: 'Electrónica',
    quitarAntes: ['touchDisplay'],
    salida: [1.6, 0.5, 0]
  },
  {
    id: 'lcdPanel',
    nombre: 'Pantalla LCD',
    nombreIngles: 'LCD screen',
    categoria: 'Electrónica',
    quitarAntes: ['touchDisplay', 'touchPcb'],
    salida: [1.6, -0.6, -0.6]
  },
  {
    id: 'cinemaController',
    nombre: 'Cinema controller',
    nombreIngles: 'Cinema controller board',
    categoria: 'Electrónica',
    quitarAntes: [],
    lleva: ['battery'],
    salida: [-5, 0, 0]
  },
  {
    id: 'battery',
    nombre: 'Pila CR1220 del cinema controller',
    nombreIngles: 'Cinema controller battery',
    categoria: 'Electrónica',
    quitarAntes: ['cinemaController'],
    salida: [0, 1.6, 0]
  },
  {
    id: 'icmpx',
    nombre: 'ICMP-X (servidor de medios integrado)',
    nombreIngles: 'ICMP-X board',
    categoria: 'Electrónica',
    quitarAntes: ['rightCover', 'frontCover', 'operatorCover'],
    lleva: ['disk1', 'disk2', 'disk3', 'icmpPlate', 'icmpStorage', 'icmpCap', 'icmpBattery'],
    salida: [-5, 0, 0]
  },
  {
    id: 'icmpPlate',
    nombre: 'Placa de discos del ICMP-X',
    nombreIngles: 'ICMP-X HDD plate, disk backplane and security board',
    categoria: 'Electrónica',
    quitarAntes: ['disk1', 'disk2', 'disk3', 'icmpx'],
    porAbajo: 1,
    salida: [0, 1, 0]
  },
  {
    id: 'icmpStorage',
    nombre: 'Controladora de discos del ICMP-X',
    nombreIngles: 'ICMP-X storage controller board',
    categoria: 'Electrónica',
    quitarAntes: ['icmpPlate'],
    porAbajo: 1,
    vista: [0.5, 1.1, -0.75],
    salida: [0, 1, 0]
  },
  {
    id: 'icmpCap',
    nombre: 'Tapa de las pilas del ICMP-X',
    nombreIngles: 'ICMP-X battery cover',
    categoria: 'Electrónica',
    quitarAntes: ['icmpx'],
    porAbajo: 1,
    vista: [0.5, 1.1, -0.75],
    salida: [0, 1, 0]
  },
  {
    id: 'icmpBattery',
    nombre: 'Pila CR2477N del ICMP-X',
    nombreIngles: 'ICMP-X battery',
    categoria: 'Electrónica',
    quitarAntes: ['icmpCap'],
    porAbajo: 1,
    vista: [0.5, 1.1, -0.75],
    salida: [0, 1, 0]
  },
  {
    id: 'disk1',
    nombre: 'Disco 1 del ICMP-X',
    nombreIngles: 'ICMP-X storage device 1',
    categoria: 'Electrónica',
    quitarAntes: [],
    salida: [-4, -0.6, -0.6]
  },
  {
    id: 'disk2',
    nombre: 'Disco 2 del ICMP-X',
    nombreIngles: 'ICMP-X storage device 2',
    categoria: 'Electrónica',
    quitarAntes: [],
    salida: [-4, -0.6, 0]
  },
  {
    id: 'disk3',
    nombre: 'Disco 3 del ICMP-X',
    nombreIngles: 'ICMP-X storage device 3',
    categoria: 'Electrónica',
    quitarAntes: [],
    salida: [-4, -0.6, 0.6]
  },
  {
    id: 'partition',
    nombre: 'Placa divisoria del tarjetero',
    nombreIngles: 'Card cage partition plate',
    categoria: 'Electrónica',
    quitarAntes: ['cinemaController', 'icmpx'],
    salida: [-4, 0.2, 0]
  },
  {
    id: 'idCard',
    nombre: 'Tarjeta de identificación del proyector',
    nombreIngles: 'Projector ID card',
    categoria: 'Electrónica',
    quitarAntes: ['cinemaController'],
    salida: [-2.6, 0.8, 0.4]
  },
  {
    id: 'backplane',
    nombre: 'Backplane de señales',
    nombreIngles: 'Signal backplane',
    categoria: 'Electrónica',
    quitarAntes: [
      'topCover',
      'frontCover',
      'leftCover',
      'rightCover',
      'operatorCover',
      'sealedSide',
      'sealedTop',
      'lpFan',
      'hsCables',
      'touchDisplay',
      'cinemaController',
      'icmpx',
      'fmcbPlate',
      'partition',
      'idCard'
    ],
    salida: [-6, 0.8, 0]
  }
];
