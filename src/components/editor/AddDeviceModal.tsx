import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { DEVICE_TYPE_LIST } from '@/data/deviceTypes';
import type { DeviceType } from '@/types';

interface Props {
  rackId: string;
  onClose: () => void;
}

export function AddDeviceModal({ rackId, onClose }: Props) {
  const [type, setType] = useState<DeviceType>('switch');
  const [name, setName] = useState('NEW-01');
  const addDevice = useStore((s) => s.addDevice);

  const submit = () => {
    addDevice(rackId, type, name);
    onClose();
  };

  return (
    <Modal open onClose={onClose} title="Add Device" subtitle={`// RACK ${rackId}`} width={520}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label>
          <div className="caps dim" style={{ marginBottom: 8 }}>NAME</div>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="DEVICE-NAME" />
        </label>

        <div>
          <div className="caps dim" style={{ marginBottom: 10 }}>DEVICE TYPE</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
            {DEVICE_TYPE_LIST.map((d) => (
              <button
                key={d.key}
                onClick={() => setType(d.key)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6,
                  padding: '12px 12px',
                  background: type === d.key ? 'var(--bg-4)' : 'var(--bg-3)',
                  border: type === d.key ? `1px solid ${d.color}` : '1px solid var(--border)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all .15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, background: d.color, boxShadow: `0 0 8px ${d.color}` }} />
                  <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>{d.short}</span>
                </div>
                <div className="caps dim" style={{ fontSize: 9 }}>{d.defaultSize}U · {d.defaultPower}W</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="btn ghost" onClick={onClose}>CANCEL</button>
          <button className="btn" onClick={submit}>ADD DEVICE</button>
        </div>
      </div>
    </Modal>
  );
}
