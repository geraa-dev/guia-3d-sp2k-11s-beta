/*
  Encontrar piezas y códigos con lo que se escribe en el buscador.
*/

import { estaAbierta } from '../datos/beta.js';
import { PIEZAS } from '../datos/piezas/index.js';
import { normalizar } from '../utiles/textos.js';
import { codigoPorTexto, todosLosCodigos } from '../codigos/indice.js';

// Junta en un texto todo lo que se puede buscar de cada pieza. Las que vienen después, solo por nombre.
PIEZAS.forEach(
  pieza =>
    (pieza.buscable = normalizar(
      [
        pieza.nombre,
        pieza.nombreIngles,
        pieza.numeroParte,
        pieza.enManual,
        pieza.categoria,
        ...(estaAbierta(pieza.id)
          ? [
              'pag ' + pieza.pagina,
              ...pieza.tornilleria.map(herraje => herraje.tipo + ' ' + herraje.detalle),
              ...pieza.pasos,
              ...pieza.herramientas,
              pieza.nota || ''
            ]
          : [])
      ].join(' ')
    ))
);

/** Códigos que coinciden con lo escrito, completo o en parte, con o sin DOC- y EN. */
export function buscarCodigos(loEscrito) {
  const texto = normalizar(loEscrito)
    .trim()
    .replace(/^doc-?\s*/, '');
  const junto = texto.replace(/\s+/g, '');
  if (!texto) {
    return todosLosCodigos.map(codigo => [codigo, null]);
  }
  const exactos = ['', 'en', 'cx'].map(prefijo => codigoPorTexto[prefijo + junto]).filter(Boolean);
  if (exactos.length) {
    return exactos;
  }

  // Parece un número de código a medias: 1700, en17, cx105...
  if (/^[a-z]{0,3}[0-9][0-9a-f]{1,8}$/.test(junto)) {
    const encontrados = [];
    todosLosCodigos.forEach(codigo => {
      const numero = codigo.todos.find(uno => {
        const completo = uno.toLowerCase();
        const empiezaIgual = ['', 'en', 'cx'].some(prefijo => completo.startsWith(prefijo + junto));
        return empiezaIgual || (junto.length > 3 && completo.includes(junto));
      });
      if (numero) {
        encontrados.push([codigo, numero === codigo.codigo ? null : numero]);
      }
    });
    if (encontrados.length) {
      return encontrados;
    }
  }

  // Si no, se busca por palabras en el significado y las soluciones.
  const palabras = texto.split(/\s+/);
  return todosLosCodigos
    .filter(codigo => palabras.every(palabra => codigo.buscable.includes(palabra)))
    .map(codigo => [codigo, null]);
}

/** Piezas que tienen todas las palabras escritas. */
export function buscarPiezas(loEscrito) {
  const palabras = normalizar(loEscrito).split(/\s+/).filter(Boolean);
  const encontradas = PIEZAS.filter(pieza => palabras.every(palabra => pieza.buscable.includes(palabra)));
  if (palabras.length) {
    // Primero las que ya se pueden desarmar; luego, las que tienen la palabra en el nombre.
    encontradas.sort(
      (a, b) =>
        estaAbierta(b.id) - estaAbierta(a.id) ||
        normalizar(b.nombre + b.nombreIngles).includes(palabras[0]) -
          normalizar(a.nombre + a.nombreIngles).includes(palabras[0])
    );
  }
  return encontradas;
}
