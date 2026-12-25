/*
  El corazón de la guía: cuadro() se ejecuta unas 60 veces por segundo.
  Cada vez hace lo mismo, en este orden:

    1. tomarDeLaCola()       si no hay nada en movimiento, empieza el siguiente
    2. avanzarMovimiento()   lo mueve un poquito
    3. colocarPiezas()       pone cada pieza en su lugar
    4. mostrarPiezas()       decide qué se ve y qué no
    5. moverCamara()         sigue el viaje de la cámara, si hay uno
    6. dibujar()             pinta la imagen
*/

import { ABIERTAS, estaAbierta } from '../datos/beta.js';
import { moduloDe, piezaPorId, PIEZAS } from '../datos/piezas/index.js';
import { acelerarFrenar, limitar, suavizar } from '../utiles/numeros.js';
import { porId, sinAnimacion } from '../utiles/pantalla.js';
import { camara, controles, escena, renderizador } from '../modelo/escena.js';
import { aspas } from '../modelo/accesorios.js';
import { chasis } from '../modelo/chasis.js';
import { modelos } from '../modelo/armado.js';
import { tieneConectores } from '../conectores/indice.js';
import { actualizarCables, tiemposDeSalida } from '../conectores/cables.js';
import { marcarConector } from '../conectores/resaltado.js';
import { app, estados, vista } from './estado.js';
import { asentar, estaMontada, estorban, piezasFuera, restaurarFoto } from './reglas.js';
import { iniciarMovimiento, lugarEnModulo } from './movimientos.js';
import { aplicarAspecto, colocarPieza } from './aspecto.js';
import { desplazarVista, enfocarPieza, espacioOcupado } from '../interfaz/camara.js';
import { cubo } from '../interfaz/cubo.js';
import { mostrarLista } from '../interfaz/lista.js';
import { abrirPieza, marcarPaso, mostrarBotones, mostrarFichaPieza } from '../interfaz/ficha-pieza.js';
import { cerrarGuia, mostrarReproductor, pasoActual } from '../interfaz/guia.js';
import { actualizarHerramientas, avisar } from '../interfaz/herramientas.js';

/** Actualiza "x de 20 fuera" y la barra de avance. Solo cuenta las piezas abiertas. */
function actualizarContador() {
  const fuera = ABIERTAS.filter(id => !estaMontada(id)).length;
  porId('cnt').textContent = `${fuera} de ${ABIERTAS.length} fuera`;
  porId('bar').max = ABIERTAS.length;
  porId('bar').value = fuera;
}

/** Vuelve a pintar todo: contador, lista, ficha, modelo y herramientas. */
export function actualizarTodo() {
  actualizarContador();
  mostrarLista();
  mostrarFichaPieza();
  if (app.conector) {
    marcarConector();
  }
  aplicarAspecto();
  actualizarHerramientas();
}

/** Lo que pasa cuando un movimiento llega al final. */
function terminarMovimiento() {
  const mov = app.movimiento;
  const estado = estados[mov.pieza];
  app.movimiento = null;
  estado.posicion.copy(mov.puntos[mov.puntos.length - 1].posicion);
  estado.giro = mov.puntos[mov.puntos.length - 1].giro.slice();
  if (mov.voltea) {
    estados[mov.voltea].giro = [180, 0, 0];
  }
  if (mov.endereza) {
    estados[mov.endereza].giro = [0, 0, 0];
  }
  if (mov.accion === 'montar') {
    estado.tornillosFuera = 0;
    asentar(mov.pieza);
  } else {
    estado.tornillosFuera = 1;
    const arrastradas = piezaPorId[mov.pieza].salenConElla.filter(estaMontada);
    app.cola.unshift(
      ...arrastradas.map(id => ({ accion: 'quitar', pieza: id, forzar: true, rapido: mov.rapido, salioCon: mov.pieza }))
    );
  }
  if (!mov.esDeshacer && !app.rearmando) {
    app.registro.push({ accion: mov.accion, pieza: mov.pieza });
  }
  if (mov.deGuia && app.guia) {
    app.guia.indice++;
    if (app.guia.indice >= app.guia.piezas.length) {
      app.guia.terminada = true;
    }
  }
  const terminoGuia = app.guia && app.guia.terminada && mov.deGuia;
  if (app.guia) {
    mostrarReproductor();
  }
  if (!app.cola.length || !mov.rapido) {
    actualizarTodo();
  } else {
    actualizarContador();
  }
  if ((!app.cola.length && !app.guia && app.pieza) || terminoGuia) {
    enfocarPieza(app.pieza);
  }
}

// --- 1. La cola de movimientos -------------------------------------------------

