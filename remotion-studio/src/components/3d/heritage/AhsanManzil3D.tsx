import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  HeritageEra,
  getFlagTexture,
  getGrassTexture,
  getPlasterTextures,
  getSkylineBuildingTexture,
  getWaterBumpTexture,
} from './heritageTextures';
import {
  PinkPalaceCondition,
  getAhsanCeramicTileTexture,
  getFrenchFlagTexture,
  getPinkPalaceTextures,
} from './ahsanTextures';
import { EraMoodConfig } from './HeritageProps3D';

export type AhsanFlagType = HeritageEra | 'french' | 'none';

/**
 * Extruded classical Indo-Saracenic semicircular/pointed arch facade bay for Ahsan Manzil.
 */
function createPalaceArchGeo(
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
  const springY = archH * 0.62;
  const hole = new THREE.Path();
  hole.moveTo(-halfA, 0);
  hole.lineTo(-halfA, springY);
  hole.absarc(0, springY, halfA, Math.PI, 0, true);
  hole.lineTo(halfA, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Iconic Kumud-Koli (Lotus-Bud) Dome profile via LatheGeometry (added after 1888 cyclone!).
 */
function createLotusBudDomeGeo(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(2.45, 0.0),
    new THREE.Vector2(2.58, 0.45),
    new THREE.Vector2(2.62, 1.05),
    new THREE.Vector2(2.42, 1.75),
    new THREE.Vector2(1.98, 2.52),
    new THREE.Vector2(1.36, 3.25),
    new THREE.Vector2(0.76, 3.88),
    new THREE.Vector2(0.32, 4.35),
    new THREE.Vector2(0.08, 4.65),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Waving 3D flag supporting Mughal, French Trading Co., British Union Jack, Pakistan, and Bangladesh.
 */
export const AhsanFlag3D: React.FC<{
  era: AhsanFlagType;
  position: [number, number, number];
  t: number;
  poleHeight?: number;
  scale?: number;
}> = ({ era, position, t, poleHeight = 6.4, scale = 1 }) => {
  const flagTex = useMemo(() => {
    if (era === 'none') return null;
    if (era === 'french') return getFrenchFlagTexture();
    return getFlagTexture(era);
  }, [era]);

  const clothGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.3, 1.4, 16, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = Math.max(0, Math.min(1, (x + 1.15) / 2.3));
      const wave =
        Math.sin(u * 6.0 - t * 4.3) * 0.15 * Math.pow(u, 0.85) +
        Math.cos(u * 3.0 + y * 2.0 - t * 3.1) * 0.045 * u;
      pos.setZ(i, wave);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }, [t]);

  if (era === 'none' || !flagTex) return null;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh castShadow position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[0.055, 0.085, poleHeight, 10]} />
        <meshStandardMaterial color="#e2dfd7" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, poleHeight + 0.1, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh castShadow geometry={clothGeo} position={[1.18, poleHeight - 0.78, 0]}>
        <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} roughness={0.62} />
      </mesh>
    </group>
  );
};

/**
 * Iconic Double-Deck Sadarghat Passenger River Launch (সদরঘাটের লঞ্চ) on the Buriganga!
 */
