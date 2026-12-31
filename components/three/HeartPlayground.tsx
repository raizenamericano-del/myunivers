'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { makeHeartPoints, mulberry32 } from '@/lib/particles';
import { playground } from '@/lib/playground';
import { useSettings } from '@/lib/settings';

/**
 * HeartPlayground
 * ---------------
 * Hati partikel raksasa yang bisa "diusik" jari: partikel di sekitar kursor
 * terdorong menjauh, lalu kembali pelan-pelan ke bentuknya. Setiap ketukan
 * memicu ledakan sparkle di titik sentuh (dikoordinasikan lewat lib/playground).
 */

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform vec3 uPointer;
  uniform float uPush;

  attribute float aSeed;
  attribute float aSize;

  varying float vSeed;
  varying float vNear;

  void main() {
    vec3 p = position;
    // napas hati
    p *= 1.0 + sin(uTime * 1.15 + aSeed * 6.2831) * 0.018;

    vec3 world = p * uScale;

    // dorongan lembut dari jari
    vec3 d = world - uPointer;
    float dist = length(d.xy);
    float near = smoothstep(1.6, 0.0, dist);
    vec3 dir = normalize(vec3(d.x, d.y, d.z * 0.35 + 0.0001));
    world += dir * near * uPush * (0.35 + aSeed * 0.95);

    vec4 mv = modelViewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mv;

    gl_PointSize = clamp(aSize * uSize * uPixelRatio / max(0.001, -mv.z), 0.7, 26.0);

    vSeed = aSeed;
    vNear = near;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;

  varying float vSeed;
  varying float vNear;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    float core = smoothstep(0.46, 0.12, d);
    float glow = pow(smoothstep(0.5, 0.0, d), 3.0);

    vec3 col = mix(uColorA, uColorB, vSeed);
    // makin dekat jari makin putih berkilau
    col = mix(col, vec3(1.0), vNear * 0.75);

    float tw = 0.8 + 0.2 * sin(uTime * 2.6 + vSeed * 34.0);
    gl_FragColor = vec4(col * (1.05 + glow * 0.8 + vNear * 0.9), (core * 0.92 + glow * 0.34) * tw);
  }
`;

const burstVertex = /* glsl */ `
  uniform float uProgress;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute vec3 aDir;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    float r = uProgress;
    vec3 p = aDir * (0.15 + r * (1.1 + aSeed * 1.5));
    p.y -= r * r * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((1.4 + aSeed) * uSize * uPixelRatio / max(0.001, -mv.z), 0.7, 22.0);
    vAlpha = (1.0 - r) * (1.0 - r);
  }
`;

const burstFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    gl_FragColor = vec4(vec3(1.0, 0.72, 0.88) * 1.25, a);
  }
`;

const BURST_COUNT = 260;

export function HeartPlayground({ position = [0, 0.18, 0] as [number, number, number] }) {
  const { viewport } = useThree();
  const { quality } = useSettings();
  const group = useRef<THREE.Group>(null);
  const burst = useRef<THREE.Points>(null);

  const count = quality.reduced ? 2600 : Math.round(quality.morphCount * 0.8);

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pts = makeHeartPoints(count, { thickness: 0.34, seed: 21, fill: 0.62 });
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));

    const rnd = mulberry32(321);
    const seed = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seed[i] = rnd();
      size[i] = 0.45 + Math.pow(rnd(), 1.7) * 2.1;
    }
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));

    const uniforms = {
      uTime: { value: 0 },
      uSize: { value: quality.reduced ? 13 : 11 },
      uPixelRatio: { value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1) },
      uScale: { value: 4 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uPush: { value: 0 },
      uColorA: { value: new THREE.Color('#ff9ed0') },
      uColorB: { value: new THREE.Color('#c9a7ff') }
    };

    return { geometry: geo, uniforms };
  }, [count, quality.reduced]);

  const burstData = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const rnd = mulberry32(777);
    const dir = new Float32Array(BURST_COUNT * 3);
    const seed = new Float32Array(BURST_COUNT);
    for (let i = 0; i < BURST_COUNT; i++) {
      const a = rnd() * Math.PI * 2;
      const z = rnd() * 2 - 1;
      const r = Math.sqrt(Math.max(0, 1 - z * z));
      dir[i * 3] = Math.cos(a) * r;
      dir[i * 3 + 1] = Math.sin(a) * r;
      dir[i * 3 + 2] = z * 0.6;
      seed[i] = rnd();
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BURST_COUNT * 3), 3));
    geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const uniforms = {
      uProgress: { value: 1 },
      uSize: { value: 16 },
      uPixelRatio: { value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1) }
    };
    return { geo, uniforms };
  }, []);

  const lastBurst = useRef(0);
  const push = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;

    // di layar lebar hati dibuat lebih ramping supaya tidak menabrak judul
    const wide = viewport.width > 7;
    const scale = wide
      ? Math.min(viewport.width * 0.3, viewport.height * 0.42)
      : Math.min(viewport.width * 0.66, viewport.height * 0.56);
    uniforms.uScale.value = scale * 1.15;

    // pointer → world (bidang z = 0)
    const p = playground.pointer;
    const wx = (p.x * viewport.width) / 2;
    const wy = (p.y * viewport.height) / 2;
    uniforms.uPointer.value.set(wx, wy, 0);

    const target = p.active ? 0.34 : 0;
    push.current += (target - push.current) * Math.min(1, delta * 5);
    uniforms.uPush.value = push.current;

    if (group.current) {
      const targetY = wide ? -0.45 : 0.18;
      group.current.position.y += (targetY - group.current.position.y) * Math.min(1, delta * 2);
      group.current.rotation.y = Math.sin(t * 0.22) * 0.22;
      group.current.rotation.z = Math.sin(t * 0.17) * 0.02;
      const beat = 1 + Math.sin(t * 1.1) * 0.012;
      group.current.scale.setScalar(beat);
    }

    // ledakan sparkle di titik sentuh
    if (playground.burst.id !== lastBurst.current) {
      lastBurst.current = playground.burst.id;
      if (burst.current) {
        burst.current.position.set(
          (playground.burst.x * viewport.width) / 2,
          (playground.burst.y * viewport.height) / 2,
          1.2
        );
      }
      burstData.uniforms.uProgress.value = 0;
    }
    if (burstData.uniforms.uProgress.value < 1) {
      burstData.uniforms.uProgress.value = Math.min(
        1,
        burstData.uniforms.uProgress.value + delta / 1.15
      );
    }
  });

  return (
    <group ref={group} position={position}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points ref={burst} geometry={burstData.geo} frustumCulled={false}>
        <shaderMaterial
          vertexShader={burstVertex}
          fragmentShader={burstFragment}
          uniforms={burstData.uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
