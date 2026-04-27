import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  width?: number;
}

export function Modal({ open, onClose, title, subtitle, children, width = 480 }: ModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(5,7,9,0.65)',
              backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
              zIndex: 100,
            }}
          />
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            style={{
              position: 'fixed', top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              width, maxWidth: 'calc(100vw - 40px)',
              maxHeight: 'calc(100vh - 40px)',
              background: 'var(--bg-2)',
              border: '1px solid var(--border-strong)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px var(--border)',
              zIndex: 101, display: 'flex', flexDirection: 'column',
            }}
          >
            <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                {subtitle && <div className="caps dim" style={{ marginBottom: 4 }}>{subtitle}</div>}
                <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em' }}>{title}</div>
              </div>
              <button
                onClick={onClose}
                style={{ color: 'var(--dim)', transition: 'color .15s' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--magenta)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--dim)')}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ overflowY: 'auto', padding: 22 }}>{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
