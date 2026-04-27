import { useEffect, useMemo, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MousePointer2, Cable, Plus, Home, RotateCw, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Topbar } from '@/components/ui/Topbar';
import { ConsoleStrip } from '@/components/ui/ConsoleStrip';
import { RackScene } from '@/components/3d/RackScene';
import { DeviceInspector } from '@/components/editor/DeviceInspector';
import { CablesPanel } from '@/components/editor/CablesPanel';
import { PduControl } from '@/components/editor/PduControl';
import { CableEditor } from '@/components/editor/CableEditor';
import { AddDeviceModal } from '@/components/editor/AddDeviceModal';
import { CABLE_TYPES } from '@/data/cableTypes';

type Tab = 'device' | 'cables' | 'power' | 'api';
type Tool = 'select' | 'cable' | 'rotate';

export default function Rack() {
  const { id } = useParams<{ id: string }>();
  const rack = useStore((s) => s.racks.find((r) => r.id === id));
  const allDevices = useStore((s) => s.devices);
  const cables = useStore((s) => s.cables);
  const pushLog = useStore((s) => s.pushLog);

  const devices = useMemo(() => allDevices.filter((d) => d.rackId === id), [allDevices, id]);

  const [tool, setTool] = useState<Tool>('select');
  const [autoRotate, setAutoRotate] = useState(false);
  const [tab, setTab] = useState<Tab>('device');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [selectedCableId, setSelectedCableId] = useState<string | null>(null);
  const [cableFromId, setCableFromId] = useState<string | null>(null);
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [editingCable, setEditingCable] = useState<{ from: string; to: string; existing?: string } | null>(null);

  // Reset on route change
  useEffect(() => {
    setTool('select');
    setSelectedDeviceId(null);
    setSelectedCableId(null);
    setCableFromId(null);
  }, [id]);

  if (!rack) return <Navigate to="/dashboard" replace />;

  const totalPower = devices.reduce((s, d) => s + d.power, 0);
  const tabSwitchOnSelect = (deviceId: string | null) => {
    if (tool === 'cable') {
      if (!cableFromId && deviceId) {
        setCableFromId(deviceId);
        const dev = allDevices.find((d) => d.id === deviceId);
        if (dev) pushLog({ level: 'info', source: 'cable', message: `FROM: ${dev.name} — click TO-device` });
      } else if (cableFromId && deviceId && deviceId !== cableFromId) {
        setEditingCable({ from: cableFromId, to: deviceId });
        setCableFromId(null);
        setTool('select');
      } else if (cableFromId && deviceId === cableFromId) {
        setCableFromId(null);
      }
      return;
    }
    setSelectedDeviceId(deviceId);
    if (deviceId) {
      setSelectedCableId(null);
      setTab('device');
    }
  };

  const cancelCableMode = () => {
    setTool('select');
    setCableFromId(null);
  };

  const cableFromDev = cableFromId ? allDevices.find((d) => d.id === cableFromId) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Topbar
        crumbs={[
          { label: 'DASHBOARD', to: '/dashboard', message: 'ENTERING DASHBOARD' },
          { label: 'RACKS' },
          { label: rack.name },
        ]}
      />

      <main style={{ display: 'grid', gridTemplateColumns: '1fr 400px', flex: 1, minHeight: 0 }}>
        {/* 3D rack */}
        <section style={{ position: 'relative', borderRight: '1px solid var(--border)' }}>
          <RackScene
            rack={rack}
            devices={devices}
            cables={cables}
            selectedDeviceId={selectedDeviceId}
            onSelectDevice={tabSwitchOnSelect}
            selectedCableId={selectedCableId}
            onSelectCable={(id) => {
              setSelectedCableId(id);
              if (id) {
                setSelectedDeviceId(null);
                setTab('cables');
              }
            }}
            cableMode={tool === 'cable'}
            cableFromId={cableFromId}
            autoRotate={autoRotate || tool === 'rotate'}
          />

          {/* Title overlay bottom-left */}
          <div style={{ position: 'absolute', left: 24, bottom: 50, maxWidth: 380, pointerEvents: 'none' }}>
            <div className="caps dim" style={{ marginBottom: 8 }}>
              <span style={{ color: rack.color }}>● </span>RACK · {rack.subtitle}
            </div>
            <h2 className="headline" style={{ fontSize: 'clamp(32px, 3.6vw, 52px)' }}>
              {rack.name}
            </h2>
            <div className="mono dim" style={{ marginTop: 6, fontSize: 12 }}>
              {devices.length} devices · {totalPower}W · {cables.filter((c) => {
                const a = allDevices.find((d) => d.id === c.fromDeviceId);
                const b = allDevices.find((d) => d.id === c.toDeviceId);
                return a?.rackId === id || b?.rackId === id;
              }).length} cables
            </div>
          </div>

          {/* Tools left rail */}
          <div
            style={{
              position: 'absolute', left: 18, top: 18, display: 'flex', flexDirection: 'column', gap: 6,
              background: 'var(--bg-2)', border: '1px solid var(--border)', padding: 5,
            }}
          >
            <ToolBtn icon={<MousePointer2 size={15} />} active={tool === 'select'} onClick={() => { setTool('select'); setCableFromId(null); }} title="Select" />
            <ToolBtn icon={<Cable size={15} />} active={tool === 'cable'} onClick={() => { setTool('cable'); setSelectedDeviceId(null); pushLog({ level: 'info', source: 'cable', message: 'Cable tool armed — click FROM-device' }); }} title="Cable" />
            <ToolBtn icon={<Plus size={15} />} onClick={() => setShowAddDevice(true)} title="Add device" />
            <ToolBtn icon={<RotateCw size={15} />} active={autoRotate} onClick={() => setAutoRotate((v) => !v)} title="Auto rotate" />
            <ToolBtn icon={<Home size={15} />} onClick={() => { setTool('select'); setSelectedDeviceId(null); setCableFromId(null); }} title="Reset view" />
          </div>

          {/* Cable mode banner */}
          <AnimatePresence>
            {tool === 'cable' && (
              <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -50, opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{
                  position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)',
                  padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 14,
                  background: 'rgba(196,255,62,0.12)',
                  border: '1px solid var(--acid)',
                  boxShadow: '0 0 24px rgba(196,255,62,0.15)',
                }}
              >
                <Cable size={14} color="var(--acid)" />
                <div className="mono" style={{ fontSize: 12 }}>
                  {!cableFromDev ? (
                    <>CABLE MODE · <span style={{ color: 'var(--acid)' }}>CLICK FROM-DEVICE</span></>
                  ) : (
                    <>FROM: <span style={{ color: 'var(--acid)' }}>{cableFromDev.name}</span> · <span className="dim">CLICK TO-DEVICE</span></>
                  )}
                </div>
                <button onClick={cancelCableMode} style={{ color: 'var(--dim)' }}>
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* HUD top-right */}
          <div
            style={{
              position: 'absolute', right: 24, top: 24, display: 'flex', flexDirection: 'column', gap: 6,
              fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--dim)', textAlign: 'right',
            }}
          >
            <div>RACK <span style={{ color: rack.color }}>{rack.name}</span></div>
            <div>{rack.totalU}U · 600×1000mm</div>
            <div>{(totalPower / 1000).toFixed(2)} kW · {Math.round((totalPower / 3680) * 100)}% C16</div>
          </div>

          <ConsoleStrip />
        </section>

        {/* Right sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', minHeight: 0, background: 'var(--bg-2)' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            {[
              { key: 'device', label: 'DEVICE' },
              { key: 'cables', label: 'CABLES' },
              { key: 'power', label: 'POWER' },
              { key: 'api', label: 'API' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key as Tab)}
                className="caps"
                style={{
                  flex: 1, padding: '14px 8px',
                  background: tab === t.key ? 'var(--bg-3)' : 'transparent',
                  borderBottom: tab === t.key ? '2px solid var(--acid)' : '2px solid transparent',
                  color: tab === t.key ? 'var(--acid)' : 'var(--dim)',
                  transition: 'all .15s',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 22 }}>
            {tab === 'device' && (
              selectedDeviceId ? (
                <DeviceInspector
                  deviceId={selectedDeviceId}
                  onClose={() => setSelectedDeviceId(null)}
                  onEditCable={(cableId) => setEditingCable({ from: '', to: '', existing: cableId })}
                />
              ) : (
                <EmptyTip
                  title="No device selected"
                  body="Click a device in the 3D rack to inspect it. Use the Cable tool to wire devices together — click FROM, then click TO."
                />
              )
            )}
            {tab === 'cables' && (
              <CablesPanel
                rackId={rack.id}
                onEditCable={(cableId) => setEditingCable({ from: '', to: '', existing: cableId })}
              />
            )}
            {tab === 'power' && <PduControl rackId={rack.id} />}
            {tab === 'api' && <ApiPanel rackId={rack.id} />}
          </div>
        </aside>
      </main>

      {/* Modals */}
      {showAddDevice && <AddDeviceModal rackId={rack.id} onClose={() => setShowAddDevice(false)} />}
      {editingCable && (
        <CableEditor
          fromDeviceId={
            editingCable.existing
              ? cables.find((c) => c.id === editingCable.existing)?.fromDeviceId || ''
              : editingCable.from
          }
          toDeviceId={
            editingCable.existing
              ? cables.find((c) => c.id === editingCable.existing)?.toDeviceId || ''
              : editingCable.to
          }
          editingId={editingCable.existing}
          onClose={() => setEditingCable(null)}
        />
      )}
    </div>
  );
}

