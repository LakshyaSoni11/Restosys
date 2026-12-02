'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, PerformanceMonitor } from '@react-three/drei';
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useReducedMotion } from '@/lib/hooks';
import { DishBody, EmberField } from './dish-model';
import { HeatHaze } from './materials';
import type { MenuItem, OrderStatus } from '@/types';

export type SceneMode = 'welcome' | 'menu' | 'tracking' | 'games' | 'rewards';
type Quality = 'high' | 'medium' | 'low';

export interface SceneDish {
  id: string;
  name: string;
  spiceLevel: number;
}

export interface LivingTableSceneProps {
  mode: SceneMode;
  dishes?: Array<MenuItem | SceneDish>;
  orderStatus?: OrderStatus | null;
  focusedDishId?: string | null;
  spiceLevel?: number;
  rewardEvent?: number;
  quality?: Quality;
  onSelectDish?: (id: string) => void;
}

const FALLBACK_DISHES: SceneDish[] = [
  { id: 'signature-grill', name: 'Charred tandoori', spiceLevel: 3 },
  { id: 'signature-curry', name: 'Saffron curry', spiceLevel: 2 },
  { id: 'signature-bread', name: 'Pizza flatbread', spiceLevel: 1 },
  { id: 'signature-salad', name: 'Herb salad', spiceLevel: 0 },
  { id: 'signature-dessert', name: 'Choco cake', spiceLevel: 0 },
  { id: 'signature-drink', name: 'Mango lassi', spiceLevel: 1 },
];

function Candle({ reduced }: { reduced: boolean }) {
  const light = useRef<THREE.PointLight>(null);
  const flame = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reduced) return;
    const time = state.clock.elapsedTime;
    const flicker = 1 + Math.sin(time * 7.5) * 0.08 + Math.sin(time * 13) * 0.05;
    if (light.current) light.current.intensity = 1.7 * flicker;
    if (flame.current) flame.current.scale.set(1, flicker, 1);
  });

  return (
    <group position={[0, 0.06, 0]}>
      <mesh position={[0, 0.07, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.09, 0.14, 24]} />
        <meshPhysicalMaterial
          color="#C9883B"
          roughness={0.3}
          transmission={0.45}
          thickness={0.1}
          transparent
          opacity={0.82}
        />
      </mesh>
      <mesh ref={flame} position={[0, 0.16, 0]}>
        <coneGeometry args={[0.022, 0.065, 10]} />
        <meshBasicMaterial color="#FFCC66" />
      </mesh>
      <pointLight ref={light} position={[0, 0.25, 0]} intensity={1.7} distance={2.5} color="#FFAA44" />
    </group>
  );
}

function TableBase({ children }: { children: React.ReactNode }) {
  return (
    <group position={[0, -0.35, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[2.02, 1.98, 0.12, 64]} />
        <meshPhysicalMaterial
          color="#241D18"
          roughness={0.46}
          metalness={0.12}
          clearcoat={0.32}
          clearcoatRoughness={0.38}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.058, 0]}>
        <torusGeometry args={[1.98, 0.022, 12, 64]} />
        <meshStandardMaterial color="#DDA643" roughness={0.28} metalness={0.78} />
      </mesh>
      <mesh position={[0, -0.46, 0]}>
        <cylinderGeometry args={[0.24, 0.34, 0.8, 32]} />
        <meshStandardMaterial color="#14110F" roughness={0.6} metalness={0.4} />
      </mesh>
      {children}
    </group>
  );
}

