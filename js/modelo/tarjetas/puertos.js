/*
  Puertos y conectores especiales (red, HDMI, USB, BNC, luces, sensores...) y
  los paneles del frente del ICMP-X y del cinema controller.
*/

import { ESCALA, vector } from '../medidas.js';
import { dibujarTextura } from '../texturas.js';
import { materiales, materialEstandar } from '../materiales.js';
import { caja, cilindro } from '../geometria.js';
import { matConector } from './tipos-conector.js';
import { MARCOS } from './marcos.js';
import { datosDeTarjeta } from './dibujo.js';

/**
 * Dibuja un puerto o conector especial. El tipo decide la forma.
 * Aquí x = arriba, z = derecha, y = hacia afuera.
 */
export function dibujarPuerto(g, conector) {
  const [x0, x1, z0, z1] = conector.caja;
  const y = conector.altura;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const ancho = z1 - z0;
  const alto = x1 - x0;
  const bloque = (a, b, y0, y1, d, e, m) => caja(g, a, b, y0, y1, d, e, m);
  const metal = materiales.acero;
  const negro = materiales.chip;
  const jackRed = (a, b, up) => {
    bloque(a, b, y - 12, y + 1.2, z0, z1, metal);
    const p = (b - a) * 0.16;
    const q = ancho * 0.17;
    bloque(a + p, b - p, y + 1.2, y + 1.4, z0 + q, z1 - q, negro);
    const t = up ? b - p : a + p;
    bloque(
      Math.min(t, t + (up ? 2 : -2)),
      Math.max(t, t + (up ? 2 : -2)),
      y + 1.2,
      y + 1.4,
      cz - ancho * 0.16,
      cz + ancho * 0.16,
      negro
    );
    const e = up ? a + p : b - p;
    for (let i = 0; i < 8; i++) {
      bloque(
        up ? e : e - 2.4,
        up ? e + 2.4 : e,
        y + 1.4,
        y + 1.6,
        cz - ancho * 0.27 + i * ancho * 0.077 - 0.3,
        cz - ancho * 0.27 + i * ancho * 0.077 + 0.3,
        materiales.oro
      );
    }
    if (conector.esRed) {
      [z0 + ancho * 0.1, z1 - ancho * 0.1].forEach((z, i) =>
        bloque(
          up ? b - p * 0.9 : a + p * 0.2,
          up ? b - p * 0.2 : a + p * 0.9,
          y + 1.2,
          y + 1.5,
          z - 1.1,
          z + 1.1,
          i ? materiales.ledVerde : materiales.wO
        )
      );
    }
  };
  const usb = (a, b, m) => {
    bloque(a, b, y - 10, y + 1.2, z0, z1, metal);
    bloque(a + 0.7, b - 0.7, y + 1.2, y + 1.35, z0 + 0.8, z1 - 0.8, negro);
    bloque(a + (b - a) * 0.52, b - 1.1, y + 1.35, y + 1.6, z0 + 1.6, z1 - 1.6, m);
  };

  switch (conector.tipo) {
    case 'RJ2':
      jackRed(cx + 0.3, x1, true);
      jackRed(x0, cx - 0.3, false);
      break;
    case 'RJ1':
      jackRed(x0, x1, false);
      break;
    case 'BNC':
      cilindro(g, 7.3, 2.6, 'y', cx, y + 1, cz, metal, 6);
      cilindro(g, 5.2, 12, 'y', cx, y + 6.6, cz, materiales.niquel, 24);
      cilindro(g, 3.9, 0.3, 'y', cx, y + 12.7, cz, negro, 20);
      cilindro(g, 0.8, 1, 'y', cx, y + 12.9, cz, materiales.oro, 10);
      [-1, 1].forEach(s => cilindro(g, 1.1, 2, 'x', cx + s * 5.8, y + 9.5, cz, materiales.niquel, 10));
      break;
    case 'HDMI': {
      const a = ancho * 0.11;
      bloque(x0 + alto * 0.34, x1, y - 10, y + 1.2, z0, z1, metal);
      bloque(x0, x0 + alto * 0.36, y - 10, y + 1.2, z0 + a, z1 - a, metal);
      bloque(x0 + alto * 0.42, x1 - 0.8, y + 1.2, y + 1.4, z0 + 0.9, z1 - 0.9, negro);
      bloque(x0 + 0.9, x0 + alto * 0.44, y + 1.2, y + 1.4, z0 + a + 0.8, z1 - a - 0.8, negro);
      bloque(cx - 0.1, cx + 0.9, y + 1.4, y + 1.6, z0 + ancho * 0.18, z1 - ancho * 0.18, materiales.oro);
      break;
    }
    case 'USB1':
      usb(x0, x1, materiales.plasticoBlanco);
      break;
    case 'USB2': {
      const g2 = alto * 0.42;
      const m = conector.color === 'blu' ? materiales.fusibleAzul : materiales.plasticoBlanco;
      usb(x1 - g2, x1, m);
      usb(x0, x0 + g2, m);
      break;
    }
    case 'DB15': {
      const q = ancho * 0.17;
      bloque(x0, x1, y - 8, y + 1.4, z0 + q * 0.9, z1 - q * 0.9, metal);
      bloque(x0 + 0.9, x1 - 0.9, y + 1.4, y + 3.6, z0 + q * 1.1, z1 - q * 1.1, metal);
      bloque(x0 + 1.7, x1 - 1.7, y + 3.6, y + 3.8, z0 + q * 1.25, z1 - q * 1.25, negro);
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 8 - r; i++) {
          cilindro(
            g,
            0.55,
            0.3,
            'y',
            cx + (r ? -1.5 : 1.5),
            y + 3.9,
            cz - ancho * 0.23 + i * ancho * 0.066 + (r ? ancho * 0.033 : 0),
            materiales.oro,
            8
          );
        }
      }
      [z0 + q * 0.45, z1 - q * 0.45].forEach(z => {
        cilindro(g, 2.8, 4.5, 'y', cx, y + 2.2, z, metal, 6);
        cilindro(g, 1.3, 0.3, 'y', cx, y + 4.6, z, negro, 10);
      });
      break;
    }
    case 'LEDS': {
      if (conector.sinDibujo) {
        break;
      }
      if (conector.enFila) {
        bloque(x0, x1, y - 1, y + 0.1, z0, z1, negro);
        for (let i = 0; i < conector.pines; i++) {
          const z = z0 + ancho * (0.1 + i * 0.22);
          bloque(
            cx - 1.3,
            cx + 1.3,
            y + 0.1,
            y + 0.7,
            z - 2.2,
            z + 2.2,
            i ? materiales.ledVerde : materiales.ledAmarillo
          );
        }
        break;
      }
      for (let i = 0; i < conector.pines; i++) {
        cilindro(g, 1.5, 1, 'y', x1 - alto * (0.24 + i * 0.52), y + 0.5, cz, materiales.ledVerde, 14);
      }
      break;
    }
    case 'BTN':
      cilindro(g, 3.1, 3.2, 'y', x0 + 3.3, y + 1.6, cz, metal, 22);
      cilindro(g, 2.3, 0.3, 'y', x0 + 3.3, y + 3.3, cz, materiales.niquel, 20);
      cilindro(
        g,
        1.3,
        0.8,
        'y',
        x1 - 1.3,
        y + 0.4,
        cz,
        conector.id === 'LLAVE' ? materiales.plasticoRojo : materiales.ledVerde,
        12
      );
      break;
    case 'RST':
      cilindro(g, 1.5, 0.4, 'y', cx, y + 0.1, cz, negro, 14);
      break;
    case 'FIN':
      for (let z = z0 + 0.6; z < z1; z += 1.9) {
        if (conector.muesca && Math.abs(z - conector.muesca) < 1.6) {
          continue;
        }
        bloque(x0, x1, y, y + 0.12, z - 0.6, z + 0.6, materiales.oro);
        bloque(x0, x1, y - 1.95, y - 1.82, z - 0.6, z + 0.6, materiales.oro);
      }
      (conector.muesca
        ? [
            [z0, conector.muesca - 1],
            [conector.muesca + 1, z1]
          ]
        : [[z0, z1]]
      ).forEach(([a, e]) => bloque(x0 - 0.4, x1, y - 1.8, y - 0.02, a, e, materiales.reversoTarjeta));
      break;
    case 'PCIE':
      bloque(x0, x1, y, y + 11, z0, z1, materiales.negro);
      bloque(cx - 1.2, cx + 1.2, y + 11, y + 11.1, z0 + 2, z1 - 2, materiales.metalOscuro);
      bloque(cx - 3, cx + 3, y + 11, y + 11.3, z0 + (z1 - z0) * 0.24, z0 + (z1 - z0) * 0.24 + 1.6, materiales.negro);
      for (let z = z0 + 3; z < z1 - 2; z += 2.4) {
        [-1.5, 1.5].forEach(s =>
          bloque(cx + s - 0.35, cx + s + 0.35, y + 11, y + 11.15, z - 0.5, z + 0.5, materiales.oro)
        );
      }
      break;
    case 'SATA':
      if (!conector.direccion) {
        bloque(x0, x1, y, y + 8, z0, z1, materiales.negro);
        bloque(cx - 1.3, cx + 1.3, y + 8, y + 8.1, z0 + 3, z1 - 3, materiales.metalOscuro);
        bloque(cx - 3, cx - 1.3, y + 8, y + 8.1, z1 - 4.5, z1 - 3, materiales.metalOscuro);
      } else {
        bloque(x0, x1, y, y + 9, z0, z1, materiales.negro);
        bloque(x1, x1 + 0.1, y + 3, y + 5.5, z0 + 2.5, z1 - 2.5, materiales.metalOscuro);
      }
      break;
    case 'B2B':
      bloque(x0, x1, y, y + 6, z0, z1, materiales.negro);
      bloque(cx - 0.7, cx + 0.7, y + 6, y + 6.1, z0 + 1.5, z1 - 1.5, materiales.oro);
      break;
    case 'LEN':
      bloque(x0, x1, y, y + 3, z0, z1, materiales.negro);
      bloque(x0 + 2, x1 - 2, y + 3, y + 7, z0 + 1.5, z1 - 1.5, materiales.laton);
      for (let i = 0; i < 7; i++) {
        cilindro(g, 1, 1.5, 'y', x0 + alto * (0.16 + i * 0.113), y + 7.6, cz, materiales.metalOscuro, 8);
      }
      break;
    case 'NTC':
      cilindro(g, 3.6, 1, 'y', cx - 2, y + 0.6, cz, materiales.laton, 16);
      cilindro(g, 2, 1.4, 'y', cx - 2, y + 1.7, cz, materiales.acero, 6);
      cilindro(g, 1.5, 7, 'x', cx + 3.5, y + 1.7, cz, materiales.negro, 12);
      break;
    case 'SEN':
      bloque(x0, x1, y, y + 1.5, z0, z1, materiales.circuito);
      bloque(cx - 4, cx + 4, y + 1.5, y + 5, z0 + 1, z0 + 5, materiales.plasticoBlanco);
      bloque(x1 - 4, x1 - 1, y + 1.5, y + 4, cz - 1, cz + 3, materiales.negro);
      break;
    case 'SW':
      bloque(x0, x1, y, y + 5, z0, z1, materiales.negro);
      bloque(cx - 1.5, cx + 1.5, y + 5, y + 6.5, cz - 1.2, cz + 1.2, materiales.plasticoBlanco);
      [x0 + 1.8, x1 - 1.8].forEach(x => cilindro(g, 0.9, 0.4, 'y', x, y + 5.1, cz, materiales.acero, 10));
      break;
    case 'TSW':
      cilindro(g, 6, 4, 'y', cx, y + 2, cz, materiales.aluminio, 22);
      cilindro(g, 4, 1.6, 'y', cx, y + 4.8, cz, materiales.chip, 18);
      [-1, 1].forEach(q =>
        bloque(cx + q * 2.6 - 0.8, cx + q * 2.6 + 0.8, y + 5.5, y + 9, cz - 0.3, cz + 0.3, materiales.estano)
      );
      break;
    case 'HDC':
      bloque(x0, x1, y, y + 3, z0, z1, materiales.negro);
      for (let x = x0 + 1.5; x < x1 - 1; x += 1.8) {
        bloque(x - 0.4, x + 0.4, y + 3, y + 3.2, z0 + 2, z1 - 2, materiales.oro);
      }
      break;
    case 'IC':
      bloque(x0, x1, y, y + 1.5, z0, z1, materiales.chip);
      break;
    case 'PADS':
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 2; j++) {
          cilindro(
            g,
            1.3,
            0.3,
            'y',
            x0 + alto * (0.25 + j * 0.5),
            y + 0.15,
            z0 + ancho * (0.2 + i * 0.3),
            materiales.estano,
            14
          );
        }
      }
      break;
    case 'SIM':
      bloque(x0, x1, y, y + 0.6, z0, z1, negro);
      break;
    case 'SD':
      bloque(x0, x1, y, y + 1.9, z0, z1, materiales.estano);
      bloque(x0 + 2, x1 - 2, y + 1.9, y + 2, z0 + 4, z0 + 7, negro);
      bloque(x0 + 3, x1 - 3, y + 0.3, y + 1.5, z1, z1 + 2.6, negro);
      break;
    case 'RJV':
      bloque(x0, x1, y, y + 13, z0, z1, materiales.estano);
      bloque(x1 - 0.1, x1 + 0.2, y + 2, y + 11, z0 + 2.5, z1 - 2.5, negro);
      break;
    case 'USBV':
      bloque(x0, x1, y, y + 7, z0, z1, materiales.estano);
      bloque(x1 - 0.1, x1 + 0.2, y + 1, y + 6, z0 + 1, z1 - 1, materiales.plasticoBlanco);
      break;
    case 'FFC': {
      const s = conector.direccion && conector.direccion[0] < 0 ? 1 : -1;
      const a = s > 0 ? x0 : x1 - alto * 0.45;
      const m = matConector(conector.color);
      bloque(x0, x1, y, y + 2.6, z0 + 1, z1 - 1, materiales.plasticoBlanco);
      bloque(a, a + alto * 0.45, y, y + 3.8, z0, z1, m);
      for (let z = z0 + 2; z < z1 - 1.5; z += 1) {
        bloque(s > 0 ? x1 : x0 - 0.8, s > 0 ? x1 + 0.8 : x0, y, y + 0.3, z - 0.2, z + 0.2, materiales.estano);
      }
      break;
    }
    case 'SWS':
      [0.14, 0.5, 0.86].forEach(u => {
        const z = z0 + ancho * u;
        bloque(x0, x1, y, y + 6, z - 3.2, z + 3.2, matConector('wht'));
        bloque(x0 + 1, x1 - 1, y + 6, y + 6.1, z - 2.2, z + 2.2, negro);
        [-1, 1].forEach(s =>
          bloque(cx + s * 1 - 0.35, cx + s * 1 + 0.35, y + 6, y + 6.4, z - 0.35, z + 0.35, materiales.oro)
        );
      });
      break;

    case 'FAST': {
      const n = conector.pines;
      const D = conector.direccion;

      if (!D) {
        for (let i = 0; i < n; i++) {
          const x = n > 1 ? x0 + alto * (0.25 + 0.5 * i) : cx;
          bloque(x - 3.2, x + 3.2, y, y + 8, cz - 0.4, cz + 0.4, materiales.estano);
        }
        if (n > 1) {
          bloque(x0, x1, y - 6, y + 0.6, z0, z1, materiales.negro);
        }
      } else {
        for (let i = 0; i < n; i++) {
          const x = x0 + alto * (0.2 + 0.6 * i);
          bloque(x0, x1, y, y + 3, D[1] > 0 ? z0 - 1 : z1 - 3, D[1] > 0 ? z0 + 3 : z1 + 1, materiales.plasticoBlanco);
          bloque(x - 0.4, x + 0.4, y + 6, y + 12.3, z0, z1, materiales.estano);
          bloque(
            x - 1.6,
            x + 1.6,
            y,
            y + 7,
            D[1] > 0 ? z0 - 1 : z1 - 3,
            D[1] > 0 ? z0 + 3 : z1 + 1,
            materiales.plasticoBlanco
          );
        }
      }

      break;
    }

    case 'PWR': {
      const n = conector.pines;
      const lng = alto > ancho;
      const L = lng ? alto : ancho;
      const s = L / n;
      bloque(x0, x1, y, y + 3, z0, z1, materiales.plasticoBlanco);
      for (let i = 0; i < n; i++) {
        const a = (lng ? x0 : z0) + i * s + 0.7;
        const b = a + s - 1.4;
        const on = !(conector.id === 'J4' && i === n - 1);
        lng
          ? bloque(a, b, y + 3, y + 12, z0 + 1.5, z1 - 1.5, on ? materiales.naranja : materiales.plasticoBlanco)
          : bloque(x0 + 1.5, x1 - 1.5, y + 3, y + 12, a, b, on ? materiales.naranja : materiales.plasticoBlanco);
        lng
          ? bloque(a + 1.5, b - 1.5, y + 12, y + 12.1, z0 + 3.5, z1 - 3.5, negro)
          : bloque(x0 + 3, x1 - 3, y + 12, y + 12.1, a + 1.5, b - 1.5, negro);
      }
      break;
    }
    case 'TERM':
      bloque(x0, x1, y, y + 13, z0, z1, materiales.verde);
      for (let i = 0; i < 3; i++) {
        const z = z0 + (ancho * (i + 0.5)) / 3;
        cilindro(g, ancho * 0.13, 0.6, 'y', x0 + alto * 0.62, y + 13.2, z, metal, 18);
        bloque(
          x0 + alto * 0.62 - 0.4,
          x0 + alto * 0.62 + 0.4,
          y + 13.5,
          y + 13.6,
          z - ancho * 0.1,
          z + ancho * 0.1,
          negro
        );
        bloque(x0 - 0.1, x0 + 0.1, y + 3, y + 9, z - ancho * 0.12, z + ancho * 0.12, negro);
      }
      break;
  }
}

