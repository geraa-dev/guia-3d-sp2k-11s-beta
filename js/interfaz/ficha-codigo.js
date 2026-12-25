/*
  La ficha de un código de error: qué significa y qué revisar.
*/

import { estaAbierta } from '../datos/beta.js';
import { piezaPorId } from '../datos/piezas/index.js';
import { TIPOS_CODIGO } from '../datos/codigos/index.js';
import { escaparHtml } from '../utiles/textos.js';
import { esCelular, porId } from '../utiles/pantalla.js';
import { marcarConector, mostrarConector } from '../conectores/resaltado.js';
import { botonConector } from '../conectores/fichas.js';
import {
  causasDe,
  codigoPorId,
  conectoresDeCausa,
  descifrarCodigo,
  esDelIcmpx,
  piezasDeCausa,
  piezasSenaladas,
  tipoDeCodigo
} from '../codigos/indice.js';
import { app, vista } from '../motor/estado.js';
import { aplicarAspecto, marcarPieza } from '../motor/aspecto.js';
import { ICONOS } from './iconos.js';
import { enfocarCodigo } from './camara.js';
import { abrirPieza, avisoHtml, volverALista } from './ficha-pieza.js';
import { actualizarHerramientas } from './herramientas.js';
import { ajustarPanel } from './panel-celular.js';

/** Donde se pinta la ficha del código. */
const fichaCodigo = porId('edet');

/**
 * Abre un código.
 * @param numero  código principal
 * @param escrito  el número que se tecleó, si es otro de la misma tabla
 * @param moverCamara  false para dejar la cámara donde está
 */
export function abrirCodigo(numero, escrito, moverCamara = true) {
  if (app.conector) {
    app.conector = null;
    marcarConector();
  }
  app.codigo = { codigo: codigoPorId[numero], escrito, causa: null };
  app.volverA = null;
  app.pieza = null;
  vista.only = false;
  marcarPieza(null);
  porId('vList').hidden = porId('vPart').hidden = true;
  porId('vErr').hidden = false;
  mostrarFichaCodigo();
  fichaCodigo.scrollTop = 0;
  aplicarAspecto();
  actualizarHerramientas();
  if (esCelular()) {
    ajustarPanel(1);
  }
  if (moverCamara) {
    enfocarCodigo();
  }
}

/** Una causa: qué revisar, cómo, y botones a sus conectores y piezas. */
function htmlCausa(causa, i) {
  const { codigo, escrito } = app.codigo;
  const piezas = piezasDeCausa(codigo, causa, escrito);
  const botones = [
    ...conectoresDeCausa(causa, codigo).map(botonConector),
    ...piezas.map(
      id =>
        `<button type="button"${estaAbierta(id) ? '' : ' class="cerrada"'} data-go="${id}">${escaparHtml(piezaPorId[id].nombre)}${estaAbierta(id) ? ICONOS.next : '<i>pronto</i>'}</button>`
    )
  ];
  return `
    <li data-i="${i}"${piezas.length ? ' class="has"' : ''}>
      <div>
        <b>${escaparHtml(causa.revisar)}</b>
        <p>${escaparHtml(causa.como)}</p>
        ${piezas.length ? `<div class="go">${botones.join('')}</div>` : ''}
      </div>
    </li>`;
}

/** Aclaraciones del final de la ficha. */
function notasFinales(codigo, escrito) {
  const notas = [];
  if (piezasSenaladas().length) {
    notas.push('Toca una causa para ver sus piezas en el modelo, o el nombre de la pieza para ver cómo se quita. ');
  }
  if (codigo.todos.length > 1 && !escrito) {
    const diceLugar = /^EN(1[1-8]|300(c0|d))/.test(codigo.codigo);
    notas.push(
      `Otros ${codigo.todos.length - 1} códigos usan esta misma solución. ` +
        `Escribe el tuyo completo en el buscador${diceLugar ? ' y te digo la ranura o la placa' : ''}.`
    );
  }
  return notas.join('');
}

/** Pinta la ficha del código abierto. */
function mostrarFichaCodigo() {
  const { codigo, escrito } = app.codigo;
  const tipo = TIPOS_CODIGO[tipoDeCodigo(codigo, escrito)];
  const causas = causasDe(codigo, escrito);
  const loQueDice = escrito && descifrarCodigo(escrito).texto;
  const llevaPlaca = causas.some(causa => causa.piezas.includes('$plt'));

  fichaCodigo.innerHTML = `
    <p class="st"><i class="t ${tipo.clase}">${tipo.nombre}</i>${tipo.explicacion}</p>
    <h2>${escaparHtml(escrito || codigo.codigo)}</h2>
    <p class="mean">${escaparHtml(codigo.significado)}</p>
    ${loQueDice ? `<p class="dec">${escaparHtml(loQueDice)}</p>` : ''}
    <p class="en">En pantalla: “${escaparHtml(codigo.mensaje)}” · manual ${esDelIcmpx(codigo.codigo) ? 'del ICMP-X, ' : ''}pág. ${codigo.pagina}</p>
    ${codigo.nota ? avisoHtml(codigo.nota) : ''}

    <h3>Qué revisar, en este orden</h3>
    <ol class="fix">${causas.map(htmlCausa).join('')}</ol>

    ${llevaPlaca ? '<p class="fine">Una placa láser se cambia hasta agotar las demás causas, o si todos los avisos apuntan a ella (pág. 343).</p>' : ''}
    <p class="fine">${notasFinales(codigo, escrito)}</p>`;
}

// Toques dentro de la ficha del código.
fichaCodigo.onclick = evento => {
  const conector = evento.target.closest('[data-cn]');
  if (conector) {
    mostrarConector(...conector.dataset.cn.split(':'));
    return;
  }
  const boton = evento.target.closest('[data-go]');
  if (boton) {
    app.volverA = app.codigo;
    abrirPieza(boton.dataset.go);
    return;
  }
  const renglon = evento.target.closest('.fix li.has');
  if (!renglon) {
    return;
  }
  const i = +renglon.dataset.i;
  app.codigo.causa = app.codigo.causa === i ? null : i;
  fichaCodigo
    .querySelectorAll('.fix li')
    .forEach(otro => otro.classList.toggle('on', +otro.dataset.i === app.codigo.causa));
  aplicarAspecto();
  enfocarCodigo();
};

// Regresar a la lista.
porId('eback').onclick = () => volverALista();
