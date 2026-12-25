/*
  Ayudas para trabajar con la página (el DOM).
*/

/** Atajo de document.getElementById. */
export const porId = id => document.getElementById(id);

/** ¿La pantalla es angosta (celular)? */
export const esCelular = () => innerWidth < 820;

/** ¿El usuario pidió menos animaciones en su sistema? */
export const sinAnimacion = matchMedia('(prefers-reduced-motion:reduce)').matches;