function ToolBtn({
  icon, active, onClick, title,
}: { icon: React.ReactNode; active?: boolean; onClick: () => void; title: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 38, height: 38,
        display: 'grid', placeItems: 'center',
        background: active ? 'var(--acid)' : 'transparent',
        color: active ? '#0a0a0a' : 'var(--dim)',
        transition: 'all .15s',
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.color = 'var(--acid)'; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.color = 'var(--dim)'; }}
    >
      {icon}
    </button>
  );
}

function EmptyTip({ title, body }: { title: string; body: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 12px', color: 'var(--dim)' }}>
      <div className="caps" style={{ color: 'var(--acid)', marginBottom: 10 }}>{title}</div>
      <div style={{ fontSize: 13, lineHeight: 1.6 }}>{body}</div>
    </div>
  );
}

function ApiPanel({ rackId }: { rackId: string }) {
  const devices = useStore((s) => s.devices.filter((d) => d.rackId === rackId && d.ip));
  const pushLog = useStore((s) => s.pushLog);

  const probe = (deviceName: string, type: string) => {
    pushLog({ level: 'info', source: type, message: `${deviceName}: ICMP echo reply 1.42 ms · OK` });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div className="caps dim" style={{ marginBottom: 6 }}>// API BINDINGS</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{devices.length} hosts</div>
        <div className="mono dim" style={{ fontSize: 11, marginTop: 4 }}>
          MikroTik · SNMP · ASTRA · CAS pollers (mocked in MVP)
        </div>
      </div>
      <div className="card" style={{ padding: 0 }}>
        {devices.map((d, i) => {
          const cm = CABLE_TYPES.cat6;
          return (
            <div
              key={d.id}
              style={{
                padding: '10px 14px',
                borderBottom: i < devices.length - 1 ? '1px solid var(--border)' : 'none',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <span className="dot up" />
              <div style={{ flex: 1 }}>
                <div className="mono" style={{ fontSize: 12, fontWeight: 600 }}>{d.name}</div>
                <div className="mono dim" style={{ fontSize: 10 }}>{d.ip}</div>
              </div>
              <button
                onClick={() => probe(d.name, d.type)}
                className="caps"
                style={{
                  padding: '4px 8px', fontSize: 9,
                  background: 'transparent', color: cm.color, border: `1px solid ${cm.color}`,
                  cursor: 'pointer',
                }}
              >
                PING
              </button>
            </div>
          );
        })}
        {devices.length === 0 && (
          <div className="dim" style={{ padding: 14, fontSize: 12 }}>No devices with IPs in this rack.</div>
        )}
      </div>
    </div>
  );
}
