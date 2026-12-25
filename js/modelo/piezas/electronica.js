/*
  Cómo se dibuja cada pieza de "Electrónica".

  Cada función recibe el grupo vacío de la pieza (g) y le agrega sus formas.
  Las medidas son milímetros del proyector (ver modelo/medidas.js).
*/

import { TARJETAS } from '../../datos/tarjetas/index.js';
import { materiales } from '../materiales.js';
import {
  caja,
  cilindro,
  etiqueta,
  grupo,
  losa,
  placaEntre,
  placaLateral,
  rectangulo,
  rectanguloRedondo,
  tubo
} from '../geometria.js';
import { tornillos } from '../tornillos.js';
import { discoRaid } from '../accesorios.js';
import { MARCOS } from '../tarjetas/marcos.js';
import { panelFrontal } from '../tarjetas/puertos.js';
import { dibujarConector } from '../tarjetas/conectores.js';
import { dibujarTarjeta } from '../tarjetas/tarjeta.js';

export const electronica = {
  /** Tarjeta de control láser (LCB) · Laser Control Board */
  lcb(g) {
    dibujarTarjeta(g, 'lcb');
  },

  /** Tarjeta mini Light Source (miniLSB / control Peltier) · mini Light Source Board */
  miniLsb(g) {
    dibujarTarjeta(g, 'miniLsb');
  },

  /** Cables de datos de alta velocidad (9) · High-speed data cables */
  hsCables(g) {
    const col = [materiales.wB, materiales.wG, materiales.wR];
    const zc = [221, 189, 157];
    const from = [
      [104, 352, 228],
      [84, 262, 146],
      [62, 206, 214]
    ];

    for (let b = 0; b < 3; b++) {
      for (let j = 0; j < 3; j++) {
        const y = j === 2 ? 206 : 255 - j * 21;
        const s = from[b];
        const z = zc[b];
        if (j < 2) {
          caja(g, -58, -44, y - 4, y + 4, z - 13, z + 13, materiales.plasticoBlanco);
        } else {
          caja(g, -58, -44, y - 11, y + 11, z - 4, z + 4, materiales.plasticoBlanco);
        }
        tubo(
          g,
          [
            [-44, y, z],
            [-26, y + 6, z + j * 3],
            [-6, y + 26 + j * 8, z - 6 + b * 4],
            [s[0] * 0.5, Math.max(s[1], 250) + 18 + j * 9, (s[2] + z) / 2 + j * 6],
            [s[0] - 8, s[1] + 8 - j * 7, s[2] + j * 10]
          ],
          j < 2 ? 3.6 : 2.6,
          materiales.plasticoAbrazadera
        );
        const c = cilindro(
          g,
          8.5,
          24,
          'x',
          s[0] * 0.62,
          Math.max(s[1], 250) + 16 + j * 9,
          s[2] * 0.7 + z * 0.3 + j * 6,
          materiales.plasticoBlanco,
          18
        );
        c.rotation.z = -Math.PI / 2 + 0.35;
        cilindro(g, 5.4, 5, 'x', -34, y + 3, z + j * 2, col[b], 14);
      }
    }
  },

  /** Placa de la FMCB · FMCB partition plate */
  fmcbPlate(g) {
    caja(g, -284, -92, 284, 286, 45, 351, materiales.galvanizado);
    caja(g, -285, -283.4, 279, 290, 45, 351, materiales.galvanizado);
    [
      [46.6, 1],
      [349.4, 1]
    ].forEach(([z]) => caja(g, -284, -92, 277, 284, z - 1.4, z + 1.4, materiales.galvanizado));
    TARJETAS.fmcb.tornillos.forEach(q => {
      const p = MARCOS.fmcb.aMilimetros(...q);
      cilindro(g, 3.4, 6, 'y', p[0], 289.4, p[1], materiales.laton, 6);
    });
    etiqueta(g, materiales.codigoBarras, 40, 16, -240, 286.4, 346, '+y');
    tornillos(
      g,
      'corto',
      [
        [-262, 286, 52],
        [-120, 286, 52],
        [-262, 286, 344],
        [-120, 286, 344]
      ],
      [0, 1, 0]
    );
  },

  /** Tarjeta de control de ventiladores y motores (FMCB) · Fan and motor control board */
  fmcb(g) {
    dibujarTarjeta(g, 'fmcb');
  },

  /** Pantalla táctil (placa completa) · Touch display */
  touchDisplay(g) {
    placaLateral(
      g,
      rectangulo(45, 253, 356, 350),
      [[94, 268, 209, 346], { x: 235, y: 317, r: 5 }, { x: 70, y: 298, r: 5 }],
      2.5,
      -300,
      materiales.galvanizadoOscuro
    );
    placaEntre(
      g,
      rectangulo(56, 256, 346, 348),
      [
        [100, 272, 205, 342],
        { x: 262, y: 303, r: 15 },
        [222, 264, 238, 276],
        [246, 264, 262, 276],
        [270, 264, 286, 276],
        [294, 264, 310, 276],
        [318, 264, 334, 276],
        [294, 328, 310, 342],
        [318, 328, 334, 342]
      ],
      -297,
      -292,
      materiales.negro
    );
    for (let i = 0; i < 4; i++) {
      const q = grupo(g, [-294, 303, 262], [i * 45, 0, 0]);
      caja(q, -1.5, 1.5, -15, 15, -1, 1, materiales.negro);
    }
    [
      [60, 260],
      [60, 344],
      [342, 260],
      [342, 344],
      [214, 260],
      [214, 344]
    ].forEach(([z, y]) => cilindro(g, 3, 4, 'x', -290, y, z, materiales.acero, 8));
    tornillos(
      g,
      'corto',
      [
        [-302.5, 332, 50],
        [-302.5, 270, 50],
        [-302.5, 332, 351],
        [-302.5, 270, 351]
      ],
      [-1, 0, 0]
    );
  },

  /** Pantalla LCD · LCD screen */
  lcdPanel(g) {
    caja(g, -301, -293, 269, 345, 97, 206, materiales.negro);
    etiqueta(g, materiales.pantalla, 104, 70, -301.4, 307, 151.5, '-x');
    caja(g, -293, -291.6, 272, 342, 100, 203, materiales.acero);
    [
      [100, 307],
      [203, 290],
      [203, 324]
    ].forEach(([z, y]) => caja(g, -292, -287, y - 7, y + 7, z - 5, z + 5, materiales.acero));
    placaEntre(g, rectangulo(150, 262, 196, 276), [], -290.6, -290, materiales.naranja);
  },

  /** Tarjeta de la pantalla táctil · Touch display circuit board */
  touchPcb(g) {
    dibujarTarjeta(g, 'touchPcb');
  },

  /** Cinema controller · Cinema controller board */
  cinemaController(g) {
    caja(g, -306, -303, 204, 247, 47, 352, materiales.plasticoGris);
    panelFrontal(g, 'cinemaController');
    dibujarTarjeta(g, 'ccB');
    TARJETAS.cinemaController.conectores.filter(c => c.marco === 'ccF').forEach(c => dibujarConector(g, c));
    [56, 343].forEach(z => {
      cilindro(g, 9, 14, 'x', -313, 226, z, materiales.negro, 32);
      cilindro(g, 9.4, 3, 'x', -309, 226, z, materiales.metalOscuro, 32);
    });
    caja(g, -190, -150, 211, 214, 186, 226, materiales.metalOscuro);
    for (let i = 0; i < 7; i++) {
      caja(g, -190, -150, 214, 222, 187 + i * 6, 189 + i * 6, materiales.metalOscuro);
    }
    caja(g, -302, -276, 208, 221, 140, 151, materiales.acero);
    cilindro(g, 8, 2, 'y', -150, 209, 92, materiales.acero, 24);
    caja(g, -160, -140, 208, 212, 81, 84, materiales.negro);
    tornillos(
      g,
      'tornillo',
      [
        [-306, 214, 53],
        [-306, 214, 346]
      ],
      [-1, 0, 0]
    );
  },

  /** Pila CR1220 del cinema controller · Cinema controller battery */
  battery(g) {
    cilindro(g, 6.3, 2, 'y', -150, 211.4, 92, materiales.acero, 28);
    cilindro(g, 5, 0.4, 'y', -150, 212.6, 92, materiales.aluminio, 24);
  },

  /** Placa divisoria del tarjetero · Card cage partition plate */
  partition(g) {
    caja(g, -300, -82, 200.8, 203, 46, 351, materiales.aluminio);
    caja(g, -302, -300, 196, 206, 46, 351, materiales.aluminio);
    [
      [52, 1],
      [345, 1]
    ].forEach(([z]) => caja(g, -303, -300, 196, 208, z - 5, z + 5, materiales.aluminio));
    for (let i = 0; i < 5; i++) {
      caja(g, -280 + i * 40, -278 + i * 40, 203, 203.8, 60, 336, materiales.galvanizadoOscuro);
    }
    tornillos(
      g,
      'corto',
      [
        [-303, 202, 52],
        [-303, 202, 345]
      ],
      [-1, 0, 0]
    );
  },

  /** ICMP-X (servidor de medios integrado) · ICMP-X board */
  icmpx(g) {
    const F = materiales.plasticoGris;
    const alu = materiales.disipador;
    placaLateral(
      g,
      rectangulo(47, 95, 352, 200),
      [
        [82, 106, 154, 130],
        [166, 106, 236, 130],
        [247, 106, 317, 130]
      ],
      3,
      -303,
      F
    );
    panelFrontal(g, 'icmpx');

    // Tarjeta principal: contactos de la orilla, componentes arriba y el módulo de seguridad sellado.
    dibujarTarjeta(g, 'icmpB');
    TARJETAS.icmpx.conectores.filter(c => c.marco === 'icmpF').forEach(c => dibujarConector(g, c));
    losa(g, rectanguloRedondo(-297, 172, -135, 332, 9), [], 178.8, 190, materiales.aluminio);
    losa(g, rectanguloRedondo(-296.4, 172.6, -135.6, 331.4, 8.4), [], 190, 190.5, materiales.acero);
    caja(g, -162, -139, 190.5, 190.7, 176, 216, materiales.plasticoBlanco);
    caja(g, -294, -271, 190.5, 190.7, 288, 328, materiales.plasticoBlanco);

    // Por abajo: puertos del panel, disipador grande y tarjeta de video.
    [
      [103.9, 121.3],
      [123.4, 140.8],
      [143, 160.4],
      [271.7, 289]
    ].forEach(([a, e]) => caja(g, -302.8, -280, 151.6, 176.7, a, e, materiales.estano));
    caja(g, -302.8, -284, 161, 176.7, 300, 312.4, materiales.estano);
    [
      [209.8, 224.9],
      [236.1, 251.2]
    ].forEach(([a, e]) => caja(g, -302.8, -291, 170, 176.7, a, e, materiales.estano));
    [170.5, 189.5].forEach(z => caja(g, -302.8, -288, 162, 176.7, z - 6, z + 6, materiales.estano));
    [198.3, 222.5].forEach(z => caja(g, -302.8, -286, 136.3, 148.2, z - 6, z + 6, materiales.estano));
    dibujarTarjeta(g, 'icmpU');
    caja(g, -254, -139, 168.5, 174.5, 70, 330, alu);
    for (let i = 0; i < 17; i++) {
      const x = -252.5 + i * 6.95;
      caja(g, x, x + 1.5, 157, 168.5, 72, 328, alu);
    }
    [
      [-142, 76],
      [-246.7, 76],
      [-142, 284],
      [-246.7, 284],
      [-142, 326],
      [-246.7, 326]
    ].forEach(([x, z]) => {
      cilindro(g, 4, 5, 'y', x, 168.5, z, alu, 6);
      cilindro(g, 3.2, 17, 'y', x, 160.3, z, materiales.acero, 6);
    });
    dibujarTarjeta(g, 'icmpM');

    // Tercer poste largo, el que se queda.
    cilindro(g, 3.8, 76, 'y', -101, 138.7, 149, materiales.enfriadorCafe, 20);

    // Dos portapilas; el segundo ya trae la pila nueva.
    [84, 113.5].forEach(z => {
      cilindro(g, 14.5, 1.6, 'y', -114.5, 176, z, materiales.negro, 32);
      for (let i = 0; i < 9; i++) {
        const a = (-0.75 + i * 0.1875) * Math.PI + Math.PI;
        const c = [-114.5 + 13.4 * Math.cos(a), z + 13.4 * Math.sin(a)];
        const q = grupo(g, [c[0], 172.5, c[1]], [0, (-a * 180) / Math.PI, 0]);
        caja(q, -1, 1, -3.5, 3.5, -4.2, 4.2, materiales.negro);
      }
      caja(g, -128.5, -126, 164.5, 176, z - 2, z + 2, materiales.acero);
      caja(g, -128.5, -110, 164.4, 164.8, z - 1.6, z + 1.6, materiales.acero);
    });
    cilindro(g, 12.2, 6, 'y', -114.5, 170.6, 113.5, materiales.pila, 36);
    cilindro(g, 11.2, 1.6, 'y', -114.5, 166.8, 113.5, materiales.pila, 36);
    cilindro(g, 6, 0.3, 'y', -114.5, 175.1, 84, materiales.estano, 24);
    etiqueta(g, materiales.etiquetaAmarilla, 244, 6, -306.5, 99, 198, '-x');
    [56, 343].forEach(z => {
      cilindro(g, 10, 14, 'x', -313, 148, z, materiales.negro, 32);
      cilindro(g, 10.4, 3, 'x', -309, 148, z, materiales.metalOscuro, 32);
    });
    tornillos(
      g,
      'tornillo',
      [
        [-306, 192, 53],
        [-306, 192, 346],
        [-306, 103, 53],
        [-306, 103, 346]
      ],
      [-1, 0, 0]
    );
  },

  /** Tapa de las pilas del ICMP-X · ICMP-X battery cover */
  icmpCap(g) {
    [84, 113.5].forEach(z => {
      cilindro(g, 16, 15, 'y', -114.5, 168.3, z, materiales.negro, 36);
      cilindro(g, 10.5, 0.4, 'y', -114.5, 160.7, z, materiales.plasticoBlanco, 32);
      cilindro(g, 8, 0.42, 'y', -114.5, 160.65, z, materiales.blanco, 32);
    });
    caja(g, -122, -107, 161, 175.8, 92, 106, materiales.negro);
    [66.5, 131].forEach(z => caja(g, -118, -111, 159, 176, z - 1.5, z + 1.5, materiales.negro));

    // Los dos sellos que se rompen al abrirlo.
    [
      [64, -112],
      [133.5, -112]
    ].forEach(([z, x]) => caja(g, x - 5, x + 5, 168, 176.3, z - 0.4, z + 0.4, materiales.plasticoBlanco));
  },

  /** Pila CR2477N del ICMP-X · ICMP-X battery */
  icmpBattery(g) {
    cilindro(g, 12.2, 6, 'y', -114.5, 170.6, 84, materiales.pila, 36);
    cilindro(g, 11.2, 1.6, 'y', -114.5, 166.8, 84, materiales.pila, 36);
    cilindro(g, 8, 0.1, 'y', -114.5, 165.95, 84, materiales.acero, 32);
  },

  /** Controladora de discos del ICMP-X · ICMP-X storage controller board */
  icmpStorage(g) {
    dibujarTarjeta(g, 'storage');
    TARJETAS.icmpStorage.conectores
      .filter(c => c.sinDibujo && c.tipo === 'B2B')
      .forEach(() => {
        caja(g, -263, -257, 151.9, 170, 295, 315, materiales.negro);
        caja(g, -262, -258, 151.9, 156, 293, 317, materiales.metalOscuro);
      });
  },

  /** Placa de discos del ICMP-X · ICMP-X HDD plate, disk backplane and security board */
  icmpPlate(g) {
    // Charola, rieles de los lados y tres jaulas.
    losa(
      g,
      [
        [-303, 56],
        [-108, 56],
        [-108, 142],
        [-95, 146],
        [-95, 344],
        [-303, 344],
        [-303, 56]
      ],
      [],
      99,
      100.6,
      materiales.galvanizado
    );
    [
      [56, 1],
      [342.4, -1]
    ].forEach(([z, s]) => {
      caja(g, -300, -110, 100, 114, z, z + 1.6, materiales.galvanizado);
      caja(g, -300, -110, 112.5, 114, s > 0 ? z : z - 5, s > 0 ? z + 6.6 : z + 1.6, materiales.galvanizado);
    });
    [
      [78, 158],
      [162, 240],
      [243, 321]
    ].forEach(([a, e]) => {
      caja(g, -303, -190, 134, 135.4, a, e, materiales.acero);
      caja(g, -303, -190, 100.6, 134, a, a + 1.3, materiales.acero);
      caja(g, -303, -190, 100.6, 134, e - 1.3, e, materiales.acero);
      caja(g, -196, -190, 109, 121, a + 20, e - 20, materiales.negro);
    });
    dibujarTarjeta(g, 'hddBp');
    caja(g, -185.9, -170, 100.6, 102.2, 72, 326, materiales.galvanizado);
    caja(g, -185.9, -184.4, 100.6, 109, 72, 326, materiales.galvanizado);
    dibujarTarjeta(g, 'secB');
    TARJETAS.icmpPlate.conectores.filter(c => c.marco === 'secF').forEach(c => dibujarConector(g, c));
    [
      [-101, 325],
      [-101, 218]
    ].forEach(([x, z]) => {
      cilindro(g, 3.8, 68.3, 'y', x, 142.5, z, materiales.enfriadorCafe, 20);
      cilindro(g, 4.2, 5.8, 'y', x, 103.5, z, materiales.acero, 20);
    });

    // Abrazaderas que sujetan los cables rojos.
    [
      [-140, 236],
      [-140, 160]
    ].forEach(([x, z]) => {
      caja(g, x - 9, x + 9, 100.6, 101.6, z - 9, z + 9, materiales.plasticoBlanco);
      caja(g, x - 6, x + 6, 101.6, 111, z - 1.5, z + 1.5, materiales.plasticoBlanco);
    });
    tornillos(
      g,
      'corto',
      [
        [-294, 99, 86],
        [-294, 99, 162],
        [-294, 99, 240],
        [-294, 99, 316],
        [-101, 99, 325],
        [-101, 99, 218],
        [-101, 99, 149]
      ],
      [0, -1, 0]
    );
    tornillos(
      g,
      'corto',
      [
        [-101, 178.6, 325],
        [-101, 178.6, 218]
      ],
      [0, 1, 0]
    );
  },

  /** Disco 1 del ICMP-X · ICMP-X storage device 1 */
  disk1(g) {
    discoRaid(g, 82, 154);
  },

  /** Disco 2 del ICMP-X · ICMP-X storage device 2 */
  disk2(g) {
    discoRaid(g, 166, 236);
  },

  /** Disco 3 del ICMP-X · ICMP-X storage device 3 */
  disk3(g) {
    discoRaid(g, 247, 317);
  },

  /** Tarjeta de identificación del proyector · Projector ID card */
  idCard(g) {
    caja(g, -79, -76, 234, 252, 286, 312, materiales.negro);
    caja(g, -79.8, -79, 237, 249, 288, 304, materiales.laton);
    caja(g, -80, -79, 233, 253, 304, 310, materiales.metalOscuro);
    [238, 243, 248].forEach(y => caja(g, -80.2, -79.6, y - 0.4, y + 0.4, 289, 303, materiales.negro));
  },

  /** Backplane de señales · Signal backplane */
  backplane(g) {
    dibujarTarjeta(g, 'backplane');

    // Lado del compartimento sellado: nueve conectores de alta velocidad en un marco plateado.
    placaEntre(g, rectangulo(106, 176, 247, 285), [[113, 183, 240, 278]], -62, -55, materiales.aluminio);
    caja(g, -73.2, -63.8, 182, 279, 112, 241, materiales.metalOscuro);
    dibujarTarjeta(g, 'backplaneS');
  }
};
