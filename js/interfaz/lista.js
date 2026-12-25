/*
  El panel con las tres pestañas (Piezas, Conectores, Códigos), los filtros y los resultados.
*/

import { ABIERTAS, CONECTORES_ABIERTOS, estaAbierta, VERSION } from '../datos/beta.js';
import { CATEGORIAS } from '../datos/textos.js';
import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { TARJETAS } from '../datos/tarjetas/index.js';
import { CODIGOS, TIPOS_CODIGO } from '../datos/codigos/index.js';
import { escaparHtml, normalizar } from '../utiles/textos.js';
import { esCelular, porId } from '../utiles/pantalla.js';
import { seVenConectores } from '../conectores/indice.js';
import { mostrarConector } from '../conectores/resaltado.js';
import { buscarConectores, FILTROS_CONECTOR, listaConectores } from '../conectores/busqueda.js';
import { filaConector, htmlListaConectores } from '../conectores/fichas.js';
import { codigoPorId, codigoPorTexto, tipoDeCodigo, todosLosCodigos } from '../codigos/indice.js';
import { app, estados } from '../motor/estado.js';
import { estorban, ordenDeDesarme, sePuedeQuitar } from '../motor/reglas.js';
import { estaVolteado } from '../motor/movimientos.js';
import { hueco, ICONOS, resumenTornillos } from './iconos.js';
import { buscarCodigos, buscarPiezas } from './buscador.js';
import { abrirCodigo } from './ficha-codigo.js';
import { abrirPieza } from './ficha-pieza.js';
import { empezarDemostracion } from './demostracion.js';
import { verQueSigue } from './herramientas.js';
import { ajustarPanel } from './panel-celular.js';

/** La caja del buscador. */
export const buscador = porId('q');

/** Donde se pintan los resultados. */
const resultados = porId('res');

/** Los filtros de arriba de la lista. */
const filtros = porId('chips');

/** Estado de una pieza en palabras. */
export function textoEstado(id) {
  if (!estaAbierta(id)) {
    return 'Próximamente';
  }
  const estado = estados[id];
  const cuantas = total => (total > 1 ? `salen ${total} piezas` : 'sale 1 pieza');

  if (estado.donde === 'fuera') {
    const llevaPiezasAbajo = PIEZAS.some(pieza => pieza.porAbajo && moduloDe[pieza.id] === id);
    const volteado = estaVolteado(estado.giro) && llevaPiezasAbajo;
    return 'Fuera del proyector' + (volteado ? ', volteado para trabajar por abajo' : '');
  }
  if (estado.donde === 'montada') {
    const estorbos = estorban(id).length;
    const modulo = piezaPorId[estado.enModulo].nombre;
    return `Afuera, montada en: ${modulo}` + (estorbos ? ` (antes ${cuantas(estorbos)})` : '');
  }
  const antes = ordenDeDesarme(id).length;
  return antes ? `Antes ${cuantas(antes)}` : 'Se puede quitar ya';
}

/** Las tres pestañas. */
const pestanas = porId('tabs');

// Texto de las pestañas, con su total. data-tab es lo que se guarda en app.pestana.
pestanas.innerHTML = [
  ['piezas', 'Piezas', ABIERTAS.length],
  ['cn', 'Conectores', CONECTORES_ABIERTOS ? listaConectores.length : 'pronto'],
  ['err', 'Códigos', todosLosCodigos.length]
]
  .map(([clave, nombre, total]) => `<button type="button" data-tab="${clave}">${nombre} <span>${total}</span></button>`)
  .join('');

// Cambiar de pestaña.
pestanas.onclick = evento => {
  const boton = evento.target.closest('button');
  if (boton) {
    app.pestana = boton.dataset.tab;
    resultados.scrollTop = 0;
    mostrarLista();
  }
};

// Elegir un filtro.
filtros.onclick = evento => {
  const boton = evento.target.closest('button');
  if (boton) {
    if (app.pestana === 'err') {
      app.grupoCodigos = boton.dataset.c;
    } else if (app.pestana === 'cn') {
      app.filtroConector = boton.dataset.c;
    } else {
      app.categoria = boton.dataset.c;
    }
    resultados.scrollTop = 0;
    mostrarLista();
  }
};

