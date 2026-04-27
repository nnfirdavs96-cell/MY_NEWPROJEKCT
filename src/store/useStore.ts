import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cable, CableType, Device, DeviceType, Rack, Status, User } from '@/types';
import { SEED_CABLES, SEED_DEVICES, SEED_RACKS } from '@/data/seed';
import { DEVICE_TYPES } from '@/data/deviceTypes';

interface ConsoleLine {
  id: string;
  ts: number;
  level: 'info' | 'warn' | 'error';
  source: string;
  message: string;
}

interface State {
  user: User | null;
  racks: Rack[];
  devices: Device[];
  cables: Cable[];
  pduSockets: Record<string, boolean[]>; // rackId -> 12 socket booleans
  consoleLog: ConsoleLine[];

  login: (username: string) => void;
  logout: () => void;

  addRack: (name: string, subtitle: string, color: string) => Rack;
  removeRack: (id: string) => void;
  updateRack: (id: string, patch: Partial<Rack>) => void;

  addDevice: (rackId: string, type: DeviceType, name?: string, slot?: number) => Device;
  removeDevice: (id: string) => void;
  updateDevice: (id: string, patch: Partial<Device>) => void;
  rebootDevice: (id: string) => void;

  addCable: (cable: Omit<Cable, 'id'>) => Cable;
  removeCable: (id: string) => void;
  updateCable: (id: string, patch: Partial<Cable>) => void;

  togglePduSocket: (rackId: string, n: number) => void;

  pushLog: (line: Omit<ConsoleLine, 'id' | 'ts'>) => void;
  clearLog: () => void;

  resetSeed: () => void;
}

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
const now = () => Date.now();

