/*
  En el celular el panel sube y baja con el dedo: tres alturas.
*/

import { limitar } from '../utiles/numeros.js';
import { porId } from '../utiles/pantalla.js';
import { app } from '../motor/estado.js';
import { panel } from './camara.js';

/** Las tres alturas del panel, en pixeles. */
const alturasPanel = () => [132, Math.round(innerHeight * 0.5), Math.round(innerHeight * 0.86)];

/** En cuál de las tres está. */
let alturaActual = 1;

/** Lleva el panel a una de las tres alturas. */
export function ajustarPanel(i) {
  alturaActual = i;
  app.altoPanel = alturasPanel()[i];
  document.documentElement.style.setProperty('--sh', app.altoPanel + 'px');
}

// Arrastrar el panel con el dedo.
{
  let inicioY = null;
  let altoInicial = 0;
  let seMovio = false;
  const asa = porId('grab');
  asa.onpointerdown = evento => {
    inicioY = evento.clientY;
    altoInicial = app.altoPanel;
    seMovio = false;
    asa.setPointerCapture(evento.pointerId);
    panel.classList.add('drag');
  };
  asa.onpointermove = evento => {
    if (inicioY === null) {
      return;
    }
    const distancia = inicioY - evento.clientY;
    if (Math.abs(distancia) > 5) {
      seMovio = true;
    }
    app.altoPanel = limitar(altoInicial + distancia, 90, innerHeight * 0.9);
    document.documentElement.style.setProperty('--sh', app.altoPanel + 'px');
  };
  asa.onpointerup = asa.onpointercancel = () => {
    if (inicioY === null) {
      return;
    }
    inicioY = null;
    panel.classList.remove('drag');
    if (!seMovio) {
      ajustarPanel((alturaActual + 1) % 3);
      return;
    }
    const alturas = alturasPanel();
    let cercana = 0;
    alturas.forEach((altura, i) => {
      if (Math.abs(altura - app.altoPanel) < Math.abs(alturas[cercana] - app.altoPanel)) {
        cercana = i;
      }
    });
    ajustarPanel(cercana);
  };
}

ajustarPanel(1);
addEventListener('resize', () => ajustarPanel(alturaActual));
