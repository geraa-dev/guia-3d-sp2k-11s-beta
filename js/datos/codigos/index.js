/*
  Une los códigos del proyector y los del ICMP-X, y los nombres de sus tipos.
*/

import { CODIGOS_DE_MUESTRA } from '../beta.js';
import { CODIGOS_PROYECTOR } from './proyector.js';
import { CODIGOS_ICMPX } from './icmpx.js';

/** Los códigos de muestra, por grupos. */
export const CODIGOS = [...CODIGOS_PROYECTOR, ...CODIGOS_ICMPX]
  .map(({ grupo, codigos }) => ({
    grupo,
    codigos: codigos.filter(({ codigo }) => CODIGOS_DE_MUESTRA.includes(codigo))
  }))
  .filter(({ codigos }) => codigos.length);

/** Tipos de código. "clase" es el color de su etiqueta en el CSS. */
export const TIPOS_CODIGO = {
  error: { clase: 'e', nombre: 'Error', explicacion: 'atender de inmediato' },
  advertencia: { clase: 'w', nombre: 'Advertencia', explicacion: 'programar servicio' },
  precaucion: { clase: 'c', nombre: 'Precaución', explicacion: 'posible problema' },
  informativo: { clase: 'i', nombre: 'Informativo', explicacion: 'no requiere acción inmediata' },
  mantenimiento: { clase: 'm', nombre: 'Mantenimiento', explicacion: 'hay que revisar el equipo' },
  aviso: {
    clase: 'v',
    nombre: 'Aviso',
    explicacion: 'amarillo en pantalla: programar servicio; rojo: atender de inmediato'
  }
};

/** Qué tarjeta va en cada ranura del LDM. */
export const MODULO_POR_RANURA = { 1: 'ldmB1', 2: 'ldmB2', 6: 'ldm24', 7: 'ldmB7', 8: 'ldmB8' };

/** Placas láser azules. */
export const PLACAS_AZULES = ['plate1', 'plate2', 'plate5'];

/** Tarjetas del LDM que alimentan láseres. */
export const MODULOS_LASER = ['ldmB1', 'ldmB2', 'ldmB7', 'ldmB8'];

/** Siglas que aparecen en los textos y la pieza a la que se refieren. */
export const TARJETA_POR_SIGLA = {
  LCB: 'lcb',
  FMCB: 'fmcb',
  miniLSB: 'miniLsb',
  backplane: 'backplane',
  SMPS: 'smpsBoard',
  LDM: 'ldm'
};

/** Conectores que hay que mostrar en algunas causas repetidas. */
export const CONECTORES_POR_CAUSA = {
  lpSens: ['lightProcessor:NTC ROJO', 'lightProcessor:NTC VERDE', 'lightProcessor:NTC AZUL'],
  wLens: ['lensHolder:XAD-12', 'lensHolder:XAD-10', 'lensHolder:XAD-16'],
  lmot: ['lensHolder:MOTOR X', 'lensHolder:MOTOR Y', 'lens:MOTOR ZOOM', 'lens:MOTOR FOCO'],
  pw: ['phosphor:XA-4', 'phosphor:XA-3'],
  j501: ['lightSource:XA-2'],
  lpLoop: ['lightProcessor:ACOPLE ROJO', 'lightProcessor:ACOPLE AZUL']
};

/** Conectores que hay que mostrar en códigos concretos: [código, texto de la causa, conectores]. */
export const CONECTORES_POR_CODIGO = [
  [/^EN4110001/, /Cable/, ['rpc:BOMBA']],
  [/^EN4110201/, /Cable/, [1, 2, 3, 4].map(n => 'ccFans:VENT ' + n)],
  [/^EN4110601/, /Cable/, [5, 6, 7, 8].map(n => 'rpcFans:VENT ' + n)],
  [/^EN4110a01/, /Cable/, ['fan9:VENT 9']],
  [/^EN4110e01/, /Cable/, [13, 14, 15].map(n => 'lpFan:VENT ' + n)],
  [/^EN4110c01/, /Ventilador/, ['smpsFans:VENT 11', 'smpsFans:VENT 12']],
  [/^EN4100b08/, /Cable/, ['airSensor:CONECTOR']],
  [/^EN3001401/, /ausente|desconect/, ['lightSource:SW RUEDA', 'lightSource:XA-2']],
  [/^EN30000(04|08|40|80)/, /LCB|tarjeta|Sensor/i, ['lcb:TEMP LCB']],
  [/^EN3000(04|08|440|480)$/, /enfriador|sensor/i, ['rpcGrey:TEMP AIRE']],
  [/^C0014/, /./, ['sealedSide:TAMPER', 'backplane:J50-54']]
];
