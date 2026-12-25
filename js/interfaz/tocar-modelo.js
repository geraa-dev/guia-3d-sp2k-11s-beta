/*
  Saber qué pieza o qué conector se tocó en el modelo.
*/

import { piezaPorId } from '../datos/piezas/index.js';
import { NOMBRE_CORTO, TARJETAS } from '../datos/tarjetas/index.js';
import { escaparHtml } from '../utiles/textos.js';
import { porId } from '../utiles/pantalla.js';
import { ESCALA, vector } from '../modelo/medidas.js';
import { camara, renderizador } from '../modelo/escena.js';
import { MARCOS } from '../modelo/tarjetas/marcos.js';
import { mallasTocables, modelos } from '../modelo/armado.js';
import { conectores, seVenConectores } from '../conectores/indice.js';
import { mallasCable } from '../conectores/armar-cables.js';
import { marcasConector, mostrarConector, piezasRelacionadas } from '../conectores/resaltado.js';
import { piezasSenaladas } from '../codigos/indice.js';
import { app, vista } from '../motor/estado.js';
import { textoEstado } from './lista.js';
import { abrirPieza } from './ficha-pieza.js';

/** Rayo que sale de la cámara hacia donde está el mouse. */
const rayo = new THREE.Raycaster();

/** Posición del mouse, de -1 a 1. */
const raton = new THREE.Vector2();

/** Globo con el nombre de lo que está bajo el mouse. */
const globo = porId('tip');

/** El canvas del 3D. */
export const lienzo = renderizador.domElement;

/** Última vez que se revisó qué hay bajo el mouse. */
let ultimoMovimiento = 0;

/** Apunta el rayo hacia donde está el mouse o el dedo. */
function apuntar(evento) {
  raton.set((evento.clientX / app.ancho) * 2 - 1, 1 - (evento.clientY / app.alto) * 2);
  rayo.setFromCamera(raton, camara);
}

/** ¿Se ve? Para verse, también se tienen que ver los grupos que la contienen. */
function seVe(objeto) {
  for (let actual = objeto; actual; actual = actual.parent) {
    if (!actual.visible) {
      return false;
    }
  }
  return true;
}

/** ¿Es una cubierta transparente? Con "Ver por dentro", los toques la atraviesan. */
const esTransparente = id => vista.xray && piezaPorId[id].categoria === 'Cubiertas' && id !== app.pieza;

/** Pieza que está bajo el mouse o el dedo. */
function piezaEnPunto(evento) {
  // Con un cable o un código abierto, solo se pueden tocar las piezas que se ven sólidas.
  const conCable = piezasRelacionadas();
  const senaladas = app.codigo && !app.pieza ? piezasSenaladas() : [];

  apuntar(evento);
  const toques = rayo.intersectObjects(mallasTocables.filter(seVe), false);
  const toque = toques.find(({ object }) => {
    const id = object.userData.pieza;
    return !esTransparente(id) && (!conCable || conCable.has(id)) && (!senaladas.length || senaladas.includes(id));
  });
  return toque ? toque.object.userData.pieza : null;
}

/** Conector cuyo espacio contiene el punto tocado, o el que quede más cerca (con un poco de margen). */
function conectorEnLugar(punto) {
  let mejor = null;
  let menorDistancia = 1;
  TARJETAS[app.pieza].conectores.forEach(conector => {
    // El punto se pasa a milímetros de la tarjeta donde está el conector.
    const { inversa } = MARCOS[conector.marco];
    const local = inversa ? punto.clone().applyMatrix4(inversa) : punto;
    const x = local.x / ESCALA;
    const y = local.y / ESCALA;
    const z = local.z / ESCALA;
    const { caja, altura, alto, lugar, enPanel, aMediaLinea } = conector;
    if (y < altura - (enPanel || lugar ? 14 : 3)) {
      return;
    }
    const [x0, x1, z0, z1] = caja;
    const porAbajo = lugar ? altura - y - (aMediaLinea ? 9 : 4) : -9;
    const distancia = Math.max(x0 - x, x - x1, z0 - z, z - z1, y - altura - alto - 3, porAbajo) / (lugar ? 5 : 2.2);
    if (distancia < menorDistancia) {
      menorDistancia = distancia;
      mejor = conector;
    }
  });
  return mejor;
}

/** El conector que se ve más cerca del dedo, a menos de 26 pixeles. */
function conectorCercano(evento, modelo) {
  let mejor = null;
  let menorDistancia = 26;
  TARJETAS[app.pieza].conectores.forEach(conector => {
    const { matriz } = MARCOS[conector.marco];
    const [x0, x1, z0, z1] = conector.caja;
    const centro = vector(
      ((x0 + x1) / 2) * ESCALA,
      (conector.altura + conector.alto / 2) * ESCALA,
      ((z0 + z1) / 2) * ESCALA
    );
    if (matriz) {
      centro.applyMatrix4(matriz);
    }
    modelo.localToWorld(centro);
    centro.project(camara);
    const x = ((centro.x + 1) / 2) * app.ancho;
    const y = ((1 - centro.y) / 2) * app.alto;
    const distancia = Math.hypot(x - evento.clientX, y - evento.clientY);
    if (centro.z < 1 && distancia < menorDistancia) {
      menorDistancia = distancia;
      mejor = conector;
    }
  });
  return mejor;
}

