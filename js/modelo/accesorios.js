/*
  Partes que se repiten en varias piezas: ventiladores, mangueras, calcomanías,
  rejillas, placas láser, lentes del tubo...
*/

import { ESCALA, MEDIO_ANCHO, MEDIO_LARGO, RADIO_ESQUINA, TUBO_X, TUBO_Y, vector } from './medidas.js';
import { materiales, matNumero } from './materiales.js';
import { anillo, anilloY, caja, cilindro, etiqueta, grupo, losa, torneado, tubo } from './geometria.js';
import { tornillos } from './tornillos.js';

/** Aspas de los ventiladores, para girarlas en cada cuadro. */
export const aspas = [];

/** Pieza que se está construyendo; así cada ventilador sabe de quién es. */
export const enObra = { pieza: null };

/**
 * Ventilador con marco, aspas y, si se pide, rejilla.
 * @param {number} lado  tamaño, en milímetros
 * @param {number[]} centro
 * @param {string} eje  eje de giro
 */
export function ventilador(g, lado, centro, eje, fondo = 25, conRejilla) {
  lado *= ESCALA;
  fondo *= ESCALA;
  const armazon = new THREE.Group();
  const mitad = lado / 2;
  const radio = lado * 0.46;
  const marco = new THREE.Shape();
  marco.moveTo(-mitad, -mitad);
  marco.lineTo(mitad, -mitad);
  marco.lineTo(mitad, mitad);
  marco.lineTo(-mitad, mitad);
  marco.lineTo(-mitad, -mitad);
  const hueco = new THREE.Path();
  hueco.absarc(0, 0, radio, 0, Math.PI * 2, true);
  marco.holes.push(hueco);
  const forma = new THREE.ExtrudeGeometry(marco, { depth: fondo, bevelEnabled: false, curveSegments: 32 });
  forma.translate(0, 0, -fondo / 2);
  armazon.add(new THREE.Mesh(forma, materiales.negro));
  const giratorio = new THREE.Group();
  const cubo = new THREE.Mesh(
    new THREE.CylinderGeometry(radio * 0.36, radio * 0.36, fondo * 0.8, 24),
    materiales.negro
  );
  cubo.rotation.x = Math.PI / 2;
  giratorio.add(cubo);
  {
    const centroAspas = cubo.geometry.toNonIndexed();
    centroAspas.rotateX(Math.PI / 2);
    const formas = [centroAspas];
    for (let i = 0; i < 7; i++) {
      const aspa = new THREE.BoxGeometry(radio * 0.64, radio * 0.4, 0.006).toNonIndexed();
      aspa.rotateX(0.5);
      aspa.translate(radio * 0.66, 0, 0);
      aspa.rotateZ((i / 7) * Math.PI * 2);
      formas.push(aspa);
    }
    let vertices = 0;
    formas.forEach(parte => (vertices += parte.attributes.position.count));
    const posiciones = new Float32Array(vertices * 3);
    const normales = new Float32Array(vertices * 3);
    let i = 0;
    formas.forEach(parte => {
      posiciones.set(parte.attributes.position.array, i * 3);
      normales.set(parte.attributes.normal.array, i * 3);
      i += parte.attributes.position.count;
    });
    const unida = new THREE.BufferGeometry();
    unida.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    unida.setAttribute('normal', new THREE.BufferAttribute(normales, 3));
    giratorio.remove(cubo);
    giratorio.add(new THREE.Mesh(unida, materiales.plasticoLiso));
  }
  armazon.add(giratorio);
  if (conRejilla) {
    for (const aspa of [0.35, 0.7, 0.98]) {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(radio * aspa, 0.008, 6, 40), materiales.acero);
      aro.position.z = fondo / 2 + 0.005;
      armazon.add(aro);
    }
  }
  if (eje === 'x') {
    armazon.rotation.y = Math.PI / 2;
  } else if (eje === 'y') {
    armazon.rotation.x = Math.PI / 2;
  }
  armazon.position.set(centro[0] * ESCALA, centro[1] * ESCALA, centro[2] * ESCALA);
  g.add(armazon);
  aspas.push({ aspas: giratorio, pieza: enObra.pieza });
}

/** Conector sencillo: una caja blanca. */
const cajaConector = (g, x0, x1, y0, y1, z0, z1, m) => caja(g, x0, x1, y0, y1, z0, z1, m || materiales.plasticoBlanco);

