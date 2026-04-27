import type { Cable, Device, Rack } from '@/types';

export const SEED_RACKS: Rack[] = [
  { id: 'A-01', name: 'A-01', subtitle: 'MAIN / CORE NETWORK', color: '#c4ff3e', position: -8, isOpen: false, totalU: 18 },
  { id: 'A-02', name: 'A-02', subtitle: 'MUX / SAT INPUTS',   color: '#4af0ff', position: -4, isOpen: false, totalU: 18 },
  { id: 'A-03', name: 'A-03', subtitle: 'MOD / RF OUTPUT',    color: '#ff2e88', position:  0, isOpen: false, totalU: 18 },
  { id: 'A-04', name: 'A-04', subtitle: 'ENC / TRANSCODE',    color: '#ffb347', position:  4, isOpen: false, totalU: 18 },
  { id: 'A-05', name: 'A-05', subtitle: 'CAS / SUBSCRIBERS',  color: '#a855f7', position:  8, isOpen: false, totalU: 18 },
];

let did = 0;
const dev = (
  id: string,
  rackId: string,
  slot: number,
  size: number,
  type: Device['type'],
  name: string,
  power: number,
  ip?: string,
  status: Device['status'] = 'up',
): Device => ({
  id,
  rackId,
  slot,
  size,
  type,
  name,
  power,
  status,
  ip,
  cpu: Math.round(15 + Math.random() * 60),
  ram: Math.round(20 + Math.random() * 70),
  temp: Math.round(34 + Math.random() * 18),
});

export const SEED_DEVICES: Device[] = [
  // RACK A-01 — MAIN
  dev('d-rtr-01', 'A-01', 16, 1, 'router',  'MikroTik CCR2004', 45, '10.10.0.1'),
  dev('d-sw-01',  'A-01', 14, 1, 'switch',  'MTX-SW48 CORE',    80, '10.10.0.2'),
  dev('d-sw-02',  'A-01', 13, 1, 'switch',  'MTX-SW24 MGMT',    65, '10.10.0.3'),
  dev('d-srv-01', 'A-01', 11, 1, 'server',  'NETCORE-MGMT',    250, '10.10.0.10'),
  dev('d-srv-02', 'A-01', 10, 1, 'server',  'NETCORE-MON',     250, '10.10.0.11'),
  dev('d-stg-01', 'A-01',  7, 2, 'storage', 'NAS-A-01',        140, '10.10.0.20'),
  dev('d-ups-01', 'A-01',  3, 3, 'ups',     'APC SRT 6000',     25),
  dev('d-pdu-01', 'A-01',  1, 1, 'pdu',     'PDU-A-01',          5, '10.10.99.1'),
  dev('d-pat-01', 'A-01', 17, 1, 'patch',   'PATCH-CORE-48',     0),

  // RACK A-02 — MUX / SAT
  dev('d-tbs-01', 'A-02', 17, 1, 'tbs', 'TBS-6909 #1', 35, '10.10.2.11'),
  dev('d-tbs-02', 'A-02', 16, 1, 'tbs', 'TBS-6909 #2', 35, '10.10.2.12'),
  dev('d-tbs-03', 'A-02', 15, 1, 'tbs', 'TBS-6909 #3', 35, '10.10.2.13', 'warn'),
  dev('d-tbs-04', 'A-02', 14, 1, 'tbs', 'TBS-6909 #4', 35, '10.10.2.14'),
  dev('d-mux-01', 'A-02', 12, 1, 'mux', 'PBI-MUX-A',   60, '10.10.2.20'),
  dev('d-mux-02', 'A-02', 11, 1, 'mux', 'PBI-MUX-B',   60, '10.10.2.21'),
  dev('d-ast-01', 'A-02',  8, 2, 'astra', 'ASTRA-IPTV-1', 180, '10.10.2.30'),
  dev('d-ups-02', 'A-02',  3, 3, 'ups',  'APC SRT 5000',  25),
  dev('d-pdu-02', 'A-02',  1, 1, 'pdu',  'PDU-A-02',       5, '10.10.99.2'),

  // RACK A-03 — MOD
  dev('d-mod-01', 'A-03', 17, 1, 'modulator', 'PBI MOD-1', 70, '10.10.3.11'),
  dev('d-mod-02', 'A-03', 16, 1, 'modulator', 'PBI MOD-2', 70, '10.10.3.12'),
  dev('d-mod-03', 'A-03', 15, 1, 'modulator', 'PBI MOD-3', 70, '10.10.3.13'),
  dev('d-mod-04', 'A-03', 14, 1, 'modulator', 'PBI MOD-4', 70, '10.10.3.14', 'warn'),
  dev('d-sw-03',  'A-03', 12, 1, 'switch',    'MTX-SW24 RF', 65, '10.10.3.2'),
  dev('d-pat-02', 'A-03', 10, 1, 'patch',     'RF-PATCH',  0),
  dev('d-ups-03', 'A-03',  3, 3, 'ups',       'APC SRT 5000', 25),
  dev('d-pdu-03', 'A-03',  1, 1, 'pdu',       'PDU-A-03', 5, '10.10.99.3'),

  // RACK A-04 — ENC
  dev('d-enc-01', 'A-04', 17, 1, 'encoder', 'NIAGARA ENC-1', 90, '10.10.4.11'),
  dev('d-enc-02', 'A-04', 16, 1, 'encoder', 'NIAGARA ENC-2', 90, '10.10.4.12'),
  dev('d-enc-03', 'A-04', 15, 1, 'encoder', 'NIAGARA ENC-3', 90, '10.10.4.13'),
  dev('d-enc-04', 'A-04', 14, 1, 'encoder', 'NIAGARA ENC-4', 90, '10.10.4.14'),
  dev('d-srv-03', 'A-04', 11, 1, 'server',  'TRANSCODE-A',  250, '10.10.4.20'),
  dev('d-srv-04', 'A-04', 10, 1, 'server',  'TRANSCODE-B',  250, '10.10.4.21'),
  dev('d-pdu-04', 'A-04',  1, 1, 'pdu',     'PDU-A-04',       5, '10.10.99.4'),

  // RACK A-05 — CAS
  dev('d-cas-01', 'A-05', 16, 2, 'cas',    'CAS-PRIMARY',  220, '10.10.5.11'),
  dev('d-cas-02', 'A-05', 13, 2, 'cas',    'CAS-SECONDARY', 220, '10.10.5.12'),
  dev('d-srv-05', 'A-05', 11, 1, 'server', 'CAS-DB',       250, '10.10.5.20'),
  dev('d-stg-02', 'A-05',  8, 2, 'storage', 'NAS-CAS-A',   140, '10.10.5.30'),
  dev('d-ups-04', 'A-05',  3, 3, 'ups',    'APC SRT 6000',  25),
  dev('d-pdu-05', 'A-05',  1, 1, 'pdu',    'PDU-A-05',       5, '10.10.99.5'),
];

