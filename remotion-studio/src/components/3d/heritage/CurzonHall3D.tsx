import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getFlagTexture,
  getGrassTexture,
  getPlasterTextures,
  getSkylineBuildingTexture,
  getWaterBumpTexture,
} from './heritageTextures';
import {
  getCurzonBrickTextures,
  getFlag1971Texture,
  getFoundationStoneTexture,
  getJaliTexture,
} from './curzonTextures';
import {
  EraMoodConfig,
  HeritagePerson3D,
  HeritagePersonAction,
  HeritagePersonHat,
  HeritagePersonOutfit,
  PalmTree3D,
} from './HeritageProps3D';

export const StylizedPerson3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  shirtColor?: string;
  pantsColor?: string;
  skinColor?: string;
  hairColor?: string;
  accentColor?: string;
  walkPhase?: number;
  t?: number;
  carryingBrick?: boolean;
  action?: HeritagePersonAction;
  outfit?: HeritagePersonOutfit;
  gender?: 'male' | 'female';
  hat?: boolean | HeritagePersonHat;
  masked?: boolean;
  headYaw?: number;
  headPitch?: number;
  scale?: number;
}> = ({
  position,
  rotationY = 0,
  shirtColor = '#ebe6dc',
  pantsColor = '#334155',
  skinColor,
  hairColor,
  accentColor,
  walkPhase = 0,
  t,
  carryingBrick = false,
  action = 'auto',
  outfit = 'casual',
  gender,
  hat = false,
  masked = false,
  headYaw = 0,
  headPitch = 0,
  scale = 1,
}) => {
  const hatMode: HeritagePersonHat =
    typeof hat === 'string' ? hat : hat ? 'colonial' : 'none';
  return (
    <HeritagePerson3D
      position={position}
      rotationY={rotationY}
      shirtColor={shirtColor}
      lowerColor={pantsColor}
      skinColor={skinColor}
      hairColor={hairColor}
      accentColor={accentColor}
      t={t !== undefined ? t : walkPhase / 5.4}
      walking={walkPhase > 0}
      carryingBricks={carryingBrick}
      action={action}
      outfit={outfit}
      gender={gender}
      hat={hatMode}
      masked={masked}
      headYaw={headYaw}
      headPitch={headPitch}
      scale={scale}
    />
  );
};

export const RoyalPalm3D: React.FC<{
  position: [number, number, number];
  height?: number;
  t?: number;
  seed?: number;
}> = ({ position, height = 7.0, t = 1.2, seed = 1 }) => (
  <PalmTree3D position={position} height={height} t={t} seed={seed} />
);

export type CurzonFlagEra = 'british' | 'pakistan' | 'bd1971' | 'bangladesh' | 'none';

/**
 * Creates a true 3D extruded red-brick wall pierced with an authentic
 * Indo-Saracenic horseshoe / cusped pointed Mughal arch opening.
 */