/** Manojo de cables de colores que pasa por una lista de puntos. */
export function cablesSueltos(g, puntos, colores, separacion = 3, radio = 1.35) {
  colores.forEach((color, i) => {
    const angulo = i * 2.4;
    const alCentro = separacion * Math.sqrt(i / colores.length);
    const curva = new THREE.CatmullRomCurve3(
      puntos.map((punto, j) =>
        vector(
          (punto[0] + Math.cos(angulo + j * 0.5) * alCentro) * ESCALA,
          (punto[1] + Math.sin(angulo + j * 0.5) * alCentro) * ESCALA,
          (punto[2] + Math.cos(angulo * 1.7 + j) * alCentro * 0.5) * ESCALA
        )
      )
    );
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 22, radio * ESCALA, 5), materiales[color]));
  });
}

/** Calcomanía redonda con número. */
export function calcomania(g, texto, fondo, x, y, z, radio = 10) {
  cilindro(g, radio, 2.4, 'y', x, y, z, materiales.plasticoBlanco, 24);
  const malla = new THREE.Mesh(new THREE.CircleGeometry(radio * 0.96 * ESCALA, 24), matNumero(texto, fondo));
  malla.rotation.x = -Math.PI / 2;
  malla.position.set(x * ESCALA, (y + 1.4) * ESCALA, z * ESCALA);
  g.add(malla);
}

/** Manguera negra con sus abrazaderas. */
export function manguera(g, puntos, radio, puntas) {
  tubo(g, puntos, radio, materiales.espuma);
  (puntas || []).forEach(punta =>
    cilindro(g, radio + 2, 9, punta[3], punta[0], punta[1], punta[2], materiales.plasticoAbrazadera, 20)
  );
}

/** Cubierta que da la vuelta a una esquina del proyector. */
export function cubiertaEsquina(g, ladoX, ladoZ, desdeZ, hastaX, y0, y1, grosor, material) {
  const cx = ladoX * (MEDIO_ANCHO - RADIO_ESQUINA);
  const cz = ladoZ * (MEDIO_LARGO - RADIO_ESQUINA);
  const afuera = [];
  const adentro = [];
  const cortes = 30;
  afuera.push([ladoX * MEDIO_ANCHO, desdeZ]);
  adentro.push([ladoX * (MEDIO_ANCHO - grosor), desdeZ]);
  for (let corte = 0; corte <= cortes; corte++) {
    const angulo = ((corte / cortes) * Math.PI) / 2;
    afuera.push([cx + ladoX * RADIO_ESQUINA * Math.cos(angulo), cz + ladoZ * RADIO_ESQUINA * Math.sin(angulo)]);
    adentro.push([
      cx + ladoX * (RADIO_ESQUINA - grosor) * Math.cos(angulo),
      cz + ladoZ * (RADIO_ESQUINA - grosor) * Math.sin(angulo)
    ]);
  }
  afuera.push([hastaX, ladoZ * MEDIO_LARGO]);
  adentro.push([hastaX, ladoZ * (MEDIO_LARGO - grosor)]);
  return losa(g, [...afuera, ...adentro.reverse(), afuera[0]], [], y0, y1, material);
}

/** Pestillo rojo con su gancho de plástico. */
export function pestillo(g, x, y, z, o) {
  const W = 32;
  const H = 19;
  const D = 2.4;
  const q = (m, w, hh, d0, d1) => {
    const s = o[0] === '-' ? -1 : 1;
    if (o.endsWith('x')) {
      const a = x + s * d0;
      const b = x + s * d1;
      caja(g, Math.min(a, b), Math.max(a, b), y - hh / 2, y + hh / 2, z - w / 2, z + w / 2, m);
    } else {
      const a = z + s * d0;
      const b = z + s * d1;
      caja(g, x - w / 2, x + w / 2, y - hh / 2, y + hh / 2, Math.min(a, b), Math.max(a, b), m);
    }
  };
  q(materiales.plasticoRojo, W, H, -6, D);
  q(materiales.negro, 15, 8, 0, D + 0.3);
}

