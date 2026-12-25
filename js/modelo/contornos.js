/*
  Las piezas que todavía no están abiertas en la beta: cuerpo oscuro y contorno naranja.
  Se hace al final, cuando ya está armado todo el modelo.
*/

import { estaAbierta } from '../datos/beta.js';
import { PIEZAS } from '../datos/piezas/index.js';
import { matCable } from '../conectores/armar-cables.js';
import { modelos } from './armado.js';

/** Las líneas más cortas que esto no se dibujan, para que no quede encimado (1 = 100 mm). */
const LARGO_MINIMO = 0.11;

const NARANJA = new THREE.Color(0xff6a13).convertSRGBToLinear();

const CUERPO = new THREE.Color(0x1c1410).convertSRGBToLinear();

/** Qué tan fuerte se ve el contorno, de 0 a 1. */
const FUERZA = 0.9;

/** Las orillas de una forma, sin las muy cortas. */
function orillas(forma) {
  const todas = new THREE.EdgesGeometry(forma, 32);
  const { array } = todas.attributes.position;
  const largas = [];
  for (let i = 0; i < array.length; i += 6) {
    if (Math.hypot(array[i] - array[i + 3], array[i + 1] - array[i + 4], array[i + 2] - array[i + 5]) > LARGO_MINIMO) {
      largas.push(array[i], array[i + 1], array[i + 2], array[i + 3], array[i + 4], array[i + 5]);
    }
  }
  todas.dispose();
  return largas;
}

/** Deja un material oscuro y guarda ese aspecto como el normal (lo usa motor/aspecto.js). */
function oscurecer(material) {
  material.map = null;
  material.emissiveMap = null;
  if (material.color) {
    material.color.copy(CUERPO);
  }
  if (material.emissive) {
    material.emissive.copy(NARANJA);
    material.userData.brillo = material.emissive.clone();
    material.userData.fuerzaBrillo = 0.025;
  }
  if ('roughness' in material) {
    material.metalness = 0.1;
    material.roughness = 0.85;
    material.envMapIntensity = 0.35;
  }
  // Empuja el cuerpo tantito hacia atrás, para que no tape sus propias líneas.
  material.polygonOffset = true;
  material.polygonOffsetFactor = 1.5;
  material.polygonOffsetUnits = 2;
  material.needsUpdate = true;
}

/** Convierte una pieza en contorno. */
function hacerContorno(modelo) {
  const lineas = [];
  modelo.children.forEach(objeto => {
    if (objeto.isMesh) {
      // Una lista a la vez: push(...lista) falla cuando la lista es muy larga.
      orillas(objeto.geometry).forEach(valor => lineas.push(valor));
    }
  });
  modelo.userData.materiales.forEach(oscurecer);

  const material = new THREE.LineBasicMaterial({
    color: NARANJA,
    transparent: true,
    opacity: FUERZA,
    toneMapped: false
  });
  Object.assign(material.userData, { opacidad: FUERZA, transparente: true, escribeFondo: false, esContorno: true });
  material.depthWrite = false;

  const forma = new THREE.BufferGeometry();
  forma.setAttribute('position', new THREE.Float32BufferAttribute(lineas, 3));
  modelo.add(new THREE.LineSegments(forma, material));
  modelo.userData.materiales.push(material);
}

PIEZAS.filter(({ id }) => !estaAbierta(id)).forEach(({ id }) => hacerContorno(modelos[id]));

// Los cables también llegan después: se ven como hilos naranjas apagados.
matCable.vertexColors = false;
matCable.color.setHex(0x2a1509).convertSRGBToLinear();
matCable.emissive.copy(NARANJA);
matCable.emissiveIntensity = 0.3;
