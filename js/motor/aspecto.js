/*
  Cómo se ven las piezas: resaltadas, transparentes o normales.
*/

import { estaAbierta } from '../datos/beta.js';
import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { TARJETAS } from '../datos/tarjetas/index.js';
import { GRADOS } from '../utiles/numeros.js';
import { chasis } from '../modelo/chasis.js';
import { modelos } from '../modelo/armado.js';
import { buscarConector, tieneCable } from '../conectores/indice.js';
import { mallasCable, matCable, matCableTenue } from '../conectores/armar-cables.js';
import { mallasDe } from '../conectores/cables.js';
import { piezasRelacionadas } from '../conectores/resaltado.js';
import { piezasSenaladas } from '../codigos/indice.js';
import { app, vista } from './estado.js';
import { estaMontada, ordenDeDesarme } from './reglas.js';

/** Esquinas naranjas alrededor de la pieza elegida. */
export const marcoSeleccion = new THREE.LineSegments(
  new THREE.BufferGeometry(),
  new THREE.LineBasicMaterial({
    color: new THREE.Color(0xff6a13).convertSRGBToLinear(),
    depthTest: false,
    transparent: true
  })
);

marcoSeleccion.renderOrder = 998;
marcoSeleccion.frustumCulled = false;

/** Pone las esquinas en una pieza (o las quita si no se da ninguna). */
export function marcarPieza(id) {
  if (marcoSeleccion.parent) {
    marcoSeleccion.parent.remove(marcoSeleccion);
  }
  if (!id) {
    return;
  }
  const caja = piezaPorId[id].caja.clone().expandByScalar(0.06);
  const vertices = [];
  const medidas = caja.getSize(new THREE.Vector3());
  const largo = Math.min(0.45, Math.max(medidas.x, medidas.y, medidas.z) * 0.22);
  for (const x of [0, 1]) {
    for (const y of [0, 1]) {
      for (const z of [0, 1]) {
        const esquina = [x ? caja.max.x : caja.min.x, y ? caja.max.y : caja.min.y, z ? caja.max.z : caja.min.z];
        const lado = [x, y, z];
        for (let eje = 0; eje < 3; eje++) {
          const punta = esquina.slice();
          punta[eje] += (lado[eje] ? -1 : 1) * Math.min(largo, medidas.getComponent(eje) * 0.4);
          vertices.push(...esquina, ...punta);
        }
      }
    }
  }
  marcoSeleccion.geometry.dispose();
  marcoSeleccion.geometry = new THREE.BufferGeometry();
  marcoSeleccion.geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  modelos[id].add(marcoSeleccion);
}

/** Naranja de la pieza elegida. */
const COLOR_ELEGIDA = new THREE.Color(0xff7415).convertSRGBToLinear();

/** Contorno de las piezas que vienen después, y de la que está elegida. */
const COLOR_CONTORNO = new THREE.Color(0xff6a13).convertSRGBToLinear();

const COLOR_CONTORNO_ELEGIDO = new THREE.Color(0xfff1e4).convertSRGBToLinear();

/** Azul de las piezas que estorban. */
const COLOR_ESTORBA = new THREE.Color(0x2f9bff).convertSRGBToLinear();

/** Materiales propios del chasis, para poder hacerlo transparente. */
const materialesChasis = [];

// Copia los materiales del chasis para no afectar a las demás piezas.
{
  const copias = new Map();
  chasis.traverse(objeto => {
    if (!objeto.isMesh) {
      return;
    }
    if (!copias.has(objeto.material)) {
      const material = objeto.material.clone();
      material.userData = {
        opacidad: material.opacity,
        transparente: material.transparent,
        escribeFondo: material.depthWrite
      };
      copias.set(objeto.material, material);
      materialesChasis.push(material);
    }
    objeto.material = copias.get(objeto.material);
  });
}