/** "Rearmar" da varias vueltas: si alguna pieza no pudo entrar, se intenta otra vez. */
function seguirRearmando() {
  const pendientes = piezasFuera();
  app.rearmando--;
  if (pendientes.length) {
    // En la última vuelta entran a la fuerza.
    pendientes.forEach(id => app.cola.push({ accion: 'montar', pieza: id, rapido: true, forzar: !app.rearmando }));
  } else {
    app.rearmando = 0;
    app.historial.length = 0;
    app.registro = [];
    actualizarTodo();
  }
}

/** Empieza el siguiente movimiento, si toca. */
function tomarDeLaCola() {
  if (!app.movimiento && !app.cola.length && app.rearmando) {
    seguirRearmando();
  }

  const guiaDetenida = app.guia && (app.guia.esperaDesconectar || app.enPausa);
  if (app.movimiento || !app.cola.length || guiaDetenida) {
    return;
  }

  const siguiente = app.cola.shift();
  if (iniciarMovimiento(siguiente)) {
    app.movimiento = siguiente;
    if (siguiente.deGuia) {
      abrirPieza(siguiente.pieza);
    } else if (!siguiente.rapido) {
      const verbo = siguiente.accion === 'montar' ? 'Montando: ' : 'Quitando: ';
      avisar(verbo + piezaPorId[siguiente.pieza].nombre);
    }
    if (app.guia) {
      mostrarReproductor();
    } else {
      mostrarBotones();
      actualizarHerramientas();
    }
    ultimoPaso = -1;
  } else if (!app.cola.length) {
    actualizarTodo();
  }
}

// --- 2. El movimiento en curso ---------------------------------------------------

/** Último paso que se mostró. */
let ultimoPaso = -1;

/** Al salir de la guía, la pieza a medias regresa por donde iba. */
function regresarMovimiento(mov, segundos) {
  mov.avance -= segundos / 0.45;
  if (mov.avance > 0) {
    return;
  }
  mov.avance = 0;
  const foto = app.fotos.pop();
  app.movimiento = null;
  if (foto) {
    restaurarFoto(foto);
  }
  cerrarGuia();
  actualizarTodo();
}

/** Suma tiempo al movimiento. En paso a paso se detiene al final de cada paso. */
function sumarAvance(mov, segundos) {
  const esPaso = app.pasoAPaso && mov.deGuia;
  const limite = esPaso ? (mov.paso + 1) / mov.pasos : 1;
  mov.avance += (segundos / mov.duracion) * (mov.rapido ? 1 : app.velocidad);
  if (mov.avance >= limite) {
    mov.avance = limite;
    if (esPaso && !mov.continuo) {
      app.enPausa = true;
    }
  }
}

/**
 * Un movimiento tiene dos partes: los tornillos y el viaje.
 * Al quitar, primero salen los tornillos y luego viaja la pieza; al montar, al revés.
 * Regresa cuánto lleva del viaje, de 0 a 1.
 */
function repartirAvance(mov, estado) {
  const { avance } = mov;

  // El tramo de "avance" que va de inicio a fin, pasado a 0–1.
  const entre = (inicio, fin) => limitar((avance - inicio) / (fin - inicio), 0, 1);

  if (mov.accion === 'montar') {
    const parte = mov.endereza ? limitar(avance / 0.62, 0, 1) : avance;
    estado.tornillosFuera = 1 - limitar((parte - 0.7) / 0.3, 0, 1);
    return limitar(parte / 0.7, 0, 1);
  }

  // Algunas piezas traen sus propios tiempos en los datos.
  const propios = piezaPorId[mov.pieza].tiempos;
  if (propios) {
    estado.tornillosFuera = entre(...propios.tornillos);
    return entre(propios.salida, 1);
  }

  // Si tiene conectores, primero se desconectan, luego salen los tornillos y al final la pieza.
  if (tieneConectores(mov.pieza)) {
    const [, finCables, finTornillos] = tiemposDeSalida(mov.pieza);
    estado.tornillosFuera = entre(finCables, finTornillos);
    return entre(finTornillos, 1);
  }

  estado.tornillosFuera = entre(0, 0.3);
  return entre(0.3, 1);
}

/** Lugar y giro de la pieza en este momento, entre dos puntos de su recorrido. */
function puntoDelRecorrido(puntos, viaje) {
  const tramos = puntos.length - 1;
  const tramo = Math.min(tramos - 1, Math.floor(viaje * tramos));
  const parte = suavizar(limitar(viaje * tramos - tramo, 0, 1));
  const desde = puntos[tramo];
  const hasta = puntos[tramo + 1];
  return {
    posicion: desde.posicion.clone().lerp(hasta.posicion, parte),
    giro: [0, 1, 2].map(eje => desde.giro[eje] + (hasta.giro[eje] - desde.giro[eje]) * parte)
  };
}

