import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  HeritageEra,
  getGrassTexture,
  getSignboardTexture,
  getSkylineBuildingTexture,
  getWaterBumpTexture,
} from './heritageTextures';

export interface EraMoodConfig {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  cloudTint: string;
  waterColor: string;
  skylineDensity: number;
  mutedGrass: boolean;
}

export const ERA_MOODS: Record<string, EraMoodConfig> = {
  present_bright: {
    skyTop: '#4c8ec9',
    skyMid: '#94c4e8',
    skyHorizon: '#e8eef0',
    fogColor: '#dce6ec',
    sunColor: '#fff5df',
    sunIntensity: 2.35,
    sunPos: [18, 26, 18],
    hemiSky: '#c8e4ff',
    hemiGround: '#6c7c58',
    hemiIntensity: 0.92,
    ambientIntensity: 0.34,
    cloudTint: '#ffffff',
    waterColor: '#2d728f',
    skylineDensity: 1.0,
    mutedGrass: false,
  },
  mughal_golden: {
    skyTop: '#5685b0',
    skyMid: '#a7c3d6',
    skyHorizon: '#f2dec0',
    fogColor: '#e6d7be',
    sunColor: '#ffe0a8',
    sunIntensity: 2.45,
    sunPos: [22, 18, 16],
    hemiSky: '#ffeacc',
    hemiGround: '#6f6548',
    hemiIntensity: 0.88,
    ambientIntensity: 0.32,
    cloudTint: '#fff7ea',
    waterColor: '#2e6a7c',
    skylineDensity: 0.0,
    mutedGrass: false,
  },
  construction_day: {
    skyTop: '#6b859c',
    skyMid: '#adbcc7',
    skyHorizon: '#e1ded6',
    fogColor: '#d7d5ce',
    sunColor: '#fff0d6',
    sunIntensity: 2.2,
    sunPos: [16, 22, 20],
    hemiSky: '#dce6ee',
    hemiGround: '#756855',
    hemiIntensity: 0.95,
    ambientIntensity: 0.35,
    cloudTint: '#f5f4f0',
    waterColor: '#3a6c7d',
    skylineDensity: 0.0,
    mutedGrass: true,
  },
  tomb_twilight: {
    skyTop: '#4c6d92',
    skyMid: '#b5a28c',
    skyHorizon: '#f5c78e',
    fogColor: '#e0c6a4',
    sunColor: '#ffc884',
    sunIntensity: 2.55,
    sunPos: [-20, 12, 16],
    hemiSky: '#ffd9b0',
    hemiGround: '#594b3e',
    hemiIntensity: 0.84,
    ambientIntensity: 0.3,
    cloudTint: '#ffebd4',
    waterColor: '#3d5e6e',
    skylineDensity: 0.0,
    mutedGrass: false,
  },
  ruin_overcast: {
    skyTop: '#606d78',
    skyMid: '#949ea4',
    skyHorizon: '#c9c6bc',
    fogColor: '#bebcb2',
    sunColor: '#e8e0cf',
    sunIntensity: 1.45,
    sunPos: [12, 18, 14],
    hemiSky: '#c4ccd2',
    hemiGround: '#4b4e3e',
    hemiIntensity: 0.82,
    ambientIntensity: 0.38,
    cloudTint: '#d8d8d2',
    waterColor: '#3d535c',
    skylineDensity: 0.12,
    mutedGrass: true,
  },
  british_street: {
    skyTop: '#6086ad',
    skyMid: '#a7bccd',
    skyHorizon: '#e4dfd2',
    fogColor: '#d8d4c8',
    sunColor: '#ffefd0',
    sunIntensity: 2.25,
    sunPos: [-16, 20, 18],
    hemiSky: '#d4e2ee',
    hemiGround: '#6b6554',
    hemiIntensity: 0.9,
    ambientIntensity: 0.34,
    cloudTint: '#f7f5ee',
    waterColor: '#36687a',
    skylineDensity: 0.25,
    mutedGrass: true,
  },
  pakistan_era: {
    skyTop: '#5688b5',
    skyMid: '#9ec1db',
    skyHorizon: '#e6e4d8',
    fogColor: '#dadad0',
    sunColor: '#fff2d8',
    sunIntensity: 2.3,
    sunPos: [18, 22, 16],
    hemiSky: '#d2e5f5',
    hemiGround: '#666b56',
    hemiIntensity: 0.9,
    ambientIntensity: 0.34,
    cloudTint: '#fafaf5',
    waterColor: '#2f6d82',
    skylineDensity: 0.5,
    mutedGrass: false,
  },
  golden_aerial: {
    skyTop: '#3e73ab',
    skyMid: '#98bdd6',
    skyHorizon: '#f8d29d',
    fogColor: '#e6d3b8',
    sunColor: '#ffd496',
    sunIntensity: 2.6,
    sunPos: [26, 17, 14],
    hemiSky: '#ffe2be',
    hemiGround: '#596348',
    hemiIntensity: 0.92,
    ambientIntensity: 0.34,
    cloudTint: '#fff3e2',
    waterColor: '#2c6f8c',
    skylineDensity: 1.0,
    mutedGrass: false,
  },
};

