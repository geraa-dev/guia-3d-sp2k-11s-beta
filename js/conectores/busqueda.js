/*
  Buscar conectores por número, cable o función, y los filtros de su pestaña.
*/

import { NOMBRE_CORTO } from '../datos/tarjetas/index.js';
import { normalizar } from '../utiles/textos.js';
import { TIPOS_CONECTOR } from '../modelo/tarjetas/tipos-conector.js';
import { conectores, tieneCable } from './indice.js';

/** Palabras extra para el buscador. */
const PALABRAS_GRUPO = {
  sen: 'sensor ntc',
  sw: 'interruptor switch seguridad',
  mot: 'motor',
  fan: 'ventilador fan',
  hose: 'manguera acople liquido tubo'
};

/** Conectores que tienen todas las palabras escritas. */
export function buscarConectores(loEscrito) {
  const palabras = normalizar(loEscrito).split(/\s+/).filter(Boolean);
  return palabras.length
    ? Object.values(conectores).filter(conector =>
        palabras.every(palabra =>
          palabra.length < 4 ? (' ' + conector.buscable).includes(' ' + palabra) : conector.buscable.includes(palabra)
        )
      )
    : [];
}

// Junta en un texto todo lo que se puede buscar de cada conector.
Object.values(conectores).forEach(
  conector =>
    (conector.buscable = normalizar(
      [
        conector.id,
        conector.id.replace(/\s/g, ''),
        NOMBRE_CORTO[conector.pieza],
        conector.funcion,
        conector.cable || '',
        conector.vaA || '',
        conector.letrero || '',
        TIPOS_CONECTOR[conector.tipo][3],
        conector.enPanel ? 'puerto panel' : 'conector',
        conector.cable ? 'cable' : '',
        conector.esRed ? 'ethernet red lan' : '',
        conector.esLuz ? 'led luces' : '',
        conector.grupo ? PALABRAS_GRUPO[conector.grupo] : '',
        conector.esSensor ? 'sensor' : '',
        conector.conexionInterna || '',
        conector.cableDeLaPieza || ''
      ].join(' ')
    ))
);

/** Ordena J2 antes que J10. */
export const ordenNatural = (uno, otro) => {
  const a = /^J(\d+)/.exec(uno.id);
  const b = /^J(\d+)/.exec(otro.id);
  return a && b ? a[1] - b[1] : a ? -1 : b ? 1 : 0;
};

/** Conectores que salen en la pestaña. */
export const listaConectores = Object.values(conectores).filter(
  conector => !conector.esLuz && !conector.esBoton && conector.tipo !== 'BTN' && conector.tipo !== 'RST'
);

/** Filtros de la pestaña Conectores. */
export const FILTROS_CONECTOR = {
  Todos: () => true,
  'Con cable': tieneCable,
  Sensores: conector => conector.grupo === 'sen' || conector.esSensor || /sensor|temperatura/i.test(conector.funcion),
  Ventiladores: conector => conector.grupo === 'fan' || /ventilador/i.test(conector.funcion),
  Motores: conector => conector.grupo === 'mot' || /motor|bomba/i.test(conector.funcion),
  Interruptores: conector => conector.grupo === 'sw' || /interruptor/i.test(conector.funcion),
  Mangueras: conector => conector.grupo === 'hose',
  Libres: conector =>
    !conector.cable && !conector.entraDirecto && !conector.conexionInterna && !conector.enPanel && !conector.grupo
};
