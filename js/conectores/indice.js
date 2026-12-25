/*
  Lista de todos los conectores y las preguntas que se les pueden hacer:
  ¿tiene cable?, ¿a dónde va?, ¿cómo se llama la otra punta?
*/

import { CONECTORES_ABIERTOS } from '../datos/beta.js';
import { NOMBRE_CORTO, TARJETAS } from '../datos/tarjetas/index.js';

/** Todos los conectores por su clave, que es "tarjeta:conector". Ejemplo: conectores['lcb:J108'] */
export const conectores = {};

// Pone a cada conector su clave y lo guarda en el índice.
Object.values(TARJETAS).forEach(tarjeta =>
  tarjeta.conectores.forEach(conector => {
    conector.clave = conector.pieza + ':' + conector.id;
    conectores[conector.clave] = conector;
  })
);

/** ¿Esta pieza tiene conectores? */
export const tieneConectores = id => id in TARJETAS;

/** ¿Se pueden ver sus conectores? En la beta todavía no. */
export const seVenConectores = id => CONECTORES_ABIERTOS && tieneConectores(id);

/** Busca un conector por tarjeta y número. */
export const buscarConector = (pieza, id) => conectores[pieza + ':' + id];

/** ¿Lleva cable? */
export const tieneCable = conector => !!conector.cable;

/** Piezas a las que llega su cable, sin repetir. */
export const destinosDe = conector =>
  [
    conector.destino,
    ...(conector.otrosDestinos || []),
    ...(conector.tambienVaA || []).map(a => a.split(':')[0])
  ].filter((d, i, a) => d && a.indexOf(d) === i);

/** Nombre de un extremo del cable, para el letrero. */
export const nombreExtremo = conector =>
  /^(SALIDA|LUCES) \d$/.test(conector.id) || (conector.pieza === 'ldm' && conector.id === 'AC')
    ? NOMBRE_CORTO[conector.pieza] + (conector.id === 'AC' ? ', AC' : '')
    : /^(VENT|NTC|BOMBA) ?/.test(conector.id)
      ? conector.id
      : NOMBRE_CORTO[conector.pieza] + ' ' + conector.id;

/** Qué sensor, motor o ventilador corresponde a cada conector, en los dos sentidos. */
export const relacionados = {};

Object.values(conectores).forEach(conector =>
  (conector.relacionados || []).forEach(otro => {
    (relacionados[otro] = relacionados[otro] || []).push(conector.clave);
    (relacionados[conector.clave] = relacionados[conector.clave] || []).push(otro);
  })
);
for (const clave in relacionados) {
  relacionados[clave] = [...new Set(relacionados[clave])];
}
