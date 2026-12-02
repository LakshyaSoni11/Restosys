'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '@/lib/hooks';

function Coin({ index }: { index: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const angle = (index / 9) * Math.PI * 2;

  useFrame((state, delta) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.y += delta * 1.6;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 2 + index) * 0.25 + 0.3;
  });

  return (
    <mesh
      ref={ref}
      position={[Math.cos(angle) * 1.05, 0.3, Math.sin(angle) * 1.05]}
      rotation={[0.3, angle, 0]}
    >
      <cylinderGeometry args={[0.22, 0.22, 0.06, 24]} />
      <meshStandardMaterial color="#F0B542" metalness={0.75} roughness={0.25} />
    </mesh>
  );
}

function Burst() {
  const group = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();

  useFrame((_, delta) => {
    if (group.current && !reduced) group.current.rotation.y += delta * 0.4;
  });

  return (
    <group ref={group}>
      {Array.from({ length: 9 }, (_, index) => (
        <Coin key={index} index={index} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.6, 48]} />
        <meshBasicMaterial color="#58C39F" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

export default function RewardBurst() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.4, 4], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      aria-label="Reward coins animation"
    >
      <ambientLight intensity={1.1} />
      <pointLight position={[0, 3, 2]} intensity={2} color="#F0B542" />
      <Burst />
    </Canvas>
  );
}
