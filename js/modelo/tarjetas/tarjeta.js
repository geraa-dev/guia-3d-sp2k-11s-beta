/*
  Arma una tarjeta completa: placa, conectores, chips, capacitores y tornillos.
*/

import { ESCALA, vector } from '../medidas.js';
import { dibujarTextura } from '../texturas.js';
import { materiales, materialEstandar } from '../materiales.js';
import { caja, losa, rectangulo } from '../geometria.js';
import { tornillos } from '../tornillos.js';
import { MARCOS } from './marcos.js';
import { datosDeTarjeta, escribirNombres, texturaTarjeta } from './dibujo.js';
import { dibujarConector } from './conectores.js';
import { dibujarCapacitor, dibujarChico, dibujarComponente, dibujarPines, lugaresChicos } from './componentes.js';

/** Prepara lo que necesitan las funciones que dibujan sobre una tarjeta (ver componentes.js). */
function prepararLienzo(padre, marco) {
  // Si la tarjeta no va acostada, se dibuja en un grupo que la matriz lleva a su lugar.
  let g = padre;
  if (marco.matriz) {
    g = new THREE.Group();
    g.applyMatrix4(marco.matriz);
    padre.add(g);
  }

  const base = marco.altura;
  const punto = marco.aMilimetros;
  const bloque = ([u0, v0, u1, v1], y0, y1, material) => {
    const [xA, zA] = punto(u0, v0);
    const [xB, zB] = punto(u1, v1);
    caja(g, Math.min(xA, xB), Math.max(xA, xB), base + y0, base + y1, Math.min(zA, zB), Math.max(zA, zB), material);
  };
  return { g, marco, base, punto, bloque };
}

/** Escribe sobre la textura el nombre de cada conector, con borde oscuro para que se lea. */
function imprimirNombres(textura, marco, nombres) {
  const ctx = textura.image.getContext('2d');
  const mm = textura.image.width / marco.ancho;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { id, x, y, v: parado, s: letra } of nombres) {
    ctx.save();
    ctx.translate(x * mm, y * mm);
    ctx.rotate(((marco.giroTexto + (parado ? -1 : 0)) * Math.PI) / 2);
    ctx.font = `700 ${letra * mm}px Arial,sans-serif`;
    ctx.lineWidth = mm * 0.9;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = marco.colores[1];
    ctx.strokeText(id, 0, 0);
    ctx.fillStyle = '#fbfdf7';
    ctx.fillText(id, 0, 0);
    ctx.restore();
  }
  textura.needsUpdate = true;
}

/** La placa de abajo, sin componentes. */
function dibujarPlaca({ g, marco, base, punto }) {
  const [xA, zA] = punto(0, 0);
  const [xB, zB] = punto(1, 1);
  const contorno = marco.contorno
    ? marco.contorno.map(([u, v]) => punto(u, v))
    : rectangulo(Math.min(xA, xB), Math.min(zA, zB), Math.max(xA, xB), Math.max(zA, zB));
  losa(g, contorno, [], base - 1.8, base - 0.05, materiales.reversoTarjeta);
}

/** La cara de arriba: rectángulos con la textura de pistas y nombres. */
function dibujarCara({ g, marco, base, punto }, textura) {
  const material = materialEstandar({ map: textura, roughness: 0.5, metalness: 0.05 });
  const caras = marco.caras || [[0, 0, 1, 1]];

  for (const [u0, v0, u1, v1] of caras) {
    const esquinas = [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1]
    ];
    const puntos = esquinas.map(([u, v]) => {
      const [x, z] = punto(u, v);
      return [x * ESCALA, (base + 0.03) * ESCALA, z * ESCALA];
    });

    // Según hacia dónde corran u y v, los triángulos se arman en un sentido o en otro para que miren hacia arriba.
    const [a, b, c] = puntos;
    const miraArriba = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;

    const forma = new THREE.BufferGeometry();
    forma.setAttribute('position', new THREE.Float32BufferAttribute(puntos.flat(), 3));
    forma.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    forma.setAttribute('uv', new THREE.Float32BufferAttribute(esquinas.map(([u, v]) => [u, 1 - v]).flat(), 2));
    forma.setIndex(miraArriba ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
    g.add(new THREE.Mesh(forma, material));
  }
}

