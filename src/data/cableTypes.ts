import type { CableType, CableTypeMeta } from '@/types';

export const CABLE_TYPES: Record<CableType, CableTypeMeta> = {
  'coax-rg6': {
    key: 'coax-rg6',
    name: 'Coax RG-6',
    short: 'COAX',
    color: '#ff8c42',
    description: 'Satellite dish → TBS receiver, 75Ω',
  },
  'bnc-asi': {
    key: 'bnc-asi',
    name: 'BNC ASI 75Ω',
    short: 'ASI',
    color: '#c4ff3e',
    description: 'Digital video transport TBS→MUX, DVB-ASI',
  },
  cat6: {
    key: 'cat6',
    name: 'CAT6 Ethernet',
    short: 'CAT6',
    color: '#4af0ff',
    description: '1Gbps copper Ethernet',
  },
  cat6a: {
    key: 'cat6a',
    name: 'CAT6a Shielded',
    short: 'CAT6A',
    color: '#2ec4d6',
    description: '10Gbps shielded twisted pair',
  },
  'sfp-fiber': {
    key: 'sfp-fiber',
    name: 'SFP+ Fiber',
    short: 'SFP+',
    color: '#ff2e88',
    description: '10G fiber inter-rack uplink',
  },
  'sfp-dac': {
    key: 'sfp-dac',
    name: 'SFP+ DAC',
    short: 'DAC',
    color: '#a855f7',
    description: 'Direct Attach Copper twinax',
  },
  usb: {
    key: 'usb',
    name: 'USB 3.0',
    short: 'USB',
    color: '#ffb347',
    description: 'CardReader → ASTRA, peripheral data',
  },
  power: {
    key: 'power',
    name: 'Power IEC C13',
    short: 'PWR',
    color: '#ff4444',
    description: 'AC 230V power feed',
  },
  'fiber-mm': {
    key: 'fiber-mm',
    name: 'Fiber Multimode',
    short: 'OM4',
    color: '#4a8fff',
    description: 'OM3/OM4 850nm short-range optical',
  },
  'fiber-sm': {
    key: 'fiber-sm',
    name: 'Fiber Singlemode',
    short: 'OS2',
    color: '#9333ea',
    description: 'OS2 1310/1550nm long-range optical',
  },
  rs232: {
    key: 'rs232',
    name: 'RS-232 Serial',
    short: 'SER',
    color: '#6b7689',
    description: 'Console / serial management',
  },
  hdmi: {
    key: 'hdmi',
    name: 'HDMI 2.0',
    short: 'HDMI',
    color: '#ff66bb',
    description: 'Encoder input / monitor out',
  },
};

export const CABLE_TYPE_LIST: CableTypeMeta[] = Object.values(CABLE_TYPES);
