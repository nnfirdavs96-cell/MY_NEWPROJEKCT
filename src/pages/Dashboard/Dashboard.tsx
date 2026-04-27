import { motion } from 'framer-motion';
import { ChevronRight, Plus, Cpu, Zap, Cable as CableIcon, Activity } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useTransitionNav } from '@/components/transitions/PageTransition';
import { Topbar } from '@/components/ui/Topbar';
import { RoomScene } from '@/components/3d/RoomScene';
import { useMemo, useState } from 'react';
import { ConsoleStrip } from '@/components/ui/ConsoleStrip';
import { AddRackModal } from '@/components/editor/AddRackModal';

export default function Dashboard() {
  const racks = useStore((s) => s.racks);
  const devices = useStore((s) => s.devices);
  const cables = useStore((s) => s.cables);
  const { navigate } = useTransitionNav();
  const [showAddRack, setShowAddRack] = useState(false);

  const stats = useMemo(() => {
    const totalDevices = devices.length;
    const totalPower = devices.reduce((s, d) => s + d.power, 0);
    const upCables = cables.filter((c) => c.status === 'up').length;
    const warnDevices = devices.filter((d) => d.status !== 'up').length;
    return { totalDevices, totalPower, upCables, warnDevices, totalCables: cables.length };
  }, [devices, cables]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Topbar crumbs={[{ label: 'DASHBOARD' }]} />

      <main style={{ display: 'grid', gridTemplateColumns: '1fr 380px', flex: 1, minHeight: 0 }}>
        {/* 3D scene */}
        <section style={{ position: 'relative', borderRight: '1px solid var(--border)' }}>
          <RoomScene
            onRackClick={(id) => navigate(`/rack/${id}`, `LOADING RACK ${id}`)}
          />

          {/* Title overlay */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            style={{
              position: 'absolute', left: 28, bottom: 28, maxWidth: 480, pointerEvents: 'none',
            }}
          >
            <div className="caps dim" style={{ marginBottom: 10 }}>
              ● ROOM A · MOSCOW · 47.4 kW
            </div>
            <h2 className="headline" style={{ fontSize: 'clamp(36px, 4.5vw, 64px)' }}>
              {racks.length} шкафов.<br />
              <em>247 каналов.</em>
            </h2>
            <div className="mono dim" style={{ marginTop: 12, fontSize: 13 }}>
              Drag to orbit · Scroll to zoom · Click rack to enter
            </div>
          </motion.div>

          {/* HUD top-right */}
          <div
            style={{
              position: 'absolute', right: 24, top: 24,
              display: 'flex', flexDirection: 'column', gap: 8,
              fontFamily: 'var(--font-mono)', fontSize: 11,
              color: 'var(--dim)', textAlign: 'right',
            }}
          >
            <div>UPTIME 24d 06:14:32</div>
            <div>BANDWIDTH <span style={{ color: 'var(--acid)' }}>1.42 Gbps</span></div>
            <div>PUE <span style={{ color: 'var(--acid)' }}>1.41</span></div>
            <div>TEMP <span style={{ color: 'var(--cyan) ' }}>21.4°C</span></div>
          </div>

          <ConsoleStrip />
        </section>

        {/* Right sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', minHeight: 0, background: 'var(--bg-2)' }}>
          {/* Stat grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: 'var(--border)', padding: 1 }}>
            <Stat icon={<Cpu size={14} />} label="DEVICES" value={`${stats.totalDevices}`} sub={`${stats.warnDevices} warn`} />
            <Stat icon={<Zap size={14} />} label="POWER" value={`${(stats.totalPower / 1000).toFixed(1)} kW`} sub="rated" />
            <Stat icon={<CableIcon size={14} />} label="CABLES" value={`${stats.totalCables}`} sub={`${stats.upCables} up`} />
            <Stat icon={<Activity size={14} />} label="HEALTH" value={`${Math.round((stats.upCables / Math.max(1, stats.totalCables)) * 100)}%`} sub="link rate" />
          </div>

          <div style={{ padding: '20px 22px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="caps dim">// RACKS</div>
            <button
              onClick={() => setShowAddRack(true)}
              className="caps"
              style={{ color: 'var(--acid)', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={13} /> ADD
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px' }}>
            {racks.map((rack, idx) => {
              const rackDevices = devices.filter((d) => d.rackId === rack.id);
              const rackPower = rackDevices.reduce((s, d) => s + d.power, 0);
              const warn = rackDevices.filter((d) => d.status !== 'up').length;
              return (
                <motion.div
                  key={rack.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * idx, duration: 0.3 }}
                  className="card hoverable"
                  style={{
                    marginBottom: 8, cursor: 'pointer',
                    borderLeft: `2px solid ${rack.color}`,
                  }}
                  onClick={() => navigate(`/rack/${rack.id}`, `LOADING RACK ${rack.id}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span className="dot up" style={{ background: rack.color, boxShadow: `0 0 6px ${rack.color}` }} />
                        <span className="mono" style={{ fontSize: 14, fontWeight: 700 }}>{rack.name}</span>
                      </div>
                      <div className="caps dim">{rack.subtitle}</div>
                    </div>
                    <ChevronRight size={16} className="dim" />
                  </div>
                  <div style={{ display: 'flex', gap: 14, marginTop: 12 }}>
                    <div>
                      <div className="caps dim" style={{ fontSize: 9 }}>DEVICES</div>
                      <div className="mono" style={{ fontSize: 13 }}>{rackDevices.length}</div>
                    </div>
                    <div>
                      <div className="caps dim" style={{ fontSize: 9 }}>POWER</div>
                      <div className="mono" style={{ fontSize: 13 }}>{rackPower}W</div>
                    </div>
                    <div>
                      <div className="caps dim" style={{ fontSize: 9 }}>STATUS</div>
                      <div className="mono" style={{ fontSize: 13, color: warn ? 'var(--amber)' : 'var(--acid)' }}>
                        {warn ? `${warn} warn` : 'NOMINAL'}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </aside>
      </main>

      {showAddRack && <AddRackModal onClose={() => setShowAddRack(false)} />}
    </div>
  );
}

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub: string }) {
  return (
    <div style={{ background: 'var(--bg-2)', padding: '18px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--acid)', marginBottom: 10 }}>
        {icon}
        <span className="caps">{label}</span>
      </div>
      <div className="mono" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em' }}>{value}</div>
      <div className="caps dim" style={{ fontSize: 9, marginTop: 4 }}>{sub}</div>
    </div>
  );
}
