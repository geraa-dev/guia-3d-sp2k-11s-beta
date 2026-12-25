/*
  Construye en 3D todos los cables, una sola vez, al cargar la página.

  Por cada cable:
    1. trazar()       busca sus dos extremos y el camino entre ellos
    2. repartir()     decide qué hilos van a cada punta
    3. enchufe(), hilosSueltos() o cablePlano()   dibujan sus partes
    4. unirPartes()   junta todo en una sola malla
*/

import { moduloDe, PIEZAS } from '../datos/piezas/index.js';
import { FERRITAS, RUTAS } from '../datos/rutas-cables.js';
import { avanzar } from '../utiles/numeros.js';
import { enEscena, ESCALA, vector } from '../modelo/medidas.js';
import { escena } from '../modelo/escena.js';
import { MARCOS } from '../modelo/tarjetas/marcos.js';
import { medir, modelos } from '../modelo/armado.js';
import { buscarConector, conectores } from './indice.js';

/** Las mallas de los cables, por clave de conector. Si un cable se reparte: 'lcb:J108#0', 'lcb:J108#1'... */
export const mallasCable = {};

/** Material de los cables. El color va en cada vértice. */
export const matCable = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.02 });

/** Material de los cables que no se eligieron: casi invisible. */
export const matCableTenue = new THREE.MeshBasicMaterial({
  color: 0x9aa0a8,
  transparent: true,
  opacity: 0.07,
  depthWrite: false
});

/** Color en el formato que usan las luces de three.js. */
const colorLineal = hex => {
  const color = new THREE.Color(hex).convertSRGBToLinear();
  return [color.r, color.g, color.b];
};

/** Color de cada hilo por su letra (campo "hilos" de cada conector). */
const COLOR_HILO = {
  R: colorLineal(0xb8231b), // rojo
  K: colorLineal(0x222225), // negro
  Y: colorLineal(0xdcbb18), // amarillo
  B: colorLineal(0x2450b4), // azul
  W: colorLineal(0xdcdcd6), // blanco
  O: colorLineal(0xd95d1a), // naranja
  G: colorLineal(0x268a50), // verde
  N: colorLineal(0x6a4028), // café
  V: colorLineal(0x6b3fa0), // morado
  H: colorLineal(0x8fae1e), // verde y amarillo (tierra)
  A: colorLineal(0xc2701c), // cobre, para los cables flexibles de la pantalla
  Q: colorLineal(0xd8331a), // rojo de los cables SATA
  L: colorLineal(0x8b8d92) // gris
};
const ENCHUFE_CLARO = colorLineal(0xd9d6ca);
const ENCHUFE_NARANJA = colorLineal(0xd95d1a);
const ENCHUFE_NEGRO = colorLineal(0x1a1b1d);
const TERMINAL = colorLineal(0xcfd2d4);
const ETIQUETA = colorLineal(0xe9e9e4);

// --- De la tarjeta al proyector ---------------------------------------------

/** Pasa un punto de la tarjeta a su lugar en el proyector. */
const alProyector = (conector, punto) => {
  const matriz = MARCOS[conector.marco].matriz;
  if (!matriz) {
    return punto;
  }
  const lugar = vector(punto[0] * ESCALA, punto[1] * ESCALA, punto[2] * ESCALA).applyMatrix4(matriz);
  return [lugar.x / ESCALA, lugar.y / ESCALA, lugar.z / ESCALA];
};

/** Pasa una dirección de la tarjeta a la del proyector. */
const direccionEnProyector = (conector, direccion) => {
  const matriz = MARCOS[conector.marco].matriz;
  if (!matriz) {
    return direccion;
  }
  const hacia = vector(...direccion).transformDirection(matriz);
  return [hacia.x, hacia.y, hacia.z];
};

/**
 * Por dónde sale el cable de un conector:
 *   punto, direccion    dónde empieza y hacia dónde va
 *   lineaPines, largo   hacia dónde corre la fila de pines y cuánto mide
 *   otraLinea, fondo    lo mismo, para la segunda fila
 *   haciaArriba         1 si el cable sale derecho de la tarjeta, 0 si sale de lado
 */
