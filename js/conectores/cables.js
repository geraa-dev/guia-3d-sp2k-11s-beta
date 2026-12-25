/*
  Los cables ya construidos: cuáles se ven, cuáles son de cada conector y si están conectados.
  Se construyen en armar-cables.js.
*/

import { piezaPorId } from '../datos/piezas/index.js';
import { limitar } from '../utiles/numeros.js';
import { buscarConector, tieneConectores } from './indice.js';
import { cadenaDeModulos, mallasCable } from './armar-cables.js';
import { app, estados, vista } from '../motor/estado.js';
import { estaMontada } from '../motor/reglas.js';

/** El conector que tiene guardado el camino del cable (el otro extremo solo lo señala). */
export const duenoDelCable = conector =>
  conector.dibujadoEnDestino ? buscarConector(conector.destino, conector.conectorDestino) : conector;

/** Mallas del cable de un conector. */
export const mallasDe = conector => {
  const dueno = duenoDelCable(conector);
  return Object.values(mallasCable).filter(
    malla =>
      malla.userData.conector === dueno.clave &&
      (!conector.dibujadoEnDestino || malla.userData.punta < 0 || dueno.extremos[malla.userData.punta] === conector)
  );
};

/** Caminos del cable de un conector. */
export const rutasDe = conector => {
  const { caminos, extremos } = duenoDelCable(conector) || {};
  if (!caminos) {
    return [];
  }
  // Si es una de varias puntas, solo su camino.
  const punta = conector.dibujadoEnDestino && extremos ? extremos.indexOf(conector) : -1;
  const vanAlMismoLugar = punta < 0 || extremos.every(extremo => extremo === extremos[0]);
  return vanAlMismoLugar ? caminos : [caminos[punta]];
};

/**
 * En qué momento del desarme pasa cada cosa, de 0 a 1:
 * [empieza a desconectar, termina de desconectar, empieza a salir].
 */
export function tiemposDeSalida(id) {
  const { tiempos, pasos } = piezaPorId[id];
  if (tiempos) {
    return [...tiempos.conectores, tiempos.salida];
  }

  // Los conectores se jalan durante el paso que dice "Desconectar..." (sin contar el de la corriente).
  const total = pasos.length;
  const paso = tieneConectores(id) ? pasos.findIndex(texto => /^Desconectar (?!la alimentaci)/.test(texto)) : -1;
  if (paso < 0) {
    return [0, 0.2, 0.3];
  }
  const fin = (paso + 1) / total;
  const salida = Math.min((paso + 2) / total, (total - 1) / total);
  return [paso / total, fin, Math.max(fin + 0.01, salida)];
}

/** Cuánto se ha jalado un cable por culpa de una pieza: 0 es puesto, 1 es quitado. */
function cuantoSeJalo(id, cable, turno) {
  const { movimiento } = app;
  const { donde } = estados[id];

  if (movimiento && movimiento.pieza === id) {
    if (movimiento.accion === 'montar') {
      return 1 - limitar((movimiento.avance - 0.86) / 0.14, 0, 1);
    }
    const [inicio, fin] = tiemposDeSalida(id);
    const parte = limitar((movimiento.avance - inicio) / (fin - inicio), 0, 1);

    // En su propia tarjeta, los conectores se jalan uno por uno, según su turno.
    return id === cable.pieza ? limitar(parte * 4 - (turno / 12) * 3, 0, 1) : parte;
  }

  // Un cable interno viaja con su módulo: solo se quita si alguna de sus piezas ya salió.
  if (cable.interno) {
    return donde === 'fuera' ? 1 : 0;
  }
  if (estaMontada(id)) {
    return 0;
  }

  // Va montada en el módulo que está saliendo: el cable se jala cuando le toque al módulo.
  const saleConSuModulo =
    movimiento &&
    donde === 'montada' &&
    cable.piezas.includes(movimiento.pieza) &&
    cadenaDeModulos(id).includes(movimiento.pieza);
  return saleConSuModulo ? 0 : 1;
}

/** Muestra u oculta los cables. Un cable se ve si las piezas de sus dos extremos están puestas. */
export function actualizarCables() {
  const cuantosLleva = {};
  const soloUnaPieza = vista.only && app.pieza;

  for (const malla of Object.values(mallasCable)) {
    const cable = malla.userData;
    const turno = cuantosLleva[cable.pieza] ?? 0;
    cuantosLleva[cable.pieza] = turno + 1;

    const jalado = Math.max(0, ...cable.piezas.map(id => cuantoSeJalo(id, cable, turno)));
    malla.visible = jalado < 1 && (cable.interno || !soloUnaPieza);
    malla.position.y = jalado * 0.12;
  }
}

/** ¿La pieza del otro extremo está montada? */
export const extremoMontado = (conector, i) =>
  !(conector.extremos && conector.extremos[i]) || estaMontada(conector.extremos[i].pieza);

/** ¿El cable está conectado de los dos lados? */
export function estaConectado(conector) {
  if (!estaMontada(conector.pieza)) {
    return false;
  }
  if (duenoDelCable(conector).soloRecorrido) {
    return estaMontada('hsCables') && estaMontada(conector.destino);
  }
  const { extremos, destino } = conector;
  const llega =
    extremos && extremos.some(Boolean)
      ? extremos.some((_, i) => extremoMontado(conector, i))
      : !destino || estaMontada(destino);
  return llega && mallasDe(conector).length > 0;
}
