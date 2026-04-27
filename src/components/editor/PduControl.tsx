import { useStore } from '@/store/useStore';
import { Power, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  rackId: string;
}

export function PduControl({ rackId }: Props) {
  const sockets = useStore((s) => s.pduSockets[rackId] || Array(12).fill(false));
  const toggle = useStore((s) => s.togglePduSocket);
  const devices = useStore((s) => s.devices.filter((d) => d.rackId === rackId));
  const pushLog = useStore((s) => s.pushLog);

  const totalLoad = sockets.reduce((s, on, i) => {
    if (!on) return s;
    const d = devices[i];
    return s + (d?.power ?? 0);
  }, 0);
  const onCount = sockets.filter(Boolean).length;

  const cycle = (i: number) => {
    if (!sockets[i]) return;
    pushLog({ level: 'warn', source: 'pdu', message: `${rackId} socket #${i + 1} → cycle (off→on)` });
    toggle(rackId, i);
    setTimeout(() => toggle(rackId, i), 1200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div className="caps dim" style={{ marginBottom: 6 }}>// PDU CONTROL</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{rackId} PDU</div>
        <div className="mono dim" style={{ fontSize: 11, marginTop: 4 }}>
          {onCount} / 12 active · {totalLoad}W draw
        </div>
      </div>

      <div className="card" style={{ padding: 14 }}>
        <div className="caps dim" style={{ fontSize: 9, marginBottom: 12 }}>SOCKETS · CLICK TO TOGGLE</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
          {sockets.map((on, i) => {
            const d = devices[i];
            return (
              <motion.button
                key={i}
                onClick={() => {
                  if (d && on && (d.power > 100) && !confirm(`Cut power to ${d.name} (${d.power}W)?`)) return;
                  toggle(rackId, i);
                }}
                onContextMenu={(e) => { e.preventDefault(); cycle(i); }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                title={d ? `${d.name} · right-click to cycle` : `Socket ${i + 1} (empty)`}
                style={{
                  aspectRatio: '1 / 1',
                  background: on ? 'rgba(196,255,62,0.12)' : 'var(--bg-3)',
                  border: on ? '1px solid var(--acid)' : '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all .15s',
                }}
              >
                <Power
                  size={16}
                  color={on ? 'var(--acid)' : 'var(--dim)'}
                  style={on ? { filter: 'drop-shadow(0 0 4px var(--acid))' } : undefined}
                />
                <span
                  className="mono"
                  style={{
                    position: 'absolute', top: 3, left: 4, fontSize: 8,
                    color: on ? 'var(--acid)' : 'var(--dim)',
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ padding: 12, borderLeft: '2px solid var(--acid)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Zap size={13} color="var(--acid)" />
          <span className="caps">DRAW</span>
        </div>
        <div className="mono" style={{ fontSize: 22, fontWeight: 700 }}>
          {(totalLoad / 1000).toFixed(2)} <span className="dim" style={{ fontSize: 14, fontWeight: 500 }}>kW</span>
        </div>
        <div className="caps dim" style={{ fontSize: 9, marginTop: 6 }}>
          {Math.round((totalLoad / 3680) * 100)}% of 16A circuit
        </div>
        <div style={{ height: 4, background: 'var(--bg)', marginTop: 8, position: 'relative', overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute', inset: 0, width: `${Math.min(100, (totalLoad / 3680) * 100)}%`,
              background: 'linear-gradient(90deg, var(--acid), var(--cyan))',
              transition: 'width .3s',
            }}
          />
        </div>
      </div>
    </div>
  );
}
