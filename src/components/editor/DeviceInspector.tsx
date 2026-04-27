import { useStore } from '@/store/useStore';
import { CABLE_TYPES } from '@/data/cableTypes';
import { DEVICE_TYPES } from '@/data/deviceTypes';
import { motion } from 'framer-motion';
import { Power, RefreshCw, Trash2, Activity, Edit3 } from 'lucide-react';
import { useState } from 'react';

interface Props {
  deviceId: string;
  onClose: () => void;
  onEditCable: (cableId: string) => void;
}

export function DeviceInspector({ deviceId, onClose, onEditCable }: Props) {
  const device = useStore((s) => s.devices.find((d) => d.id === deviceId));
  const cables = useStore((s) => s.cables.filter((c) => c.fromDeviceId === deviceId || c.toDeviceId === deviceId));
  const updateDevice = useStore((s) => s.updateDevice);
  const removeDevice = useStore((s) => s.removeDevice);
  const rebootDevice = useStore((s) => s.rebootDevice);
  const pushLog = useStore((s) => s.pushLog);
  const allDevices = useStore((s) => s.devices);

  const [editName, setEditName] = useState(false);
  const [name, setName] = useState(device?.name || '');
  const [editIp, setEditIp] = useState(false);
  const [ip, setIp] = useState(device?.ip || '');

  if (!device) return null;
  const meta = DEVICE_TYPES[device.type];

  const saveName = () => {
    if (name.trim()) updateDevice(device.id, { name: name.trim() });
    setEditName(false);
  };
  const saveIp = () => {
    updateDevice(device.id, { ip: ip.trim() || undefined });
    setEditIp(false);
  };

  const onReboot = () => {
    rebootDevice(device.id);
  };

  const onShutdown = () => {
    if (!confirm(`Shut down ${device.name}?`)) return;
    updateDevice(device.id, { status: 'down' });
    pushLog({ level: 'warn', source: device.type, message: `${device.name}: shutdown` });
  };

  const onDelete = () => {
    if (!confirm(`Delete device ${device.name}? All connected cables will be removed.`)) return;
    removeDevice(device.id);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span style={{ width: 10, height: 10, background: meta.color, boxShadow: `0 0 8px ${meta.color}` }} />
          <span className="caps dim">{meta.name}</span>
          <span className="dot" style={{ background: device.status === 'up' ? 'var(--acid)' : device.status === 'warn' ? 'var(--amber)' : 'var(--magenta)', marginLeft: 'auto', boxShadow: `0 0 6px ${device.status === 'up' ? 'var(--acid)' : 'var(--magenta)'}` }} />
        </div>
        {editName ? (
          <input
            autoFocus
            value={name}
            className="input"
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => e.key === 'Enter' && saveName()}
          />
        ) : (
          <div onClick={() => { setName(device.name); setEditName(true); }} style={{ cursor: 'text', fontSize: 20, fontWeight: 700, letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: 8 }}>
            {device.name} <Edit3 size={13} className="dim" />
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)' }}>
        <Mini label="CPU"  value={`${device.cpu ?? 0}%`} />
        <Mini label="RAM"  value={`${device.ram ?? 0}%`} />
        <Mini label="TEMP" value={`${device.temp ?? 0}°`} />
      </div>

      {/* Identifiers */}
      <div className="card" style={{ padding: 14 }}>
        <Row label="ID"   value={device.id} />
        <Row label="RACK" value={device.rackId} />
        <Row label="SLOT" value={`U${device.slot + 1}–U${device.slot + device.size}`} />
        <Row label="POWER" value={`${device.power}W`} />
        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', alignItems: 'center', padding: '6px 0' }}>
          <span className="caps dim" style={{ fontSize: 9 }}>IP</span>
          {editIp ? (
            <input
              autoFocus
              value={ip}
              className="input"
              style={{ padding: '6px 8px', fontSize: 12 }}
              onChange={(e) => setIp(e.target.value)}
              onBlur={saveIp}
              onKeyDown={(e) => e.key === 'Enter' && saveIp()}
            />
          ) : (
            <span
              onClick={() => { setIp(device.ip || ''); setEditIp(true); }}
              className="mono"
              style={{ fontSize: 12, cursor: 'text', color: device.ip ? 'var(--acid)' : 'var(--dim)' }}
            >
              {device.ip || '—'} <Edit3 size={11} style={{ display: 'inline-block', verticalAlign: 'middle', opacity: 0.5 }} />
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button className="btn ghost" onClick={onReboot} style={{ padding: '10px 12px' }}>
          <RefreshCw size={13} /> REBOOT
        </button>
        <button className="btn ghost" onClick={onShutdown} style={{ padding: '10px 12px' }}>
          <Power size={13} /> SHUTDOWN
        </button>
        <button
          className="btn ghost"
          onClick={() => pushLog({ level: 'info', source: device.type, message: `SNMP walk of ${device.name}: 1.3.6.1.2.1.1.1.0 = "${meta.name}"` })}
          style={{ padding: '10px 12px' }}
        >
          <Activity size={13} /> SNMP
        </button>
        <button className="btn danger" onClick={onDelete} style={{ padding: '10px 12px' }}>
          <Trash2 size={13} /> DELETE
        </button>
      </div>

      {/* Cables */}
      <div>
        <div className="caps dim" style={{ marginBottom: 10 }}>// CABLES ({cables.length})</div>
        {cables.length === 0 && <div className="dim" style={{ fontSize: 12 }}>No cables connected.</div>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {cables.map((c) => {
            const otherId = c.fromDeviceId === device.id ? c.toDeviceId : c.fromDeviceId;
            const other = allDevices.find((d) => d.id === otherId);
            const tm = CABLE_TYPES[c.type];
            const isOut = c.fromDeviceId === device.id;
            return (
              <button
                key={c.id}
                onClick={() => onEditCable(c.id)}
                className="card hoverable"
                style={{ padding: '10px 12px', textAlign: 'left', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 6, height: 6, background: tm.color, boxShadow: `0 0 4px ${tm.color}` }} />
                  <span className="caps mono" style={{ fontSize: 10, color: tm.color, width: 36 }}>{tm.short}</span>
                  <span className="caps dim" style={{ fontSize: 10 }}>{isOut ? '→' : '←'}</span>
                  <span className="mono" style={{ fontSize: 11, flex: 1 }}>{other?.name || '???'}</span>
                  <span className="dot" style={{ background: c.status === 'up' ? 'var(--acid)' : c.status === 'warn' ? 'var(--amber)' : 'var(--magenta)' }} />
                </div>
                {(c.fromPort || c.toPort || c.vlan) && (
                  <div className="mono dim" style={{ fontSize: 10, marginTop: 4 }}>
                    {c.fromPort && `${c.fromPort} → ${c.toPort || '?'}`}
                    {c.vlan && ` · ${c.vlan}`}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: 'var(--bg-2)', padding: '12px 12px' }}>
      <div className="caps dim" style={{ fontSize: 9 }}>{label}</div>
      <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{value}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', alignItems: 'center', padding: '6px 0' }}>
      <span className="caps dim" style={{ fontSize: 9 }}>{label}</span>
      <span className="mono" style={{ fontSize: 12 }}>{value}</span>
    </div>
  );
}
