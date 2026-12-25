/*
  Conectores de la entrada de corriente, la fuente SMPS y el módulo LDM (el que alimenta los láseres).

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

export const tarjetasEnergia = {
  // Tarjeta de entrada de AC (mains board)
  mainsBoard: {
    conectores: [
      {
        id: 'SMPS',
        tipo: 'FAST',
        pines: 2,
        zona: [0.025149700598802394, 0.31137724550898205, 0.07305389221556886, 0.6946107784431138],
        abre: 'L',
        color: 'wht',
        cable: true,
        destino: 'smpsBoard',
        conectorDestino: 'J1',
        hilos: 'NB',
        grueso: 1,
        tambienVaA: ['smpsBoard:J2']
      },
      {
        id: 'LDM',
        tipo: 'FAST',
        pines: 2,
        zona: [0.9281437125748503, 0.31137724550898205, 0.9808383233532935, 0.6946107784431138],
        abre: 'R',
        color: 'wht',
        cable: true,
        destino: 'ldm',
        conectorDestino: 'AC',
        hilos: 'NB',
        grueso: 1
      },
      {
        id: 'J4',
        tipo: 'PWR',
        pines: 3,
        zona: [0.25508982035928146, 0.023952095808383235, 0.30538922155688625, 0.5508982035928144],
        abre: 'T',
        color: 'ora',
        cable: true,
        destino: 'mainsBoard',
        conectorDestino: 'J3',
        hilos: 'RK',
        grueso: 1,
        enLaMismaPieza: 1
      },
      {
        id: 'J5',
        tipo: 'PWR',
        pines: 2,
        zona: [0.24550898203592814, 0.6706586826347305, 0.31736526946107785, 0.874251497005988],
        abre: 'T',
        color: 'ora'
      },
      {
        id: 'J3',
        tipo: 'PWR',
        pines: 2,
        zona: [0.5688622754491018, 0.6407185628742516, 0.6431137724550898, 0.844311377245509],
        abre: 'T',
        color: 'ora',
        cable: true,
        destino: 'mainsBoard',
        conectorDestino: 'J4',
        dibujadoEnDestino: 1,
        enLaMismaPieza: 1
      },
      {
        id: 'UPS',
        tipo: 'TERM',
        pines: 3,
        zona: [0.325748502994012, 0.0718562874251497, 0.4035928143712575, 0.2994011976047904],
        abre: 'D',
        color: 'grn'
      },
      {
        id: 'RED',
        tipo: 'TERM',
        pines: 3,
        zona: [0.4467065868263473, 0.059880239520958084, 0.5497005988023952, 0.3712574850299401],
        abre: 'D',
        color: 'grn',
        cable: true,
        destino: '',
        hilos: 'HBN',
        grueso: 1
      },
      {
        id: 'J6',
        tipo: 'VH',
        pines: 2,
        zona: [0.6191616766467066, 0.029940119760479042, 0.6574850299401198, 0.19161676646706588],
        abre: 'U',
        color: 'wht',
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J1607',
        dibujadoEnDestino: 1
      }
    ],
    componentes: [
      [0.11137724550898204, 0.16766467065868262, 0.18562874251497005, 0.8323353293413174, 22, 'filt'],
      [0.06826347305389222, 0.2754491017964072, 0.1089820359281437, 0.7245508982035929, 14, 'filt'],
      [0.18802395209580838, 0.2754491017964072, 0.22874251497005987, 0.7245508982035929, 14, 'filt'],
      [0.6526946107784432, 0.2754491017964072, 0.6934131736526946, 0.7245508982035929, 14, 'filt'],
      [0.6958083832335329, 0.16766467065868262, 0.770059880239521, 0.8263473053892215, 22, 'filt'],
      [0.7724550898203593, 0.2754491017964072, 0.8131736526946107, 0.7245508982035929, 14, 'filt'],
      [0.8167664670658683, 0.16766467065868262, 0.8910179640718563, 0.8263473053892215, 22, 'filt'],
      [0.8946107784431138, 0.2754491017964072, 0.925748502994012, 0.7245508982035929, 14, 'filt'],
      [0.5688622754491018, 0.023952095808383235, 0.6119760479041916, 0.4550898203592814, 18, 'relay'],
      [0.3221556886227545, 0.4431137724550898, 0.429940119760479, 0.6227544910179641, 2, 'chip'],
      [0.20239520958083831, 0.041916167664670656, 0.22634730538922157, 0.23952095808383234, 5, 'can'],
      [0.7796407185628742, 0.023952095808383235, 0.8011976047904191, 0.25149700598802394, 5, 'can'],
      [0.7796407185628742, 0.7425149700598802, 0.8011976047904191, 0.9580838323353293, 5, 'can']
    ],
    tornillos: [
      [0.0168, 0.0838],
      [0.424, 0.0838],
      [0.7413, 0.0838],
      [0.9832, 0.0838],
      [0.0168, 0.9102],
      [0.424, 0.9341],
      [0.7413, 0.9102],
      [0.9832, 0.9102]
    ]
  },

  // Tarjeta SMPS
  smpsBoard: {
    conectores: [
      {
        id: 'J1',
        tipo: 'FAST',
        pines: 1,
        zona: [0.1125, 0.9061032863849765, 0.14375, 0.9530516431924883],
        abre: 'T',
        color: 'blu',
        cable: true,
        destino: 'mainsBoard',
        conectorDestino: 'SMPS',
        dibujadoEnDestino: 1
      },
      {
        id: 'J2',
        tipo: 'FAST',
        pines: 1,
        zona: [0.159375, 0.9248826291079812, 0.190625, 0.971830985915493],
        abre: 'T',
        color: 'blu',
        cable: true,
        destino: 'mainsBoard',
        conectorDestino: 'SMPS',
        dibujadoEnDestino: 1
      },
      {
        id: 'J3',
        tipo: 'FAST',
        pines: 1,
        zona: [0.30625, 0.8967136150234741, 0.3375, 0.9436619718309859],
        abre: 'T',
        color: 'blu',
        cable: true,
        destino: '',
        hilos: 'H',
        grueso: 1
      },
      {
        id: 'J4',
        tipo: 'MF',
        pines: 24,
        zona: [0.575, 0.9107981220657277, 0.746875, 0.9671361502347418],
        abre: 'T',
        color: 'nat',
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J301',
        dibujadoEnDestino: 1
      },
      {
        id: 'J5',
        tipo: 'PH',
        pines: 8,
        zona: [0.471875, 0.9342723004694836, 0.534375, 0.9671361502347418],
        abre: 'T',
        color: 'yel',
        cable: true,
        destino: 'fmcb',
        conectorDestino: 'J302',
        dibujadoEnDestino: 1
      },
      {
        id: 'J6',
        tipo: 'MF',
        pines: 8,
        zona: [0.578125, 0.8309859154929577, 0.653125, 0.8873239436619719],
        abre: 'T',
        color: 'nat',
        cable: true,
        destino: 'backplane',
        conectorDestino: 'J702',
        hilos: 'KKKKRRRR',
        grueso: 1
      },
      {
        id: 'J7',
        tipo: 'MF',
        pines: 12,
        zona: [0.771875, 0.8732394366197183, 0.865625, 0.9295774647887324],
        abre: 'T',
        color: 'nat',
        cable: true,
        destino: 'lcb',
        conectorDestino: 'J900',
        dibujadoEnDestino: 1
      }
    ],
    componentes: [
      [0.390625, 0.755868544600939, 0.4375, 0.8309859154929577, 1.8, 'chip'],
      [0.4375, 0.6901408450704225, 0.475, 0.7464788732394366, 1.6, 'chip'],
      [0.3875, 0.8591549295774648, 0.41875, 0.9248826291079812, 1.6, 'chip'],
      [0.45, 0.812206572769953, 0.5, 0.8591549295774648, 1.8, 'chip'],
      [0.35, 0.6431924882629108, 0.38125, 0.7089201877934272, 1.8, 'chip'],
      [0.53125, 0.784037558685446, 0.55625, 0.8309859154929577, 1.4, 'chip'],
      [0.73125, 0.812206572769953, 0.7625, 0.8497652582159625, 1.4, 'chip'],
      [0.90625, 0.8779342723004695, 0.9375, 0.9248826291079812, 1.4, 'chip'],
      [0.28125, 0.8309859154929577, 0.3125, 0.8779342723004695, 6, 'coil']
    ],
    tornillos: [
      [0.025, 0.033],
      [0.975, 0.033],
      [0.025, 0.972],
      [0.975, 0.972]
    ]
  },

  // Módulo controlador láser (LDM)
  ldm: {
    conectores: [
      {
        id: 'J9',
        tipo: 'MC',
        pines: 30,
        zona: [0.7998448785690049, 0.12020358382587486, 0.9210334965340055, 0.2961112674734966],
        abre: 'T',
        color: 'wht',
        cable: true,
        destino: 'lcb',
        conectorDestino: 'J500',
        dibujadoEnDestino: 1
      },
      {
        id: 'AC',
        tipo: 'FAST',
        pines: 2,
        zona: [0.7271317077900045, 0.8502204709635051, 0.8725580493480053, 0.9674922600619196],
        abre: 'T',
        color: 'blk',
        cable: true,
        destino: 'mainsBoard',
        conectorDestino: 'LDM',
        dibujadoEnDestino: 1
      },
      {
        id: 'TIERRA',
        tipo: 'FAST',
        pines: 1,
        zona: [0.024237723593000145, 0.9117881602401726, 0.09695089437200058, 0.9586968758795384],
        abre: 'T',
        color: 'blk',
        cable: true,
        destino: '',
        hilos: 'H',
        grueso: 1
      },
      {
        id: 'FAN 1-2',
        tipo: 'XA',
        pines: 4,
        zona: [0.6120025207232537, 0.6655174031335023, 0.7089534150952543, 0.7006989398630266],
        abre: 'T',
        color: 'wht',
        marco: 'ldmFace',
        sinDibujo: 1
      }
    ]
  },

  // Tarjeta controladora láser azul, ranura 1
  ldmB1: {
    conectores: [
      {
        id: 'SALIDA 1',
        tipo: 'UF',
        pines: 10,
        zona: [0.19026613020505112, 0.9094427244582044, 0.40840564254205247, 0.9504878506426495],
        abre: 'T',
        color: 'blk',
        marco: 'ldm',
        cable: true,
        destino: 'plate2',
        conectorDestino: 'J40',
        hilos: 'ORNOYKOR',
        grueso: 0
      },
      {
        id: 'LUCES 1',
        tipo: 'LEDS',
        pines: 4,
        zona: [0.4241601628775025, 0.9188244675860776, 0.7477337728440545, 0.9399333896237922],
        abre: 'T',
        color: 'grn',
        marco: 'ldm',
        enPanel: 1,
        esLuz: 1,
        enFila: 1
      }
    ]
  },

  // Tarjeta controladora láser azul, ranura 2
  ldmB2: {
    conectores: [
      {
        id: 'SALIDA 2',
        tipo: 'UF',
        pines: 10,
        zona: [0.19026613020505112, 0.7863073459048692, 0.40840564254205247, 0.8273524720893143],
        abre: 'T',
        color: 'blk',
        marco: 'ldm',
        cable: true,
        destino: 'plate1',
        conectorDestino: 'J40',
        hilos: 'ORNOYKOR',
        grueso: 0
      },
      {
        id: 'LUCES 2',
        tipo: 'LEDS',
        pines: 4,
        zona: [0.4241601628775025, 0.7956890890327424, 0.7477337728440545, 0.816798011070457],
        abre: 'T',
        color: 'grn',
        marco: 'ldm',
        enPanel: 1,
        esLuz: 1,
        enFila: 1
      }
    ]
  },

  // Tarjeta controladora láser roja, ranura 7
  ldmB7: {
    conectores: [
      {
        id: 'SALIDA 7',
        tipo: 'UF',
        pines: 10,
        zona: [0.19026613020505112, 0.16476686368327237, 0.40840564254205247, 0.20581198986771743],
        abre: 'T',
        color: 'blk',
        marco: 'ldm',
        cable: true,
        destino: 'plate7',
        conectorDestino: 'J40',
        hilos: 'RKNYRKNR',
        grueso: 0
      },
      {
        id: 'LUCES 7',
        tipo: 'LEDS',
        pines: 4,
        zona: [0.4241601628775025, 0.17414860681114552, 0.7477337728440545, 0.19525752884886013],
        abre: 'T',
        color: 'grn',
        marco: 'ldm',
        enPanel: 1,
        esLuz: 1,
        enFila: 1
      }
    ]
  },

  // Tarjeta controladora láser azul, ranura 8
  ldmB8: {
    conectores: [
      {
        id: 'SALIDA 8',
        tipo: 'UF',
        pines: 10,
        zona: [0.19026613020505112, 0.03576789567501642, 0.40840564254205247, 0.0768130218594615],
        abre: 'T',
        color: 'blk',
        marco: 'ldm',
        cable: true,
        destino: 'plate5',
        conectorDestino: 'J40',
        hilos: 'RKNYRKNR',
        grueso: 0
      },
      {
        id: 'LUCES 8',
        tipo: 'LEDS',
        pines: 4,
        zona: [0.4241601628775025, 0.04514963880288958, 0.7477337728440545, 0.06625856084060419],
        abre: 'T',
        color: 'grn',
        marco: 'ldm',
        enPanel: 1,
        esLuz: 1,
        enFila: 1
      }
    ]
  },

  // Módulo de +24 V del LDM, ranura 6
  ldm24: {
    conectores: [
      {
        id: 'SALIDA 6',
        tipo: 'UF',
        pines: 12,
        zona: [0.19026613020505112, 0.29083403696406795, 0.40840564254205247, 0.331879163148513],
        abre: 'T',
        color: 'blk',
        marco: 'ldm',
        cable: true,
        destino: 'miniLsb',
        conectorDestino: 'J110',
        dibujadoEnDestino: 1
      },
      {
        id: 'LUCES 6',
        tipo: 'LEDS',
        pines: 3,
        zona: [0.4241601628775025, 0.3002157800919411, 0.7477337728440545, 0.3213247021296557],
        abre: 'T',
        color: 'grn',
        marco: 'ldm',
        enPanel: 1,
        esLuz: 1,
        enFila: 1
      }
    ]
  }
};
