/*
  La ficha de una pieza: conectores, tornillos, pasos, códigos y datos.
*/

import { estaAbierta } from '../datos/beta.js';
import { PASO_PREVIO } from '../datos/textos.js';
import { moduloDe, piezaPorId, piezasQueLibera } from '../datos/piezas/index.js';
import { MODULO_POR_RANURA, PLACAS_AZULES } from '../datos/codigos/index.js';
import { escaparHtml } from '../utiles/textos.js';
import { esCelular, porId } from '../utiles/pantalla.js';
import { seVenConectores, tieneConectores } from '../conectores/indice.js';
import { enfocarConector, marcarConector, mostrarConector, soltarConector } from '../conectores/resaltado.js';
import { bloqueConectores } from '../conectores/fichas.js';
import { codigosPorPieza, descifrarCodigo } from '../codigos/indice.js';
import { app, estados, vista } from '../motor/estado.js';
import { estaMontada, ordenDeDesarme, piezasFuera, sePuedeMontar } from '../motor/reglas.js';
import { estaVolteado } from '../motor/movimientos.js';
import { aplicarAspecto, marcarPieza } from '../motor/aspecto.js';
import { dibujoHerraje, hueco, ICONOS } from './iconos.js';
import { enfocarPieza } from './camara.js';
import { filaCodigo, mostrarLista, textoEstado } from './lista.js';
import { abrirCodigo } from './ficha-codigo.js';
import { empezarGuia, irAPaso, pasoActual } from './guia.js';
import { actualizarHerramientas, verQueSigue } from './herramientas.js';
import { ajustarPanel } from './panel-celular.js';

/** Donde se pinta la ficha de la pieza. */
export const ficha = porId('det');

/** Los botones de abajo de la ficha. */
const acciones = porId('acts');

/** Botón que abre otra pieza. Si todavía no está abierta en la beta, lo dice. */
export const botonPieza = id =>
  estaAbierta(id)
    ? `<button type="button" data-go="${id}">${escaparHtml(piezaPorId[id].nombre)}</button>`
    : `<button type="button" class="cerrada" data-go="${id}">${escaparHtml(piezaPorId[id].nombre)}<i>pronto</i></button>`;

/** Recuadro de advertencia. */
export const avisoHtml = texto => `<div class="warn">${ICONOS.warn}<p>${escaparHtml(texto)}</p></div>`;

/** Si uno de los números que comparten solución señala justo esta pieza, ese número. */
const varianteDelCodigo = (codigo, id) =>
  codigo.todos.find(numero => {
    const detalle = descifrarCodigo(numero);
    return (
      detalle.placa === id ||
      MODULO_POR_RANURA[detalle.ranura] === id ||
      (detalle.ranura === 7 && /7$/.test(id) && /^(plate|cold|peltier)/.test(id)) ||
      ([1, 2, 8].includes(detalle.ranura) && PLACAS_AZULES.includes(id))
    );
  }) || null;

/** Sección "Códigos de error de esta pieza": los primeros 5 y los demás en una lista plegable. */
function htmlCodigosDePieza(id) {
  const lista = codigosPorPieza[id];
  if (!lista) {
    return '';
  }
  const renglones = lista.map(([, codigo]) => filaCodigo(codigo, varianteDelCodigo(codigo, id)));
  const primeros = renglones.slice(0, 5).join('');
  const demas = renglones.slice(5).join('');
  return `
    <h3>Códigos de error de esta pieza</h3>
    <div class="codes">
      ${primeros}
      ${demas ? `<details><summary>Ver los ${renglones.length}</summary>${demas}</details>` : ''}
    </div>`;
}

/** Pasos de una pieza. Si su módulo ya está volteado, el primero cambia. */
export function pasosDe(pieza) {
  const modulo = pieza.porAbajo && moduloDe[pieza.id];
  if (!modulo || !pieza.pasoYaVolteado) {
    return pieza.pasos;
  }
  const yaVolteado = estados[modulo].donde === 'fuera' && estaVolteado(estados[modulo].giro);
  const seEstaVolteando = app.movimiento && app.movimiento.pieza === pieza.id && app.movimiento.voltea;
  return yaVolteado && !seEstaVolteando ? [pieza.pasoYaVolteado, ...pieza.pasos.slice(1)] : pieza.pasos;
}

/** ¿Hay algo en movimiento? Mientras tanto no se puede pedir otra cosa. */
const estaOcupado = () => !!(app.guia || app.movimiento || app.cola.length);