/** Voltea o endereza el módulo donde va la pieza (el ICMP-X, para trabajar por abajo). */
function girarModulo(mov) {
  const sobreElModulo = modulo => ({ posicion: lugarEnModulo(mov.pieza, modulo), giro: estados[modulo].giro });

  if (mov.voltea) {
    const parte = suavizar(limitar(mov.avance * Math.min(mov.pasos, 5), 0, 1));
    estados[mov.voltea].giro = [180 * parte, 0, 0];
    if (parte < 1) {
      mov.ahora = sobreElModulo(mov.voltea);
    }
  }
  if (mov.endereza) {
    const parte = suavizar(limitar((mov.avance - 0.62) / 0.38, 0, 1));
    estados[mov.endereza].giro = [180 * (1 - parte), 0, 0];
    if (parte > 0) {
      mov.ahora = sobreElModulo(mov.endereza);
    }
  }
}

/** Actualiza la barra de avance y, si cambió el paso, su texto. */
function mostrarAvance(mov) {
  const barra = porId('segs').children[app.guia.indice];
  if (barra) {
    barra.style.setProperty('--p', (mov.avance * 100).toFixed(1) + '%');
  }
  const paso = pasoActual();
  if (paso !== ultimoPaso) {
    ultimoPaso = paso;
    if (app.pasoAPaso) {
      marcarPaso();
    } else {
      mostrarReproductor();
    }
  }
}

/** Mueve un poquito la pieza que va saliendo o entrando. */
function avanzarMovimiento(segundos) {
  if (app.movimiento.deRegreso) {
    regresarMovimiento(app.movimiento, segundos);
  } else if (!app.enPausa) {
    sumarAvance(app.movimiento, segundos);
  }

  // Al regresar pudo haber terminado.
  const mov = app.movimiento;
  if (!mov) {
    return;
  }
  const viaje = repartirAvance(mov, estados[mov.pieza]);
  mov.ahora = puntoDelRecorrido(mov.puntos, viaje);
  app.sombrasPendientes = 2;
  girarModulo(mov);
  if (app.guia && mov.deGuia) {
    mostrarAvance(mov);
  }
  if (mov.avance >= 1 && !app.enPausa && !mov.deRegreso) {
    terminarMovimiento();
  }
}

// --- 3. El lugar de cada pieza -----------------------------------------------------

/** ¿Es la pieza que se está moviendo? */
const seMueve = id => !!app.movimiento && app.movimiento.pieza === id;

/** Pone cada pieza donde dice su estado. */
function colocarPiezas() {
  PIEZAS.forEach(({ id }) => {
    const estado = estados[id];
    if (seMueve(id) && app.movimiento.ahora) {
      colocarPieza(id, app.movimiento.ahora.posicion, app.movimiento.ahora.giro);
    } else if (estado.donde !== 'montada') {
      colocarPieza(id, estado.posicion, estado.giro);
    }
  });

  // Las que van montadas copian el lugar de su módulo. Se repite porque un módulo puede ir sobre otro.
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    PIEZAS.forEach(({ id }) => {
      const estado = estados[id];
      if (estado.donde !== 'montada' || seMueve(id)) {
        return;
      }
      modelos[id].position.copy(modelos[estado.enModulo].position);
      modelos[id].quaternion.copy(modelos[estado.enModulo].quaternion);
      estado.posicion.copy(estados[estado.enModulo].posicion);
      estado.tornillosFuera = 0;
    });
  }
}

// --- 4. Qué se ve ------------------------------------------------------------------

/** ¿Se ve esta pieza? */
function seVe(id) {
  const estado = estados[id];
  if (seMueve(id)) {
    return true;
  }
  if (vista.only && app.pieza) {
    // "Solo esta": la elegida y lo que lleva montado.
    const vaEnLaElegida =
      moduloDe[id] === app.pieza && (estado.enModulo === app.pieza || (estaMontada(id) && estaMontada(app.pieza)));
    return id === app.pieza || vaEnLaElegida;
  }
  return !(vista.hide && estado.donde !== 'dentro' && id !== app.pieza);
}

/** ¿Se ve su número del manual? Solo en las piezas que ya se pueden quitar. */
function seVeNumero(id) {
  const { donde } = estados[id];
  const hayAlgoAbierto = app.guia || (vista.only && app.pieza) || app.conector || (app.codigo && !app.pieza);
  return (
    vista.nums &&
    estaAbierta(id) &&
    !hayAlgoAbierto &&
    donde !== 'montada' &&
    (donde === 'fuera' || !estorban(id).length)
  );
}

