/*
  Los textos de cada conector: su tarjeta con datos, su botón y su renglón en la lista.
*/

import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { NOMBRE_CORTO, NOMBRE_DESTINO, TARJETAS } from '../datos/tarjetas/index.js';
import { escaparHtml, mayuscula } from '../utiles/textos.js';
import { TIPOS_CONECTOR } from '../modelo/tarjetas/tipos-conector.js';
import { buscarConector, conectores, destinosDe, relacionados, tieneCable, tieneConectores } from './indice.js';
import { estaConectado } from './cables.js';
import { FILTROS_CONECTOR, listaConectores, ordenNatural } from './busqueda.js';
import { codigosPorConector } from '../codigos/indice.js';
import { app } from '../motor/estado.js';
import { estaMontada } from '../motor/reglas.js';
import { ICONOS } from '../interfaz/iconos.js';
import { avisoHtml, botonPieza } from '../interfaz/ficha-pieza.js';

/** Botón que lleva a un conector. */
export const botonConector = clave => {
  const { id, pieza } = conectores[clave];
  return `<button type="button" class="cnb" data-cn="${clave}"><b>${id}</b> ${NOMBRE_CORTO[pieza]}</button>`;
};

/** Lo que no es un conector: sensores, interruptores, motores, ventiladores y mangueras. */
const GRUPOS = {
  sen: ['Sensores', 'sensor'],
  sw: ['Interruptores', 'interruptor'],
  mot: ['Motores', 'motor'],
  fan: ['Ventiladores', 'ventilador'],
  hose: ['Mangueras', 'manguera']
};

/** En pocas palabras, qué cable lleva o por qué no lleva. */
function tipoDeConexion(conector) {
  if (conector.cable) {
    return escaparHtml(mayuscula(conector.cable));
  }
  if (conector.grupo) {
    return GRUPOS[conector.grupo][1];
  }
  if (conector.esLuz) {
    return 'luces de estado';
  }
  if (conector.enPanel) {
    return 'en el panel';
  }
  if (conector.entraDirecto) {
    return 'entra directo, sin cable';
  }
  return conector.conexionInterna ? 'conexión interna' : 'sin cable en el 11S';
}

/** Renglón de un conector en la lista. */
export const filaConector = conector => `
  <button type="button" class="er" data-cn="${conector.clave}">
    <b>${conector.id}<i class="on">${NOMBRE_CORTO[conector.pieza]}</i></b>
    <small>${escaparHtml(conector.funcion)} · ${tipoDeConexion(conector)}</small>
  </button>`;

/** Tipos que no se cuentan por pines: puertos, luces, botones, ranuras... */
const SIN_PINES = /^(RJ|BNC|HDMI|USB|LEDS|BTN|RST|TERM|HS|SWS|SIM|SD|FIN|PCIE|SATA|B2B|PADS|LEN|HDC)/;

/** Tipo de conector y número de pines, en texto: "JST XA, 4 pines". */
function textoPines({ tipo, pines, grupo, textoTipo, sinContarPines }) {
  if (textoTipo) {
    return escaparHtml(textoTipo);
  }
  const [, filas, , nombre] = TIPOS_CONECTOR[tipo];
  const titulo = escaparHtml(mayuscula(nombre));
  if (tipo === 'FAST' || tipo === 'PWR') {
    return `${titulo}, ${pines} terminal${pines > 1 ? 'es' : ''}`;
  }
  if (sinContarPines || !pines || grupo || SIN_PINES.test(tipo)) {
    return titulo;
  }
  return `${titulo}, ${pines} pines${filas > 1 ? ' en 2 filas' : ''}`;
}