/** Conector que está bajo el mouse o el dedo, si la pieza elegida tiene. */
function conectorEnPunto(evento) {
  if (!app.pieza || !seVenConectores(app.pieza) || app.guia) {
    return null;
  }
  apuntar(evento);

  // Se puede tocar la pieza elegida y, si no hay conector elegido, también sus cables.
  const modelo = modelos[app.pieza];
  const mallas = [];
  modelo.traverse(objeto => {
    const esMarca = objeto.parent === marcasConector;
    if (objeto.isMesh && !esMarca && !(app.conector && objeto.userData.conector)) {
      mallas.push(objeto);
    }
  });
  if (!app.conector) {
    const suyos = Object.values(mallasCable).filter(
      cable => cable.visible && conectores[cable.userData.conector].pieza === app.pieza
    );
    mallas.push(...suyos);
  }
  const [toque] = rayo.intersectObjects(mallas, false);
  if (!toque) {
    return null;
  }

  // Si otra pieza está enfrente, el toque es para ella.
  if (!app.conector) {
    const otras = mallasTocables.filter(({ userData, material }) => {
      const id = userData.pieza;
      return id !== app.pieza && modelos[id].visible && !esTransparente(id) && material.opacity > 0.5;
    });
    const [tapa] = rayo.intersectObjects(otras, false);
    if (tapa && tapa.distance < toque.distance - 0.02) {
      return null;
    }
  }

  if (toque.object.userData.conector) {
    return conectores[toque.object.userData.conector];
  }
  const punto = modelo.worldToLocal(toque.point.clone());
  return conectorEnLugar(punto) || conectorCercano(evento, modelo);
}

/** Enseña el globo junto al mouse. */
function mostrarGlobo(evento, html) {
  globo.innerHTML = html;
  globo.style.display = 'block';
  globo.style.left = Math.min(evento.clientX + 16, app.ancho - globo.offsetWidth - 8) + 'px';
  globo.style.top = evento.clientY + 16 + 'px';
}

/** Segundo renglón del globo de un conector: su cable o dónde está. */
function textoGlobo({ cable, enPanel, entraDirecto, conexionInterna, pieza }) {
  if (cable) {
    return 'Cable ' + cable;
  }
  return enPanel || entraDirecto || conexionInterna ? NOMBRE_CORTO[pieza] : 'Libre en el 11S';
}

// Al bajar el dedo o el botón.
lienzo.addEventListener('pointerdown', evento => {
  app.toque = [evento.clientX, evento.clientY];
  globo.style.display = 'none';
  app.vuelo = null;
});

// Al soltar: si no se movió, fue un toque.
lienzo.addEventListener('pointerup', evento => {
  if (!app.toque) {
    return;
  }
  const recorrido = Math.hypot(evento.clientX - app.toque[0], evento.clientY - app.toque[1]);
  app.toque = null;
  if (recorrido < 6 && evento.button === 0 && !app.guia) {
    const conector = conectorEnPunto(evento);
    if (conector) {
      mostrarConector(conector.pieza, conector.id);
      return;
    }
    const id = piezaEnPunto(evento);
    if (id) {
      app.volverA = app.codigo;
      abrirPieza(id);
    }
  }
});

// Al mover el mouse: muestra el nombre de lo que hay debajo. Se revisa cada 60 ms, para no hacer cuentas de más.
lienzo.addEventListener('pointermove', evento => {
  app.ultimaActividad = performance.now();
  if (evento.pointerType !== 'mouse' || app.toque || app.ultimaActividad - ultimoMovimiento < 60) {
    return;
  }
  ultimoMovimiento = app.ultimaActividad;

  const conector = conectorEnPunto(evento);
  const id = conector ? null : piezaEnPunto(evento);
  lienzo.style.cursor = conector || id ? 'pointer' : '';
  if (conector) {
    const { id: numero, funcion } = conector;
    mostrarGlobo(evento, `${numero}: ${escaparHtml(funcion)}<i>${escaparHtml(textoGlobo(conector))}</i>`);
  } else if (id) {
    mostrarGlobo(evento, `${escaparHtml(piezaPorId[id].nombre)}<i>${escaparHtml(textoEstado(id))}</i>`);
  } else {
    globo.style.display = 'none';
  }
});

// Al salir del modelo, el globo se quita.
lienzo.addEventListener('pointerleave', () => (globo.style.display = 'none'));
// La rueda del mouse cancela el viaje de la cámara.
lienzo.addEventListener(
  'wheel',
  () => {
    app.ultimaActividad = performance.now();
    app.vuelo = null;
  },
  { passive: true }
);
