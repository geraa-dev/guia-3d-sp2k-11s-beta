/*
  Conectores de la fuente de luz, sus placas láser, el lente y el procesador de luz.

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

export const tarjetasOptica = {
  // Fuente de luz láser
  lightSource: {
    conectores: [
      {
        id: 'XA-2',
        tipo: 'XA',
        pines: 2,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [104, 322, -100],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'lcb',
        conectorDestino: 'J501',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [112, 322, -100],
          [132, 318, -90],
          [154, 262, -46],
          [156, 150, -38],
          [156, 112, -36]
        ],
        hilosPropios: 'NK'
      },
      {
        id: 'SW COMBINADOR',
        tipo: 'SW',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [151, 104, -36],
          [1, 0, 0],
          [0, 0, 1]
        ],
        grupo: 'sw'
      },
      {
        id: 'SW RUEDA',
        tipo: 'SW',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [222, 266, -170],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'sw'
      },
      {
        id: 'PA-2',
        tipo: 'PA',
        pines: 2,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [104, 322, -78],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1607',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [112, 322, -78],
          [150, 316, -66],
          [216, 240, -62],
          [238, 196, -68]
        ],
        hilosPropios: 'RK'
      },
      {
        id: 'TEMP SALIDA',
        tipo: 'TSW',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [250, 186, -84],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'sw'
      },
      {
        id: 'TEMP LÁSER',
        tipo: 'TSW',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [106, 258.5, -104],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'sw'
      },
      {
        id: 'ACOPLE AZUL',
        tipo: 'QC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-80, 332, 14],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [28, 28],
        entraDirecto: 1,
        destino: 'lightProcessor',
        conectorDestino: 'ACOPLE AZUL'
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
          [0, -1, 0],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [28, 28],
        entraDirecto: 1,
        destino: 'rpc',
        conectorDestino: 'ACOPLE VERDE'
      }
    ]
  },

  // Rueda de fósforo con su disipador
  phosphor: {
    conectores: [
      {
        id: 'XA-4',
        tipo: 'XA',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [62, 302, -128],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'lcb',
        conectorDestino: 'J800',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [70, 302, -128],
          [92, 304, -138],
          [150, 292, -172],
          [176, 258, -176]
        ],
        hilosPropios: 'RKWW'
      },
      {
        id: 'XA-3',
        tipo: 'XA',
        pines: 3,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [62, 302, -112],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'lcb',
        conectorDestino: 'J801',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [70, 302, -112],
          [94, 306, -130],
          [152, 294, -168],
          [180, 258, -174]
        ],
        hilosPropios: 'RKW'
      },
      {
        id: 'MOTOR',
        tipo: 'MOT',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [190, 188, -226],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'mot',
        tamano: [52, 52]
      },
      {
        id: 'VELOCIDAD',
        tipo: 'SEN',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [190, 232, -222],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'sen',
        sinDibujo: 1,
        tamano: [16, 16]
      },
      {
        id: 'TEMP RUEDA',
        tipo: 'SEN',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [222, 212, -222],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'sen',
        sinDibujo: 1,
        tamano: [16, 16]
      },
      {
        id: 'ACOPLE ARRIBA',
        tipo: 'QC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [150, 108, -190],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [22, 22]
      },
      {
        id: 'ACOPLE ABAJO',
        tipo: 'QC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [172, 100, -190],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [22, 22]
      }
    ]
  },

  // Placa láser azul 1
  plate1: {
    conectores: [
      {
        id: 'J40',
        tipo: 'UF',
        pines: 8,
        zona: [0.36486486486486486, 0.26153846153846155, 0.6081081081081081, 0.8769230769230769],
        abre: 'T',
        color: 'blk',
        cable: true,
        destino: 'ldmB2',
        conectorDestino: 'SALIDA 2',
        dibujadoEnDestino: 1
      },
      {
        id: 'J60',
        tipo: 'GH',
        pines: 4,
        zona: [0.8108108108108109, 0.3076923076923077, 0.918918918918919, 0.6538461538461539],
        abre: 'T',
        color: 'wht',
        cable: true,
        destino: 'miniLsb',
        conectorDestino: 'J8',
        dibujadoEnDestino: 1
      },
      {
        id: 'J20',
        tipo: 'GH',
        pines: 3,
        zona: [0.21621621621621623, 0.3076923076923077, 0.3108108108108108, 0.6538461538461539],
        abre: 'T',
        color: 'wht'
      },
      {
        id: 'J80',
        tipo: 'GH',
        pines: 2,
        zona: [0.08108108108108109, 0.3076923076923077, 0.16216216216216217, 0.6538461538461539],
        abre: 'T',
        color: 'wht'
      },
      { id: 'SWITCH', tipo: 'SW', pines: 0, zona: [0.74, 1.3, 0.88, 1.85], abre: 'T', color: 'blk', grupo: 'sw' }
    ]
  },

  // Placa láser azul 2
  plate2: {
    conectores: [
      {
        id: 'J40',
        tipo: 'UF',
        pines: 8,
        zona: [0.36486486486486486, 0.26153846153846155, 0.6081081081081081, 0.8769230769230769],
        abre: 'T',
        color: 'blk',
        cable: true,
        destino: 'ldmB1',
        conectorDestino: 'SALIDA 1',
        dibujadoEnDestino: 1
      },
      {
        id: 'J60',
        tipo: 'GH',
        pines: 4,
        zona: [0.8108108108108109, 0.3076923076923077, 0.918918918918919, 0.6538461538461539],
        abre: 'T',
        color: 'wht',
        cable: true,
        destino: 'miniLsb',
        conectorDestino: 'J8',
        dibujadoEnDestino: 1
      },
      {
        id: 'J20',
        tipo: 'GH',
        pines: 3,
        zona: [0.21621621621621623, 0.3076923076923077, 0.3108108108108108, 0.6538461538461539],
        abre: 'T',
        color: 'wht'
      },
      {
        id: 'J80',
        tipo: 'GH',
        pines: 2,
        zona: [0.08108108108108109, 0.3076923076923077, 0.16216216216216217, 0.6538461538461539],
        abre: 'T',
        color: 'wht'
      },
      { id: 'SWITCH', tipo: 'SW', pines: 0, zona: [0.74, 1.3, 0.88, 1.85], abre: 'T', color: 'blk', grupo: 'sw' }
    ]
  },

  // Placa láser azul 5
  plate5: {
    conectores: [
      {
        id: 'J40',
        tipo: 'UF',
        pines: 12,
        zona: [0.36486486486486486, 0.26153846153846155, 0.6891891891891891, 0.8769230769230769],
        abre: 'T',
        color: 'blk',
        cable: true,
        destino: 'ldmB8',
        conectorDestino: 'SALIDA 8',
        dibujadoEnDestino: 1
      },
      {
        id: 'J60',
        tipo: 'GH',
        pines: 4,
        zona: [0.8108108108108109, 0.3076923076923077, 0.918918918918919, 0.6538461538461539],
        abre: 'T',
        color: 'wht',
        cable: true,
        destino: 'miniLsb',
        conectorDestino: 'J8',
        dibujadoEnDestino: 1
      },
      {
        id: 'J20',
        tipo: 'GH',
        pines: 3,
        zona: [0.21621621621621623, 0.3076923076923077, 0.3108108108108108, 0.6538461538461539],
        abre: 'T',
        color: 'wht'
      },
      {
        id: 'J80',
        tipo: 'GH',
        pines: 2,
        zona: [0.08108108108108109, 0.3076923076923077, 0.16216216216216217, 0.6538461538461539],
        abre: 'T',
        color: 'wht'
      },
      { id: 'SWITCH', tipo: 'SW', pines: 0, zona: [0.74, 1.3, 0.88, 1.85], abre: 'T', color: 'blk', grupo: 'sw' }
    ]
  },

  // Placa láser roja 7
  plate7: {
    conectores: [
      {
        id: 'J40',
        tipo: 'UF',
        pines: 8,
        zona: [0.36486486486486486, 0.26153846153846155, 0.6081081081081081, 0.8769230769230769],
        abre: 'T',
        color: 'blk',
        cable: true,
        destino: 'ldmB7',
        conectorDestino: 'SALIDA 7',
        dibujadoEnDestino: 1
      },
      {
        id: 'J60',
        tipo: 'GH',
        pines: 4,
        zona: [0.8108108108108109, 0.3076923076923077, 0.918918918918919, 0.6538461538461539],
        abre: 'T',
        color: 'wht',
        cable: true,
        destino: 'miniLsb',
        conectorDestino: 'J8',
        dibujadoEnDestino: 1
      },
      {
        id: 'J20',
        tipo: 'GH',
        pines: 3,
        zona: [0.21621621621621623, 0.3076923076923077, 0.3108108108108108, 0.6538461538461539],
        abre: 'T',
        color: 'wht',
        cable: true,
        destino: 'miniLsb',
        conectorDestino: 'J15',
        dibujadoEnDestino: 1
      },
      {
        id: 'J80',
        tipo: 'GH',
        pines: 2,
        zona: [0.08108108108108109, 0.3076923076923077, 0.16216216216216217, 0.6538461538461539],
        abre: 'T',
        color: 'wht'
      },
      { id: 'SWITCH', tipo: 'SW', pines: 0, zona: [0.74, 1.3, 0.88, 1.85], abre: 'T', color: 'blk', grupo: 'sw' },
      {
        id: 'NTC',
        tipo: 'NTC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-46, 263, -88],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'sen',
        tamano: [10, 10]
      }
    ]
  },

  // Elemento Peltier de la láser roja 7
  peltier7: {
    conectores: [
      {
        id: 'DF63',
        tipo: 'DF',
        pines: 2,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'blk',
        lugar: [
          [14, 303, -72],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'miniLsb',
        conectorDestino: 'J11',
        dibujadoEnDestino: 1,
        grueso: 1,
        aMediaLinea: 1,
        cablePropio: [
          [22, 303, -72],
          [24, 292, -74],
          [12, 274, -84],
          [2, 268, -94]
        ],
        hilosPropios: 'RK'
      }
    ]
  },

  // Espejo de pliegue
  foldMirror: {
    conectores: [
      {
        id: 'TEMP ESPEJO',
        tipo: 'TSW',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [236, 149, 307],
          [0.5, -0.5, 0.707],
          [0.707, 0.707, 0]
        ],
        grupo: 'sw'
      }
    ]
  },

  // Sensor de luz (CLO)
  lightSensor: {
    conectores: [
      {
        id: 'J5',
        tipo: 'PH',
        pines: 5,
        zona: [0.09433962264150944, 0.90625, 0.4339622641509434, 1.1875],
        abre: 'D',
        color: 'blu',
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J104',
        dibujadoEnDestino: 1,
        esSensor: 1
      }
    ]
  },

  // Lente de proyección
  lens: {
    conectores: [
      {
        id: 'ENCHUFE',
        tipo: 'LEN',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [96, 328.5, 412],
          [0, 0, -1],
          [1, 0, 0]
        ],
        tamano: [30, 9],
        entraDirecto: 1,
        destino: 'lensHolder',
        conectorDestino: 'ENCHUFE'
      },
      {
        id: 'MOTOR ZOOM',
        tipo: 'MOT',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [97, 350, 432],
          [-0.5, 0.87, 0],
          [0, 0, 1]
        ],
        grupo: 'mot',
        tamano: [38, 20]
      },
      {
        id: 'MOTOR FOCO',
        tipo: 'MOT',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [165, 350, 432],
          [0.5, 0.87, 0],
          [0, 0, 1]
        ],
        grupo: 'mot',
        tamano: [38, 20]
      }
    ]
  },

  // Portalente motorizado
  lensHolder: {
    conectores: [
      {
        id: 'ENCHUFE',
        tipo: 'LEN',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [96, 328.5, 412],
          [0, 0, 1],
          [1, 0, 0]
        ],
        sinDibujo: 1,
        tamano: [34, 13],
        entraDirecto: 1,
        destino: 'lens',
        conectorDestino: 'ENCHUFE'
      },
      {
        id: 'XAD-12',
        tipo: 'XAD',
        pines: 12,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [262, 374, 354],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J108',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [266, 374, 354],
          [262, 368, 372],
          [210, 362, 380],
          [120, 344, 386]
        ],
        hilosPropios: 'RWROBYKVRWKB'
      },
      {
        id: 'XAD-10',
        tipo: 'XAD',
        pines: 10,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [266, 164, 388],
          [0, 1, 0],
          [1, 0, 0]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J108',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [266, 156, 388],
          [268, 150, 384],
          [272, 190, 378],
          [270, 240, 390]
        ],
        hilosPropios: 'RWOBYKVRWK'
      },
      {
        id: 'XAD-16',
        tipo: 'XAD',
        pines: 16,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [270, 138, 392],
          [0, 1, 0],
          [1, 0, 0]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J109',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        cablePropio: [
          [270, 130, 392],
          [262, 122, 388],
          [214, 116, 384],
          [176, 122, 386]
        ],
        hilosPropios: 'RWROBYKVRWKBOYGV'
      },
      {
        id: 'MOTOR X',
        tipo: 'MOT',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [269, 272, 442],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'mot',
        tamano: [34, 34]
      },
      {
        id: 'MOTOR Y',
        tipo: 'MOT',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [162, 128, 406],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'mot',
        tamano: [40, 32]
      },
      {
        id: 'SENSOR X',
        tipo: 'SEN',
        pines: 3,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [263, 202, 396],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'sen',
        tamano: [18, 12]
      },
      {
        id: 'SENSOR Y',
        tipo: 'SEN',
        pines: 3,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [71, 126, 396],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'sen',
        tamano: [18, 12]
      }
    ]
  },

  // Procesador de luz (motor DLP)
  lightProcessor: {
    conectores: [
      {
        id: 'AZUL J1',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-66, 2, 61],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J18',
        dibujadoEnDestino: 1,
        enSatelite: 'satB',
        tamano: [34, 8],
        sinContarPines: 1,
        sinDibujo: 1
      },
      {
        id: 'AZUL J2',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-48, 2, 61],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J19',
        dibujadoEnDestino: 1,
        enSatelite: 'satB',
        tamano: [34, 8],
        sinContarPines: 1,
        sinDibujo: 1
      },
      {
        id: 'AZUL J3',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [44, 2, 70],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J17',
        dibujadoEnDestino: 1,
        enSatelite: 'satB',
        tamano: [20, 8],
        sinContarPines: 1,
        sinDibujo: 0
      },
      {
        id: 'VERDE J1',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-46, 2, 6],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J15',
        dibujadoEnDestino: 1,
        enSatelite: 'satG',
        tamano: [20, 8],
        sinContarPines: 1,
        sinDibujo: 1
      },
      {
        id: 'VERDE J2',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-46, 2, 26],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J16',
        dibujadoEnDestino: 1,
        enSatelite: 'satG',
        tamano: [20, 8],
        sinContarPines: 1,
        sinDibujo: 1
      },
      {
        id: 'VERDE J3',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [30, 2, 42],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J14',
        dibujadoEnDestino: 1,
        enSatelite: 'satG',
        tamano: [20, 8],
        sinContarPines: 1,
        sinDibujo: 0
      },
      {
        id: 'ROJO J1',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-66, 2, 61],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J12',
        dibujadoEnDestino: 1,
        enSatelite: 'satR',
        tamano: [34, 8],
        sinContarPines: 1,
        sinDibujo: 1
      },
      {
        id: 'ROJO J2',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-48, 2, 61],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J13',
        dibujadoEnDestino: 1,
        enSatelite: 'satR',
        tamano: [34, 8],
        sinContarPines: 1,
        sinDibujo: 1
      },
      {
        id: 'ROJO J3',
        tipo: 'HS',
        pines: 20,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [44, 2, 70],
          [0, 1, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J11',
        dibujadoEnDestino: 1,
        enSatelite: 'satR',
        tamano: [20, 8],
        sinContarPines: 1,
        sinDibujo: 0
      },
      {
        id: 'NTC AZUL',
        tipo: 'W1',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [34, 352, 146],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J209',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        sinContarPines: 1,
        cablePropio: [
          [42, 352, 146],
          [56, 358, 142],
          [64, 360, 142]
        ],
        hilosPropios: 'OKOK'
      },
      {
        id: 'TEMP AZUL',
        tipo: 'NTC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [150, 336, 170],
          [0, 1, 0],
          [1, 0, 0]
        ],
        grupo: 'sen',
        tamano: [9, 9]
      },
      {
        id: 'NTC VERDE',
        tipo: 'W1',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [34, 352, 160],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J209',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        sinContarPines: 1,
        cablePropio: [
          [42, 352, 160],
          [56, 353.8, 156],
          [64, 355.8, 142]
        ],
        hilosPropios: 'OKOK'
      },
      {
        id: 'TEMP VERDE',
        tipo: 'NTC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [128, 280, 118],
          [0, 0, -1],
          [1, 0, 0]
        ],
        grupo: 'sen',
        tamano: [9, 9]
      },
      {
        id: 'NTC ROJO',
        tipo: 'W1',
        pines: 4,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [34, 352, 174],
          [-1, 0, 0],
          [0, 0, 1]
        ],
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J209',
        dibujadoEnDestino: 1,
        aMediaLinea: 1,
        sinContarPines: 1,
        cablePropio: [
          [42, 352, 174],
          [56, 349.6, 170],
          [64, 351.6, 142]
        ],
        hilosPropios: 'OKOK'
      },
      {
        id: 'TEMP ROJO',
        tipo: 'NTC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [70, 184, 186],
          [0, -1, 0],
          [1, 0, 0]
        ],
        grupo: 'sen',
        tamano: [9, 9]
      },
      {
        id: 'ACOPLE ROJO',
        tipo: 'QC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-9, 350, -4],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [28, 28],
        entraDirecto: 1,
        destino: 'rpc',
        conectorDestino: 'ACOPLE ROJO'
      },
      {
        id: 'ACOPLE AZUL',
        tipo: 'QC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-81, 332, 13],
          [0, 0, 1],
          [1, 0, 0]
        ],
        grupo: 'hose',
        sinDibujo: 1,
        tamano: [28, 28],
        entraDirecto: 1,
        destino: 'lightSource',
        conectorDestino: 'ACOPLE AZUL'
      }
    ]
  }
};