/** Tabla de datos de un conector: tipo, cable, a dónde va y señales. */
function htmlDatos(conector) {
  const { grupo, tipo, cable, vaA, entraDirecto, enPanel, conexionInterna, cableDeLaPieza, senales } = conector;
  const datos = [];

  // Qué es
  let queEs = 'Conector';
  if (grupo || conector.esBoton || tipo === 'BTN') {
    queEs = 'Tipo';
  } else if (enPanel) {
    queEs = 'Puerto';
  }
  datos.push([queEs, grupo === 'sen' && tipo === 'SEN' ? 'Sensor' : textoPines(conector)]);

  // A dónde va
  if (cable) {
    datos.push(['Cable', escaparHtml(mayuscula(cable))], ['Va a', escaparHtml(vaA)]);
  } else if (entraDirecto) {
    const esManguera = grupo === 'hose';
    datos.push([
      esManguera ? 'Se une a' : 'Entra en',
      escaparHtml(vaA) + (esManguera ? '' : '. Es directo, sin cable')
    ]);
  } else if (!enPanel) {
    datos.push(
      conexionInterna
        ? [grupo ? 'Conexión' : 'Cable', escaparHtml(conexionInterna)]
        : ['Cable', 'Ninguno: en el SP2K-11S queda libre']
    );
  }
  if (cableDeLaPieza) {
    datos.push(['Del otro lado', `Sigue el cable ${escaparHtml(cableDeLaPieza)}, que es de la pieza`]);
  }
  if (senales) {
    datos.push(['Señales', escaparHtml(mayuscula(senales))]);
  }
  return `<dl class="data">${datos.map(([nombre, valor]) => `<dt>${nombre}</dt><dd>${valor}</dd>`).join('')}</dl>`;
}

/** Tabla de las luces: cómo se ve cada una y qué quiere decir. */
const htmlLuces = significado => `
  <table class="lt">
    <tr><th>Cómo se ve</th><th>Qué significa</th></tr>
    ${significado.map(([seVe, quiereDecir]) => `<tr><td>${escaparHtml(seVe)}</td><td>${escaparHtml(quiereDecir)}</td></tr>`).join('')}
  </table>`;

/** Página del manual de donde salió el dato. */
function htmlPagina(pagina) {
  const deOtroManual = 'del ICMP-X, ';
  const texto = pagina.startsWith(deOtroManual)
    ? ` del ICMP-X, pág. ${escaparHtml(pagina.slice(deOtroManual.length))}`
    : `, pág. ${escaparHtml(pagina)}`;
  return `<p class="fine">Manual${texto}</p>`;
}

/** Un texto chico y, debajo, sus botones. Si no hay botones, no pone nada. */
const htmlBotones = (texto, botones, clase = 'go') =>
  botones.length ? `<p class="fine">${texto}</p><div class="${clase}">${botones.join('')}</div>` : '';

/** Tarjeta con todos los datos del conector elegido. */
function tarjetaConector(idPieza, conector) {
  const otroExtremo = conector.conectorDestino && buscarConector(conector.destino, conector.conectorDestino);
  const seReparte = !!conector.extremos && conector.extremos.length > 1;
  const conectado = tieneCable(conector) && estaConectado(conector);

  // Piezas a las que llega. Si ya hay botón al otro conector, su pieza no se repite.
  const destinos = destinosDe(conector).filter(
    id => piezaPorId[id] && id !== idPieza && !(otroExtremo && otroExtremo.pieza === id && !seReparte)
  );

  const botones = ['<button type="button" data-see="close">Ver de cerca</button>'];
  if (conectado) {
    botones.unshift('<button type="button" data-see="run">Ver recorrido</button>');
  }
  const puntas = seReparte ? conector.extremos.filter(Boolean) : [];
  if (otroExtremo && otroExtremo.pieza !== idPieza && !puntas.length) {
    const nombre = `${escaparHtml(NOMBRE_CORTO[otroExtremo.pieza])} ${escaparHtml(otroExtremo.id)}`;
    botones.push(
      `<button type="button" data-cn="${otroExtremo.clave}">El otro extremo: ${nombre}${ICONOS.next}</button>`
    );
  }
  destinos.forEach(id => {
    const nombre = NOMBRE_DESTINO[id] || NOMBRE_CORTO[id] || piezaPorId[id].nombre;
    botones.push(`<button type="button" data-go="${id}">${escaparHtml(nombre)}${ICONOS.next}</button>`);
  });

  // Lo que se conecta por aquí: su sensor, su motor, su ventilador...
  const relacion = (relacionados[conector.clave] || []).filter(clave => !otroExtremo || clave !== otroExtremo.clave);
  let textoRelacion = 'Por aquí pasa:';
  if (conector.grupo) {
    textoRelacion = 'Se conecta por:';
  } else if (conector.entraDirecto) {
    textoRelacion = 'Sigue por:';
  }

  const codigos = (codigosPorConector[conector.clave] || [])
    .slice(0, 8)
    .map(({ codigo }) => `<button type="button" data-e="${codigo}">${codigo}</button>`);
  const cualFalta = estaMontada(idPieza) ? 'La pieza de destino' : 'Esta pieza';

  return `
    <div class="cn" id="cncard">
      <h4>${conector.id}<span>${escaparHtml(conector.funcion)}</span></h4>
      ${conector.esLuz ? '' : htmlDatos(conector)}
      ${conector.significado ? htmlLuces(conector.significado) : ''}
      ${conector.nota ? avisoHtml(conector.nota) : ''}
      ${conector.pagina ? htmlPagina(conector.pagina) : ''}
      ${conector.cable && !conectado ? `<p class="fine">${cualFalta} está fuera del proyector. Móntala para ver el recorrido.</p>` : ''}
      <div class="go">${botones.join('')}</div>
      ${htmlBotones(
        'El cable se reparte a:',
        puntas.map(({ clave }) => botonConector(clave))
      )}
      ${htmlBotones(textoRelacion, relacion.map(botonConector))}
      ${htmlBotones('Lo mencionan estos códigos:', codigos, 'go cod')}
    </div>`;
}

