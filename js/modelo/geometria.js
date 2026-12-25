/*
  Las figuras básicas con las que se arma todo: cajas, cilindros, tubos, placas...

  Todas trabajan igual:
    - el primer parámetro (g) es el grupo donde se pone la figura,
    - las medidas van en milímetros,
    - el último parámetro (m) es el material.
*/

import { ESCALA, vector } from './medidas.js';

/** Caja entre dos esquinas: de x0 a x1, de y0 a y1 y de z0 a z1. */
export function caja(g, x0, x1, y0, y1, z0, z1, material) {
  const malla = new THREE.Mesh(
    new THREE.BoxGeometry((x1 - x0) * ESCALA, (y1 - y0) * ESCALA, (z1 - z0) * ESCALA),
    material
  );
  malla.position.set(((x0 + x1) / 2) * ESCALA, ((y0 + y1) / 2) * ESCALA, ((z0 + z1) / 2) * ESCALA);
  g.add(malla);
  return malla;
}

/**
 * Cilindro.
 * @param {string} eje  hacia dónde apunta: 'x', 'y' o 'z'
 * @param {number} radio2  segundo radio, si es un cono
 */
export function cilindro(g, radio, largo, eje, x, y, z, material, lados = 28, radio2) {
  const malla = new THREE.Mesh(
    new THREE.CylinderGeometry((radio2 ?? radio) * ESCALA, radio * ESCALA, largo * ESCALA, lados),
    material
  );
  if (eje === 'x') {
    malla.rotation.z = -Math.PI / 2;
  } else if (eje === 'z') {
    malla.rotation.x = Math.PI / 2;
  }
  malla.position.set(x * ESCALA, y * ESCALA, z * ESCALA);
  g.add(malla);
  return malla;
}

/** Tubo que pasa por una lista de puntos. */
export function tubo(g, puntos, radio, material) {
  const curva = new THREE.CatmullRomCurve3(
    puntos.map(punto => vector(punto[0] * ESCALA, punto[1] * ESCALA, punto[2] * ESCALA))
  );
  const malla = new THREE.Mesh(new THREE.TubeGeometry(curva, 48, radio * ESCALA, 8), material);
  g.add(malla);
  return malla;
}

/** Contorno plano con hoyos, para luego darle grosor. */
function figura(puntos, hoyos) {
  const forma = new THREE.Shape();
  puntos.forEach((punto, i) =>
    i ? forma.lineTo(punto[0] * ESCALA, punto[1] * ESCALA) : forma.moveTo(punto[0] * ESCALA, punto[1] * ESCALA)
  );
  (hoyos || []).forEach(hoyo => {
    const borde = new THREE.Path();
    if (hoyo.r) {
      borde.absarc(hoyo.x * ESCALA, hoyo.y * ESCALA, hoyo.r * ESCALA, 0, Math.PI * 2, true);
    } else if (hoyo.poly) {
      hoyo.poly.forEach((punto, i) =>
        i ? borde.lineTo(punto[0] * ESCALA, punto[1] * ESCALA) : borde.moveTo(punto[0] * ESCALA, punto[1] * ESCALA)
      );
    } else {
      borde.moveTo(hoyo[0] * ESCALA, hoyo[1] * ESCALA);
      borde.lineTo(hoyo[0] * ESCALA, hoyo[3] * ESCALA);
      borde.lineTo(hoyo[2] * ESCALA, hoyo[3] * ESCALA);
      borde.lineTo(hoyo[2] * ESCALA, hoyo[1] * ESCALA);
      borde.lineTo(hoyo[0] * ESCALA, hoyo[1] * ESCALA);
    }
    forma.holes.push(borde);
  });
  return forma;
}

/** Placa de frente: el contorno va en X, Y y el grosor en Z. */
export function placaFrontal(g, puntos, hoyos, grosor, z, material) {
  const malla = new THREE.Mesh(
    new THREE.ExtrudeGeometry(figura(puntos, hoyos), {
      depth: grosor * ESCALA,
      bevelEnabled: false,
      curveSegments: 40
    }),
    material
  );
  malla.position.z = z * ESCALA;
  g.add(malla);
  return malla;
}

