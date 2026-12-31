'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from '@/lib/particles';
import { makeHeartTexture } from '@/lib/textures';
import { useSettings } from '@/lib/settings';

/**
 * HeartRain — hati-hati kecil yang mengapung pelan ke atas, dipakai sebagai
 * latar chapter ucapan ulang tahun. Semua gerakan dihitung di shader (murah).
 */

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uRange;

  attribute float aSeed;
  attribute float aScale;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec3 p = position;
    // naik pelan lalu berulang
    p.y = mod(p.y + uTime * (0.16 + aSeed * 0.22) + uRange * 0.5, uRange) - uRange * 0.5;
    p.x += sin(uTime * 0.5 + aSeed * 9.1) * 0.22;
    p.z += cos(uTime * 0.4 + aSeed * 5.7) * 0.18;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    gl_PointSize = clamp(aScale * uSize * uPixelRatio / max(0.001, -mv.z), 1.0, 78.0);

    // memudar di ujung atas & bawah
    float edge = smoothstep(uRange * 0.5, uRange * 0.28, abs(p.y));
    vAlpha = edge * (0.55 + 0.45 * aSeed);
    vSeed = aSeed;
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec4 tex = texture2D(uMap, gl_PointCoord);
    if (tex.a < 0.02) discard;
    vec3 col = mix(uColorA, uColorB, vSeed);
    float tw = 0.7 + 0.3 * sin(uTime * 1.6 + vSeed * 20.0);
    gl_FragColor = vec4(col * 1.15, tex.a * vAlpha * tw);
  }
`;

export function HeartRain({ count = 90 }: { count?: number }) {
  const { viewport } = useThree();
  const { quality } = useSettings();
  const material = useRef<THREE.ShaderMaterial>(null);
  const total = quality.reduced ? Math.round(count * 0.5) : count;

  const texture = useMemo(() => makeHeartTexture('#ffffff', '#ff8fc4'), []);

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const rnd = mulberry32(1234);
    const pos = new Float32Array(total * 3);
    const seed = new Float32Array(total);
    const scale = new Float32Array(total);
    const range = 13;
    for (let i = 0; i < total; i++) {
      pos[i * 3] = (rnd() - 0.5) * 11;
      pos[i * 3 + 1] = (rnd() - 0.5) * range;
      pos[i * 3 + 2] = (rnd() - 0.5) * 8 - 1;
      seed[i] = rnd();
      scale[i] = 0.8 + Math.pow(rnd(), 1.5) * 3.0;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));

    const uniforms = {
      uTime: { value: 0 },
      uSize: { value: 44 },
      uPixelRatio: {
        value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1)
      },
      uRange: { value: range },
      uMap: { value: texture },
      uColorA: { value: new THREE.Color('#ffd0e6') },
      uColorB: { value: new THREE.Color('#d9b8ff') }
    };
    return { geometry: geo, uniforms };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    void viewport;
  });

  if (!texture) return null;

  return (
    <points geometry={geometry} frustumCulled={false} position={[0, 0.2, 0]}>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
