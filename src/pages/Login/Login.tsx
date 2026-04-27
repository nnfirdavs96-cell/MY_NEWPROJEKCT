import { Canvas } from '@react-three/fiber';
import { useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { ArrowRight, Cable, Cpu, Boxes, Activity } from 'lucide-react';
import { DnaHelix, ParticleField } from '@/components/3d/DnaHelix';
import { useStore } from '@/store/useStore';
import { useTransitionNav } from '@/components/transitions/PageTransition';

export default function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('netcore');
  const [remember, setRemember] = useState(true);
  const login = useStore((s) => s.login);
  const { navigate } = useTransitionNav();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    login(username);
    await navigate('/dashboard', 'ENTERING DASHBOARD');
  };

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      {/* 3D background */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <Canvas
          camera={{ position: [0, 0, 12], fov: 45 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
          dpr={[1, 2]}
        >
          <color attach="background" args={['#050709']} />
          <fogExp2 attach="fog" args={['#050709', 0.018]} />
          <ambientLight intensity={0.4} color="#4a5060" />
          <pointLight position={[8, 10, 6]} intensity={1.2} color="#c4ff3e" />
          <pointLight position={[-8, -6, 6]} intensity={0.8} color="#4af0ff" />
          <pointLight position={[0, 4, -8]} intensity={0.5} color="#ff2e88" />
          <DnaHelix />
          <ParticleField count={1200} size={50} />
        </Canvas>
      </div>

      {/* Vignette */}
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(5,7,9,0.7) 100%)',
        }}
      />

      {/* Topbar */}
      <header
        style={{
          position: 'absolute', top: 0, left: 0, right: 0, padding: '20px 32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="dot up" />
          <span className="caps" style={{ color: 'var(--ink)' }}>NETCORE.OPS</span>
          <span className="caps dim">/ BROADCAST PLATFORM</span>
        </div>
        <div style={{ display: 'flex', gap: 22 }} className="caps dim">
          <span>v0.1.0</span>
          <span>BUILD 2026.04.27</span>
          <span style={{ color: 'var(--acid)' }}>● ALL SYSTEMS NOMINAL</span>
        </div>
      </header>

      {/* Hero left */}
      <motion.section
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        style={{
          position: 'absolute', left: 60, top: '50%', transform: 'translateY(-50%)',
          maxWidth: 540, zIndex: 10,
        }}
      >
        <div className="caps dim" style={{ marginBottom: 18 }}>
          <span style={{ color: 'var(--acid)' }}>● </span>VIRTUAL DATA CENTER · v0.1
        </div>
        <h1 className="headline" style={{ fontSize: 'clamp(48px, 6.5vw, 96px)', marginBottom: 24 }}>
          Серверная,<br />
          <em>как у себя</em><br />
          дома.
        </h1>
        <p className="dim" style={{ fontSize: 16, lineHeight: 1.6, maxWidth: 480, marginBottom: 30 }}>
          Управляй TV-broadcast серверной в фотореалистичном 3D. Тяни кабели вручную,
          контролируй каждое устройство, мониторь железо в реальном времени.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: 'var(--border)', maxWidth: 480 }}>
          {[
            { icon: <Boxes size={16} />, label: 'RACKS', value: '5 / 14 dev' },
            { icon: <Cable size={16} />, label: '3D EDIT', value: 'Real cable' },
            { icon: <Cpu size={16} />, label: 'REAL API', value: 'MikroTik' },
            { icon: <Activity size={16} />, label: 'MONITOR', value: '24/7 SNMP' },
          ].map((f, i) => (
            <div key={i} style={{ background: 'var(--bg)', padding: '16px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, color: 'var(--acid)' }}>
                {f.icon}
                <span className="caps">{f.label}</span>
              </div>
              <div className="mono" style={{ fontSize: 13, color: 'var(--ink)' }}>{f.value}</div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Login card */}
      <motion.aside
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
        style={{
          position: 'absolute', right: 60, top: '50%', transform: 'translateY(-50%)',
          width: 420, padding: 32, background: 'rgba(10, 13, 18, 0.85)',
          backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
          border: '1px solid var(--border)', zIndex: 10,
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <div className="caps dim" style={{ marginBottom: 6 }}>// AUTHENTICATE</div>
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>Вход</div>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label>
            <div className="caps dim" style={{ marginBottom: 8 }}>USERNAME / EMAIL</div>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoFocus
            />
          </label>
          <label>
            <div className="caps dim" style={{ marginBottom: 8 }}>PASSWORD</div>
            <input
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="········"
              type="password"
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ accentColor: 'var(--acid)' }}
              />
              <span className="caps dim">REMEMBER</span>
            </label>
            <a href="#" className="caps" style={{ color: 'var(--acid)' }}>FORGOT?</a>
          </div>

          <button type="submit" className="btn" style={{ marginTop: 16 }}>
            ENTER PLATFORM <ArrowRight size={16} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0 4px' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span className="caps dim">OR CONTINUE WITH</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button type="button" className="btn ghost">SSO</button>
            <button type="button" className="btn ghost">LDAP</button>
          </div>
        </form>
      </motion.aside>

      {/* Footer ticker */}
      <footer
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px 32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderTop: '1px solid var(--border)', zIndex: 10,
        }}
      >
        <div className="caps dim" style={{ display: 'flex', gap: 22 }}>
          <span>SCROLL · DRAG · CLICK</span>
          <span>SECURED VIA TLS 1.3</span>
        </div>
        <div className="caps dim">UPTIME 99.97% · 247 CHANNELS · 1.4 GBPS</div>
      </footer>
    </div>
  );
}
