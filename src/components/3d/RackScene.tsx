import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import type { Cable, Device, Rack } from '@/types';
import { Rack3D, FloorGrid, AmbientParticles } from './Rack3D';
import { Device3D, devicePort3D, RACK_H, rackSlotY } from './Device3D';
import { Cable3D } from './Cable3D';
import { CABLE_TYPES } from '@/data/cableTypes';

interface RackSceneProps {
  rack: Rack;
  devices: Device[];
  cables: Cable[];
  selectedDeviceId: string | null;
  onSelectDevice: (id: string | null) => void;
  selectedCableId: string | null;
  onSelectCable: (id: string | null) => void;
  cableMode: boolean;
  cableFromId: string | null;
  autoRotate: boolean;
}

export function RackScene({
  rack, devices, cables, selectedDeviceId, onSelectDevice,
  selectedCableId, onSelectCable, cableMode, cableFromId, autoRotate,
}: RackSceneProps) {
  const [hoveredDevice, setHoveredDevice] = useState<string | null>(null);

  const internalCables = useMemo(
    () => cables.filter((c) => {
      const a = devices.find((d) => d.id === c.fromDeviceId);
      const b = devices.find((d) => d.id === c.toDeviceId);
      return a && b && a.rackId === rack.id && b.rackId === rack.id;
    }),
    [cables, devices, rack.id],
  );

  const externalCables = useMemo(
    () => cables.filter((c) => {
      const a = devices.find((d) => d.id === c.fromDeviceId);
      const b = devices.find((d) => d.id === c.toDeviceId);
      if (!a || !b) return false;
      return (a.rackId === rack.id) !== (b.rackId === rack.id);
    }),
    [cables, devices, rack.id],
  );

  return (
    <Canvas
      camera={{ position: [0, 1, 6.2], fov: 45 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
      dpr={[1, 2]}
      onPointerMissed={() => {
        if (!cableMode) {
          onSelectDevice(null);
          onSelectCable(null);
        }
      }}
    >
      <color attach="background" args={['#050709']} />
      <fogExp2 attach="fog" args={['#050709', 0.025]} />

      <ambientLight intensity={0.45} color="#4a5060" />
      <directionalLight position={[6, 8, 6]} intensity={0.6} color="#c4ff3e" />
      <directionalLight position={[-6, 4, 6]} intensity={0.4} color="#4af0ff" />
      <directionalLight position={[0, 2, -8]} intensity={0.25} color="#ff2e88" />

      <FloorGrid size={26} divisions={26} />
      <AmbientParticles count={250} size={20} />

      <Rack3D rack={rack} showInterior={false}>
        {devices.map((d) => (
          <Device3D
            key={d.id}
            device={d}
            y={rackSlotY(d.slot, d.size, rack.totalU)}
            selected={selectedDeviceId === d.id || cableFromId === d.id}
            hovered={hoveredDevice === d.id}
            onClick={() => onSelectDevice(d.id)}
            onPointerOver={() => { setHoveredDevice(d.id); document.body.style.cursor = cableMode ? 'crosshair' : 'pointer'; }}
            onPointerOut={() => { setHoveredDevice(null); document.body.style.cursor = 'default'; }}
          />
        ))}
      </Rack3D>

      {/* Internal cables — routed via right side channel */}
      {internalCables.map((cable) => {
        const a = devices.find((d) => d.id === cable.fromDeviceId);
        const b = devices.find((d) => d.id === cable.toDeviceId);
        if (!a || !b) return null;
        return (
          <Cable3D
            key={cable.id}
            from={devicePort3D(a, rack.totalU)}
            to={devicePort3D(b, rack.totalU)}
            color={CABLE_TYPES[cable.type].color}
            status={cable.status}
            routeViaSide
            sideX={1.4}
            selected={selectedCableId === cable.id}
            onClick={(e: any) => { e.stopPropagation(); onSelectCable(cable.id); }}
          />
        );
      })}

      {/* External cables → fade out at boundary */}
      {externalCables.map((cable) => {
        const isFrom = cable.fromDeviceId && devices.find((d) => d.id === cable.fromDeviceId)?.rackId === rack.id;
        const localId = isFrom ? cable.fromDeviceId : cable.toDeviceId;
        const local = devices.find((d) => d.id === localId);
        if (!local) return null;
        const fromV = devicePort3D(local, rack.totalU, 'right');
        const direction = isFrom ? 1 : -1;
        const toV = new THREE.Vector3(fromV.x + direction * 1.8, fromV.y + 1.2, 0.6);
        return (
          <group key={cable.id}>
            <Cable3D
              from={fromV}
              to={toV}
              color={CABLE_TYPES[cable.type].color}
              status={cable.status}
              thickness={0.04}
              sag={0.1}
              pulses={1}
              selected={selectedCableId === cable.id}
              onClick={(e: any) => { e.stopPropagation(); onSelectCable(cable.id); }}
            />
            <Html position={[toV.x, toV.y + 0.1, toV.z]} center distanceFactor={6} occlude={false}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em',
                  color: CABLE_TYPES[cable.type].color, whiteSpace: 'nowrap',
                  pointerEvents: 'none', textShadow: `0 0 6px ${CABLE_TYPES[cable.type].color}`,
                }}
              >
                → {(devices.find((d) => d.id === (isFrom ? cable.toDeviceId : cable.fromDeviceId))?.rackId) || '???'}
              </div>
            </Html>
          </group>
        );
      })}

      {/* Device labels */}
      {devices.map((d) => (
        <Html
          key={`l-${d.id}`}
          position={[1.18, rackSlotY(d.slot, d.size, rack.totalU), 0.1]}
          distanceFactor={5.5}
          occlude={false}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em',
              color: 'var(--dim)', whiteSpace: 'nowrap', userSelect: 'none',
            }}
          >
            {d.name}
          </div>
        </Html>
      ))}

      {/* U-numbers on left */}
      {Array.from({ length: rack.totalU }, (_, i) => (
        <Html
          key={`u-${i}`}
          position={[-1.22, rackSlotY(i, 1, rack.totalU), 0.1]}
          distanceFactor={6}
          occlude={false}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.08em',
              color: 'var(--dim)', opacity: 0.5, userSelect: 'none',
            }}
          >
            {String(i + 1).padStart(2, '0')}U
          </div>
        </Html>
      ))}

      <OrbitControls
        enablePan={false}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
        minDistance={4.5}
        maxDistance={12}
        target={[0, 0, 0]}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.8}
      />
    </Canvas>
  );
}

export { RACK_H };