/** Sección "Desarme total" (solo el ICMP-X la tiene). */
function htmlDesarmeTotal(pieza) {
  const desarme = pieza.desarmeTotal;
  if (!desarme) {
    return '';
  }
  const desarmado = desarme.piezas.every(id => estados[id].donde === 'fuera');
  const bloqueado = estaOcupado() || (desarmado && estaMontada(pieza.id));
  const texto = desarmado ? desarme.botonArmar : desarme.botonDesarmar;
  return `
    <h3>${escaparHtml(desarme.titulo)}</h3>
    <ol class="steps">${enLista(desarme.pasos)}</ol>
    <button type="button" class="key all" data-tot="${desarmado ? 'in' : 'rm'}"${bloqueado ? ' disabled' : ''}>${escaparHtml(texto)}</button>
    <p class="fine">${escaparHtml(desarme.aviso)}</p>
    <div class="go">${desarme.otrasPiezas.map(botonPieza).join('')}</div>`;
}

/** Renglones <li> con una lista de textos. */
const enLista = textos => textos.map(texto => `<li>${escaparHtml(texto)}</li>`).join('');

/** Sección con título. Si no hay contenido, no pone nada. */
const seccion = (titulo, contenido) => (contenido ? `<h3>${titulo}</h3>${contenido}` : '');

/** Sección "Qué soltar": un renglón por cada tipo de tornillo, conector o clip. */
function htmlTornilleria(pieza) {
  const renglones = pieza.tornilleria.map(
    herraje => `
      <li>
        ${dibujoHerraje(herraje, pieza)}
        <div>
          <b>${escaparHtml(herraje.cantidad)} × ${escaparHtml(herraje.tipo)}</b>
          <p>${escaparHtml(herraje.accion)}. ${escaparHtml(herraje.detalle)}</p>
        </div>
      </li>`
  );
  return seccion('Qué soltar', renglones.length && `<ul class="hw">${renglones.join('')}</ul>`);
}

/** Sección "Orden de desarme": lo que hay que quitar antes y, al final, esta pieza. */
function htmlOrden(pieza, antes) {
  const renglones = antes.map(id => `<li>${botonPieza(id)}</li>`).join('');
  const orden = `<ol class="way">${renglones}<li><strong>${escaparHtml(pieza.nombre)}</strong></li></ol>`;
  return seccion('Orden de desarme', antes.length && orden);
}

/** Sección "Pasos". El paso 0 es cortar la corriente. data-i sirve para iluminar el paso que se ve. */
function htmlPasos(pieza) {
  const previo = pieza.pasoPrevio === false ? '' : `<li class="p0">${escaparHtml(PASO_PREVIO)}</li>`;
  const pasos = pasosDe(pieza).map((texto, i) => `<li data-i="${i}">${escaparHtml(texto)}</li>`);
  return seccion('Pasos', `<ol class="steps">${previo}${pasos.join('')}</ol>`);
}

/** Sección "Ten en cuenta": la nota y lo que sale montado en ella. */
function htmlNotas(pieza) {
  const notas = pieza.nota ? [pieza.nota] : [];
  if (pieza.lleva.length) {
    notas.push(`Sale con lo que lleva montado: ${pieza.lleva.map(id => piezaPorId[id].nombre).join(', ')}.`);
  }
  return seccion('Ten en cuenta', notas.length && `<ul class="txt">${enLista(notas)}</ul>`);
}

/** Sección "Datos": número de parte, sistema y número en los dibujos del manual. */
function htmlDatos(pieza) {
  const datos = [
    ['No. de parte', pieza.numeroParte],
    ['Sistema', pieza.categoria]
  ];
  if (pieza.enManual !== '—') {
    datos.push(['En el manual', pieza.enManual]);
  }
  const renglones = datos.map(([nombre, valor]) => `<dt>${nombre}</dt><dd>${escaparHtml(valor)}</dd>`);
  return seccion('Datos', `<dl class="data">${renglones.join('')}</dl>`);
}

/** Ficha de una pieza que todavía no está abierta en la beta. */
const htmlPiezaCerrada = pieza => `
  <h2>${escaparHtml(pieza.nombre)}</h2>
  <p class="en">${escaparHtml(pieza.nombreIngles)}</p>
  <div class="pronto">
    <i>Próximamente</i>
    <p>Su desarme guiado todavía no está en esta beta.</p>
  </div>
  ${seccion('Lo que necesitas', hueco(38))}
  ${seccion('Qué soltar', hueco(64, 46))}
  ${seccion('Pasos', hueco(92, 78, 86, 54))}
  ${seccion('Datos', `<dl class="data"><dt>Sistema</dt><dd>${escaparHtml(pieza.categoria)}</dd></dl>`)}`;