/** Renglón de una pieza en la lista: nombre, tornillos y si ya se puede quitar. */
function filaPieza(pieza) {
  if (!estaAbierta(pieza.id)) {
    return `
      <button type="button" class="cerrada" data-id="${pieza.id}">
        <b>${escaparHtml(pieza.nombre)}</b>
        <small>${escaparHtml(pieza.nombreIngles)}</small>
        <em>Pronto</em>
      </button>`;
  }
  const { donde } = estados[pieza.id];
  const antes = ordenDeDesarme(pieza.id).length;

  // Debajo del nombre: "LED control board · 14 conectores · 4 × T20"
  const datos = [escaparHtml(pieza.nombreIngles)];
  if (seVenConectores(pieza.id)) {
    const total = TARJETAS[pieza.id].conectores.filter(conector => !conector.esLuz).length;
    datos.push(`${total} conector${total > 1 ? 'es' : ''}`);
  }
  const tornillos = resumenTornillos(pieza);
  if (tornillos.cantidad) {
    const medida = tornillos.medidas.length === 1 ? '× ' + tornillos.medidas[0] : 'tornillos';
    datos.push(`${tornillos.cantidad} ${medida}`);
  }

  // A la derecha: su estado, con su color (.ok y .out, en css/panel.css)
  let estado = 'Libre';
  let clase = 'ok';
  if (donde === 'fuera') {
    estado = 'Fuera';
    clase = 'out';
  } else if (antes) {
    estado = `${ICONOS.lock}${antes} antes`;
    clase = '';
  } else if (donde === 'montada') {
    estado = 'Afuera';
  }

  return `
    <button type="button" data-id="${pieza.id}">
      <b>${escaparHtml(pieza.nombre)}</b>
      <small>${datos.join(' · ')}</small>
      <em class="${clase}">${estado}</em>
    </button>`;
}

/** Renglón de un código en la lista. "escrito" es el número que se tecleó, si es otro de la misma tabla. */
export const filaCodigo = (codigo, escrito) => {
  const tipo = TIPOS_CODIGO[tipoDeCodigo(codigo, escrito)];
  return `
    <button type="button" class="er" data-e="${codigo.codigo}"${escrito ? ` data-x="${escrito}"` : ''}>
      <b><i class="t ${tipo.clase}">${tipo.nombre}</i>${escaparHtml(escrito || codigo.codigo)}</b>
      <small>${escaparHtml(codigo.significado)}</small>
    </button>`;
};

/** Lo que cambia de una pestaña a otra: el texto del buscador, los filtros y cuál está puesto. */
function datosDePestana() {
  if (app.pestana === 'err') {
    return {
      ayuda: 'Código o falla, ej. EN4102704',
      opciones: ['Todos', ...CODIGOS.map(({ grupo }) => grupo)],
      elegida: app.grupoCodigos
    };
  }
  if (app.pestana === 'cn') {
    return {
      ayuda: 'Conector, cable o sensor, ej. J108',
      opciones: CONECTORES_ABIERTOS ? Object.keys(FILTROS_CONECTOR) : [],
      elegida: app.filtroConector
    };
  }
  return {
    ayuda: 'Pieza, tornillo o código',
    opciones: ['Todas', 'Libres ahora', ...CATEGORIAS],
    elegida: app.categoria
  };
}

/** Título con el total y sus renglones. Si no hay renglones, no pone nada. */
const seccion = (titulo, total, renglones) =>
  total ? `<h3>${titulo}<span>${total}</span></h3>${renglones.join('')}` : '';

/** Sección con los primeros 4 y un botón "Ver los demás", que cambia a su pestaña. */
const seccionCorta = (titulo, renglones, pestana) => {
  const cuantos = renglones.length > 99 ? 'todos' : 'los ' + renglones.length;
  const verMas = `<button type="button" class="more" data-to="${pestana}">Ver ${cuantos}</button>`;
  return seccion(titulo, renglones.length, renglones.length > 4 ? [...renglones.slice(0, 4), verMas] : renglones);
};

/** Qué tanto se parece un conector a lo escrito: 3 es igual, 0 solo lo menciona. */
function parecido(conector, buscado) {
  const id = normalizar(conector.id);
  if (id === buscado) {
    return 3;
  }
  if (id.startsWith(buscado)) {
    return 2;
  }
  return (' ' + conector.buscable).includes(' ' + buscado) ? 1 : 0;
}

