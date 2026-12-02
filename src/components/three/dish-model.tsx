'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LiquidSurface, RimGlow } from './materials';

type DishKind = 'curry' | 'burger' | 'pizza' | 'salad' | 'cake' | 'drink' | 'grill' | 'noodle' | 'default';

export function classifyDish(name: string): DishKind {
  const text = name.toLowerCase();
  if (text.includes('curry') || text.includes('biryani') || text.includes('dal') || text.includes('soup'))
    return 'curry';
  if (text.includes('burger') || text.includes('sandwich')) return 'burger';
  if (text.includes('pizza') || text.includes('flatbread')) return 'pizza';
  if (text.includes('salad') || text.includes('bowl')) return 'salad';
  if (text.includes('cake') || text.includes('dessert') || text.includes('sweet')) return 'cake';
  if (text.includes('drink') || text.includes('juice') || text.includes('shake') || text.includes('lassi'))
    return 'drink';
  if (text.includes('wings') || text.includes('grill') || text.includes('kebab') || text.includes('tikka'))
    return 'grill';
  if (text.includes('noodle') || text.includes('pasta') || text.includes('ramen')) return 'noodle';
  return 'default';
}

const FOOD_TONES = ['#D84A2F', '#E7A23B', '#5CAE68', '#B9472E', '#D97F35', '#7E9E4A', '#C85A3A'];

export function Plate({ rimColor = '#D9A441', focused = false }: { rimColor?: string; focused?: boolean }) {
  const geometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0, 0.012),
      new THREE.Vector2(0.28, 0.012),
      new THREE.Vector2(0.37, 0.025),
      new THREE.Vector2(0.5, 0.068),
      new THREE.Vector2(0.53, 0.074),
      new THREE.Vector2(0.535, 0.062),
      new THREE.Vector2(0.49, 0.048),
      new THREE.Vector2(0.35, 0.004),
      new THREE.Vector2(0.27, 0),
      new THREE.Vector2(0, 0),
    ];
    return new THREE.LatheGeometry(points, 48);
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#F5EFE4"
          roughness={0.17}
          metalness={0.02}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.072, 0]}>
        <torusGeometry args={[0.515, 0.008, 8, 48]} />
        <meshStandardMaterial color={rimColor} roughness={0.3} metalness={0.5} />
      </mesh>
      <RimGlow color="#FFB627" active={focused} />
    </group>
  );
}

function CurryBody({ spice, seed }: { spice: number; seed: number }) {
  const chunks = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2 + seed;
        return {
          position: [Math.cos(angle) * 0.17, 0.12 + (index % 2) * 0.02, Math.sin(angle) * 0.17] as [
            number,
            number,
            number,
          ],
          scale: 0.055 + (index % 3) * 0.012,
        };
      }),
    [seed],
  );

  return (
    <group>
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.3, 0.16, 48]} />
        <meshPhysicalMaterial color="#F0E7D8" roughness={0.24} clearcoat={0.72} />
      </mesh>
      <LiquidSurface color={spice >= 4 ? '#C73320' : spice >= 2 ? '#E26B2F' : '#D9A24A'} size={0.31} />
      {chunks.map((chunk, index) => (
        <mesh key={index} position={chunk.position} scale={chunk.scale} castShadow>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial color={FOOD_TONES[index % FOOD_TONES.length]} roughness={0.48} />
        </mesh>
      ))}
      <mesh position={[0.18, 0.1, -0.14]} rotation={[0.4, 0.2, 0.1]}>
        <sphereGeometry args={[0.05, 10, 10]} />
        <meshStandardMaterial color="#4F9A55" roughness={0.55} />
      </mesh>
    </group>
  );
}

