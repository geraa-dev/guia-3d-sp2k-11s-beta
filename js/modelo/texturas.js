/*
  Dibujos que se pegan sobre las piezas (rejillas, etiquetas, circuitos).
  Se pintan aquí mismo con canvas: el proyecto no usa ninguna imagen de fuera.

  OJO: el orden importa. azar() da siempre la misma serie de números, así que
  si se cambia el orden de las texturas cambia el dibujo de los circuitos.
*/

/**
 * Crea una textura pintando en un canvas.
 * @param {number} ancho  en pixeles
 * @param {number} alto  en pixeles
 * @param {Function} pintar  recibe el pincel (ctx), el ancho y el alto
 * @param {boolean} llevaColor  false si la textura solo lleva datos
 */
export function dibujarTextura(ancho, alto, pintar, llevaColor = true) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  pintar(canvas.getContext('2d'), ancho, alto);
  const textura = new THREE.CanvasTexture(canvas);
  if (llevaColor) {
    textura.encoding = THREE.sRGBEncoding;
  }
  textura.anisotropy = 8;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

/** Semilla de azar(). */
let semilla = 7;

/** Números "al azar" que siempre salen iguales, para que el dibujo no cambie entre una visita y otra. */
export const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

/** Tarjeta genérica: fondo verde, pistas y chips. */
export const texTarjeta = dibujarTextura(256, 256, (ctx, ancho, alto) => {
  ctx.fillStyle = '#1f5a34';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.strokeStyle = '#3f8a55';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 70; i++) {
    ctx.beginPath();
    let px = azar() * ancho;
    let py = azar() * alto;
    ctx.moveTo(px, py);
    for (let k = 0; k < 3; k++) {
      if (azar() > 0.5) {
        px += (azar() - 0.5) * 90;
      } else {
        py += (azar() - 0.5) * 90;
      }
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const cw = 8 + azar() * 34;
    const chh = 8 + azar() * 26;
    const cx = azar() * (ancho - cw);
    const cy = azar() * (alto - chh);
    ctx.fillStyle = azar() > 0.2 ? '#141518' : '#c9c2b0';
    ctx.fillRect(cx, cy, cw, chh);
    ctx.fillStyle = '#b9b9b9';
    for (let p = 0; p < cw; p += 4) {
      ctx.fillRect(cx + p, cy - 2, 2, 2);
      ctx.fillRect(cx + p, cy + chh, 2, 2);
    }
  }
  ctx.fillStyle = '#e8e8e8';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(azar() * ancho, azar() * alto, 3, 1.5);
  }
});

/** Filtro de papel plegado. */
export const texFiltro = dibujarTextura(64, 64, (ctx, ancho, alto) => {
  ctx.fillStyle = '#e9e6dc';
  ctx.fillRect(0, 0, ancho, alto);
  for (let i = 0; i < 8; i++) {
    const g = ctx.createLinearGradient(i * 8, 0, i * 8 + 8, 0);
    g.addColorStop(0, '#c9c4b6');
    g.addColorStop(0.5, '#f6f4ee');
    g.addColorStop(1, '#bdb8aa');
    ctx.fillStyle = g;
    ctx.fillRect(i * 8, 0, 8, alto);
  }
});

/** Perilla rayada. */
export const texMoleteado = dibujarTextura(64, 8, (ctx, ancho, alto) => {
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#0d0d0e' : '#3a3b3e';
    ctx.fillRect(i * 4, 0, 4, alto);
  }
});

/** Lo que se ve en la pantalla táctil. */
export const texPantalla = dibujarTextura(320, 200, (ctx, ancho, alto) => {
  ctx.fillStyle = '#0d1b2a';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#1d3b5c';
  ctx.fillRect(0, 0, ancho, 28);
  ctx.fillStyle = '#cfe3ff';
  ctx.font = '600 15px sans-serif';
  ctx.fillText('Main · Status OK', 10, 19);
  const lab = ['Laser', 'Shutter', 'Macro', 'Test', 'Menu', 'Status'];
  lab.forEach((l, i) => {
    const cx = 12 + (i % 3) * 102;
    const cy = 42 + Math.floor(i / 3) * 76;
    ctx.fillStyle = i === 0 ? '#2f8f5b' : '#25476d';
    ctx.fillRect(cx, cy, 92, 64);
    ctx.fillStyle = '#fff';
    ctx.font = '600 14px sans-serif';
    ctx.fillText(l, cx + 10, cy + 38);
  });
});

/** Etiqueta con un texto. */
export function texEtiqueta(texto, fondo, color) {
  return dibujarTextura(128, 64, (ctx, ancho, alto) => {
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, ancho, alto);
    ctx.fillStyle = color;
    ctx.font = '700 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto, ancho / 2, alto / 2 + 2);
  });
}

/** Rejilla de hexágonos. */
export const texHexagonos = dibujarTextura(64, 64, (ctx, ancho, alto) => {
  ctx.clearRect(0, 0, ancho, alto);
  ctx.fillStyle = '#24262a';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.globalCompositeOperation = 'destination-out';
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(i * 16 + (j % 2) * 8, j * 16, 6.3, 0, 7);
      ctx.fill();
    }
  }
});

/** Rejilla de cuadros. */
export const texCuadros = dibujarTextura(64, 64, (ctx, ancho, alto) => {
  ctx.fillStyle = '#a7b0b5';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#17191b';
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(i * 16 + 2.5, j * 16 + 2.5, 11, 11);
    }
  }
});

