/*
  Mover la cámara: acercarse a una pieza, ver todo, zoom y ajustar al tamaño de la pantalla.
*/

import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { GRADOS, limitar } from '../utiles/numeros.js';
import { esCelular, porId } from '../utiles/pantalla.js';
import { vector } from '../modelo/medidas.js';
import { camara, controles, escenario, renderizador } from '../modelo/escena.js';
import { modelos } from '../modelo/armado.js';
import { marcasConector, tamanoLetrero, trazoCable } from '../conectores/resaltado.js';
import { piezasSenaladas } from '../codigos/indice.js';
import { app, estados } from '../motor/estado.js';
import { estaMontada, ordenDeDesarme } from '../motor/reglas.js';
import { marcarPieza, marcoSeleccion } from '../motor/aspecto.js';

/** El panel de la derecha (abajo en el celular). */
export const panel = porId('panel');

/** La barra del desarme guiado. */
export const reproductor = porId('player');

/** Cuánto tapan los paneles: [derecha, abajo, izquierda]. */
export function espacioOcupado() {
  if (esCelular()) {
    return [0, app.guia ? reproductor.offsetHeight + 8 : Math.min(app.altoPanel, app.alto * 0.5), 0];
  }
  return [innerWidth - panel.getBoundingClientRect().left, app.guia ? reproductor.offsetHeight + 14 : 0, 96];
}

/** Ajusta el dibujo cuando cambia el tamaño de la ventana. */
export function ajustarTamano() {
  app.ancho = escenario.clientWidth;
  app.alto = escenario.clientHeight;
  renderizador.setSize(app.ancho, app.alto, false);
  camara.aspect = app.ancho / app.alto;
  PIEZAS.forEach(pieza => {
    const letrero = modelos[pieza.id].userData.letrero;
    if (letrero) {
      const escala = (28 / app.alto) * 2 * Math.tan((camara.fov * GRADOS) / 2);
      letrero.scale.set(escala, escala, 1);
    }
  });
  desplazarVista(true);
  [...marcasConector.children, ...trazoCable.children].forEach(letrero => {
    if (letrero.isSprite) {
      tamanoLetrero(letrero, app.conector && app.conector.todos ? (esCelular() ? 15 : 19) : 0);
    }
  });
}

/** Corre la vista para que el proyector quede al centro de lo que se ve. */
export function desplazarVista(deInmediato) {
  const tapado = espacioOcupado();
  const parte = deInmediato ? 1 : 0.16;
  app.corrimiento[0] += ((tapado[0] - tapado[2]) / 2 - app.corrimiento[0]) * parte;
  app.corrimiento[1] += (tapado[1] / 2 - app.corrimiento[1]) * parte;
  camara.setViewOffset(app.ancho, app.alto, app.corrimiento[0], app.corrimiento[1], app.ancho, app.alto);
}

// Se ajusta solo cuando cambia el tamaño.
new ResizeObserver(ajustarTamano).observe(escenario);

controles.minDistance = 0.6;

/** Pasa un punto a coordenadas de esfera (para girar alrededor). */
const aEsferica = v => new THREE.Spherical().setFromVector3(v);

/**
 * Lleva la cámara poco a poco a otro lugar.
 * @param objetivo  a dónde mirar
 * @param direccion  desde qué lado
 * @param radio  tamaño de lo que debe caber en la pantalla
 * @param margen  con 1 cabe justo; más alto, más cerca
 * @param minimo  lo más cerca que puede quedar
 */
export function volarA(objetivo, direccion, radio, margen = 1.1, minimo = 2.6) {
  const tapado = espacioOcupado();
  const distancia = limitar(
    (radio * app.alto) /
      (Math.tan((camara.fov * GRADOS) / 2) *
        margen *
        Math.min(app.ancho - tapado[0] - tapado[2], app.alto - tapado[1])),
    minimo,
    60
  );
  const desde = aEsferica(camara.position.clone().sub(controles.target));
  const hasta = aEsferica(direccion.clone().normalize());
  hasta.radius = distancia;
  hasta.phi = limitar(hasta.phi, 0.02, 3);
  let vuelta = hasta.theta - desde.theta;
  vuelta -= Math.round(vuelta / (2 * Math.PI)) * 2 * Math.PI;
  app.vuelo = { avance: 0, desde, hasta, vuelta, miraDesde: controles.target.clone(), miraHasta: objetivo.clone() };
}

/** Desde dónde se ve el proyector al abrir la guía. */
export const VISTA_INICIAL = vector(-10, 6.6, 12.4);

/** Regresa a la vista completa, desde el lado que se pida. */
export const vistaGeneral = (direccion = VISTA_INICIAL) => volarA(vector(0, 1.9, 0.3), direccion, 5.4, 0.94);

/** El módulo más grande donde va una pieza (sin contar los que ya están fuera). */
function moduloExterior(id) {
  let actual = id;
  while (moduloDe[actual] && estados[actual].donde !== 'fuera' && estaMontada(moduloDe[actual])) {
    actual = moduloDe[actual];
  }
  return actual;
}

