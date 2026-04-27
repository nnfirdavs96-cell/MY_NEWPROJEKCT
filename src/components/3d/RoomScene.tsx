import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { useState } from 'react';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';
import { Rack3D, FloorGrid, AmbientParticles } from './Rack3D';
import { Cable3D } from './Cable3D';
import { CABLE_TYPES } from '@/data/cableTypes';

interface RoomSceneProps {
  onRackClick: (rackId: string) => void;
}

export function RoomScene({ onRackClick }: RoomSceneProps) {
  const racks = useStore((s) => s.racks);
  const cables = useStore((s) => s.cables);
  const devices = useStore((s) => s.devices);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Inter-rack cables: only those whose two devices are in different racks
  const interRack = cables.filter((c) => {
    const a = devices.find((d) => d.id === c.fromDeviceId);
    const b = devices.find((d) => d.id === c.toDeviceId);
    return a && b && a.rackId !== b.rackId;
  });

  return (
    <Canvas
      camera={{ position: [0, 4, 22], fov: 50 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      dpr={[1, 2]}
      shadows
    >
      <color attach="background" args={['#050709']} />
      <fogExp2 attach="fog" args={['#050709', 0.022]} />

      <ambientLight intensity={0.5} color="#4a5060" />
      <directionalLight position={[10, 12, 8]} intensity={0.7} color="#c4ff3e" />
      <directionalLight position={[-10, 6, 8]} intensity={0.5} color="#4af0ff" />
      <directionalLight position={[0, 4, -10]} intensity={0.3} color="#ff2e88" />

      <FloorGrid size={60} divisions={30} />
      <AmbientParticles count={500} size={45} />

      {/* Racks */}
      {racks.map((rack) => (
        <Rack3D
          key={rack.id}
          rack={rack}
          position={[rack.position, 0, 0]}
          hovered={hoveredId === rack.id}
          liftOnHover
          onClick={() => onRackClick(rack.id)}
          onPointerOver={() => { setHoveredId(rack.id); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHoveredId(null); document.body.style.cursor = 'default'; }}
        >
          <Html position={[0, 3.4, 0]} center distanceFactor={9} occlude={false}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                letterSpacing: '0.18em',
                color: rack.color,
                textShadow: `0 0 8px ${rack.color}`,
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            >
              ● {rack.name}
            </div>
          </Html>
        </Rack3D>
      ))}

      {/* Inter-rack arc cables (top of racks) */}
      {interRack.slice(0, 12).map((cable, i) => {
        const a = devices.find((d) => d.id === cable.fromDeviceId)!;
        const b = devices.find((d) => d.id === cable.toDeviceId)!;
        const ar = racks.find((r) => r.id === a.rackId)!;
        const br = racks.find((r) => r.id === b.rackId)!;
        const yTop = 3.05 + (i % 3) * 0.15;
        return (
          <Cable3D
            key={cable.id}
            from={[ar.position, yTop, 0.4]}
            to={[br.position, yTop, 0.4]}
            color={CABLE_TYPES[cable.type].color}
            status={cable.status}
            thickness={0.04}
            sag={1.0}
            pulses={2}
          />
        );
      })}

      <OrbitControls
        enablePan={false}
        enableZoom
        autoRotate
        autoRotateSpeed={0.45}
        minDistance={14}
        maxDistance={36}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
  );
}
