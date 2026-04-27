import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface TransitionCtx {
  navigate: (path: string, message?: string) => Promise<void>;
}

const Ctx = createContext<TransitionCtx>({ navigate: async () => {} });

export const useTransitionNav = () => useContext(Ctx);

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const nav = useNavigate();
  const [overlay, setOverlay] = useState<{ visible: boolean; message: string }>({
    visible: false,
    message: 'LOADING',
  });

  const navigate = useCallback(
    async (path: string, message = 'ENTERING SYSTEM') => {
      setOverlay({ visible: true, message });
      await new Promise((r) => setTimeout(r, 700));
      nav(path);
      await new Promise((r) => setTimeout(r, 400));
      setOverlay({ visible: false, message });
    },
    [nav],
  );

  return (
    <Ctx.Provider value={{ navigate }}>
      {children}
      <AnimatePresence>
        {overlay.visible && (
          <motion.div
            key="overlay"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'var(--bg)',
              zIndex: 9999,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 1,
                background: 'linear-gradient(90deg, transparent, var(--acid), transparent)',
                boxShadow: '0 0 20px var(--acid)',
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                letterSpacing: '0.4em',
                color: 'var(--acid)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--acid)' }}
              />
              {overlay.message}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