/** Desde qué lado conviene ver una pieza: por donde sale, sin girar la vista más de lo necesario. */
function ladoParaVer(id) {
  const { recorrido } = piezaPorId[moduloExterior(id)];
  const [x, y, z] = recorrido[recorrido.length - 1];
  const salida = vector(x, 0, z);
  const mirada = camara.position.clone().sub(controles.target);

  // Si su módulo está en la mesa, la cámara se pone del lado de afuera y no entre el módulo y el proyector.
  const modulo = moduloDe[id];
  if (modulo && estados[modulo].donde === 'fuera') {
    const mesa = vector(estados[modulo].posicion.x, 0, estados[modulo].posicion.z);
    if (salida.dot(mesa) <= 0) {
      const costado = vector(-mesa.z, 0, mesa.x);
      if (costado.dot(mirada) < 0) {
        costado.negate();
      }
      salida.copy(costado).addScaledVector(mesa, 0.35);
    }
  }

  const direccion = vector(mirada.x, 0, mirada.z);
  const saleDeLado = salida.length() > 0.35 * Math.abs(y) && salida.length() > 0.1;
  if (saleDeLado) {
    salida.normalize();
    direccion.normalize();

    // Solo gira si ahorita se está viendo de otro lado. Queda un poco de costado, para que se note el volumen.
    if (direccion.dot(salida) < 0.45) {
      const alLado = vector(salida.z, 0, -salida.x);
      direccion.copy(salida).addScaledVector(alLado, 0.55).normalize();
    }
    direccion.y = 0.42;
  } else {
    direccion.normalize();
    direccion.y = 0.85;
  }

  // Algunas piezas dicen en sus datos desde dónde verse cuando están fuera.
  const { vista: suVista } = piezaPorId[id];
  if (suVista && !estaMontada(modulo || id)) {
    direccion.set(...suVista);
  }
  return direccion.normalize();
}

/** Distancia para que la cámara no se meta al proyector al ver una pieza que sigue adentro. */
function distanciaSegura(centro, direccion) {
  const limites = [
    [3.4, -3.4], // hasta dónde llega el proyector en X
    [4.3, 0], // en Y
    [4.6, -4.6] // en Z
  ];
  const lugar = centro.toArray();
  const hastaAfuera = direccion.toArray().map((hacia, eje) => {
    if (Math.abs(hacia) < 1e-3) {
      return 99;
    }
    const orilla = hacia > 0 ? limites[eje][0] : limites[eje][1];
    return Math.max(0, (orilla - lugar[eje]) / hacia);
  });
  return 1.7 + Math.min(...hastaAfuera);
}

/** Se acerca a una pieza por el lado por donde sale. */
export function enfocarPieza(id) {
  const modelo = modelos[id];
  modelo.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(modelo);
  if (marcoSeleccion.parent === modelo) {
    // Las esquinas naranjas no cuentan para el tamaño.
    caja.copy(piezaPorId[id].caja).applyMatrix4(modelo.matrixWorld);
  }
  const centro = caja.getCenter(new THREE.Vector3());
  const radio = caja.getSize(new THREE.Vector3()).length() / 2;
  const direccion = ladoParaVer(id);
  const adentro = estados[id].donde === 'dentro';

  // Si algo la tapa, se ve el proyector completo.
  if (adentro && ordenDeDesarme(id).length) {
    volarA(centro.lerp(vector(0, 2, 0), 0.6), direccion, 5.2, 1.02);
    return;
  }
  const minimo = adentro ? distanciaSegura(centro, direccion) : 2.6;
  volarA(centro, direccion, Math.max(radio, 0.8), 0.86, minimo);
}

/** Muestra juntas todas las piezas que tiene que ver un código. */
export function enfocarCodigo() {
  const ids = piezasSenaladas();
  marcarPieza(ids.length === 1 && moduloDe[ids[0]] ? ids[0] : null);
  if (!ids.length) {
    vistaGeneral();
    return;
  }
  const caja = new THREE.Box3();
  ids.forEach(id => {
    modelos[id].updateMatrixWorld(true);
    caja.union(piezaPorId[id].caja.clone().applyMatrix4(modelos[id].matrixWorld));
  });
  const centro = caja.getCenter(new THREE.Vector3());
  const radio = caja.getSize(new THREE.Vector3()).length() / 2;
  const direccion = vector(
    centro.x < -0.4 ? -1 : centro.x > 0.4 ? 1 : camara.position.x < 0 ? -0.5 : 0.5,
    0.75,
    centro.z > 1 ? 0.9 : centro.z < -1.2 ? -0.9 : 0.35
  );
  const esChica = radio < 1.2;
  volarA(
    centro.lerp(vector(0, 2, 0), esChica ? 0.08 : 0.35),
    direccion,
    Math.max(radio * 1.05, esChica ? 1.7 : 4),
    1.0
  );
}

/** Acerca o aleja. */
function acercar(factor) {
  const distancia = camara.position.clone().sub(controles.target);
  app.vuelo = null;
  distancia.setLength(limitar(distancia.length() * factor, controles.minDistance, controles.maxDistance));
  volarA(controles.target, distancia, 1);
  app.vuelo.hasta.radius = distancia.length();
}

// Botones de acercar, alejar y ver todo.
porId('zIn').onclick = () => acercar(0.72);
porId('zOut').onclick = () => acercar(1.38);
porId('zHome').onclick = () => vistaGeneral();
