/*
  Pinta la cara de cada tarjeta: pistas, puntos de soldadura y nombres impresos.
*/

import { TARJETAS, TARJETAS_INTERNAS } from '../../datos/tarjetas/index.js';
import { azar, dibujarTextura } from '../texturas.js';
import { MARCOS } from './marcos.js';

/** Tarjetas que se dibujan, incluidas las que no tienen ficha propia. */
const TARJETAS_DIBUJO = {
  ...TARJETAS_INTERNAS,
  ccB: {
    conectores: [],
    componentes: [
      [0.4, 0.28, 0.58, 0.52, 3, 'chip'],
      [0.12, 0.3, 0.22, 0.42, 2.4, 'chip'],
      [0.7, 0.24, 0.8, 0.38, 2.4, 'chip'],
      [0.24, 0.56, 0.32, 0.68, 2, 'chip'],
      [0.66, 0.56, 0.76, 0.7, 2.4, 'chip'],
      [0.86, 0.42, 0.94, 0.52, 2, 'chip'],
      [0.5, 0.66, 0.58, 0.76, 2, 'chip'],
      [0.84, 0.66, 0.92, 0.76, 4, 'coil']
    ],
    capacitores: [
      [0.3, 0.2, 0.014, 8, 'capS'],
      [0.34, 0.2, 0.014, 8, 'capS'],
      [0.92, 0.26, 0.014, 9, 'capS']
    ],
    pinesSueltos: [],
    tornillos: [
      [0.02, 0.03],
      [0.98, 0.03]
    ]
  },
  backplaneS: { conectores: [], componentes: [], capacitores: [], pinesSueltos: [], tornillos: [] }
};

/** Datos ya preparados, para no repetir la cuenta. */
const datosGuardados = {};

/** Componentes de una tarjeta y los conectores que van en su cara. */
export const datosDeTarjeta = id =>
  datosGuardados[id] ||
  (datosGuardados[id] = {
    ...(TARJETAS_DIBUJO[id] || TARJETAS[id]),
    conectores: Object.values(TARJETAS).flatMap(tarjeta =>
      tarjeta.conectores.filter(conector => conector.marco === id)
    ),
    chicos: TARJETAS[id] && TARJETAS[id].chicos
  });