/** Reparte los conectores de una pieza en grupos, para mostrarlos por separado. */
function clasificar(idPieza) {
  const todos = [...TARJETAS[idPieza].conectores].sort(ordenNatural);
  const enchufes = todos.filter(({ grupo }) => !grupo);
  const enPanel = enchufes.filter(conector => conector.enPanel);
  const usados = enchufes.filter(conector => tieneCable(conector) || conector.entraDirecto || conector.conexionInterna);
  return {
    sensores: todos.filter(({ grupo }) => grupo), // y motores, ventiladores, interruptores y mangueras
    enchufes,
    enPanel,
    usados,
    conCable: enchufes.filter(tieneCable),
    libres: enchufes.filter(conector => !usados.includes(conector) && !enPanel.includes(conector))
  };
}

/** Título para lo que no es conector: "Motores y sensores", "Sensores e interruptores"... */
function tituloSensores(sensores) {
  const nombres = Object.keys(GRUPOS)
    .filter(clave => sensores.some(({ grupo }) => grupo === clave))
    .map(clave => GRUPOS[clave][0].toLowerCase());
  const ultimo = nombres.pop();
  if (!nombres.length) {
    return mayuscula(ultimo || '');
  }
  return mayuscula(`${nombres.join(', ')} ${ultimo.startsWith('i') ? 'e' : 'y'} ${ultimo}`);
}

/** Cuadrícula de botones con los números de los conectores. */
function cuadricula(lista, clase = 'cj') {
  const { conector: elegido, pieza } = app;
  const botones = lista.map(({ id }) => {
    const estaElegido = !!elegido && elegido.pieza === pieza && elegido.id === id;
    const letraChica = id.length > 11 ? ' class="lg"' : '';
    return `<button type="button" data-cj="${id}" aria-pressed="${estaElegido}"${letraChica}>${id}</button>`;
  });
  const ancha = lista.some(({ id }) => id.length > 5) ? ' wide' : '';
  return `<div class="${clase}${ancha}">${botones.join('')}</div>`;
}

