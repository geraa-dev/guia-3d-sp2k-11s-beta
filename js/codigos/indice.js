/*
  Prepara los códigos de error para buscarlos rápido y saber qué piezas tocan.
*/

import { CONECTORES_ABIERTOS } from '../datos/beta.js';
import { piezaPorId } from '../datos/piezas/index.js';
import { CAUSAS } from '../datos/codigos/causas.js';
import {
  CODIGOS,
  CONECTORES_POR_CAUSA,
  CONECTORES_POR_CODIGO,
  MODULO_POR_RANURA,
  MODULOS_LASER,
  PLACAS_AZULES,
  TARJETA_POR_SIGLA
} from '../datos/codigos/index.js';
import { normalizar } from '../utiles/textos.js';
import { buscarConector, conectores, tieneConectores } from '../conectores/indice.js';
import { app } from '../motor/estado.js';

/** Cada código por su número. */
export const codigoPorId = {};

/** Cualquier código escrito, también los que comparten solución: [código principal, número escrito]. */
export const codigoPorTexto = {};

/** Códigos que mencionan cada pieza: [lugar de la causa, código]. */
export const codigosPorPieza = {};

/** Todos los códigos en una sola lista. */
export const todosLosCodigos = [];

/** ¿Es un código del ICMP-X? */
export const esDelIcmpx = numero => /^CX/.test(numero);

/**
 * Tipo de un código. El último dígito de un EN es su nivel: si el escrito no es el de la tabla,
 * puede ser advertencia o error y eso lo dice la pantalla del proyector.
 */
export const tipoDeCodigo = (codigo, escrito) =>
  escrito &&
  escrito !== codigo.codigo &&
  /^EN(?!300[cd])/.test(escrito) &&
  escrito.slice(-1) !== codigo.codigo.slice(-1)
    ? 'aviso'
    : codigo.tipo;

// Une cada código con sus causas repetidas y lo guarda en los índices.
CODIGOS.forEach(grupo =>
  grupo.codigos.forEach(datos => {
    const codigo = {
      ...datos,
      grupo: grupo.grupo,
      todos: [datos.codigo, ...(datos.otrosCodigos || [])],
      causas: datos.causas.map(causa => {
        if (typeof causa === 'string') {
          return { ...CAUSAS[causa], clave: causa };
        }
        if (causa.clave) {
          return { ...CAUSAS[causa.clave], ...causa };
        }
        return causa;
      })
    };
    codigoPorId[codigo.codigo] = codigo;
    todosLosCodigos.push(codigo);
    codigo.todos.forEach(numero => (codigoPorTexto[numero.toLowerCase()] = [codigo, numero]));
  })
);

/** Lo que dice el propio número: ranura del LDM, placa láser o potencia. */
export function descifrarCodigo(numero) {
  let partes;

  if ((partes = /^EN([12d])([1-8])[0-9a-f]{5}$/.exec(numero))) {
    const ranura = +partes[2];
    if (partes[1] !== '1') {
      return { texto: 'Es de otro LDM. El SP2K-11S solo tiene uno, así que este código no debería salir en él.' };
    }
    return ranura > 2 && ranura < 6
      ? { ranura, texto: `Ranura ${ranura} del LDM. En el SP2K-11S esa ranura va vacía.` }
      : {
          ranura,
          texto: `Ranura ${ranura} del LDM: ${ranura === 6 ? 'módulo de +24 V' : ranura === 7 ? 'láser rojo' : 'láser azul'}`
        };
  }

  if ((partes = /^EN300(?:c0|d[b-f])([0-9a-f]{2})$/.exec(numero))) {
    const placa = parseInt(partes[1], 16);
    return piezaPorId['plate' + placa]
      ? { placa: 'plate' + placa, texto: `Placa láser ${placa}: ${placa === 7 ? 'roja' : 'azul'}` }
      : { texto: `Placa láser ${placa}. El SP2K-11S solo lleva la 1, 2, 5 y 7.` };
  }
  if ((partes = /^EN300da([0-9a-f]{2})$/.exec(numero))) {
    return { texto: `Potencia reducida al ${parseInt(partes[1], 16)} %` };
  }
  return {};
}

/** Piezas de una causa. Si el número dice la ranura o la placa, deja solo esas. */
export function piezasDeCausa(codigo, causa, escrito) {
  const detalle = escrito ? descifrarCodigo(escrito) : {};
  const mismaRanura =
    !escrito &&
    codigo.todos.length > 1 &&
    codigo.todos.every(numero => descifrarCodigo(numero).ranura === descifrarCodigo(codigo.codigo).ranura)
      ? descifrarCodigo(codigo.codigo).ranura
      : null;
  const ranura = detalle.ranura || mismaRanura;
  const esLaserRojo = /^EN600/.test(codigo.codigo);
  const placas = detalle.placa
    ? [detalle.placa]
    : esLaserRojo || ranura === 7
      ? ['plate7']
      : ranura
        ? PLACAS_AZULES
        : [...PLACAS_AZULES, 'plate7'];
  return [
    ...new Set(
      causa.piezas.flatMap(id =>
        id === '$drv'
          ? ranura
            ? MODULO_POR_RANURA[ranura]
              ? [MODULO_POR_RANURA[ranura]]
              : []
            : MODULOS_LASER
          : id === '$plt'
            ? placas
            : /^(cold|peltier)7$/.test(id) && !placas.includes('plate7')
              ? []
              : [id]
      )
    )
  ];
}

