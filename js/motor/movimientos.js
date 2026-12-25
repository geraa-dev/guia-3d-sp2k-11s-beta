/*
  Prepara cada movimiento: de dónde sale la pieza, por dónde pasa y cuánto tarda.

  Un movimiento empieza como un pedido corto en app.cola:
    { accion: 'quitar' o 'montar', pieza: 'lcb' }
  y puede llevar: rapido, forzar (sin revisar si algo estorba), deGuia, esDeshacer,
  salioCon (la pieza que la arrastró).
  iniciarMovimiento() le agrega lo que falta para moverlo cuadro por cuadro.
*/

import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { RECORRIDOS } from '../datos/recorridos.js';
import { GRADOS } from '../utiles/numeros.js';
import { ESCALA, vector } from '../modelo/medidas.js';
import { app, estados } from './estado.js';
import { estaMontada, sePuedeMontar, sePuedeQuitar, tomarFoto } from './reglas.js';

// Pasa los recorridos de milímetros a la escena.
PIEZAS.forEach(pieza => {
  const puntos = RECORRIDOS[pieza.id] || [pieza.salida.map(v => v * 100)];
  pieza.recorrido = [
    [0, 0, 0, 0, 0, 0],
    ...puntos.map(punto => [
      punto[0] * ESCALA,
      punto[1] * ESCALA,
      punto[2] * ESCALA,
      punto[3] || 0,
      punto[4] || 0,
      punto[5] || 0
    ])
  ];
  const ultimo = pieza.recorrido[pieza.recorrido.length - 1];
  ultimo[3] = ultimo[4] = ultimo[5] = 0;
});

// Las piezas con recorrido corto lo usan cuando su módulo ya está en la mesa.
PIEZAS.forEach(pieza => {
  const puntos = RECORRIDOS[pieza.id + '@'];
  if (puntos) {
    pieza.recorridoCorto = [
      [0, 0, 0, 0, 0, 0],
      ...puntos.map(punto => [punto[0] * ESCALA, punto[1] * ESCALA, punto[2] * ESCALA, 0, 0, 0])
    ];
  }
});

/** Se reutiliza en cada cuenta para no crear objetos. */
const giroTemporal = new THREE.Quaternion();

/** ¿Está volteada? */
export const estaVolteado = giro => giro[0] || giro[1] || giro[2];

/** Lugar de una pieza que va sobre un módulo, aunque el módulo esté volteado. */
export function lugarEnModulo(id, modulo) {
  const estado = estados[modulo];
  const giro = estado.giro;
  if (!estaVolteado(giro)) {
    return estado.posicion.clone();
  }
  const centroModulo = piezaPorId[modulo].centro;
  const centroPieza = piezaPorId[id].centro;
  giroTemporal.setFromEuler(new THREE.Euler(...giro.map(grados => grados * GRADOS)));
  return centroPieza
    .clone()
    .sub(centroModulo)
    .applyQuaternion(giroTemporal)
    .add(centroModulo)
    .sub(centroPieza)
    .add(estado.posicion);
}

/** Convierte el recorrido de una pieza en puntos de la escena, contados desde un lugar y un giro. */
const puntosDesde = (recorrido, origen, giroBase) =>
  recorrido.map(([x, y, z, ...giros]) => ({
    posicion: origen.clone().add(vector(x, y, z)),
    giro: giros.map((grados, eje) => grados + giroBase[eje])
  }));

/** Prepara una pieza que sale. Regresa los puntos por donde pasa, o null si no puede salir. */
function prepararSalida(mov, pieza, estado) {
  if (estado.donde === 'fuera' || (!mov.forzar && !sePuedeQuitar(pieza.id))) {
    return null;
  }
  if (mov.deGuia) {
    app.fotos.push(tomarFoto());
  }
  estado.salioCon = mov.salioCon || null;

  // Si va montada en un módulo que ya está fuera, sale desde ahí.
  const modulo = estado.donde === 'montada' ? estado.enModulo : null;
  let origen = vector(0, 0, 0);
  let giroBase = [0, 0, 0];
  if (modulo) {
    if (pieza.porAbajo && !estaVolteado(estados[modulo].giro)) {
      mov.voltea = modulo;
    }
    // Se voltea un momento solo para hacer la cuenta; el giro se ve después, en bucle.js.
    if (mov.voltea) {
      estados[modulo].giro = [180, 0, 0];
    }
    origen = lugarEnModulo(pieza.id, modulo);
    giroBase = estados[modulo].giro;
    if (mov.voltea) {
      estados[modulo].giro = [0, 0, 0];
    }
  }

  estado.donde = 'fuera';
  estado.enModulo = null;
  app.historial.push(pieza.id);

  // Lo que lleva montado se va con ella.
  pieza.lleva.forEach(id => {
    if (estaMontada(id)) {
      estados[id].donde = 'montada';
      estados[id].enModulo = pieza.id;
    }
  });
  return puntosDesde((modulo && pieza.recorridoCorto) || pieza.recorrido, origen, giroBase);
}

