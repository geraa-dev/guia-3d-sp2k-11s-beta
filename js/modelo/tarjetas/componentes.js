/*
  Los componentes de una tarjeta: chips, disipadores, fusibles, capacitores y piezas chicas.

  Todas las funciones reciben el "lienzo" de la tarjeta (lo prepara tarjeta.js):
    g               grupo donde se dibuja
    marco           medidas y lugar de la tarjeta (ver marcos.js)
    base            altura de su cara de arriba
    punto(u, v)     pasa de fracciones (0 a 1) a [x, z] en milímetros
    bloque(zona, y0, y1, material)   caja sobre la tarjeta, de una altura a otra
*/

import { materiales } from '../materiales.js';
import { caja, cilindro, grupo } from '../geometria.js';
import { azar } from '../texturas.js';
import { matConector } from './tipos-conector.js';

/** Achica una zona [x0, y0, x1, y1] por los cuatro lados. "parte" es cuánto, de 0 a 1. */
const achicar = ([x0, y0, x1, y1], parte) => [
  x0 + (x1 - x0) * parte,
  y0 + (y1 - y0) * parte,
  x1 - (x1 - x0) * parte,
  y1 - (y1 - y0) * parte
];

/** Aletas de un disipador, repartidas a lo largo de la zona. */
function aletas({ g, base, punto }, [x0, y0, x1, y1], cuantas, alto, medioGrosor) {
  const desde = punto(x0, y0);
  const hasta = punto(x1, y1);
  for (let i = 0; i < cuantas; i++) {
    const z = desde[1] + ((hasta[1] - desde[1]) * (i + 0.5)) / cuantas;
    const izquierda = Math.min(desde[0], hasta[0]);
    const derecha = Math.max(desde[0], hasta[0]);
    caja(g, izquierda, derecha, base + 3.5, base + alto, z - medioGrosor, z + medioGrosor, materiales.negro);
  }
}

/** Chip negro con el punto que marca su pata 1. */
function chip({ g, base, punto, bloque }, zona, alto) {
  const [x0, y0, x1, y1] = zona;
  bloque(zona, 0.2, alto, materiales.chip);
  const [x, z] = punto(x0 + (x1 - x0) * 0.14, y0 + (y1 - y0) * 0.14);
  cilindro(g, 0.5, 0.1, 'y', x, base + alto + 0.05, z, materiales.componenteOscuro, 10);
}

/** Fusible azul de cuchilla. */
function fusible({ bloque }, [x0, y0, x1, y1], alto, vertical) {
  const ancho = x1 - x0;
  const largo = y1 - y0;
  if (vertical) {
    bloque([x0, y0, x0 + ancho * 0.48, y1], 0, alto * 0.75, materiales.chip);
    bloque([x0 + ancho * 0.44, y0 + 0.004, x1, y1 - 0.008], 2, alto, materiales.fusibleAzul);
  } else {
    bloque([x0, y0 + largo * 0.1, x0 + ancho * 0.4, y1], 0, alto * 0.75, materiales.chip);
    bloque([x0 + ancho * 0.3, y0, x1, y1], 2, alto, materiales.fusibleAzul);
  }
}