/** Lámina color cobre con hoyos. */
export const texPuntos = dibujarTextura(128, 128, (ctx, ancho, alto) => {
  ctx.fillStyle = '#c08d79';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#1a1210';
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(16 + i * 32, 16 + j * 32, 11, 0, 7);
      ctx.fill();
    }
  }
});

/** Malla metálica fina. */
export const texMalla = dibujarTextura(32, 32, (ctx, ancho, alto) => {
  ctx.clearRect(0, 0, ancho, alto);
  ctx.strokeStyle = '#8d949a';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 8, 0);
    ctx.lineTo(i * 8 + 8, alto);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 8 + 8, 0);
    ctx.lineTo(i * 8, alto);
    ctx.stroke();
  }
});

/** Panal del radiador. */
export const texRadiador = dibujarTextura(64, 32, (ctx, ancho, alto) => {
  ctx.fillStyle = '#24201f';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#5a5452';
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(i * 4, 0, 1.4, alto);
  }
});

texRadiador.repeat.set(26, 1);

/** Tarjeta llena de componentes pequeños. */
export const texLcb = dibujarTextura(512, 256, (ctx, ancho, alto) => {
  ctx.fillStyle = '#2f7d55';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#d8dcd4';
  for (let i = 0; i < 420; i++) {
    ctx.fillRect(azar() * ancho, azar() * alto, 2 + azar() * 5, 1.6 + azar() * 3);
  }
  ctx.fillStyle = '#17181a';
  for (let i = 0; i < 120; i++) {
    ctx.fillRect(azar() * ancho, azar() * alto, 3 + azar() * 9, 3 + azar() * 7);
  }
  [
    [120, 70, 44],
    [250, 120, 58],
    [395, 60, 40],
    [70, 170, 30],
    [330, 190, 34]
  ].forEach(([a, b, c]) => {
    ctx.fillStyle = '#c9ccc6';
    ctx.fillRect(a - 3, b - 3, c + 6, c + 6);
    ctx.fillStyle = '#1b1c1f';
    ctx.fillRect(a, b, c, c);
  });
});

/** Código de barras. */
export const texCodigoBarras = dibujarTextura(256, 128, (ctx, ancho, alto) => {
  ctx.fillStyle = '#f1f1ed';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#1a1a1a';
  for (let r = 0; r < 3; r++) {
    let p = 14;
    while (p < 240) {
      const q = 1 + azar() * 4;
      ctx.fillRect(p, 16 + r * 36, q, 20);
      p += q + 1 + azar() * 4;
    }
  }
});

/** Etiqueta de torques de la entrada de corriente. */
export const texTorque = dibujarTextura(1024, 192, (ctx, ancho, alto) => {
  ctx.fillStyle = '#101113';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#dfe1e3';
  ctx.font = '700 26px sans-serif';
  ctx.fillText('MAINS', 580, 42);
  ctx.fillText('INPUT', 580, 72);
  ctx.fillStyle = '#8f9498';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(24, 24 + i * 14, 210, 5);
    ctx.fillRect(262, 24 + i * 14, 220, 5);
  }
  ctx.strokeStyle = '#dfe1e3';
  ctx.fillStyle = '#dfe1e3';
  ctx.lineWidth = 2;
  ctx.font = '600 11px sans-serif';
  [
    [670, 'SIN UPS'],
    [780, 'CON UPS'],
    [890, 'TORQUE']
  ].forEach(([a, t], i) => {
    ctx.strokeRect(a, 20, i === 2 ? 100 : 104, 150);
    ctx.fillText(t, a + 8, 36);
    if (i < 2) {
      for (let q = 0; q < 6; q++) {
        ctx.beginPath();
        ctx.arc(a + 12 + q * 16, 62, 6, 0, 7);
        ctx.stroke();
      }
    } else {
      ctx.fillText('RED 1.2 Nm', a + 8, 74);
      ctx.fillText('UPS 0.5 Nm', a + 8, 120);
    }
  });
});

/** Etiqueta de datos del proyector. */
export const texDatos = dibujarTextura(256, 768, (ctx, ancho, alto) => {
  ctx.fillStyle = '#1b1c1f';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#c9ccd0';
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 3; j++) {
      ctx.fillRect(118 + i * 10, 30 + j * 245, 4, 120 + azar() * 110);
    }
  }
  ctx.save();
  ctx.translate(70, 430);
  ctx.rotate(-Math.PI / 2);
  ctx.font = '700 44px sans-serif';
  ctx.fillText('SP2K-11S', 0, 0);
  ctx.restore();
});

/** Letrero "THIS FACE INSIDE". */
export const texCaraInterior = dibujarTextura(256, 64, (ctx, ancho, alto) => {
  ctx.fillStyle = '#f2f2ee';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#111';
  ctx.font = '700 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THIS FACE INSIDE', ancho / 2, 40);
});

/** Etiqueta amarilla. */
export const texAmarilla = dibujarTextura(512, 32, (ctx, ancho, alto) => {
  ctx.fillStyle = '#f0c419';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#222';
  for (let i = 0; i < 30; i++) {
    (ctx.fillRect(12 + i * 16, 8, 11, 5), ctx.fillRect(12 + i * 16, 18, 9, 4));
  }
});
