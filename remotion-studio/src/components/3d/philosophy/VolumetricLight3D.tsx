import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getDustSpriteTexture } from './philosophyTextures';

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Custom GLSL Volumetric Light Shaft (Blender Cycles-style moonlight / dawn beam)
 * Pure white additive beam with soft edge Fresnel falloff and longitudinal dissipation.
 */
export const VolumetricBeam3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  topRadius?: number;
  bottomRadius?: number;
  length?: number;
  opacity?: number;
  time?: number;
  mullionStripes?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  topRadius = 0.55,
  bottomRadius = 1.95,
  length = 7.5,
  opacity = 0.22,
  time = 0,
  mullionStripes = 0,
}) => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uOpacity: { value: opacity },
        uTime: { value: time },
        uStripes: { value: mullionStripes },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform float uTime;
        uniform float uStripes;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          // Soft axial fade from window source (vUv.y = 1) down toward floor (vUv.y = 0)
          float topFade = smoothstep(1.0, 0.88, vUv.y);
          float bottomFade = smoothstep(0.0, 0.58, vUv.y);
          float axial = topFade * pow(bottomFade, 0.82);

          // Soft cylindrical Fresnel fade so beam edges dissolve like real volumetric air
          float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float edge = pow(ndv, 1.85);

          // Subtle drifting atmospheric haze variation
          float haze = 0.86 + 0.14 * sin(vUv.y * 10.0 - uTime * 0.45 + vUv.x * 12.566);

          // Optional window mullion light-ray breakup
          float stripes = 1.0;
          if (uStripes > 0.5) {
            float sx = abs(sin(vUv.x * 3.14159 * uStripes + 0.3));
            stripes = mix(0.62, 1.0, smoothstep(0.10, 0.36, sx));
          }

          float alpha = uOpacity * axial * edge * haze * stripes;
          gl_FragColor = vec4(vec3(1.0), alpha);
        }
      `,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mullionStripes]);

  // Update uniforms cleanly per frame without reallocating shader
  material.uniforms.uOpacity.value = opacity;
  material.uniforms.uTime.value = time;

  return (
    <mesh position={position} rotation={rotation} material={material} renderOrder={20}>
      <cylinderGeometry args={[topRadius, bottomRadius, length, 40, 1, true]} />
    </mesh>
  );
};

/**
 * Floating luminous dust motes slowly drifting inside a moonlight / dawn beam.
 */
export const DustMotes3D: React.FC<{
  count?: number;
  center?: [number, number, number];
  spread?: [number, number, number];
  time: number;
  opacity?: number;
  size?: number;
  seed?: number;
}> = ({
  count = 65,
  center = [0, 1.8, 0],
  spread = [2.6, 3.4, 2.2],
  time,
  opacity = 0.58,
  size = 0.045,
  seed = 11,
}) => {
  const dustTex = useMemo(() => getDustSpriteTexture(), []);
  const seeds = useMemo(() => {
    const arr: Array<{ bx: number; by: number; bz: number; sp: number; ph: number; amp: number }> = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        bx: (pseudoRand(seed + i * 3.1) - 0.5) * spread[0],
        by: (pseudoRand(seed + i * 5.7) - 0.5) * spread[1],
        bz: (pseudoRand(seed + i * 7.3) - 0.5) * spread[2],
        sp: 0.05 + pseudoRand(seed + i * 11.9) * 0.09,
        ph: pseudoRand(seed + i * 13.7) * Math.PI * 2,
        amp: 0.08 + pseudoRand(seed + i * 17.3) * 0.14,
      });
    }
    return arr;
  }, [count, spread, seed]);

  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  for (let i = 0; i < count; i++) {
    const s = seeds[i];
    const halfY = spread[1] * 0.5;
    // Wrap Y slowly upward
    let y = ((s.by + time * s.sp + halfY) % spread[1]) - halfY;
    positions[i * 3] = center[0] + s.bx + Math.sin(time * 0.55 + s.ph) * s.amp;
    positions[i * 3 + 1] = center[1] + y;
    positions[i * 3 + 2] = center[2] + s.bz + Math.cos(time * 0.42 + s.ph * 1.3) * s.amp * 0.7;
  }

  return (
    <points renderOrder={22}>
      <bufferGeometry key={`motes_${count}_${time.toFixed(2)}`}>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        map={dustTex}
        color="#ffffff"
        size={size}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
};