export const SadarghatLaunch3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  scale?: number;
  stripeColor?: string;
}> = ({ position, rotationY = 0, t, scale = 1, stripeColor = '#1d4ed8' }) => {
  const bob = Math.sin(t * 2.0 + position[0] * 0.4) * 0.07;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Hull */}
      <mesh castShadow receiveShadow position={[0, 0.38, 0]}>
        <boxGeometry args={[7.2, 0.76, 2.2]} />
        <meshStandardMaterial color="#1f2937" roughness={0.6} />
      </mesh>
      {/* Lower Deck White Cabin */}
      <mesh castShadow receiveShadow position={[-0.1, 1.15, 0]}>
        <boxGeometry args={[6.4, 0.85, 2.05]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
      </mesh>
      {/* Colored Band Stripe */}
      <mesh position={[-0.1, 0.96, 1.04]}>
        <boxGeometry args={[6.3, 0.22, 0.02]} />
        <meshStandardMaterial color={stripeColor} roughness={0.45} />
      </mesh>
      <mesh position={[-0.1, 0.96, -1.04]}>
        <boxGeometry args={[6.3, 0.22, 0.02]} />
        <meshStandardMaterial color={stripeColor} roughness={0.45} />
      </mesh>
      {/* Upper Deck Passenger Cabin */}
      <mesh castShadow receiveShadow position={[-0.25, 1.98, 0]}>
        <boxGeometry args={[5.4, 0.78, 1.92]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
      </mesh>
      {/* Bridge Wheelhouse & Funnel */}
      <mesh castShadow position={[1.4, 2.65, 0]}>
        <boxGeometry args={[1.4, 0.62, 1.35]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
      <mesh castShadow position={[-1.6, 2.75, 0]}>
        <cylinderGeometry args={[0.24, 0.28, 0.85, 10]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
    </group>
  );
};

/**
 * Traditional Bengali Mughal-era Wooden Sailboat (পালতোলা নৌকা) with billowing cream sail!
 */
export const Sailboat3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  scale?: number;
  sailColor?: string;
}> = ({ position, rotationY = 0, t, scale = 1, sailColor = '#f4ebd6' }) => {
  const rock = Math.sin(t * 2.1 + position[0] * 0.5) * 0.05;
  return (
    <group position={[position[0], position[1] + Math.abs(rock) * 0.35, position[2]]} rotation={[rock, rotationY, rock * 0.5]} scale={[scale, scale, scale]}>
      {/* Curved wooden boat hull */}
      <mesh castShadow receiveShadow position={[0, 0.28, 0]}>
        <boxGeometry args={[4.4, 0.52, 1.25]} />
        <meshStandardMaterial color="#5c3a22" roughness={0.86} />
      </mesh>
      <mesh castShadow position={[2.45, 0.45, 0]} rotation={[0, 0, 0.45]}>
        <boxGeometry args={[0.95, 0.36, 0.82]} />
        <meshStandardMaterial color="#4a2e1a" roughness={0.86} />
      </mesh>
      <mesh castShadow position={[-2.45, 0.45, 0]} rotation={[0, 0, -0.45]}>
        <boxGeometry args={[0.95, 0.36, 0.82]} />
        <meshStandardMaterial color="#4a2e1a" roughness={0.86} />
      </mesh>
      {/* Bamboo roof awning (ছই) */}
      <mesh castShadow position={[-0.65, 0.78, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.58, 0.58, 1.7, 12, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#9e7b52" roughness={0.9} />
      </mesh>
      {/* Tall Mast & Billowing Cream Cloth Sail */}
      <mesh castShadow position={[0.7, 2.25, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 3.8, 8]} />
        <meshStandardMaterial color="#6e4b2e" roughness={0.88} />
      </mesh>
      <mesh castShadow position={[0.7, 2.45, 0.14]} rotation={[0, 0.12, 0]}>
        <boxGeometry args={[1.95, 2.35, 0.08]} />
        <meshStandardMaterial color={sailColor} roughness={0.78} />
      </mesh>
    </group>
  );
};

export interface AhsanManzil3DProps {
  t: number;
  condition?: PinkPalaceCondition;
  showLotusDome?: boolean;
  domeRiseFrac?: number; // 0..1 (for Cue 12 dome rising!)
  buildProgress?: number; // 0.3..1.0
  showScaffolding?: boolean;
  showAndarmahal?: boolean;
  andarmahalRuined?: boolean;
  showVinesAndRubble?: boolean;
  showSlumShanties?: boolean;
  warmLights?: boolean;
  flagEra?: AhsanFlagType;
  riverZ?: number;
  skylineDensity?: number;
  mood: EraMoodConfig;
}

/**
 * Photoreal-Leaning True 3D Architectural Model of AHSAN MANZIL (The Pink Palace on the Buriganga):
 * - Luminous pink stucco 2-story symmetrical Rangmahal facade (~26m wide) + Western Andarmahal wing
 * - Grand monumental double-flight front ceremonial staircase facing Buriganga River
 * - Triple-arched grand central portico + repeating classical arched veranda colonnades on both wings
 * - Signature post-1888 ribbed Kumud-Koli (Lotus-Bud) central dome on octagonal clerestory drum
 * - Lush front palace lawn, stone Buriganga embankment, river ghat & shimmering Buriganga water
 * - Supports pristine, faded, cyclone-damaged, slum-occupied (clotheslines + shanties), overgrown ruin, and restoration states!
 */
export const AhsanManzil3D: React.FC<AhsanManzil3DProps> = ({
  t,
  condition = 'pristine',
  showLotusDome = true,
  domeRiseFrac = 1.0,
  buildProgress = 1.0,
  showScaffolding = false,
  showAndarmahal = true,
  andarmahalRuined = false,
  showVinesAndRubble = false,
  showSlumShanties = false,
  warmLights = false,
  flagEra = 'bangladesh',
  riverZ = 25.0,
  skylineDensity = 0.85,
  mood,
}) => {
  const pinkTex = useMemo(() => getPinkPalaceTextures(condition, 3, 2), [condition]);
  const pinkSmall = useMemo(() => getPinkPalaceTextures(condition, 1.5, 1.5), [condition]);
  const whiteTex = useMemo(
    () => getPlasterTextures(condition === 'slum_ruin' ? 'weathered' : 'cream', 2, 2),
    [condition]
  );
  const tileTex = useMemo(() => getAhsanCeramicTileTexture(8, 3), []);
  const grassTex = useMemo(() => getGrassTexture(18, 18, mood.mutedGrass || condition === 'slum_ruin'), [mood.mutedGrass, condition]);
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);

  const pinkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: pinkTex.map,
        bumpMap: pinkTex.bumpMap,
        bumpScale: 0.055,
        roughness: condition === 'pristine' ? 0.76 : 0.9,
      }),
    [pinkTex, condition]
  );

  const pinkSmallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: pinkSmall.map,
        bumpMap: pinkSmall.bumpMap,
        bumpScale: 0.045,
        roughness: condition === 'pristine' ? 0.75 : 0.89,
      }),
    [pinkSmall, condition]
  );

  const whiteTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: whiteTex.map,
        color: condition === 'slum_ruin' ? '#c5bcb0' : '#faf6ef',
        roughness: 0.68,
      }),
    [whiteTex, condition]
  );

  const greenShutterMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: condition === 'slum_ruin' ? '#2c4033' : '#1b5e3d',
        roughness: 0.72,
      }),
    [condition]
  );

  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.78, roughness: 0.24 }),
    []
  );

  const innerShadeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: warmLights ? '#5c3c16' : '#1b1114',
        emissive: warmLights ? '#f59e0b' : '#000000',
        emissiveIntensity: warmLights ? 0.75 : 0,
        roughness: 0.88,
      }),
    [warmLights]
  );

  const porticoArchGeo = useMemo(() => createPalaceArchGeo(2.35, 3.85, 1.55, 3.05, 0.6), []);
  const wingArchGeo = useMemo(() => createPalaceArchGeo(2.05, 3.65, 1.36, 2.8, 0.52), []);
  const lotusDomeGeo = useMemo(() => createLotusBudDomeGeo(), []);

  // Old Dhaka dense rooftops behind Ahsan Manzil
  const skylineBuildings = useMemo(() => {
    const items: Array<{ x: number; z: number; w: number; h: number; d: number; col: string }> = [];
    const palette = ['#c9b5a0', '#b88f76', '#d6d0c4', '#a4adb5', '#c8a68c', '#b7b0a6'];
    for (let i = 0; i < 36; i++) {
      const x = -56 + (i / 35) * 112 + Math.sin(i * 3.9) * 1.6;
      const z = -26 - (i % 4) * 5.8;
      const h = 5.5 + ((i * 17) % 10) * 0.95;
      const w = 3.2 + (i % 3) * 1.2;
      const d = 2.8 + ((i + 1) % 3) * 1.0;
      items.push({ x, z, w, h, d, col: palette[i % palette.length] });
    }
    return items;
  }, []);

  const skylineTextures = useMemo(() => {
    const map = new Map<string, THREE.CanvasTexture>();
    for (const col of ['#c9b5a0', '#b88f76', '#d6d0c4', '#a4adb5', '#c8a68c', '#b7b0a6']) {
      map.set(col, getSkylineBuildingTexture(col));
    }
    return map;
  }, []);

  const bankZ = riverZ - 10.5;
  const grassLen = bankZ + 70;
  const grassCenterZ = (-70 + bankZ) / 2;
  const showUpper = buildProgress > 0.5;
  const upperScaleY = Math.max(0.01, Math.min(1, (buildProgress - 0.45) / 0.38));
  const visibleSkyline = Math.round(skylineBuildings.length * skylineDensity);

  return (
    <group>
      {/* Vast Lawn Ground Plane cleanly clipped at Buriganga stone embankment (never covers river!) */}
      <mesh receiveShadow position={[0, -0.02, grassCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[170, grassLen]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* === BURIGANGA RIVER EMBANKMENT, GHAT STEPS & SHIMMERING WATER === */}
      <group position={[0, -0.32, riverZ]}>
        {/* Stone retaining wall */}
        <mesh castShadow receiveShadow position={[0, 0.28, -10.5]}>
          <boxGeometry args={[140, 0.85, 0.95]} />
          <meshStandardMaterial color="#a69582" roughness={0.88} />
        </mesh>
        {/* Stepped Ceremonial Palace River Ghat */}
        <group position={[0, 0.2, -9.5]}>
          {[0, 1, 2, 3].map((st) => (
            <mesh key={`gh-${st}`} castShadow receiveShadow position={[0, 0.24 - st * 0.12, st * 0.55]}>
              <boxGeometry args={[9.2, 0.16, 0.68]} />
              <meshStandardMaterial color="#b8a894" roughness={0.86} />
            </mesh>
          ))}
        </group>
        {/* Shimmering Buriganga Water */}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[170, 22]} />
          <meshStandardMaterial
            color={mood.waterColor}
            roughness={0.14}
            metalness={0.42}
            bumpMap={waterBump}
            bumpScale={0.045}
          />
        </mesh>
        {/* Animated water reflections & sun/lamp sparkles */}
        {Array.from({ length: 24 }).map((_, i) => {
          const rx = (((i * 6.2 + t * (0.45 + (i % 3) * 0.14)) % 48) - 24);
          const rz = -8.6 + (i % 7) * 2.3;
          return (
            <mesh key={`bsp-${i}`} position={[rx, 0.04, rz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.1 + (i % 3) * 0.65, 0.1]} />
              <meshBasicMaterial color={warmLights ? '#fde047' : '#ffffff'} transparent opacity={warmLights ? 0.52 : 0.34} />
            </mesh>
          );
        })}
      </group>

      {/* === MAIN AHSAN MANZIL PALACE COMPLEX (RANGMAHAL + ANDARMAHAL) === */}
      <group position={[0, 0, -2.2]}>
        {/* Raised 1-Meter Classical Plinth & Ceramic Veranda Deck */}
        <mesh castShadow receiveShadow position={[0, 0.5, 0]} material={whiteTrimMat}>
          <boxGeometry args={[26.2, 1.0, 9.4]} />
        </mesh>
        <mesh receiveShadow position={[0, 1.01, 3.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[25.4, 2.4]} />
          <meshStandardMaterial map={tileTex} roughness={0.45} />
        </mesh>

        {/* === ICONIC MONUMENTAL FRONT GRAND CEREMONIAL STAIRCASE (Descending to Garden & Buriganga!) === */}
        <group position={[0, 0, 4.75]}>
          {/* Lower wide flight (ground to 1st-floor landing) */}
          {Array.from({ length: 10 }).map((_, i) => (
            <mesh
              key={`st-${i}`}
              castShadow
              receiveShadow
              position={[0, 0.22 + i * 0.44, 5.2 - i * 0.5]}
              material={whiteTrimMat}
            >
              <boxGeometry args={[6.6 - i * 0.08, 0.44, 0.56]} />
            </mesh>
          ))}
          {/* Pink & White Sloped Stair Balustrades + Classical Newel Pillars */}
          {[-3.45, 3.45].map((sx, i) => (
            <group key={`sbal-${i}`}>
              <mesh castShadow receiveShadow position={[sx, 2.4, 2.85]} rotation={[0.72, 0, 0]} material={pinkMat}>
                <boxGeometry args={[0.42, 0.85, 6.9]} />
              </mesh>
              <mesh castShadow position={[sx, 0.95, 5.55]} material={whiteTrimMat}>
                <boxGeometry args={[0.68, 1.9, 0.68]} />
              </mesh>
              <mesh castShadow position={[sx, 2.02, 5.55]} material={whiteTrimMat}>
                <sphereGeometry args={[0.26, 12, 10]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* === GROUND FLOOR: CENTRAL PORTICO + TWO SYMMETRICAL PINK WINGS === */}
        <group position={[0, 1.0, 0]}>
          {/* Shaded inner veranda depth */}
          <mesh position={[0, 1.85, 0.4]} material={innerShadeMat}>
            <boxGeometry args={[24.6, 3.6, 5.8]} />
          </mesh>
          {/* Central 3-arch projecting portico */}
          {[-2.35, 0, 2.35].map((ax, i) => (
            <mesh key={`cga-${i}`} castShadow receiveShadow geometry={porticoArchGeo} position={[ax, 0, 4.4]} material={pinkSmallMat} />
          ))}
          {/* Classical white Corinthian portico columns */}
          {[-3.55, -1.18, 1.18, 3.55].map((cx, i) => (
            <mesh key={`cgc-${i}`} castShadow position={[cx, 1.92, 4.76]} material={whiteTrimMat}>
              <cylinderGeometry args={[0.14, 0.17, 3.85, 12]} />
            </mesh>
          ))}

          {/* Left & Right Wings (4 classical arches + green Venetian louvers each!) */}
          {[-1, 1].map((side) => (
            <group key={`gw-${side}`}>
              {[0, 1, 2, 3].map((b) => {
                const bx = side * (4.65 + b * 2.05);
                return (
                  <group key={`gwa-${side}-${b}`}>
                    <mesh castShadow receiveShadow geometry={wingArchGeo} position={[bx, 0, 3.25]} material={pinkSmallMat} />
                    {/* White pilaster dividers */}
                    <mesh castShadow position={[bx + side * 1.02, 1.82, 3.54]} material={whiteTrimMat}>
                      <boxGeometry args={[0.22, 3.62, 0.16]} />
                    </mesh>
                    {/* Traditional green louvered palace doors behind veranda */}
                    <mesh position={[bx, 1.45, 2.35]} material={greenShutterMat}>
                      <boxGeometry args={[1.08, 2.4, 0.12]} />
                    </mesh>
                  </group>
                );
              })}
              {/* Solid side & rear pink walls */}
              <mesh castShadow receiveShadow position={[side * 12.6, 1.85, 0.1]} material={pinkMat}>
                <boxGeometry args={[0.7, 3.7, 7.2]} />
              </mesh>
            </group>
          ))}
          {/* White neoclassical cornice molding */}
          <mesh castShadow receiveShadow position={[0, 3.8, 3.45]} material={whiteTrimMat}>
            <boxGeometry args={[26.2, 0.24, 1.1]} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 3.92, 4.58]} material={whiteTrimMat}>
            <boxGeometry args={[7.8, 0.26, 1.1]} />
          </mesh>
        </group>

        {/* === FIRST (UPPER) FLOOR: GRAND PORTICO PEDIMENT + BALUSTRADE VERANDA WINGS === */}
        {showUpper && (
          <group position={[0, 4.82, 0]} scale={[1, upperScaleY, 1]}>
            <mesh position={[0, 1.85, 0.4]} material={innerShadeMat}>
              <boxGeometry args={[24.6, 3.6, 5.8]} />
            </mesh>
            {/* Central Triple-Arch Upper Portico */}
            {[-2.35, 0, 2.35].map((ax, i) => (
              <mesh key={`cua-${i}`} castShadow receiveShadow geometry={porticoArchGeo} position={[ax, 0, 4.4]} material={pinkSmallMat} />
            ))}
            {[-3.55, -1.18, 1.18, 3.55].map((cx, i) => (
              <mesh key={`cuc-${i}`} castShadow position={[cx, 1.92, 4.76]} material={whiteTrimMat}>
                <cylinderGeometry args={[0.14, 0.17, 3.85, 12]} />
              </mesh>
            ))}
            {/* Classical Triangular Tympanum Pediment flush across central portico! */}
            <mesh castShadow receiveShadow position={[0, 4.52, 4.46]} rotation={[0, Math.PI / 4, 0]} material={pinkMat}>
              <coneGeometry args={[5.4, 1.32, 4]} />
            </mesh>
            <mesh castShadow position={[0, 3.95, 4.62]} material={whiteTrimMat}>
              <boxGeometry args={[8.1, 0.26, 0.95]} />
            </mesh>

            {/* Left & Right Upper Wings + White Balcony Balustrades */}
            {[-1, 1].map((side) => (
              <group key={`uw-${side}`}>
                {[0, 1, 2, 3].map((b) => {
                  const bx = side * (4.65 + b * 2.05);
                  return (
                    <group key={`uwa-${side}-${b}`}>
                      <mesh castShadow receiveShadow geometry={wingArchGeo} position={[bx, 0, 3.25]} material={pinkSmallMat} />
                      <mesh castShadow position={[bx + side * 1.02, 1.82, 3.54]} material={whiteTrimMat}>
                        <boxGeometry args={[0.22, 3.62, 0.16]} />
                      </mesh>
                      {/* Crisp white balcony balustrade railing */}
                      <mesh castShadow position={[bx, 0.42, 3.56]} material={whiteTrimMat}>
                        <boxGeometry args={[1.4, 0.72, 0.12]} />
                      </mesh>
                      {/* Green louvered shutters */}
                      <mesh position={[bx, 1.45, 2.35]} material={greenShutterMat}>
                        <boxGeometry args={[1.08, 2.4, 0.12]} />
                      </mesh>
                    </group>
                  );
                })}
                <mesh castShadow receiveShadow position={[side * 12.6, 1.85, 0.1]} material={pinkMat}>
                  <boxGeometry args={[0.7, 3.7, 7.2]} />
                </mesh>
              </group>
            ))}

            {/* Roof Slab + White Ornamental Balustrade Parapet + Decorative Corner Urns */}
            <mesh castShadow receiveShadow position={[0, 3.72, 0.1]} material={pinkMat}>
              <boxGeometry args={[26.0, 0.34, 7.6]} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, 4.05, 3.45]} material={whiteTrimMat}>
              <boxGeometry args={[26.2, 0.56, 0.32]} />
            </mesh>
            {[-12.5, -8.2, -4.1, 4.1, 8.2, 12.5].map((ux, i) => (
              <mesh key={`urn-${i}`} castShadow position={[ux, 4.55, 3.45]} material={whiteTrimMat}>
                <sphereGeometry args={[0.24, 10, 10]} />
              </mesh>
            ))}

            {/* === ICONIC POST-1888 KUMUD-KOLI (LOTUS-BUD) CENTRAL DOME! === */}
            {showLotusDome && (
              <group position={[0, 3.85, 0.9]} scale={[1, Math.max(0.05, domeRiseFrac), 1]}>
                {/* Square base plinth on central hall roof */}
                <mesh castShadow receiveShadow position={[0, 0.55, 0]} material={pinkMat}>
                  <boxGeometry args={[6.4, 1.1, 6.4]} />
                </mesh>
                <mesh castShadow position={[0, 1.16, 0]} material={whiteTrimMat}>
                  <boxGeometry args={[6.7, 0.2, 6.7]} />
                </mesh>
                {/* Octagonal Clerestory Drum with white pilasters & arched windows */}
                <mesh castShadow receiveShadow position={[0, 2.15, 0]} material={pinkMat}>
                  <cylinderGeometry args={[2.52, 2.65, 1.85, 8]} />
                </mesh>
                <mesh castShadow position={[0, 3.12, 0]} material={whiteTrimMat}>
                  <cylinderGeometry args={[2.72, 2.72, 0.22, 8]} />
                </mesh>
                {/* 8 white drum corner pilasters */}
                {Array.from({ length: 8 }).map((_, i) => {
                  const a = (i * Math.PI) / 4;
                  return (
                    <mesh key={`dp-${i}`} castShadow position={[Math.cos(a) * 2.58, 2.15, Math.sin(a) * 2.58]} material={whiteTrimMat}>
                      <cylinderGeometry args={[0.1, 0.11, 1.8, 8]} />
                    </mesh>
                  );
                })}
                {/* Sculpted Pink Lotus-Bud (Kumud-Koli) Dome via LatheGeometry! */}
                <mesh castShadow receiveShadow geometry={lotusDomeGeo} position={[0, 3.18, 0]} material={pinkMat} />
                {/* 12 decorative vertical white ribs hugging the lotus dome */}
                {Array.from({ length: 12 }).map((_, i) => {
                  const a = (i * Math.PI) / 6;
                  return (
                    <mesh key={`rib-${i}`} position={[Math.cos(a) * 0.01, 3.2, Math.sin(a) * 0.01]} rotation={[0, a, 0]}>
                      <torusGeometry args={[2.22, 0.055, 6, 18, Math.PI * 0.45]} />
                      <meshStandardMaterial color={condition === 'slum_ruin' ? '#7a6c64' : '#faf5ec'} roughness={0.65} />
                    </mesh>
                  );
                })}
                {/* Inverted white lotus crown + tall golden finial */}
                <mesh castShadow position={[0, 7.82, 0]} material={whiteTrimMat}>
                  <coneGeometry args={[0.42, 0.48, 12]} />
                </mesh>
                <mesh castShadow position={[0, 8.48, 0]} material={goldMat}>
                  <cylinderGeometry args={[0.045, 0.075, 1.15, 10]} />
                </mesh>
                <mesh castShadow position={[0, 8.62, 0]} material={goldMat}>
                  <sphereGeometry args={[0.16, 12, 12]} />
                </mesh>

                {/* Visible cracks on dome during 1952 slum / 1970s ruin */}
                {condition === 'slum_ruin' && (
                  <group position={[0.4, 5.2, 2.25]}>
                    <mesh rotation={[0, 0, 0.42]}>
                      <boxGeometry args={[0.14, 1.85, 0.14]} />
                      <meshStandardMaterial color="#1f1614" roughness={0.95} />
                    </mesh>
                    <mesh position={[-0.5, -0.4, -0.05]} rotation={[0, 0, -0.55]}>
                      <boxGeometry args={[0.11, 1.35, 0.12]} />
                      <meshStandardMaterial color="#1f1614" roughness={0.95} />
                    </mesh>
                  </group>
                )}
              </group>
            )}
          </group>
        )}

        {/* === WESTERN ADJACENT WING: ANDARMAHAL (অন্দরমহল — Intact or Cyclone-Damaged!) === */}
        {showAndarmahal && (
          <group position={[-17.4, 0, -0.8]}>
            <mesh castShadow receiveShadow position={[0, 0.5, 0]} material={whiteTrimMat}>
              <boxGeometry args={[7.8, 1.0, 7.6]} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, andarmahalRuined ? 2.4 : 4.2, 0]} material={pinkMat}>
              <boxGeometry args={[7.4, andarmahalRuined ? 3.2 : 6.6, 6.8]} />
            </mesh>
            {!andarmahalRuined ? (
              <mesh castShadow position={[0, 7.75, 0]} material={whiteTrimMat}>
                <boxGeometry args={[7.7, 0.42, 7.1]} />
              </mesh>
            ) : (
              /* Cyclone-shattered broken rafters & scattered masonry debris on Andarmahal */
              <group position={[0, 4.1, 0]}>
                {[-2.2, -0.6, 0.9, 2.1].map((rx, i) => (
                  <mesh key={`raf-${i}`} castShadow position={[rx, 0.5 + (i % 2) * 0.4, (i % 2) * 0.8]} rotation={[0.35 * (i - 1.5), 0.2, 0.45 * (i % 2 ? 1 : -1)]}>
                    <boxGeometry args={[0.25, 0.25, 4.8]} />
                    <meshStandardMaterial color="#4a311e" roughness={0.92} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        )}

        {/* Era Flag Mast */}
        <AhsanFlag3D era={flagEra} position={[8.6, 0, 7.4]} t={t} poleHeight={7.6} scale={1.08} />

        {/* === SLUM OCCUPATION PROPS (Cue 20: Tin Shanties on Lawn + Clotheslines Across Grand Pink Arches!) === */}
        {showSlumShanties && (
          <group>
            {/* Colorful drying clotheslines strung right across central & wing veranda arches! */}
            {[
              [-2.35, 6.45, 4.86],
              [2.35, 6.45, 4.86],
              [0, 3.25, 4.86],
              [-6.2, 6.45, 3.68],
              [6.2, 6.45, 3.68],
            ].map(([cx, cy, cz], i) => (
              <group key={`cln-${i}`} position={[cx, cy, cz]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.018, 0.018, 2.8, 6]} />
                  <meshBasicMaterial color="#1f2937" />
                </mesh>
                {[-0.9, -0.3, 0.3, 0.9].map((dx, j) => (
                  <mesh key={`gar-${j}`} castShadow position={[dx, -0.44, 0.05]} rotation={[Math.sin(t * 3 + i + j) * 0.14, 0, 0]}>
                    <boxGeometry args={[0.52, 0.76, 0.04]} />
                    <meshStandardMaterial color={['#dc2626', '#2563eb', '#facc15', '#16a34a', '#f8fafc', '#db2777'][(i + j) % 6]} roughness={0.85} />
                  </mesh>
                ))}
              </group>
            ))}
            {/* Corrugated rusted tin & bamboo squatter huts clustered right on palace front courtyard */}
            {[
              [-5.8, 9.2, 3.2, 2.2, '#7c6556'],
              [-2.2, 10.6, 2.6, 2.0, '#64748b'],
              [4.8, 9.4, 3.2, 2.2, '#78716c'],
              [8.2, 8.8, 2.8, 2.1, '#6b5c4d'],
            ].map(([sx, sz, sw, sd, roof], i) => (
              <group key={`sh-${i}`} position={[sx as number, 0, sz as number]} rotation={[0, (i - 1.5) * 0.12, 0]}>
                <mesh castShadow receiveShadow position={[0, 0.95, 0]}>
                  <boxGeometry args={[sw as number, 1.9, sd as number]} />
                  <meshStandardMaterial color="#8c7559" roughness={0.94} />
                </mesh>
                <mesh castShadow position={[0, 2.05, 0]} rotation={[0.14, 0, 0]}>
                  <boxGeometry args={[(sw as number) + 0.35, 0.12, (sd as number) + 0.35]} />
                  <meshStandardMaterial color={roof as string} roughness={0.78} metalness={0.35} />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {/* === OVERGROWN VINES & MASONRY RUBBLE (Cue 21: 1970s Near-Destruction!) === */}
        {showVinesAndRubble && (
          <group>
            {[
              [-9.2, 3.8, 3.65, 1.3],
              [-6.5, 6.2, 3.65, 1.5],
              [6.8, 4.5, 3.65, 1.4],
              [10.2, 6.8, 3.65, 1.2],
              [-2.2, 8.2, 4.65, 1.1],
              [2.6, 5.2, 4.65, 1.3],
            ].map(([vx, vy, vz, vs], i) => (
              <mesh key={`vn-${i}`} castShadow position={[vx, vy, vz]}>
                <dodecahedronGeometry args={[vs, 1]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#2f4f28' : '#3d5e31'} roughness={0.92} />
              </mesh>
            ))}
            {[[-6.2, 7.6], [-2.5, 8.4], [3.6, 7.8], [7.2, 8.2]].map(([rx, rz], i) => (
              <mesh key={`rub-${i}`} castShadow receiveShadow position={[rx, 0.35, rz]} rotation={[0.2, i * 0.7, 0.15]}>
                <dodecahedronGeometry args={[0.68, 0]} />
                <meshStandardMaterial color="#8c6368" roughness={0.95} />
              </mesh>
            ))}
          </group>
        )}

        {/* === MULTI-TIER SCAFFOLDING (Cues 7, 12, 22 Construction & Restoration!) === */}
        {showScaffolding && (
          <group position={[0, 0, 5.25]}>
            {[-10.5, -7.0, -3.5, 0, 3.5, 7.0, 10.5].map((sx, i) => (
              <mesh key={`ascv-${i}`} castShadow position={[sx, 4.6, 0]}>
                <cylinderGeometry args={[0.075, 0.085, 9.2, 6]} />
                <meshStandardMaterial color="#7b5a34" roughness={0.92} />
              </mesh>
            ))}
            {[2.4, 4.8, 7.2].map((sy, i) => (
              <group key={`asch-${i}`}>
                <mesh castShadow position={[0, sy, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.06, 0.06, 22.0, 6]} />
                  <meshStandardMaterial color="#8c683d" roughness={0.92} />
                </mesh>
                <mesh castShadow receiveShadow position={[0, sy + 0.08, -0.35]}>
                  <boxGeometry args={[21.6, 0.1, 0.72]} />
                  <meshStandardMaterial color="#a68152" roughness={0.9} />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>

      {/* Distant Old Dhaka Rooftops / Skyline */}
      {visibleSkyline > 0 && (
        <group>
          {skylineBuildings.slice(0, visibleSkyline).map((b, i) => {
            const hh = b.h * (0.5 + 0.5 * skylineDensity);
            return (
              <mesh key={`asky-${i}`} position={[b.x, hh / 2, b.z]}>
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