/** Pinta la ficha completa de la pieza elegida. */
export function mostrarFichaPieza() {
  if (!app.pieza) {
    return;
  }
  const pieza = piezaPorId[app.pieza];
  if (!estaAbierta(pieza.id)) {
    porId('backT').textContent = app.volverA ? 'Volver al código' : 'Todas las piezas';
    ficha.innerHTML = htmlPiezaCerrada(pieza);
    mostrarBotones();
    return;
  }
  const estaFuera = estados[pieza.id].donde === 'fuera';
  const antes = estaFuera ? [] : ordenDeDesarme(pieza.id);
  const libera = piezasQueLibera(pieza.id);

  // Color del estado: .out fuera, .lock le estorba algo
  let clase = '';
  if (estaFuera) {
    clase = 'out';
  } else if (antes.length) {
    clase = 'lock';
  }

  porId('backT').textContent = app.volverA
    ? 'Volver a ' + (app.volverA.escrito || app.volverA.codigo.codigo)
    : 'Todas las piezas';

  ficha.innerHTML = `
    <h2>${escaparHtml(pieza.nombre)}</h2>
    <p class="en">${escaparHtml(pieza.nombreIngles)} · manual ${pieza.esDelIcmpx ? 'del ICMP-X, ' : ''}pág. ${escaparHtml(pieza.pagina)}</p>
    <p class="st ${clase}">${escaparHtml(textoEstado(pieza.id))}</p>
    ${seVenConectores(pieza.id) ? bloqueConectores(pieza.id) : ''}
    ${pieza.advertencias.map(avisoHtml).join('')}
    ${seccion('Lo que necesitas', `<ul class="kit">${enLista(pieza.herramientas)}</ul>`)}
    ${htmlTornilleria(pieza)}
    ${htmlOrden(pieza, antes)}
    ${htmlPasos(pieza)}
    ${htmlDesarmeTotal(pieza)}
    ${htmlCodigosDePieza(pieza.id)}
    ${tieneConectores(pieza.id) && !seVenConectores(pieza.id) ? seccion('Conectores y cables: próximamente', hueco(58, 72)) : ''}
    ${seccion('Al volver a montar', pieza.alMontar.length && `<ul class="txt">${enLista(pieza.alMontar)}</ul>`)}
    ${htmlNotas(pieza)}
    ${seccion('Al quitarla llegas a', libera.length && `<div class="go">${libera.map(botonPieza).join('')}</div>`)}
    ${htmlDatos(pieza)}`;

  marcarPaso();
  mostrarBotones();
}

/** Pinta los botones de quitar o volver a montar. */
export function mostrarBotones() {
  if (!app.pieza) {
    return;
  }
  acciones.hidden = !!app.guia;
  const ocupado = estaOcupado();

  if (!estaAbierta(app.pieza)) {
    acciones.innerHTML = '<button type="button" class="key" data-a="next">Qué sigue</button>';
    return;
  }

  if (estados[app.pieza].donde !== 'fuera') {
    const apagado = ocupado ? 'disabled' : '';
    acciones.innerHTML = `
      <button type="button" class="key pri" data-a="step" ${apagado}>Quitar paso a paso</button>
      <button type="button" class="key" data-a="play" ${apagado}>${ICONOS.play}Ver seguido</button>`;
    return;
  }

  const sePuede = sePuedeMontar(app.pieza);
  const estorban = piezaPorId[app.pieza].quitarAntes.filter(estaMontada);
  const nombres = estorban.map(id => escaparHtml(piezaPorId[id].nombre)).join(', ');
  acciones.innerHTML = `
    <button type="button" class="key pri" data-a="in" ${sePuede && !ocupado ? '' : 'disabled'}>Volver a montar</button>
    <button type="button" class="key" data-a="see">Verla</button>
    ${!sePuede && nombres ? `<p>Para montarla hay que quitar otra vez: ${nombres}.</p>` : ''}`;
}

/** Ilumina en la ficha el paso que se está viendo. */
export function marcarPaso() {
  const enVivo = app.movimiento && app.movimiento.pieza === app.pieza && app.movimiento.deGuia;
  const pasos = ficha.querySelector('.steps');
  if (!pasos) {
    return;
  }
  pasos.classList.toggle('live', !!enVivo);
  pasos.querySelectorAll('li[data-i]').forEach(renglon => {
    const esEste = !!enVivo && +renglon.dataset.i === pasoActual();
    if (esEste && !renglon.classList.contains('now') && !esCelular()) {
      renglon.scrollIntoView({ block: 'nearest' });
    }
    renglon.classList.toggle('now', esEste);
  });
}

