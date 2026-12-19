import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RealMonoHuman3D } from '../components/3d/philosophy/RealMonoHuman3D';
import { VolumetricBeam3D, DustMotes3D } from '../components/3d/philosophy/VolumetricLight3D';
import {
  getDustSpriteTexture,
  getMonoBuildingTexture,
  getMonoLinenTexture,
  getMonoPlasterTexture,
  getMonoStreetTexture,
  getMonoWoodFloorTexture,
  getPillowTextures,
  getPrayerMatTexture,
} from '../components/3d/philosophy/philosophyTextures';

const FPS = 30;
const SCENE_FRAMES = 140; // 4.6667s each -> 6 * 140 = 840 frames = 28.000s exact!
const TOTAL_FRAMES = 840;

const LINES = [
  'তোমার কান্না কেউ দেখেনি,',
  'বালিশ জানে, আর তিনি জানেন।',
  'মুখে হাসি রেখে সারাদিন কাটালে,',
  'রাতে সিজদায় ভেঙে পড়লে।',
  'যে দোয়া মুখে বলতে পারোনি,',
  'সেই দোয়াও তাঁর কাছে পৌঁছেছে।',
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

const FilmGrainOverlay: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.085 }) => {
  const seed = (frame % 24) + 1;
  return (
    <svg
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        opacity,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <filter id={`grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
    </svg>
  );
};

const CinemaCam: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}> = ({ pos, lookAt, fov = 36 }) => {
  const { camera } = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  return null;
};

const MoonWindow3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  glowIntensity?: number;
  arched?: boolean;
  curtainSway?: number;
  showCurtains?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  width = 1.65,
  height = 2.65,
  glowIntensity = 1.0,
  arched = false,
  curtainSway = 0,
  showCurtains = true,
}) => {
  const frameMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.72, metalness: 0.1 }),
    []
  );
  const glowVal = Math.min(1, glowIntensity);
  const c = Math.round(188 + glowVal * 67);
  const glowHex = `rgb(${c},${c},${c})`;

  const archShape = useMemo(() => {
    const s = new THREE.Shape();
    const hw = width * 0.5;
    const rectH = height - hw;
    s.moveTo(-hw, -height * 0.5);
    s.lineTo(hw, -height * 0.5);
    s.lineTo(hw, -height * 0.5 + rectH);
    s.absarc(0, -height * 0.5 + rectH, hw, 0, Math.PI, false);
    s.closePath();
    return s;
  }, [width, height]);

  return (
    <group position={position} rotation={rotation}>
      {arched ? (
        <mesh position={[0, 0, -0.02]}>
          <shapeGeometry args={[archShape, 32]} />
          <meshBasicMaterial color={glowHex} />
        </mesh>
      ) : (
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial color={glowHex} />
        </mesh>
      )}
      <mesh position={[-width * 0.5, 0, 0.03]} material={frameMat}>
        <boxGeometry args={[0.10, height + 0.10, 0.12]} />
      </mesh>
      <mesh position={[width * 0.5, 0, 0.03]} material={frameMat}>
        <boxGeometry args={[0.10, height + 0.10, 0.12]} />
      </mesh>
      <mesh position={[0, -height * 0.5, 0.04]} material={frameMat}>
        <boxGeometry args={[width + 0.24, 0.11, 0.18]} />
      </mesh>
      {!arched && (
        <mesh position={[0, height * 0.5, 0.03]} material={frameMat}>
          <boxGeometry args={[width + 0.18, 0.10, 0.12]} />
        </mesh>
      )}
      {arched && (
        <mesh position={[0, -height * 0.5 + (height - width * 0.5), 0.03]} material={frameMat}>
          <torusGeometry args={[width * 0.5, 0.052, 10, 32, Math.PI]} />
        </mesh>
      )}
      <mesh position={[0, 0, 0.025]} material={frameMat}>
        <boxGeometry args={[0.042, height, 0.06]} />
      </mesh>
      <mesh position={[0, -height * 0.08, 0.025]} material={frameMat}>
        <boxGeometry args={[width, 0.042, 0.06]} />
      </mesh>
      <mesh position={[0, height * 0.24, 0.025]} material={frameMat}>
        <boxGeometry args={[width, 0.038, 0.06]} />
      </mesh>

      {showCurtains &&
        ([-1, 1] as const).map((side) => (
          <group
            key={side}
            position={[side * (width * 0.54), height * 0.52, 0.12]}
            rotation={[0, 0, side * curtainSway * 0.032]}
          >
            <mesh position={[side * 0.12, -height * 0.58, 0]}>
              <boxGeometry args={[0.38, height * 1.18, 0.04]} />
              <meshStandardMaterial
                color="#7c7c7c"
                roughness={0.95}
                transparent
                opacity={0.42}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
};

// =========================================================================
// SCENE 1: Dark bedroom at night, figure sits on bed edge, elbows on knees,
// face buried deeply inside cupped hands, shoulders shaking!
// =========================================================================
const Scene1Bedroom: React.FC<{ localT: number; dur: number }> = ({ localT, dur }) => {
  const floorTex = useMemo(() => getMonoWoodFloorTexture(), []);
  const wallTex = useMemo(() => getMonoPlasterTexture(), []);
  const linenTex = useMemo(() => getMonoLinenTexture(56, 3), []);
  const blanketTex = useMemo(() => getMonoLinenTexture(34, 4), []);

  const p = clamp01(localT / dur);
  // Intimate 3/4 side-front angle framing figure, bed, and glowing moonlit window!
  const camX = interpolate(p, [0, 1], [1.95, 1.52]);
  const camY = interpolate(p, [0, 1], [1.62, 1.48]);
  const camZ = interpolate(p, [0, 1], [3.65, 3.05]);

  return (
    <>
      <color attach="background" args={['#040404']} />
      <fog attach="fog" args={['#040404', 4.5, 12.0]} />
      <CinemaCam pos={[camX, camY, camZ]} lookAt={[-0.12, 0.96, 0.06]} fov={39} />

      <ambientLight intensity={0.07} color="#ffffff" />
      {/* Single stark white moonlight key/rim pouring from window upper-left across hunched shoulders & hands */}
      <spotLight
        position={[-2.6, 3.65, -1.6]}
        angle={0.48}
        penumbra={0.58}
        intensity={90}
        distance={14}
        decay={1.45}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
      <pointLight position={[-1.4, 2.2, -1.2]} intensity={9.5} distance={7.5} decay={2} color="#ffffff" />
      {/* Soft grazing edge highlight from front-right so face-in-hands silhouette reads effortlessly */}
      <pointLight position={[1.5, 1.35, 1.85]} intensity={4.8} distance={6.0} decay={2} color="#ededed" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} metalness={0.06} />
      </mesh>
      <mesh position={[0, 2.8, -2.55]} receiveShadow>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial map={wallTex} roughness={0.95} />
      </mesh>
      <mesh position={[-3.1, 2.8, 0.2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[9, 6]} />
        <meshStandardMaterial map={wallTex} roughness={0.95} />
      </mesh>

      {/* Tall moonlight window visible softly in upper-left background */}
      <MoonWindow3D
        position={[-1.65, 2.38, -2.48]}
        rotation={[0, 0, 0]}
        width={1.22}
        height={2.25}
        glowIntensity={0.90}
        curtainSway={Math.sin(localT * 0.72)}
      />

      <VolumetricBeam3D
        position={[-0.92, 1.56, -1.15]}
        rotation={[0.42, 0.14, 0.34]}
        topRadius={0.44}
        bottomRadius={1.48}
        length={5.4}
        opacity={0.18}
        time={localT}
        mullionStripes={2}
      />
      <DustMotes3D
        count={48}
        center={[-0.55, 1.48, -0.45]}
        spread={[2.6, 2.4, 2.2]}
        time={localT}
        opacity={0.44}
        size={0.032}
        seed={101}
      />

      {/* Minimalist Bed (mattress top = y 0.56) */}
      <group position={[-0.25, 0, -0.58]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.12, 0.22, 2.28]} />
          <meshStandardMaterial color="#121212" roughness={0.78} />
        </mesh>
        {([-0.98, 0.98] as const).map((lx) =>
          ([-1.05, 1.05] as const).map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.06, lz]} castShadow>
              <boxGeometry args={[0.09, 0.12, 0.09]} />
              <meshStandardMaterial color="#0a0a0a" roughness={0.85} />
            </mesh>
          ))
        )}
        <mesh position={[0, 0.78, -1.10]} castShadow receiveShadow>
          <boxGeometry args={[2.14, 1.15, 0.10]} />
          <meshStandardMaterial color="#151515" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.41, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.02, 0.30, 2.18]} />
          <meshStandardMaterial map={linenTex} roughness={0.94} />
        </mesh>
        <mesh position={[0.25, 0.57, -0.22]} scale={[1.0, 0.28, 1.0]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.34, 1.44]} />
          <meshStandardMaterial map={blanketTex} roughness={0.96} />
        </mesh>
        {([-0.46, 0.46] as const).map((px, i) => (
          <mesh
            key={i}
            position={[px, 0.68, -0.78]}
            rotation={[-0.22, i === 0 ? 0.08 : -0.06, 0]}
            scale={[1.0, 0.42, 0.68]}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.38, 22, 16]} />
            <meshStandardMaterial map={linenTex} color="#686868" roughness={0.94} />
          </mesh>
        ))}
      </group>

      {/* Seated weeping real human figure wearing tupi: elbows on knees, real hands over face! */}
      <RealMonoHuman3D
        mode="sitting_weeping"
        position={[-0.08, 0.56, 0.26]}
        rotation={[0, 0.26, 0]}
        scale={1.0}
        time={localT}
        showTupi
        tupiTone="#c6c6c6"
        skinTone="#454545"
        headTone="#161616"
        topTone="#222222"
        bottomTone="#171717"
        sobIntensity={1.1}
      />
    </>
  );
};

// =========================================================================
// SCENE 2: Moody charcoal linen pillow close-up, ONE crystal-clear teardrop
// catching crisp white moonlight (zero blow-out, zero moire, zero clip!).
// =========================================================================
const SculptedPillowGeo: React.FC = () => {
  const { map, bumpMap, roughnessMap } = useMemo(() => getPillowTextures(), []);

  const pillowGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(3.2, 0.72, 2.35, 64, 16, 48);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const nx = x / 1.6;
      const nz = z / 1.175;
      const r2 = Math.min(1, nx * nx + nz * nz);
      const puff = Math.cos(Math.min(1, Math.abs(nx)) * Math.PI * 0.46) * Math.cos(Math.min(1, Math.abs(nz)) * Math.PI * 0.46);
      const dip = Math.exp(-r2 * 4.8) * 0.14;
      const wrinkle =
        Math.sin(nx * 7.5 + nz * 3.8) * 0.015 * Math.exp(-r2 * 1.4) +
        Math.cos(nz * 9.5 - nx * 4.5) * 0.011 * (1 - r2 * 0.5);
      const signY = y >= 0 ? 1 : -1;
      const newY = signY * (Math.abs(y) * (0.24 + puff * 1.14)) + (y > 0 ? -dip + wrinkle : 0);
      pos.setXYZ(i, x * (0.96 + 0.04 * puff), newY, z * (0.96 + 0.04 * puff));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={pillowGeo} receiveShadow castShadow>
      <meshStandardMaterial
        map={map}
        bumpMap={bumpMap}
        bumpScale={0.008}
        roughnessMap={roughnessMap}
        color="#787878"
        roughness={0.94}
        metalness={0.01}
      />
    </mesh>
  );
};

const Scene2PillowTear: React.FC<{ localT: number; dur: number }> = ({ localT, dur }) => {
  const linenTex = useMemo(() => getMonoLinenTexture(20, 4), []);
  const dustTex = useMemo(() => getDustSpriteTexture(), []);
  const p = clamp01(localT / dur);

  // Pull back slightly so pillow silhouette, sewn edges & center head-dip read unmistakably!
  const camX = interpolate(p, [0, 1], [-0.52, -0.26]);
  const camY = interpolate(p, [0, 1], [1.46, 1.18]);
  const camZ = interpolate(p, [0, 1], [3.15, 2.55]);

  const dropGrow = smoothstep(0.30, 0.98, localT);
  const dropScale = interpolate(dropGrow, [0, 1], [0.28, 1.0]);
  const gleamPulse = 0.65 + 0.35 * Math.pow(Math.max(0, Math.sin(localT * 1.65 - 0.3)), 2.2);

  // Silky smooth SplineCurve liquid teardrop (zero polygonal facets!)
  const dropGeo = useMemo(() => {
    const curve = new THREE.SplineCurve([
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.095, 0.010),
      new THREE.Vector2(0.118, 0.042),
      new THREE.Vector2(0.108, 0.082),
      new THREE.Vector2(0.072, 0.118),
      new THREE.Vector2(0.026, 0.138),
      new THREE.Vector2(0.001, 0.145),
    ]);
    const g = new THREE.LatheGeometry(curve.getPoints(36), 64);
    g.scale(1.0, 0.96, 1.18);
    g.computeVertexNormals();
    return g;
  }, []);

  const ringScale = 0.9 + smoothstep(0.5, 4.4, localT) * 1.1;

  return (
    <>
      <color attach="background" args={['#040404']} />
      <fog attach="fog" args={['#040404', 3.8, 9.5]} />
      <CinemaCam pos={[camX, camY, camZ]} lookAt={[0.04, 0.30, -0.02]} fov={33} />

      <ambientLight intensity={0.07} color="#ffffff" />
      {/* Balanced oblique moonlight beam — moody velvet grey folds, zero blown-out white edge! */}
      <spotLight
        position={[2.5, 2.15, -1.8]}
        angle={0.44}
        penumbra={0.72}
        intensity={16}
        distance={10}
        decay={1.45}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.03}
      />
      {/* Crisp pinpoint highlight catching the water dome curvature */}
      <pointLight position={[0.42, 0.88, -0.45]} intensity={10} distance={4.5} decay={2} color="#ffffff" />
      <pointLight position={[-1.15, 0.72, 0.95]} intensity={2.2} distance={4.5} decay={2} color="#d8d8d8" />

      {/* Dark bedsheet surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={linenTex} roughness={0.96} />
      </mesh>
      {/* Faint dark headboard silhouette behind pillow for bedroom context */}
      <mesh position={[0, 0.9, -1.55]}>
        <boxGeometry args={[5.5, 2.2, 0.14]} />
        <meshStandardMaterial color="#0f0f0f" roughness={0.85} />
      </mesh>

      <group position={[0, 0.14, 0]} rotation={[0.04, 0.16, -0.02]}>
        <SculptedPillowGeo />

        {/* Soft expanding dark damp ring soaked into cotton beneath teardrop */}
        <mesh position={[0.06, 0.345, -0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[ringScale, ringScale * 0.86, 1]}>
          <circleGeometry args={[0.26, 40]} />
          <meshBasicMaterial color="#060606" transparent opacity={0.34} depthWrite={false} />
        </mesh>

        {/* THE TEARDROP — sculpted glistening dome sitting squarely above damp mark */}
        <group position={[0.06, 0.335, -0.02]} scale={dropScale}>
          {/* Smooth dark-silver liquid glass body */}
          <mesh geometry={dropGeo} castShadow>
            <meshPhysicalMaterial
              color="#c8c8c8"
              roughness={0.02}
              metalness={0.32}
              clearcoat={1.0}
              clearcoatRoughness={0.01}
              reflectivity={1.0}
              transparent
              opacity={0.86}
            />
          </mesh>
          {/* Delicate inner rim caustic reflection */}
          <mesh position={[0, 0.012, 0.02]} scale={[0.88, 0.85, 0.88]} geometry={dropGeo}>
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.22 * gleamPulse}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {/* Non-clipping camera-facing soft optical star glint hovering over crest! */}
          <sprite position={[-0.032, 0.105, 0.045]} scale={[0.26, 0.26, 1]}>
            <spriteMaterial
              map={dustTex}
              color="#ffffff"
              transparent
              opacity={0.95 * gleamPulse * dropGrow}
              blending={THREE.AdditiveBlending}
              depthTest={false}
              depthWrite={false}
            />
          </sprite>
          <sprite position={[0.042, 0.062, 0.088]} scale={[0.09, 0.09, 1]}>
            <spriteMaterial
              map={dustTex}
              color="#ffffff"
              transparent
              opacity={0.68 * dropGrow}
              blending={THREE.AdditiveBlending}
              depthTest={false}
              depthWrite={false}
            />
          </sprite>
        </group>

        {/* Faint sweeping white volumetric moonlight shaft */}
        <VolumetricBeam3D
          position={[0.72, 1.52, -0.45]}
          rotation={[0.38, 0.12, -0.52]}
          topRadius={0.35}
          bottomRadius={1.32}
          length={4.2}
          opacity={0.13}
          time={localT}
        />
      </group>

      <DustMotes3D
        count={36}
        center={[0.05, 0.82, 0.0]}
        spread={[2.4, 1.4, 2.0]}
        time={localT}
        opacity={0.44}
        size={0.026}
        seed={202}
      />
    </>
  );
};

// =========================================================================
// SCENE 3: Grey misty daytime city street canyon, tailored lone faceless
// silhouette walks calmly with head held high past solid grey crowd!
// =========================================================================
interface CrowdMember {
  x: number;
  z0: number;
  speed: number;
  dir: 1 | -1;
  phase0: number;
  scale: number;
  shade: string;
  coat: boolean;
}

const CROWD: CrowdMember[] = [
  { x: -1.16, z0: 1.6, speed: 1.48, dir: -1, phase0: 0.4, scale: 0.99, shade: '#4d4d4d', coat: true },
  { x: -1.92, z0: -1.4, speed: 1.25, dir: -1, phase0: 2.1, scale: 1.02, shade: '#5e5e5e', coat: false },
  { x: -0.96, z0: -3.8, speed: 1.18, dir: -1, phase0: 3.7, scale: 0.96, shade: '#565656', coat: true },
  { x: -2.42, z0: 0.6, speed: 0.98, dir: 1, phase0: 1.2, scale: 0.98, shade: '#666666', coat: true },
  { x: -1.46, z0: -6.4, speed: 1.35, dir: -1, phase0: 5.0, scale: 1.01, shade: '#6e6e6e', coat: false },
  { x: -2.18, z0: -4.4, speed: 0.92, dir: 1, phase0: 2.9, scale: 0.94, shade: '#727272', coat: true },
  { x: 1.12, z0: 0.5, speed: 1.42, dir: -1, phase0: 1.5, scale: 1.02, shade: '#4a4a4a', coat: true },
  { x: 1.84, z0: -2.4, speed: 1.22, dir: -1, phase0: 3.3, scale: 0.96, shade: '#5b5b5b', coat: false },
  { x: 0.98, z0: -5.1, speed: 1.12, dir: -1, phase0: 0.8, scale: 1.0, shade: '#636363', coat: true },
  { x: 2.38, z0: 1.4, speed: 0.96, dir: 1, phase0: 2.4, scale: 0.97, shade: '#686868', coat: true },
  { x: 1.44, z0: -7.2, speed: 1.32, dir: -1, phase0: 4.6, scale: 1.03, shade: '#707070', coat: false },
  { x: 2.12, z0: -3.9, speed: 0.88, dir: 1, phase0: 1.9, scale: 0.95, shade: '#757575', coat: true },
  { x: -0.56, z0: -9.0, speed: 1.02, dir: -1, phase0: 0.2, scale: 0.97, shade: '#787878', coat: true },
  { x: 0.62, z0: -10.2, speed: 1.08, dir: 1, phase0: 2.7, scale: 1.0, shade: '#7c7c7c', coat: false },
];

const Scene3GreyStreet: React.FC<{ localT: number; dur: number }> = ({ localT, dur }) => {
  const streetTex = useMemo(() => getMonoStreetTexture(), []);
  const bldgTex = useMemo(() => getMonoBuildingTexture(), []);
  const p = clamp01(localT / dur);

  const heroZ = interpolate(p, [0, 1], [-1.35, 1.35]);
  const camZ = heroZ + interpolate(p, [0, 1], [5.4, 4.7]);
  const camY = interpolate(p, [0, 1], [1.46, 1.38]);

  return (
    <>
      <color attach="background" args={['#9c9c9c']} />
      <fog attach="fog" args={['#a4a4a4', 12.0, 34.0]} />
      <CinemaCam pos={[0.14 * Math.sin(p * Math.PI), camY, camZ]} lookAt={[0, 1.28, heroZ - 1.5]} fov={38} />

      <hemisphereLight args={['#e5e5e5', '#424242', 1.1]} />
      <directionalLight position={[2.2, 7.0, -6.0]} intensity={1.9} color="#ffffff" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0, 3.8, -11.0]} intensity={30} distance={28} decay={1.2} color="#ffffff" />

      {/* Wet overcast asphalt street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[18, 46]} />
        <meshStandardMaterial map={streetTex} roughness={0.46} metalness={0.14} />
      </mesh>
      {/* Subtle pale center road dashed markings */}
      {[-12, -8.5, -5, -1.5, 2, 5.5].map((dz) => (
        <mesh key={dz} position={[0, 0.004, dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 1.5]} />
          <meshBasicMaterial color="#b4b4b4" transparent opacity={0.35} />
        </mesh>
      ))}
      {/* Curbs & sidewalks flanking street canyon */}
      {([-4.15, 4.15] as const).map((sx) => (
        <mesh key={sx} position={[sx, 0.09, -4]} receiveShadow>
          <boxGeometry args={[2.8, 0.18, 46]} />
          <meshStandardMaterial color="#666666" roughness={0.82} />
        </mesh>
      ))}
      {/* Tall misty buildings framing the vertical corridor clearly! */}
      {[-15, -10.2, -5.4, -0.6, 4.2].map((bz, i) => (
        <React.Fragment key={bz}>
          <mesh position={[-4.85, 5.2 + (i % 2) * 1.4, bz]}>
            <boxGeometry args={[2.4, 10.4 + (i % 2) * 2.8, 4.2]} />
            <meshStandardMaterial map={bldgTex} color="#545454" roughness={0.92} />
          </mesh>
          <mesh position={[4.85, 5.8 + ((i + 1) % 2) * 1.2, bz - 0.8]}>
            <boxGeometry args={[2.4, 11.6 + ((i + 1) % 2) * 2.4, 4.2]} />
            <meshStandardMaterial map={bldgTex} color="#5a5a5a" roughness={0.92} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Tall stark monochrome streetlamps marching back into fog with soft hazy lantern tips */}
      {[-11, -6, -1.0, 3.5].map((lz) =>
        ([-2.65, 2.65] as const).map((lx) => (
          <group key={`${lx}-${lz}`} position={[lx, 0, lz]}>
            <mesh position={[0, 2.7, 0]}>
              <cylinderGeometry args={[0.04, 0.058, 5.4, 10]} />
              <meshStandardMaterial color="#2a2a2a" roughness={0.75} />
            </mesh>
            <mesh position={[lx < 0 ? 0.42 : -0.42, 5.38, 0]} rotation={[0, 0, lx < 0 ? -Math.PI / 2 : Math.PI / 2]}>
              <cylinderGeometry args={[0.025, 0.03, 0.88, 8]} />
              <meshStandardMaterial color="#2a2a2a" roughness={0.75} />
            </mesh>
            <mesh position={[lx < 0 ? 0.80 : -0.80, 5.30, 0]}>
              <sphereGeometry args={[0.10, 12, 10]} />
              <meshBasicMaterial color="#e8e8e8" />
            </mesh>
          </group>
        ))
      )}

      {/* Solid atmospheric real-human shadow crowd (Mixamo walk.glb, no tupi on crowd) */}
      {CROWD.map((c, idx) => (
        <RealMonoHuman3D
          key={idx}
          mode="walking"
          position={[c.x, 0, c.z0 + c.dir * c.speed * localT]}
          rotation={[0, c.dir > 0 ? 0 : Math.PI, 0]}
          scale={c.scale}
          time={localT}
          walkSpeed={c.speed * 0.72}
          phaseOffset={c.phase0}
          showTupi={false}
          skinTone={c.shade}
          headTone={c.shade}
          topTone={c.shade}
          bottomTone={c.shade}
        />
      ))}

      {/* CENTRAL HERO: Real human silhouette wearing subtle tupi, head held calmly high! */}
      <RealMonoHuman3D
        mode="walking"
        position={[0, 0, heroZ]}
        rotation={[0, 0, 0]}
        scale={1.02}
        time={localT}
        walkSpeed={0.85}
        headLift={1.0}
        showTupi
        tupiTone="#b8b8b8"
        skinTone="#2a2a2a"
        headTone="#101010"
        topTone="#141414"
        bottomTone="#111111"
      />
    </>
  );
};

// =========================================================================
// SCENE 4: Deep night, authentic grounded sujood on prayer mat, tall
// glowing arched moonlit window visible in background + volumetric shaft!
// =========================================================================
const PrayerMat3D: React.FC<{ position?: [number, number, number] }> = ({ position = [0, 0.008, 0] }) => {
  const matTex = useMemo(() => getPrayerMatTexture(), []);
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.05, 1.82]} />
        <meshStandardMaterial map={matTex} roughness={0.94} metalness={0.01} />
      </mesh>
      {([-0.94, 0.94] as const).map((fz) =>
        Array.from({ length: 19 }).map((_, i) => (
          <mesh key={`${fz}-${i}`} position={[-0.48 + i * 0.053, 0.003, fz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.005, 0.075, 5]} />
            <meshStandardMaterial color="#8c8c8c" roughness={0.95} />
          </mesh>
        ))
      )}
    </group>
  );
};

const Scene4Sujood: React.FC<{ localT: number; dur: number }> = ({ localT, dur }) => {
  const floorTex = useMemo(() => getMonoWoodFloorTexture(), []);
  const wallTex = useMemo(() => getMonoPlasterTexture(), []);
  const p = clamp01(localT / dur);

  // Wider low reverent side-3/4 view framing ENTIRE sujood silhouette + prayer mat + arched moonlit window!
  const camX = interpolate(p, [0, 1], [2.78, 2.38]);
  const camY = interpolate(p, [0, 1], [1.24, 1.06]);
  const camZ = interpolate(p, [0, 1], [1.92, 2.22]);

  return (
    <>
      <color attach="background" args={['#040404']} />
      <fog attach="fog" args={['#040404', 4.8, 12.5]} />
      <CinemaCam pos={[camX, camY, camZ]} lookAt={[-0.28, 0.68, -0.35]} fov={44} />

      <ambientLight intensity={0.04} color="#ffffff" />
      <spotLight
        position={[-1.4, 3.85, -2.5]}
        angle={0.40}
        penumbra={0.52}
        intensity={125}
        distance={13}
        decay={1.4}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.045}
      />
      <pointLight position={[-0.85, 1.25, -1.15]} intensity={10.5} distance={6.5} decay={2} color="#ffffff" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={floorTex} roughness={0.56} metalness={0.08} />
      </mesh>
      <mesh position={[0, 2.8, -3.1]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial map={wallTex} roughness={0.96} />
      </mesh>
      <mesh position={[-3.6, 2.8, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial map={wallTex} roughness={0.96} />
      </mesh>

      {/* Tall arched moonlit window framed cleanly inside the vertical shot! */}
      <MoonWindow3D
        position={[-1.48, 2.02, -3.04]}
        rotation={[0, 0, 0]}
        width={1.18}
        height={2.65}
        arched
        glowIntensity={0.95}
        showCurtains={false}
      />

      <VolumetricBeam3D
        position={[-0.72, 1.32, -1.42]}
        rotation={[0.56, 0.24, -0.34]}
        topRadius={0.42}
        bottomRadius={1.25}
        length={5.2}
        opacity={0.21}
        time={localT}
        mullionStripes={2}
      />
      <DustMotes3D
        count={60}
        center={[-0.3, 1.15, -0.8]}
        spread={[2.4, 2.5, 2.4]}
        time={localT}
        opacity={0.56}
        size={0.032}
        seed={404}
      />

      <PrayerMat3D position={[0, 0.008, 0.04]} />
      <mesh position={[0.04, 0.003, 0.08]} rotation={[-Math.PI / 2, 0, -0.22]}>
        <circleGeometry args={[1.42, 48]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.07}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Authentic grounded sujood on prayer mat — real human body & hands wearing tupi! */}
      <RealMonoHuman3D
        mode="sujood"
        position={[0, 0.01, 0.08]}
        rotation={[0, Math.PI, 0]}
        scale={1.0}
        time={localT}
        showTupi
        tupiTone="#cfcfcf"
        skinTone="#454545"
        headTone="#161616"
        topTone="#232323"
        bottomTone="#181818"
      />
    </>
  );
};

// =========================================================================
// SCENES 5, 6 & THUMBNAIL: Iconic 3/4 Side-Profile Silhouette in Dua!
// Head bows humbly (Scene 5) -> lifts calmly into expanding dawn light (Scene 6)!
// =========================================================================
const DuaAndDawnStage: React.FC<{
  localT: number;
  dur: number;
  isDawn: boolean;
  isThumbnail?: boolean;
}> = ({ localT, dur, isDawn, isThumbnail = false }) => {
  const wallTex = useMemo(() => getMonoPlasterTexture(), []);
  const p = isThumbnail ? 0.5 : clamp01(localT / dur);

  const dawnMix = isThumbnail ? 0.08 : isDawn ? smoothstep(0.0, 3.3, localT) : 0.0;
  const headLift = isThumbnail ? 0.28 : isDawn ? smoothstep(0.45, 3.55, localT) : 0.0;
  const trembleAmp = isThumbnail ? 0.0 : isDawn ? interpolate(p, [0, 0.72, 1], [0.008, 0.001, 0.0]) : 0.011;

  // Poetic 3/4 profile framing centered around real human hands, sleeves, head & crocheted tupi!
  const camX = isThumbnail ? 0.56 : isDawn ? interpolate(p, [0, 1], [0.54, 0.72]) : interpolate(p, [0, 1], [0.42, 0.56]);
  const camY = isThumbnail ? 1.50 : isDawn ? interpolate(p, [0, 1], [1.44, 1.54]) : interpolate(p, [0, 1], [1.40, 1.44]);
  const camZ = isThumbnail ? 2.15 : isDawn ? interpolate(p, [0, 1], [2.05, 2.38]) : interpolate(p, [0, 1], [2.22, 2.05]);

  const bgVal = Math.round(isThumbnail ? 5 : interpolate(dawnMix, [0, 1], [4, 24]));
  const bgHex = `rgb(${bgVal},${bgVal},${bgVal})`;

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 4.2, 11.5]} />
      <CinemaCam pos={[camX, camY, camZ]} lookAt={[0.04, 1.38, 0.14]} fov={36} />

      <ambientLight intensity={interpolate(dawnMix, [0, 1], [0.05, 0.16])} color="#ffffff" />
      {/* Single dramatic chiaroscuro shaft descending from upper-right directly across cupped palms & bowed brow */}
      <spotLight
        position={[2.05, 3.65, -0.85]}
        angle={interpolate(dawnMix, [0, 1], [0.40, 0.68])}
        penumbra={0.62}
        intensity={interpolate(dawnMix, [0, 1], [98, 138])}
        distance={11}
        decay={1.45}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.048}
      />
      {/* Crisp rim backlight carving razor-thin white edge along fingers, nose-less profile & shoulders */}
      <pointLight
        position={[0.65, 1.78, -1.25]}
        intensity={interpolate(dawnMix, [0, 1], [19, 30])}
        distance={6.0}
        decay={2}
        color="#ffffff"
      />
      {/* Whisper fill gently rising in dawn */}
      <pointLight
        position={[-0.75, 1.45, 1.55]}
        intensity={isThumbnail ? 3.2 : interpolate(dawnMix, [0, 1], [1.8, 7.2])}
        distance={6.0}
        decay={2}
        color="#ececec"
      />

      {/* Quiet dark room wall + tall arched window framed right beside raised hands! */}
      <mesh position={[0, 2.2, -3.4]} receiveShadow>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial
          map={wallTex}
          color={`rgb(${Math.round(24 + dawnMix * 52)},${Math.round(24 + dawnMix * 52)},${Math.round(24 + dawnMix * 52)})`}
          roughness={0.96}
        />
      </mesh>
      <MoonWindow3D
        position={[isThumbnail ? 0.54 : 0.60, 2.02, -3.28]}
        width={isThumbnail ? 1.18 : interpolate(dawnMix, [0, 1], [1.04, 1.56])}
        height={2.85}
        arched
        glowIntensity={isThumbnail ? 0.88 : interpolate(dawnMix, [0, 1], [0.80, 0.98])}
        curtainSway={Math.sin(localT * 0.7)}
        showCurtains={false}
      />

      {/* Volumetric light beam falling diagonally onto raised cupped hands */}
      <VolumetricBeam3D
        position={[0.52, 1.88, -1.15]}
        rotation={[0.38, -0.18, 0.32]}
        topRadius={isThumbnail ? 0.38 : interpolate(dawnMix, [0, 1], [0.32, 0.72])}
        bottomRadius={isThumbnail ? 1.38 : interpolate(dawnMix, [0, 1], [1.08, 2.10])}
        length={5.6}
        opacity={isThumbnail ? 0.24 : interpolate(dawnMix, [0, 1], [0.19, 0.27])}
        time={localT}
        mullionStripes={2}
      />

      <DustMotes3D
        count={isThumbnail ? 64 : 72}
        center={[0.22, 1.60, -0.15]}
        spread={[2.4, 2.6, 1.8]}
        time={isThumbnail ? 2.4 : localT + (isDawn ? 4.7 : 0)}
        opacity={isThumbnail ? 0.62 : interpolate(dawnMix, [0, 1], [0.54, 0.72])}
        size={0.032}
        seed={505}
      />

      {/* Hero Real Human 3/4 Profile Silhouette raising real cupped hands + crocheted tupi! */}
      <RealMonoHuman3D
        mode="dua"
        position={[-0.20, 0.0, 0.0]}
        rotation={[0, 0.82, 0]}
        scale={isThumbnail ? 1.02 : 1.0}
        time={isThumbnail ? 1.0 : localT + (isDawn ? 4.7 : 0)}
        headLift={headLift}
        trembleAmp={trembleAmp}
        showTupi
        tupiTone={isThumbnail ? '#d4d4d4' : dawnMix > 0.4 ? '#dfdfdf' : '#c8c8c8'}
        skinTone={isThumbnail ? '#545454' : dawnMix > 0.4 ? '#5c5c5c' : '#4a4a4a'}
        headTone="#161616"
        topTone="#212121"
        bottomTone="#171717"
      />
    </>
  );
};

// =========================================================================
// MAIN 28-SECOND COMPOSITION (840 frames @ 30fps, 1080x1920 vertical)
// =========================================================================
export const UnseenTears3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, frame));
  const sceneIdx = Math.min(5, Math.floor(clamped / SCENE_FRAMES));
  const localFrame = clamped - sceneIdx * SCENE_FRAMES;
  const localT = localFrame / FPS;
  const sceneDur = SCENE_FRAMES / FPS;

  const loopOpenVeil = frame < 20 ? interpolate(frame, [0, 20], [1, 0], { extrapolateRight: 'clamp' }) : 0;
  const loopCloseVeil =
    frame > TOTAL_FRAMES - 30
      ? interpolate(frame, [TOTAL_FRAMES - 30, TOTAL_FRAMES - 1], [0, 1], { extrapolateLeft: 'clamp' })
      : 0;

  let cutVeil = Math.max(loopOpenVeil, loopCloseVeil);
  if (sceneIdx > 0 && sceneIdx !== 5 && localFrame < 10) {
    cutVeil = Math.max(cutVeil, interpolate(localFrame, [0, 10], [0.82, 0]));
  }
  if (sceneIdx < 4 && localFrame > SCENE_FRAMES - 10) {
    cutVeil = Math.max(cutVeil, interpolate(localFrame, [SCENE_FRAMES - 10, SCENE_FRAMES - 1], [0, 0.82]));
  }

  const textFadeIn = smoothstep(0.28, 1.02, localT);
  const textFadeOut = sceneIdx === 5 ? 1 - smoothstep(3.15, 3.85, localT) : 1 - smoothstep(3.72, 4.42, localT);
  const textOpacity = Math.min(textFadeIn, textFadeOut);
  const textY = interpolate(textFadeIn, [0, 1], [16, 0]) + interpolate(1 - textFadeOut, [0, 1], [0, -8]);

  const currentLine = LINES[sceneIdx];
  const textShadow =
    sceneIdx === 2
      ? '0 4px 24px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.9), 0 2px 3px rgba(0,0,0,0.98)'
      : '0 6px 34px rgba(0,0,0,0.98), 0 0 14px rgba(0,0,0,0.8)';

  return (
    <AbsoluteFill style={{ backgroundColor: '#040404' }}>
      <div style={{ position: 'absolute', inset: 0, filter: 'grayscale(1) contrast(1.06)' }}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            preserveDrawingBuffer: true,
          }}
          camera={{ fov: 39, near: 0.08, far: 120, position: [1.95, 1.62, 3.65] }}
        >
          {sceneIdx === 0 && <Scene1Bedroom localT={localT} dur={sceneDur} />}
          {sceneIdx === 1 && <Scene2PillowTear localT={localT} dur={sceneDur} />}
          {sceneIdx === 2 && <Scene3GreyStreet localT={localT} dur={sceneDur} />}
          {sceneIdx === 3 && <Scene4Sujood localT={localT} dur={sceneDur} />}
          {sceneIdx === 4 && <DuaAndDawnStage localT={localT} dur={sceneDur} isDawn={false} />}
          {sceneIdx === 5 && <DuaAndDawnStage localT={localT} dur={sceneDur} isDawn />}
        </ThreeCanvas>
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 44%, rgba(0,0,0,0.52) 100%), linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.68) 100%)',
          pointerEvents: 'none',
        }}
      />

      <FilmGrainOverlay frame={clamped} opacity={sceneIdx === 2 ? 0.065 : 0.085} />

      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          bottom: 248,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: "'Hind Siliguri', sans-serif",
            fontWeight: 700,
            fontSize: currentLine.length > 26 ? 68 : 76,
            lineHeight: 1.28,
            color: '#FFFFFF',
            letterSpacing: '0.01em',
            textShadow,
          }}
        >
          {currentLine}
        </div>
      </div>

      {cutVeil > 0.004 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#040404',
            opacity: cutVeil,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// =========================================================================
// DEDICATED 1080x1920 THUMBNAIL JPG
// =========================================================================
export const UnseenTearsThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#050505' }}>
      <div style={{ position: 'absolute', inset: 0, filter: 'grayscale(1) contrast(1.10)' }}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.10,
            preserveDrawingBuffer: true,
          }}
          camera={{ fov: 36, near: 0.08, far: 120, position: [0.36, 1.38, 2.86] }}
        >
          <DuaAndDawnStage localT={2.4} dur={4.67} isDawn={false} isThumbnail />
        </ThreeCanvas>
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 52% 40%, rgba(0,0,0,0) 36%, rgba(0,0,0,0.62) 100%), linear-gradient(180deg, rgba(0,0,0,0.66) 0%, rgba(0,0,0,0.08) 24%, rgba(0,0,0,0.05) 56%, rgba(0,0,0,0.94) 100%)',
          pointerEvents: 'none',
        }}
      />

      <FilmGrainOverlay frame={7} opacity={0.07} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          fontFamily: "'Hind Siliguri', sans-serif",
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 112,
          paddingBottom: 152,
          paddingLeft: 56,
          paddingRight: 56,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 34px',
            borderRadius: 999,
            background: 'rgba(18, 18, 18, 0.72)',
            border: '2px solid rgba(255, 255, 255, 0.72)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.8)',
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: '0 0 12px rgba(255,255,255,0.9)',
            }}
          />
          <span
            style={{
              fontSize: 38,
              fontWeight: 700,
              color: '#F5F5F5',
              lineHeight: 1.1,
              letterSpacing: '0.02em',
            }}
          >
            মন ছোঁয়া কথা
          </span>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              color: '#E5E5E5',
              lineHeight: 1.20,
              textShadow: '0 8px 34px rgba(0,0,0,0.98), 0 0 14px rgba(0,0,0,0.9)',
            }}
          >
            তোমার কান্না কেউ দেখেনি,
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 116,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.14,
              textShadow:
                '0 10px 44px rgba(0,0,0,1), 0 0 28px rgba(255,255,255,0.22), 0 2px 6px rgba(0,0,0,0.95)',
            }}
          >
            তিনি দেখেছেন
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