/**
 * Atmospheric gradient 3D Sky Dome + Soft Drifting Volumetric Cloud Puffs + Directional Sun & Shadows.
 */
export const HeritageSkyAndLights: React.FC<{
  mood: EraMoodConfig;
  t: number;
  shadowRadius?: number;
}> = ({ mood, t, shadowRadius = 24 }) => {
  const skyTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, mood.skyTop);
    grad.addColorStop(0.36, mood.skyMid);
    grad.addColorStop(0.55, mood.skyHorizon);
    grad.addColorStop(1.0, mood.fogColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [mood.skyTop, mood.skyMid, mood.skyHorizon, mood.fogColor]);

  const clouds = useMemo(
    () => [
      { x: -24, y: 18, z: -42, s: 3.4, spd: 0.35 },
      { x: -6, y: 22, z: -48, s: 4.2, spd: 0.25 },
      { x: 14, y: 17, z: -40, s: 3.1, spd: 0.4 },
      { x: 30, y: 23, z: -50, s: 4.0, spd: 0.28 },
      { x: -16, y: 14, z: -32, s: 2.4, spd: 0.45 },
      { x: 20, y: 15, z: -34, s: 2.6, spd: 0.32 },
    ],
    []
  );

  return (
    <>
      <fog attach="fog" args={[mood.fogColor, 34, 115]} />
      <ambientLight intensity={mood.ambientIntensity} />
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiIntensity]} />
      <directionalLight
        castShadow
        position={mood.sunPos}
        intensity={mood.sunIntensity}
        color={mood.sunColor}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-camera-left={-shadowRadius}
        shadow-camera-right={shadowRadius}
        shadow-camera-top={shadowRadius}
        shadow-camera-bottom={-shadowRadius}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {/* Subtle cool fill light from opposite side so shadow faces stay legible & architectural */}
      <directionalLight
        position={[-mood.sunPos[0] * 0.7, 10, -mood.sunPos[2] * 0.5]}
        intensity={0.42}
        color="#c6ddf5"
      />

      {/* Sky dome */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[125, 24, 18]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>

      {/* Soft stylized 3D cloud clusters drifting smoothly */}
      <group>
        {clouds.map((cl, idx) => {
          const cx = ((cl.x + t * cl.spd + 45) % 90) - 45;
          return (
            <group key={`cl-${idx}`} position={[cx, cl.y, cl.z]} scale={[cl.s, cl.s * 0.52, cl.s * 0.65]}>
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[1.0, 14, 12]} />
                <meshBasicMaterial color={mood.cloudTint} transparent opacity={0.86} fog={false} />
              </mesh>
              <mesh position={[-0.95, -0.15, 0.1]}>
                <sphereGeometry args={[0.72, 12, 10]} />
                <meshBasicMaterial color={mood.cloudTint} transparent opacity={0.82} fog={false} />
              </mesh>
              <mesh position={[0.92, -0.12, -0.08]}>
                <sphereGeometry args={[0.78, 12, 10]} />
                <meshBasicMaterial color={mood.cloudTint} transparent opacity={0.82} fog={false} />
              </mesh>
              <mesh position={[0.35, 0.35, 0.05]}>
                <sphereGeometry args={[0.62, 12, 10]} />
                <meshBasicMaterial color={mood.cloudTint} transparent opacity={0.84} fog={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    </>
  );
};

/**
 * Stylized 3D Architectural Figure (Demo 1 & 2 faceless smooth mannequin aesthetic).
 * Supports walking visitors, head-basket brick workers (Demo 1!), guards, and uniformed police.
 */
export const HeritagePerson3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  shirtColor?: string;
  lowerColor?: string;
  skinColor?: string;
  t: number;
  phase?: number;
  walking?: boolean;
  carryingBricks?: boolean;
  hat?: 'none' | 'turban' | 'cap' | 'colonial';
  scale?: number;
}> = ({
  position,
  rotationY = 0,
  shirtColor = '#ebe6dc',
  lowerColor = '#cfc8bc',
  skinColor = '#d2b49c',
  t,
  phase = 0,
  walking = true,
  carryingBricks = false,
  hat = 'none',
  scale = 1,
}) => {
  const stride = walking ? Math.sin(t * 5.2 + phase) : 0;
  const bob = walking ? Math.abs(Math.cos(t * 5.2 + phase)) * 0.045 : 0;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Legs */}
      <mesh castShadow position={[-0.11, 0.42, stride * 0.14]} rotation={[stride * 0.45, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.065, 0.82, 8]} />
        <meshStandardMaterial color={lowerColor} roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0.11, 0.42, -stride * 0.14]} rotation={[-stride * 0.45, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.065, 0.82, 8]} />
        <meshStandardMaterial color={lowerColor} roughness={0.82} />
      </mesh>
      {/* Torso / Panjabi / Kurta */}
      <mesh castShadow position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.18, 0.24, 0.72, 10]} />
        <meshStandardMaterial color={shirtColor} roughness={0.78} />
      </mesh>
      {/* Head */}
      <mesh castShadow position={[0, 1.56, 0]}>
        <sphereGeometry args={[0.155, 12, 12]} />
        <meshStandardMaterial color={skinColor} roughness={0.72} />
      </mesh>
      {/* Headgear by era */}
      {hat === 'turban' && (
        <mesh castShadow position={[0, 1.67, 0]}>
          <cylinderGeometry args={[0.17, 0.15, 0.12, 10]} />
          <meshStandardMaterial color="#f0e8d6" roughness={0.8} />
        </mesh>
      )}
      {hat === 'cap' && (
        <group position={[0, 1.68, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.09, 10]} />
            <meshStandardMaterial color="#3c4638" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0, -0.02, 0.11]}>
            <boxGeometry args={[0.18, 0.025, 0.14]} />
            <meshStandardMaterial color="#232822" roughness={0.6} />
          </mesh>
        </group>
      )}
      {hat === 'colonial' && (
        <group position={[0, 1.67, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.24, 0.26, 0.04, 12]} />
            <meshStandardMaterial color="#e6dec8" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0, 0.07, 0]}>
            <sphereGeometry args={[0.15, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#e6dec8" roughness={0.75} />
          </mesh>
        </group>
      )}

      {/* Arms (raised holding brick tray if worker, else gentle walking swing) */}
      {carryingBricks ? (
        <>
          <mesh castShadow position={[-0.24, 1.48, 0.06]} rotation={[0.25, 0, -0.35]}>
            <cylinderGeometry args={[0.055, 0.05, 0.56, 8]} />
            <meshStandardMaterial color={skinColor} roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0.24, 1.48, 0.06]} rotation={[0.25, 0, 0.35]}>
            <cylinderGeometry args={[0.055, 0.05, 0.56, 8]} />
            <meshStandardMaterial color={skinColor} roughness={0.75} />
          </mesh>
          {/* Shallow basket + red bricks on head (directly inspired by Demo 1 hi_1.jpg!) */}
          <mesh castShadow position={[0, 1.76, 0]}>
            <cylinderGeometry args={[0.28, 0.18, 0.12, 12]} />
            <meshStandardMaterial color="#7b5a3c" roughness={0.88} />
          </mesh>
          <mesh castShadow position={[-0.06, 1.86, 0]}>
            <boxGeometry args={[0.16, 0.1, 0.24]} />
            <meshStandardMaterial color="#a64b34" roughness={0.88} />
          </mesh>
          <mesh castShadow position={[0.09, 1.85, 0.03]}>
            <boxGeometry args={[0.14, 0.09, 0.2]} />
            <meshStandardMaterial color="#913d28" roughness={0.88} />
          </mesh>
        </>
      ) : (
        <>
          <mesh castShadow position={[-0.25, 1.02, -stride * 0.12]} rotation={[-stride * 0.45, 0, 0.08]}>
            <cylinderGeometry args={[0.055, 0.05, 0.62, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.78} />
          </mesh>
          <mesh castShadow position={[0.25, 1.02, stride * 0.12]} rotation={[stride * 0.45, 0, -0.08]}>
            <cylinderGeometry args={[0.055, 0.05, 0.62, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.78} />
          </mesh>
        </>
      )}
    </group>
  );
};

