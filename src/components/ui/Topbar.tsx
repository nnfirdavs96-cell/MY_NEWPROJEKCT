import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useTransitionNav } from '@/components/transitions/PageTransition';
import { LogOut, RotateCcw } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
  message?: string;
}

interface Props {
  crumbs: Crumb[];
  tabs?: { key: string; label: string }[];
  activeTab?: string;
  onTab?: (k: string) => void;
}

export function Topbar({ crumbs, tabs, activeTab, onTab }: Props) {
  const user = useStore((s) => s.user);
  const logout = useStore((s) => s.logout);
  const reset = useStore((s) => s.resetSeed);
  const { navigate } = useTransitionNav();

  return (
    <header
      style={{
        height: 56,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 22px',
        borderBottom: '1px solid var(--border)',
        background: 'rgba(5, 7, 9, 0.85)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        zIndex: 50,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="dot up" />
          <span className="caps" style={{ color: 'var(--ink)' }}>NETCORE.OPS</span>
        </div>
        <div style={{ width: 1, height: 18, background: 'var(--border)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {crumbs.map((c, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {c.to ? (
                <button
                  onClick={() => navigate(c.to!, c.message)}
                  className="caps"
                  style={{ color: 'var(--dim)', transition: 'color .2s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--acid)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--dim)')}
                >
                  {c.label}
                </button>
              ) : (
                <span className="caps" style={{ color: 'var(--ink)' }}>{c.label}</span>
              )}
              {i < crumbs.length - 1 && <span className="caps dim">/</span>}
            </span>
          ))}
        </div>
      </div>

      {tabs && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: '1px solid var(--border)' }}>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => onTab?.(t.key)}
              className="caps"
              style={{
                padding: '8px 16px',
                background: activeTab === t.key ? 'var(--acid)' : 'transparent',
                color: activeTab === t.key ? '#0a0a0a' : 'var(--dim)',
                transition: 'all .15s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <motion.button
          onClick={reset}
          title="Reset to seed data"
          className="caps dim"
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          whileHover={{ color: 'var(--acid)' }}
        >
          <RotateCcw size={14} /> RESET
        </motion.button>
        <div style={{ width: 1, height: 18, background: 'var(--border)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--acid), var(--cyan))',
              display: 'grid', placeItems: 'center', color: '#0a0a0a',
              fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
            }}
          >
            {(user?.username || 'U').slice(0, 2).toUpperCase()}
          </div>
          <div className="mono" style={{ fontSize: 12 }}>
            <div>{user?.username || 'guest'}</div>
            <div className="caps" style={{ color: 'var(--acid)', fontSize: 9 }}>{user?.role || 'VIEWER'}</div>
          </div>
          <button
            onClick={async () => { await navigate('/login', 'SIGNING OUT'); logout(); }}
            title="Sign out"
            style={{ color: 'var(--dim)', transition: 'color .15s' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--magenta)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--dim)')}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