/** Placa de lado: el contorno va en Z, Y y el grosor en X. */
export function placaLateral(g, puntos, hoyos, grosor, x, material) {
  const malla = placaFrontal(g, puntos, hoyos, grosor, 0, material);
  malla.rotation.y = -Math.PI / 2;
  malla.position.set(x * ESCALA, 0, 0);
  return malla;
}

/** Losa acostada: el contorno va en X, Z y el grosor en Y. */
export function losa(g, puntos, hoyos, y0, y1, material) {
  const malla = new THREE.Mesh(
    new THREE.ExtrudeGeometry(figura(puntos, hoyos), {
      depth: (y1 - y0) * ESCALA,
      bevelEnabled: false,
      curveSegments: 24
    }),
    material
  );
  malla.rotation.x = Math.PI / 2;
  malla.position.y = y1 * ESCALA;
  g.add(malla);
  return malla;
}

/** Contorno de un rectángulo. */
export const rectangulo = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
  [x0, y0]
];

/** Contorno de un rectángulo con esquinas redondeadas. */
export function rectanguloRedondo(x0, y0, x1, y1, radio) {
  const puntos = [];
  const cortes = 6;
  [
    [x1 - radio, y0 + radio, -Math.PI / 2],
    [x1 - radio, y1 - radio, 0],
    [x0 + radio, y1 - radio, Math.PI / 2],
    [x0 + radio, y0 + radio, Math.PI]
  ].forEach(([cx, cy, inicio]) => {
    for (let i = 0; i <= cortes; i++) {
      const angulo = inicio + ((i / cortes) * Math.PI) / 2;
      puntos.push([cx + radio * Math.cos(angulo), cy + radio * Math.sin(angulo)]);
    }
  });
  puntos.push(puntos[0]);
  return puntos;
}

/** Marco hueco (cuatro paredes). */
export function marcoHueco(g, x0, x1, y0, y1, z0, z1, pared, material) {
  caja(g, x0, x1, y0, y0 + pared, z0, z1, material);
  caja(g, x0, x1, y1 - pared, y1, z0, z1, material);
  caja(g, x0, x0 + pared, y0, y1, z0, z1, material);
  caja(g, x1 - pared, x1, y0, y1, z0, z1, material);
}

/** Pieza torneada: gira un perfil alrededor de un eje. */
export function torneado(g, perfil, eje, x, y, z, material, lados = 48) {
  const malla = new THREE.Mesh(
    new THREE.LatheGeometry(
      perfil.map(punto => new THREE.Vector2(punto[0] * ESCALA, punto[1] * ESCALA)),
      lados
    ),
    material
  );
  if (eje === 'x') {
    malla.rotation.z = -Math.PI / 2;
  } else if (eje === 'z') {
    malla.rotation.x = Math.PI / 2;
  }
  malla.position.set(x * ESCALA, y * ESCALA, z * ESCALA);
  g.add(malla);
  return malla;
}

/** Anillo. */
export function anillo(g, radio, grosor, eje, x, y, z, material) {
  const malla = new THREE.Mesh(new THREE.TorusGeometry(radio * ESCALA, grosor * ESCALA, 10, 64), material);
  if (eje === 'x') {
    malla.rotation.y = Math.PI / 2;
  } else if (eje === 'y') {
    malla.rotation.x = Math.PI / 2;
  }
  malla.position.set(x * ESCALA, y * ESCALA, z * ESCALA);
  g.add(malla);
  return malla;
}

/**
 * Etiqueta plana pegada a una cara.
 * @param {string} cara  hacia dónde mira: '+x', '-x', '+y', '+z' o '-z'
 */
export function etiqueta(g, material, ancho, alto, x, y, z, cara) {
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(ancho * ESCALA, alto * ESCALA), material);
  const giro = {
    '+x': [0, Math.PI / 2, 0],
    '-x': [0, -Math.PI / 2, 0],
    '+y': [-Math.PI / 2, 0, 0],
    '-z': [0, Math.PI, 0],
    '+z': [0, 0, 0]
  }[cara];
  malla.rotation.set(...giro);
  malla.position.set(x * ESCALA, y * ESCALA, z * ESCALA);
  g.add(malla);
  return malla;
}

