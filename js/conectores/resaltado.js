/*
  Lo que pasa al elegir un conector: se marca en naranja, se dibuja su cable y se acerca la cámara.
*/

import { piezaPorId } from '../datos/piezas/index.js';
import { NOMBRE_CORTO, NOMBRE_DESTINO, TARJETAS } from '../datos/tarjetas/index.js';
import { GRADOS } from '../utiles/numeros.js';
import { esCelular, porId } from '../utiles/pantalla.js';
import { enEscena, ESCALA, vector } from '../modelo/medidas.js';
import { camara, escena } from '../modelo/escena.js';
import { dibujarTextura } from '../modelo/texturas.js';
import { MARCOS } from '../modelo/tarjetas/marcos.js';
import { modelos } from '../modelo/armado.js';
import { buscarConector, destinosDe, nombreExtremo, tieneCable } from './indice.js';
import { duenoDelCable, estaConectado, extremoMontado, rutasDe } from './cables.js';
import { app, vista } from '../motor/estado.js';
import { aplicarAspecto } from '../motor/aspecto.js';
import { enfocarPieza, volarA } from '../interfaz/camara.js';
import { abrirPieza, ficha, mostrarFichaPieza } from '../interfaz/ficha-pieza.js';
import { actualizarHerramientas } from '../interfaz/herramientas.js';
import { ajustarPanel } from '../interfaz/panel-celular.js';

/** Grupo con el cable resaltado. */
export const trazoCable = new THREE.Group();

/** Grupo con las marcas del conector. */
export const marcasConector = new THREE.Group();

escena.add(trazoCable);

/** Naranja que se ve a través de todo. */
const matResaltado = new THREE.MeshBasicMaterial({
  color: new THREE.Color(0xff7a1a).convertSRGBToLinear(),
  depthTest: false,
  transparent: true,
  opacity: 0.95
});

/** Sombra detrás del cable naranja. */
const matHalo = new THREE.MeshBasicMaterial({ color: 0x000000, depthTest: false, transparent: true, opacity: 0.42 });

/** Letrero flotante con un texto. El principal va en naranja; los demás, en negro con borde. */
function letrero(texto, principal) {
  const letra = '600 40px Barlow,Arial,sans-serif';
  const medidor = document.createElement('canvas').getContext('2d');
  medidor.font = letra;
  const ancho = Math.ceil(medidor.measureText(texto).width) + 36;
  const alto = 60;
  const textura = dibujarTextura(ancho, alto, ctx => {
    ctx.fillStyle = principal ? '#ff6a13' : '#15161a';
    ctx.beginPath();
    const radio = 16;
    ctx.moveTo(radio, 0);
    ctx.arcTo(ancho, 0, ancho, alto, radio);
    ctx.arcTo(ancho, alto, 0, alto, radio);
    ctx.arcTo(0, alto, 0, 0, radio);
    ctx.arcTo(0, 0, ancho, 0, radio);
    ctx.fill();
    if (!principal) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff6a13';
      ctx.stroke();
    }
    ctx.fillStyle = principal ? '#160800' : '#fff';
    ctx.font = letra;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto, ancho / 2, alto / 2 + 2);
  });
  textura.wrapS = textura.wrapT = THREE.ClampToEdgeWrapping;
  textura.minFilter = THREE.LinearFilter;
  textura.generateMipmaps = false;
  const cartel = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: textura, depthTest: false, transparent: true, sizeAttenuation: false })
  );
  cartel.renderOrder = 1000;
  cartel.userData.proporcion = ancho / alto;
  cartel.center.set(0.5, -0.35);
  return cartel;
}

/** Mantiene el letrero del mismo tamaño aunque la cámara se aleje. */
export const tamanoLetrero = (cartel, pixeles) => {
  const escala = ((pixeles || (esCelular() ? 22 : 26)) / app.alto) * 2 * Math.tan((camara.fov * GRADOS) / 2);
  cartel.scale.set(escala * cartel.userData.proporcion, escala, 1);
};

/** Vacía un grupo y libera su memoria. */
const vaciarGrupo = grupo => {
  while (grupo.children.length) {
    const hijo = grupo.children.pop();
    hijo.parent = null;
    if (hijo.geometry && !hijo.isSprite) {
      hijo.geometry.dispose();
    }
    if (hijo.isSprite) {
      hijo.material.map.dispose();
      hijo.material.dispose();
    }
  }
};