/** Texto para cuando no se encontró nada. */
function sinResultados(texto) {
  if (/^\s*(en|cx|cd)?\d/i.test(texto)) {
    return `«${escaparHtml(texto)}» no está en la muestra de códigos de esta beta. Prueba con EN4102704.`;
  }
  return `No hay nada con «${escaparHtml(texto)}» en esta beta. Prueba con «filtro», «T20» o «lente».`;
}

/** Busca en las tres pestañas a la vez y pone primero lo más probable. */
function htmlBusqueda(texto) {
  const enCodigos = app.pestana === 'err';
  const buscado = normalizar(texto).trim();

  const piezas = buscarPiezas(texto).map(filaPieza);
  const codigos = buscarCodigos(texto).map(([codigo, escrito]) => filaCodigo(codigo, escrito));
  const conectores = (CONECTORES_ABIERTOS ? buscarConectores(texto) : []).sort(
    (a, b) => parecido(b, buscado) - parecido(a, buscado)
  );

  // ¿Escribió un código completo? ¿O el número de un conector o de un cable?
  const esCodigo =
    codigoPorTexto[
      normalizar(texto)
        .replace(/^doc-?/, '')
        .replace(/\s+/g, '')
    ];
  const esConector = app.pestana === 'cn' || /^\s*(j\d|z34|xad|xa-)/i.test(texto);

  const htmlPiezas = enCodigos ? seccionCorta('Piezas', piezas, 'piezas') : seccion('Piezas', piezas.length, piezas);
  const htmlCodigos =
    enCodigos || esCodigo
      ? seccion('Códigos de error', codigos.length, codigos)
      : seccionCorta('Códigos de error', codigos, 'err');
  const htmlConectores =
    esConector || !esCodigo
      ? seccion('Conectores', conectores.length, conectores.slice(0, esConector ? 60 : 5).map(filaConector))
      : '';

  let orden = [htmlPiezas, htmlConectores, htmlCodigos];
  if (esConector) {
    orden = [htmlConectores, htmlPiezas, htmlCodigos];
  } else if (enCodigos || esCodigo) {
    orden = [htmlCodigos, htmlPiezas, htmlConectores];
  }
  return orden.join('') || `<p class="none">${sinResultados(texto)}</p>`;
}

/** La pestaña Códigos sin búsqueda: todos los grupos, o solo el elegido. */
const htmlCodigosPorGrupo = () =>
  CODIGOS.filter(({ grupo }) => app.grupoCodigos === 'Todos' || app.grupoCodigos === grupo)
    .map(({ grupo, codigos }) =>
      seccion(
        grupo,
        codigos.length,
        codigos.map(({ codigo }) => filaCodigo(codigoPorId[codigo]))
      )
    )
    .join('');

/** Tarjeta de bienvenida de la beta, arriba de la lista. */
const htmlBienvenida = () => `
  <div class="hola">
    <p><b>Beta ${VERSION}</b> Ya puedes desarmar ${ABIERTAS.length} piezas. Las del contorno naranja llegan después.</p>
    <button type="button" class="key pri" data-hola="demo">${ICONOS.play}Ver demostración</button>
    <button type="button" class="key" data-hola="sigue">Qué sigue</button>
  </div>`;

/** Sistemas que están desplegados en "Próximamente", para que no se cierren al regresar a la lista. */
const desplegados = new Set();

/** Las piezas que vienen después, plegadas por sistema. */
function htmlProximamente() {
  const cerradas = PIEZAS.filter(({ id }) => !estaAbierta(id));
  if (!cerradas.length) {
    return '';
  }
  const grupos = CATEGORIAS.map(categoria => {
    const suyas = cerradas.filter(pieza => pieza.categoria === categoria);
    return suyas.length
      ? `<details class="prox" data-g="${categoria}"${desplegados.has(categoria) ? ' open' : ''}>
          <summary>${categoria}<span>${suyas.length} piezas</span></summary>
          ${suyas.map(filaPieza).join('')}
        </details>`
      : '';
  });
  return `<h3>Próximamente<span>${cerradas.length}</span></h3>${grupos.join('')}`;
}

/** Lo que sale en la pestaña Conectores mientras no esté abierta. */
const htmlConectoresPronto = () => `
  <div class="pronto">
    <i>Próximamente</i>
    <h3>Conectores y cables</h3>
    <p>Vas a poder tocar un conector en el modelo y ver a dónde va su cable, cuántos pines tiene y en qué página del manual viene.</p>
  </div>
  ${hueco(62, 40)}${hueco(48, 70)}${hueco(74, 36)}`;

