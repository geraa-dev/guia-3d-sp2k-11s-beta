/*
  El cubo de la esquina, para ver el proyector de frente, de lado, de arriba...
*/

import { porId } from '../utiles/pantalla.js';
import { vector } from '../modelo/medidas.js';
import { vistaGeneral } from './camara.js';

/** Caras del cubo: [texto, giro en CSS, desde dónde se mira]. */
const CARAS_CUBO = [
  ['Frente', 'rotateY(0deg)', [0, 0.12, 1]],
  ['Atrás', 'rotateY(180deg)', [0, 0.12, -1]],
  ['Fuente<br>de luz', 'rotateY(90deg)', [1, 0.12, 0]],
  ['Lado<br>operador', 'rotateY(-90deg)', [-1, 0.12, 0]],
  ['Arriba', 'rotateX(90deg)', [0, 1, 0.02]],
  ['Abajo', 'rotateX(-90deg)', [0, -0.9, 0.4]]
];

/** El cubo de vistas. */
export const cubo = porId('cube');

// Un botón por cara.
cubo.innerHTML = CARAS_CUBO.map((cara, i) => `<button type="button" data-f="${i}">${cara[0]}</button>`).join('');

/** Coloca las seis caras según el tamaño del cubo. */
const armarCubo = () => {
  const mitad = cubo.offsetWidth / 2;
  [...cubo.children].forEach((cara, i) => (cara.style.transform = CARAS_CUBO[i][1] + ` translateZ(${mitad}px)`));
};

armarCubo();
addEventListener('resize', armarCubo);

// Tocar una cara gira la vista.
cubo.onclick = evento => {
  const boton = evento.target.closest('button');
  if (boton) {
    vistaGeneral(vector(...CARAS_CUBO[+boton.dataset.f][2]));
  }
};
