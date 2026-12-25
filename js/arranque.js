/*
  Pone todo en marcha cuando ya se cargaron los demás archivos.
*/

import { piezaPorId } from './datos/piezas/index.js';
import { porId } from './utiles/pantalla.js';
import { vector } from './modelo/medidas.js';
import { camara, controles, renderizador } from './modelo/escena.js';
import { rayoLuz } from './modelo/rayo-luz.js';
import { buscarConector, tieneConectores } from './conectores/indice.js';
import { mostrarConector } from './conectores/resaltado.js';
import { codigoPorId } from './codigos/indice.js';
import { app, estados, vista } from './motor/estado.js';
import { iniciarMovimiento } from './motor/movimientos.js';
import { actualizarTodo, cuadro } from './motor/bucle.js';
import { ajustarTamano, VISTA_INICIAL, vistaGeneral } from './interfaz/camara.js';
import { buscador } from './interfaz/lista.js';
import { abrirCodigo } from './interfaz/ficha-codigo.js';
import { abrirPieza } from './interfaz/ficha-pieza.js';

/** Solo existe cuando la guía se abre como artefacto en Claude: guarda dónde ibas cuando se actualiza. */
export const claudeHot = window.claude && window.claude.hot;

if (claudeHot && claudeHot.snapshot) {
  claudeHot.snapshot(() => ({
    out: app.historial.filter((id, i) => estados[id].donde === 'fuera' && app.historial.lastIndexOf(id) === i),
    sel: app.pieza,
    q: buscador.value,
    cat: app.categoria,
    look: vista,
    tab: app.pestana,
    grp: app.grupoCodigos,
    cn: app.conector,
    err: app.codigo
      ? [app.codigo.codigo.codigo, app.codigo.escrito]
      : app.volverA
        ? [app.volverA.codigo.codigo, app.volverA.escrito]
        : null
  }));
}

/**
 * Primer arranque.
 * @param guardado  lo guardado de la visita anterior, si hay
 */
export function arrancar(guardado) {
  guardado = guardado || {};
  Object.assign(vista, guardado.look || {});
  rayoLuz.visible = vista.beam;
  if (guardado.q) {
    buscador.value = guardado.q;
  }
  if (guardado.cat) {
    app.categoria = guardado.cat;
  }
  if (guardado.tab) {
    app.pestana = guardado.tab;
  }
  if (guardado.grp) {
    app.grupoCodigos = guardado.grp;
  }
  (guardado.out || []).forEach(id => {
    const mov = { accion: 'quitar', pieza: id, rapido: true };
    if (piezaPorId[id] && iniciarMovimiento(mov)) {
      estados[id].posicion.copy(mov.puntos[mov.puntos.length - 1].posicion);
      estados[id].giro = mov.puntos[mov.puntos.length - 1].giro.slice();
      if (mov.voltea) {
        estados[mov.voltea].giro = [180, 0, 0];
      }
      estados[id].tornillosFuera = 1;
      app.registro.push({ accion: 'quitar', pieza: id });
    }
  });
  renderizador.shadowMap.autoUpdate = false;
  ajustarTamano();
  camara.position
    .copy(VISTA_INICIAL)
    .setLength(24)
    .add(vector(0, 2, 0));
  controles.target.set(0, 2, 0);
  actualizarTodo();
  vistaGeneral();
  if (guardado.err && codigoPorId[guardado.err[0]]) {
    abrirCodigo(guardado.err[0], guardado.err[1]);
  }
  if (guardado.sel && piezaPorId[guardado.sel]) {
    app.volverA = app.codigo;
    abrirPieza(guardado.sel);
    if (
      guardado.cn &&
      tieneConectores(guardado.cn.pieza) &&
      guardado.cn.pieza === guardado.sel &&
      (guardado.cn.todos || buscarConector(guardado.cn.pieza, guardado.cn.id))
    ) {
      mostrarConector(guardado.cn.pieza, guardado.cn.id);
    }
  }
  app.ultimoCuadro = performance.now();
  requestAnimationFrame(cuadro);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      porId('boot').classList.add('off');
      setTimeout(() => porId('boot').remove(), 450);
    })
  );
}