function createHorseshoeArchWallGeometry(
  wallW: number,
  wallH: number,
  archW: number,
  archH: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-wallW / 2, 0);
  shape.lineTo(wallW / 2, 0);
  shape.lineTo(wallW / 2, wallH);
  shape.lineTo(-wallW / 2, wallH);
  shape.closePath();

  const halfA = archW / 2;
  const springY = archH * 0.54;
  const pinch = halfA * 0.14; // classic Indo-Saracenic horseshoe inward curve near springline
  const hole = new THREE.Path();
  hole.moveTo(-halfA + pinch, 0);
  hole.lineTo(-halfA + pinch, springY * 0.85);
  hole.quadraticCurveTo(-halfA * 1.06, springY * 1.12, -halfA * 0.86, archH * 0.78);
  hole.quadraticCurveTo(-halfA * 0.45, archH * 0.96, 0, archH);
  hole.quadraticCurveTo(halfA * 0.45, archH * 0.96, halfA * 0.86, archH * 0.78);
  hole.quadraticCurveTo(halfA * 1.06, springY * 1.12, halfA - pinch, springY * 0.85);
  hole.lineTo(halfA - pinch, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curzon Hall signature Mughal Chhatri (open 4-pillar domed rooftop kiosk).
 */
export const CurzonChhatri3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  brickMat: THREE.MeshStandardMaterial;
  creamMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
}> = ({ position, scale = 1, brickMat, creamMat, goldMat }) => (
  <group position={position} scale={[scale, scale, scale]}>
    {/* Octagonal stepped base */}
    <mesh castShadow receiveShadow position={[0, 0.22, 0]} material={brickMat}>
      <cylinderGeometry args={[0.92, 1.0, 0.44, 8]} />
    </mesh>
    <mesh castShadow receiveShadow position={[0, 0.48, 0]} material={creamMat}>
      <cylinderGeometry args={[0.98, 0.98, 0.1, 8]} />
    </mesh>
    {/* 4 slender colonnette pillars */}
    {[
      [-0.54, -0.54],
      [0.54, -0.54],
      [-0.54, 0.54],
      [0.54, 0.54],
    ].map(([px, pz], i) => (
      <mesh key={`cp-${i}`} castShadow position={[px, 1.24, pz]} material={creamMat}>
        <cylinderGeometry args={[0.075, 0.095, 1.46, 10]} />
      </mesh>
    ))}
    {/* Overhanging sloped chhajja eaves */}
    <mesh castShadow receiveShadow position={[0, 1.98, 0]} material={brickMat}>
      <cylinderGeometry args={[0.96, 1.28, 0.22, 8]} />
    </mesh>
    {/* Scalloped cream cornice drum */}
    <mesh castShadow position={[0, 2.24, 0]} material={creamMat}>
      <cylinderGeometry args={[0.78, 0.86, 0.34, 12]} />
    </mesh>
    {/* Ribbed lotus dome */}
    <mesh castShadow position={[0, 2.52, 0]} material={brickMat}>
      <sphereGeometry args={[0.78, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
    </mesh>
    {/* Inverted lotus cap + golden finial */}
    <mesh castShadow position={[0, 3.3, 0]} material={creamMat}>
      <coneGeometry args={[0.2, 0.24, 10]} />
    </mesh>
    <mesh castShadow position={[0, 3.62, 0]} material={goldMat}>
      <cylinderGeometry args={[0.025, 0.045, 0.56, 8]} />
    </mesh>
    <mesh castShadow position={[0, 3.66, 0]} material={goldMat}>
      <sphereGeometry args={[0.08, 10, 10]} />
    </mesh>
  </group>
);

/**
 * Animated waving 3D flag supporting Union Jack, Pakistan, 1971 Bottala Map Flag, and Bangladesh.
 */
export const CurzonFlag3D: React.FC<{
  era: CurzonFlagEra;
  position: [number, number, number];
  t: number;
  poleHeight?: number;
  flagHeightFrac?: number; // 0..1 (1 = top of mast, 0.35 = lowered)
  scale?: number;
}> = ({ era, position, t, poleHeight = 5.6, flagHeightFrac = 1, scale = 1 }) => {
  const flagTex = useMemo(() => {
    if (era === 'none') return null;
    if (era === 'bd1971') return getFlag1971Texture();
    return getFlagTexture(era);
  }, [era]);

  const clothGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.25, 1.38, 16, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = Math.max(0, Math.min(1, (x + 1.125) / 2.25));
      const wave =
        Math.sin(u * 6.2 - t * 4.4) * 0.16 * Math.pow(u, 0.85) +
        Math.cos(u * 3.1 + y * 2.0 - t * 3.2) * 0.05 * u;
      pos.setZ(i, wave);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }, [t]);

  if (era === 'none' || !flagTex) return null;

  const clampedFrac = Math.max(0.22, Math.min(1, flagHeightFrac));
  const flagY = 1.0 + (poleHeight - 1.78) * clampedFrac;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh castShadow position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[0.055, 0.085, poleHeight, 10]} />
        <meshStandardMaterial color="#dedbd3" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, poleHeight + 0.1, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#e6b83c" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh castShadow geometry={clothGeo} position={[1.15, flagY, 0]}>
        <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} roughness={0.62} />
      </mesh>
    </group>
  );
};

/**
 * Iconic Bangladeshi Cycle-Rickshaw (3-wheel colorful hood canopy + puller) for modern Dhaka / DU campus.
 */
