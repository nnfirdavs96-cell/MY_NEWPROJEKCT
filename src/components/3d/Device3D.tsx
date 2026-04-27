import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Device } from '@/types';
import { DEVICE_TYPES } from '@/data/deviceTypes';

const STATUS_COLOR: Record<string, string> = {
  up: '#c4ff3e',
  warn: '#ffb347',
  down: '#ff2e88',
};

interface Device3DProps {
  device: Device;
  y: number;
  selected?: boolean;
  hovered?: boolean;
  onClick?: () => void;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
}

export function Device3D({
  device, y, selected = false, hovered = false, onClick, onPointerOver, onPointerOut,
}: Device3DProps) {
  const meta = DEVICE_TYPES[device.type];
  const h = device.size * 0.32;
  const matRef = useRef<THREE.MeshStandardMaterial>(null!);
  const led1 = useRef<THREE.Mesh>(null!);
  const led2 = useRef<THREE.Mesh>(null!);
  const led3 = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);

  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (matRef.current) {
      matRef.current.emissiveIntensity = selected ? 0.85 : hovered ? 0.45 : 0.18;
    }
    if (groupRef.current) {
      const targetZ = hovered ? 0.18 : 0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.12);
    }
    [led1, led2, led3].forEach((ref, i) => {
      if (!ref.current) return;
      const m = ref.current.material as THREE.MeshBasicMaterial;
      const blink = 0.6 + Math.sin(t * (2 + i * 0.6) + phase) * 0.4;
      m.opacity = device.status === 'down' ? 0.2 : blink;
    });
  });

  const statusColor = STATUS_COLOR[device.status];

  return (
    <group
      ref={groupRef}
      position={[0, y, 0]}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onPointerOver={(e) => { e.stopPropagation(); onPointerOver?.(); }}
      onPointerOut={(e) => { e.stopPropagation(); onPointerOut?.(); }}
    >
      {/* body */}
      <mesh>
        <boxGeometry args={[2.2, h - 0.02, 0.12]} />
        <meshStandardMaterial
          ref={matRef}
          color="#1f2632"
          metalness={0.7}
          roughness={0.4}
          emissive={meta.color}
          emissiveIntensity={0.18}
        />
      </mesh>

      {/* top accent bar */}
      <mesh position={[0, h / 2 - 0.012, 0.061]}>
        <boxGeometry args={[2.2, 0.015, 0.001]} />
        <meshBasicMaterial color={meta.color} toneMapped={false} />
      </mesh>

      {/* left LED strip */}
      <mesh position={[-1.05, 0, 0.066]}>
        <boxGeometry args={[0.05, h - 0.06, 0.001]} />
        <meshBasicMaterial color={meta.color} transparent opacity={0.85} toneMapped={false} />
      </mesh>

      {/* status LEDs (3) */}
      <mesh ref={led1} position={[0.85, 0, 0.066]}>
        <sphereGeometry args={[0.025, 10, 10]} />
        <meshBasicMaterial color={statusColor} transparent toneMapped={false} />
      </mesh>
      <mesh ref={led2} position={[0.92, 0, 0.066]}>
        <sphereGeometry args={[0.025, 10, 10]} />
        <meshBasicMaterial color={meta.color} transparent toneMapped={false} />
      </mesh>
      <mesh ref={led3} position={[0.99, 0, 0.066]}>
        <sphereGeometry args={[0.025, 10, 10]} />
        <meshBasicMaterial color="#4af0ff" transparent toneMapped={false} />
      </mesh>

      {/* mount screws */}
      {[
        [-1.06, h / 2 - 0.06, 0.061],
        [1.06, h / 2 - 0.06, 0.061],
        [-1.06, -h / 2 + 0.06, 0.061],
        [1.06, -h / 2 + 0.06, 0.061],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial color="#6b7689" metalness={0.95} roughness={0.2} />
        </mesh>
      ))}

      {/* glow halo */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[2.4, h + 0.18]} />
        <meshBasicMaterial
          color={meta.color}
          transparent
          opacity={selected ? 0.18 : 0.06}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      {/* selection outline */}
      {selected && (
        <mesh>
          <boxGeometry args={[2.28, h + 0.04, 0.13]} />
          <meshBasicMaterial color="#c4ff3e" wireframe transparent opacity={0.7} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

export const RACK_W = 2.4;
export const RACK_H = 6.0;
export const RACK_D = 1.8;
export const U_HEIGHT = 0.32;

export function rackSlotY(slot: number, size: number, totalU: number): number {
  // bottom of rack interior at y = -RACK_H/2 + 0.2
  const bottom = -RACK_H / 2 + 0.25;
  return bottom + slot * U_HEIGHT + (size * U_HEIGHT) / 2;
}

export function devicePort3D(device: Device, totalU: number, side: 'front' | 'right' = 'front'): THREE.Vector3 {
  const y = rackSlotY(device.slot, device.size, totalU);
  if (side === 'right') return new THREE.Vector3(0.95, y, 0.7);
  return new THREE.Vector3(0, y, 0.07);
}
