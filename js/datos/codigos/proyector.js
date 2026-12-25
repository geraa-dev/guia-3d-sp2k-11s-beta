/*
  Códigos de error del proyector (capítulo 17 del manual de servicio), agrupados.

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

export const CODIGOS_PROYECTOR = [
  {
    grupo: 'Servidor y seguridad',
    codigos: [
      {
        codigo: 'C0014',
        tipo: 'error',
        pagina: 350,
        significado: 'Se abrió el compartimento sellado o se sacó el ICMP-X',
        mensaje: 'Service door tamper.',
        causas: [
          {
            revisar: 'Se abrió el compartimento sellado',
            como: 'Cerrarlo bien (pág. 207) y borrar el aviso con el PIN de autorización (pág. 334).',
            piezas: ['sealedSide', 'sealedTop']
          },
          {
            revisar: 'Se sacó el ICMP-X',
            como: 'Montarlo bien (pág. 274) y borrar el aviso con el PIN de autorización (pág. 334).',
            piezas: ['icmpx']
          }
        ],
        nota: 'Sale siempre después de esos servicios. No se puede reproducir contenido hasta borrarlo.'
      }
    ]
  },
  {
    grupo: 'LDM y placas láser',
    codigos: [
      {
        codigo: 'EN1a0f801',
        tipo: 'error',
        pagina: 373,
        significado: 'La LCB detectó caída en los 380 V del LDM (menos de 360 V)',
        mensaje: 'Low voltage detected by the LCB on the 380VM of LDM x.',
        otrosCodigos: ['EN2a0f801', 'ENda0f801'],
        causas: [
          {
            revisar: 'Caída momentánea',
            como: 'El proyector puede seguir. Vigilar el LDM: si se repite seguido, cambiarlo.',
            piezas: ['ldm']
          }
        ]
      }
    ]
  },
  {
    grupo: 'Ventiladores y temperatura',
    codigos: [
      {
        codigo: 'EN4102702',
        tipo: 'advertencia',
        pagina: 396,
        significado: 'Falta un filtro de aire o está mal puesto',
        mensaje: 'Air inlet filter not present or not inserted well.',
        causas: [
          {
            revisar: 'Filtro ausente o mal montado',
            como: 'Revisar y volver a asentar todos los filtros, respetando el sentido del aire. Si sigue, cambiarlos (pág. 321).',
            piezas: ['frontFilter', 'dmdFilter', 'leftFilter', 'rearFilter']
          }
        ]
      },
      {
        codigo: 'EN4102704',
        tipo: 'advertencia',
        pagina: 396,
        significado: 'Filtros de aire muy sucios',
        mensaje: 'High contamination measured on the air inlet filters.',
        causas: [
          {
            revisar: 'Filtros por limpiar',
            como: 'Revisar y limpiar todos los filtros. Cambiarlos si hace falta (pág. 321).',
            piezas: ['frontFilter', 'dmdFilter', 'leftFilter', 'rearFilter']
          }
        ]
      }
    ]
  },
  {
    grupo: 'Lente',
    codigos: [
      {
        codigo: 'O00006',
        tipo: 'advertencia',
        pagina: 420,
        significado: 'El lente necesita calibrarse antes de usar posiciones guardadas',
        mensaje:
          'Lens supports positional features, a calibration is required before positional features can be utilized.',
        causas: [{ revisar: 'Lente motorizado nuevo', como: 'Hacer la calibración del lente.', piezas: ['lens'] }]
      }
    ]
  }
];