/** Desarma por completo un módulo que ya está fuera, o le regresa sus piezas. */
function desarmeTotal(id, regresar) {
  if (estaOcupado()) {
    return;
  }
  if (regresar) {
    piezasFuera()
      .filter(otra => moduloDe[otra] === id)
      .forEach(otra => app.cola.push({ accion: 'montar', pieza: otra }));
    mostrarFichaPieza();
    return;
  }
  // La guía va de la última que falta hacia atrás: ella sola quita lo que estorbe.
  const pendientes = piezaPorId[id].desarmeTotal.piezas.filter(otra => estados[otra].donde !== 'fuera');
  empezarGuia(pendientes[pendientes.length - 1], true, id);
}

/**
 * Qué hace cada botón de la ficha. Los botones se reconocen por su atributo data-...:
 *   data-tot  desarme total      data-cj   conector de esta pieza ('*' = todos)
 *   data-cn   otro conector      data-see  ver el cable completo o de cerca
 *   data-e    código de error    data-go   otra pieza
 */
const AL_TOCAR = {
  tot: ({ tot }) => desarmeTotal(app.pieza, tot === 'in'),
  cn: ({ cn }) => mostrarConector(...cn.split(':')),
  cj: ({ cj }) => {
    const todos = cj === '*';
    const yaEstaElegido = app.conector && (todos ? app.conector.todos : app.conector.id === cj);
    if (yaEstaElegido) {
      soltarConector(true);
    } else {
      mostrarConector(app.pieza, todos ? null : cj);
    }
  },
  see: ({ see }) => enfocarConector(see === 'close'),
  e: ({ e, x }) => abrirCodigo(e, x || null),
  go: ({ go }) => abrirPieza(go)
};

ficha.onclick = evento => {
  const boton = evento.target.closest('button');
  if (boton) {
    const clave = Object.keys(AL_TOCAR).find(nombre => nombre in boton.dataset);

    // Durante el desarme guiado la ficha no se cambia; solo se puede ver un cable.
    if (clave && (!app.guia || clave === 'see')) {
      AL_TOCAR[clave](boton.dataset);
    }
    return;
  }

  // Durante el desarme guiado, tocar un paso salta a ese paso.
  const paso = evento.target.closest('.steps.live li[data-i]');
  if (paso && app.movimiento) {
    irAPaso(+paso.dataset.i);
  }
};

// Botones de quitar y montar.
acciones.onclick = evento => {
  const boton = evento.target.closest('button');
  if (!boton) {
    return;
  }
  const accion = boton.dataset.a;
  if (accion === 'step') {
    empezarGuia(app.pieza, true);
  } else if (accion === 'play') {
    empezarGuia(app.pieza, false);
  } else if (accion === 'next') {
    verQueSigue();
  } else if (accion === 'see') {
    enfocarPieza(app.pieza);
  } else if (accion === 'in') {
    app.cola.push({ accion: 'montar', pieza: app.pieza });
    mostrarBotones();
  }
};

porId('back').onclick = () => volver();

/** Botón de regresar: al código de donde se vino o a la lista. */
export function volver() {
  if (app.guia) {
    return;
  }
  if (app.volverA) {
    const anterior = app.volverA;
    abrirCodigo(anterior.codigo.codigo, anterior.escrito);
  } else {
    volverALista();
  }
}

/** Cierra lo que esté abierto y muestra la lista. */
export function volverALista() {
  if (app.conector) {
    app.conector = null;
    marcarConector();
  }
  app.pieza = null;
  app.codigo = null;
  app.volverA = null;
  vista.only = false;
  marcarPieza(null);
  porId('vPart').hidden = porId('vErr').hidden = true;
  porId('vList').hidden = false;
  aplicarAspecto();
  mostrarLista();
  actualizarHerramientas();
}

/** Abre la ficha de una pieza. */
export function abrirPieza(id, moverCamara = true) {
  if (app.conector) {
    app.conector = null;
    marcarConector();
  }
  app.pieza = id;
  app.codigo = null;
  marcarPieza(id);
  aplicarAspecto();
  porId('vList').hidden = porId('vErr').hidden = true;
  porId('vPart').hidden = false;
  mostrarFichaPieza();
  ficha.scrollTop = 0;
  if (esCelular() && !app.guia) {
    ajustarPanel(1);
  }
  if (moverCamara) {
    enfocarPieza(id);
  }
  actualizarHerramientas();
}