/** Disipador redondo de aletas. */
export function aletasCirculares(g, cx, cy, z0, z1, radioDentro, radioFuera, cuantas, material) {
  const aletas = grupo(g, [cx, cy, (z0 + z1) / 2]);
  const largo = z1 - z0;
  const aleta = new THREE.BoxGeometry(2 * ESCALA, (radioFuera - radioDentro - 9) * ESCALA, largo * ESCALA);
  const puntaAleta = new THREE.BoxGeometry(2 * ESCALA, 10 * ESCALA, largo * 0.62 * ESCALA);
  for (let i = 0; i < cuantas; i++) {
    const angulo = (i / cuantas) * Math.PI * 2;
    const s = Math.sin(angulo);
    const c = Math.cos(angulo);
    for (const [G2, r] of [
      [aleta, (radioDentro + radioFuera - 9) / 2],
      [puntaAleta, radioFuera - 5]
    ]) {
      const malla = new THREE.Mesh(G2, material);
      malla.position.set(s * r * ESCALA, c * r * ESCALA, 0);
      malla.rotation.z = -angulo;
      aletas.add(malla);
    }
  }
  const nucleo = new THREE.Mesh(
    new THREE.CylinderGeometry(radioDentro * ESCALA, radioDentro * ESCALA, (largo - 6) * ESCALA, 36),
    material
  );
  nucleo.rotation.x = Math.PI / 2;
  aletas.add(nucleo);
  const aro = new THREE.Mesh(new THREE.TorusGeometry((radioFuera - 6) * ESCALA, 3 * ESCALA, 8, 48), material);
  aletas.add(aro);
  return aletas;
}

/** Rejilla de ventilador que mira al frente o atrás. */
export function rejillaZ(g, x, y, z, radio, sentido = 1) {
  [0.22, 0.4, 0.58, 0.76, 0.94].forEach(parte => anillo(g, radio * parte, 0.9, 'z', x, y, z, materiales.acero));
  [45, 135].forEach(a => {
    const parte = grupo(g, [x, y, z], [0, 0, a]);
    caja(parte, -radio * 1.12, radio * 1.12, -0.9, 0.9, -1.6 * sentido, 0.2 * sentido, materiales.acero);
  });
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ].forEach(([a, b]) =>
    cilindro(g, 2.6, 12, 'z', x + a * radio * 0.86, y + b * radio * 0.86, z + 4 * sentido, materiales.negro, 10)
  );
}

/** Rejilla de ventilador que mira a un lado. */
export function rejillaX(g, x, y, z, radio) {
  [0.22, 0.4, 0.58, 0.76, 0.94].forEach(parte => anillo(g, radio * parte, 0.9, 'x', x, y, z, materiales.acero));
  [45, 135].forEach(a => {
    const parte = grupo(g, [x, y, z], [a, 0, 0]);
    caja(parte, -0.8, 0.8, -radio * 1.12, radio * 1.12, -0.9, 0.9, materiales.acero);
  });
}

/**
 * Placa láser con su enfriador.
 * @param {string} partes  qué dibujar: p = placa, t = Peltier, c = enfriador
 */
export function placaLaser(g, numero, color, partes) {
  if (partes.includes('p')) {
    caja(g, -37, 37, 0, 5, -37, 37, materiales.aluminio);
    caja(g, -28, 28, 5, 8, -30, 20, materiales.cobre);
  }
  if (partes.includes('t')) {
    caja(g, -27, 27, 8, 11, -29, 19, materiales.plasticoBlanco);
  }

  if (partes.includes('c')) {
    const y = partes.includes('2') ? 11 : 8;
    caja(g, -31, 31, y, y + 13, -32, 22, materiales.enfriadorCafe);
    caja(g, -24, 24, y + 13, y + 17, -26, -6, materiales.enfriadorCafe);
    caja(g, -24, 24, y + 13, y + 17, 0, 14, materiales.enfriadorCafe);
    [-20, 20].forEach(x => {
      cilindro(g, 5.5, 18, 'y', x, y + 24, 8, materiales.enfriadorCafe, 16);
      cilindro(g, 8.5, 7, 'y', x, y + 30, 8, materiales.conexionGris, 16);
    });

    // Soporte y abrazadera.
    caja(g, -40, -34, 4, y + 16, -34, 24, materiales.aluminio);
    caja(g, 34, 40, 4, y + 16, -34, 24, materiales.aluminio);
    caja(g, -40, 40, y + 14, y + 16.5, -24, -10, materiales.aluminio);
    calcomania(g, numero, color, -6, y + 18, -17, 6.5);
  }
}

/** Contorno de la tapa del procesador de luz. */
export function contornoTapaLp() {
  const p = [
    [-40, 376],
    [-40, 116],
    [-150, 116]
  ];
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI / 2 - ((i / 12) * Math.PI) / 2;
    p.push([-154 + 106 * Math.cos(a), 222 + 106 * Math.sin(a)]);
  }
  p.push([-260, 376], [-40, 376]);
  return p;
}