function bocaDe(conector) {
  if (conector.boca) {
    return conector.boca;
  }
  const [x0, x1, z0, z1] = conector.caja;
  const abre = conector.direccion;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const haciaArriba = !abre || conector.tipo === 'FAST';
  const aLoLargoDeZ = z1 - z0 > x1 - x0;
  const boca = haciaArriba
    ? {
        punto: [cx, conector.altura + conector.alto * 0.8, cz],
        direccion: [0, 1, 0],
        lineaPines: aLoLargoDeZ ? [0, 0, 1] : [1, 0, 0],
        largo: (aLoLargoDeZ ? z1 - z0 : x1 - x0) - 4,
        fondo: aLoLargoDeZ ? x1 - x0 : z1 - z0,
        haciaArriba: 1
      }
    : {
        punto: [
          abre[0] ? (abre[0] > 0 ? x1 : x0) : cx,
          conector.altura + conector.alto * 0.5,
          abre[1] ? (abre[1] > 0 ? z1 : z0) : cz
        ],
        direccion: [abre[0], 0, abre[1]],
        lineaPines: abre[0] ? [0, 0, 1] : [1, 0, 0],
        largo: (abre[0] ? z1 - z0 : x1 - x0) - 3.4,
        fondo: conector.alto,
        haciaArriba: 0
      };
  if (conector.tipo === 'SATA') {
    boca.punto = avanzar(boca.punto, boca.direccion, haciaArriba ? 15 : 13);
  }
  boca.otraLinea = haciaArriba ? (aLoLargoDeZ ? [1, 0, 0] : [0, 0, 1]) : [0, 1, 0];
  boca.punto = alProyector(conector, boca.punto);
  for (const campo of ['direccion', 'lineaPines', 'otraLinea']) {
    boca[campo] = direccionEnProyector(conector, boca[campo]);
  }
  conector.boca = boca;
  return boca;
}

/** Altura máxima de los cables en la FMCB, que queda bajo una tapa. */
const techoCables = conector => (conector.pieza === 'fmcb' ? 305 : 1e9);

// --- A qué módulo pertenece cada cable ----------------------------------------

/** La pieza y los módulos que la cargan, de adentro hacia afuera. */
export const cadenaDeModulos = id => {
  const cadena = [];
  while (id) {
    cadena.push(id);
    id = moduloDe[id];
  }
  return cadena;
};

/** ¿El cable se queda dentro de un solo módulo? Entonces viaja con él. */
const esInterno = conector =>
  conector.enLaMismaPieza ||
  (conector.destino &&
    (moduloDe[conector.pieza] || moduloDe[conector.destino]) &&
    (moduloDe[conector.pieza] || conector.pieza) === (moduloDe[conector.destino] || conector.destino));

// --- Partes de un cable -------------------------------------------------------

/** Curva suave que pasa por una lista de puntos en milímetros. */
const curvaPor = puntos => new THREE.CatmullRomCurve3(puntos.map(enEscena), false, 'centripetal');

/** Agrega una forma a la lista de partes, pintada de un color. */
function agregar(partes, forma, color) {
  const suelta = forma.index ? forma.toNonIndexed() : forma;
  const vertices = suelta.attributes.position.count;
  const colores = new Float32Array(vertices * 3);
  for (let i = 0; i < vertices; i++) {
    colores.set(color, i * 3);
  }
  suelta.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  partes.push(suelta);
}

/** Agrega una caja de color entre dos esquinas. */
function agregarCaja(partes, x0, x1, y0, y1, z0, z1, color, matriz) {
  const forma = new THREE.BoxGeometry((x1 - x0) * ESCALA, (y1 - y0) * ESCALA, (z1 - z0) * ESCALA);
  forma.translate(((x0 + x1) / 2) * ESCALA, ((y0 + y1) / 2) * ESCALA, ((z0 + z1) / 2) * ESCALA);
  if (matriz) {
    forma.applyMatrix4(matriz);
  }
  agregar(partes, forma, color);
}