/** Prepara una pieza que entra. Regresa los puntos por donde pasa, o null si no puede entrar. */
function prepararEntrada(mov, pieza, estado) {
  if (estado.donde !== 'fuera') {
    return null;
  }

  // Las que salieron con ella entran primero: se ponen adelante en la cola.
  const conElla = pieza.salenConElla.filter(id => estados[id].donde === 'fuera' && estados[id].salioCon === pieza.id);
  if (conElla.length) {
    const pedidos = conElla.map(id => ({ accion: 'montar', pieza: id, rapido: mov.rapido, forzar: true }));
    app.cola.unshift(...pedidos, mov);
    return null;
  }
  if (!mov.forzar && !sePuedeMontar(pieza.id)) {
    return null;
  }
  estado.salioCon = null;

  // Entra en su módulo si el módulo está fuera; si no, directo en el proyector.
  const modulo = moduloDe[pieza.id];
  const enModulo = modulo && estados[modulo].donde !== 'dentro';
  let destino = vector(0, 0, 0);
  let giroBase = [0, 0, 0];
  if (enModulo) {
    destino = lugarEnModulo(pieza.id, modulo);
    giroBase = estados[modulo].giro;

    // Si es la última que faltaba por abajo, el módulo se endereza.
    const faltaOtra = PIEZAS.some(
      ({ id, porAbajo }) => porAbajo && id !== pieza.id && moduloDe[id] === modulo && estados[id].donde === 'fuera'
    );
    if (pieza.porAbajo && estaVolteado(giroBase) && !faltaOtra) {
      mov.endereza = modulo;
    }
  }
  estado.donde = enModulo ? 'montada' : 'dentro';
  estado.enModulo = enModulo ? modulo : null;

  // El mismo recorrido, pero al revés y empezando desde donde está ahora.
  const recorrido = (enModulo && pieza.recorridoCorto) || pieza.recorrido;
  const puntos = puntosDesde(recorrido, destino, giroBase).reverse();
  const giroDeLlegada = puntos[0].giro;
  puntos[0] = { posicion: estado.posicion.clone(), giro: estado.giro.slice() };
  if (estaVolteado(estado.giro) && !estaVolteado(giroBase)) {
    puntos.splice(1, 0, { posicion: estado.posicion.clone(), giro: giroDeLlegada });
  }
  return puntos;
}

/** Cuántos segundos dura un movimiento. */
function duracionDe(mov, pasos) {
  if (mov.rapido) {
    return app.cola.length > 10 ? 0.16 : 0.4;
  }
  if (mov.accion === 'montar') {
    return mov.endereza ? 3.6 : 2.4;
  }

  // En "Ver seguido", las piezas que solo estorban van un poco más rápido.
  const soloEstorba = app.guia && app.guia.meta !== mov.pieza && !app.pasoAPaso;
  return Math.max(2.4, pasos * (soloEstorba ? 1 : 1.4));
}

/** Prepara un movimiento de la cola. Regresa false si no se puede hacer. */
export function iniciarMovimiento(mov) {
  const pieza = piezaPorId[mov.pieza];
  const estado = estados[mov.pieza];
  const preparar = mov.accion === 'quitar' ? prepararSalida : prepararEntrada;
  const puntos = preparar(mov, pieza, estado);
  if (!puntos) {
    return false;
  }
  const pasos = pieza.pasos.length;
  Object.assign(mov, {
    puntos, // por dónde pasa
    pasos, // cuántos pasos tiene su ficha
    avance: 0, // de 0 a 1
    paso: 0, // en paso a paso, hasta cuál llega
    ahora: null, // lugar y giro en este momento
    duracion: duracionDe(mov, pasos)
  });
  return true;
}