export const DhakaRickshaw3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  hoodColor?: string;
  scale?: number;
}> = ({ position, rotationY = 0, hoodColor = '#c81e3a', scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* Passenger seat chassis */}
    <mesh castShadow receiveShadow position={[-0.35, 0.72, 0]}>
      <boxGeometry args={[1.1, 0.56, 1.08]} />
      <meshStandardMaterial color="#1d4ed8" roughness={0.55} />
    </mesh>
    {/* Colorful painted art back panel */}
    <mesh castShadow position={[-0.91, 0.74, 0]}>
      <boxGeometry args={[0.06, 0.54, 1.04]} />
      <meshStandardMaterial color="#f59e0b" roughness={0.45} />
    </mesh>
    {/* Folded curved hood canopy */}
    <mesh castShadow position={[-0.45, 1.46, 0]}>
      <boxGeometry args={[1.05, 0.78, 1.12]} />
      <meshStandardMaterial color={hoodColor} roughness={0.65} />
    </mesh>
    {/* Canopy top yellow trim band */}
    <mesh position={[-0.45, 1.86, 0]}>
      <boxGeometry args={[1.08, 0.08, 1.14]} />
      <meshStandardMaterial color="#facc15" roughness={0.5} />
    </mesh>
    {/* Front bicycle frame & handlebar */}
    <mesh castShadow position={[0.65, 0.72, 0]} rotation={[0, 0, -0.3]}>
      <cylinderGeometry args={[0.035, 0.035, 1.05, 8]} />
      <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.4} />
    </mesh>
    <mesh castShadow position={[0.92, 1.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.028, 0.028, 0.66, 8]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
    </mesh>
    {/* Puller seated on saddle */}
    <group position={[0.45, 0.88, 0]}>
      <mesh castShadow position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.6, 10]} />
        <meshStandardMaterial color="#0f766e" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0.04, 0.86, 0]}>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial color="#c9956b" roughness={0.75} />
      </mesh>
    </group>
    {/* 3 slender bicycle wheels (1 front, 2 rear) */}
    {[
      [1.06, 0.36, 0],
      [-0.45, 0.38, 0.62],
      [-0.45, 0.38, -0.62],
    ].map(([wx, wy, wz], i) => (
      <mesh key={`rw-${i}`} castShadow position={[wx, wy, wz]}>
        <torusGeometry args={[0.34, 0.045, 8, 18]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

/**
 * Iconic Doel Chattar (দোয়েল চত্বর) Twin Magpie-Robin Sculpture Landmark next to Curzon Hall!
 */
export const DoelChattar3D: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={[scale, scale, scale]}>
    {/* Circular paved roundabout island */}
    <mesh receiveShadow position={[0, 0.14, 0]}>
      <cylinderGeometry args={[3.8, 4.1, 0.28, 28]} />
      <meshStandardMaterial color="#6a8c52" roughness={0.92} />
    </mesh>
    {/* Stepped white concrete pedestal */}
    <mesh castShadow receiveShadow position={[0, 0.65, 0]}>
      <cylinderGeometry args={[1.6, 2.0, 0.8, 16]} />
      <meshStandardMaterial color="#e8e6e0" roughness={0.7} />
    </mesh>
    {/* Twin stylized sweeping white Doel bird forms */}
    {[-0.42, 0.42].map((dx, i) => (
      <group key={`doel-${i}`} position={[dx, 1.4, 0]} rotation={[0, i === 0 ? 0.35 : -0.35, i === 0 ? 0.16 : -0.16]}>
        <mesh castShadow position={[0, 0.9, 0]}>
          <coneGeometry args={[0.42, 2.1, 10]} />
          <meshStandardMaterial color="#f5f5f2" roughness={0.45} />
        </mesh>
        <mesh castShadow position={[0, 2.1, 0.25]} rotation={[0.55, 0, 0]}>
          <coneGeometry args={[0.24, 1.35, 8]} />
          <meshStandardMaterial color="#1e242b" roughness={0.5} />
        </mesh>
      </group>
    ))}
  </group>
);

export interface CurzonHall3DProps {
  t: number;
  variant?: 'fresh' | 'aged' | 'construction';
  buildProgress?: number; // 0.35..1.0
  showScaffolding?: boolean;
  flagEra?: CurzonFlagEra;
  flagHeightFrac?: number;
  warmInteriorGlow?: boolean;
  showFrontGarden?: boolean;
  showRearPond?: boolean;
  showCampusContext?: boolean;
  skylineDensity?: number;
  mood: EraMoodConfig;
}

/**
 * Photoreal-Leaning True 3D Architectural Model of Curzon Hall, University of Dhaka:
 * - Symmetrical crimson-brick Indo-Saracenic facade with central portico & two flanking wings
 * - True extruded horseshoe & pointed cusped Mughal arches
 * - Intricate jali balustrade screens & overhanging chhajja eaves with carved brackets
 * - Central ribbed cupola dome + 6 flanking & wing rooftop chhatris
 * - Embedded 1904 foundation stone beside central doorway
 * - Lush front botanical garden lawn & rear Curzon Hall botanical pond with stone ghat
 */
export const CurzonHall3D: React.FC<CurzonHall3DProps> = ({
  t,
  variant = 'fresh',
  buildProgress = 1.0,
  showScaffolding = false,
  flagEra = 'bangladesh',
  flagHeightFrac = 1.0,
  warmInteriorGlow = false,
  showFrontGarden = true,
  showRearPond = false,
  showCampusContext = false,
  skylineDensity = 0.85,
  mood,
}) => {
  const brickTex = useMemo(() => getCurzonBrickTextures(variant, 3, 2), [variant]);
  const brickSmall = useMemo(() => getCurzonBrickTextures(variant, 1.6, 1.4), [variant]);
  const plasterTex = useMemo(
    () => getPlasterTextures(variant === 'aged' ? 'weathered' : 'cream', 2, 2),
    [variant]
  );
  const jaliTex = useMemo(() => getJaliTexture(2, 1), []);
  const stoneTex = useMemo(() => getFoundationStoneTexture(), []);
  const grassTex = useMemo(() => getGrassTexture(20, 20, mood.mutedGrass), [mood.mutedGrass]);
  const waterBump = useMemo(() => getWaterBumpTexture(12, 10), []);

  const brickMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: brickTex.map,
        bumpMap: brickTex.bumpMap,
        bumpScale: 0.06,
        roughness: 0.86,
        metalness: 0.04,
      }),
    [brickTex]
  );

  const brickSmallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: brickSmall.map,
        bumpMap: brickSmall.bumpMap,
        bumpScale: 0.05,
        roughness: 0.85,
      }),
    [brickSmall]
  );

  const creamMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: plasterTex.map,
        bumpMap: plasterTex.bumpMap,
        bumpScale: 0.03,
        color: '#f2e8d8',
        roughness: 0.72,
      }),
    [plasterTex]
  );

  const jaliMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: jaliTex.map,
        bumpMap: jaliTex.bumpMap,
        bumpScale: 0.07,
        roughness: 0.78,
      }),
    [jaliTex]
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e5b94c',
        metalness: 0.76,
        roughness: 0.26,
      }),
    []
  );

  const darkVoidMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: warmInteriorGlow ? '#2b1b12' : '#18100c',
        emissive: warmInteriorGlow ? '#b5671a' : '#000000',
        emissiveIntensity: warmInteriorGlow ? 0.22 : 0,
        roughness: 0.92,
      }),
    [warmInteriorGlow]
  );

  // Extruded architectural horseshoe arch geometries
  const centralMainArchGeo = useMemo(
    () => createHorseshoeArchWallGeometry(3.2, 4.1, 2.25, 3.35, 0.72),
    []
  );
  const centralSideArchGeo = useMemo(
    () => createHorseshoeArchWallGeometry(2.2, 4.1, 1.48, 3.05, 0.68),
    []
  );
  const wingArchGeo = useMemo(
    () => createHorseshoeArchWallGeometry(2.05, 3.7, 1.38, 2.85, 0.56),
    []
  );
  const upperArchGeo = useMemo(
    () => createHorseshoeArchWallGeometry(2.05, 3.55, 1.34, 2.65, 0.52),
    []
  );

  // Distant modern Dhaka skyline towers
  const skylineBuildings = useMemo(() => {
    const items: Array<{ x: number; z: number; w: number; h: number; d: number; col: string }> = [];
    const palette = ['#c9b5a0', '#b88f76', '#d6d0c4', '#9ea9b2', '#c7a48a', '#b8b4ad'];
    for (let i = 0; i < 34; i++) {
      const x = -56 + (i / 33) * 112 + Math.sin(i * 4.1) * 1.6;
      const z = -34 - (i % 4) * 6.5;
      const h = 7.0 + ((i * 17) % 13) * 1.15;
      const w = 2.9 + (i % 3) * 1.2;
      const d = 2.8 + ((i + 1) % 3) * 1.0;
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

  const showUpperFloor = buildProgress > 0.52;
  const showDomes = buildProgress > 0.82;
  const upperScaleY = Math.max(0.01, Math.min(1, (buildProgress - 0.45) / 0.38));
  const visibleSkyline = Math.round(skylineBuildings.length * skylineDensity);

  return (
    <group>
      {/* Vast Grounds Plane */}
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[170, 170]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* Main Curzon Hall Building Complex centered at (0, 0, -2.5) */}
      <group position={[0, 0, -2.5]}>
        {/* Raised Stone Plinth Platform & Grand Front Steps */}
        <mesh castShadow receiveShadow position={[0, 0.35, 0]} material={creamMat}>
          <boxGeometry args={[25.8, 0.7, 9.6]} />
        </mesh>
        {[0, 1, 2].map((st) => (
          <mesh
            key={`step-${st}`}
            castShadow
            receiveShadow
            position={[0, 0.58 - st * 0.2, 5.15 + st * 0.45]}
            material={creamMat}
          >
            <boxGeometry args={[7.4 + st * 0.5, 0.22, 0.5]} />
          </mesh>
        ))}

        {/* === GROUND FLOOR: CENTRAL GRAND PORTICO (3 Horseshoe Arch Bays) === */}
        <group position={[0, 0.7, 0]}>
          {/* Dark shaded recessed inner hall wall */}
          <mesh position={[0, 2.05, 0.6]} material={darkVoidMat}>
            <boxGeometry args={[7.8, 4.0, 6.2]} />
          </mesh>
          {/* Central wide horseshoe arch bay */}
          <mesh castShadow receiveShadow geometry={centralMainArchGeo} position={[0, 0, 4.35]} material={brickSmallMat} />
          {/* Left & right flanking portico arches */}
          <mesh castShadow receiveShadow geometry={centralSideArchGeo} position={[-2.7, 0, 4.35]} material={brickSmallMat} />
          <mesh castShadow receiveShadow geometry={centralSideArchGeo} position={[2.7, 0, 4.35]} material={brickSmallMat} />
          {/* Portico side return walls */}
          {[-3.82, 3.82].map((sx, i) => (
            <mesh key={`pr-${i}`} castShadow receiveShadow position={[sx, 2.05, 3.4]} material={brickMat}>
              <boxGeometry args={[0.58, 4.1, 2.2]} />
            </mesh>
          ))}
          {/* Fluted white sandstone decorative colonnettes framing portico */}
          {[-3.82, -1.62, 1.62, 3.82].map((cx, i) => (
            <mesh key={`col-${i}`} castShadow position={[cx, 2.05, 4.74]} material={creamMat}>
              <cylinderGeometry args={[0.14, 0.16, 4.05, 10]} />
            </mesh>
          ))}
          {/* Authentic 1904 Foundation Stone mounted beside main entrance */}
          <mesh castShadow position={[1.95, 1.38, 4.73]}>
            <boxGeometry args={[0.76, 0.48, 0.08]} />
            <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.02} roughness={0.45} />
          </mesh>

          {/* Rear veranda horseshoe arches for lakeside pond view (Cue 11!) */}
          <mesh castShadow receiveShadow geometry={centralMainArchGeo} position={[0, 0, -3.25]} material={brickSmallMat} />
          <mesh castShadow receiveShadow geometry={centralSideArchGeo} position={[-2.7, 0, -3.25]} material={brickSmallMat} />
          <mesh castShadow receiveShadow geometry={centralSideArchGeo} position={[2.7, 0, -3.25]} material={brickSmallMat} />
          {/* === GROUND FLOOR: LEFT & RIGHT SYMMETRICAL WINGS (4 Arches each!) === */}
          {[-1, 1].map((side) => (
            <group key={`gw-${side}`}>
              {/* Shaded recessed wing interior backing */}
              <mesh position={[side * 8.1, 1.85, -0.1]} material={darkVoidMat}>
                <boxGeometry args={[8.4, 3.6, 5.2]} />
              </mesh>
              {/* Rear veranda horseshoe arch bays along wing back */}
              {[0, 1, 2, 3].map((b) => {
                const bx = side * (4.95 + b * 2.05);
                return (
                  <mesh
                    key={`rwa-${side}-${b}`}
                    castShadow
                    receiveShadow
                    geometry={wingArchGeo}
                    position={[bx, 0, -3.05]}
                    material={brickSmallMat}
                  />
                );
              })}
              {/* 4 repeating horseshoe veranda arch bays along wing front */}
              {[0, 1, 2, 3].map((b) => {
                const bx = side * (4.95 + b * 2.05);
                return (
                  <mesh
                    key={`wa-${side}-${b}`}
                    castShadow
                    receiveShadow
                    geometry={wingArchGeo}
                    position={[bx, 0, 3.05]}
                    material={brickSmallMat}
                  />
                );
              })}
              {/* Projecting corner end-pavilion bay */}
              <mesh castShadow receiveShadow position={[side * 12.15, 1.85, 0.2]} material={brickMat}>
                <boxGeometry args={[1.35, 3.7, 6.8]} />
              </mesh>
            </group>
          ))}

          {/* Continuous cream sandstone stringcourse cornice + overhanging chhajja eaves between floors */}
          <mesh castShadow receiveShadow position={[0, 4.18, 4.55]} material={creamMat}>
            <boxGeometry args={[8.4, 0.24, 1.1]} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 3.82, 3.25]} material={creamMat}>
            <boxGeometry args={[25.6, 0.22, 0.95]} />
          </mesh>
        </group>

        {/* === FIRST (UPPER) FLOOR: CENTRAL HALL + JALI GALLERY + WINGS === */}
        {showUpperFloor && (
          <group position={[0, 4.82, 0]} scale={[1, upperScaleY, 1]}>
            {/* Upper Central Grand Facade */}
            <mesh position={[0, 1.85, 0.6]} material={darkVoidMat}>
              <boxGeometry args={[7.6, 3.65, 6.0]} />
            </mesh>
            <mesh castShadow receiveShadow geometry={centralMainArchGeo} position={[0, 0, 4.28]} scale={[1, 0.92, 0.9]} material={brickSmallMat} />
            <mesh castShadow receiveShadow geometry={centralSideArchGeo} position={[-2.7, 0, 4.28]} scale={[1, 0.92, 0.9]} material={brickSmallMat} />
            <mesh castShadow receiveShadow geometry={centralSideArchGeo} position={[2.7, 0, 4.28]} scale={[1, 0.92, 0.9]} material={brickSmallMat} />

            {/* Intricate Carved Jali Lattice Balustrades across Central Upper Balcony */}
            {[-2.7, 0, 2.7].map((jx, i) => (
              <mesh key={`cj-${i}`} castShadow position={[jx, 0.55, 4.66]} material={jaliMat}>
                <boxGeometry args={[i === 1 ? 2.18 : 1.42, 0.96, 0.12]} />
              </mesh>
            ))}

            {/* Upper Left & Right Flanking Wings + Jali Screens */}
            {[-1, 1].map((side) => (
              <group key={`uw-${side}`}>
                <mesh position={[side * 8.1, 1.75, -0.1]} material={darkVoidMat}>
                  <boxGeometry args={[8.4, 3.45, 5.5]} />
                </mesh>
                <mesh castShadow receiveShadow position={[side * 8.1, 1.78, -3.1]} material={brickMat}>
                  <boxGeometry args={[8.8, 3.55, 0.6]} />
                </mesh>
                {[0, 1, 2, 3].map((b) => {
                  const bx = side * (4.95 + b * 2.05);
                  return (
                    <group key={`uwa-${side}-${b}`}>
                      <mesh
                        castShadow
                        receiveShadow
                        geometry={upperArchGeo}
                        position={[bx, 0, 3.02]}
                        material={brickSmallMat}
                      />
                      {/* Carved jali balcony screen at base of each upper arch */}
                      <mesh castShadow position={[bx, 0.46, 3.3]} material={jaliMat}>
                        <boxGeometry args={[1.34, 0.82, 0.1]} />
                      </mesh>
                    </group>
                  );
                })}
                {/* Wing corner projecting tower */}
                <mesh castShadow receiveShadow position={[side * 12.15, 1.78, 0.2]} material={brickMat}>
                  <boxGeometry args={[1.35, 3.55, 6.8]} />
                </mesh>
              </group>
            ))}

            {/* Upper Overhanging Chhajja Eaves + Sculpted Brackets + Roof Slab */}
            <mesh castShadow receiveShadow position={[0, 3.85, 0.6]} material={brickMat}>
              <boxGeometry args={[8.5, 0.38, 8.6]} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, 3.68, 4.9]} rotation={[0.25, 0, 0]} material={creamMat}>
              <boxGeometry args={[8.8, 0.14, 0.85]} />
            </mesh>
            {/* Sculpted sandstone eave brackets under central chhajja */}
            {Array.from({ length: 9 }).map((_, i) => (
              <mesh key={`br-${i}`} castShadow position={[-3.6 + i * 0.9, 3.48, 4.65]} material={creamMat}>
                <boxGeometry args={[0.14, 0.34, 0.42]} />
              </mesh>
            ))}

            {/* Wing Roofs + Decorative Merlon Parapet */}
            <mesh castShadow receiveShadow position={[0, 3.62, -0.05]} material={brickMat}>
              <boxGeometry args={[25.4, 0.3, 6.6]} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, 3.92, 3.22]} material={creamMat}>
              <boxGeometry args={[25.6, 0.24, 0.36]} />
            </mesh>
            {/* Rear parapet for aerial views */}
            <mesh castShadow receiveShadow position={[0, 3.92, -3.28]} material={creamMat}>
              <boxGeometry args={[25.6, 0.24, 0.36]} />
            </mesh>
          </group>
        )}

        {/* === ROOFTOP CROWNING CENTRAL DOME & SIGNATURE CHHATRIS === */}
        {showDomes && (
          <group position={[0, 8.85, 0]}>
            {/* Grand Central Pavilion Raised Pediment & Octagonal Drum */}
            <mesh castShadow receiveShadow position={[0, 0.55, 1.2]} material={brickMat}>
              <boxGeometry args={[6.4, 1.1, 6.4]} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, 1.18, 1.2]} material={creamMat}>
              <boxGeometry args={[6.7, 0.2, 6.7]} />
            </mesh>
            {/* Central Grand Mughal Cupola Dome */}
            <mesh castShadow position={[0, 1.72, 1.2]} material={creamMat}>
              <cylinderGeometry args={[2.05, 2.2, 1.0, 12]} />
            </mesh>
            <mesh castShadow position={[0, 2.25, 1.2]} material={brickMat}>
              <sphereGeometry args={[2.02, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            </mesh>
            {/* Cream ribs/band & golden lotus finial on main dome */}
            <mesh castShadow position={[0, 4.28, 1.2]} material={creamMat}>
              <coneGeometry args={[0.38, 0.44, 12]} />
            </mesh>
            <mesh castShadow position={[0, 4.82, 1.2]} material={goldMat}>
              <cylinderGeometry args={[0.04, 0.07, 1.0, 10]} />
            </mesh>
            <mesh castShadow position={[0, 4.92, 1.2]} material={goldMat}>
              <sphereGeometry args={[0.14, 12, 12]} />
            </mesh>

            {/* 4 Corner Chhatris around Central Pavilion (Curzon Hall's signature!) */}
            <CurzonChhatri3D position={[-2.9, 0.1, 3.85]} scale={0.92} brickMat={brickMat} creamMat={creamMat} goldMat={goldMat} />
            <CurzonChhatri3D position={[2.9, 0.1, 3.85]} scale={0.92} brickMat={brickMat} creamMat={creamMat} goldMat={goldMat} />
            <CurzonChhatri3D position={[-2.9, 0.1, -1.4]} scale={0.84} brickMat={brickMat} creamMat={creamMat} goldMat={goldMat} />
            <CurzonChhatri3D position={[2.9, 0.1, -1.4]} scale={0.84} brickMat={brickMat} creamMat={creamMat} goldMat={goldMat} />

            {/* 2 Outer Wing End Chhatris (left & right corners) */}
            <CurzonChhatri3D position={[-11.8, -0.25, 2.0]} scale={1.0} brickMat={brickMat} creamMat={creamMat} goldMat={goldMat} />
            <CurzonChhatri3D position={[11.8, -0.25, 2.0]} scale={1.0} brickMat={brickMat} creamMat={creamMat} goldMat={goldMat} />
          </group>
        )}

        {/* Era Flag Mast mounted prominently on front lawn / central axis */}
        <CurzonFlag3D
          era={flagEra}
          position={[5.4, 0, 7.2]}
          t={t}
          poleHeight={7.6}
          flagHeightFrac={flagHeightFrac}
          scale={1.05}
        />

        {/* Multi-Tier Bamboo / Timber Scaffolding for Cue 5 Construction */}
        {showScaffolding && (
          <group position={[0, 0, 5.25]}>
            {[-9.8, -6.4, -3.2, 0, 3.2, 6.4, 9.8].map((sx, i) => (
              <mesh key={`scv-${i}`} castShadow position={[sx, 4.4, 0]}>
                <cylinderGeometry args={[0.075, 0.085, 8.8, 6]} />
                <meshStandardMaterial color="#7b5a34" roughness={0.92} />
              </mesh>
            ))}
            {[2.2, 4.5, 6.8].map((sy, i) => (
              <group key={`sch-${i}`}>
                <mesh castShadow position={[0, sy, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.06, 0.06, 20.6, 6]} />
                  <meshStandardMaterial color="#8c683d" roughness={0.92} />
                </mesh>
                <mesh castShadow receiveShadow position={[0, sy + 0.08, -0.35]}>
                  <boxGeometry args={[20.2, 0.1, 0.72]} />
                  <meshStandardMaterial color="#a68152" roughness={0.9} />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>

      {/* === FRONT LUSH BOTANICAL GARDEN LAWN, GRAVEL PATHS & FLOWERBEDS === */}
      {showFrontGarden && (
        <group position={[0, 0.02, 7.6]}>
          {/* Main Central Red-Brick / Sandstone Approach Walkway */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.4]}>
            <planeGeometry args={[4.8, 12.2]} />
            <meshStandardMaterial color="#cbb394" roughness={0.92} />
          </mesh>
          {/* Cross Courtyard Promenade */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -2.0]}>
            <planeGeometry args={[28, 3.2]} />
            <meshStandardMaterial color="#d2be9f" roughness={0.92} />
          </mesh>
          {/* Symmetrical Ornamental Flowerbeds (red/marigold hibiscus & clipped boxwood hedges) */}
          {[-6.6, 6.6].map((fx, i) => (
            <group key={`fb-${i}`} position={[fx, 0, 2.2]}>
              <mesh receiveShadow position={[0, 0.12, 0]}>
                <boxGeometry args={[6.8, 0.24, 4.2]} />
                <meshStandardMaterial color="#9e4835" roughness={0.88} />
              </mesh>
              <mesh receiveShadow position={[0, 0.26, 0]}>
                <boxGeometry args={[6.4, 0.14, 3.8]} />
                <meshStandardMaterial color="#386632" roughness={0.95} />
              </mesh>
              {/* Colorful botanical blooms */}
              {[-2.1, -0.7, 0.7, 2.1].map((bx, j) => (
                <group key={`bl-${j}`}>
                  <mesh castShadow position={[bx, 0.48, -0.9]}>
                    <sphereGeometry args={[0.38, 10, 8]} />
                    <meshStandardMaterial color={j % 2 === 0 ? '#e11d48' : '#f59e0b'} roughness={0.78} />
                  </mesh>
                  <mesh castShadow position={[bx, 0.46, 0.9]}>
                    <sphereGeometry args={[0.36, 10, 8]} />
                    <meshStandardMaterial color={j % 2 === 0 ? '#facc15' : '#ec4899'} roughness={0.78} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* === REAR BOTANICAL GARDEN & REFLECTING CURZON HALL POND (Cues 11 & 23!) === */}
      {showRearPond && (
        <group position={[0, -0.18, -15.8]}>
          {/* Stone pond retaining embankment */}
          <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
            <boxGeometry args={[18.8, 0.6, 11.4]} />
            <meshStandardMaterial color="#9c8b78" roughness={0.88} />
          </mesh>
          {/* Shimmering dark-teal botanical pond water */}
          <mesh receiveShadow position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[17.2, 9.8]} />
            <meshStandardMaterial
              color="#225f6d"
              roughness={0.14}
              metalness={0.42}
              bumpMap={waterBump}
              bumpScale={0.04}
            />
          </mesh>
          {/* Stone ghat steps descending into pond */}
          {[0, 1, 2, 3].map((s) => (
            <mesh key={`pg-${s}`} castShadow receiveShadow position={[0, 0.56 - s * 0.1, 4.9 - s * 0.42]}>
              <boxGeometry args={[4.4, 0.14, 0.5]} />
              <meshStandardMaterial color="#b4a38f" roughness={0.86} />
            </mesh>
          ))}
          {/* Floating water-lily pads & shimmer lines */}
          {[-5.2, -2.6, 2.8, 5.4].map((lx, i) => (
            <mesh key={`lp-${i}`} position={[lx, 0.45, -1.8 + (i % 2) * 3.2]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.45, 12]} />
              <meshStandardMaterial color="#2f7d44" roughness={0.75} />
            </mesh>
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <mesh
              key={`ps-${i}`}
              position={[Math.sin(i * 2.1 + t * 0.5) * 6.5, 0.45, -3.5 + (i % 5) * 1.6]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[1.5, 0.08]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {/* === FRONT STREET / CAMPUS AVENUE & DOEL CHATTAR (Aerials & Street Scenes) === */}
      <group position={[0, 0.02, 16.2]}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[120, 5.4]} />
          <meshStandardMaterial color={skylineDensity > 0.35 ? '#484d54' : '#8f7d67'} roughness={0.9} />
        </mesh>
        {skylineDensity > 0.45 &&
          Array.from({ length: 20 }).map((_, i) => (
            <mesh key={`rd-${i}`} position={[-38 + i * 4, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.9, 0.16]} />
              <meshStandardMaterial color="#ece5cd" roughness={0.8} />
            </mesh>
          ))}
      </group>

      {showCampusContext && <DoelChattar3D position={[-15.5, 0, 16.2]} scale={1.15} />}

      {/* Distant Modern Dhaka Skyline Blocks */}
      {visibleSkyline > 0 && (
        <group>
          {skylineBuildings.slice(0, visibleSkyline).map((b, i) => {
            const hh = b.h * (0.45 + 0.55 * skylineDensity);
            return (
              <mesh key={`csky-${i}`} position={[b.x, hh / 2, b.z]}>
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
