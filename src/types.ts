export type Status = 'up' | 'warn' | 'down';

export type DeviceType =
  | 'tbs'
  | 'astra'
  | 'switch'
  | 'router'
  | 'mux'
  | 'modulator'
  | 'encoder'
  | 'cas'
  | 'pdu'
  | 'ups'
  | 'storage'
  | 'server'
  | 'patch';

export type CableType =
  | 'coax-rg6'
  | 'bnc-asi'
  | 'cat6'
  | 'cat6a'
  | 'sfp-fiber'
  | 'sfp-dac'
  | 'usb'
  | 'power'
  | 'fiber-mm'
  | 'fiber-sm'
  | 'rs232'
  | 'hdmi';

export interface Port {
  id: string;
  number: number;
  name: string;
  type: string;
  status: Status;
}

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  size: number; // U size (1-4)
  ip?: string;
  mac?: string;
  power: number; // watts
  status: Status;
  rackId: string;
  slot: number; // 0-based U position from bottom
  description?: string;
  cpu?: number;
  ram?: number;
  temp?: number;
}

export interface Rack {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  position: number; // x in 3D space
  isOpen: boolean;
  totalU: number; // typical 42
}

export interface Cable {
  id: string;
  fromDeviceId: string;
  toDeviceId: string;
  fromPort?: string;
  toPort?: string;
  type: CableType;
  vlan?: string;
  status: Status;
  label?: string;
}

export interface PduSocket {
  number: number;
  on: boolean;
  load: number; // watts
  deviceId?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR' | 'VIEWER';
}

export interface CableTypeMeta {
  key: CableType;
  name: string;
  short: string;
  color: string;
  description: string;
}