/** El enchufe que entra en un conector. Su forma depende del tipo. */
function enchufe(partes, conector) {
  const [x0, x1, z0, z1] = conector.caja;
  const { tipo, direccion, altura: y } = conector;
  const matriz = MARCOS[conector.marco].matriz;
  const color = /UF|DF/.test(tipo) ? ENCHUFE_NEGRO : tipo === 'PWR' ? ENCHUFE_NARANJA : ENCHUFE_CLARO;
  const caja = (...medidas) => agregarCaja(partes, ...medidas, matriz);

  // Los cables planos y las terminales de tornillo no llevan enchufe.
  if (/FFC|TERM/.test(tipo)) {
    return;
  }

  if (tipo === 'SATA') {
    if (direccion) {
      caja(x1 - 1, x1 + 13, y + 1, y + 8, z0 + 0.8, z1 - 0.8, ENCHUFE_NEGRO);
      caja(x1 + 1, x1 + 8, y + 8, y + 8.9, (z0 + z1) / 2 - 3.5, (z0 + z1) / 2 + 3.5, COLOR_HILO.L);
    } else {
      caja(x0 + 0.6, x1 - 0.6, y + 6, y + 22, z0 + 0.8, z1 - 0.8, ENCHUFE_NEGRO);
      caja(x1 - 0.6, x1 + 0.4, y + 9, y + 17, (z0 + z1) / 2 - 3.5, (z0 + z1) / 2 + 3.5, COLOR_HILO.L);
    }
    return;
  }

  // Terminales de pala: una funda por cada una.
  if (tipo === 'FAST') {
    const alto = x1 - x0;
    for (let i = 0; i < conector.pines; i++) {
      const x = x0 + alto * (conector.pines > 1 ? (direccion ? 0.2 + 0.6 * i : 0.25 + 0.5 * i) : 0.5);
      caja(
        x - 3.8,
        x + 3.8,
        y + (direccion ? 4 : 1.5),
        y + (direccion ? 13.5 : 14),
        direccion ? z0 - 1.5 : (z0 + z1) / 2 - 2.2,
        direccion ? z1 + 1.5 : (z0 + z1) / 2 + 2.2,
        ENCHUFE_CLARO
      );
    }
    return;
  }

  if (tipo === 'PWR') {
    const usado = conector.id === 'J4' ? 2 / 3 : 1;
    if (x1 - x0 > z1 - z0) {
      caja(x0 + 0.5, x0 + (x1 - x0) * usado - 0.5, y + 11, y + 19, z0 + 2, z1 - 2, color);
    } else {
      caja(x0 + 2, x1 - 2, y + 11, y + 19, z0 + 0.5, z0 + (z1 - z0) * usado - 0.5, color);
    }
    return;
  }

  // Los demás: entran por arriba o por el lado donde abre el conector.
  const borde = 1.3;
  if (!direccion) {
    const tapa = Math.min(techoCables(conector), y + conector.alto + 1);
    caja(x0 + borde, x1 - borde, y + 1.8, tapa, z0 + borde, z1 - borde, color);
    return;
  }
  const [haciaX, haciaZ] = direccion;
  const sale = 2.6;
  caja(
    haciaX < 0 ? x0 - sale : haciaX ? x0 + (x1 - x0) * 0.4 : x0 + borde,
    haciaX > 0 ? x1 + sale : haciaX ? x1 - (x1 - x0) * 0.4 : x1 - borde,
    y + 1.3,
    y + conector.alto - 1.2,
    haciaZ < 0 ? z0 - sale : haciaZ ? z0 + (z1 - z0) * 0.4 : z0 + borde,
    haciaZ > 0 ? z1 + sale : haciaZ ? z1 - (z1 - z0) * 0.4 : z1 - borde,
    color
  );
}

/** Cable plano: una tira tan ancha como el cable, que sigue la curva sin torcerse. */
function cablePlano(partes, cable, puntos) {
  const { conector, boca, colores } = cable;
  const curva = curvaPor([boca.punto, cable.salida, ...puntos]);
  const cortes = Math.round(curva.getLength() * 9 + 12);
  const centro = curva.getPoints(cortes);
  const medioAncho = (conector.anchoPlano / 2) * ESCALA;
  const medioGrosor = ((conector.grosorPlano || 0.24) / 2) * ESCALA;
  const aLoAncho = vector(...boca.lineaPines).multiplyScalar(medioAncho);

  // En cada corte: hacia dónde avanza la tira, hacia dónde es ancha y hacia dónde mira su cara.
  const avance = i => centro[Math.min(cortes, i + 1)].clone().sub(centro[Math.max(0, i - 1)]);
  const lados = centro.map((_, i) => {
    const hacia = avance(i).normalize();
    return aLoAncho.clone().addScaledVector(hacia, -aLoAncho.dot(hacia)).setLength(medioAncho);
  });
  const caras = centro.map((_, i) => avance(i).cross(lados[i]).normalize());

  const vertices = [];
  const normales = [];

  // Dos triángulos por cada tramo.
  const cuadro = (esquinas, normal, sentido) => {
    for (const i of sentido > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) {
      vertices.push(esquinas[i].x, esquinas[i].y, esquinas[i].z);
      normales.push(normal.x, normal.y, normal.z);
    }
  };

  // Los cantos, solo si el cable tiene grosor.
  if (conector.grosorPlano) {
    for (let i = 0; i < cortes; i++) {
      for (const lado of [1, -1]) {
        const esquinas = [
          [i, 1],
          [i, -1],
          [i + 1, -1],
          [i + 1, 1]
        ].map(([corte, cara]) =>
          centro[corte]
            .clone()
            .addScaledVector(lados[corte], lado)
            .addScaledVector(caras[corte], cara * medioGrosor)
        );
        cuadro(esquinas, lados[i].clone().normalize().multiplyScalar(lado), lado);
      }
    }
  }

  // La cara de arriba y la de abajo.
  for (let i = 0; i < cortes; i++) {
    for (const cara of [1, -1]) {
      const esquinas = [
        centro[i].clone().add(lados[i]),
        centro[i].clone().sub(lados[i]),
        centro[i + 1].clone().sub(lados[i + 1]),
        centro[i + 1].clone().add(lados[i + 1])
      ].map((esquina, u) => esquina.addScaledVector(caras[u < 2 ? i : i + 1], cara * medioGrosor));
      cuadro(esquinas, caras[i].clone().multiplyScalar(cara), cara);
    }
  }

  const forma = new THREE.BufferGeometry();
  forma.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  forma.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
  agregar(partes, forma, COLOR_HILO[colores[0]]);
}

