/*
  De qué está hecho cada cosa: metal, plástico, cobre, vidrio, hule...
  Todos los materiales viven en el objeto "materiales" y se usan por su nombre.
*/

import {
  azar,
  dibujarTextura,
  texAmarilla,
  texCaraInterior,
  texCodigoBarras,
  texCuadros,
  texDatos,
  texEtiqueta,
  texFiltro,
  texHexagonos,
  texLcb,
  texMalla,
  texMoleteado,
  texPantalla,
  texPuntos,
  texTarjeta,
  texTorque
} from './texturas.js';

/** Atajo para crear un material normal. */
export const materialEstandar = datos => new THREE.MeshStandardMaterial(datos);

/**
 * Todos los materiales. Se usan así: materiales.cobre, materiales.vidrio...
 * Los que empiezan con w son los hilos de los cables: wR rojo, wK negro, wB azul...
 */
export const materiales = {
  plasticoLiso: materialEstandar({ color: 0x3a3d43, metalness: 0.15, roughness: 0.4 }),
  aluminio: materialEstandar({ color: 0xb7bdc4, metalness: 0.85, roughness: 0.32 }),
  metalOscuro: materialEstandar({ color: 0x4a4f56, metalness: 0.6, roughness: 0.45 }),
  negro: materialEstandar({ color: 0x161719, metalness: 0.2, roughness: 0.6 }),
  acero: materialEstandar({ color: 0xd3d8de, metalness: 1, roughness: 0.25 }),
  oxidoNegro: materialEstandar({ color: 0x2a2b2e, metalness: 0.8, roughness: 0.4 }),
  cobre: materialEstandar({ color: 0xb87333, metalness: 1, roughness: 0.3 }),
  laton: materialEstandar({ color: 0xc9a54a, metalness: 1, roughness: 0.3 }),
  circuito: materialEstandar({ map: texTarjeta, metalness: 0.1, roughness: 0.6 }),
  vidrio: new THREE.MeshPhysicalMaterial({
    color: 0xcfe6ff,
    metalness: 0,
    roughness: 0.03,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1
  }),
  vidrioBarra: new THREE.MeshPhysicalMaterial({
    color: 0xbfe9ff,
    metalness: 0,
    roughness: 0.02,
    transparent: true,
    opacity: 0.6,
    clearcoat: 1
  }),
  prisma: new THREE.MeshPhysicalMaterial({
    color: 0x9fd4ff,
    metalness: 0.1,
    roughness: 0.02,
    transparent: true,
    opacity: 0.45,
    clearcoat: 1
  }),
  espejo: materialEstandar({ color: 0xeef3f8, metalness: 1, roughness: 0.04 }),
  blanco: materialEstandar({ color: 0xe8e8e2, roughness: 0.6 }),
  verde: materialEstandar({ color: 0x2aa84a, roughness: 0.5 }),
  ledVerde: materialEstandar({ color: 0x55ff99, emissive: 0x33ff77, emissiveIntensity: 1.2 }),
  moleteado: materialEstandar({ map: texMoleteado, metalness: 0.4, roughness: 0.5 }),
  pantalla: materialEstandar({
    map: texPantalla,
    emissive: 0xffffff,
    emissiveMap: texPantalla,
    emissiveIntensity: 0.55,
    roughness: 0.2
  }),
  avisoAltoVoltaje: materialEstandar({ map: texEtiqueta('HV', '#f2c200', '#111') }),
  etiquetaModelo: materialEstandar({ map: texEtiqueta('SP2K-11S', '#d8dbe0', '#333') }),
  galvanizado: materialEstandar({ color: 0xaebbc0, metalness: 0.45, roughness: 0.48 }),
  galvanizadoOscuro: materialEstandar({ color: 0x8b979c, metalness: 0.45, roughness: 0.5 }),
  cobreMate: materialEstandar({ color: 0xc08d79, metalness: 0.22, roughness: 0.5 }),
  cobreOscuro: materialEstandar({ color: 0xa87562, metalness: 0.2, roughness: 0.55 }),
  plasticoNegro: materialEstandar({ color: 0x35373c, metalness: 0.1, roughness: 0.66 }),
  plasticoGris: materialEstandar({ color: 0x44474d, metalness: 0.15, roughness: 0.6 }),
  plasticoBrillante: materialEstandar({ color: 0x222427, metalness: 0.2, roughness: 0.36 }),
  fundicion: materialEstandar({ color: 0xbcc0c2, metalness: 0.6, roughness: 0.42 }),
  fundicionOscura: materialEstandar({ color: 0x8f9496, metalness: 0.55, roughness: 0.5 }),
  enfriadorCafe: materialEstandar({ color: 0x7c6a58, metalness: 0.55, roughness: 0.42 }),
  espuma: materialEstandar({ color: 0x464b53, metalness: 0, roughness: 0.95 }),
  plasticoAbrazadera: materialEstandar({ color: 0x141416, metalness: 0.05, roughness: 0.6 }),
  espumaRigida: materialEstandar({ color: 0x3f4144, metalness: 0.05, roughness: 0.98 }),
  conexionGris: materialEstandar({ color: 0x9aa3aa, metalness: 0.1, roughness: 0.35 }),
  plasticoRojo: materialEstandar({ color: 0xd3271a, metalness: 0.05, roughness: 0.42 }),
  amarilloClaro: materialEstandar({ color: 0xf0e2a0, roughness: 0.6 }),
  amarillo: materialEstandar({ color: 0xf2cc16, roughness: 0.5 }),
  plasticoBlanco: materialEstandar({ color: 0xf2f1ea, roughness: 0.55 }),
  naranja: materialEstandar({ color: 0xe2701f, roughness: 0.5 }),
  magenta: materialEstandar({ color: 0xc81e63, roughness: 0.5 }),
  wR: materialEstandar({ color: 0xc22a22, roughness: 0.6 }),
  wK: materialEstandar({ color: 0x18181a, roughness: 0.6 }),
  wY: materialEstandar({ color: 0xe6c51d, roughness: 0.6 }),
  wB: materialEstandar({ color: 0x2a55b8, roughness: 0.6 }),
  wW: materialEstandar({ color: 0xe4e4df, roughness: 0.6 }),
  wO: materialEstandar({ color: 0xd06a24, roughness: 0.6 }),
  wG: materialEstandar({ color: 0x2d8f56, roughness: 0.6 }),
  niquel: materialEstandar({ color: 0xc9ccd0, metalness: 0.9, roughness: 0.3 }),
  capacitorAzul: materialEstandar({ color: 0x3c56a8, metalness: 0.1, roughness: 0.4 }),
  bobina: materialEstandar({ color: 0xb5652b, metalness: 0.5, roughness: 0.45 }),
  lenteVerdoso: new THREE.MeshPhysicalMaterial({
    color: 0x8fe0cf,
    roughness: 0.05,
    transparent: true,
    opacity: 0.75,
    clearcoat: 1
  })
};