/**
 * Iconic 3D Royal Palm / Coconut Tree (Demo 1 & 2 hero foliage!).
 */
export const PalmTree3D: React.FC<{
  position: [number, number, number];
  height?: number;
  lean?: number;
  rotationY?: number;
  t: number;
  seed?: number;
}> = ({ position, height = 7.2, lean = 0.35, rotationY = 0, t, seed = 1 }) => {
  const segs = 7;
  const sway = Math.sin(t * 1.4 + seed * 2.1) * 0.05;
  const topX = lean + sway * 1.4;
  const topY = height;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Slightly curved segmented trunk */}
      {Array.from({ length: segs }).map((_, i) => {
        const u0 = i / segs;
        const u1 = (i + 1) / segs;
        const y = ((u0 + u1) / 2) * height;
        const x = Math.pow((u0 + u1) / 2, 1.6) * topX;
        const rBot = 0.26 * (1 - u0 * 0.48);
        const rTop = 0.26 * (1 - u1 * 0.48);
        return (
          <mesh key={`tr-${i}`} castShadow receiveShadow position={[x, y, 0]} rotation={[0, 0, -lean * 0.09 * u1]}>
            <cylinderGeometry args={[rTop, rBot, height / segs + 0.08, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#78624c' : '#6b5642'} roughness={0.92} />
          </mesh>
        );
      })}
      {/* Crown of 9 radiating drooping palm fronds */}
      <group position={[topX, topY, 0]} rotation={[sway * 0.5, 0, -sway]}>
        <mesh castShadow>
          <sphereGeometry args={[0.26, 8, 8]} />
          <meshStandardMaterial color="#5c4b35" roughness={0.9} />
        </mesh>
        {Array.from({ length: 9 }).map((_, f) => {
          const ang = (f / 9) * Math.PI * 2 + seed;
          const pitch = 0.32 + (f % 3) * 0.16;
          return (
            <group key={`fr-${f}`} rotation={[0, ang, 0]}>
              <mesh castShadow position={[1.15, 0.22, 0]} rotation={[0, 0, -pitch]}>
                <boxGeometry args={[2.3, 0.05, 0.44]} />
                <meshStandardMaterial color={f % 2 === 0 ? '#3a6e38' : '#4a8042'} roughness={0.8} />
              </mesh>
              <mesh castShadow position={[2.4, -0.58, 0]} rotation={[0, 0, -pitch - 0.52]}>
                <boxGeometry args={[1.45, 0.04, 0.32]} />
                <meshStandardMaterial color="#346331" roughness={0.82} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

/**
 * Low-poly Faceted Courtyard Shade Tree (Demo 3 / Rewind Stories style!).
 */
export const FacetedTree3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  color?: string;
}> = ({ position, scale = 1, color = '#40753c' }) => (
  <group position={position} scale={[scale, scale, scale]}>
    <mesh castShadow receiveShadow position={[0, 1.15, 0]}>
      <cylinderGeometry args={[0.16, 0.24, 2.3, 7]} />
      <meshStandardMaterial color="#6d503a" roughness={0.9} />
    </mesh>
    <mesh castShadow receiveShadow position={[0, 2.75, 0]}>
      <dodecahedronGeometry args={[1.25, 0]} />
      <meshStandardMaterial color={color} flatShading roughness={0.88} />
    </mesh>
    <mesh castShadow position={[0.68, 2.35, 0.4]}>
      <dodecahedronGeometry args={[0.78, 0]} />
      <meshStandardMaterial color="#4e8446" flatShading roughness={0.88} />
    </mesh>
    <mesh castShadow position={[-0.65, 2.45, -0.35]}>
      <dodecahedronGeometry args={[0.82, 0]} />
      <meshStandardMaterial color="#356632" flatShading roughness={0.88} />
    </mesh>
  </group>
);

/**
 * Traditional 3D Wooden Country Boat (নৌকা) with bamboo canopy & rower gliding on Buriganga River.
 */
export const MughalBoat3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  scale?: number;
}> = ({ position, rotationY = 0, t, scale = 1 }) => {
  const bob = Math.sin(t * 2.2 + position[0]) * 0.06;
  const roll = Math.cos(t * 1.9 + position[0]) * 0.04;
  const oarSwing = Math.sin(t * 3.6 + position[0]) * 0.4;

  return (
    <group
      position={[position[0], position[1] + bob, position[2]]}
      rotation={[roll, rotationY, 0]}
      scale={[scale, scale, scale]}
    >
      {/* Curved wooden hull */}
      <mesh castShadow receiveShadow position={[0, 0.24, 0]} scale={[2.4, 0.42, 0.85]}>
        <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52]} />
        <meshStandardMaterial color="#5c3924" roughness={0.86} />
      </mesh>
      {/* Inner wooden deck */}
      <mesh receiveShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[3.4, 0.06, 1.15]} />
        <meshStandardMaterial color="#7a5136" roughness={0.88} />
      </mesh>
      {/* Arched woven bamboo chhoi (ছই) roof canopy */}
      <mesh castShadow receiveShadow position={[-0.25, 0.65, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.66, 0.66, 1.95, 12, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#c4a26a" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Rower silhouette + moving wooden oar */}
      <HeritagePerson3D
        position={[1.3, 0.22, 0]}
        rotationY={-Math.PI / 2}
        shirtColor="#ebe5d5"
        lowerColor="#465f7a"
        hat="turban"
        t={t}
        walking={false}
        scale={0.58}
      />
      <mesh castShadow position={[1.35, 0.42, 0.65]} rotation={[0.45, oarSwing, 0.2]}>
        <cylinderGeometry args={[0.025, 0.03, 1.8, 6]} />
        <meshStandardMaterial color="#4f3320" roughness={0.85} />
      </mesh>
    </group>
  );
};

/**
 * 3D British-era Horse Carriage (ঘোড়ার গাড়ি — inspired by Demo 2!).
 */
export const HorseCarriage3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  scale?: number;
}> = ({ position, rotationY = 0, t, scale = 1 }) => {
  const wheelRot = t * 3.8;
  const gallop = Math.sin(t * 7.5);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Carriage cabin */}
      <mesh castShadow receiveShadow position={[-0.9, 1.38, 0]}>
        <boxGeometry args={[2.0, 1.25, 1.28]} />
        <meshStandardMaterial color="#2c2420" roughness={0.55} />
      </mesh>
      {/* Arched golden window trim */}
      <mesh position={[-0.9, 1.48, 0.65]}>
        <boxGeometry args={[0.78, 0.56, 0.04]} />
        <meshStandardMaterial color="#8fa8b8" roughness={0.25} metalness={0.3} />
      </mesh>
      <mesh position={[-0.9, 1.48, -0.65]}>
        <boxGeometry args={[0.78, 0.56, 0.04]} />
        <meshStandardMaterial color="#8fa8b8" roughness={0.25} metalness={0.3} />
      </mesh>
      {/* Roof canopy */}
      <mesh castShadow position={[-0.9, 2.04, 0]}>
        <boxGeometry args={[2.16, 0.12, 1.38]} />
        <meshStandardMaterial color="#1f1916" roughness={0.62} />
      </mesh>
      {/* Four rotating wheels */}
      {[
        [-1.6, 0.52, 0.72, 0.52],
        [-1.6, 0.52, -0.72, 0.52],
        [-0.1, 0.42, 0.72, 0.42],
        [-0.1, 0.42, -0.72, 0.42],
      ].map(([wx, wy, wz, wr], idx) => (
        <group key={`wh-${idx}`} position={[wx, wy, wz]} rotation={[0, 0, -wheelRot]}>
          <mesh castShadow>
            <torusGeometry args={[wr, 0.055, 8, 18]} />
            <meshStandardMaterial color="#3b2618" roughness={0.75} />
          </mesh>
          <mesh>
            <boxGeometry args={[wr * 1.9, 0.04, 0.04]} />
            <meshStandardMaterial color="#4a3120" roughness={0.75} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[wr * 1.9, 0.04, 0.04]} />
            <meshStandardMaterial color="#4a3120" roughness={0.75} />
          </mesh>
        </group>
      ))}
      {/* Shafts connecting carriage to horse */}
      {[-0.36, 0.36].map((sz, i) => (
        <mesh key={`sh-${i}`} castShadow position={[0.9, 0.95, sz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 2.1, 6]} />
          <meshStandardMaterial color="#4a3120" roughness={0.8} />
        </mesh>
      ))}
      {/* Stylized 3D Horse */}
      <group position={[1.95, 0, 0]}>
        <mesh castShadow position={[0, 1.15 + Math.abs(gallop) * 0.05, 0]}>
          <boxGeometry args={[1.38, 0.62, 0.54]} />
          <meshStandardMaterial color="#593622" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0.68, 1.56, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.34, 0.64, 0.32]} />
          <meshStandardMaterial color="#593622" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0.96, 1.72, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.48, 0.28, 0.26]} />
          <meshStandardMaterial color="#4d2d1c" roughness={0.78} />
        </mesh>
        {/* 4 animated legs */}
        {[
          [0.46, 0.45, 0.18, gallop * 0.35],
          [0.46, 0.45, -0.18, -gallop * 0.35],
          [-0.46, 0.45, 0.18, -gallop * 0.35],
          [-0.46, 0.45, -0.18, gallop * 0.35],
        ].map(([lx, ly, lz, rot], i) => (
          <mesh key={`hl-${i}`} castShadow position={[lx, ly, lz]} rotation={[0, 0, rot]}>
            <cylinderGeometry args={[0.065, 0.05, 0.88, 7]} />
            <meshStandardMaterial color="#452717" roughness={0.82} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Iconic Modern Dhaka Green CNG Auto-Rickshaw (inspired by Demo 1 opening frame!).
 */
export const DhakaCNG3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* Lower green body */}
    <mesh castShadow receiveShadow position={[0, 0.62, 0]}>
      <boxGeometry args={[2.1, 0.68, 1.18]} />
      <meshStandardMaterial color="#0e7a4d" roughness={0.42} metalness={0.18} />
    </mesh>
    {/* Yellow taxi stripe */}
    <mesh position={[0, 0.62, 0.6]}>
      <boxGeometry args={[2.0, 0.12, 0.02]} />
      <meshStandardMaterial color="#facc15" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.62, -0.6]}>
      <boxGeometry args={[2.0, 0.12, 0.02]} />
      <meshStandardMaterial color="#facc15" roughness={0.4} />
    </mesh>
    {/* Curved canopy roof */}
    <mesh castShadow position={[-0.1, 1.38, 0]}>
      <boxGeometry args={[1.75, 0.16, 1.14]} />
      <meshStandardMaterial color="#0b6640" roughness={0.5} />
    </mesh>
    {/* Windshield frame */}
    <mesh castShadow position={[0.92, 1.1, 0]} rotation={[0, 0, -0.22]}>
      <boxGeometry args={[0.12, 0.66, 1.05]} />
      <meshStandardMaterial color="#93c5fd" transparent opacity={0.55} roughness={0.15} />
    </mesh>
    {/* Roof support pillars */}
    {[-0.88, 0.68].map((px) =>
      [-0.5, 0.5].map((pz) => (
        <mesh key={`cp-${px}-${pz}`} castShadow position={[px, 1.12, pz]}>
          <cylinderGeometry args={[0.03, 0.03, 0.52, 6]} />
          <meshStandardMaterial color="#1f2937" roughness={0.6} />
        </mesh>
      ))
    )}
    {/* 3 wheels (1 front, 2 rear) */}
    {[
      [0.82, 0.26, 0],
      [-0.68, 0.26, 0.58],
      [-0.68, 0.26, -0.58],
    ].map(([wx, wy, wz], i) => (
      <mesh key={`cw-${i}`} castShadow position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.14, 14]} />
        <meshStandardMaterial color="#1e242b" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

/**
 * Simple Modern Car for present-day Dhaka street.
 */
export const ModernCar3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
  scale?: number;
}> = ({ position, rotationY = 0, color = '#eceff2', scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    <mesh castShadow receiveShadow position={[0, 0.54, 0]}>
      <boxGeometry args={[3.2, 0.62, 1.48]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.28} />
    </mesh>
    <mesh castShadow position={[-0.15, 1.06, 0]}>
      <boxGeometry args={[1.72, 0.5, 1.32]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.28} />
    </mesh>
    <mesh position={[-0.15, 1.06, 0]}>
      <boxGeometry args={[1.55, 0.36, 1.35]} />
      <meshStandardMaterial color="#334155" roughness={0.18} metalness={0.4} />
    </mesh>
    {[
      [1.02, 0.28, 0.76],
      [1.02, 0.28, -0.76],
      [-1.02, 0.28, 0.76],
      [-1.02, 0.28, -0.76],
    ].map(([wx, wy, wz], i) => (
      <mesh key={`mw-${i}`} castShadow position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.16, 14]} />
        <meshStandardMaterial color="#181c20" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

/**
 * Ground Terrain + Front Road + Buriganga River + Stone Ghat Steps + Distant Dhaka Skyline.
 */
export const HeritageGroundAndRiver3D: React.FC<{
  mood: EraMoodConfig;
  t: number;
  showRoad?: boolean;
  showGhat?: boolean;
  riverZ?: number;
}> = ({ mood, t, showRoad = true, showGhat = true, riverZ = 25.5 }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, mood.mutedGrass), [mood.mutedGrass]);
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);

  // Realistic distant Dhaka skyline towers with window textures (pushed softly into horizon fog!)
  const skylineBuildings = useMemo(() => {
    const items: Array<{ x: number; z: number; w: number; h: number; d: number; col: string }> = [];
    const palette = ['#c9b5a0', '#b88f76', '#d6d0c4', '#9ea9b2', '#c7a48a', '#b8b4ad'];
    for (let i = 0; i < 36; i++) {
      const x = -54 + (i / 35) * 108 + Math.sin(i * 3.7) * 1.8;
      const z = -29 - (i % 4) * 5.8;
      const h = 6.5 + ((i * 19) % 12) * 1.1;
      const w = 2.8 + (i % 3) * 1.1;
      const d = 2.6 + ((i + 1) % 3) * 1.0;
      items.push({ x, z, w, h, d, col: palette[i % palette.length] });
    }
    return items;
  }, []);

  const skylineTextures = useMemo(() => {
    const map = new Map<string, THREE.CanvasTexture>();
    for (const col of ['#c9b5a0', '#b88f76', '#d6d0c4', '#9ea9b2', '#c7a48a', '#b8b4ad']) {
      map.set(col, getSkylineBuildingTexture(col));
    }
    return map;
  }, []);

  const visibleCount = Math.round(skylineBuildings.length * mood.skylineDensity);
  const bankZ = riverZ - 10.8;
  const grassLen = bankZ + 70;
  const grassCenterZ = (-70 + bankZ) / 2;

  return (
    <group>
      {/* Vast Ground Grass Plane stopping cleanly at Buriganga River embankment */}
      <mesh receiveShadow position={[0, -0.02, grassCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, grassLen]} />
        <meshStandardMaterial map={grassTex} roughness={0.96} />
      </mesh>

      {/* Front Approach Plaza */}
      <mesh receiveShadow position={[0, 0.01, Math.min(8.8, bankZ - 2.4)]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, Math.min(7.6, Math.max(3.6, bankZ - 5.2))]} />
        <meshStandardMaterial color={mood.mutedGrass ? '#a3927b' : '#c6b193'} roughness={0.92} />
      </mesh>

      {/* Street Roadway in front of plaza */}
      {showRoad && (
        <group position={[0, 0.03, 13.6]}>
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[90, 4.2]} />
            <meshStandardMaterial color={mood.skylineDensity > 0.4 ? '#4a4e54' : '#8d7b66'} roughness={0.9} />
          </mesh>
          {/* Dashed road markings in modern era */}
          {mood.skylineDensity > 0.5 &&
            Array.from({ length: 16 }).map((_, i) => (
              <mesh key={`dash-${i}`} position={[-30 + i * 4, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.8, 0.14]} />
                <meshStandardMaterial color="#e8e2c8" roughness={0.8} />
              </mesh>
            ))}
        </group>
      )}

      {/* Buriganga River Embankment & Shimmering Water Plane */}
      <group position={[0, -0.35, riverZ]}>
        {/* Stone retaining embankment */}
        <mesh castShadow receiveShadow position={[0, 0.25, -10.8]}>
          <boxGeometry args={[110, 0.85, 0.95]} />
          <meshStandardMaterial color="#9c8974" roughness={0.88} />
        </mesh>
        {/* Stepped River Ghat leading into Buriganga */}
        {showGhat && (
          <group position={[0, 0.16, -9.8]}>
            {[0, 1, 2, 3].map((step) => (
              <mesh key={`gh-${step}`} castShadow receiveShadow position={[0, 0.28 - step * 0.14, step * 0.54]}>
                <boxGeometry args={[8.5, 0.16, 0.68]} />
                <meshStandardMaterial color="#b29f88" roughness={0.86} />
              </mesh>
            ))}
          </group>
        )}
        {/* Shimmering Buriganga Water */}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[150, 22]} />
          <meshStandardMaterial
            color={mood.waterColor}
            roughness={0.14}
            metalness={0.38}
            bumpMap={waterBump}
            bumpScale={0.045}
          />
        </mesh>
        {/* Animated floating sun sparkle strips on river */}
        {Array.from({ length: 22 }).map((_, i) => {
          const rx = (((i * 6.3 + t * (0.4 + (i % 3) * 0.15)) % 44) - 22);
          const rz = -8.5 + (i % 7) * 2.2;
          return (
            <mesh key={`sp-${i}`} position={[rx, 0.04, rz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.0 + (i % 3) * 0.65, 0.1]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.32} />
            </mesh>
          );
        })}
      </group>

      {/* Distant Modern Dhaka Skyline Blocks with Apartment Window Grids */}
      {visibleCount > 0 && (
        <group>
          {skylineBuildings.slice(0, visibleCount).map((b, i) => {
            const hh = b.h * (0.45 + 0.55 * mood.skylineDensity);
            return (
              <mesh key={`sky-${i}`} position={[b.x, hh / 2, b.z]}>
                <boxGeometry args={[b.w, hh, b.d]} />
                <meshStandardMaterial map={skylineTextures.get(b.col)} roughness={0.86} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/**
 * Construction Brick Stacks & Pulley Hoist Crane (Cue 3).
 */
export const ConstructionProps3D: React.FC<{ t: number }> = ({ t }) => {
  const hoistY = 2.6 + Math.sin(t * 1.4) * 1.1;
  return (
    <group>
      {/* Stacked Red Brick Pallets on Ground (just like Demo 1 hi_1.jpg!) */}
      {[
        [-4.8, 0.45, 9.2],
        [-2.4, 0.4, 10.2],
        [3.1, 0.45, 9.5],
        [5.8, 0.38, 8.9],
      ].map(([bx, by, bz], i) => (
        <group key={`stk-${i}`} position={[bx, by, bz]} rotation={[0, i * 0.3, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.35, by * 2, 0.95]} />
            <meshStandardMaterial color="#9e4531" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, by + 0.12, 0]}>
            <boxGeometry args={[1.15, 0.22, 0.78]} />
            <meshStandardMaterial color="#b3533b" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* Wooden Timber Pulley Crane */}
      <group position={[4.6, 0, 7.6]}>
        <mesh castShadow position={[0, 3.6, 0]}>
          <cylinderGeometry args={[0.1, 0.14, 7.2, 8]} />
          <meshStandardMaterial color="#6e4b2e" roughness={0.88} />
        </mesh>
        <mesh castShadow position={[-1.4, 6.9, 0]} rotation={[0, 0, Math.PI / 2 - 0.12]}>
          <cylinderGeometry args={[0.08, 0.1, 3.6, 8]} />
          <meshStandardMaterial color="#6e4b2e" roughness={0.88} />
        </mesh>
        {/* Rope & Hanging Stone/Brick Sling */}
        <mesh position={[-2.6, (6.6 + hoistY) / 2, 0]}>
          <cylinderGeometry args={[0.018, 0.018, Math.max(0.5, 6.6 - hoistY), 6]} />
          <meshStandardMaterial color="#c9b489" roughness={0.95} />
        </mesh>
        <mesh castShadow position={[-2.6, hoistY, 0]}>
          <boxGeometry args={[0.68, 0.48, 0.62]} />
          <meshStandardMaterial color="#a64b34" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 1910 Archaeological Restoration Signboard.
 */
export const RestorationSign3D: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const signTex = useMemo(
    () => getSignboardTexture('প্রত্নতত্ত্ব বিভাগ · ১৯১০', 'ARCHAEOLOGICAL SURVEY', '#f6efe0', '#2b1e12', '#7a4b25'),
    []
  );
  return (
    <group position={position} rotation={[0, -0.22, 0]}>
      <mesh castShadow position={[-0.95, 0.9, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1.8, 8]} />
        <meshStandardMaterial color="#4a311e" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0.95, 0.9, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1.8, 8]} />
        <meshStandardMaterial color="#4a311e" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0, 1.48, 0]}>
        <boxGeometry args={[2.3, 1.15, 0.1]} />
        <meshStandardMaterial map={signTex} roughness={0.65} />
      </mesh>
    </group>
  );
};

/**
 * Circling 3D Birds / Crows Silhouette (for atmospheric sky & ruin scene).
 */
export const CirclingBirds3D: React.FC<{ t: number; count?: number; dark?: boolean; centerY?: number }> = ({
  t,
  count = 7,
  dark = false,
  centerY = 11,
}) => (
  <group>
    {Array.from({ length: count }).map((_, i) => {
      const ang = t * (0.45 + (i % 3) * 0.12) + i * 1.1;
      const rad = 6 + (i % 4) * 3.2;
      const bx = Math.cos(ang) * rad;
      const bz = Math.sin(ang) * rad - 2;
      const by = centerY + (i % 3) * 1.6 + Math.sin(t * 2 + i) * 0.4;
      const flap = Math.sin(t * 9.5 + i * 2.3) * 0.45;
      const col = dark ? '#1f2326' : '#35404a';
      return (
        <group key={`bird-${i}`} position={[bx, by, bz]} rotation={[0, -ang, 0]}>
          <mesh position={[-0.22, 0, 0]} rotation={[0, 0, flap]}>
            <boxGeometry args={[0.42, 0.03, 0.14]} />
            <meshBasicMaterial color={col} />
          </mesh>
          <mesh position={[0.22, 0, 0]} rotation={[0, 0, -flap]}>
            <boxGeometry args={[0.42, 0.03, 0.14]} />
            <meshBasicMaterial color={col} />
          </mesh>
        </group>
      );
    })}
  </group>
);