/** Hilos sueltos: salen en fila del conector, se juntan en un manojo y se vuelven a abrir al llegar. */
function hilosSueltos(partes, cable, puntos, hilos, destino) {
  const { conector, boca, colores, grosor, radioManojo } = cable;
  const total = colores.length;
  const ultimo = puntos.length - 1;
  const bocaDestino = destino && bocaDe(destino);

  // En conectores de dos filas, los hilos se alternan entre una y otra.
  const enDosFilas = (extremo, tipo, i) =>
    extremo.haciaArriba && extremo.fondo > 8 && tipo !== 'FAST' ? (i % 2 ? 1 : -1) * extremo.fondo * 0.16 : 0;

  hilos.forEach((hilo, lugar) => {
    // Lugar de este hilo dentro del manojo.
    const angulo = hilo * 2.399;
    const alCentro = total > 1 ? radioManojo * Math.sqrt((hilo + 0.3) / total) : 0;

    // Lugar de este hilo en la fila de pines.
    const enFila = total > 1 ? hilo / (total - 1) - 0.5 : 0;
    const fila = enDosFilas(boca, conector.tipo, hilo);
    const alPin = [0, 1, 2].map(eje => boca.lineaPines[eje] * enFila * boca.largo + boca.otraLinea[eje] * fila);
    const camino = [enEscena(avanzar(boca.punto, alPin, 1)), enEscena(avanzar(cable.salida, alPin, 0.86))];

    puntos.forEach((punto, i) => {
      const esUltimo = i === ultimo;

      // Los dos puntos finales se abren hacia los pines del otro conector.
      if (bocaDestino && i >= ultimo - 1) {
        const enFilaDestino = hilos.length > 1 ? lugar / (hilos.length - 1) - 0.5 : 0;
        const filaDestino = enDosFilas(bocaDestino, destino.tipo, lugar);
        const apertura = (esUltimo ? 1 : 0.8) * (conector.tambienVaA || conector.clave === 'lcb:J901' ? 0.5 : 1);
        camino.push(
          enEscena(
            punto.map(
              (valor, eje) =>
                valor +
                (bocaDestino.lineaPines[eje] * enFilaDestino * bocaDestino.largo +
                  bocaDestino.otraLinea[eje] * filaDestino) *
                  apertura
            )
          )
        );
        return;
      }

      const apretado = esUltimo ? 0.6 : 1;
      const bajoLaTapa = conector.pieza === 'fmcb' && punto[1] > 299 && punto[1] < 307 ? 0.35 : 1;
      camino.push(
        enEscena([
          punto[0] + Math.cos(angulo) * alCentro * apretado,
          punto[1] + Math.sin(angulo) * alCentro * apretado * bajoLaTapa,
          punto[2] + Math.cos(angulo + 1.9) * alCentro * apretado
        ])
      );
    });

    const curva = new THREE.CatmullRomCurve3(camino, false, 'centripetal');
    const cortes = Math.min(64, Math.max(14, Math.round(curva.getLength() * 7 + puntos.length * 3)));
    agregar(
      partes,
      new THREE.TubeGeometry(curva, cortes, grosor * ESCALA, grosor < 0.75 ? 4 : 5),
      COLOR_HILO[colores[hilo]]
    );
  });

  // Lo que hay en la otra punta: un enchufe, una terminal o nada.
  if (destino) {
    enchufe(partes, destino);
  } else if (!conector.puntaSuelta && conector.tipo !== 'TERM') {
    const [x, y, z] = puntos[ultimo];
    const lado = Math.max(3.5, radioManojo * 1.35);
    if (conector.destino) {
      const color = /UF|DF/.test(conector.tipo) ? ENCHUFE_NEGRO : ENCHUFE_CLARO;
      agregarCaja(partes, x - lado, x + lado, y - lado * 0.8, y + lado * 0.8, z - lado, z + lado, color);
    } else {
      agregarCaja(partes, x - 3, x + 3, y - 1, y + 1, z - 3, z + 3, TERMINAL);
    }
  }
}

