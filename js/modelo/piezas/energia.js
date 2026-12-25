/*
  Cómo se dibuja cada pieza de "Energía".

  Cada función recibe el grupo vacío de la pieza (g) y le agrega sus formas.
  Las medidas son milímetros del proyector (ver modelo/medidas.js).
*/

import { ESCALA } from '../medidas.js';
import { matCuadros, materiales } from '../materiales.js';
import { caja, cilindro, etiqueta, grupo, torneado, tubo } from '../geometria.js';
import { tornillos } from '../tornillos.js';
import { dibujarTarjeta } from '../tarjetas/tarjeta.js';

export const energia = {
  /** Tarjeta de entrada de AC (mains board) · Mains input board */
  mainsBoard(g) {
    dibujarTarjeta(g, 'mainsBoard');

    // Pasacables.
    caja(g, -316, -302, 50, 90, -238, -138, materiales.negro);
    [-214, -160].forEach(z => {
      cilindro(g, 14, 16, 'y', -300, 62, z, materiales.plasticoAbrazadera, 8);
      cilindro(g, 11, 14, 'y', -300, 48, z, materiales.plasticoAbrazadera, 20);
    });
    tubo(
      g,
      [
        [-300, 50, -160],
        [-306, 22, -160],
        [-322, 6, -175],
        [-330, 5, -230]
      ],
      7.5,
      materiales.plasticoAbrazadera
    );
    tornillos(
      g,
      'tornillo',
      [
        [-316, 82, -230],
        [-316, 82, -146]
      ],
      [-1, 0, 0]
    );
  },

  /** Ensamble de la fuente SMPS · SMPS assembly */
  smps(g) {
    caja(g, -222, -219, 155, 378, -335, -5, materiales.aluminio);
    caja(g, -275, -219, 375, 378, -335, -5, materiales.aluminio);
    caja(g, -275, -219, 155, 158, -335, -5, materiales.aluminio);
    caja(g, -275, -272, 368, 378, -335, -5, materiales.aluminio);
    const e = matCuadros(3.5, 14);
    [
      [-337, -335],
      [-5, -3]
    ].forEach(([a, b]) => caja(g, -275, -219, 155, 378, a, b, e));
    [[-325], [-12]].forEach(([z]) => {
      tubo(
        g,
        [
          [-272, 206, z],
          [-290, 206, z],
          [-299, 214, z],
          [-300, 266, z],
          [-299, 318, z],
          [-290, 326, z],
          [-272, 326, z]
        ],
        5.5,
        materiales.plasticoRojo
      );
      [206, 326].forEach(y => cilindro(g, 7, 3, 'x', -274, y, z, materiales.plasticoRojo, 18));
    });
    etiqueta(g, materiales.codigoBarras, 64, 20, -247, 378.6, -190, '+y');
    [
      [-262, -270],
      [-230, -150],
      [-256, -90]
    ].forEach(([x, z]) => caja(g, x - 4, x + 4, 378, 378.4, z - 3, z + 3, materiales.metalOscuro));
    tornillos(
      g,
      'tornillo',
      [
        [-262, 378, -300],
        [-262, 378, -30]
      ],
      [0, 1, 0]
    );
  },

  /** Tarjeta SMPS · SMPS board */
  smpsBoard(g) {
    dibujarTarjeta(g, 'smpsBoard');
    caja(g, -262, -226, 297, 307, -286, -34, materiales.aluminio);
    for (let i = 0; i < 4; i++) {
      caja(g, -262, -226, 298.4 + i * 2.2, 299.2 + i * 2.2, -287, -33, materiales.metalOscuro);
    }
    caja(g, -258, -226, 231, 244, -160, -22, materiales.aluminio);
    for (let i = 0; i < 4; i++) {
      caja(g, -258.4, -226, 233 + i * 2.8, 234 + i * 2.8, -161, -21, materiales.metalOscuro);
    }
    for (let i = 0; i < 9; i++) {
      caja(g, -268, -262, 303, 313, -280 + i * 29, -270 + i * 29, materiales.negro);
      cilindro(g, 2, 3, 'x', -265, 302, -275 + i * 29, materiales.acero, 8);
    }
    [-145, -97, -48].forEach(z => {
      caja(g, -264, -226, 263, 289, z - 19, z + 19, materiales.amarilloClaro);
      caja(g, -258, -226, 254, 298, z - 12, z + 12, materiales.bobina);
      caja(g, -264.6, -264, 269, 283, z - 15, z + 15, materiales.plasticoBlanco);
      [256, 294].forEach(y => caja(g, -262, -230, y - 3, y + 3, z - 16, z + 16, materiales.metalOscuro));
    });
    caja(g, -260, -226, 252, 292, -210, -182, materiales.metalOscuro);
    caja(g, -264, -226, 259, 286, -202, -190, materiales.amarilloClaro);
    for (let i = 0; i < 5; i++) {
      caja(g, -262, -228, 262 + i * 5, 264 + i * 5, -203, -189, materiales.bobina);
    }
    [
      [-262, 262],
      [-262, 230]
    ].forEach(([z, y]) => {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        const q = grupo(g, [-248, y + Math.cos(a) * 10, z + Math.sin(a) * 10], [(a * 180) / Math.PI, 0, 0]);
        const t = new THREE.Mesh(new THREE.TorusGeometry(4.6 * ESCALA, 1.1 * ESCALA, 6, 12), materiales.bobina);
        t.rotation.set(0, 0, 0);
        q.add(t);
      }
      torneado(
        g,
        [
          [6.4, 0],
          [13.6, 0],
          [13.6, 9],
          [6.4, 9],
          [6.4, 0]
        ],
        'x',
        -252.5,
        y,
        z,
        materiales.metalOscuro,
        28
      );
    });
    [
      [-256, 194],
      [-258, 312],
      [-224, 312],
      [-292, 206]
    ].forEach(([z, y]) => caja(g, -252, -226, y, y + 20, z - 13, z + 13, materiales.capacitorAzul));
    for (let i = 0; i < 3; i++) {
      [344, 361].forEach(y => {
        const q = grupo(g, [-237, y, -246 + i * 27]);
        for (let j = 0; j < 7; j++) {
          const t = new THREE.Mesh(new THREE.TorusGeometry(6.8 * ESCALA, 1.5 * ESCALA, 6, 18), materiales.bobina);
          t.position.z = (-9 + j * 3) * ESCALA;
          q.add(t);
        }
      });
    }
    for (let i = 0; i < 5; i++) {
      caja(g, -256, -226, 312, 326, -150 + i * 28, -130 + i * 28, materiales.capacitorAzul);
      caja(g, -256, -226, 328, 350, -148 + i * 28, -138 + i * 28, i % 2 ? materiales.amarilloClaro : materiales.wR);
      caja(g, -252, -226, 328, 346, -134 + i * 28, -126 + i * 28, materiales.negro);
    }
    [
      [-160, 218],
      [-148, 206],
      [-136, 218],
      [-110, 218],
      [-98, 206],
      [-87, 218],
      [-62, 212],
      [-42, 212],
      [-212, 247],
      [-175, 240],
      [-175, 228],
      [-222, 264]
    ].forEach(([z, y]) => {
      cilindro(g, 6, 24, 'x', -238, y, z, materiales.plasticoBlanco, 20);
      cilindro(g, 5.4, 0.6, 'x', -250.2, y, z, materiales.acero, 20);
    });
    cilindro(g, 8, 18, 'x', -236, 216, -210, materiales.amarillo, 20);
  }
};