/** Muestra u oculta piezas y números, saca los tornillos y gira los ventiladores. */
function mostrarPiezas(ahora, segundos) {
  chasis.visible = !(vista.only && app.pieza);

  PIEZAS.forEach(({ id }) => {
    const modelo = modelos[id];
    const { tornillosFuera } = estados[id];
    const { letrero, tornillos } = modelo.userData;
    modelo.visible = seVe(id);
    if (letrero) {
      letrero.visible = seVeNumero(id);
    }
    tornillos.forEach(tornillo => {
      const { lugar, eje, giratorio } = tornillo.userData;
      tornillo.position.copy(lugar).addScaledVector(eje, 0.42 * tornillosFuera);
      giratorio.rotation.y = tornillosFuera * 16;
    });
  });

  if (sinAnimacion) {
    return;
  }

  // Los ventiladores giran mientras están puestos.
  aspas.forEach(ventilador => {
    if (estaMontada(ventilador.pieza)) {
      ventilador.aspas.rotation.z += segundos * 9;
    }
  });

  // Los tornillos de la pieza elegida laten.
  if (app.pieza && !app.conector) {
    Object.values(modelos[app.pieza].userData.matTornillos || {}).forEach(material => {
      material.emissiveIntensity = 0.75 + 0.5 * Math.sin(ahora / 220);
    });
  }
}

// --- 5. La cámara -------------------------------------------------------------------

/** Sigue el viaje de la cámara y centra la vista en lo que dejan libre los paneles. */
function moverCamara(ahora, segundos) {
  const { vuelo } = app;
  if (vuelo) {
    vuelo.avance = sinAnimacion ? 1 : Math.min(1, vuelo.avance + segundos / 0.85);
    const parte = acelerarFrenar(vuelo.avance);
    const lugar = new THREE.Spherical(
      vuelo.desde.radius + (vuelo.hasta.radius - vuelo.desde.radius) * parte,
      vuelo.desde.phi + (vuelo.hasta.phi - vuelo.desde.phi) * parte,
      vuelo.desde.theta + vuelo.vuelta * parte
    );
    controles.target.lerpVectors(vuelo.miraDesde, vuelo.miraHasta, parte);
    camara.position.setFromSpherical(lugar).add(controles.target);
    if (vuelo.avance >= 1) {
      app.vuelo = null;
    }
    app.ultimaActividad = ahora;
  }

  const [derecha, abajo, izquierda] = espacioOcupado();
  const falta = Math.abs((derecha - izquierda) / 2 - app.corrimiento[0]) + Math.abs(abajo / 2 - app.corrimiento[1]);
  if (falta > 0.5) {
    desplazarVista(false);
    app.ultimaActividad = ahora;
  }
  controles.update();
}

// --- 6. El dibujo --------------------------------------------------------------------

/** Para dibujar un cuadro sí y uno no cuando nada se mueve. */
let cuadroImpar = 0;

/** Pinta la imagen y gira el cubo de vistas igual que la cámara. */
function dibujar(ahora) {
  // Las sombras solo se recalculan cuando algo se mueve.
  if (app.sombrasPendientes > 0) {
    renderizador.shadowMap.needsUpdate = true;
    app.sombrasPendientes--;
  }

  // Si no pasa nada, se dibuja un cuadro sí y uno no, para gastar menos batería.
  cuadroImpar ^= 1;
  const enReposo = !app.movimiento && !app.toque && !app.sombrasPendientes && ahora - app.ultimaActividad > 1500;
  if (enReposo && cuadroImpar) {
    return;
  }

  const m = camara.matrixWorldInverse.elements;
  const giro = [m[0], -m[1], m[2], 0, -m[4], m[5], -m[6], 0, m[8], -m[9], m[10], 0, 0, 0, 0, 1];
  cubo.style.transform = `matrix3d(${giro.map(valor => valor.toFixed(5)).join()})`;
  renderizador.render(escena, camara);
}

// --- El ciclo --------------------------------------------------------------------------

/** Se repite en cada cuadro. El navegador le da la hora en milisegundos. */
export function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  // Nunca menos de 0: en equipos lentos el primer cuadro puede traer una hora anterior a la del arranque.
  const segundos = limitar((ahora - app.ultimoCuadro) / 1000, 0, 0.05);
  app.ultimoCuadro = ahora;

  tomarDeLaCola();
  if (app.movimiento) {
    avanzarMovimiento(segundos);
  }
  colocarPiezas();
  actualizarCables();
  mostrarPiezas(ahora, segundos);
  moverCamara(ahora, segundos);
  dibujar(ahora);
}