/** Un ventilador del procesador de luz. */
export function ventiladorLp(g0, s, z, col, wm, ry = 0) {
  const g = grupo(g0, [-22, 0, z], [0, ry, 0]);
  z = 0;
  ventilador(g, s, [0, 348, 0], 'x', 25, false);
  rejillaX(g, 14, 348, 0, s * 0.46);
  etiqueta(g, matNumero(col[0], col[1]), 9, 9, -13.5, 348, s * 0.3, '-x');
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ].forEach(([a, b]) => {
    cilindro(g, 2.4, 46, 'x', 4, 348 + a * s * 0.43, b * s * 0.43, materiales.negro, 10);
    cilindro(g, 3.6, 3, 'x', 16, 348 + a * s * 0.43, b * s * 0.43, materiales.negro, 12);
  });
  cablesSueltos(
    g,
    [
      [-10, 348 - s * 0.44, -8],
      [-16, 312, -16],
      [-34, 312, -30],
      [-52, 314, -36]
    ],
    ['wR', 'wK', 'wY', 'wB'],
    2,
    1.2
  );
  cilindro(g, 3.6, 6, 'x', -34, 312.4, -30, wm, 14);
  caja(g, -66, -52, 309, 319, -42, -32, materiales.plasticoBlanco);
}

/** Lente dentro del tubo de luz, con su soporte. */
export function lenteDelTubo(g, z, gl, zoom) {
  const b = materiales.fundicionOscura;
  torneado(
    g,
    [
      [31, 0],
      [40, 0],
      [40, zoom ? 26 : 18],
      [31, zoom ? 26 : 18],
      [31, 0]
    ],
    'z',
    TUBO_X,
    TUBO_Y,
    z - (zoom ? 13 : 9),
    b,
    56
  );
  torneado(
    g,
    [
      [0, -4],
      [16, -3],
      [28, 0],
      [30.5, 2],
      [30.5, 5],
      [0, 9]
    ],
    'z',
    TUBO_X,
    TUBO_Y,
    z - 2,
    gl,
    48
  );
  anillo(g, 31, 1.2, 'z', TUBO_X, TUBO_Y, z + (zoom ? 13 : 9), materiales.metalOscuro);
  [1, -1].forEach(s => {
    caja(g, TUBO_X + 16, TUBO_X + 42, TUBO_Y + s * 34 - 6, TUBO_Y + s * 34 + 6, z - 9, z + 9, b);
  });
  if (zoom) {
    caja(g, TUBO_X + 36, TUBO_X + 42, TUBO_Y - 20, TUBO_Y + 20, z - 12, z + 12, b);
    const q = grupo(g, [TUBO_X + 42.4, TUBO_Y, z], [24, 0, 0]);
    caja(q, -0.6, 0.6, -16, 16, -2.4, 2.4, materiales.negro);
    cilindro(q, 3, 5, 'x', 1.6, 2, 0, materiales.verde, 14);
    cilindro(g, 2.4, 3, 'x', TUBO_X + 42.6, TUBO_Y + 13, z - 9, materiales.metalOscuro, 10);
  }
  tornillos(
    g,
    'tornillo',
    [
      [TUBO_X + 42, TUBO_Y + 34, z],
      [TUBO_X + 42, TUBO_Y - 34, z]
    ],
    [1, 0, 0]
  );
}

