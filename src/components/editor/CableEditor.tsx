import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { CABLE_TYPE_LIST, CABLE_TYPES } from '@/data/cableTypes';
import type { CableType, Status } from '@/types';

interface Props {
  fromDeviceId: string;
  toDeviceId: string;
  onClose: () => void;
  editingId?: string;
}

export function CableEditor({ fromDeviceId, toDeviceId, onClose, editingId }: Props) {
  const devices = useStore((s) => s.devices);
  const cables = useStore((s) => s.cables);
  const addCable = useStore((s) => s.addCable);
  const updateCable = useStore((s) => s.updateCable);

  const existing = editingId ? cables.find((c) => c.id === editingId) : undefined;
  const fromDev = devices.find((d) => d.id === fromDeviceId);
  const toDev = devices.find((d) => d.id === toDeviceId);

  const [type, setType] = useState<CableType>(existing?.type || 'cat6');
  const [fromPort, setFromPort] = useState(existing?.fromPort || '');
  const [toPort, setToPort] = useState(existing?.toPort || '');
  const [vlan, setVlan] = useState(existing?.vlan || '');
  const [status, setStatus] = useState<Status>(existing?.status || 'up');
  const [label, setLabel] = useState(existing?.label || '');

  const submit = () => {
    if (existing) {
      updateCable(existing.id, { type, fromPort, toPort, vlan, status, label });
    } else {
      addCable({ fromDeviceId, toDeviceId, type, fromPort, toPort, vlan, status, label });
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={existing ? 'Edit cable' : 'New cable'}
      subtitle={existing ? '// CABLE EDIT' : '// CABLE NEW'}
      width={560}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* From / To */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 14, alignItems: 'center' }}>
          <div className="card" style={{ padding: 12 }}>
            <div className="caps dim" style={{ marginBottom: 4 }}>FROM</div>
            <div className="mono" style={{ fontSize: 13, fontWeight: 600 }}>{fromDev?.name}</div>
            <div className="caps dim" style={{ fontSize: 9, marginTop: 2 }}>{fromDev?.rackId}</div>
          </div>
          <div className="caps" style={{ color: 'var(--acid)' }}>→</div>
          <div className="card" style={{ padding: 12 }}>
            <div className="caps dim" style={{ marginBottom: 4 }}>TO</div>
            <div className="mono" style={{ fontSize: 13, fontWeight: 600 }}>{toDev?.name}</div>
            <div className="caps dim" style={{ fontSize: 9, marginTop: 2 }}>{toDev?.rackId}</div>
          </div>
        </div>

        {/* Type grid */}
        <div>
          <div className="caps dim" style={{ marginBottom: 10 }}>CABLE TYPE</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {CABLE_TYPE_LIST.map((c) => (
              <button
                key={c.key}
                onClick={() => setType(c.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 12px',
                  background: type === c.key ? 'var(--bg-4)' : 'var(--bg-3)',
                  border: type === c.key ? `1px solid ${c.color}` : '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all .15s',
                }}
                title={c.description}
              >
                <span style={{ width: 8, height: 8, background: c.color, boxShadow: `0 0 6px ${c.color}` }} />
                <div style={{ textAlign: 'left' }}>
                  <div className="mono" style={{ fontSize: 11, fontWeight: 600 }}>{c.short}</div>
                  <div className="caps dim" style={{ fontSize: 8 }}>{c.name.split(' ')[0]}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="dim" style={{ fontSize: 11, marginTop: 8 }}>{CABLE_TYPES[type].description}</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>
            <div className="caps dim" style={{ marginBottom: 8 }}>FROM PORT</div>
            <input className="input" value={fromPort} onChange={(e) => setFromPort(e.target.value)} placeholder="eth1 / OUT-1" />
          </label>
          <label>
            <div className="caps dim" style={{ marginBottom: 8 }}>TO PORT</div>
            <input className="input" value={toPort} onChange={(e) => setToPort(e.target.value)} placeholder="P3 / IN-1" />
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>
            <div className="caps dim" style={{ marginBottom: 8 }}>VLAN (optional)</div>
            <input className="input" value={vlan} onChange={(e) => setVlan(e.target.value)} placeholder="V101" />
          </label>
          <label>
            <div className="caps dim" style={{ marginBottom: 8 }}>STATUS</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['up', 'warn', 'down'] as Status[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className="caps"
                  style={{
                    flex: 1, padding: '10px 8px',
                    background: status === s ? 'var(--bg-4)' : 'var(--bg-3)',
                    border: status === s ? '1px solid var(--acid)' : '1px solid var(--border)',
                    color: status === s ? 'var(--acid)' : 'var(--dim)',
                    cursor: 'pointer',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </label>
        </div>

        <label>
          <div className="caps dim" style={{ marginBottom: 8 }}>LABEL (optional)</div>
          <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Friendly name" />
        </label>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="btn ghost" onClick={onClose}>CANCEL</button>
          <button className="btn" onClick={submit}>{existing ? 'SAVE' : 'CREATE CABLE'}</button>
        </div>
      </div>
    </Modal>
  );
}
