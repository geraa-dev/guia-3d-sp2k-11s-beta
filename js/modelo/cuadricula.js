/*
  Cuadrícula del piso: cada cuadro mide 100 mm, así también sirve para darse una idea del tamaño.
*/

import { escena } from './escena.js';

const cuadricula = new THREE.GridHelper(60, 60, 0x5b5c63, 0x44454b);

cuadricula.position.y = 0.004;
cuadricula.material.transparent = true;
cuadricula.material.opacity = 0.55;
cuadricula.material.depthWrite = false;
escena.add(cuadricula);
