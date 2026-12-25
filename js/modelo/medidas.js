/*
  Medidas base del proyector, en MILÍMETROS.

  El origen (0, 0, 0) está en el piso, al centro del proyector.
    +Z = frente (lente)      -Z = atrás
    +X = lado de la fuente de luz      -X = lado del operador
    +Y = hacia arriba
  Las posiciones salieron de fotos de equipos reales y se compararon con el manual.
*/

/** 1 unidad de la escena = 100 mm, así que 1 mm = 0.01. */
export const ESCALA = 0.01;

/** Atajo para crear un vector (x, y, z). */
export const vector = (x, y, z) => new THREE.Vector3(x, y, z);

/** Eje del lente, en X. */
export const LENTE_X = 131;

/** Eje del lente, en Y. */
export const LENTE_Y = 256;

/** Eje del tubo de luz, en X. */
export const TUBO_X = 226;

/** Eje del tubo de luz, en Y. */
export const TUBO_Y = 159;

/** Plano del espejo de pliegue, en Z. */
export const ESPEJO_Z = 293;

/** La mitad del ancho del proyector. */
export const MEDIO_ANCHO = 325;

/** La mitad del largo del proyector. */
export const MEDIO_LARGO = 440;

/** Radio de las esquinas redondeadas. */
export const RADIO_ESQUINA = 50;

/** Altura de cada ranura del LDM. La 1 es la de abajo. */
export const alturaRanura = n => 124.4 + (n - 1) * 25.45;

/** Pasa un punto en milímetros a un vector de la escena. */
export const enEscena = p => vector(p[0] * ESCALA, p[1] * ESCALA, p[2] * ESCALA);
