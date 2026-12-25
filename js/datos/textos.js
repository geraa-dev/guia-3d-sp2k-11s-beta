/*
  Frases y listas cortas que se repiten en las fichas de las piezas.
*/

/** Paso que se muestra antes de empezar cualquier desarme. */
export const PASO_PREVIO =
  'Apagar el proyector y desconectar la alimentación en las terminales de red y en la entrada de UPS.';

/**
 * Crea un renglón de tornillería. Ejemplo: herraje(4, 'Tornillo', 'Torx T10', 'Quitar')
 * @param {number|string} cantidad
 * @param {string} tipo  Tornillo, Conector, Clip, Tuerca...
 * @param {string} detalle  medida o dónde está
 * @param {string} accion  Quitar, Aflojar, Desconectar...
 */
export const herraje = (cantidad, tipo, detalle, accion) => ({ cantidad, tipo, detalle, accion });

/** Sistemas del proyector, en el orden en que salen en la lista. */
export const CATEGORIAS = ['Cubiertas', 'Filtros', 'Óptica', 'Láser', 'Electrónica', 'Enfriamiento', 'Energía'];

/** Texto para las piezas cuyo número de parte no viene en el manual. */
export const SIN_NUMERO = '— (lista en barco.com)';

/** Cuidados que se repiten en los filtros. */
export const CUIDADO_FILTRO =
  'Revisar el lado de entrada de aire: si tiene grasa, lavar y secar; si solo tiene polvo, aspirar (págs. 329–330).';

/** Aviso para los filtros metálicos que se lavan. */
export const FILTRO_MOJADO =
  'Nunca instalar un filtro mojado. El secado puede tardar 24 h o más: conviene tener un juego de repuesto.';
