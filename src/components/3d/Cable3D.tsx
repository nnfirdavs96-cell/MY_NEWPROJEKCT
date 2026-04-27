import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Status } from '@/types';

interface Cable3DProps {
  from: THREE.Vector3 | [number, number, number];
  to: THREE.Vector3 | [number, number, number];
  color: string;
  status?: Status;
  thickness?: number;
  routeViaSide?: boolean;
  sideX?: number;
  pulses?: number;
  sag?: number;
  onClick?: (e: any) => void;
  onPointerOver?: (e: any) => void;
  onPointerOut?: (e: any) => void;
  selected?: boolean;
}

const toVec = (v: THREE.Vector3 | [number, number, number]) =>
  v instanceof THREE.Vector3 ? v : new THREE.Vector3(v[0], v[1], v[2]);

export function Cable3D({
  from, to, color, status = 'up', thickness = 0.045, routeViaSide = false, sideX = 1.4,
  pulses = 2, sag, onClick, onPointerOver, onPointerOut, selected = false,
}: Cable3DProps) {
  const a = useMemo(() => toVec(from), [from]);
  const b = useMemo(() => toVec(to), [to]);
  const matRef = useRef<THREE.MeshStandardMaterial>(null!);
  const pulseRefs = useRef<THREE.Mesh[]>([]);
  const tRef = useRef<number[]>(Array.from({ length: pulses }, (_, i) => i / pulses));

  const { curve, geom } = useMemo(() => {
    const distance = a.distanceTo(b);
    const sagAmount = sag ?? Math.min(0.45, distance * 0.18);
    let curve: THREE.Curve<THREE.Vector3>;

    const yDiff = Math.abs(a.y - b.y);
    if (routeViaSide && yDiff > 0.5) {
      curve = new THREE.CatmullRomCurve3([
        a,
        new THREE.Vector3(a.x * 0.4 + sideX * 0.6, a.y, a.z + 0.18),
        new THREE.Vector3(sideX, a.y, a.z + 0.45),
        new THREE.Vector3(sideX, b.y, b.z + 0.45),
        new THREE.Vector3(b.x * 0.4 + sideX * 0.6, b.y, b.z + 0.18),
        b,
      ]);
    } else {
      const mid1 = new THREE.Vector3().lerpVectors(a, b, 0.33);
      const mid2 = new THREE.Vector3().lerpVectors(a, b, 0.66);
      mid1.y -= sagAmount;
      mid2.y -= sagAmount;
      curve = new THREE.CubicBezierCurve3(a, mid1, mid2, b);
    }
    const segs = Math.max(40, Math.floor(distance * 12));
    const geom = new THREE.TubeGeometry(curve, segs, thickness, 8, false);
    return { curve, geom };
  }, [a, b, routeViaSide, sideX, thickness, sag]);

  const opacity = status === 'up' ? 0.95 : status === 'warn' ? 0.55 : 0.25;
  const baseEmissive = selected ? 1.4 : 0.7;

  useFrame((state, dt) => {
    if (matRef.current) {
      matRef.current.emissiveIntensity = baseEmissive + Math.sin(state.clock.elapsedTime * 1.5) * 0.18;
    }
    if (status === 'down') return;
    pulseRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      tRef.current[i] = (tRef.current[i] + dt * (status === 'warn' ? 0.18 : 0.32)) % 1;
      const p = curve.getPointAt(tRef.current[i]);
      mesh.position.copy(p);
    });
  });

  return (
    <group onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <mesh geometry={geom}>
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={baseEmissive}
          transparent
          opacity={opacity}
          metalness={0.3}
          roughness={0.5}
          toneMapped={false}
        />
      </mesh>
      {/* connector spheres */}
      <mesh position={a}>
        <sphereGeometry args={[thickness * 1.8, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.0} metalness={0.7} roughness={0.3} toneMapped={false} />
      </mesh>
      <mesh position={b}>
        <sphereGeometry args={[thickness * 1.8, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.0} metalness={0.7} roughness={0.3} toneMapped={false} />
      </mesh>
      {/* data pulses */}
      {status !== 'down' &&
        Array.from({ length: pulses }, (_, i) => (
          <mesh key={i} ref={(el) => { if (el) pulseRefs.current[i] = el; }}>
            <sphereGeometry args={[thickness * 2.2, 12, 12]} />
            <meshBasicMaterial color={color} transparent opacity={0.95} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        ))}
    </group>
  );
}
