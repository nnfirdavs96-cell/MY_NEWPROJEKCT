import { useFrame } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import type { Rack } from '@/types';
import { RACK_W, RACK_H, RACK_D } from './Device3D';

interface Rack3DProps {
  rack: Rack;
  hovered?: boolean;
  selected?: boolean;
  position?: [number, number, number];
  showInterior?: boolean;
  onClick?: () => void;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
  children?: React.ReactNode;
  liftOnHover?: boolean;
}

export function Rack3D({
  rack, hovered = false, selected = false, position = [0, 0, 0],
  showInterior = false, onClick, onPointerOver, onPointerOut, children,
  liftOnHover = false,
}: Rack3DProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const sideRailL = useRef<THREE.Mesh>(null!);
  const sideRailR = useRef<THREE.Mesh>(null!);
  const targetY = position[1] + (hovered && liftOnHover ? 0.5 : 0);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
    const intensity = 0.65 + Math.sin(state.clock.elapsedTime * 1.2) * 0.18;
    if (sideRailL.current) (sideRailL.current.material as THREE.MeshBasicMaterial).opacity = intensity;
    if (sideRailR.current) (sideRailR.current.material as THREE.MeshBasicMaterial).opacity = intensity;
  });

  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(RACK_W, RACK_H, RACK_D)), []);

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onPointerOver={(e) => { e.stopPropagation(); onPointerOver?.(); }}
      onPointerOut={(e) => { e.stopPropagation(); onPointerOut?.(); }}
    >
      {/* frame body */}
      {!showInterior && (
        <mesh>
          <boxGeometry args={[RACK_W, RACK_H, RACK_D]} />
          <meshStandardMaterial
            color="#141a25"
            metalness={0.75}
            roughness={0.35}
            emissive={rack.color}
            emissiveIntensity={selected ? 0.45 : hovered ? 0.25 : 0.08}
          />
        </mesh>
      )}

      {/* edges */}
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={rack.color} transparent opacity={0.65} toneMapped={false} />
      </lineSegments>

      {/* side light rails (front edges) */}
      <mesh ref={sideRailL} position={[-RACK_W / 2 - 0.005, 0, RACK_D / 2 - 0.04]}>
        <boxGeometry args={[0.018, RACK_H - 0.4, 0.018]} />
        <meshBasicMaterial color={rack.color} transparent toneMapped={false} />
      </mesh>
      <mesh ref={sideRailR} position={[RACK_W / 2 + 0.005, 0, RACK_D / 2 - 0.04]}>
        <boxGeometry args={[0.018, RACK_H - 0.4, 0.018]} />
        <meshBasicMaterial color={rack.color} transparent toneMapped={false} />
      </mesh>

      {/* top point light glow */}
      <pointLight position={[0, RACK_H / 2 - 0.2, 0.5]} intensity={hovered || selected ? 1.6 : 1.0} distance={6} color={rack.color} />
      <pointLight position={[0, -RACK_H / 2 + 0.4, 0.5]} intensity={0.5} distance={4} color={rack.color} />

      {/* base plate */}
      <mesh position={[0, -RACK_H / 2 - 0.05, 0]}>
        <boxGeometry args={[RACK_W + 0.2, 0.08, RACK_D + 0.2]} />
        <meshStandardMaterial color="#0d1118" metalness={0.6} roughness={0.6} />
      </mesh>

      {/* identifier label on the top */}
      <mesh position={[0, RACK_H / 2 + 0.045, RACK_D / 2 - 0.4]}>
        <boxGeometry args={[1.5, 0.05, 0.4]} />
        <meshStandardMaterial color="#1a2030" emissive={rack.color} emissiveIntensity={0.4} />
      </mesh>

      {children}
    </group>
  );
}

export function FloorGrid({ size = 60, divisions = 30 }: { size?: number; divisions?: number }) {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(size, divisions, '#c4ff3e', '#1a2030');
    (g.material as THREE.LineBasicMaterial).transparent = true;
    (g.material as THREE.LineBasicMaterial).opacity = 0.18;
    return g;
  }, [size, divisions]);

  return (
    <group position={[0, -3.05, 0]}>
      <primitive object={grid} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial
          color="#0a0d12"
          metalness={0.35}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
}

export function AmbientParticles({ count = 600, size = 50 }: { count?: number; size?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * size;
      arr[i * 3 + 1] = Math.random() * 12 - 3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * size;
    }
    return arr;
  }, [count, size]);

  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.y += dt * 0.01;
      const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const y = pos.getY(i);
        pos.setY(i, y + dt * 0.05 > 9 ? -3 : y + dt * 0.05);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#c4ff3e"
        transparent
        opacity={0.5}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