/** Marca un conector en la tarjeta: un cuadro naranja con su número. */
function marcar(conector) {
  const { todos } = app.conector;
  const { matriz } = MARCOS[conector.marco];
  const [x0, x1, z0, z1] = conector.caja;
  const borde = 1.4;
  const forma = new THREE.BoxGeometry(
    (x1 - x0 + 2 * borde) * ESCALA,
    (conector.alto + 2) * ESCALA,
    (z1 - z0 + 2 * borde) * ESCALA
  );
  const centro = vector(
    ((x0 + x1) / 2) * ESCALA,
    (conector.altura + conector.alto / 2) * ESCALA,
    ((z0 + z1) / 2) * ESCALA
  );

  // Las marcas se calculan en la tarjeta acostada; la matriz las lleva a su lugar real.
  const poner = objeto => {
    if (matriz) {
      objeto.position.applyMatrix4(matriz);
      if (!objeto.isSprite) {
        objeto.quaternion.setFromRotationMatrix(matriz);
      }
    }
    marcasConector.add(objeto);
  };

  const { color } = matResaltado;
  if (!todos) {
    const relleno = new THREE.Mesh(
      forma,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthTest: false })
    );
    relleno.position.copy(centro);
    relleno.renderOrder = 61;
    poner(relleno);
  }
  const contorno = new THREE.LineSegments(
    new THREE.EdgesGeometry(forma),
    new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true })
  );
  contorno.position.copy(centro);
  contorno.renderOrder = 62;
  poner(contorno);

  const cartel = letrero(conector.id, true);
  cartel.position.set(centro.x, (conector.altura + conector.alto) * ESCALA, centro.z);
  tamanoLetrero(cartel, todos ? (esCelular() ? 15 : 19) : 0);
  poner(cartel);
}

/** Lo que dice el letrero del otro extremo del cable. */
function textoDelExtremo(conector, i) {
  const { destino, conectorDestino } = conector;
  if (conector.dibujadoEnDestino) {
    return nombreExtremo(duenoDelCable(conector));
  }
  if (conector.extremos && conector.extremos[i]) {
    return nombreExtremo(conector.extremos[i]);
  }
  if (conector.id === 'J286') {
    return 'Entrada de aire';
  }
  if (conector.soloRecorrido) {
    return 'Formatter ' + conectorDestino;
  }
  if (conector.id === 'RED') {
    return 'Red eléctrica';
  }
  if (!destino) {
    return 'Tierra';
  }
  if (conectorDestino) {
    return NOMBRE_CORTO[destino] + ' ' + conectorDestino;
  }
  const destinos = destinosDe(conector);
  return NOMBRE_DESTINO[destinos[Math.min(i, destinos.length - 1)]] || piezaPorId[destino].nombre;
}

/** Dibuja en naranja el recorrido de un cable, con su letrero en la otra punta. */
function trazarCable(conector) {
  const { todos } = app.conector;
  rutasDe(conector).forEach((camino, i) => {
    if (!conector.dibujadoEnDestino && !extremoMontado(conector, i)) {
      return;
    }
    const curva = new THREE.CatmullRomCurve3(camino.map(enEscena), false, 'centripetal');
    const largo = curva.getLength();
    const cortes = Math.round(largo * 9 + 16);
    const grosor = todos ? 0.011 : Math.min(0.021, 0.006 + largo * 0.0045);
    const tubo = (radio, material, orden) => {
      const malla = new THREE.Mesh(new THREE.TubeGeometry(curva, cortes, radio, 8), material);
      malla.renderOrder = orden;
      trazoCable.add(malla);
    };

    if (!todos) {
      tubo(grosor * 1.75, matHalo, 59);
    }
    tubo(grosor, matResaltado, 60);
    if (!todos) {
      const cartel = letrero(textoDelExtremo(conector, i), false);
      cartel.position.copy(conector.dibujadoEnDestino ? enEscena(camino[0]) : curva.getPointAt(1));
      tamanoLetrero(cartel);
      trazoCable.add(cartel);
    }
  });
}

/** Dibuja las marcas y el cable del conector elegido. Si no hay ninguno, las borra. */
export function marcarConector() {
  trazoCable.visible = true;
  vaciarGrupo(trazoCable);
  vaciarGrupo(marcasConector);
  if (marcasConector.parent) {
    marcasConector.parent.remove(marcasConector);
  }
  if (!app.conector) {
    return;
  }

  // Las marcas cuelgan de la pieza, para que se muevan con ella.
  const { pieza, id, todos } = app.conector;
  modelos[pieza].add(marcasConector);
  const elegidos = todos ? TARJETAS[pieza].conectores.filter(tieneCable) : [buscarConector(pieza, id)];
  elegidos.forEach(conector => {
    marcar(conector);
    if (tieneCable(conector) && estaConectado(conector)) {
      trazarCable(conector);
    }
  });
}

/** Desde dónde conviene ver un conector. */
const vistaDe = conector => {
  if (conector.grupo === 'hose') {
    return vector(-0.5, 1.1, conector.pieza === 'phosphor' ? -0.8 : 0.45);
  }
  const matriz = MARCOS[conector.marco].matriz;
  const hacia = vector(0, 1, 0);
  if (matriz) {
    hacia.transformDirection(matriz);
  }
  hacia.applyQuaternion(modelos[conector.pieza].quaternion);
  return Math.abs(hacia.y) > 0.8
    ? vector(-0.55, hacia.y > 0 ? 1.05 : -0.95, 0.18)
    : vector(
        hacia.x * 1.1 - (Math.abs(hacia.z) > 0.8 ? 0.35 : 0),
        0.42,
        hacia.z * 1.1 + (Math.abs(hacia.x) > 0.8 ? 0.28 : 0)
      );
};