// Ajustes para que se parezcan más a las fotos.
materiales.aluminio.metalness = 0.5;
materiales.aluminio.roughness = 0.42;
materiales.aluminio.color.set(0xc4c9cd);
materiales.acero.metalness = 0.7;
materiales.acero.roughness = 0.35;

// three.js r128 toma los colores como lineales: hay que convertirlos para que salgan como en las fotos.
Object.values(materiales).forEach(m => {
  if (m.color && !m.map && !m.userData.convertido) {
    m.color.convertSRGBToLinear();
    m.userData.convertido = 1;
  }
});

/** Material de rejilla de hexágonos. */
export function matHexagonos(veces) {
  const textura = texHexagonos.clone();
  textura.needsUpdate = true;
  textura.repeat.set(veces, veces);
  return new THREE.MeshStandardMaterial({
    map: textura,
    metalness: 0.2,
    roughness: 0.6,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

/** Material de rejilla de cuadros. */
export function matCuadros(vecesX, vecesY) {
  const textura = texCuadros.clone();
  textura.needsUpdate = true;
  textura.repeat.set(vecesX, vecesY);
  return materialEstandar({ map: textura, metalness: 0.45, roughness: 0.5 });
}

/** Material de lámina con hoyos. */
export function matPuntos(vecesX, vecesY) {
  const textura = texPuntos.clone();
  textura.needsUpdate = true;
  textura.repeat.set(vecesX, vecesY);
  return materialEstandar({ map: textura, metalness: 0.2, roughness: 0.55 });
}

/** Material de malla metálica. */
export function matMalla(veces) {
  const textura = texMalla.clone();
  textura.needsUpdate = true;
  textura.repeat.set(veces, veces);
  return materialEstandar({
    map: textura,
    metalness: 0.5,
    roughness: 0.45,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

/** Material de filtro plegado. */
export function matPliegues(vecesX, vecesY) {
  const textura = texFiltro.clone();
  textura.needsUpdate = true;
  textura.repeat.set(vecesX, vecesY);
  return materialEstandar({ map: textura, roughness: 0.9 });
}

materiales.tarjetaDensa = materialEstandar({ map: texLcb, metalness: 0.1, roughness: 0.55 });

materiales.codigoBarras = materialEstandar({ map: texCodigoBarras, roughness: 0.6 });

materiales.etiquetaTorques = materialEstandar({ map: texTorque, roughness: 0.6 });

materiales.etiquetaDatos = materialEstandar({ map: texDatos, roughness: 0.6 });

materiales.caraInterior = materialEstandar({ map: texCaraInterior, roughness: 0.6 });

materiales.etiquetaAmarilla = materialEstandar({ map: texAmarilla, roughness: 0.6 });

/** Calcomanías ya hechas, para no repetirlas. */
const matNumeros = {};

/** Calcomanía redonda con un número o una letra. */
export function matNumero(texto, fondo, color = '#fff') {
  const clave = texto + fondo;
  return (
    matNumeros[clave] ||
    (matNumeros[clave] = materialEstandar({
      map: dibujarTextura(64, 64, (ctx, ancho, alto) => {
        ctx.fillStyle = fondo;
        ctx.fillRect(0, 0, ancho, alto);
        ctx.fillStyle = color;
        ctx.font = '700 40px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(texto, 32, 35);
      }),
      roughness: 0.5
    }))
  );
}

// Reverso de una tarjeta: pistas y puntos de soldadura, sin componentes.
{
  const t = dibujarTextura(512, 512, ctx => {
    ctx.fillStyle = '#0b4a26';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(120,215,150,.17)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const a = azar() * 512;
      const c = azar() * 512;
      const n = 1 + ((azar() * 5) | 0);
      const hz = azar() > 0.5;
      const l = 40 + azar() * 150;
      ctx.lineWidth = 1.2;
      for (let j = 0; j < n; j++) {
        ctx.beginPath();
        ctx.moveTo(a + (hz ? 0 : j * 3), c + (hz ? j * 3 : 0));
        ctx.lineTo(a + (hz ? l : j * 3), c + (hz ? j * 3 : l));
        ctx.lineTo(a + (hz ? l + 26 : j * 3 + 26), c + (hz ? j * 3 + 26 : l + 26));
        ctx.stroke();
      }
    }
    for (let i = 0; i < 150; i++) {
      const s = azar();
      ctx.fillStyle = s > 0.8 ? '#c9ccc6' : 'rgba(222,196,110,.8)';
      ctx.beginPath();
      ctx.arc(azar() * 512, azar() * 512, s > 0.8 ? 3.2 : 1.5, 0, 7);
      ctx.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  materiales.reversoTarjeta = materialEstandar({ map: t, roughness: 0.55, metalness: 0.05 });
}

// Materiales de los componentes de las tarjetas.
Object.assign(materiales, {
  wN: materialEstandar({ color: 0x6a4028, roughness: 0.6 }),
  wV: materialEstandar({ color: 0x6b3fa0, roughness: 0.6 }),
  chip: materialEstandar({ color: new THREE.Color(0x17181b).convertSRGBToLinear(), roughness: 0.45, metalness: 0.1 }),
  estano: materialEstandar({ color: new THREE.Color(0xcfd2d4).convertSRGBToLinear(), roughness: 0.35, metalness: 0.7 }),
  componente: materialEstandar({ color: new THREE.Color(0xb59c78).convertSRGBToLinear(), roughness: 0.6 }),
  componenteOscuro: materialEstandar({ color: new THREE.Color(0x26272b).convertSRGBToLinear(), roughness: 0.6 }),
  oro: materialEstandar({ color: new THREE.Color(0xd9b04c).convertSRGBToLinear(), roughness: 0.35, metalness: 0.7 }),
  fusibleAzul: materialEstandar({ color: new THREE.Color(0x3157c4).convertSRGBToLinear(), roughness: 0.4 }),
  ledAmarillo: materialEstandar({ color: 0x3a2c06, emissive: 0xffc21a, emissiveIntensity: 1.1 }),
  ceramico: materialEstandar({ color: new THREE.Color(0x8c6a4a).convertSRGBToLinear(), roughness: 0.6 }),
  inductor: materialEstandar({
    color: new THREE.Color(0x6f6c69).convertSRGBToLinear(),
    roughness: 0.7,
    metalness: 0.1
  }),
  disipador: materialEstandar({
    color: new THREE.Color(0xc9ccd0).convertSRGBToLinear(),
    roughness: 0.42,
    metalness: 0.45
  }),
  pila: materialEstandar({ color: new THREE.Color(0xc8c3b4).convertSRGBToLinear(), roughness: 0.3, metalness: 0.65 }),
  ledIntenso: materialEstandar({ color: 0x0c2a12, emissive: 0x22ff66, emissiveIntensity: 1.3 })
});