/** Cómo se dibuja cada tipo de componente (el último dato de "componentes"). */
const DIBUJOS = {
  chip,
  fpga(tarjeta, zona, alto) {
    chip(tarjeta, zona, alto);
    tarjeta.bloque(achicar(zona, 0.16), alto, alto + 0.25, materiales.componenteOscuro);
  },
  // Disipador grande y disipador chico
  sink(tarjeta, zona) {
    tarjeta.bloque(zona, 0, 3.5, materiales.negro);
    aletas(tarjeta, zona, 10, 17, 0.5);
  },
  sinkS(tarjeta, zona, alto) {
    tarjeta.bloque(zona, 1, 3.5, materiales.negro);
    const largo = Math.abs(tarjeta.punto(zona[2], zona[3])[1] - tarjeta.punto(zona[0], zona[1])[1]);
    aletas(tarjeta, zona, Math.max(4, Math.round(largo / 2.8)), alto, 0.45);
  },
  // Transistor con su aleta de metal
  mos({ bloque }, [x0, y0, x1, y1], alto) {
    const ancho = x1 - x0;
    const largo = y1 - y0;
    bloque([x0 + ancho * 0.22, y0, x1, y1], 0.2, alto, materiales.chip);
    bloque([x0, y0 + largo * 0.12, x0 + ancho * 0.24, y1 - largo * 0.12], 0, 0.7, materiales.estano);
  },
  // Fusibles
  fuse({ bloque }, zona, alto) {
    bloque(zona, 0, alto, materiales.componente);
    bloque(achicar(zona, 0.12), alto, alto + 0.15, materiales.plasticoBlanco);
  },
  fuseT({ bloque }, zona, alto) {
    const [x0, y0, x1, y1] = zona;
    const ancho = x1 - x0;
    const largo = y1 - y0;
    bloque(zona, 0, alto, materiales.componente);
    bloque(
      [x0 + ancho * 0.2, y0 + largo * 0.35, x1 - ancho * 0.2, y1 - largo * 0.35],
      alto,
      alto + 0.6,
      materiales.estano
    );
  },
  bfuse: (tarjeta, zona, alto) => fusible(tarjeta, zona, alto, false),
  bfuseV: (tarjeta, zona, alto) => fusible(tarjeta, zona, alto, true),
  // Filtro de línea y relevador
  filt({ bloque }, zona, alto) {
    bloque(zona, 0, alto, materiales.capacitorAzul);
    bloque(achicar(zona, 0.06), alto, alto + 0.4, materiales.fusibleAzul);
  },
  relay({ bloque }, zona, alto) {
    bloque(zona, 0, alto, materiales.negro);
    bloque(achicar(zona, 0.15), alto, alto + 0.2, materiales.metalOscuro);
  },
  // Capacitor cerámico e inductor
  cer({ bloque }, zona, alto) {
    const [x0, y0, x1, y1] = zona;
    const orilla = (y1 - y0) * 0.2;
    bloque([x0, y0 + orilla, x1, y1 - orilla], 0, alto, materiales.ceramico);
    bloque(zona, 0, alto * 0.92, materiales.estano);
  },
  ind({ bloque }, zona, alto) {
    bloque(zona, 0.3, alto, materiales.inductor);
    bloque(achicar(zona, -0.06), 0, 0.8, materiales.estano);
  },
  // Conector blanco sin nombre
  whc({ bloque }, zona, alto) {
    bloque(zona, 0, alto, matConector('wht'));
    bloque(achicar(zona, 0.2), alto, alto + 0.05, materiales.metalOscuro);
  },
  // Puerto USB doble
  usbj({ g, base, punto, bloque }, zona, alto) {
    bloque(zona, 0, alto, materiales.estano);
    const [x, z0] = punto(zona[0], zona[3]);
    const z1 = punto(zona[2], zona[3])[1];
    for (const piso of [0.08, 0.55]) {
      const abajo = base + alto * piso + 0.6;
      const arriba = base + alto * (piso + 0.37);
      const orillas = [Math.min(z0, z1) + 1, Math.max(z0, z1) - 1];
      caja(g, x - 0.3, x + 0.1, abajo, arriba, ...orillas, materiales.fusibleAzul);
    }
  }
};

/** Tipos que son un solo bloque de un color. Los que no están aquí ni arriba salen en gris oscuro. */
const BLOQUES = {
  plb: materiales.negro,
  lbl: materiales.plasticoBlanco,
  yelc: materiales.amarillo,
  can: materiales.estano,
  ledG: materiales.ledIntenso
};

/** Dibuja un componente: [x0, y0, x1, y1, alto, tipo]. */
export function dibujarComponente(tarjeta, [x0, y0, x1, y1, alto, tipo]) {
  const zona = [x0, y0, x1, y1];
  if (DIBUJOS[tipo]) {
    DIBUJOS[tipo](tarjeta, zona, alto);
  } else {
    tarjeta.bloque(zona, 0, alto, BLOQUES[tipo] || materiales.componenteOscuro);
  }
}

/** Dibuja un capacitor redondo: [x, y, radio, alto, tipo]. */
export function dibujarCapacitor({ g, marco, base, punto }, [u, v, radioEnFraccion, alto, tipo]) {
  const [x, z] = punto(u, v);
  const radio = Math.abs(radioEnFraccion) * marco.ancho;
  const disco = (r, grueso, y, material) => cilindro(g, r, grueso, 'y', x, y, z, material, 28);

  // Bobina redonda sobre una base cuadrada
  if (tipo === 'coilR') {
    caja(g, x - radio, x + radio, base, base + 1.5, z - radio, z + radio, materiales.negro);
    disco(radio * 0.92, alto, base + alto / 2, materiales.componenteOscuro);
    return;
  }

  const esAzul = tipo === 'capA';
  disco(radio * 0.98, alto - 0.6, base + alto / 2, esAzul ? materiales.capacitorAzul : materiales.estano);
  disco(radio, 1.4, base + 0.9, materiales.negro);
  disco(radio * 0.9, 0.3, base + alto, materiales.estano);

  // Arriba: una cruz en los azules, una franja negra en los demás
  const arriba = [x, base + alto + 0.2, z];
  if (esAzul) {
    for (const giro of [0, 90]) {
      const raya = grupo(g, arriba, [0, giro, 0]);
      caja(raya, -radio * 0.6, radio * 0.6, -0.1, 0.05, -0.25, 0.25, materiales.componenteOscuro);
    }
  } else {
    const franja = grupo(g, arriba);
    caja(franja, -radio * 0.85, -radio * 0.35, -0.1, 0.06, -radio * 0.5, radio * 0.5, materiales.negro);
  }
}