/** Panel del frente con los nombres impresos sobre cada puerto. */
export function panelFrontal(g, id) {
  const marco = MARCOS[id];
  const tarjeta = datosDeTarjeta(id);
  const ancho = 1525;
  const alto = Math.round((ancho * marco.alto) / marco.ancho);
  const mm = ancho / marco.ancho;
  const placa = new THREE.Group();
  placa.applyMatrix4(marco.matriz);
  g.add(placa);
  const subtitulos = {
    AES: ['9-16', '1-8'],
    GPO: ['5-8', '1-4'],
    GPI: ['5-8', '1-4'],
    LAN: ['1', '2'],
    'LAN 2-3': ['2', '3'],
    'LAN 1': ['1', '']
  };
  const textura = dibujarTextura(ancho, alto, ctx => {
    ctx.fillStyle = '#24262b';
    ctx.fillRect(0, 0, ancho, alto);
    if (id === 'icmpx') {
      [
        [82, 154],
        [166, 236],
        [247, 317]
      ].forEach(([a, e], i) => {
        ctx.clearRect((a - 47) * mm, (200 - 130) * mm, (e - a) * mm, 24 * mm);
        ctx.fillStyle = '#eef0ee';
        ctx.fillRect((a - 47) * mm, (200 - 103.5) * mm, (e - a) * mm, 1 * mm);
        ctx.font = `700 ${4 * mm}px "Barlow Condensed",Arial,sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.textAlign = 'left';
        ctx.fillText('HDD-' + (i + 1), (a - 47) * mm, (200 - 130.8) * mm);
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${6 * mm}px "Barlow Condensed",Arial,sans-serif`;
      ctx.fillText('ICMP-X', 14 * mm, 24 * mm);
    }
    tarjeta.conectores.forEach(conector => {
      if (!conector.letrero) {
        return;
      }
      const a = conector.zona[0] * ancho;
      const y = conector.zona[1] * alto;
      const w = (conector.zona[2] - conector.zona[0]) * ancho;
      const h = (conector.zona[3] - conector.zona[1]) * alto;
      const fs = (conector.id === 'RESET' ? 3.1 : 3.7) * mm;
      ctx.font = `700 ${fs}px "Barlow Condensed",Arial,sans-serif`;
      const tw = ctx.measureText(conector.letrero).width;
      const by = y - (subtitulos[conector.id] ? 8.2 : 6.5) * mm;
      const bw = Math.max(w, tw + 2 * mm);
      const cx = a + w / 2;
      ctx.fillStyle = '#eef0ee';
      ctx.fillRect(cx - bw / 2, by, bw, 0.9 * mm);
      ctx.fillRect(cx - bw / 2, by, tw + 2 * mm, 4.2 * mm);
      ctx.fillStyle = '#17181b';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(conector.letrero, cx - bw / 2 + 1 * mm, by + 2.3 * mm);
      const s = subtitulos[conector.id];
      if (s) {
        ctx.fillStyle = '#d9dbd8';
        ctx.font = `600 ${2.8 * mm}px "Barlow Condensed",Arial,sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(s[0], a, y - 1.9 * mm);
        ctx.textAlign = 'right';
        ctx.fillText(s[1], a + w, y + h + 2 * mm);
      }
    });
    if (id === 'icmpx') {
      ctx.fillStyle = '#d9dbd8';
      ctx.font = `600 ${2.5 * mm}px "Barlow Condensed",Arial,sans-serif`;
      ctx.textAlign = 'center';
      ['HDMI A', 'HDMI B', 'SDI A', 'SDI B'].forEach(id => {
        const conector = tarjeta.conectores.find(e => e.id === id);
        const X = conector.zona[2] * ancho + 4.5 * mm;
        const y = ((conector.zona[1] + conector.zona[3]) / 2) * alto;
        ctx.fillText('SYNC', X, y - 6 * mm);
        ctx.fillText('SEL', X, y + 7 * mm);
      });
      const l = tarjeta.conectores.find(e => e.id === 'LUCES');
      const X = ((l.zona[0] + l.zona[2]) / 2) * ancho;
      ctx.fillText('PWR/', X, l.zona[1] * alto - 4.6 * mm);
      ctx.fillText('ERROR', X, l.zona[1] * alto - 2 * mm);
      ctx.fillText('READY', X, l.zona[3] * alto + 2.5 * mm);
    }
  });
  const material = materialEstandar({ map: textura, roughness: 0.6, metalness: 0.15, alphaTest: 0.5 });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(marco.ancho * ESCALA, marco.alto * ESCALA), material);
  const centro = marco.aMilimetros(0.5, 0.5);
  malla.matrixAutoUpdate = false;
  malla.matrix
    .makeBasis(vector(0, 0, 1), vector(1, 0, 0), vector(0, 1, 0))
    .setPosition(centro[0] * ESCALA, 0.15 * ESCALA, centro[1] * ESCALA);
  placa.add(malla);
  if (id === 'icmpx') {
    ['HDMI A', 'HDMI B', 'SDI A', 'SDI B'].forEach(id => {
      const conector = tarjeta.conectores.find(e => e.id === id);
      const z = conector.caja[3] + 4.5;
      const x = (conector.caja[0] + conector.caja[1]) / 2;
      [2.4, -2.4].forEach((o, i) =>
        cilindro(placa, 1.3, 0.8, 'y', x + o, 0.4, z, i ? materiales.wO : materiales.ledVerde, 12)
      );
    });
  }
  tarjeta.conectores.forEach(conector => dibujarPuerto(placa, conector));
}