export const SEED_CABLES: Cable[] = [
  // Rack A-02 internal — sat receivers → mux
  { id: 'c-001', fromDeviceId: 'd-tbs-01', toDeviceId: 'd-mux-01', fromPort: 'OUT-1',  toPort: 'IN-1',  type: 'bnc-asi', status: 'up',   label: 'TBS1→MUX-A' },
  { id: 'c-002', fromDeviceId: 'd-tbs-02', toDeviceId: 'd-mux-01', fromPort: 'OUT-1',  toPort: 'IN-2',  type: 'bnc-asi', status: 'up',   label: 'TBS2→MUX-A' },
  { id: 'c-003', fromDeviceId: 'd-tbs-03', toDeviceId: 'd-mux-02', fromPort: 'OUT-1',  toPort: 'IN-1',  type: 'bnc-asi', status: 'warn', label: 'TBS3→MUX-B' },
  { id: 'c-004', fromDeviceId: 'd-tbs-04', toDeviceId: 'd-mux-02', fromPort: 'OUT-1',  toPort: 'IN-2',  type: 'bnc-asi', status: 'up',   label: 'TBS4→MUX-B' },
  { id: 'c-005', fromDeviceId: 'd-mux-01', toDeviceId: 'd-ast-01', fromPort: 'IP-OUT', toPort: 'eth1',  type: 'cat6',    status: 'up',   vlan: 'V101' },
  { id: 'c-006', fromDeviceId: 'd-mux-02', toDeviceId: 'd-ast-01', fromPort: 'IP-OUT', toPort: 'eth2',  type: 'cat6',    status: 'up',   vlan: 'V102' },

  // Rack A-01 internal
  { id: 'c-010', fromDeviceId: 'd-rtr-01', toDeviceId: 'd-sw-01',  fromPort: 'eth1',   toPort: 'P1',    type: 'cat6a',   status: 'up',   label: 'RTR↔SW-CORE' },
  { id: 'c-011', fromDeviceId: 'd-sw-01',  toDeviceId: 'd-sw-02',  fromPort: 'P24',    toPort: 'P1',    type: 'cat6',    status: 'up',   vlan: 'V1'  },
  { id: 'c-012', fromDeviceId: 'd-srv-01', toDeviceId: 'd-sw-02',  fromPort: 'eth0',   toPort: 'P3',    type: 'cat6',    status: 'up' },
  { id: 'c-013', fromDeviceId: 'd-srv-02', toDeviceId: 'd-sw-02',  fromPort: 'eth0',   toPort: 'P4',    type: 'cat6',    status: 'up' },
  { id: 'c-014', fromDeviceId: 'd-stg-01', toDeviceId: 'd-sw-01',  fromPort: 'sfp1',   toPort: 'SFP1',  type: 'sfp-fiber', status: 'up' },

  // Rack A-03
  { id: 'c-020', fromDeviceId: 'd-mod-01', toDeviceId: 'd-pat-02', fromPort: 'RF-OUT', toPort: 'P1',    type: 'coax-rg6', status: 'up' },
  { id: 'c-021', fromDeviceId: 'd-mod-02', toDeviceId: 'd-pat-02', fromPort: 'RF-OUT', toPort: 'P2',    type: 'coax-rg6', status: 'up' },
  { id: 'c-022', fromDeviceId: 'd-mod-03', toDeviceId: 'd-pat-02', fromPort: 'RF-OUT', toPort: 'P3',    type: 'coax-rg6', status: 'up' },
  { id: 'c-023', fromDeviceId: 'd-mod-04', toDeviceId: 'd-pat-02', fromPort: 'RF-OUT', toPort: 'P4',    type: 'coax-rg6', status: 'down' },
  { id: 'c-024', fromDeviceId: 'd-sw-03',  toDeviceId: 'd-mod-01', fromPort: 'P1',     toPort: 'IP-IN', type: 'cat6',    status: 'up' },
  { id: 'c-025', fromDeviceId: 'd-sw-03',  toDeviceId: 'd-mod-02', fromPort: 'P2',     toPort: 'IP-IN', type: 'cat6',    status: 'up' },

  // Rack A-04
  { id: 'c-030', fromDeviceId: 'd-enc-01', toDeviceId: 'd-srv-03', fromPort: 'OUT',    toPort: 'eth1',  type: 'cat6a',   status: 'up' },
  { id: 'c-031', fromDeviceId: 'd-enc-02', toDeviceId: 'd-srv-03', fromPort: 'OUT',    toPort: 'eth2',  type: 'cat6a',   status: 'up' },
  { id: 'c-032', fromDeviceId: 'd-enc-03', toDeviceId: 'd-srv-04', fromPort: 'OUT',    toPort: 'eth1',  type: 'cat6a',   status: 'up' },
  { id: 'c-033', fromDeviceId: 'd-enc-04', toDeviceId: 'd-srv-04', fromPort: 'OUT',    toPort: 'eth2',  type: 'cat6a',   status: 'up' },

  // Rack A-05
  { id: 'c-040', fromDeviceId: 'd-cas-01', toDeviceId: 'd-srv-05', fromPort: 'eth0',   toPort: 'eth0',  type: 'cat6a',   status: 'up' },
  { id: 'c-041', fromDeviceId: 'd-cas-02', toDeviceId: 'd-srv-05', fromPort: 'eth0',   toPort: 'eth1',  type: 'cat6a',   status: 'up' },
  { id: 'c-042', fromDeviceId: 'd-cas-01', toDeviceId: 'd-stg-02', fromPort: 'sfp1',   toPort: 'SFP1',  type: 'sfp-fiber', status: 'up' },

  // INTER-RACK uplinks (fiber backbone)
  { id: 'c-100', fromDeviceId: 'd-sw-01',  toDeviceId: 'd-ast-01', fromPort: 'SFP2',   toPort: 'SFP1',  type: 'fiber-mm', status: 'up', label: 'A01↔A02 fiber' },
  { id: 'c-101', fromDeviceId: 'd-sw-01',  toDeviceId: 'd-sw-03',  fromPort: 'SFP3',   toPort: 'SFP1',  type: 'fiber-mm', status: 'up', label: 'A01↔A03 fiber' },
  { id: 'c-102', fromDeviceId: 'd-sw-01',  toDeviceId: 'd-srv-03', fromPort: 'SFP4',   toPort: 'SFP1',  type: 'fiber-sm', status: 'up', label: 'A01↔A04 fiber' },
  { id: 'c-103', fromDeviceId: 'd-sw-01',  toDeviceId: 'd-cas-01', fromPort: 'SFP5',   toPort: 'SFP1',  type: 'fiber-sm', status: 'up', label: 'A01↔A05 fiber' },
];