function BurgerBody({ seed }: { seed: number }) {
  return (
    <group position={[0, 0.06, 0]} rotation={[0, seed * 0.3, 0]}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.09, 28]} />
        <meshStandardMaterial color="#D99A4E" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.25, 0.07, 24]} />
        <meshStandardMaterial color="#6E3A25" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.145, 0]} rotation={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.34, 0.012, 0.34]} />
        <meshStandardMaterial color="#F2B631" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.175, 0]} scale={[1.2, 0.2, 1.2]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#58A95F" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.235, 0]} scale={[1, 0.55, 1]} castShadow>
        <sphereGeometry args={[0.26, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#E0A34F" roughness={0.58} />
      </mesh>
      {Array.from({ length: 5 }, (_, index) => (
        <mesh
          key={index}
          position={[Math.cos(index * 1.7) * 0.13, 0.3, Math.sin(index * 1.3) * 0.13]}
          scale={0.012}
        >
          <sphereGeometry args={[1, 6, 6]} />
          <meshStandardMaterial color="#FFF0C2" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function PizzaBody({ seed }: { seed: number }) {
  return (
    <group position={[0, 0.07, 0]} rotation={[0, seed * 0.2, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.34, 0.35, 0.035, 40]} />
        <meshStandardMaterial color="#D89A4A" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.31, 0.31, 0.02, 40]} />
        <meshStandardMaterial color="#B7392C" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.29, 0.29, 0.012, 40]} />
        <meshStandardMaterial color="#F0C463" roughness={0.45} />
      </mesh>
      {Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2 + seed;
        return (
          <mesh key={index} position={[Math.cos(angle) * 0.19, 0.055, Math.sin(angle) * 0.19]}>
            <cylinderGeometry args={[0.045, 0.045, 0.008, 14]} />
            <meshStandardMaterial color="#B92D27" roughness={0.45} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.06, 0]} scale={[1.2, 0.1, 0.6]} rotation={[0, 0.5, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#5BA25D" roughness={0.6} />
      </mesh>
    </group>
  );
}

function SaladBody({ seed }: { seed: number }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2 + seed;
        return {
          position: [Math.cos(angle) * 0.18, 0.14 + (index % 3) * 0.025, Math.sin(angle) * 0.18] as [
            number,
            number,
            number,
          ],
          rotation: [Math.sin(angle), angle, Math.cos(angle)] as [number, number, number],
          color: FOOD_TONES[(index + 2) % FOOD_TONES.length],
        };
      }),
    [seed],
  );

  return (
    <group>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.38, 0.3, 0.16, 48]} />
        <meshPhysicalMaterial color="#EFE6D7" roughness={0.24} clearcoat={0.72} />
      </mesh>
      {leaves.map((leaf, index) => (
        <mesh
          key={index}
          position={leaf.position}
          rotation={leaf.rotation}
          scale={[1.2, 0.36, 1]}
          castShadow
        >
          <dodecahedronGeometry args={[0.15, 1]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#4CA760' : '#6BBF72'} roughness={0.62} />
        </mesh>
      ))}
      {Array.from({ length: 4 }, (_, index) => (
        <mesh
          key={index}
          position={[Math.cos(index * 2.1) * 0.16, 0.21, Math.sin(index * 1.7) * 0.16]}
          castShadow
        >
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshPhysicalMaterial color="#E0392E" roughness={0.2} clearcoat={0.8} />
        </mesh>
      ))}
      {Array.from({ length: 3 }, (_, index) => (
        <mesh
          key={index}
          position={[Math.cos(index * 2.4 + 0.8) * 0.13, 0.22, Math.sin(index * 2.2 + 0.4) * 0.13]}
          rotation={[0.4, index, 0.3]}
          castShadow
        >
          <boxGeometry args={[0.05, 0.038, 0.05]} />
          <meshStandardMaterial color="#D9A04C" roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}

function CakeBody({ seed }: { seed: number }) {
  return (
    <group position={[0, 0.07, 0]} rotation={[0, seed * 0.4, 0]}>
      <mesh position={[0, 0.07, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.14, 32]} />
        <meshStandardMaterial color="#5A3321" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.255, 0.255, 0.04, 32]} />
        <meshPhysicalMaterial color="#2D170E" roughness={0.16} clearcoat={0.95} />
      </mesh>
      <mesh position={[0, 0.21, 0]} castShadow>
        <coneGeometry args={[0.06, 0.09, 18]} />
        <meshStandardMaterial color="#FAF4E8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.27, 0]} castShadow>
        <sphereGeometry args={[0.038, 14, 14]} />
        <meshPhysicalMaterial color="#D62839" roughness={0.2} clearcoat={0.85} />
      </mesh>
    </group>
  );
}

function DrinkBody({ spice, seed }: { spice: number; seed: number }) {
  return (
    <group position={[0, 0.06, 0]} rotation={[0, seed * 0.3, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.13, 0.26, 28]} />
        <meshPhysicalMaterial
          color="#E9DECB"
          roughness={0.12}
          transmission={0.6}
          thickness={0.12}
          transparent
          opacity={0.72}
        />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.14, 0.115, 0.2, 28]} />
        <meshStandardMaterial color={spice >= 3 ? '#D8532F' : '#E7AE3F'} roughness={0.35} />
      </mesh>
      <mesh position={[0.05, 0.28, 0]} rotation={[0.1, 0.2, 0.14]}>
        <cylinderGeometry args={[0.012, 0.012, 0.3, 8]} />
        <meshStandardMaterial color="#E8D8C4" roughness={0.5} />
      </mesh>
      <mesh position={[-0.06, 0.3, 0.02]} rotation={[0.4, 0.2, 0.2]}>
        <sphereGeometry args={[0.03, 10, 10]} />
        <meshStandardMaterial color="#6AAC58" roughness={0.5} />
      </mesh>
    </group>
  );
}