/** Lo que lleva encima el cable: funda negra, ferrita y etiqueta blanca. */
function detalles(partes, { conector, colores, grosor, radioManojo }) {
  const camino = conector.caminos[0];
  const tuboPor = (puntos, cortes, radio, lados) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos), cortes, radio * ESCALA, lados);

  if (conector.conFunda) {
    const curva = curvaPor(camino);
    const puntos = [];
    for (let i = 0; i <= 24; i++) {
      puntos.push(curva.getPointAt(0.14 + (i / 24) * 0.7));
    }
    agregar(partes, tuboPor(puntos, 40, radioManojo + grosor * 1.3, 8), ENCHUFE_NEGRO);
  }

  if (FERRITAS[conector.clave]) {
    const [x, y, z, medioX, medioY, medioZ] = FERRITAS[conector.clave];
    agregarCaja(partes, x - medioX, x + medioX, y - medioY, y + medioY, z - medioZ, z + medioZ, ENCHUFE_NEGRO);
  }

  if (colores.length > 1 && camino.length > 5 && !conector.enLaMismaPieza) {
    const curva = curvaPor(camino);
    const largo = curva.getLength();
    const inicio = Math.min(0.45, 0.42 / largo);
    const puntos = [0, 0.25, 0.5, 0.75, 1].map(u =>
      curva.getPointAt(Math.min(0.97, inicio + u * Math.min(0.2, 0.24 / largo)))
    );
    agregar(partes, tuboPor(puntos, 8, radioManojo + grosor * 1.25, 10), ETIQUETA);
  }
}

/** Junta todas las partes en una sola malla, para que la tarjeta de video trabaje menos. */
function unirPartes(partes) {
  const vertices = partes.reduce((suma, parte) => suma + parte.attributes.position.count, 0);
  const unida = new THREE.BufferGeometry();
  for (const campo of ['position', 'normal', 'color']) {
    const datos = new Float32Array(vertices * 3);
    let i = 0;
    for (const parte of partes) {
      datos.set(parte.attributes[campo].array, i);
      i += parte.attributes[campo].array.length;
    }
    unida.setAttribute(campo, new THREE.BufferAttribute(datos, 3));
  }
  partes.forEach(parte => parte.dispose());
  const malla = new THREE.Mesh(unida, matCable);
  malla.receiveShadow = true;
  return malla;
}

// --- Construcción -------------------------------------------------------------

/** Camino del cable: los puntos en común y las puntas, ya con el lugar exacto de cada conector. */
function trazar(conector) {
  let enComun;
  let puntas;
  if (RUTAS[conector.clave]) {
    [enComun, puntas] = RUTAS[conector.clave];
  } else {
    // Sin ruta escrita: va por la charola de la LCB y baja al otro conector.
    const llegada = bocaDe(buscarConector(conector.destino, conector.conectorDestino));
    const [x, y, z] = llegada.punto;
    enComun = [
      [-212, 352, -90],
      [-206, 352, -74]
    ];
    puntas = [[[x + llegada.direccion[0] * 14, y + 6, z + llegada.direccion[2] * 14], llegada.punto]];
  }

  // '@ldm:J9' se cambia por dos puntos: uno enfrente del conector y otro ya adentro.
  conector.extremos = [];
  puntas = puntas.map((punta, i) =>
    punta.flatMap(punto => {
      if (typeof punto !== 'string') {
        return [punto];
      }
      const destino = conectores[punto.slice(1)];
      const llegada = bocaDe(destino);
      conector.extremos[i] = destino;
      return [
        avanzar(llegada.punto, llegada.direccion, llegada.haciaArriba ? 13 : 11),
        avanzar(llegada.punto, llegada.direccion, llegada.haciaArriba ? 1 : 0)
      ];
    })
  );
  return { enComun, puntas };
}

