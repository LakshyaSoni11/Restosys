'use client';

import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useReducedMotion } from '@/lib/hooks';
import { DishBody, EmberField } from './dish-model';
import { HeatHaze } from './materials';
import type { MenuItem } from '@/types';

function PlateOrbit({
  dish,
  index,
  total,
  selected,
  onOpen,
}: {
  dish: MenuItem;
  index: number;
  total: number;
  selected: boolean;
  onOpen?: (id: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const angle = (index / total) * Math.PI * 2;
  const position: [number, number, number] = [Math.cos(angle) * 1.18, 0.04, Math.sin(angle) * 1.18];

  useFrame((state, delta) => {
    if (!group.current) return;
    const targetScale = selected ? 1.1 : 0.92;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, targetScale, 7, delta));
    const float = selected && !reduced ? Math.sin(state.clock.elapsedTime * 1.7) * 0.018 : 0;
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      (selected ? 0.07 : 0) + float,
      7,
      delta,
    );
  });

  return (
    <group position={position}>
      <group
        ref={group}
        onClick={(event) => {
          event.stopPropagation();
          onOpen?.(dish.id);
        }}
        onPointerOver={(event) => {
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

function Turntable({
  dishes,
  focusedId,
  onOpen,
  quality,
}: {
  dishes: MenuItem[];
  focusedId: string;
  onOpen?: (id: string) => void;
  quality: 'high' | 'medium' | 'low';
}) {
  const group = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const index = Math.max(0, dishes.findIndex((dish) => dish.id === focusedId));
  const target = Math.PI / 2 - (index / Math.max(1, dishes.length)) * Math.PI * 2;

  useFrame((_, delta) => {
    if (!group.current) return;
    if (reduced) {
      group.current.rotation.y = target;
      return;
    }
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, target, 3.2, delta);
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <spotLight position={[3, 5, 4]} intensity={70} angle={0.5} penumbra={0.8} color="#FFF4DF" castShadow />
      <pointLight position={[-2.5, 2, -2]} intensity={12} color="#FFB627" />
      <group position={[0, -0.2, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.7, 1.72, 0.12, 64]} />
          <meshPhysicalMaterial color="#241D18" roughness={0.46} metalness={0.12} clearcoat={0.3} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <torusGeometry args={[1.68, 0.018, 10, 64]} />
          <meshStandardMaterial color="#D9A441" roughness={0.3} metalness={0.75} />
        </mesh>
        <group ref={group}>
          {dishes.map((dish, dishIndex) => (
            <PlateOrbit
              key={dish.id}
              dish={dish}
              index={dishIndex}
              total={dishes.length}
              selected={dish.id === focusedId}
              onOpen={onOpen}
            />
          ))}
        </group>
        {dishes.some((dish) => dish.spiceLevel >= 3) && (
          <HeatHaze intensity={0.9} position={[0, 0.58, 0]} size={[2.6, 1.8]} />
        )}
        {quality !== 'low' && dishes.some((dish) => dish.spiceLevel >= 4) && <EmberField count={18} />}
        <ContactShadows position={[0, -0.07, 0]} opacity={0.5} scale={5} blur={2.2} far={3} color="#000000" />
      </group>
      {quality === 'high' && (
        <EffectComposer>
          <Bloom intensity={0.5} luminanceThreshold={0.25} mipmapBlur />
          <Vignette eskil={false} offset={0.18} darkness={0.72} />
        </EffectComposer>
      )}
    </>
  );
}

export default function DishTurntable({
  dishes,
  focusedId,
  onFocus,
  onOpen,
}: {
  dishes: MenuItem[];
  focusedId: string;
  onFocus: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const [quality, setQuality] = useState<'high' | 'medium' | 'low'>('high');
  const [can3d, setCan3d] = useState(false);
  const reduced = useReducedMotion();
  const dragStart = useRef<number | null>(null);
  const index = Math.max(0, dishes.findIndex((dish) => dish.id === focusedId));

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      setCan3d(Boolean(canvas.getContext('webgl2')));
    } catch {
      setCan3d(false);
    }
  }, []);

  const step = (direction: number) => {
    if (!dishes.length) return;
    const next = (index + direction + dishes.length) % dishes.length;
    onFocus(dishes[next].id);
  };

  const handlePointerDown = (event: React.PointerEvent) => {
    dragStart.current = event.clientX;
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    if (dragStart.current === null) return;
    const delta = event.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(delta) > 42) step(delta > 0 ? -1 : 1);
  };

  if (!can3d) {
    return (
      <div className="grid h-[18rem] content-center gap-2 px-4 sm:h-[22rem]">
        {dishes.map((dish) => (
          <button
            key={dish.id}
            type="button"
            onClick={() => onFocus(dish.id)}
            aria-pressed={dish.id === focusedId}
            className="flex min-h-12 items-center justify-between gap-3 rounded-control border border-line/70 bg-ink/45 px-4 text-left text-sm font-semibold text-bone hover:border-saffron"
          >
            {dish.name}
            <span className="text-xs text-ash">Select</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        className="h-[18rem] touch-pan-y sm:h-[22rem]"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, 2.2, 4.2], fov: 42 }}
          frameloop={reduced ? 'demand' : 'always'}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
          aria-label="Interactive table with dishes. Swipe or use the dish list below."
        >
          <PerformanceMonitor
            onDecline={() =>
              setQuality((current) => (current === 'high' ? 'medium' : current === 'medium' ? 'low' : 'low'))
            }
          />
          <Turntable dishes={dishes} focusedId={focusedId} onOpen={onOpen} quality={quality} />
        </Canvas>
      </div>
      <nav className="sr-only" aria-label="Choose a dish on the turntable">
        {dishes.map((dish) => (
          <button key={dish.id} type="button" onClick={() => onFocus(dish.id)} aria-pressed={dish.id === focusedId}>
            {dish.name}
          </button>
        ))}
      </nav>
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <span className="rounded-full border border-line/70 bg-ink/65 px-3 py-1.5 text-[11px] font-semibold text-ash backdrop-blur-md">
          Swipe to turn · tap a dish
        </span>
      </div>
    </div>
  );
}
