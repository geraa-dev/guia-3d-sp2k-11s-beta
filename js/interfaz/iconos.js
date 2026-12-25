/*
  Los iconos de los botones y el dibujo de cada tornillo.
*/

/** Arma un icono con sus trazos. */
export const icono = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

/** Iconos de los botones. */
export const ICONOS = {
  warn: icono('<path d="M12 4 2.8 19.5h18.4zM12 10v4.5M12 17.2v.1"/>'),
  lock: icono('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  play: icono('<path d="M7.5 5v14l11-7z" fill="currentColor"/>'),
  pause: icono('<path d="M8.5 5v14M15.5 5v14" stroke-width="3.4"/>'),
  next: icono('<path d="m10 6 6 6-6 6"/>'),
  prev: icono('<path d="m14 6-6 6 6 6"/>'),
  tools: icono(
    '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>'
  )
};

/** Recuadro con renglones vacíos, para lo que todavía no está. Los números son el ancho de cada uno, en %. */
export const hueco = (...anchos) =>
  `<div class="hueco" aria-hidden="true">${anchos.map(ancho => `<span style="width:${ancho}%"></span>`).join('')}</div>`;

/** Contorno de estrella (punta Torx). */
const trazoTorx = (() => {
  let d = '';
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 6.1 * (1 + 0.2 * Math.cos(6 * a));
    d += (i ? 'L' : 'M') + (17 + r * Math.sin(a)).toFixed(2) + ' ' + (17 - r * Math.cos(a)).toFixed(2);
  }
  return d + 'Z';
})();

/** Contorno de un polígono (Allen, tuerca). */
const trazoPoligono = (n, r, o = 0) =>
  'M' +
  Array.from({ length: n }, (_, i) => {
    const a = (i / n + o) * Math.PI * 2;
    return (17 + r * Math.sin(a)).toFixed(1) + ' ' + (17 - r * Math.cos(a)).toFixed(1);
  }).join('L') +
  'Z';

/** Dibujo de la cabeza de un tornillo, conector o clip, con su medida debajo. */
export function dibujoHerraje(herraje, pieza) {
  const { tipo, detalle } = herraje;
  const texto = tipo + ' ' + detalle;
  const conHerramientas = texto + ' ' + pieza.herramientas.join(' ');
  const cabeza = '<circle cx="17" cy="17" r="14"/>';
  const relleno = ' fill="currentColor" stroke="none"';
  const figura = (trazos, medida = '') =>
    `<figure><svg viewBox="0 0 34 34" aria-hidden="true">${trazos}</svg>${medida}</figure>`;

  if (/tuerca/i.test(tipo)) {
    const llave = /(\d+ mm)/.exec(conHerramientas);
    return figura(`<path d="${trazoPoligono(6, 15)}"/><circle cx="17" cy="17" r="6.5"/>`, llave ? llave[1] : '');
  }

  if (/tornillo|abrazadera/i.test(tipo)) {
    const torx = /Torx (T\d+)/.exec(texto);
    if (torx) {
      return figura(`${cabeza}<path d="${trazoTorx}"${relleno}/>`, torx[1]);
    }
    // Si el renglón no dice la medida, se toma de la lista de herramientas.
    const medidaAllen = /Allen ([\d.,]+ mm)/;
    const soloAllen = !/PH\d/.test(texto) && !/Torx/.test(pieza.herramientas.join(' '));
    const allen = medidaAllen.exec(texto) || (soloAllen && medidaAllen.exec(conHerramientas));
    if (allen) {
      return figura(`${cabeza}<path d="${trazoPoligono(6, 7)}"${relleno}/>`, allen[1]);
    }
    const phillips = /PH\d/.exec(texto);
    if (phillips) {
      return figura(`${cabeza}<path d="M17 10v14M10 17h14" stroke-width="4.4"/>`, phillips[0]);
    }
    return figura(`${cabeza}<path d="M11 17h12" stroke-width="3.4"/>`);
  }

  if (/conector|cable|arn[eé]s|regleta|conexi[oó]n|manguera|fusible/i.test(tipo)) {
    return figura('<path d="M12 4v7M22 4v7M8 11h18v6a9 9 0 0 1-18 0zM17 26v5"/>');
  }
  if (/manija|gancho|seguro|clip|soporte|portatarjeta/i.test(tipo)) {
    return figura('<path d="M7 8v18M7 12h13a6 6 0 0 1 0 12h-3"/>');
  }
  return figura('<circle cx="17" cy="17" r="12"/><circle cx="17" cy="17" r="4"/>');
}

/** Cuántos tornillos lleva una pieza y de qué medidas. */
export const resumenTornillos = pieza => {
  const medidas = new Set();
  let cantidad = 0;
  pieza.tornilleria.forEach(herraje => {
    if (/Tornillo|Tuerca/.test(herraje.tipo)) {
      cantidad += +herraje.cantidad || 0;
      const medida = /Torx (T\d+)|Allen ([\d.,]+ mm)|(PH\d)/.exec(herraje.detalle);
      if (medida) {
        medidas.add(medida[1] || medida[2] || medida[3]);
      }
    }
  });
  return { cantidad, medidas: [...medidas] };
};
