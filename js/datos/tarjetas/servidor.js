/*
  Conectores del servidor ICMP-X: su panel, sus tarjetas de adentro y sus discos.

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

export const tarjetasServidor = {
  // ICMP-X (servidor de medios integrado)
  icmpx: {
    conectores: [
      {
        id: 'AES',
        tipo: 'RJ2',
        pines: 2,
        zona: [0.18668303603668665, 0.22445982798405706, 0.24373510507691196, 0.4615061883784351],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'AUDIO-AES'
      },
      {
        id: 'GPO',
        tipo: 'RJ2',
        pines: 2,
        zona: [0.25059579692352135, 0.22445982798405706, 0.3076478659637466, 0.4615061883784351],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'GPO'
      },
      {
        id: 'GPI',
        tipo: 'RJ2',
        pines: 2,
        zona: [0.3148696468549144, 0.22445982798405706, 0.3719217158951397, 0.4615061883784351],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'GPI'
      },
      {
        id: 'SYNC IN',
        tipo: 'BNC',
        pines: 1,
        zona: [0.3852820105438, 0.2475351374029788, 0.4250018054452228, 0.3629116844975876],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'SYNC IN'
      },
      {
        id: 'SYNC OUT',
        tipo: 'BNC',
        pines: 1,
        zona: [0.4477504152524013, 0.2475351374029788, 0.4874702101538239, 0.3629116844975876],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'OUT'
      },
      {
        id: 'HDMI A',
        tipo: 'HDMI',
        pines: 1,
        zona: [0.5336896078572976, 0.2265575833857772, 0.5831588069617968, 0.28529473463394167],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'HDMI A'
      },
      {
        id: 'HDMI B',
        tipo: 'HDMI',
        pines: 1,
        zona: [0.6199898895067524, 0.2265575833857772, 0.6694590886112515, 0.28529473463394167],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'B'
      },
      {
        id: 'SDI A',
        tipo: 'BNC',
        pines: 1,
        zona: [0.4762764497725139, 0.4908747640025173, 0.5159962446739367, 0.606251311097126],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: '3G-SDI A'
      },
      {
        id: 'SDI B',
        tipo: 'BNC',
        pines: 1,
        zona: [0.5557160395753593, 0.4908747640025173, 0.5954358344767819, 0.606251311097126],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'B'
      },
      {
        id: 'RESET',
        tipo: 'RST',
        pines: 1,
        zona: [0.7095399725572326, 0.2475351374029788, 0.7225391781613346, 0.28529473463394167],
        abre: 'T',
        color: 'blk',
        enPanel: 1,
        letrero: 'RESET',
        esBoton: 1
      },
      {
        id: 'LAN',
        tipo: 'RJ2',
        pines: 2,
        zona: [0.7366216508991116, 0.2265575833857772, 0.793673719939337, 0.46465282148101533],
        abre: 'T',
        color: 'tin',
        enPanel: 1,
        letrero: 'LAN',
        esRed: 1
      },
      {
        id: 'LUCES',
        tipo: 'LEDS',
        pines: 2,
        zona: [0.8027009460532968, 0.2328508495909377, 0.8171445078356322, 0.3209565764631844],
        abre: 'T',
        color: 'grn',
        enPanel: 1,
        esLuz: 1
      },
      {
        id: 'USB 2.0',
        tipo: 'USB2',
        pines: 2,
        zona: [0.8294215353506176, 0.24019299349695827, 0.8702245973857154, 0.37130270610446825],
        abre: 'T',
        color: 'blk',
        enPanel: 1,
        letrero: 'USB 2.0'
      },
      {
        id: 'USB 3.0',
        tipo: 'USB2',
        pines: 2,
        zona: [0.8294215353506176, 0.4824837423956367, 0.8702245973857154, 0.6114956996014266],
        abre: 'T',
        color: 'blu',
        enPanel: 1,
        letrero: 'USB 3.0'
      },
      {
        id: 'LUZ HDD',
        tipo: 'LEDS',
        pines: 2,
        zona: [0.3311186538600419, 0.7153345919865743, 0.34556221564237743, 0.8034403188588211],
        abre: 'T',
        color: 'grn',
        enPanel: 1,
        esLuz: 1,
        sinDibujo: 1
      },
      {
        id: 'J1',
        tipo: 'FIN',
        pines: 0,
        zona: [0.6511, 0, 0.9593, 1],
        abre: 'U',
        color: 'gold',
        marco: 'icmpF',
        entraDirecto: 1,
        destino: 'backplane',
        conectorDestino: 'J400',
        muesca: 255
      },
      {
        id: 'J2',
        tipo: 'FIN',
        pines: 0,
        zona: [0.3371, 0, 0.6332, 1],
        abre: 'U',
        color: 'gold',
        marco: 'icmpF',
        entraDirecto: 1,
        destino: 'backplane',
        conectorDestino: 'J401',
        muesca: 164.5
      },
      {
        id: 'J3',
        tipo: 'FIN',
        pines: 0,
        zona: [0.0107, 0, 0.3089, 1],
        abre: 'U',
        color: 'gold',
        marco: 'icmpF',
        entraDirecto: 1,
        destino: 'backplane',
        conectorDestino: 'J402',
        muesca: 77
      },
      {
        id: 'HDD PWR',
        tipo: 'M4',
        pines: 4,
        zona: [0.4536, 0.1659, 0.4974, 0.2275],
        abre: 'T',
        color: 'nat',
        marco: 'icmpU',
        cable: true,
        destino: 'icmpPlate',
        conectorDestino: 'PODER',
        hilos: 'RYKK'
      },
      {
        id: 'TAMPER',
        tipo: 'W1',
        pines: 7,
        zona: [0.7108, 0.0758, 0.7345, 0.1564],
        abre: 'T',
        color: 'wht',
        marco: 'icmpU',
        cable: true,
        destino: 'icmpPlate',
        conectorDestino: 'SEGURIDAD',
        hilos: 'KNRROYG',
        sinContarPines: 1,
        conFunda: 1
      },
      {
        id: 'CONTROLADORA',
        tipo: 'B2B',
        pines: 0,
        zona: [0.0766, 0.7808, 0.1496, 0.8116],
        abre: 'T',
        color: 'blk',
        marco: 'icmpU',
        entraDirecto: 1,
        destino: 'icmpStorage',
        conectorDestino: 'BASE'
      },
      {
        id: 'FÁBRICA',
        tipo: 'HDR',
        pines: 0,
        zona: [0.2646, 0.4123, 0.4653, 0.7346],
        abre: 'T',
        color: 'blk',
        marco: 'icmpU',
        sinDibujo: 1,
        sinContarPines: 1
      },
      {
        id: 'J5',
        tipo: 'W2',
        pines: 2,
        zona: [0.0507, 0, 0.099, 0.0727],
        abre: 'U',
        color: 'wht',
        marco: 'icmpM',
        cable: true,
        destino: 'icmpPlate',
        conectorDestino: 'J3',
        hilos: 'YK',
        grueso: 1
      },
      {
        id: 'J31',
        tipo: 'W1',
        pines: 3,
        zona: [0.0072, 0.0636, 0.0459, 0.1303],
        abre: 'T',
        color: 'nat',
        marco: 'icmpM',
        sinContarPines: 1
      }
    ]
  },

  // Controladora de discos del ICMP-X
  icmpStorage: {
    conectores: [
      {
        id: 'SATA 1',
        tipo: 'SATA',
        pines: 0,
        zona: [0.0625, -0.0533, 0.3042, 0.0533],
        abre: 'U',
        color: 'blk',
        marco: 'storage',
        cable: true,
        destino: 'icmpPlate',
        conectorDestino: 'SATA 1',
        hilos: 'Q',
        anchoPlano: 7,
        grosorPlano: 2,
        desnivel: -11
      },
      {
        id: 'SATA 2',
        tipo: 'SATA',
        pines: 0,
        zona: [0.3458, -0.0533, 0.5875, 0.0533],
        abre: 'U',
        color: 'blk',
        marco: 'storage',
        cable: true,
        destino: 'icmpPlate',
        conectorDestino: 'SATA 2',
        hilos: 'Q',
        anchoPlano: 7,
        grosorPlano: 2,
        desnivel: -11
      },
      {
        id: 'SATA 3',
        tipo: 'SATA',
        pines: 0,
        zona: [0.6375, -0.0533, 0.8792, 0.0533],
        abre: 'U',
        color: 'blk',
        marco: 'storage',
        cable: true,
        destino: 'icmpPlate',
        conectorDestino: 'SATA 3',
        hilos: 'Q',
        anchoPlano: 7,
        grosorPlano: 2,
        desnivel: -11
      },
      {
        id: 'CONTROL',
        tipo: 'W1',
        pines: 10,
        zona: [0.8525, 0.284, 0.9608, 0.4497],
        abre: 'T',
        color: 'wht',
        marco: 'storage',
        cable: true,
        destino: 'icmpPlate',
        conectorDestino: 'CONTROL',
        hilos: 'KKBRNYLLO',
        sinContarPines: 1,
        conFunda: 1
      },
      {
        id: 'JTAG1',
        tipo: 'HDR',
        pines: 0,
        zona: [0.8333, 0.4538, 0.95, 0.5249],
        abre: 'T',
        color: 'blk',
        marco: 'storage',
        sinContarPines: 1
      },
      {
        id: 'BASE',
        tipo: 'B2B',
        pines: 0,
        zona: [0.3167, 0.7737, 0.65, 0.8121],
        abre: 'T',
        color: 'blk',
        marco: 'storage',
        sinDibujo: 1,
        entraDirecto: 1,
        destino: 'icmpx',
        conectorDestino: 'CONTROLADORA'
      }
    ]
  },

  // Placa de discos del ICMP-X
  icmpPlate: {
    conectores: [
      {
        id: 'SATA 1',
        tipo: 'SATA',
        pines: 0,
        zona: [0.8321, 0.3529, 0.8918, 0.5882],
        abre: 'T',
        color: 'blk',
        marco: 'hddBp',
        cable: true,
        destino: 'icmpStorage',
        conectorDestino: 'SATA 1',
        dibujadoEnDestino: 1
      },
      {
        id: 'SATA 2',
        tipo: 'SATA',
        pines: 0,
        zona: [0.4869, 0.3529, 0.5466, 0.5882],
        abre: 'T',
        color: 'blk',
        marco: 'hddBp',
        cable: true,
        destino: 'icmpStorage',
        conectorDestino: 'SATA 2',
        dibujadoEnDestino: 1
      },
      {
        id: 'SATA 3',
        tipo: 'SATA',
        pines: 0,
        zona: [0.1455, 0.3529, 0.2052, 0.5882],
        abre: 'T',
        color: 'blk',
        marco: 'hddBp',
        cable: true,
        destino: 'icmpStorage',
        conectorDestino: 'SATA 3',
        dibujadoEnDestino: 1
      },
      {
        id: 'CONTROL',
        tipo: 'W1',
        pines: 10,
        zona: [0.3937, 0.3676, 0.4795, 0.5735],
        abre: 'T',
        color: 'wht',
        marco: 'hddBp',
        cable: true,
        destino: 'icmpStorage',
        conectorDestino: 'CONTROL',
        sinContarPines: 1,
        dibujadoEnDestino: 1
      },
      {
        id: 'PODER',
        tipo: 'M4',
        pines: 4,
        zona: [0.306, 0.3235, 0.3433, 0.6176],
        abre: 'T',
        color: 'nat',
        marco: 'hddBp',
        cable: true,
        destino: 'icmpx',
        conectorDestino: 'HDD PWR',
        dibujadoEnDestino: 1
      },
      {
        id: 'LIBRE',
        tipo: 'W1',
        pines: 0,
        zona: [0.75, 0.3676, 0.8172, 0.5735],
        abre: 'T',
        color: 'wht',
        marco: 'hddBp',
        sinContarPines: 1
      },
      {
        id: 'SEGURIDAD',
        tipo: 'W1',
        pines: 7,
        zona: [0.1798, 0.3382, 0.3289, 0.5441],
        abre: 'D',
        color: 'wht',
        marco: 'secB',
        cable: true,
        destino: 'icmpx',
        conectorDestino: 'TAMPER',
        sinContarPines: 1,
        dibujadoEnDestino: 1
      },
      {
        id: 'J3',
        tipo: 'W2',
        pines: 2,
        zona: [0.3596, 0.3382, 0.4474, 0.6029],
        abre: 'T',
        color: 'wht',
        marco: 'secB',
        cable: true,
        destino: 'icmpx',
        conectorDestino: 'J5',
        grueso: 1,
        dibujadoEnDestino: 1
      },
      {
        id: 'J4',
        tipo: 'PADS',
        pines: 0,
        zona: [0.7018, 0.3971, 0.8246, 0.6618],
        abre: 'T',
        color: 'blk',
        marco: 'secB',
        sinContarPines: 1
      },
      {
        id: 'CONTACTOS',
        tipo: 'FIN',
        pines: 0,
        zona: [0.0658, 0, 0.8026, 1],
        abre: 'T',
        color: 'gold',
        marco: 'secF',
        entraDirecto: 1,
        destino: 'backplane',
        conectorDestino: 'J201',
        muesca: 236
      }
    ]
  },

  // Disco 1 del ICMP-X
  disk1: {
    conectores: [
      {
        id: 'CONTACTOS',
        tipo: 'HDC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-192, 115, 118],
          [1, 0, 0],
          [0, 0, 1]
        ],
        tamano: [30, 8],
        entraDirecto: 1,
        destino: 'icmpPlate'
      }
    ]
  },

  // Disco 2 del ICMP-X
  disk2: {
    conectores: [
      {
        id: 'CONTACTOS',
        tipo: 'HDC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-192, 115, 201],
          [1, 0, 0],
          [0, 0, 1]
        ],
        tamano: [28, 8],
        entraDirecto: 1,
        destino: 'icmpPlate'
      }
    ]
  },

  // Disco 3 del ICMP-X
  disk3: {
    conectores: [
      {
        id: 'CONTACTOS',
        tipo: 'HDC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-192, 115, 282],
          [1, 0, 0],
          [0, 0, 1]
        ],
        tamano: [28, 8],
        entraDirecto: 1,
        destino: 'icmpPlate'
      }
    ]
  },

  // Tarjeta de identificación del proyector
  idCard: {
    conectores: [
      {
        id: 'CONTACTOS',
        tipo: 'HDC',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [-79, 243, 296],
          [1, 0, 0],
          [0, 0, 1]
        ],
        tamano: [14, 12],
        sinDibujo: 1,
        entraDirecto: 1,
        destino: 'backplane',
        conectorDestino: 'J60'
      }
    ]
  },

  // Tapa lateral del compartimento sellado
  sealedSide: {
    conectores: [
      {
        id: 'TAMPER',
        tipo: 'SW',
        pines: 0,
        zona: [0, 0, 1, 1],
        abre: 'T',
        color: 'wht',
        lugar: [
          [243, 360, 227],
          [1, 0, 0],
          [0, 0, 1]
        ],
        grupo: 'sw',
        sinDibujo: 1,
        tamano: [60, 40]
      }
    ]
  }
};