/** Los tornillos que sujetan la tarjeta. Van en el grupo de la pieza, para que se vean salir. */
function ponerTornillos(padre, id, { marco, base, punto }, lugares) {
  if (!lugares.length) {
    return;
  }
  const { matriz } = marco;
  const enProyector = lugares.map(([u, v]) => {
    const [x, z] = punto(u, v);
    const lugar = vector(x * ESCALA, base * ESCALA, z * ESCALA);
    if (matriz) {
      lugar.applyMatrix4(matriz);
    }
    return [lugar.x / ESCALA, lugar.y / ESCALA, lugar.z / ESCALA];
  });
  const haciaAfuera = vector(0, 1, 0);
  if (matriz) {
    haciaAfuera.transformDirection(matriz);
  }
  tornillos(padre, id === 'mainsBoard' ? 'tornillo' : 'corto', enProyector, haciaAfuera.toArray());
}

/** Arma la tarjeta completa y la agrega al grupo de su pieza. */
export function dibujarTarjeta(padre, id) {
  const marco = MARCOS[id];
  const tarjeta = datosDeTarjeta(id);
  const lienzo = prepararLienzo(padre, marco);

  if (!marco.sinPlaca) {
    dibujarPlaca(lienzo);
  }
  const nombres = escribirNombres(id);
  const textura = texturaTarjeta(id);
  imprimirNombres(textura, marco, nombres);
  dibujarCara(lienzo, textura);

  tarjeta.conectores.forEach(conector => dibujarConector(lienzo.g, conector));
  tarjeta.componentes.forEach(componente => dibujarComponente(lienzo, componente));
  tarjeta.capacitores.forEach(capacitor => dibujarCapacitor(lienzo, capacitor));
  tarjeta.pinesSueltos.forEach(tira => dibujarPines(lienzo, tira));
  lugaresChicos(id, marco, tarjeta, nombres).forEach((lugar, i) => dibujarChico(lienzo, lugar, i));
  ponerTornillos(padre, id, lienzo, tarjeta.tornillos);
}

/**
 * Nombres impresos sobre una cara de metal.
 * @param {Array} letreros  [texto, x, y, alto de la letra en mm]
 */
export function textosEnCara(padre, id, letreros) {
  const marco = MARCOS[id];
  const ancho = 1024;
  const alto = Math.round((ancho * marco.alto) / marco.ancho);
  const mm = ancho / marco.ancho;
  const textura = dibujarTextura(ancho, alto, ctx => {
    ctx.clearRect(0, 0, ancho, alto);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [texto, u, v, letra] of letreros) {
      ctx.font = `700 ${letra * mm}px Arial,sans-serif`;
      const largo = ctx.measureText(texto).width + letra * mm * 0.7;
      ctx.fillStyle = '#f0f1ee';
      ctx.fillRect(u * ancho - largo / 2, v * alto - letra * mm * 0.68, largo, letra * mm * 1.36);
      ctx.fillStyle = '#17181b';
      ctx.fillText(texto, u * ancho, v * alto + letra * mm * 0.06);
    }
  });

  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(marco.ancho * ESCALA, marco.alto * ESCALA),
    materialEstandar({ map: textura, roughness: 0.6, alphaTest: 0.5 })
  );
  const [x, z] = marco.aMilimetros(0.5, 0.5);
  placa.matrixAutoUpdate = false;
  placa.matrix
    .makeBasis(vector(0, 0, 1), vector(1, 0, 0), vector(0, 1, 0))
    .setPosition(x * ESCALA, 0.35 * ESCALA, z * ESCALA);

  const g = new THREE.Group();
  g.applyMatrix4(marco.matriz);
  padre.add(g);
  g.add(placa);
}
