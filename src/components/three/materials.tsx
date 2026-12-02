'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const heatVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const heatFragment = `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColor;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float n = noise(uv * 7.0 + vec2(0.0, uTime * 0.7));
    float n2 = noise(uv * 14.0 - vec2(0.0, uTime * 0.45));
    float bands = smoothstep(0.2, 0.95, n * 0.6 + n2 * 0.4);
    float edge = smoothstep(0.0, 0.3, uv.x) * smoothstep(1.0, 0.7, uv.x);
    float edgeY = smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.8, uv.y);
    float alpha = bands * edge * edgeY * uIntensity * 0.2;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function HeatHaze({
  intensity = 0,
  position = [0, 0.72, 0] as [number, number, number],
  size = [2.1, 1.5] as [number, number],
  color = '#FF7A2F',
}: {
  intensity?: number;
  position?: [number, number, number];
  size?: [number, number];
  color?: string;
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    }),
    [color],
  );

  useEffect(() => {
    uniforms.uIntensity.value = intensity;
  }, [intensity, uniforms]);

  useFrame((state) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh position={position} rotation={[-Math.PI / 2.4, 0, 0]}>
      <planeGeometry args={size} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={heatVertex}
        fragmentShader={heatFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

const liquidVertex = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vRipple;

  void main() {
    vUv = uv;
    float ripple = sin((uv.x * 12.0) + uTime * 1.8) * 0.012
      + cos((uv.y * 9.0) - uTime * 1.4) * 0.012;
    vRipple = ripple;
    vec3 displaced = position + normal * ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const liquidFragment = `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vRipple;

  void main() {
    vec2 center = vUv - 0.5;
    float dist = length(center);
    float rim = 1.0 - smoothstep(0.3, 0.5, dist);
    float highlight = smoothstep(0.38, 0.5, dist) * 0.7;
    float shimmer = 0.82 + sin(uTime * 2.2 + vUv.x * 14.0) * 0.08 + vRipple * 4.0;
    vec3 color = uColor * shimmer + vec3(highlight * 0.25);
    gl_FragColor = vec4(color, 0.78 + rim * 0.2);
  }
`;

export function LiquidSurface({
  color = '#E55445',
  size = 0.34,
  speed = 1,
}: {
  color?: string;
  size?: number;
  speed?: number;
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    }),
    [color],
  );

  useFrame((state) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime * speed;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]}>
      <circleGeometry args={[size, 48]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={liquidVertex}
        fragmentShader={liquidFragment}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

const glowFragment = `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float pulse = 0.5 + 0.5 * sin(uTime * 2.4);
    float alpha = 0.32 + pulse * 0.3;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const glowVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function RimGlow({ color = '#FFB627', active = true }: { color?: string; active?: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    }),
    [color],
  );

  useFrame((state) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.086, 0]} visible={active}>
      <torusGeometry args={[0.46, 0.007, 8, 72]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={glowVertex}
        fragmentShader={glowFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