function DishOrbit({
  dish,
  index,
  total,
  selected,
  interactive,
  onSelect,
}: {
  dish: SceneDish;
  index: number;
  total: number;
  selected: boolean;
  interactive: boolean;
  onSelect?: (id: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const angle = (index / total) * Math.PI * 2;
  const position: [number, number, number] = [Math.cos(angle) * 1.16, 0.06, Math.sin(angle) * 1.16];
  const reduced = useReducedMotion();

  useFrame((state, delta) => {
    if (!group.current) return;
    const targetScale = selected ? 1.08 : 0.96;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, targetScale, 8, delta));
    const float = selected && !reduced ? Math.sin(state.clock.elapsedTime * 1.8) * 0.014 : 0;
    const targetY = (selected ? 0.075 : 0) + float;
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, targetY, 8, delta);
  });

  return (
    <group position={position}>
      <group
        ref={group}
        onClick={(event) => {
          if (!interactive) return;
          event.stopPropagation();
          onSelect?.(dish.id);
        }}
        onPointerOver={(event) => {
          if (!interactive) return;
          event.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        <DishBody
          name={dish.name}
          spice={dish.spiceLevel}
          seed={index + 1}
          selected={selected}
          steam={selected && dish.spiceLevel >= 2}
        />
      </group>
    </group>
  );
}

function DishRing({
  dishes,
  focusedDishId,
  interactive,
  onSelect,
}: {
  dishes: SceneDish[];
  focusedDishId?: string | null;
  interactive: boolean;
  onSelect?: (id: string) => void;
}) {
  const list = dishes.length ? dishes.slice(0, 8) : FALLBACK_DISHES;
  const focusedIndex = Math.max(0, list.findIndex((dish) => dish.id === focusedDishId));
  const group = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const target = Math.PI / 2 - (focusedIndex / list.length) * Math.PI * 2;

  useFrame((state, delta) => {
    if (!group.current) return;
    if (reduced) {
      group.current.rotation.y = target;
      return;
    }
    const drift = interactive ? 0 : Math.sin(state.clock.elapsedTime * 0.12) * 0.08;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, target + drift, 3.6, delta);
  });

  return (
    <group ref={group} position={[0, 0.02, 0]}>
      {list.map((dish, index) => (
        <DishOrbit
          key={dish.id}
          dish={dish}
          index={index}
          total={list.length}
          selected={index === focusedIndex}
          interactive={interactive}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

function Cutlery() {
  return (
    <group position={[0, 0.03, 0]}>
      {[-0.36, 0.36].map((x, side) => (
        <group key={side} position={[x, 0.06, 0]} rotation={[0, side ? -0.2 : 0.2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.035, 0.012, 0.44]} />
            <meshStandardMaterial color="#CFC6B6" roughness={0.24} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.01, side ? 0.25 : -0.25]} castShadow>
            <boxGeometry args={[0.1, 0.018, 0.08]} />
            <meshStandardMaterial color="#CFC6B6" roughness={0.24} metalness={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Cloche({ open = false }: { open?: boolean }) {
  const lid = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!lid.current) return;
    const targetY = open ? 0.72 : 0.22;
    const targetRotation = open ? -0.45 : 0;
    lid.current.position.y = THREE.MathUtils.damp(lid.current.position.y, targetY, 3.2, delta);
    lid.current.rotation.x = THREE.MathUtils.damp(lid.current.rotation.x, targetRotation, 3.2, delta);
  });

  return (
    <group position={[0, 0.06, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <ringGeometry args={[0.24, 0.36, 48]} />
        <meshStandardMaterial color="#D9A441" roughness={0.35} metalness={0.55} />
      </mesh>
      <group ref={lid} position={[0, 0.22, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.33, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#E6D8C1"
            roughness={0.16}
            metalness={0.52}
            clearcoat={0.8}
            clearcoatRoughness={0.12}
          />
        </mesh>
        <mesh position={[0, 0.33, 0]} castShadow>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial color="#D9A441" roughness={0.28} metalness={0.72} />
        </mesh>
      </group>
      <pointLight position={[0, 0.2, 0]} intensity={open ? 2.2 : 0.5} distance={2} color="#FFB627" />
    </group>
  );
}

function RewardChest({ rewardEvent }: { rewardEvent: number }) {
  const lid = useRef<THREE.Group>(null);
  const coins = useRef<THREE.Group>(null);
  const lastEvent = useRef(rewardEvent);

  useEffect(() => {
    if (rewardEvent !== lastEvent.current) lastEvent.current = rewardEvent;
  }, [rewardEvent]);

  useFrame((state, delta) => {
    if (lid.current) {
      const target = rewardEvent > 0 ? -0.95 : -0.08;
      lid.current.rotation.x = THREE.MathUtils.damp(lid.current.rotation.x, target, 2.4, delta);
    }
    if (coins.current) {
      coins.current.rotation.y += delta * 0.7;
      coins.current.position.y = 0.38 + Math.sin(state.clock.elapsedTime * 1.6) * 0.04;
    }
  });

  return (
    <group position={[0, 0.08, 0]}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.62, 0.22, 0.38]} />
        <meshPhysicalMaterial color="#6F3B1E" roughness={0.48} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.64, 0.4, 0.03]} />
        <meshStandardMaterial color="#D9A441" roughness={0.3} metalness={0.72} />
      </mesh>
      <group ref={lid} position={[0, 0.27, -0.19]}>
        <mesh position={[0, 0.05, 0.19]} castShadow>
          <boxGeometry args={[0.62, 0.12, 0.38]} />
          <meshPhysicalMaterial color="#7E4624" roughness={0.44} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, 0.12, 0.19]}>
          <boxGeometry args={[0.64, 0.03, 0.4]} />
          <meshStandardMaterial color="#D9A441" roughness={0.26} metalness={0.78} />
        </mesh>
      </group>
      <group ref={coins}>
        {[0, 1, 2].map((index) => (
          <mesh key={index} position={[Math.cos(index * 2.1) * 0.2, 0.38 + index * 0.08, Math.sin(index * 1.7) * 0.16]}>
            <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
            <meshStandardMaterial color="#FFB627" roughness={0.28} metalness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function StatusSet({
  mode,
  status,
  rewardEvent,
  spiceLevel,
}: {
  mode: SceneMode;
  status?: OrderStatus | null;
  rewardEvent: number;
  spiceLevel: number;
}) {
  if (mode === 'games' || mode === 'rewards') return <RewardChest rewardEvent={rewardEvent} />;
  if (mode === 'menu') return <Candle reduced={false} />;
  if (!status) return <Cloche />;

  if (status === 'CANCELLED') {
    return (
      <group position={[0, 0.06, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.36, 48]} />
          <meshBasicMaterial color="#FF4D2E" transparent opacity={0.45} />
        </mesh>
        <pointLight position={[0, 0.3, 0]} intensity={0.7} distance={1.5} color="#FF4D2E" />
      </group>
    );
  }

  if (status === 'PENDING') return <Cloche />;
  if (status === 'CONFIRMED') {
    return (
      <group>
        <Cutlery />
        <Candle reduced={false} />
      </group>
    );
  }
  if (status === 'PREPARING') {
    return (
      <group position={[0, 0.02, 0]}>
        <DishBody name="Saffron curry" spice={spiceLevel} seed={4} selected steam />
        <HeatHaze intensity={1.2} position={[0, 0.6, 0]} size={[1.4, 1.1]} />
        <EmberField count={18} intensity={1.4} />
      </group>
    );
  }
  if (status === 'READY') {
    return (
      <group>
        <Cloche open={false} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
          <ringGeometry args={[0.48, 0.52, 64]} />
          <meshBasicMaterial color="#3DDC84" transparent opacity={0.55} />
        </mesh>
      </group>
    );
  }
  return <Cloche open />;
}

function Dust({ count, color = '#FFB627' }: { count: number; color?: string }) {
  const group = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values[index * 3] = (Math.random() - 0.5) * 5;
      values[index * 3 + 1] = Math.random() * 2.6;
      values[index * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return values;
  }, [count]);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.02;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.04;
  });

  return (
    <points ref={group}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.016}
        color={color}
        transparent
        opacity={0.42}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function SceneRig({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
  const rig = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!rig.current || reduced) return;
    rig.current.rotation.x = THREE.MathUtils.damp(rig.current.rotation.x, -state.pointer.y * 0.05, 4, delta);
    rig.current.rotation.y = THREE.MathUtils.damp(rig.current.rotation.y, state.pointer.x * 0.09, 4, delta);
  });

  return <group ref={rig}>{children}</group>;
}

function SceneContent({
  mode,
  dishes = [],
  orderStatus = null,
  focusedDishId = null,
  spiceLevel = 2,
  rewardEvent = 0,
  quality,
  onSelectDish,
}: LivingTableSceneProps & { quality: Quality }) {
  const reduced = useReducedMotion();
  const list = useMemo<SceneDish[]>(
    () =>
      (dishes ?? []).map((dish) => ({
        id: dish.id,
        name: dish.name,
        spiceLevel: dish.spiceLevel,
      })),
    [dishes],
  );
  const showRing = mode === 'menu' || mode === 'welcome';

  return (
    <>
      <hemisphereLight args={['#FFF5E4', '#16120F', 0.7]} />
      <spotLight
        position={[3.5, 5.8, 4.2]}
        intensity={78}
        angle={0.55}
        penumbra={0.85}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        color="#FFF7EB"
      />
      <pointLight position={[-3.2, 2.4, -2.5]} intensity={16} color="#F0B542" />
      <pointLight position={[0, 1.8, 2.8]} intensity={8} color="#FF7A2F" />
      <SceneRig reduced={reduced}>
        <TableBase>
          {showRing ? (
            <DishRing
              dishes={list}
              focusedDishId={focusedDishId}
              interactive={mode === 'menu'}
              onSelect={onSelectDish}
            />
          ) : (
            <StatusSet mode={mode} status={orderStatus} rewardEvent={rewardEvent} spiceLevel={spiceLevel} />
          )}
          {spiceLevel >= 3 && (
            <HeatHaze
              intensity={(spiceLevel - 2) * 0.8}
              position={[0, 0.7, 0]}
              size={[3.1, 2.2]}
            />
          )}
          {spiceLevel >= 4 && quality !== 'low' && <EmberField count={quality === 'high' ? 30 : 16} />}
        </TableBase>
      </SceneRig>
      {quality !== 'low' && <Dust count={quality === 'high' ? 90 : 44} />}
      <ContactShadows position={[0, -0.44, 0]} opacity={0.55} scale={6.2} blur={2.2} far={3} color="#000000" />
      {quality === 'high' && (
        <EffectComposer>
          <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={2.2} />
          <Bloom intensity={0.7} luminanceThreshold={0.22} mipmapBlur />
          <Noise opacity={0.024} />
          <Vignette eskil={false} offset={0.2} darkness={0.78} />
        </EffectComposer>
      )}
    </>
  );
}

export default function LivingTableScene({
  mode,
  dishes = [],
  orderStatus = null,
  focusedDishId = null,
  spiceLevel = 2,
  rewardEvent = 0,
  quality = 'high',
  onSelectDish,
}: LivingTableSceneProps) {
  const reduced = useReducedMotion();
  const [tier, setTier] = useState<Quality>(quality);

  useEffect(() => setTier(quality), [quality]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.45, 4.55], fov: 42 }}
      frameloop={reduced ? 'demand' : 'always'}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-label="The living table, an interactive 3D table scene"
    >
      <PerformanceMonitor
        onDecline={() =>
          setTier((current) => (current === 'high' ? 'medium' : current === 'medium' ? 'low' : 'low'))
        }
      />
      <SceneContent
        mode={mode}
        dishes={dishes}
        orderStatus={orderStatus}
        focusedDishId={focusedDishId}
        spiceLevel={spiceLevel}
        rewardEvent={rewardEvent}
        onSelectDish={onSelectDish}
        quality={tier}
      />
    </Canvas>
  );
}