/** Dibuja una tira de pines sin cable: [nombre, x0, y0, x1, y1]. */
export function dibujarPines({ g, base, punto, bloque }, [, ...zona]) {
  bloque(zona, 0, 3, materiales.negro);
  const [x0, z0] = punto(zona[0], zona[1]);
  const [x1, z1] = punto(zona[2], zona[3]);
  for (let i = 0; i < 5; i++) {
    for (const fila of [0.3, 0.7]) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / 5;
      const z = z0 + (z1 - z0) * fila;
      caja(g, x - 0.3, x + 0.3, base + 3, base + 6, z - 0.3, z + 0.3, materiales.oro);
    }
  }
}

/** Cuántas piezas chicas lleva cada tarjeta. */
const CUANTAS_CHICAS = {
  fmcb: 430,
  backplane: 330,
  smpsBoard: 240,
  icmpB: 240,
  icmpU: 170,
  icmpM: 300,
  storage: 240,
  hddBp: 40,
  secB: 26,
  ccB: 300,
  touchPcb: 150,
  mainsBoard: 60,
  backplaneS: 40,
  lightSensor: 16
};

/**
 * Dónde van las piezas chicas: [x, y, ancho, alto].
 * En la LCB van donde las pone el dibujo del manual. En las demás se reparten en filas,
 * en los huecos que dejan los conectores, los chips y los nombres impresos.
 */
export function lugaresChicos(id, marco, tarjeta, nombres) {
  const { ancho, alto } = marco;
  const libreDeNombres = ([u, v]) =>
    !nombres.some(({ a: [x0, y0, x1, y1] }) => {
      const x = u * ancho;
      const y = v * alto;
      return x > x0 - 1 && x < x1 + 1 && y > y0 - 1 && y < y1 + 1;
    });
  if (tarjeta.chicos) {
    return tarjeta.chicos.filter(libreDeNombres);
  }

  const ocupado = [
    ...tarjeta.conectores.map(({ zona }) => zona),
    ...tarjeta.componentes.map(componente => componente.slice(0, 4)),
    ...tarjeta.capacitores.map(([u, v, r]) => [u - r, v - (r * ancho) / alto, u + r, v + (r * ancho) / alto]),
    ...tarjeta.tornillos.map(([u, v]) => [u - 0.02, v - 0.03, u + 0.02, v + 0.03])
  ];

  // Un milímetro, en fracciones de la tarjeta
  const mmX = 1 / ancho;
  const mmY = 1 / alto;
  const estaOcupado = (u, v) =>
    ocupado.some(
      ([x0, y0, x1, y1]) => u > x0 - 1.8 * mmX && u < x1 + 1.8 * mmX && v > y0 - 1.8 * mmY && v < y1 + 1.8 * mmY
    );

  const lugares = [];
  const meta = CUANTAS_CHICAS[id] || (/^plate/.test(id) ? 12 : 130);
  for (let intento = 0; lugares.length < meta && intento < 4000; intento++) {
    const inicioU = azar() * 0.94 + 0.03;
    const inicioV = azar() * 0.92 + 0.04;
    const acostada = azar() > 0.5;
    const enFila = 2 + Math.floor(azar() * 5);

    for (let i = 0; i < enFila; i++) {
      const u = inicioU + (acostada ? i * 2.1 * mmX : 0);
      const v = inicioV + (acostada ? 0 : i * 2.1 * mmY);
      if (u <= 0.98 && v <= 0.97 && !estaOcupado(u, v) && libreDeNombres([u, v])) {
        lugares.push(acostada ? [u, v, 1.1 * mmX, 1.9 * mmY] : [u, v, 1.9 * mmX, 1.1 * mmY]);
      }
    }
  }
  return lugares;
}

/** Dibuja una pieza chica: el cuerpo al centro y sus dos puntas de estaño. */
export function dibujarChico({ marco, bloque }, [u, v, w, h], i) {
  const ancho = w * marco.ancho;
  const largo = h * marco.alto;
  const altura = Math.min(1.3, 0.5 + Math.min(ancho, largo) * 0.35);
  const [x0, y0, x1, y1] = [u - w / 2, v - h / 2, u + w / 2, v + h / 2];
  const punta = 0.24;
  const cuerpo = i % 3 ? materiales.componente : materiales.componenteOscuro;

  if (ancho > largo) {
    bloque([x0 + w * punta, y0, x1 - w * punta, y1], 0, altura, cuerpo);
    bloque([x0, y0, x0 + w * punta, y1], 0, altura * 0.96, materiales.estano);
    bloque([x1 - w * punta, y0, x1, y1], 0, altura * 0.96, materiales.estano);
  } else {
    bloque([x0, y0 + h * punta, x1, y1 - h * punta], 0, altura, cuerpo);
    bloque([x0, y0, x1, y0 + h * punta], 0, altura * 0.96, materiales.estano);
    bloque([x0, y1 - h * punta, x1, y1], 0, altura * 0.96, materiales.estano);
  }
}
