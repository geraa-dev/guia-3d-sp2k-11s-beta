/*
  Los conectores blancos o de color donde entran los cables, con sus pines.
*/

import { TARJETAS } from '../../datos/tarjetas/index.js';
import { materiales } from '../materiales.js';
import { caja } from '../geometria.js';
import { cablesSueltos } from '../accesorios.js';
import { matConector, TIPOS_CONECTOR } from './tipos-conector.js';
import { MARCOS } from './marcos.js';
import { dibujarPuerto } from './puertos.js';

/** Grueso de las paredes de un conector, en milímetros. */
const PARED = 1;

/** Conector donde el cable entra por arriba: una caja abierta con sus pines parados. */
function abiertoArriba(g, conector, material, filas) {
  const [x0, x1, z0, z1] = conector.caja;
  const { altura: base, alto, tipo } = conector;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;

  // Fondo, cuatro paredes y el interior oscuro
  caja(g, x0, x1, base, base + 1.4, z0, z1, material);
  caja(g, x0, x0 + PARED, base, base + alto, z0, z1, material);
  caja(g, x1 - PARED, x1, base, base + alto, z0, z1, material);
  caja(g, x0 + PARED, x1 - PARED, base, base + alto, z0, z0 + PARED, material);
  caja(g, x0 + PARED, x1 - PARED, base, base + alto, z1 - PARED, z1, material);
  caja(g, x0 + PARED, x1 - PARED, base + 1.4, base + 1.6, z0 + PARED, z1 - PARED, materiales.chip);

  // Los pines corren por el lado largo, que puede ser X o Z. "enElLargo" acomoda la caja según el caso.
  const largoEnZ = z1 - z0 > x1 - x0;
  const largo = (largoEnZ ? z1 - z0 : x1 - x0) - 2 * PARED - 1.5;
  const ancho = (largoEnZ ? x1 - x0 : z1 - z0) - 2 * PARED;
  const porFila = Math.ceil(conector.pines / filas);
  for (let fila = 0; fila < filas; fila++) {
    for (let i = 0; i < porFila; i++) {
      const aLoLargo = (porFila > 1 ? i / (porFila - 1) - 0.5 : 0) * largo * (1 - (1 / porFila) * 0.6);
      const aLoAncho = filas > 1 ? (fila - 0.5) * ancho * 0.5 : 0;
      const x = cx + (largoEnZ ? aLoAncho : aLoLargo);
      const z = cz + (largoEnZ ? aLoLargo : aLoAncho);
      caja(g, x - 0.4, x + 0.4, base + 1.6, base + alto * 0.72, z - 0.4, z + 0.4, materiales.oro);
    }
  }

  // Los de energía llevan una celda por pin y una uña a un lado.
  if (/UF|MF|DF/.test(tipo)) {
    const arriba = base + alto - 0.6;
    for (let i = 1; i < porFila; i++) {
      const aLoLargo = (i / porFila - 0.5) * (largo + 1.5);
      if (largoEnZ) {
        const z = cz + aLoLargo;
        caja(g, x0 + PARED, x1 - PARED, base + 1.6, arriba, z - 0.3, z + 0.3, material);
      } else {
        const x = cx + aLoLargo;
        caja(g, x - 0.3, x + 0.3, base + 1.6, arriba, z0 + PARED, z1 - PARED, material);
      }
    }
    if (filas > 1 && largoEnZ) {
      caja(g, cx - 0.4, cx + 0.4, base + 1.6, arriba, z0 + PARED, z1 - PARED, material);
    } else if (filas > 1) {
      caja(g, x0 + PARED, x1 - PARED, base + 1.6, arriba, cz - 0.4, cz + 0.4, material);
    }
    if (largoEnZ) {
      caja(g, x0 - 1.6, x0, base + 2, base + alto - 1, cz - 3, cz + 3, material);
    } else {
      caja(g, cx - 3, cx + 3, base + 2, base + alto - 1, z0 - 1.6, z0, material);
    }
  }
}

/**
 * Conector donde el cable entra de lado.
 * "Fondo" es la dirección en que entra el cable y "lado" la fila de pines; pueden ser X o Z según hacia dónde abra.
 */