/** Qué hilos van a cada punta: si hay varias, se reparten uno y uno. */
const repartir = (colores, puntas) =>
  puntas.map((_, punta) => colores.map((_, i) => i).filter(i => puntas.length === 1 || i % puntas.length === punta));

/** Construye el cable de un conector. */
function armarCable(conector) {
  const boca = bocaDe(conector);
  const { enComun, puntas } = trazar(conector);
  const colores = [...conector.hilos];
  const grosor = conector.grueso ? 1.35 : conector.delgado ? 0.42 : colores.length > 10 ? 0.62 : 0.8;
  const salida = avanzar(boca.punto, boca.direccion, boca.haciaArriba ? 5 : 7);
  if (boca.haciaArriba) {
    salida[1] = Math.min(techoCables(conector), salida[1] + (MARCOS[conector.marco].matriz ? 0 : 3));
  }
  const cable = { conector, boca, colores, grosor, salida, radioManojo: grosor * Math.sqrt(colores.length) * 0.95 };

  // Se guarda el camino completo: sirve para resaltarlo cuando se elige el conector.
  conector.caminos = puntas.map(punta => [boca.punto, salida, ...enComun, ...punta]);

  // Si cada punta llega a una pieza distinta, cada una es una malla: así se puede ver una sin la otra.
  const porSeparado =
    puntas.length > 1 && puntas.length === conector.extremos.filter(Boolean).length && !conector.tambienVaA;
  const todas = puntas.map((_, i) => i);
  const mallas = porSeparado ? todas.map(i => [i]) : [todas];
  const hilosDe = repartir(colores, puntas);
  const interno = esInterno(conector);

  mallas.forEach((suyas, i) => {
    const partes = [];
    enchufe(partes, conector);
    for (const punta of suyas) {
      const puntos = [...enComun, ...puntas[punta]];
      if (conector.anchoPlano) {
        cablePlano(partes, cable, puntos);
      } else {
        hilosSueltos(partes, cable, puntos, hilosDe[punta], conector.extremos[punta]);
      }
    }
    if (i === 0) {
      detalles(partes, cable);
    }

    const malla = unirPartes(partes);
    const destino = porSeparado ? conector.extremos[suyas[0]].pieza : conector.destino;

    // Piezas que tienen que estar puestas para que el cable se vea (lo usa actualizarCables).
    let piezas;
    if (!interno) {
      piezas = [...new Set([...cadenaDeModulos(conector.pieza), ...cadenaDeModulos(destino)])];
    } else if (conector.enLaMismaPieza) {
      piezas = [];
    } else {
      piezas = [conector.pieza, conector.destino].filter(id => moduloDe[id]);
    }
    malla.userData = {
      conector: conector.clave,
      pieza: conector.pieza,
      punta: porSeparado ? suyas[0] : -1,
      piezas,
      interno
    };
    (interno ? modelos[conector.pieza] : escena).add(malla);
    mallasCable[conector.clave + (porSeparado ? '#' + suyas[0] : '')] = malla;
  });
}

const todos = Object.values(conectores);
todos.filter(c => c.cable && !c.dibujadoEnDestino && !c.soloRecorrido).forEach(armarCable);

// Los nueve cables del procesador de luz son una pieza aparte (hsCables): aquí solo va su recorrido.
// Son tres por cada DMD, en tres hileras.
todos
  .filter(c => c.soloRecorrido)
  .forEach(conector => {
    const [hilera, lugar] = conector.lugarEnHaz;
    const z = [221, 189, 157][hilera];
    const y = lugar === 2 ? 206 : 255 - lugar * 21;
    const [xDmd, yDmd, zDmd] = [
      [104, 352, 228],
      [84, 262, 146],
      [62, 206, 214]
    ][hilera];
    const destino = buscarConector(conector.destino, conector.conectorDestino);
    conector.caminos = [
      [
        bocaDe(conector).punto,
        [-26, y + 6, z + lugar * 3],
        [-6, y + 26 + lugar * 8, z - 6 + hilera * 4],
        [xDmd * 0.5, Math.max(yDmd, 250) + 18 + lugar * 9, (zDmd + z) / 2 + lugar * 6],
        [xDmd - 8, yDmd + 8 - lugar * 7, zDmd + lugar * 10],
        ...(destino ? [bocaDe(destino).punto] : [])
      ]
    ];
  });

// Los cables internos ya son parte de su pieza: se vuelve a medir para que cuenten.
PIEZAS.forEach(medir);
