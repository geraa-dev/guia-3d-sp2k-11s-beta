/*
  Códigos de error del servidor ICMP-X (capítulo 5 de su manual), agrupados.

  Campos de cada código:
    codigo         como sale en pantalla
    tipo           error, advertencia, precaucion, informativo o mantenimiento
    pagina         página del manual
    significado    qué quiere decir, en español
    mensaje        el texto en inglés que enseña el proyector
    otrosCodigos   números distintos que se resuelven igual
    causas         en el orden del manual, de la más probable a la menos probable:
                     'fFront'                       una causa que se repite (ver causas.js)
                     { clave, revisar }             la misma, con otro título
                     { revisar, como, piezas }      una causa solo de este código
                   En piezas, '$drv' es la tarjeta de la ranura que diga el código
                   y '$plt' su placa láser.
    nota           aclaración
*/

export const CODIGOS_ICMPX = [
  {
    grupo: 'Servidor: tarjeta',
    codigos: [
      {
        codigo: 'CX10094',
        tipo: 'advertencia',
        pagina: 66,
        significado: 'El gabinete está muy caliente',
        mensaje: 'system - enclosure overtemperature detected',
        causas: [
          {
            revisar: 'Temperatura fuera de rango',
            como: 'Medir la temperatura del lugar. Revisar que nada tape las entradas de los ventiladores y que los filtros de aire estén limpios.',
            piezas: ['frontFilter', 'leftFilter', 'rearFilter', 'dmdFilter']
          }
        ]
      }
    ]
  }
];
