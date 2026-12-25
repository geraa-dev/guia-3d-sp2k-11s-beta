/*
  Las piezas de "Energía".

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

export const energia = [
  {
    id: 'mainsBoard',
    nombre: 'Tarjeta de entrada de AC (mains board)',
    nombreIngles: 'Mains input board',
    categoria: 'Energía',
    quitarAntes: ['rightCover', 'mainsCover'],
    salida: [-4, 0, 0]
  },
  {
    id: 'smps',
    nombre: 'Ensamble de la fuente SMPS',
    nombreIngles: 'SMPS assembly',
    categoria: 'Energía',
    quitarAntes: ['rightCover', 'smpsCover'],
    lleva: ['smpsBoard'],
    salida: [-5, 0, 0]
  },
  {
    id: 'smpsBoard',
    nombre: 'Tarjeta SMPS',
    nombreIngles: 'SMPS board',
    categoria: 'Energía',
    quitarAntes: ['smps'],
    salida: [-2.4, 0, 0]
  }
];