/** La pestaña Piezas sin búsqueda, agrupada por sistema. */
function htmlPiezasPorCategoria() {
  const pasaElFiltro = pieza =>
    app.categoria === 'Todas' ||
    app.categoria === pieza.categoria ||
    (app.categoria === 'Libres ahora' && sePuedeQuitar(pieza.id));
  const visibles = PIEZAS.filter(pasaElFiltro);

  // En "Todas" van primero las abiertas y al final, plegadas, las que vienen.
  const verTodas = app.categoria === 'Todas';
  const html = CATEGORIAS.map(categoria => {
    const suyas = visibles
      .filter(pieza => pieza.categoria === categoria && (!verTodas || estaAbierta(pieza.id)))
      .sort((a, b) => estaAbierta(b.id) - estaAbierta(a.id));
    return seccion(categoria, suyas.length, suyas.map(filaPieza));
  }).join('');
  if (verTodas) {
    return htmlBienvenida() + html + htmlProximamente();
  }
  return html || '<p class="none">No queda ninguna pieza libre: todo está fuera.</p>';
}

/** Pinta la lista según la pestaña, el filtro y lo que se escribió. */
export function mostrarLista() {
  if (porId('vList').hidden) {
    return;
  }
  const { ayuda, opciones, elegida } = datosDePestana();
  const texto = buscador.value.trim();

  pestanas.querySelectorAll('button').forEach(boton => {
    boton.setAttribute('aria-pressed', boton.dataset.tab === app.pestana);
  });
  buscador.placeholder = ayuda;

  // Los filtros se esconden al buscar y solo se vuelven a crear al cambiar de pestaña.
  filtros.hidden = !!texto || !opciones.length;
  if (filtros.dataset.k !== app.pestana) {
    filtros.dataset.k = app.pestana;
    filtros.innerHTML = opciones.map(opcion => `<button type="button" data-c="${opcion}">${opcion}</button>`).join('');
  }
  filtros.querySelectorAll('button').forEach(boton => boton.classList.toggle('on', boton.dataset.c === elegida));

  if (texto) {
    resultados.innerHTML = htmlBusqueda(texto);
  } else if (app.pestana === 'cn') {
    resultados.innerHTML = CONECTORES_ABIERTOS ? htmlListaConectores(app.filtroConector) : htmlConectoresPronto();
  } else if (app.pestana === 'err') {
    resultados.innerHTML =
      htmlCodigosPorGrupo() +
      `<p class="none">Son ${todosLosCodigos.length} códigos de muestra. El catálogo completo llega después.</p>`;
  } else {
    resultados.innerHTML = htmlPiezasPorCategoria();
  }
}

// Escribir en el buscador. Enter abre el primer resultado.
buscador.oninput = () => {
  resultados.scrollTop = 0;
  mostrarLista();
};
buscador.onkeydown = evento => {
  if (evento.key === 'Enter') {
    const primero = resultados.querySelector('button[data-id], button[data-e]');
    if (primero) {
      buscador.blur();
      primero.click();
    }
    evento.stopPropagation();
  }
};
buscador.onfocus = () => {
  if (esCelular()) {
    ajustarPanel(2);
  }
};

// Recuerda qué sistemas están desplegados. "toggle" no sube por la página, por eso el true.
resultados.addEventListener(
  'toggle',
  ({ target }) => {
    if (target.open) {
      desplegados.add(target.dataset.g);
    } else {
      desplegados.delete(target.dataset.g);
    }
  },
  true
);

// Tocar un resultado.
resultados.onclick = evento => {
  const boton = evento.target.closest('button');
  if (!boton) {
    return;
  }
  if (boton.dataset.hola) {
    if (boton.dataset.hola === 'demo') {
      empezarDemostracion();
    } else {
      verQueSigue();
    }
    return;
  }
  if (boton.dataset.cn) {
    app.volverA = null;
    mostrarConector(...boton.dataset.cn.split(':'));
    return;
  }
  if (boton.dataset.to) {
    app.pestana = boton.dataset.to;
    resultados.scrollTop = 0;
    mostrarLista();
  } else if (boton.dataset.e) {
    abrirCodigo(boton.dataset.e, boton.dataset.x || null);
  } else {
    app.volverA = null;
    abrirPieza(boton.dataset.id);
  }
};