/** Subgrupo con su propia posición y giro (en grados). */
export function grupo(g, lugar, giro) {
  const sub = new THREE.Group();
  sub.position.set(lugar[0] * ESCALA, lugar[1] * ESCALA, lugar[2] * ESCALA);
  if (giro) {
    sub.rotation.set((giro[0] * Math.PI) / 180, (giro[1] * Math.PI) / 180, (giro[2] * Math.PI) / 180);
  }
  g.add(sub);
  return sub;
}

/** Contorno delgado en relieve, para las cubiertas. */
export const contorno = (z0, y0, z1, y1, radio) => [
  rectanguloRedondo(z0, y0, z1, y1, radio),
  [{ poly: rectanguloRedondo(z0 + 2.5, y0 + 2.5, z1 - 2.5, y1 - 2.5, radio - 2) }]
];

/** Losa entre dos alturas. */
export function losaEntre(g, puntos, hoyos, y0, y1, material) {
  return losa(g, puntos, hoyos, y0, y1, material);
}

/** Placa de lado entre dos valores de X. */
export function placaEntre(g, puntos, hoyos, x0, x1, material) {
  return placaLateral(g, puntos, hoyos, x1 - x0, x1, material);
}

/** Anillo acostado. */
export function anilloY(g, radio, grosor, y, material) {
  const malla = new THREE.Mesh(new THREE.TorusGeometry(radio * ESCALA, grosor * ESCALA, 10, 56), material);
  malla.rotation.x = Math.PI / 2;
  malla.position.set(0, y * ESCALA, 0);
  g.add(malla);
  return malla;
}

/** Subgrupo con su propio "arriba" y su propio "frente". */
export function grupoOrientado(g, lugar, arriba, frente) {
  const ejeY = new THREE.Vector3(...arriba).normalize();
  const ejeZ = new THREE.Vector3(...frente).normalize();
  const ejeX = new THREE.Vector3().crossVectors(ejeY, ejeZ).normalize();
  const sub = new THREE.Group();
  sub.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ejeX, ejeY, ejeZ));
  sub.position.set(lugar[0] * ESCALA, lugar[1] * ESCALA, lugar[2] * ESCALA);
  g.add(sub);
  return sub;
}

/** Lámina plana en cualquier inclinación, dada por sus esquinas. */
export function laminaInclinada(g, puntos, cara, grosor, material) {
  const vertices = [];
  const normal = new THREE.Vector3(...cara).normalize();
  const enfrente = puntos.map(punto => new THREE.Vector3(punto[0] * ESCALA, punto[1] * ESCALA, punto[2] * ESCALA));
  const atras = enfrente.map(punto => punto.clone().addScaledVector(normal, -grosor * ESCALA));
  const triangulo = (a, b, c) => {
    [a, b, c].forEach(punto => vertices.push(punto.x, punto.y, punto.z));
  };
  const sentido = new THREE.Vector3().crossVectors(
    enfrente[1].clone().sub(enfrente[0]),
    enfrente[2].clone().sub(enfrente[0])
  );
  const alDerecho = sentido.dot(normal) > 0;
  for (let i = 1; i < enfrente.length - 1; i++) {
    alDerecho
      ? triangulo(enfrente[0], enfrente[i], enfrente[i + 1])
      : triangulo(enfrente[0], enfrente[i + 1], enfrente[i]);
    alDerecho ? triangulo(atras[0], atras[i + 1], atras[i]) : triangulo(atras[0], atras[i], atras[i + 1]);
  }
  for (let i = 0; i < enfrente.length; i++) {
    const sig = (i + 1) % enfrente.length;
    alDerecho
      ? (triangulo(enfrente[i], atras[i], enfrente[sig]), triangulo(enfrente[sig], atras[i], atras[sig]))
      : (triangulo(enfrente[i], enfrente[sig], atras[i]), triangulo(enfrente[sig], atras[sig], atras[i]));
  }
  const forma = new THREE.BufferGeometry();
  forma.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
  forma.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2));
  forma.computeVertexNormals();
  const malla = new THREE.Mesh(forma, material);
  g.add(malla);
  return malla;
}