/** Pinta la tarjeta: fondo, pistas, puntos de soldadura y contornos de los chips. */
export function texturaTarjeta(id) {
  const marco = MARCOS[id];
  const tarjeta = datosDeTarjeta(id);
  const ancho = marco.resolucion || (id === 'miniLsb' ? 1280 : /B$/.test(id) ? 1024 : 2048);
  const alto = Math.round((ancho * marco.alto) / marco.ancho);
  const enPixeles = (x, y, w, h) => [x * ancho, y * alto, w * ancho, h * alto];
  const mm = ancho / marco.ancho;
  return dibujarTextura(ancho, alto, ctx => {
    const degradado = ctx.createLinearGradient(0, 0, ancho, alto);
    degradado.addColorStop(0, marco.colores[0]);
    degradado.addColorStop(1, marco.colores[1]);
    ctx.fillStyle = degradado;
    ctx.fillRect(0, 0, ancho, alto);
    ctx.strokeStyle = 'rgba(120,215,150,.16)';
    ctx.lineCap = 'round';
    const area = marco.ancho * marco.alto;
    const pistas = Math.max(7, Math.min(150, area / 170));
    const puntos = Math.max(16, Math.min(420, area / 70));
    for (let i = 0; i < pistas; i++) {
      let a = azar() * ancho;
      let q = azar() * alto;
      const paralelas = 1 + ((azar() * (area < 4e3 ? 3 : 7)) | 0);
      const dx = azar() > 0.5 ? 1 : -1;
      const dy = azar() > 0.5 ? 1 : -1;
      const acostada = azar() > 0.5;
      const camino = [[a, q]];
      for (let j = 0; j < 3; j++) {
        const tramo = 20 + azar() * 150;
        if (j % 2) {
          a += dx * tramo * 0.35;
          q += dy * tramo * 0.35;
        } else if (acostada) {
          a += dx * tramo;
        } else {
          q += dy * tramo;
        }
        camino.push([a, q]);
      }
      ctx.lineWidth = mm * 0.22;
      for (let j = 0; j < paralelas; j++) {
        ctx.beginPath();
        camino.forEach((punto, k) => {
          const separacion = j * mm * 0.55;
          ctx[k ? 'lineTo' : 'moveTo'](punto[0] + (acostada ? 0 : separacion), punto[1] + (acostada ? separacion : 0));
        });
        ctx.stroke();
      }
    }
    for (let i = 0; i < puntos; i++) {
      ctx.fillStyle = 'rgba(222,196,110,.75)';
      ctx.beginPath();
      ctx.arc(azar() * ancho, azar() * alto, mm * 0.28, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(222,196,110,.8)';
    for (let q = mm * 1.2; q < ancho; q += mm * 2.2) {
      [mm * 0.9, alto - mm * 0.9].forEach(y => {
        ctx.beginPath();
        ctx.arc(q, y, mm * 0.3, 0, 7);
        ctx.fill();
      });
    }
    for (let q = mm * 1.2; q < alto; q += mm * 2.2) {
      [mm * 0.9, ancho - mm * 0.9].forEach(y => {
        ctx.beginPath();
        ctx.arc(y, q, mm * 0.3, 0, 7);
        ctx.fill();
      });
    }
    tarjeta.tornillos.forEach(punto => {
      ctx.fillStyle = '#d8c99a';
      ctx.beginPath();
      ctx.arc(punto[0] * ancho, punto[1] * alto, mm * 4, 0, 7);
      ctx.fill();
    });

    // Contactos alrededor de los chips.
    tarjeta.componentes.forEach(q => {
      if (!/chip|fpga|mos/.test(q[5])) {
        return;
      }
      const [a, y, w, h] = enPixeles(q[0], q[1], q[2] - q[0], q[3] - q[1]);
      ctx.fillStyle = '#c9ccc6';
      const contacto = mm * 1.1;
      for (let s = mm * 0.4; s < w; s += mm * 0.8) {
        ctx.fillRect(a + s, y - contacto, mm * 0.35, contacto);
        ctx.fillRect(a + s, y + h, mm * 0.35, contacto);
      }
      if (w > mm * 9 || h > mm * 9) {
        for (let s = mm * 0.4; s < h; s += mm * 0.8) {
          ctx.fillRect(a - contacto, y + s, contacto, mm * 0.35);
          ctx.fillRect(a + w, y + s, contacto, mm * 0.35);
        }
      }
    });
    tarjeta.conectores.forEach(conector => {
      const [a, y, w, h] = enPixeles(
        conector.zona[0],
        conector.zona[1],
        conector.zona[2] - conector.zona[0],
        conector.zona[3] - conector.zona[1]
      );
      ctx.strokeStyle = '#f3f6ef';
      ctx.lineWidth = mm * 0.28;
      ctx.strokeRect(a - mm * 0.6, y - mm * 0.6, w + mm * 1.2, h + mm * 1.2);
    });
  });
}

/** Busca dónde escribir el nombre de cada conector sin encimarlo con otro. */
export function escribirNombres(id) {
  const marco = MARCOS[id];
  const llevaNombre = conector =>
    !conector.sinDibujo && (!/^(icmp|stor|hdd|sec)/.test(id) || /^(J\d|SATA|JTAG|HDD|TAMPER)/.test(conector.id));
  const tarjeta = { ...datosDeTarjeta(id) };
  const puestos = [];
  const letra =
    id === 'storage' || id === 'secB'
      ? 2.6
      : id === 'hddBp'
        ? 3
        : id === 'lcb'
          ? 3.3
          : id === 'miniLsb'
            ? 3
            : /^plate/.test(id)
              ? 1.9
              : id === 'touchPcb' || id === 'lightSensor'
                ? 3.2
                : id === 'backplaneS'
                  ? 3.4
                  : 4;
  const ocupado = tarjeta.conectores.map(conector => [
    conector.zona[0] * marco.ancho,
    conector.zona[1] * marco.alto,
    conector.zona[2] * marco.ancho,
    conector.zona[3] * marco.alto
  ]);
  tarjeta.componentes.forEach(q => {
    if (q[4] > 1.9) {
      ocupado.push([q[0] * marco.ancho, q[1] * marco.alto, q[2] * marco.ancho, q[3] * marco.alto]);
    }
  });
  tarjeta.capacitores.forEach(q => {
    const r = q[2] * marco.ancho;
    ocupado.push([q[0] * marco.ancho - r, q[1] * marco.alto - r, q[0] * marco.ancho + r, q[1] * marco.alto + r]);
  });
  tarjeta.conectores.filter(llevaNombre).forEach(conector => {
    const x0 = conector.zona[0] * marco.ancho;
    const y0 = conector.zona[1] * marco.alto;
    const x1 = conector.zona[2] * marco.ancho;
    const y1 = conector.zona[3] * marco.alto;
    const largo = conector.id.length * letra * 0.62;
    const alto = letra * 0.95;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const margen = 1.3;
    const opciones = [];
    for (const parado of [0, 1]) {
      const w = (marco.giroTexto ? !parado : parado) ? alto : largo;
      const h = (marco.giroTexto ? !parado : parado) ? largo : alto;
      for (const corrido of [0, -0.3, 0.3]) {
        opciones.push(
          [cx + corrido * (x1 - x0), y0 - margen - h / 2, w, h, parado],
          [cx + corrido * (x1 - x0), y1 + margen + h / 2, w, h, parado],
          [x1 + margen + w / 2, cy + corrido * (y1 - y0), w, h, parado],
          [x0 - margen - w / 2, cy + corrido * (y1 - y0), w, h, parado]
        );
      }
    }
    let mejor = null;
    let menorCosto = 1e9;
    opciones.forEach((opcion, i) => {
      let costo = i * 0.05;
      const area = [
        opcion[0] - opcion[2] / 2,
        opcion[1] - opcion[3] / 2,
        opcion[0] + opcion[2] / 2,
        opcion[1] + opcion[3] / 2
      ];
      if (area[0] < 1) {
        costo += 40 * (1 - area[0]);
      }
      if (area[1] < 1) {
        costo += 40 * (1 - area[1]);
      }
      if (area[2] > marco.ancho - 1) {
        costo += 40 * (area[2] - marco.ancho + 1);
      }
      if (area[3] > marco.alto - 1) {
        costo += 40 * (area[3] - marco.alto + 1);
      }
      ocupado.concat(puestos.map(otro => otro.a)).forEach(q => {
        const w = Math.min(area[2], q[2]) - Math.max(area[0], q[0]);
        const h = Math.min(area[3], q[3]) - Math.max(area[1], q[1]);
        if (w > 0 && h > 0) {
          costo += w * h * 4;
        }
      });
      if (costo < menorCosto) {
        menorCosto = costo;
        mejor = { t: opcion, a: area };
      }
    });
    puestos.push({
      id: conector.id,
      x: mejor.t[0],
      y: mejor.t[1],
      v: mejor.t[4],
      a: mejor.a,
      s: letra,
      bad: menorCosto > 4
    });
  });
  return puestos;
}
