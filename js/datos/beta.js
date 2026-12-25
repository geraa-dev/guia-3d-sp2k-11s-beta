/*
  QUÉ TRAE ABIERTO ESTA BETA. Este es el único archivo que hay que tocar para abrir más.

  Una pieza abierta se puede desarmar y enseña sus tornillos y sus pasos.
  Las demás se ven en el modelo como contorno naranja y dicen "Próximamente".

  Para abrir otra pieza hay que escribir sus datos (pasos, tornillería, herramientas...) en
  js/datos/piezas/ y agregar su id a ABIERTAS. Si algo la estorba, eso también tiene que
  estar abierto: si falta, la consola del navegador (F12) te dice cuál.
*/

/** Versión que sale en la pantalla. */
export const VERSION = '0.1';

/** Piezas que ya se pueden desarmar. */
export const ABIERTAS = [
  // Cubiertas
  'topCover',
  'leftCover',
  'frontCover',
  'lensHolderCover',
  'rearFilterCover',
  'rearCover',
  'rightCover',
  'operatorCover',
  'mainsCover',
  'smpsCover',
  'sealedSide',
  'sealedTop',

  // Filtros
  'leftFilter',
  'frontFilter',
  'dmdFilter',
  'rearFilter',

  // Lente
  'lens',

  // Módulo controlador láser (LDM)
  'ldmBracket',
  'ldm',
  'ldmCover'
];

/** Códigos de error de muestra. */
export const CODIGOS_DE_MUESTRA = ['EN4102704', 'EN4102702', 'O00006', 'C0014', 'EN1a0f801', 'CX10094'];

/** Herramientas de la barra que todavía no se pueden usar. Para abrirlas, quítalas de aquí. */
export const HERRAMIENTAS_PENDIENTES = ['only', 'hide'];

/** true para abrir la pestaña Conectores. */
export const CONECTORES_ABIERTOS = false;

/** ¿Esta pieza ya está abierta? */
export const estaAbierta = id => ABIERTAS.includes(id);

/** Avisa en la consola si una pieza abierta necesita quitar otra que sigue cerrada. */
export function revisarAbiertas(piezas) {
  piezas
    .filter(({ id }) => estaAbierta(id))
    .forEach(({ id, quitarAntes }) => {
      const faltan = quitarAntes.filter(otra => !estaAbierta(otra));
      if (faltan.length) {
        console.warn(`Beta: para abrir "${id}" también hay que abrir: ${faltan.join(', ')}`);
      }
    });
}