const initialPdu = (): Record<string, boolean[]> => {
  const m: Record<string, boolean[]> = {};
  for (const r of SEED_RACKS) {
    m[r.id] = Array.from({ length: 12 }, (_, i) => i < 9);
  }
  return m;
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      user: null,
      racks: SEED_RACKS,
      devices: SEED_DEVICES,
      cables: SEED_CABLES,
      pduSockets: initialPdu(),
      consoleLog: [
        { id: uid('log'), ts: now(), level: 'info', source: 'system', message: 'NETCORE.OPS platform initialized' },
        { id: uid('log'), ts: now(), level: 'info', source: 'mikrotik', message: 'RouterOS poller ready @ 10.10.0.1' },
      ],

      login: (username) => set({
        user: { id: uid('u'), username, email: `${username}@netcore.ops`, role: 'ADMIN' },
      }),

      logout: () => set({ user: null }),

      addRack: (name, subtitle, color) => {
        const racks = get().racks;
        const lastX = racks.length ? Math.max(...racks.map((r) => r.position)) : -8;
        const rack: Rack = {
          id: name.toUpperCase(),
          name: name.toUpperCase(),
          subtitle,
          color,
          position: lastX + 4,
          isOpen: false,
          totalU: 18,
        };
        set({
          racks: [...racks, rack],
          pduSockets: { ...get().pduSockets, [rack.id]: Array(12).fill(false) },
        });
        get().pushLog({ level: 'info', source: 'system', message: `Created rack ${rack.id}` });
        return rack;
      },

      removeRack: (id) => {
        const devices = get().devices.filter((d) => d.rackId !== id);
        const removedDeviceIds = new Set(get().devices.filter((d) => d.rackId === id).map((d) => d.id));
        const cables = get().cables.filter((c) => !removedDeviceIds.has(c.fromDeviceId) && !removedDeviceIds.has(c.toDeviceId));
        const { [id]: _, ...rest } = get().pduSockets;
        set({
          racks: get().racks.filter((r) => r.id !== id),
          devices,
          cables,
          pduSockets: rest,
        });
        get().pushLog({ level: 'warn', source: 'system', message: `Removed rack ${id} and all dependents` });
      },

      updateRack: (id, patch) => set({
        racks: get().racks.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }),

      addDevice: (rackId, type, name, slot) => {
        const meta = DEVICE_TYPES[type];
        const usedSlots = new Set(get().devices.filter((d) => d.rackId === rackId).flatMap((d) => Array.from({ length: d.size }, (_, k) => d.slot + k)));
        let placeAt = slot ?? 0;
        if (slot === undefined) {
          for (let i = 0; i < 18; i++) {
            let ok = true;
            for (let k = 0; k < meta.defaultSize; k++) {
              if (usedSlots.has(i + k) || i + k >= 18) { ok = false; break; }
            }
            if (ok) { placeAt = i; break; }
          }
        }
        const device: Device = {
          id: uid('d'),
          rackId,
          slot: placeAt,
          size: meta.defaultSize,
          type,
          name: name || `${meta.short}-NEW`,
          power: meta.defaultPower,
          status: 'up',
          cpu: 20, ram: 30, temp: 38,
        };
        set({ devices: [...get().devices, device] });
        get().pushLog({ level: 'info', source: 'system', message: `Added device ${device.name} (${meta.name}) → ${rackId}` });
        return device;
      },

      removeDevice: (id) => {
        const cables = get().cables.filter((c) => c.fromDeviceId !== id && c.toDeviceId !== id);
        const dev = get().devices.find((d) => d.id === id);
        set({ devices: get().devices.filter((d) => d.id !== id), cables });
        if (dev) get().pushLog({ level: 'warn', source: 'system', message: `Removed device ${dev.name}` });
      },

      updateDevice: (id, patch) => set({
        devices: get().devices.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      }),

      rebootDevice: (id) => {
        const dev = get().devices.find((d) => d.id === id);
        if (!dev) return;
        get().updateDevice(id, { status: 'warn' });
        get().pushLog({ level: 'warn', source: dev.type, message: `${dev.name}: reboot initiated` });
        setTimeout(() => {
          get().updateDevice(id, { status: 'up' });
          get().pushLog({ level: 'info', source: dev.type, message: `${dev.name}: back online` });
        }, 3000);
      },

      addCable: (data) => {
        const cable: Cable = { id: uid('c'), ...data };
        set({ cables: [...get().cables, cable] });
        get().pushLog({ level: 'info', source: 'cable', message: `+ cable ${data.type} ${data.fromDeviceId}→${data.toDeviceId}` });
        return cable;
      },

      removeCable: (id) => {
        set({ cables: get().cables.filter((c) => c.id !== id) });
        get().pushLog({ level: 'warn', source: 'cable', message: `Removed cable ${id}` });
      },

      updateCable: (id, patch) => set({
        cables: get().cables.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }),

      togglePduSocket: (rackId, n) => {
        const arr = [...(get().pduSockets[rackId] || Array(12).fill(false))];
        arr[n] = !arr[n];
        set({ pduSockets: { ...get().pduSockets, [rackId]: arr } });
        get().pushLog({
          level: arr[n] ? 'info' : 'warn',
          source: 'pdu',
          message: `${rackId} socket #${n + 1} → ${arr[n] ? 'ON' : 'OFF'}`,
        });
      },

      pushLog: (line) => {
        const entry: ConsoleLine = { id: uid('log'), ts: now(), ...line };
        const log = [...get().consoleLog, entry];
        set({ consoleLog: log.slice(-200) });
      },

      clearLog: () => set({ consoleLog: [] }),

      resetSeed: () => set({
        racks: SEED_RACKS,
        devices: SEED_DEVICES,
        cables: SEED_CABLES,
        pduSockets: initialPdu(),
      }),
    }),
    {
      name: 'netcore-ops-store',
      partialize: (s) => ({
        user: s.user,
        racks: s.racks,
        devices: s.devices,
        cables: s.cables,
        pduSockets: s.pduSockets,
      }),
    },
  ),
);

export type CableTypeKey = CableType;
export type StatusKey = Status;
