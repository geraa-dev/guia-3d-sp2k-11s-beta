/*
  Construye las 84 piezas y las pone en la escena.

  Al terminar, modelos.lcb es el grupo 3D de la LCB, modelos.lens el del lente, etc.
  En "userData" cada modelo guarda:
    pieza          su id
    tornillos      sus tornillos, para sacarlos girando
    matTornillos   material de sus tornillos, para iluminarlos
    materiales     sus materiales, para poder hacerla transparente sin afectar a las demás
    letrero        su número del manual
*/

import { PIEZAS } from '../datos/piezas/index.js';
import { TARJETAS } from '../datos/tarjetas/index.js';
import { escena } from './escena.js';
import { dibujarTextura } from './texturas.js';
import { matHueco } from './tornillos.js';
import { aspas, enObra } from './accesorios.js';
import { conectoresEnLinea } from './tarjetas/conectores.js';
import { constructores } from './piezas/index.js';
import { chasis } from './chasis.js';

/** El grupo 3D de cada pieza. */
export const modelos = {};

/** Mallas que se pueden tocar con el mouse o el dedo. */
export const mallasTocables = [];

/** Junta varias formas en una sola. */
function juntarFormas(formas) {
  const vertices = formas.reduce((suma, forma) => suma + forma.attributes.position.count, 0);
  const posiciones = new Float32Array(vertices * 3);
  const normales = new Float32Array(vertices * 3);
  const uvs = new Float32Array(vertices * 2);
  let i = 0;
  for (const forma of formas) {
    const { position, normal, uv } = forma.attributes;
    posiciones.set(position.array, i * 3);
    normales.set(normal.array, i * 3);
    if (uv) {
      uvs.set(uv.array, i * 2);
    }
    i += position.count;
    forma.dispose();
  }
  const unida = new THREE.BufferGeometry();
  unida.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  unida.setAttribute('normal', new THREE.BufferAttribute(normales, 3));
  unida.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return unida;
}

/**
 * Une las mallas del mismo material, para que la tarjeta de video trabaje menos.
 * Sin esto habría miles de mallas y la página iría lenta.
 */
function unirMallas(grupo) {
  // Las aspas y los tornillos se mueven solos: esos no se unen.
  const seMueven = new Set();
  aspas.forEach(ventilador => ventilador.aspas.traverse(objeto => seMueven.add(objeto)));
  (grupo.userData.tornillos || []).forEach(tornillo => tornillo.traverse(objeto => seMueven.add(objeto)));

  const porMaterial = new Map();
  grupo.traverse(objeto => {
    if (objeto.isMesh && !seMueven.has(objeto)) {
      if (!porMaterial.has(objeto.material)) {
        porMaterial.set(objeto.material, []);
      }
      porMaterial.get(objeto.material).push(objeto);
    }
  });

  grupo.updateMatrixWorld(true);
  const inversa = grupo.matrixWorld.clone().invert();
  for (const [material, mallas] of porMaterial) {
    const formas = mallas.map(({ geometry, matrixWorld }) => {
      const forma = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      return forma.applyMatrix4(inversa.clone().multiply(matrixWorld));
    });
    const malla = new THREE.Mesh(juntarFormas(formas), material);
    malla.castShadow = !material.transparent;
    malla.receiveShadow = true;
    grupo.add(malla);
    mallas.forEach(original => original.parent.remove(original));
  }
}

/** Guarda cómo es un material, para poder regresarlo después de iluminarlo o hacerlo transparente. */
function recordar(material) {
  Object.assign(material.userData, {
    opacidad: material.opacity,
    transparente: material.transparent,
    escribeFondo: material.depthWrite,
    brillo: material.emissive ? material.emissive.clone() : null,
    fuerzaBrillo: material.emissiveIntensity
  });
}

/** Le da a la pieza sus propios materiales, copiados de los generales. */
function prepararMateriales(modelo, id) {
  const deTornillos = Object.values(modelo.userData.matTornillos || {});
  const copias = new Map();
  const suyos = [];

  modelo.traverse(objeto => {
    if (!objeto.isMesh) {
      return;
    }
    objeto.userData.pieza = id;
    objeto.castShadow = !objeto.material.transparent;
    objeto.receiveShadow = true;

    if (objeto.material === matHueco) {
      return;
    }
    if (deTornillos.includes(objeto.material)) {
      if (!suyos.includes(objeto.material)) {
        suyos.push(objeto.material);
      }
      return;
    }
    if (!copias.has(objeto.material)) {
      const copia = objeto.material.clone();
      recordar(copia);
      copias.set(objeto.material, copia);
      suyos.push(copia);
    }
    objeto.material = copias.get(objeto.material);
    mallasTocables.push(objeto);
  });

  deTornillos.forEach(material => {
    recordar(material);
    material.userData.esTornillo = true;
  });
  modelo.userData.tornillos.forEach(tornillo =>
    tornillo.traverse(objeto => {
      if (objeto.isMesh) {
        objeto.userData.pieza = id;
        mallasTocables.push(objeto);
      }
    })
  );
  modelo.userData.materiales = suyos;
}

/** Color del número, según el dibujo del manual de donde sale. */
const COLOR_NUMERO = {
  '2–2': '#c8321f', // cubiertas y filtros
  '2–3': '#4a4f57', // tapas internas
  '2–4': '#1f5fbf', // módulos
  '2–5': '#1f5fbf'
};

/** Letrero redondo con el número de la pieza en los dibujos del manual, si lo tiene. */
function crearLetrero(pieza) {
  const partes = /Imagen (2–[2-5]) · (\d+)/.exec(pieza.enManual);
  if (!partes) {
    return null;
  }
  const [, dibujo, numero] = partes;
  const letra = [66, 52, 38][Math.min(numero.length, 3) - 1];
  const textura = dibujarTextura(128, 128, ctx => {
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, 7);
    ctx.fillStyle = COLOR_NUMERO[dibujo];
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `700 ${letra}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numero, 64, 68);
  });
  const letrero = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: textura, depthTest: false, transparent: true, sizeAttenuation: false })
  );
  letrero.renderOrder = 999;
  letrero.position.set(pieza.centro.x, pieza.caja.max.y + 0.1, pieza.centro.z);
  return letrero;
}

/** Mide el espacio que ocupa una pieza. El letrero no cuenta. */
export function medir(pieza) {
  const modelo = modelos[pieza.id];
  const { letrero } = modelo.userData;
  if (letrero) {
    modelo.remove(letrero);
  }
  pieza.caja = new THREE.Box3().setFromObject(modelo);
  if (letrero) {
    modelo.add(letrero);
  }
}

/** Construye una pieza: dibuja sus formas, prepara sus materiales y mide su tamaño. */
function construir(pieza) {
  const { id } = pieza;
  const modelo = new THREE.Group();
  modelo.userData = { pieza: id, tornillos: [] };

  enObra.pieza = id;
  constructores[id](modelo);
  if (TARJETAS[id]) {
    conectoresEnLinea(modelo, id);
  }
  unirMallas(modelo);
  prepararMateriales(modelo, id);
  escena.add(modelo);
  modelos[id] = modelo;

  medir(pieza);
  pieza.centro = pieza.caja.getCenter(new THREE.Vector3());

  const letrero = crearLetrero(pieza);
  if (letrero) {
    modelo.add(letrero);
    modelo.userData.letrero = letrero;
  }
}

unirMallas(chasis);
PIEZAS.forEach(construir);