/** Título de la sección y las cuadrículas de botones. */
function htmlCuadriculas({ sensores, enchufes, enPanel, usados, conCable }) {
  const subtitulo = texto => `<p class="fine sub">${texto}</p>`;
  const soloPanel = enPanel.length && !conCable.length;
  const partes = [];

  let titulo = 'Conectores y cables';
  if (!enchufes.length) {
    titulo = tituloSensores(sensores);
  } else if (soloPanel) {
    titulo = usados.length ? 'Puertos y conectores' : 'Luces';
  }

  if (soloPanel && usados.length) {
    // Tarjetas del tarjetero: primero el panel que se ve y luego lo de atrás.
    partes.push(cuadricula(enPanel), subtitulo('Contactos traseros'), cuadricula(usados));
  } else if (enchufes.length) {
    partes.push(cuadricula(usados.length ? usados : enPanel));
    if (enPanel.length && usados.length) {
      const soloLuces = enPanel.every(({ esLuz }) => esLuz);
      partes.push(subtitulo(soloLuces ? 'Luces' : 'Puertos, botones y luces del panel'), cuadricula(enPanel));
    }
  }
  if (sensores.length) {
    if (enchufes.length) {
      partes.push(subtitulo(tituloSensores(sensores)));
    }
    partes.push(cuadricula(sensores));
  }

  return `
    <h3 id="cnh">${titulo}</h3>
    <p class="fine cnh">Toca uno aquí o en el modelo para ver ${conCable.length ? 'su cable' : 'qué es'}.</p>
    ${partes.join('')}`;
}

/** Lista con todos los cables de la pieza y a dónde va cada uno. */
const htmlTodosLosCables = conCable => `
  <div class="cl" id="cncard">
    ${conCable
      .map(
        ({ id, funcion, vaA }) => `
          <button type="button" data-cj="${id}">
            <b>${id}</b>
            <span>${escaparHtml(funcion)}<small>${escaparHtml(vaA)}</small></span>
          </button>`
      )
      .join('')}
  </div>`;

/** Sección "Conectores y cables" de la ficha de una pieza. */
export function bloqueConectores(idPieza) {
  const grupos = clasificar(idPieza);
  const { conCable, libres } = grupos;

  const elegido = app.conector && app.conector.pieza === idPieza ? app.conector : null;
  const verTodos = !!elegido && !!elegido.todos;
  const conector = elegido && elegido.id ? buscarConector(idPieza, elegido.id) : null;
  const esLibre = !!conector && libres.includes(conector);
  const tarjeta = conector ? tarjetaConector(idPieza, conector) : '';

  let html = htmlCuadriculas(grupos);
  if (!esLibre) {
    html += tarjeta;
  }

  if (conCable.length > 1) {
    const texto = verTodos ? 'Ocultar los cables' : `Ver los ${conCable.length} cables`;
    html += `<button type="button" class="key all" data-cj="*" aria-pressed="${verTodos}">${texto}</button>`;
  }
  if (conCable.length > 1 && verTodos) {
    html += htmlTodosLosCables(conCable);
  }

  // Los libres van plegados. Si se eligió uno, la lista se abre y su tarjeta sale debajo.
  if (libres.length) {
    const texto = libres.length > 1 ? `${libres.length} conectores libres` : '1 conector libre';
    html += `
      <details class="fr"${esLibre ? ' open' : ''}>
        <summary>${texto}</summary>
        ${cuadricula(libres, 'cj off')}
      </details>`;
  }
  if (esLibre) {
    html += tarjeta;
  }

  const subpiezas = piezaPorId[idPieza].lleva.filter(id => tieneConectores(id) && moduloDe[id] === idPieza);
  if (subpiezas.length) {
    html += `
      <p class="fine sub">También llevan conectores o sensores las piezas que van montadas aquí:</p>
      <div class="go">${subpiezas.map(botonPieza).join('')}</div>`;
  }
  return html;
}

/** La lista de la pestaña Conectores, agrupada por pieza. Los libres van al final de cada grupo. */
export function htmlListaConectores(filtro) {
  const esLibre = FILTROS_CONECTOR.Libres;
  const visibles = listaConectores.filter(FILTROS_CONECTOR[filtro]);

  return PIEZAS.filter(({ id }) => tieneConectores(id))
    .map(({ id, nombre }) => {
      const suyos = visibles
        .filter(({ pieza }) => pieza === id)
        .sort((a, b) => esLibre(a) - esLibre(b) || ordenNatural(a, b));
      return suyos.length
        ? `<h3>${escaparHtml(nombre)}<span>${suyos.length}</span></h3>${suyos.map(filaConector).join('')}`
        : '';
    })
    .join('');
}