function abiertoDeLado(g, conector, material, filas) {
  const [x0, x1, z0, z1] = conector.caja;
  const { altura: base, alto, direccion } = conector;
  const abreEnX = direccion[0] !== 0;
  const abreHaciaMas = (abreEnX ? direccion[0] : direccion[1]) > 0;

  const [menor, mayor] = abreEnX ? [x0, x1] : [z0, z1];
  const [lado0, lado1] = abreEnX ? [z0, z1] : [x0, x1];
  const fondo = mayor - menor;

  // Caja medida desde el respaldo (0) hacia donde abre. Se voltea sola si abre al lado contrario.
  const pieza = (f0, f1, y0, y1, l0, l1, suMaterial) => {
    const [a, b] = abreHaciaMas ? [menor + f0, menor + f1] : [mayor - f1, mayor - f0];
    if (abreEnX) {
      caja(g, a, b, base + y0, base + y1, l0, l1, suMaterial);
    } else {
      caja(g, l0, l1, base + y0, base + y1, a, b, suMaterial);
    }
  };

  // Piso, dos paredes, respaldo y techo. El techo lleva una muesca enfrente, donde entra la uña del enchufe.
  const muesca = fondo * 0.55;
  const orilla = (lado1 - lado0) * 0.24;
  pieza(0, fondo, 0.2, 1.2, lado0, lado1, material);
  pieza(0, fondo, 0.2, alto, lado0, lado0 + PARED, material);
  pieza(0, fondo, 0.2, alto, lado1 - PARED, lado1, material);
  pieza(0, PARED * 1.6, 0.2, alto, lado0, lado1, material);
  pieza(0, muesca, alto - 1, alto, lado0, lado1, material);
  pieza(muesca, fondo, alto - 1, alto, lado0, lado0 + orilla, material);
  pieza(muesca, fondo, alto - 1, alto, lado1 - orilla, lado1, material);

  // Pines adentro y, atrás, sus patas soldadas a la tarjeta.
  const porFila = Math.ceil(conector.pines / filas);
  const largo = lado1 - lado0 - 2 * PARED - 1;
  for (let fila = 0; fila < filas; fila++) {
    for (let i = 0; i < porFila; i++) {
      const lugar = (lado0 + lado1) / 2 + (porFila > 1 ? i / (porFila - 1) - 0.5 : 0) * largo * 0.86;
      const y = alto * (filas > 1 ? 0.33 + fila * 0.34 : 0.5);
      pieza(PARED, fondo * 0.72, y - 0.35, y + 0.35, lugar - 0.35, lugar + 0.35, materiales.oro);
      if (fila === 0) {
        pieza(-1.8, 0, 0, 0.9, lugar - 0.35, lugar + 0.35, materiales.estano);
      }
    }
  }
}

/** Dibuja un conector con sus pines. Los que no son de cable (red, HDMI, sensores...) están en puertos.js. */
export function dibujarConector(g, conector) {
  if (conector.sinDibujo) {
    return;
  }
  const [separacion, filas] = TIPOS_CONECTOR[conector.tipo];
  if (!separacion) {
    dibujarPuerto(g, conector);
    return;
  }

  // Algunos llevan una orilla de otro color.
  if (conector.colorBorde) {
    const [, x1, z0, z1] = conector.caja;
    const base = conector.altura;
    caja(g, x1, x1 + 1.2, base, base + 3, z0 + 2, z1 - 2, matConector(conector.colorBorde));
  }
  const dibujar = conector.direccion ? abiertoDeLado : abiertoArriba;
  dibujar(g, conector, matConector(conector.color), filas);
}

/** Conectores que un módulo enseña en la cara de otro (las tarjetas del LDM por atrás). */
export function conectoresEnOtraCara(padre, marco, duena) {
  const g = new THREE.Group();
  g.applyMatrix4(MARCOS[marco].matriz);
  padre.add(g);
  TARJETAS[duena].conectores.forEach(conector => dibujarConector(g, conector));
}

/** Conectores que no van en una tarjeta: a media línea, en sensores y en motores. */
export function conectoresEnLinea(padre, id) {
  TARJETAS[id].conectores.forEach(conector => {
    if (!conector.lugar || conector.sinDibujo) {
      return;
    }
    const g = new THREE.Group();
    g.applyMatrix4(MARCOS[conector.marco].matriz);
    padre.add(g);
    dibujarConector(g, conector);

    // A media línea se dibuja también la otra mitad, con su seguro.
    if (conector.aMediaLinea) {
      const [x0, x1, z0, z1] = conector.caja;
      const material = matConector(conector.color);
      caja(g, x0 + 0.5, x1 - 0.5, -8, 0, z0 + 0.5, z1 - 0.5, material);
      caja(g, -2, 2, -5, 3, z1 - 0.5, z1 + 0.9, material);
    }
    if (conector.cablePropio) {
      const hilos = [...conector.hilosPropios].map(letra => 'w' + letra);
      cablesSueltos(padre, conector.cablePropio, hilos, 1.6, conector.grueso ? 1.2 : 0.75);
    }
  });
}