/** Tarjeta de un DMD, con su disipador y su bloque de enfriamiento. */
export function tarjetaSatelite(q, kind = 0) {
  const zf = kind === 2 ? 52 : 118;
  const xa = kind ? -58 : -73;
  losa(
    q,
    [
      [52, -30],
      [52, zf],
      [xa + 22, zf],
      [xa, zf - 22],
      [xa, -30],
      [52, -30]
    ],
    [],
    0,
    2,
    materiales.circuito
  );
  {
    const f = etiqueta(q, materiales.tarjetaDensa, zf + 26, 118, -10, 2.3, zf / 2 - 16, '+y');
    f.rotation.z = Math.PI / 2;
    f.scale.set(1, 0.98, 1);
  }

  if (kind !== 2) {
    caja(q, -4, 32, 2, 4.6, 50, 90, materiales.negro);
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        caja(q, -3 + i * 5, -0.6 + i * 5, 4.6, 17, 51.5 + j * 5.4, 54.4 + j * 5.4, materiales.negro);
      }
    }
    caja(q, -32, -14, 2, 4.4, 58, 76, materiales.metalOscuro);
    caja(q, -32, -14, 2, 4.4, 78, 94, materiales.metalOscuro);
    caja(q, -28, -18, 4.4, 4.8, 66, 92, materiales.plasticoBlanco);
    for (let i = 0; i < 6; i++) {
      caja(q, -44 + i * 14, -38 + i * 14, 2, 5, 106, 115, i % 5 === 2 ? materiales.negro : materiales.naranja);
    }
    [
      [-66, 44],
      [-48, 44]
    ].forEach(([x, z]) => {
      cajaConector(q, x - 4, x + 4, 2, 8, z, z + 34);
      cablesSueltos(
        q,
        [
          [x, 8, z + 16],
          [x + 6, 18, z + 4],
          [x + 4, 22, z - 14],
          [x - 2, 24, z - 30]
        ],
        ['wR', 'wW', 'wB', 'wG', 'wY', 'wO', 'wW'],
        4,
        1
      );
      const c = cilindro(q, 9, 26, 'z', x - 2, 25, z - 42, materiales.plasticoBlanco, 20);
      void c;
      cilindro(q, 5, 6, 'z', x - 2, 25, z - 26, materiales.wB, 14);
      cilindro(q, 4.6, 30, 'z', x - 2, 25, z - 66, materiales.plasticoAbrazadera, 14);
    });
  } else {
    caja(q, -30, -10, 2, 4.4, 30, 46, materiales.metalOscuro);
    [
      [-46, 10],
      [-46, 30]
    ].forEach(([x, z]) => cajaConector(q, x - 4, x + 4, 2, 8, z - 12, z + 4));
  }

  // Bloque de enfriamiento con nervaduras, girado unos 30 grados.
  {
    const b = grupo(q, [0, 0, 0], [0, 32, 0]);
    losa(
      b,
      [
        [-34, -30],
        [26, -34],
        [38, -14],
        [38, 22],
        [14, 38],
        [-26, 32],
        [-34, -30]
      ],
      [],
      8,
      24,
      materiales.enfriadorCafe
    );
    losa(
      b,
      [
        [-28, -24],
        [22, -28],
        [31, -12],
        [31, 18],
        [12, 31],
        [-22, 26],
        [-28, -24]
      ],
      [],
      24,
      27,
      materiales.enfriadorCafe
    );
    anilloY(b, 9, 1.6, 28, materiales.enfriadorCafe);
    cilindro(b, 3, 3, 'y', 0, 27.6, 0, materiales.fundicionOscura, 16);
    for (let i = 0; i < 8; i++) {
      const w = grupo(b, [0, 27, 0], [0, i * 45, 0]);
      caja(w, 10, 22, 0, 2.4, -1.5, 1.5, materiales.enfriadorCafe);
    }
    cilindro(b, 9, 52, 'x', 2, 17, -24, materiales.enfriadorCafe, 20);
    cilindro(b, 9, 48, 'x', 0, 17, 24, materiales.enfriadorCafe, 20);
    [
      [-30, -26],
      [-24, 28],
      [32, 18],
      [24, -30]
    ].forEach(([x, z]) => {
      cilindro(b, 4, 22, 'y', x, 13, z, materiales.acero, 14);
      cilindro(b, 5.4, 4, 'y', x, 25, z, materiales.acero, 14);
      for (let t = 0; t < 4; t++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(5 * ESCALA, 0.8 * ESCALA, 6, 16), materiales.acero);
        r.rotation.x = Math.PI / 2;
        r.position.set(x * ESCALA, (9 + t * 3) * ESCALA, z * ESCALA);
        b.add(r);
      }
    });
    [[-24], [24]].forEach(([z]) => {
      cilindro(b, 10.5, 11, 'x', -32, 17, z, materiales.conexionGris, 22);
      caja(b, -36, -28, 26, 31, z - 4, z + 4, materiales.conexionGris);
    });
  }
}

/** Disco del ICMP-X en su caja. */
export function discoRaid(g, a, b) {
  caja(g, -302, -196, 107, 129, a + 1, b - 1, materiales.acero);
  caja(g, -250, -200, 129, 129.6, a + 6, b - 6, materiales.plasticoBlanco);
  caja(g, -306, -302, 106.5, 129.5, a + 0.5, b - 0.5, materiales.negro);
  caja(g, -308, -306, 108, 128, a + 2, b - 14, materiales.metalOscuro);
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 2; j++) {
      caja(g, -308.4, -308, 111 + i * 3.2, 112.8 + i * 3.2, a + 6 + j * 20, a + 22 + j * 20, materiales.negro);
    }
  }
  caja(g, -310, -306, 110, 127, b - 28, b - 18, materiales.plasticoRojo);
  caja(g, -310.6, -310, 114, 123, b - 25.6, b - 20.4, materiales.naranja);
  caja(g, -308, -306, 108, 128, b - 13, b - 2, materiales.metalOscuro);
  caja(g, -308.4, -308, 121, 124, b - 9, b - 6, materiales.ledVerde);
  caja(g, -308.4, -308, 113, 116, b - 9, b - 6, materiales.wB);
  caja(g, -196, -192, 110, 120, a + 20, b - 20, materiales.negro);
}
