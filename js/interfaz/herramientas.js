/*
  La barra de herramientas: ver por dentro, separar todo, deshacer, rearmar...
*/

import { ABIERTAS, estaAbierta, HERRAMIENTAS_PENDIENTES } from '../datos/beta.js';
import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { esCelular, porId } from '../utiles/pantalla.js';
import { vector } from '../modelo/medidas.js';
import { rayoLuz } from '../modelo/rayo-luz.js';
import { soltarConector } from '../conectores/resaltado.js';
import { app, estados, vista } from '../motor/estado.js';
import { estaMontada, piezasFuera } from '../motor/reglas.js';
import { aplicarAspecto } from '../motor/aspecto.js';
import { icono, ICONOS } from './iconos.js';
import { enfocarPieza, VISTA_INICIAL, vistaGeneral, volarA } from './camara.js';
import { lienzo } from './tocar-modelo.js';
import { volverALista } from './ficha-pieza.js';
import { ajustarPanel } from './panel-celular.js';

/** Temporizador del aviso. */
let esperaAviso;

/** Aviso corto que desaparece solo. */
export function avisar(texto, ms = 1800) {
  const globo = porId('toast');
  globo.textContent = texto;
  globo.classList.add('show');
  clearTimeout(esperaAviso);
  esperaAviso = setTimeout(() => globo.classList.remove('show'), ms);
}

/** Botones: [clave, texto, dibujo, explicación]. Un 0 es una línea de separación. */
const HERRAMIENTAS = [
  [
    'xray',
    'Ver por dentro',
    '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3.4"/>',
    'Vuelve transparentes las cubiertas'
  ],
  ['only', 'Solo esta', '<path d="m12 4 7 4v8l-7 4-7-4V8zM5 8l7 4 7-4M12 12v8"/>', 'Muestra solo la pieza elegida'],
  [
    'beam',
    'Camino de luz',
    '<path d="M3 12h7M10 6v12l4-3V9zM14 10l7-4M14 12h7M14 14l7 4"/>',
    'Dibuja el camino de la luz'
  ],
  [
    'nums',
    'Números',
    '<circle cx="12" cy="12" r="8.5"/><path d="M10 9.2 12.4 8v8"/>',
    'Números de los dibujos del manual'
  ],
  [
    'hide',
    'Ocultar fuera',
    '<path d="M4 4l16 16M9.5 5.6A9.8 9.8 0 0 1 12 5.3c4.6 0 7.8 3.4 9 6.7a11 11 0 0 1-2.6 3.8M6 7.8A11 11 0 0 0 3 12c1.2 3.300 4.400 6.700 9 6.700 1.300 0 2.500-.3 3.600-.7"/>',
    'Oculta las piezas que ya salieron'
  ],
  0,
  [
    'boom',
    'Separar todo',
    '<path d="M9 9 4 4m0 4V4h4M15 9l5-5m-4 0h4v4M9 15l-5 5m0-4v4h4M15 15l5 5m-4 0h4v-4"/>',
    'Saca las piezas que ya se pueden desarmar en esta beta'
  ],
  ['undo', 'Deshacer', '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>', 'Deshace el último movimiento'],
  ['back', 'Rearmar', '<path d="M20 12a8 8 0 1 1-2.6-5.900M20 3.500V8h-4.500"/>', 'Regresa todo a su lugar'],
  0,
  [
    'help',
    'Ayuda',
    '<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.600a2.400 2.400 0 1 1 3.300 2.200c-.7.300-1 .8-1 1.700M12 16.400v.1"/>',
    'Cómo usar la guía'
  ]
];

// Pinta la barra.
porId('rail').innerHTML = HERRAMIENTAS.map(boton =>
  boton
    ? `<button type="button" data-t="${boton[0]}" title="${boton[3]}"${boton[0] in vista ? ' aria-pressed="false"' : ''}>${icono(boton[2])}${boton[1]}</button>`
    : '<hr>'
).join('');
porId('menu').innerHTML = ICONOS.tools + 'Herramientas';

// Las que todavía no están en la beta dicen "pronto".
porId('rail')
  .querySelectorAll('button')
  .forEach(boton => {
    if (HERRAMIENTAS_PENDIENTES.includes(boton.dataset.t)) {
      boton.classList.add('pendiente');
      boton.title = 'Próximamente';
      boton.insertAdjacentHTML('beforeend', '<i>pronto</i>');
    }
  });

/** Cuándo no se puede usar cada herramienta. Las que no están aquí se pueden usar siempre. */
const BLOQUEADA = {
  only: () => !app.pieza,
  undo: ocupado => !app.registro.length || ocupado,
  back: () => !!app.guia || PIEZAS.every(pieza => estaMontada(pieza.id)),
  boom: ocupado => ocupado
};

