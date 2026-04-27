import { useMemo, useState } from 'react';
import { useStore } from '@/store/useStore';
import { CABLE_TYPE_LIST, CABLE_TYPES } from '@/data/cableTypes';
import { Trash2, Edit3 } from 'lucide-react';
import type { CableType } from '@/types';

interface Props {
  rackId: string;
  onEditCable: (cableId: string) => void;
}

export function CablesPanel({ rackId, onEditCable }: Props) {
  const cables = useStore((s) => s.cables);
  const devices = useStore((s) => s.devices);
  const removeCable = useStore((s) => s.removeCable);
  const [filter, setFilter] = useState<CableType | 'all'>('all');

  const rackCables = useMemo(
    () => cables.filter((c) => {
      const a = devices.find((d) => d.id === c.fromDeviceId);
      const b = devices.find((d) => d.id === c.toDeviceId);
      return a?.rackId === rackId || b?.rackId === rackId;
    }),
    [cables, devices, rackId],
  );

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    rackCables.forEach((c) => { m[c.type] = (m[c.type] || 0) + 1; });
    return m;
  }, [rackCables]);

  const visible = filter === 'all' ? rackCables : rackCables.filter((c) => c.type === filter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div className="caps dim" style={{ marginBottom: 6 }}>// CABLES</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{rackCables.length} cables</div>
        <div className="mono dim" style={{ fontSize: 11, marginTop: 4 }}>
          {rackCables.filter((c) => c.status === 'up').length} up · {rackCables.filter((c) => c.status !== 'up').length} fault
        </div>
      </div>

      {/* Type filter chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        <button
          onClick={() => setFilter('all')}
          className="caps"
          style={{
            padding: '5px 9px',
            fontSize: 9,
            background: filter === 'all' ? 'var(--bg-4)' : 'var(--bg-3)',
            border: filter === 'all' ? '1px solid var(--acid)' : '1px solid var(--border)',
            color: filter === 'all' ? 'var(--acid)' : 'var(--dim)',
          }}
        >
          ALL · {rackCables.length}
        </button>
        {CABLE_TYPE_LIST.filter((t) => counts[t.key]).map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className="caps"
            style={{
              padding: '5px 9px',
              fontSize: 9,
              background: filter === t.key ? 'var(--bg-4)' : 'var(--bg-3)',
              border: filter === t.key ? `1px solid ${t.color}` : '1px solid var(--border)',
              color: filter === t.key ? t.color : 'var(--dim)',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 6, height: 6, background: t.color }} /> {t.short} · {counts[t.key]}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {visible.length === 0 && (
          <div className="dim" style={{ fontSize: 12, padding: 12, textAlign: 'center' }}>No cables.</div>
        )}
        {visible.map((c) => {
          const a = devices.find((d) => d.id === c.fromDeviceId);
          const b = devices.find((d) => d.id === c.toDeviceId);
          const tm = CABLE_TYPES[c.type];
          return (
            <div
              key={c.id}
              className="card"
              style={{ padding: '10px 12px', borderLeft: `2px solid ${tm.color}` }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="caps mono" style={{ fontSize: 9, color: tm.color, width: 36 }}>{tm.short}</span>
                <span className="mono" style={{ fontSize: 11, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {a?.name || '?'} <span className="dim">→</span> {b?.name || '?'}
                </span>
                <span className="dot" style={{ background: c.status === 'up' ? 'var(--acid)' : c.status === 'warn' ? 'var(--amber)' : 'var(--magenta)' }} />
                <button
                  onClick={() => onEditCable(c.id)}
                  style={{ color: 'var(--dim)', transition: 'color .15s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--acid)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--dim)')}
                  title="Edit"
                >
                  <Edit3 size={12} />
                </button>
                <button
                  onClick={() => { if (confirm('Remove this cable?')) removeCable(c.id); }}
                  style={{ color: 'var(--dim)', transition: 'color .15s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--magenta)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--dim)')}
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
              {(c.fromPort || c.toPort || c.vlan || c.label) && (
                <div className="mono dim" style={{ fontSize: 10, marginTop: 4, paddingLeft: 46 }}>
                  {c.fromPort && `${c.fromPort} → ${c.toPort || '?'}`}
                  {c.vlan && ` · ${c.vlan}`}
                  {c.label && ` · "${c.label}"`}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