/** Decide el color y la transparencia de cada pieza según lo que esté elegido. */
export function aplicarAspecto() {
  const estorban = app.pieza ? new Set(ordenDeDesarme(app.pieza)) : new Set();
  const senaladas = app.codigo && !app.pieza ? new Set(piezasSenaladas()) : null;
  const hayCodigo = senaladas && senaladas.size;
  const conCable = piezasRelacionadas();
  const tapaDelConector = (() => {
    const conector = app.conector && app.conector.id && buscarConector(app.conector.pieza, app.conector.id);
    return conector && conector.entraDirecto && conector.grupo !== 'hose' && conector.lugar ? conector.destino : null;
  })();
  const modulosSenalados = new Set(
    hayCodigo && senaladas.size < 2 ? [...senaladas].map(id => moduloDe[id]).filter(Boolean) : []
  );
  const cablesElegidos =
    conCable &&
    (app.conector.todos
      ? TARJETAS[app.conector.pieza].conectores.filter(tieneCable).flatMap(mallasDe)
      : mallasDe(buscarConector(app.conector.pieza, app.conector.id)));
  for (const clave in mallasCable) {
    const elegido = conCable && cablesElegidos.includes(mallasCable[clave]);
    mallasCable[clave].material = (conCable && !elegido) || hayCodigo ? matCableTenue : matCable;
  }
  materialesChasis.forEach(material => {
    const original = material.userData;
    const vidrio = conCable ? 0.13 : hayCodigo ? 0.24 : 0;
    material.transparent = !!vidrio || original.transparente;
    material.opacity = vidrio ? Math.min(original.opacidad, vidrio) : original.opacidad;
    material.depthWrite = vidrio ? false : original.escribeFondo;
  });
  PIEZAS.forEach(pieza => {
    const esElegida = pieza.id === app.pieza;
    const estorba = estorban.has(pieza.id);
    const escondida = !!conCable && !conCable.has(pieza.id);
    modelos[pieza.id].userData.tornillos.forEach(tornillo => (tornillo.visible = !escondida));
    modelos[pieza.id].userData.materiales.forEach(material => {
      const original = material.userData;
      const porDentro = vista.xray && pieza.categoria === 'Cubiertas' && !esElegida && !original.esTornillo;
      const veEstorbo = estorba && !app.guia && !conCable;
      const lejana = (hayCodigo && !senaladas.has(pieza.id)) || (conCable && !conCable.has(pieza.id));
      const tapa =
        conCable &&
        !esElegida &&
        !lejana &&
        (pieza.id === 'lpFan' || (pieza.id === 'icmpPlate' && estaMontada(pieza.id)) || tapaDelConector === pieza.id);
      material.transparent = porDentro || veEstorbo || lejana || tapa || original.transparente;
      material.opacity = lejana
        ? Math.min(original.opacidad, modulosSenalados.has(pieza.id) ? 0.13 : 0.07)
        : tapa
          ? 0.1
          : porDentro
            ? 0.1
            : veEstorbo
              ? Math.min(original.opacidad, 0.2)
              : original.opacidad;
      material.depthWrite = porDentro || veEstorbo || lejana || tapa ? false : original.escribeFondo;
      // El contorno de la pieza elegida se pone claro, para distinguirla de las demás.
      if (original.esContorno) {
        material.color.copy(esElegida ? COLOR_CONTORNO_ELEGIDO : COLOR_CONTORNO);
      }
      if (!material.emissive) {
        return;
      }
      if (hayCodigo && !lejana) {
        material.emissive.copy(COLOR_ELEGIDA);
        material.emissiveIntensity = original.esTornillo ? 0.9 : modulosSenalados.size ? 0.85 : 0.32;
        return;
      }
      if (conCable && !esElegida && !lejana) {
        material.emissive.copy(COLOR_ELEGIDA);
        material.emissiveIntensity = 0.2;
        return;
      }
      if (conCable && esElegida) {
        material.emissive.copy(original.brillo);
        material.emissiveIntensity = original.fuerzaBrillo;
        return;
      }
      if (esElegida && original.esTornillo) {
        material.emissive.copy(COLOR_ELEGIDA);
        material.emissiveIntensity = 1.1;
      } else if (estorba) {
        material.emissive.copy(COLOR_ESTORBA);
        material.emissiveIntensity = app.guia ? 0.1 : 0.55;
      } else {
        material.emissive.copy(original.brillo);
        material.emissiveIntensity = esElegida && !estaAbierta(pieza.id) ? 0.3 : original.fuerzaBrillo;
      }
    });
  });
  app.sombrasPendientes = 2;
}

/** Se reutilizan en cada cuadro para no crear objetos. */
const giroPieza = new THREE.Quaternion();

const eulerPieza = new THREE.Euler();

/** Coloca una pieza: la gira sobre su propio centro y la mueve. */
export function colocarPieza(id, pos, giro) {
  const modelo = modelos[id];
  const centro = piezaPorId[id].centro;
  eulerPieza.set(giro[0] * GRADOS, giro[1] * GRADOS, giro[2] * GRADOS);
  giroPieza.setFromEuler(eulerPieza);
  modelo.quaternion.copy(giroPieza);
  modelo.position.copy(pos).add(centro).sub(centro.clone().applyQuaternion(giroPieza));
}