function GrillBody({ spice, seed }: { spice: number; seed: number }) {
  return (
    <group position={[0, 0.08, 0]} rotation={[0, seed * 0.3, 0]}>
      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2 + seed;
        return (
          <group
            key={index}
            position={[Math.cos(angle) * 0.16, 0.06 + (index % 2) * 0.02, Math.sin(angle) * 0.16]}
            rotation={[0.4, angle, 1.2]}
            castShadow
          >
            <mesh>
              <capsuleGeometry args={[0.055, 0.14, 8, 16]} />
              <meshPhysicalMaterial
                color={spice >= 4 ? '#B53422' : '#C9472C'}
                roughness={0.24}
                clearcoat={0.9}
              />
            </mesh>
            <mesh position={[0, 0.09, 0]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color="#EBD7B7" roughness={0.6} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0.18, 0.04, -0.12]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.1, 20]} />
        <meshPhysicalMaterial color="#FAF5E6" roughness={0.3} clearcoat={0.4} />
      </mesh>
    </group>
  );
}

function NoodleBody({ seed }: { seed: number }) {
  return (
    <group position={[0, 0.08, 0]} rotation={[0, seed * 0.3, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.3, 0.16, 48]} />
        <meshPhysicalMaterial color="#F0E7D8" roughness={0.24} clearcoat={0.72} />
      </mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusKnotGeometry args={[0.22, 0.045, 80, 8, 2, 3]} />
        <meshStandardMaterial color="#E2B45A" roughness={0.55} />
      </mesh>
      <mesh position={[0.14, 0.16, -0.12]} rotation={[0.4, 0.3, 0.2]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshStandardMaterial color="#4F9A55" roughness={0.55} />
      </mesh>
    </group>
  );
}

export function DishBody({
  name,
  spice = 2,
  seed = 0,
  selected = false,
  steam = false,
}: {
  name: string;
  spice?: number;
  seed?: number;
  selected?: boolean;
  steam?: boolean;
}) {
  const kind = classifyDish(name);

  return (
    <group>
      <Plate focused={selected} />
      {kind === 'curry' && <CurryBody spice={spice} seed={seed} />}
      {kind === 'burger' && <BurgerBody seed={seed} />}
      {kind === 'pizza' && <PizzaBody seed={seed} />}
      {kind === 'salad' && <SaladBody seed={seed} />}
      {kind === 'cake' && <CakeBody seed={seed} />}
      {kind === 'drink' && <DrinkBody spice={spice} seed={seed} />}
      {kind === 'grill' && <GrillBody spice={spice} seed={seed} />}
      {kind === 'noodle' && <NoodleBody seed={seed} />}
      {kind === 'default' && (
        <group position={[0, 0.1, 0]}>
          <mesh rotation={[0.4, seed, 0.2]} castShadow>
            <torusKnotGeometry args={[0.17, 0.07, 64, 10, 2, 3]} />
            <meshStandardMaterial color={FOOD_TONES[seed % FOOD_TONES.length]} roughness={0.45} />
          </mesh>
          {Array.from({ length: 3 }, (_, index) => (
            <mesh
              key={index}
              position={[Math.cos(index * 2.1) * 0.18, 0.04, Math.sin(index * 1.7) * 0.18]}
              castShadow
            >
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color={FOOD_TONES[(seed + index + 1) % FOOD_TONES.length]} roughness={0.5} />
            </mesh>
          ))}
        </group>
      )}
      {steam && <Steam />}
    </group>
  );
}

export function Steam({ count = 7 }: { count?: number }) {
  const wisps = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    wisps.current.forEach((mesh, index) => {
      if (!mesh) return;
      mesh.position.y += delta * (0.18 + (index % 3) * 0.03);
      if (mesh.position.y > 0.95) mesh.position.y = 0.12;
      const progress = (mesh.position.y - 0.12) / 0.83;
      const angle = (index / Math.max(1, count)) * Math.PI * 2;
      mesh.position.x = Math.cos(angle) * 0.14 + Math.sin(time * 1.6 + index) * 0.045;
      mesh.position.z = Math.sin(angle) * 0.14 + Math.cos(time * 1.3 + index) * 0.045;
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = Math.sin(progress * Math.PI) * 0.12;
      const scale = 0.55 + progress * 0.95;
      mesh.scale.set(scale, scale * 1.25, scale);
    });
  });

  return (
    <group position={[0, 0.1, 0]}>
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2;
        return (
          <mesh
            key={index}
            ref={(element) => {
              wisps.current[index] = element;
            }}
            position={[Math.cos(angle) * 0.14, 0.12 + (index / count) * 0.75, Math.sin(angle) * 0.14]}
          >
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshBasicMaterial color="#F7F1E5" transparent opacity={0.08} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}

export function EmberField({ count = 24, intensity = 1 }: { count?: number; intensity?: number }) {
  const group = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tones = [new THREE.Color('#FFB627'), new THREE.Color('#FF4D2E'), new THREE.Color('#FF7A2F')];
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.35 + Math.random() * 1.8;
      pos[index * 3] = Math.cos(angle) * radius;
      pos[index * 3 + 1] = 0.08 + Math.random() * 1.6;
      pos[index * 3 + 2] = Math.sin(angle) * radius;
      const tone = tones[index % tones.length];
      col[index * 3] = tone.r;
      col[index * 3 + 1] = tone.g;
      col[index * 3 + 2] = tone.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.06;
    const positionsAttribute = group.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let index = 0; index < count; index += 1) {
      const y = positionsAttribute.getY(index) + delta * (0.06 + (index % 4) * 0.01) * intensity;
      positionsAttribute.setY(index, y > 2.1 ? 0.08 : y);
    }
    positionsAttribute.needsUpdate = true;
    const light = state.clock.elapsedTime;
    group.current.rotation.x = Math.sin(light * 0.2) * 0.05;
  });

  return (
    <points ref={group}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        vertexColors
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