/** Prende, apaga o bloquea cada herramienta. */
export function actualizarHerramientas() {
  const ocupado = !!(app.guia || app.movimiento || app.cola.length);
  porId('rail')
    .querySelectorAll('button')
    .forEach(boton => {
      const clave = boton.dataset.t;
      if (clave in vista) {
        boton.setAttribute('aria-pressed', vista[clave]);
      }
      boton.disabled = HERRAMIENTAS_PENDIENTES.includes(clave) || (clave in BLOQUEADA && BLOQUEADA[clave](ocupado));
    });
}

/**
 * En qué orden salen todas las piezas. Lo resuelve en una simulación, sin mover nada:
 * da vueltas a la lista y en cada una "saca" las que ya no tienen estorbos.
 */
function ordenParaSepararTodo() {
  const donde = {};
  PIEZAS.forEach(pieza => (donde[pieza.id] = estados[pieza.id].donde));

  const estorba = (otra, id) =>
    donde[id] === 'montada' ? donde[otra] === 'montada' && moduloDe[otra] === moduloDe[id] : donde[otra] === 'dentro';

  const orden = [];
  let huboCambio = true;
  while (huboCambio) {
    huboCambio = false;
    for (const { id, quitarAntes, lleva, porAbajo } of PIEZAS) {
      // Las que no están abiertas se quedan en su lugar, igual que las que van por abajo del ICMP-X.
      if (donde[id] === 'fuera' || porAbajo || !estaAbierta(id) || quitarAntes.some(otra => estorba(otra, id))) {
        continue;
      }
      donde[id] = 'fuera';
      lleva.forEach(otra => {
        if (donde[otra] === 'dentro') {
          donde[otra] = 'montada';
        }
      });
      orden.push(id);
      huboCambio = true;
    }
  }
  return orden;
}

/** Saca todas las piezas, respetando el orden. */
export function separarTodo() {
  ordenParaSepararTodo().forEach(id => app.cola.push({ accion: 'quitar', pieza: id, rapido: true }));
  volverALista();
  if (esCelular()) {
    ajustarPanel(0);
  }
  volarA(vector(-2.4, 4.6, 0), VISTA_INICIAL, 15.4, 1.02);
  avisar(`Salen las ${ABIERTAS.length} piezas de esta beta. Las demás, próximamente.`, 4200);
}

/** Regresa todas las piezas a su lugar. */
export function rearmarTodo() {
  app.cola = [];
  app.rearmando = 3;
  piezasFuera().forEach(id => app.cola.push({ accion: 'montar', pieza: id, rapido: true }));
  app.desconectado = false;
  vistaGeneral();
}

/** Deshace el último movimiento. */
export function deshacer() {
  if (app.guia || app.movimiento || app.cola.length || !app.registro.length) {
    return;
  }
  const ultimo = app.registro.pop();
  app.cola.push({
    accion: ultimo.accion === 'quitar' ? 'montar' : 'quitar',
    pieza: ultimo.pieza,
    rapido: true,
    forzar: true,
    esDeshacer: true
  });
  avisar((ultimo.accion === 'quitar' ? 'Regresa: ' : 'Sale otra vez: ') + piezaPorId[ultimo.pieza].nombre);
}

/** Los botones que hacen algo una vez. Los demás se prenden y apagan (están en "vista"). */
const AL_TOCAR = { boom: separarTodo, back: rearmarTodo, undo: deshacer, help: () => porId('help').showModal() };

// Tocar una herramienta.
porId('rail').onclick = evento => {
  const boton = evento.target.closest('button');
  if (!boton) {
    return;
  }
  const clave = boton.dataset.t;
  if (clave in vista) {
    vista[clave] = !vista[clave];
    rayoLuz.visible = vista.beam;
    if (clave === 'only' && vista.only) {
      if (app.conector) {
        soltarConector();
      }
      enfocarPieza(app.pieza);
    }
    aplicarAspecto();
  } else {
    AL_TOCAR[clave]();
  }
  if (esCelular() && !(clave in vista)) {
    abrirMenu(false);
  }
  actualizarHerramientas();
};

/** Abre o cierra el menú de herramientas en el celular. */
function abrirMenu(abierto) {
  porId('rail').classList.toggle('open', abierto);
  porId('menu').setAttribute('aria-expanded', abierto);
}

porId('menu').onclick = () => abrirMenu(!porId('rail').classList.contains('open'));
lienzo.addEventListener('pointerdown', () => abrirMenu(false));

// Ventanas de Ayuda y del autor.
porId('bDev').onclick = () => porId('dev').showModal();

/** Ventana con lo que trae esta beta y lo que viene. */
export const verQueSigue = () => porId('sigue').showModal();

porId('bBeta').onclick = verQueSigue;
document.querySelectorAll('dialog').forEach(
  ventana =>
    (ventana.onclick = evento => {
      if (evento.target === ventana || evento.target.closest('[data-close]')) {
        ventana.close();
      }
    })
);
