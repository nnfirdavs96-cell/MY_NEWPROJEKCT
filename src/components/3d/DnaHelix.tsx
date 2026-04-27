import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const RUNG_COLORS = ['#c4ff3e', '#4af0ff', '#ff2e88', '#ffb347'];

interface Props {
  segments?: number;
  turns?: number;
  height?: number;
  radius?: number;
}

export function DnaHelix({ segments = 200, turns = 6, height = 24, radius = 2.2 }: Props) {
  const group = useRef<THREE.Group>(null!);
  const rungsRef = useRef<THREE.InstancedMesh>(null!);
  const nodesRef = useRef<THREE.InstancedMesh>(null!);
  const { mouse } = useThree();

  // Helix curves
  const { strandA, strandB, rungs } = useMemo(() => {
    const a: THREE.Vector3[] = [];
    const b: THREE.Vector3[] = [];
    const r: { pos: THREE.Vector3; rot: THREE.Euler; len: number; color: number }[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = (t - 0.5) * height;
      const angle = t * Math.PI * 2 * turns;
      const pa = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      const pb = new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius);
      a.push(pa);
      b.push(pb);
      if (i % 4 === 0) {
        const mid = pa.clone().add(pb).multiplyScalar(0.5);
        const dir = pb.clone().sub(pa);
        const len = dir.length();
        const rot = new THREE.Euler(0, -angle, Math.PI / 2);
        r.push({ pos: mid, rot, len, color: i % 16 });
      }
    }
    return { strandA: a, strandB: b, rungs: r };
  }, [segments, turns, height, radius]);

  const tubeA = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandA), segments * 2, 0.07, 10, false), [strandA, segments]);
  const tubeB = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandB), segments * 2, 0.07, 10, false), [strandB, segments]);

  // Static rung instance setup
  useEffect(() => {
    if (!rungsRef.current) return;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    rungs.forEach((r, i) => {
      m.compose(r.pos, new THREE.Quaternion().setFromEuler(r.rot), new THREE.Vector3(1, r.len, 1));
      rungsRef.current.setMatrixAt(i, m);
      c.set(RUNG_COLORS[Math.floor(r.color / 4) % RUNG_COLORS.length]);
      rungsRef.current.setColorAt(i, c);
    });
    rungsRef.current.instanceMatrix.needsUpdate = true;
    if (rungsRef.current.instanceColor) rungsRef.current.instanceColor.needsUpdate = true;
  }, [rungs]);

  // Node spheres at rung tips
  const nodes = useMemo(() => {
    const arr: { pos: THREE.Vector3; color: number }[] = [];
    rungs.forEach((r) => {
      const dir = new THREE.Vector3(0, 1, 0).applyEuler(r.rot).multiplyScalar(r.len / 2);
      arr.push({ pos: r.pos.clone().add(dir), color: r.color });
      arr.push({ pos: r.pos.clone().sub(dir), color: r.color });
    });
    return arr;
  }, [rungs]);

  useEffect(() => {
    if (!nodesRef.current) return;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    nodes.forEach((n, i) => {
      m.compose(n.pos, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
      nodesRef.current.setMatrixAt(i, m);
      c.set(RUNG_COLORS[Math.floor(n.color / 4) % RUNG_COLORS.length]);
      nodesRef.current.setColorAt(i, c);
    });
    nodesRef.current.instanceMatrix.needsUpdate = true;
    if (nodesRef.current.instanceColor) nodesRef.current.instanceColor.needsUpdate = true;
  }, [nodes]);

  useFrame((state, dt) => {
    if (group.current) {
      group.current.rotation.y += 0.15 * dt;
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.4;
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, mouse.x * 0.5, 0.05);
    }
    const intensity = 0.5 + Math.sin(state.clock.elapsedTime * 1.5) * 0.3;
    if (rungsRef.current) (rungsRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
  });

  return (
    <group ref={group}>
      <mesh geometry={tubeA}>
        <meshStandardMaterial color="#c4ff3e" emissive="#c4ff3e" emissiveIntensity={0.4} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh geometry={tubeB}>
        <meshStandardMaterial color="#4af0ff" emissive="#4af0ff" emissiveIntensity={0.4} metalness={0.3} roughness={0.4} />
      </mesh>
      <instancedMesh ref={rungsRef} args={[undefined, undefined, rungs.length]}>
        <cylinderGeometry args={[0.04, 0.04, 1, 8]} />
        <meshStandardMaterial vertexColors emissiveIntensity={0.6} metalness={0.4} roughness={0.4} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={nodesRef} args={[undefined, undefined, nodes.length]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial vertexColors emissiveIntensity={1.2} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export function ParticleField({ count = 1000, size = 40 }: { count?: number; size?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * size;
      arr[i * 3 + 1] = (Math.random() - 0.5) * (size / 2);
      arr[i * 3 + 2] = (Math.random() - 0.5) * size;
    }
    return arr;
  }, [count, size]);

  const colors = useMemo(() => {
    const arr = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      c.set(RUNG_COLORS[Math.floor(Math.random() * RUNG_COLORS.length)]);
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    return arr;
  }, [count]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.05} vertexColors transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}
