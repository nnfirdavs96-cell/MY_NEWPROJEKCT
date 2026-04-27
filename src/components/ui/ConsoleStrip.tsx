import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';

const LEVEL_COLOR: Record<string, string> = {
  info: 'var(--cyan)',
  warn: 'var(--amber)',
  error: 'var(--magenta)',
};

export function ConsoleStrip() {
  const log = useStore((s) => s.consoleLog);
  const clear = useStore((s) => s.clearLog);
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [log]);

  const last = log[log.length - 1];

  return (
    <motion.div
      animate={{ height: expanded ? 220 : 36 }}
      transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        background: 'rgba(5,7,9,0.92)', borderTop: '1px solid var(--border)',
        backdropFilter: 'blur(8px)',
        display: 'flex', flexDirection: 'column', zIndex: 20,
      }}
    >
      <div
        onClick={() => setExpanded((e) => !e)}
        style={{
          height: 36, padding: '0 18px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', cursor: 'pointer', flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <Terminal size={13} className="dim" />
          <span className="caps dim">CONSOLE</span>
          <span className="caps" style={{ color: 'var(--acid)' }}>{log.length}</span>
          {!expanded && last && (
            <span className="mono" style={{ fontSize: 11, color: 'var(--dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <span style={{ color: LEVEL_COLOR[last.level] }}>[{last.source}]</span> {last.message}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {expanded && (
            <button
              onClick={(e) => { e.stopPropagation(); clear(); }}
              className="caps dim"
              style={{ display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <Trash2 size={12} /> CLEAR
            </button>
          )}
          {expanded ? <ChevronDown size={14} className="dim" /> : <ChevronUp size={14} className="dim" />}
        </div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            ref={ref}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              flex: 1, overflowY: 'auto', padding: '4px 18px 12px',
              fontFamily: 'var(--font-mono)', fontSize: 11, lineHeight: 1.7,
            }}
          >
            {log.slice(-150).map((l) => (
              <div key={l.id} style={{ display: 'flex', gap: 10 }}>
                <span style={{ color: 'var(--dim)' }}>{new Date(l.ts).toLocaleTimeString()}</span>
                <span style={{ color: LEVEL_COLOR[l.level], width: 60 }}>[{l.source}]</span>
                <span style={{ color: 'var(--ink)' }}>{l.message}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