/** Causas que aplican a un código. */
export const causasDe = (codigo, escrito) =>
  codigo.causas.filter(causa => !(causa.clave === 'pelt' && escrito && (descifrarCodigo(escrito).ranura || 7) !== 7));

/** Códigos que mencionan cada conector. */
export const codigosPorConector = {};

/** Conectores que hay que revisar en una causa. */
export function conectoresDeCausa(causa, codigo) {
  if (!CONECTORES_ABIERTOS) {
    return [];
  }
  const encontrados = conectoresEnTexto(causa);
  const extra = [...(CONECTORES_POR_CAUSA[causa.clave] || [])];
  if (codigo) {
    CONECTORES_POR_CODIGO.forEach(([codigos, textoCausa, lista]) => {
      if (codigos.test(codigo.codigo) && textoCausa.test(causa.revisar)) {
        extra.push(...lista);
      }
    });
  }
  if (codigo && causa.clave === 'lpSens') {
    const color = /^EN4100([036])/.exec(codigo.codigo);
    if (color && /04$/.test(codigo.codigo)) {
      extra.splice(0, 3, 'lightProcessor:NTC ' + { 0: 'ROJO', 3: 'VERDE', 6: 'AZUL' }[color[1]]);
    }
  }
  extra.forEach(clave => {
    if (!encontrados.includes(clave) && conectores[clave]) {
      encontrados.push(clave);
    }
  });
  return encontrados;
}

/** Encuentra los conectores que el texto menciona ("J801 en el backplane"). */
function conectoresEnTexto(causa) {
  const texto = causa.revisar + '. ' + causa.como;
  const menciones = [...texto.matchAll(/\b(J\d{1,4})\b|\b(LCB|FMCB|miniLSB|backplane|SMPS|LDM)\b/g)];
  const encontrados = [];
  menciones.forEach((mencion, i) => {
    if (!mencion[1]) {
      return;
    }
    const despues = menciones.slice(i + 1).find(otra => otra[2]);
    const antes = menciones
      .slice(0, i)
      .reverse()
      .find(otra => otra[2]);
    const entre = despues ? texto.slice(mencion.index, despues.index) : '';

    // "J801 en el backplane" nombra su tarjeta justo después.
    const justoDespues =
      despues && !/\./.test(entre) && /^J\d+ (en|de|del) ?(el|la)?\s*$/.test(entre)
        ? TARJETA_POR_SIGLA[despues[2]]
        : null;
    if (justoDespues && !buscarConector(justoDespues, mencion[1])) {
      return;
    }
    const pieza =
      justoDespues ||
      [
        despues && !/\.\s/.test(entre) && TARJETA_POR_SIGLA[despues[2]],
        antes && TARJETA_POR_SIGLA[antes[2]],
        ...causa.piezas
      ].find(candidata => candidata && tieneConectores(candidata) && buscarConector(candidata, mencion[1]));
    if (pieza && !encontrados.includes(pieza + ':' + mencion[1])) {
      encontrados.push(pieza + ':' + mencion[1]);
    }
  });
  return encontrados;
}

// Anota qué piezas y qué conectores menciona cada código, y el texto para buscarlo.
todosLosCodigos.forEach(codigo => {
  codigo.causas.forEach(causa =>
    conectoresDeCausa(causa, codigo).forEach(clave => {
      const lista = (codigosPorConector[clave] = codigosPorConector[clave] || []);
      if (!lista.includes(codigo)) {
        lista.push(codigo);
      }
    })
  );
  const vistas = {};
  codigo.causas.forEach((causa, i) =>
    piezasDeCausa(codigo, causa).forEach(id => {
      if (!(id in vistas)) {
        vistas[id] = 1;
        (codigosPorPieza[id] = codigosPorPieza[id] || []).push([i, codigo]);
      }
    })
  );
  codigo.buscable = normalizar(
    [
      codigo.codigo,
      codigo.significado,
      codigo.mensaje,
      codigo.grupo,
      ...codigo.causas.flatMap(causa => [
        causa.revisar,
        causa.como,
        ...causa.piezas.map(id => (piezaPorId[id] ? piezaPorId[id].nombre : ''))
      ])
    ].join(' ')
  );
});

// Primero los códigos donde la pieza es la causa más probable.
Object.values(codigosPorPieza).forEach(lista => lista.sort((a, b) => a[0] - b[0]));

/** Piezas que se iluminan con el código abierto. */
export const piezasSenaladas = () =>
  app.codigo
    ? app.codigo.causa === null
      ? causasDe(app.codigo.codigo, app.codigo.escrito).flatMap(causa =>
          piezasDeCausa(app.codigo.codigo, causa, app.codigo.escrito)
        )
      : piezasDeCausa(
          app.codigo.codigo,
          causasDe(app.codigo.codigo, app.codigo.escrito)[app.codigo.causa],
          app.codigo.escrito
        )
    : [];