/** Lleva la cámara al conector (cerca) o a todo el recorrido del cable. */
export function enfocarConector(cerca) {
  if (!app.conector) {
    return;
  }
  trazoCable.visible = !cerca || !!app.conector.todos;
  marcasConector.children.forEach(marca => {
    if (marca.isMesh) {
      marca.visible = !cerca;
    }
  });
  const modelo = modelos[app.conector.pieza];
  modelo.updateMatrixWorld(true);
  const caja = new THREE.Box3();
  const conector = app.conector.todos ? null : buscarConector(app.conector.pieza, app.conector.id);
  const direccion = vistaDe(conector || TARJETAS[app.conector.pieza].conectores[0]);
  const verRecorrido = conector && tieneCable(conector) && estaConectado(conector);
  if (cerca || app.conector.todos || !verRecorrido) {
    if (app.conector.todos || !conector) {
      caja.copy(piezaPorId[app.conector.pieza].caja);
    } else {
      const [x0, x1, z0, z1] = conector.caja;
      caja.set(
        vector(x0 * ESCALA, conector.altura * ESCALA, z0 * ESCALA),
        vector(x1 * ESCALA, (conector.altura + conector.alto) * ESCALA, z1 * ESCALA)
      );
      if (MARCOS[conector.marco].matriz) {
        caja.applyMatrix4(MARCOS[conector.marco].matriz);
      }
    }
    caja.applyMatrix4(modelo.matrixWorld);
    const radio = caja.getSize(new THREE.Vector3()).length() / 2;
    volarA(
      caja.getCenter(new THREE.Vector3()),
      direccion,
      app.conector.todos
        ? radio * 1.15
        : !cerca && (conector.grupo || conector.lugar)
          ? Math.max(1.15, radio * 3.2)
          : Math.max(0.36, radio * 1.5),
      1,
      0.6
    );
    return;
  }
  rutasDe(conector).forEach((camino, i) => {
    if (conector.dibujadoEnDestino || extremoMontado(conector, i)) {
      camino.forEach(punto => caja.expandByPoint(enEscena(punto)));
    }
  });
  const radio = caja.getSize(new THREE.Vector3()).length() / 2;
  volarA(caja.getCenter(new THREE.Vector3()), direccion, Math.max(0.75, radio * 1.18), 0.98, 1.1);
}

/** Elige un conector, o todos los de la pieza si no se da el id. */
export function mostrarConector(pieza, id, verlo = true) {
  const volverAntes = app.volverA;
  const piezaAntes = app.pieza;
  app.conector = id ? { pieza, id } : { pieza, todos: true };
  vista.only = false;
  if (app.pieza !== pieza || app.codigo) {
    if (app.codigo) {
      app.volverA = app.codigo;
    }
    const guardarVolver = app.volverA;
    const elegido = app.conector;
    abrirPieza(pieza, false);
    app.conector = elegido;
    app.volverA = guardarVolver;
    if (guardarVolver !== volverAntes || piezaAntes !== pieza) {
      mostrarFichaPieza();
    }
  } else {
    mostrarFichaPieza();
  }
  marcarConector();
  aplicarAspecto();
  actualizarHerramientas();
  if (esCelular()) {
    ajustarPanel(1);
  }
  const titulo = porId('cnh');
  if (titulo && verlo) {
    const marco = ficha.getBoundingClientRect();
    const tarjeta = id && porId('cncard');
    const bajarA = elemento => (ficha.scrollTop += elemento.getBoundingClientRect().top - marco.top - 12);
    bajarA(titulo);
    if (tarjeta && tarjeta.getBoundingClientRect().top > marco.bottom - 150) {
      bajarA(tarjeta);
    }
  }
  if (verlo) {
    enfocarConector();
  }
}

/** Quita la selección del conector. */
export function soltarConector(moverCamara) {
  if (!app.conector) {
    return;
  }
  app.conector = null;
  marcarConector();
  aplicarAspecto();
  mostrarFichaPieza();
  if (moverCamara) {
    enfocarPieza(app.pieza);
  }
}

/** Piezas que se quedan visibles mientras se ve un cable. Si no hay cable elegido, regresa null. */
export function piezasRelacionadas() {
  const { conector, pieza } = app;
  if (!conector || pieza !== conector.pieza) {
    return null;
  }
  const destinos = conector.todos ? [] : destinosDe(buscarConector(pieza, conector.id));
  return new Set([pieza, ...destinos]);
}
