/*
  Los cinco tipos de tornillo del proyector y la función que los coloca.
*/

import { ESCALA, vector } from './medidas.js';
import { materiales, materialEstandar } from './materiales.js';

/** Piezas de cada tornillo: [forma, m = metal o d = hueco, altura]. */
const FORMAS_TORNILLO = {
  tornillo: [
    [new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20), 'm', 0.025],
    [new THREE.CylinderGeometry(0.027, 0.027, 0.014, 6), 'd', 0.051],
    [new THREE.CylinderGeometry(0.027, 0.027, 0.3, 10), 'm', -0.15]
  ],
  cautivo: [
    [new THREE.CylinderGeometry(0.075, 0.075, 0.07, 24), 'm', 0.035],
    [new THREE.CylinderGeometry(0.092, 0.092, 0.012, 24), 'm', 0.004],
    [new THREE.CylinderGeometry(0.03, 0.03, 0.014, 6), 'd', 0.072],
    [new THREE.CylinderGeometry(0.034, 0.034, 0.3, 10), 'm', -0.15]
  ],
  corto: [
    [new THREE.CylinderGeometry(0.05, 0.05, 0.042, 20), 'm', 0.021],
    [new THREE.CylinderGeometry(0.024, 0.024, 0.012, 6), 'd', 0.043],
    [new THREE.CylinderGeometry(0.022, 0.022, 0.07, 10), 'm', -0.035]
  ],
  mariposa: [
    [new THREE.CylinderGeometry(0.12, 0.12, 0.11, 24), 'm', 0.055],
    [new THREE.CylinderGeometry(0.04, 0.04, 0.3, 10), 'm', -0.15]
  ],
  tuerca: [
    [new THREE.CylinderGeometry(0.085, 0.085, 0.06, 6), 'm', 0.03],
    [new THREE.CylinderGeometry(0.04, 0.04, 0.065, 16), 'd', 0.03]
  ]
};

/** El hueco donde entra la punta del desarmador. */
export const matHueco = materialEstandar({ color: 0x050506, roughness: 0.6 });

/** Cada tornillo ya unido en dos mallas: metal y hueco. */
const mallasTornillo = {};

// Une las formas de cada tornillo en dos mallas.
for (const tipo in FORMAS_TORNILLO) {
  const unir = parte => {
    const formas = FORMAS_TORNILLO[tipo]
      .filter(forma => forma[1] === parte)
      .map(([geometria, , y]) => {
        const vertices = geometria.toNonIndexed();
        vertices.translate(0, y, 0);
        return vertices;
      });
    let vertices = 0;
    formas.forEach(forma => (vertices += forma.attributes.position.count));
    const posiciones = new Float32Array(vertices * 3);
    const normales = new Float32Array(vertices * 3);
    let i = 0;
    formas.forEach(forma => {
      posiciones.set(forma.attributes.position.array, i * 3);
      normales.set(forma.attributes.normal.array, i * 3);
      i += forma.attributes.position.count;
    });
    const unida = new THREE.BufferGeometry();
    unida.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    unida.setAttribute('normal', new THREE.BufferAttribute(normales, 3));
    return unida;
  };
  mallasTornillo[tipo] = [
    [unir('m'), 'm', 0],
    [unir('d'), 'd', 0]
  ];
}

/**
 * Coloca tornillos.
 * @param {string} tipo  tornillo, cautivo, corto, mariposa o tuerca
 * @param {number[][]} puntos  dónde van, en milímetros
 * @param {number[]} haciaAfuera  dirección en que salen
 */
export function tornillos(g, tipo, puntos, haciaAfuera) {
  const eje = vector(...haciaAfuera).normalize();
  const inclinacion = new THREE.Quaternion().setFromUnitVectors(vector(0, 1, 0), eje);
  g.userData.matTornillos = g.userData.matTornillos || {};
  const clave = tipo === 'cautivo' ? 'oxidoNegro' : 'acero';
  const metal = g.userData.matTornillos[clave] || (g.userData.matTornillos[clave] = materiales[clave].clone());

  for (const punto of puntos) {
    const tornillo = new THREE.Group();
    const giratorio = new THREE.Group();
    tornillo.add(giratorio);
    for (const [geometria, parte, y] of mallasTornillo[tipo]) {
      const malla = new THREE.Mesh(geometria, parte === 'm' ? metal : matHueco);
      malla.position.y = y;
      giratorio.add(malla);
    }
    tornillo.quaternion.copy(inclinacion);
    tornillo.position.set(punto[0] * ESCALA, punto[1] * ESCALA, punto[2] * ESCALA);
    tornillo.userData = { lugar: tornillo.position.clone(), eje, giratorio };
    g.add(tornillo);
    g.userData.tornillos.push(tornillo);
  }
}
