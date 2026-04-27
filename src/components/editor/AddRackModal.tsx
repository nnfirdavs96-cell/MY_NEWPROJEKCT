import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';

const COLORS = ['#c4ff3e', '#4af0ff', '#ff2e88', '#ffb347', '#a855f7', '#4a8fff', '#ff8c42', '#2ec4d6'];

export function AddRackModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('A-06');
  const [subtitle, setSubtitle] = useState('NEW RACK');
  const [color, setColor] = useState(COLORS[0]);
  const addRack = useStore((s) => s.addRack);

  const submit = () => {
    if (!name.trim()) return;
    addRack(name.trim(), subtitle.trim(), color);
    onClose();
  };

  return (
    <Modal open onClose={onClose} title="New Rack" subtitle="// CREATE">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label>
          <div className="caps dim" style={{ marginBottom: 8 }}>RACK ID</div>
          <input className="input" value={name} onChange={(e) => setName(e.target.value.toUpperCase())} placeholder="A-06" maxLength={8} />
        </label>
        <label>
          <div className="caps dim" style={{ marginBottom: 8 }}>SUBTITLE</div>
          <input className="input" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="MAIN / DESCRIPTION" />
        </label>
        <div>
          <div className="caps dim" style={{ marginBottom: 8 }}>ACCENT COLOR</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 6 }}>
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{
                  height: 36, background: c,
                  border: color === c ? '2px solid var(--ink)' : '2px solid transparent',
                  cursor: 'pointer',
                  boxShadow: color === c ? `0 0 12px ${c}` : 'none',
                }}
              />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="btn ghost" onClick={onClose}>CANCEL</button>
          <button className="btn" onClick={submit}>CREATE</button>
        </div>
      </div>
    </Modal>
  );
}
