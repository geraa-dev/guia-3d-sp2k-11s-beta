/*
  Ayudas para trabajar con textos.
*/

/** Quita los signos que HTML confundiría con etiquetas. */
export const escaparHtml = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Minúsculas y sin acentos, para que "Óptica" y "optica" se encuentren igual. */
export const normalizar = s =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Primera letra en mayúscula. */
export const mayuscula = t => (t ? t[0].toUpperCase() + t.slice(1) : '');
