/*
  Conectores de los ventiladores, la bomba, el enfriador y los sensores de aire.

  Campos de cada conector:
    id             como viene impreso: J108, J500...
    tipo, pines    familia (ver modelo/tarjetas/tipos-conector.js) y número de pines
    zona           [x0, y0, x1, y1]: su lugar en la tarjeta, de 0 a 1
    abre           hacia dónde entra el cable: L izquierda, R derecha, U arriba, D abajo, T de frente
    color          color de la carcasa
    funcion        para qué sirve
    cable          número de cable de Barco
    vaA            a dónde llega, en palabras
    destino, conectorDestino   a dónde llega: id de la pieza y de su conector
    hilos          color de cada hilo: R rojo, K negro, W blanco, O naranja...
    senales, nota, pagina
    lugar          si no va en una tarjeta: [punto, hacia dónde mira, su lado largo]
    grupo          sen sensor, sw interruptor, mot motor, fan ventilador, hose manguera

  Los demás datos de la tarjeta son su dibujo:
    componentes    [x0, y0, x1, y1, alto en mm, tipo de chip]
    capacitores    [x, y, radio, alto, tipo]
    tornillos      [x, y]
    chicos         [x, y, ancho, alto]
*/

export const tarjetasEnfriamiento = {
  // Ensamble del ventilador del procesador de luz
  lpFan: {
    conectores: [
      {
        id: 'VENT 13',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-126, 308, 92],
          [1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J209',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-134, 308, 92],
          [-142, 312, 98],
          [-120, 320, 110],
          [-86, 318, 118],
          [-60, 318, 130]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 14',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-126, 308, 77],
          [1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J209',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-134, 308, 77],
          [-142, 312, 83],
          [-120, 320, 110],
          [-86, 318, 118],
          [-60, 318, 130]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 15',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-126, 308, 62],
          [1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J209',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-134, 308, 62],
          [-142, 312, 68],
          [-120, 320, 110],
          [-86, 318, 118],
          [-60, 318, 130]
        ],
        hilosPropios: 'RKYB'
      }
    ]
  },

  // Ventilador del DMD azul
  fanB: {
    conectores: [
      {
        id: 'VENT 13',
        tipo: 'FANM',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-9, 348, 312],
          [1, 0, 0],
          [0, 0, 1]
        ],
        grupo: 'fan',
        tamano: [70, 70]
      }
    ]
  },

  // Ventilador del DMD verde
  fanG: {
    conectores: [
      {
        id: 'VENT 14',
        tipo: 'FANM',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-9, 348, 152],
          [1, 0, 0],
          [0, 0, 1]
        ],
        grupo: 'fan',
        tamano: [70, 70]
      }
    ]
  },

  // Ventilador del DMD rojo
  fanR: {
    conectores: [
      {
        id: 'VENT 15',
        tipo: 'FANM',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-9, 348, 232],
          [1, 0, 0],
          [0, 0, 1]
        ],
        grupo: 'fan',
        tamano: [70, 70]
      }
    ]
  },

  // Sensor de entrada de aire
  airSensor: {
    conectores: [
      {
        id: 'CONECTOR',
        tipo: 'PH',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-231, 397.6, 132],
          [0.766, 0, 0.643],
          [-0.643, 0, 0.766]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J112',
        dibujadoEnDestino: 1
      },
      {
        id: 'PRESIÓN',
        tipo: 'SEN',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-239, 394.6, 126],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'sen',
        sinDibujo: 1,
        tamano: [14, 12]
      }
    ]
  },

  // Ensamble enfriador con bomba (RPC)
  rpc: {
    conectores: [
      {
        id: 'BOMBA',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-56, 366, -264],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1600',
        dibujadoEnDestino: 1,
        aMediaLinea: 1
      },
      {
        id: 'MOTOR BOMBA',
        tipo: 'MOT',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [227, 342, -250],
          [1, 0, 0],
          [0, 0, 1]
        ],
        grupo: 'mot',
        tamano: [60, 60]
      },
      {
        id: 'ACOPLE ROJO',
        tipo: 'QC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-9, 350, -3],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [28, 28],
        entraDirecto: 1,
        destino: 'lightProcessor',
        conectorDestino: 'ACOPLE ROJO'
      },
      {
        id: 'ACOPLE VERDE',
        tipo: 'QC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-78, 296, -208],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [28, 28],
        entraDirecto: 1,
        destino: 'lightSource',
        conectorDestino: 'ACOPLE VERDE'
      }
    ]
  },

  // Cubierta gris del enfriador (entrada de aire)
  rpcGrey: {
    conectores: [
      {
        id: 'TEMP AIRE',
        tipo: 'NTC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [122, 128, -318],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'sen',
        sinDibujo: 1,
        tamano: [26, 12]
      }
    ]
  },

  // Ventiladores del enfriador (5, 6, 7 y 8)
  rpcFans: {
    conectores: [
      {
        id: 'VENT 5',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-62, 398, -346],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-54, 398, -346],
          [-46, 392, -350],
          [-66, 388, -358],
          [-56, 376, -368]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 6',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-62, 398, -330],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-54, 398, -330],
          [-46, 392, -350],
          [-66, 388, -358],
          [-56, 376, -368]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 7',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [230, 398, -346],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [238, 398, -346],
          [246, 392, -350],
          [238, 388, -358],
          [234, 376, -368]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 8',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [230, 398, -330],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [238, 398, -330],
          [246, 392, -350],
          [238, 388, -358],
          [234, 376, -368]
        ],
        hilosPropios: 'RKYB'
      }
    ]
  },

  // Ventiladores del tarjetero (4)
  ccFans: {
    conectores: [
      {
        id: 'VENT 1',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-290, 280, 372],
          [0, 1, 0],
          [1, 0, 0]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-290, 272, 372],
          [-293, 256, 372],
          [-292, 200, 370],
          [-286, 180, 372]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 2',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-60, 280, 372],
          [0, 1, 0],
          [1, 0, 0]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-60, 272, 372],
          [-57, 256, 372],
          [-58, 200, 370],
          [-64, 180, 372]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 3',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-290, 280, 362],
          [0, 1, 0],
          [1, 0, 0]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-290, 272, 362],
          [-293, 256, 362],
          [-292, 150, 370],
          [-286, 130, 372]
        ],
        hilosPropios: 'RKYB'
      },
      {
        id: 'VENT 4',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-60, 280, 362],
          [0, 1, 0],
          [1, 0, 0]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [-60, 272, 362],
          [-57, 256, 362],
          [-58, 150, 370],
          [-64, 130, 372]
        ],
        hilosPropios: 'RKYB'
      }
    ]
  },

  // Ventiladores del compartimento SMPS (2)
  smpsFans: {
    conectores: [
      {
        id: 'VENT 11',
        tipo: 'FANM',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-246, 325, 8],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'fan',
        tamano: [62, 62]
      },
      {
        id: 'VENT 12',
        tipo: 'FANM',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-246, 258, 8],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'fan',
        tamano: [62, 62]
      }
    ]
  },

  // Ventiladores del LDM (2)
  ldmFans: {
    conectores: [
      {
        id: 'VENT LDM 1',
        tipo: 'FANM',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-166, 165, 4],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'fan',
        tamano: [92, 92]
      },
      {
        id: 'VENT LDM 2',
        tipo: 'FANM',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-166, 262, 4],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'fan',
        tamano: [92, 92]
      }
    ]
  },

  // Ventilador 9 del ensamble de enfriamiento DMD
  fan9: {
    conectores: [
      {
        id: 'VENT 9',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-62, 358, -59],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1605',
        dibujadoEnDestino: 1,
        aMediaLinea: 1
      }
    ]
  }
};
