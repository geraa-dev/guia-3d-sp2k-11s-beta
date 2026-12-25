/*
  Cuentas cortas que se usan en todo el proyecto.
*/

/** Deja el valor entre un mínimo y un máximo. */
export const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

/** Arranca y termina suave (para mover piezas). */
export const suavizar = x => x * x * (3 - 2 * x);

/** Arranca y frena suave (para la cámara). */
export const acelerarFrenar = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Para pasar de grados a radianes. */
export const GRADOS = Math.PI / 180;

/** Avanza desde un punto en una dirección: punto + dirección × distancia. */
export const avanzar = (p, n, s) => p.map((v, i) => v + n[i] * s);
