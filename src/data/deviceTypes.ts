import type { DeviceType } from '@/types';

export interface DeviceTypeMeta {
  key: DeviceType;
  name: string;
  short: string;
  color: string;
  defaultSize: number;
  defaultPower: number;
  description: string;
}

export const DEVICE_TYPES: Record<DeviceType, DeviceTypeMeta> = {
  tbs: {
    key: 'tbs',
    name: 'TBS Receiver',
    short: 'TBS',
    color: '#c4ff3e',
    defaultSize: 1,
    defaultPower: 35,
    description: 'Satellite IRD / DVB-S2 receiver',
  },
  astra: {
    key: 'astra',
    name: 'ASTRA Server',
    short: 'ASTRA',
    color: '#4af0ff',
    defaultSize: 2,
    defaultPower: 180,
    description: 'Streaming / IPTV head-end server',
  },
  switch: {
    key: 'switch',
    name: 'L3 Switch',
    short: 'SW',
    color: '#4a8fff',
    defaultSize: 1,
    defaultPower: 80,
    description: 'Managed Layer-3 switch',
  },
  router: {
    key: 'router',
    name: 'MikroTik Router',
    short: 'RTR',
    color: '#ff8c42',
    defaultSize: 1,
    defaultPower: 45,
    description: 'RouterOS edge router',
  },
  mux: {
    key: 'mux',
    name: 'Multiplexer',
    short: 'MUX',
    color: '#a855f7',
    defaultSize: 1,
    defaultPower: 60,
    description: 'TS multiplexer / remuxer',
  },
  modulator: {
    key: 'modulator',
    name: 'Modulator',
    short: 'MOD',
    color: '#ff2e88',
    defaultSize: 1,
    defaultPower: 70,
    description: 'DVB-T/C modulator',
  },
  encoder: {
    key: 'encoder',
    name: 'Encoder',
    short: 'ENC',
    color: '#ffb347',
    defaultSize: 1,
    defaultPower: 90,
    description: 'H.264/HEVC encoder',
  },
  cas: {
    key: 'cas',
    name: 'CAS Server',
    short: 'CAS',
    color: '#9333ea',
    defaultSize: 2,
    defaultPower: 220,
    description: 'Conditional Access System',
  },
  pdu: {
    key: 'pdu',
    name: 'Smart PDU',
    short: 'PDU',
    color: '#ff4444',
    defaultSize: 1,
    defaultPower: 5,
    description: 'Switched power distribution unit',
  },
  ups: {
    key: 'ups',
    name: 'UPS',
    short: 'UPS',
    color: '#2ec4d6',
    defaultSize: 3,
    defaultPower: 25,
    description: 'Uninterruptible power supply',
  },
  storage: {
    key: 'storage',
    name: 'NAS / Storage',
    short: 'STG',
    color: '#4af0ff',
    defaultSize: 2,
    defaultPower: 140,
    description: 'NAS / storage array',
  },
  server: {
    key: 'server',
    name: 'Linux Server',
    short: 'SRV',
    color: '#c4ff3e',
    defaultSize: 1,
    defaultPower: 250,
    description: 'Generic compute server',
  },
  patch: {
    key: 'patch',
    name: 'Patch Panel',
    short: 'PATCH',
    color: '#6b7689',
    defaultSize: 1,
    defaultPower: 0,
    description: 'Passive patch panel',
  },
};

export const DEVICE_TYPE_LIST: DeviceTypeMeta[] = Object.values(DEVICE_TYPES);
