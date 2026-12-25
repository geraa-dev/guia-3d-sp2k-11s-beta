/*
  Las reglas del desarme: qué estorba, qué se puede quitar y en qué orden.
  Todo sale de "quitarAntes", en los datos de cada pieza.
*/

import { estaAbierta } from '../datos/beta.js';
import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { app, estados } from './estado.js';

/** ¿Está puesta en el proyector? */
export const estaMontada = id => estados[id].donde === 'dentro';

/** ¿Las dos piezas van montadas en el mismo módulo? */
const vanJuntas = (otra, id) =>
  estados[otra].donde === 'montada' &&
  estados[id].donde === 'montada' &&
  estados[otra].enModulo === estados[id].enModulo;

/** Piezas que estorban en este momento. */
export const estorban = id =>
  piezaPorId[id].quitarAntes.filter(otra =>
    estados[id].donde === 'montada' ? vanJuntas(otra, id) : estaMontada(otra)
  );

/** ¿Se puede quitar ya? */
export const sePuedeQuitar = id => estaAbierta(id) && estados[id].donde !== 'fuera' && !estorban(id).length;

/** ¿Se puede volver a montar ya? */
export function sePuedeMontar(id) {
  if (estados[id].donde !== 'fuera') {
    return false;
  }
  const arrastre = estados[id].salioCon;
  if (arrastre && estados[arrastre].donde !== 'dentro') {
    return true;
  }
  const modulo = moduloDe[id];
  if (modulo && estados[modulo].donde !== 'dentro') {
    return piezaPorId[id].quitarAntes.every(
      otra => !(estados[otra].donde === 'montada' && estados[otra].enModulo === modulo)
    );
  }
  return piezaPorId[id].quitarAntes.every(otra => !estaMontada(otra));
}

/** Todo lo que hay que quitar antes, en orden. */
export function ordenDeDesarme(id) {
  const orden = [];
  const vistas = new Set();
  const vaMontada = estados[id].donde === 'montada';
  (function rec(actual) {
    for (const otra of piezaPorId[actual].quitarAntes) {
      if ((vaMontada ? vanJuntas(otra, id) : estaMontada(otra)) && !vistas.has(otra)) {
        vistas.add(otra);
        rec(otra);
        orden.push(otra);
      }
    }
  })(id);
  return orden;
}

/** Al meter un módulo, lo que carga también queda puesto. */
export function asentar(id) {
  if (estados[id].donde !== 'dentro') {
    return;
  }
  PIEZAS.forEach(pieza => {
    const estado = estados[pieza.id];
    if (estado.donde === 'montada' && estado.enModulo === id) {
      estado.donde = 'dentro';
      estado.enModulo = null;
      estado.tornillosFuera = 0;
      estado.posicion.set(0, 0, 0);
      estado.giro = [0, 0, 0];
      asentar(pieza.id);
    }
  });
}

/** Guarda cómo está todo, para el botón Anterior. */
export const tomarFoto = () => ({
  estados: PIEZAS.map(pieza => ({ ...estados[pieza.id], posicion: estados[pieza.id].posicion.clone() })),
  enHistorial: app.historial.length,
  enRegistro: app.registro.length
});

/** Regresa todo a como estaba en una foto. */
export function restaurarFoto(foto) {
  PIEZAS.forEach((pieza, i) =>
    Object.assign(estados[pieza.id], foto.estados[i], { posicion: foto.estados[i].posicion.clone() })
  );
  app.historial.length = foto.enHistorial;
  app.registro.length = foto.enRegistro;
}

/** Piezas que están fuera, de la última que salió a la primera. */
export function piezasFuera() {
  const vistas = new Set();
  const fuera = [];
  for (let i = app.historial.length - 1; i >= 0; i--) {
    const id = app.historial[i];
    if (!vistas.has(id)) {
      vistas.add(id);
      if (estados[id].donde === 'fuera') {
        fuera.push(id);
      }
    }
  }
  PIEZAS.forEach(pieza => {
    if (estados[pieza.id].donde === 'fuera' && !vistas.has(pieza.id)) {
      fuera.push(pieza.id);
    }
  });
  return fuera;
}
