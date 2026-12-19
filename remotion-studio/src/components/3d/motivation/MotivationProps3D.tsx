import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBookPageTexture,
  getCalendarPageTexture,
  getTimerScreenTexture,
} from './motivationTextures';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

/**
 * 3D Desk + Study Chair (top surface at y = 0.86, centered at z = 0.24)
 */
export const DeskAndChair3D: React.FC<{
  warmSide?: boolean;
  warmBoost?: number;
}> = ({ warmSide = false, warmBoost = 0 }) => {
  const w = warmSide ? 1 : clamp01(warmBoost);
  const topColor = useMemo(
    () => new THREE.Color('#27303f').lerp(new THREE.Color('#5c3d24'), w),
    [w]
  );
  const legColor = '#181e29';

  return (
    <group>
      {/* Study Chair behind desk at z = -0.28 */}
      <group position={[0, 0, -0.28]}>
        {/* Seat */}
        <mesh position={[0, 0.49, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.06, 0.44]} />
          <meshStandardMaterial color="#1f2937" roughness={0.7} />
        </mesh>
        {/* Backrest */}
        <mesh position={[0, 0.82, -0.20]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.44, 0.36, 0.05]} />
          <meshStandardMaterial color="#263244" roughness={0.68} />
        </mesh>
        {/* Backrest posts */}
        {([-0.14, 0.14] as const).map((px) => (
          <mesh key={`post-${px}`} position={[px, 0.64, -0.19]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.32, 10]} />
            <meshStandardMaterial color={legColor} metalness={0.4} roughness={0.5} />
          </mesh>
        ))}
        {/* 4 Chair legs */}
        {[
          [-0.18, -0.17],
          [0.18, -0.17],
          [-0.18, 0.17],
          [0.18, 0.17],
        ].map(([lx, lz], idx) => (
          <mesh key={`cleg-${idx}`} position={[lx, 0.24, lz]} castShadow>
            <cylinderGeometry args={[0.022, 0.018, 0.48, 10]} />
            <meshStandardMaterial color={legColor} metalness={0.35} roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* Desk at z = 0.24, surface top y = 0.86 */}
      <group position={[0, 0, 0.24]}>
        {/* Tabletop */}
        <mesh position={[0, 0.83, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.14, 0.06, 0.62]} />
          <meshStandardMaterial color={topColor} roughness={0.48} metalness={0.08} />
        </mesh>
        {/* Subtle front trim */}
        <mesh position={[0, 0.785, 0.28]} receiveShadow>
          <boxGeometry args={[1.06, 0.04, 0.03]} />
          <meshStandardMaterial color="#1e2533" roughness={0.6} />
        </mesh>
        {/* 4 Desk legs */}
        {[
          [-0.51, -0.25],
          [0.51, -0.25],
          [-0.51, 0.25],
          [0.51, 0.25],
        ].map(([lx, lz], idx) => (
          <mesh key={`dleg-${idx}`} position={[lx, 0.40, lz]} castShadow receiveShadow>
            <boxGeometry args={[0.05, 0.80, 0.05]} />
            <meshStandardMaterial color={legColor} roughness={0.55} metalness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Articulated 3D Book that opens smoothly from closed (0) to wide-open V-cradle (1)
 * with animated page-turning sheet and optional warm inner page glow!
 */
export const AnimatedBook3D: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  openAmount: number; // 0 = closed, 1 = open
  coverColor?: string;
  pageVariant?: 'rich' | 'page1';
  pageGlow?: number;
  pageTurnCycle?: number; // continuous time for gentle periodic page flips
}> = ({
  position = [0, 0.865, 0.24],
  rotationY = 0,
  openAmount,
  coverColor = '#b45309',
  pageVariant = 'rich',
  pageGlow = 0,
  pageTurnCycle = 0,
}) => {
  const open = clamp01(openAmount);
  const pageTex = useMemo(() => getBookPageTexture(pageVariant), [pageVariant]);

  // Tilt book slightly toward camera (+Z) when open so viewer sees the pages clearly!
  const tiltTowardCam = open * 0.26;
  // Left cover stays near desk (-0.12 rad), Right cover swings from closed (PI) to open (+0.12 rad)
  // Using two symmetric halves around spine:
  // When closed (open=0): leftWingRot = +PI/2 (standing? No: lying flat on right side: leftWingRot = PI - 0.04, rightWingRot = 0.02)
  const leftOpenAngle = (1 - open) * (Math.PI - 0.08) + open * 0.16;
  const rightOpenAngle = 0.04 + open * 0.12;

  // Periodic single-sheet turn animation when fully open
  const turnRaw = open > 0.85 && pageTurnCycle > 0 ? (pageTurnCycle % 3.4) / 1.1 : 0;
  const showTurnSheet = turnRaw > 0.02 && turnRaw < 0.98;
  const turnAngle = showTurnSheet
    ? rightOpenAngle + smoothstep(0, 1, turnRaw) * (Math.PI - rightOpenAngle - leftOpenAngle)
    : 0;

  const wHalf = 0.20;
  const hBook = 0.27;

  return (
    <group position={position} rotation={[tiltTowardCam, rotationY, 0]}>
      {/* Spine */}
      <mesh position={[0, 0.016, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, hBook, 12]} />
        <meshStandardMaterial color={coverColor} roughness={0.5} />
      </mesh>

      {/* Right Wing (+X when facing camera) */}
      <group rotation={[0, 0, rightOpenAngle]}>
        <mesh position={[wHalf / 2, 0.008, 0]} castShadow receiveShadow>
          <boxGeometry args={[wHalf, 0.014, hBook]} />
          <meshStandardMaterial color={coverColor} roughness={0.52} />
        </mesh>
        <mesh position={[wHalf / 2 - 0.006, 0.022, 0]} castShadow receiveShadow>
          <boxGeometry args={[wHalf - 0.016, 0.018, hBook - 0.018]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
        {/* Top printed page surface */}
        <mesh position={[wHalf / 2 - 0.006, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[wHalf - 0.02, hBook - 0.022]} />
          <meshStandardMaterial
            map={pageTex}
            emissive="#fde047"
            emissiveIntensity={pageGlow * 0.28}
            roughness={0.65}
          />
        </mesh>
      </group>

      {/* Left Wing (-X when opens out to left) */}
      <group rotation={[0, 0, Math.PI - leftOpenAngle]}>
        <mesh position={[wHalf / 2, -0.008, 0]} castShadow receiveShadow>
          <boxGeometry args={[wHalf, 0.014, hBook]} />
          <meshStandardMaterial color={coverColor} roughness={0.52} />
        </mesh>
        <mesh position={[wHalf / 2 - 0.006, -0.022, 0]} castShadow receiveShadow>
          <boxGeometry args={[wHalf - 0.016, 0.018, hBook - 0.018]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
        {/* Printed page surface visible when open */}
        <mesh position={[wHalf / 2 - 0.006, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[wHalf - 0.02, hBook - 0.022]} />
          <meshStandardMaterial
            map={pageTex}
            emissive="#fde047"
            emissiveIntensity={pageGlow * 0.28}
            roughness={0.65}
          />
        </mesh>
      </group>

      {/* Animated Turning Page Sheet */}
      {showTurnSheet && (
        <group rotation={[0, 0, turnAngle]}>
          <mesh position={[wHalf / 2 - 0.01, 0.034, 0]}>
            <boxGeometry args={[wHalf - 0.022, 0.003, hBook - 0.024]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fde047"
              emissiveIntensity={pageGlow * 0.35}
              roughness={0.6}
            />
          </mesh>
        </group>
      )}

      {/* Subtle warm upward page-light */}
      {open > 0.3 && pageGlow > 0.05 && (
        <pointLight
          position={[0, 0.16, 0.04]}
          color="#fde047"
          intensity={open * pageGlow * 1.1}
          distance={1.4}
          decay={2}
        />
      )}
    </group>
  );
};

/**
 * 3D Digital Desk Timer showing "10:00" (or live countdown)
 */
export const DigitalTimer3D: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  timeText: string;
  active: boolean;
  buttonPressed?: number; // 0..1
}> = ({
  position = [-0.34, 0.865, 0.34],
  rotationY = 0.22,
  timeText,
  active,
  buttonPressed = 0,
}) => {
  const screenTex = useMemo(() => getTimerScreenTexture(timeText, active), [timeText, active]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Chunky modern desk clock body */}
      <mesh position={[0, 0.075, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.15, 0.10]} />
        <meshStandardMaterial color={active ? '#292524' : '#1e293b'} roughness={0.42} metalness={0.25} />
      </mesh>
      {/* Top start/stop button */}
      <mesh position={[0, 0.158 - clamp01(buttonPressed) * 0.014, 0]} castShadow>
        <boxGeometry args={[0.10, 0.024, 0.045]} />
        <meshStandardMaterial
          color={active ? '#f59e0b' : '#64748b'}
          emissive={active ? '#d97706' : '#000000'}
          emissiveIntensity={active ? 0.5 : 0}
          roughness={0.35}
        />
      </mesh>
      {/* Glowing LED front screen tilted slightly upward */}
      <mesh position={[0, 0.076, 0.052]} rotation={[-0.08, 0, 0]}>
        <planeGeometry args={[0.232, 0.122]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
      {active && (
        <pointLight position={[0, 0.08, 0.14]} color="#fbbf24" intensity={0.65} distance={0.9} />
      )}
    </group>
  );
};

/**
 * 3D Wall Calendar behind character with animated flipping pages (e.g. Days 1-7)
 */
const BANGLA_DAYS: Record<number, string> = {
  1: '১',
  2: '২',
  3: '৩',
  4: '৪',
  5: '৫',
  6: '৬',
  7: '৭',
  14: '১৪',
  21: '২১',
  30: '৩০',
};

function toBanglaDigits(n: number): string {
  if (BANGLA_DAYS[n]) return BANGLA_DAYS[n];
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(Math.max(1, Math.round(n)))
    .split('')
    .map((d) => map[Number(d)] ?? d)
    .join('');
}

export const WallCalendar3D: React.FC<{
  position?: [number, number, number];
  dayNumber: number;
  /** Optional continuous day progress (e.g. 1.0 -> 7.0 in Scene 2) to animate 3D page flips! */
  flipDayContinuous?: number;
  warmAccent?: boolean;
}> = ({ position = [-0.46, 2.32, -0.96], dayNumber, flipDayContinuous, warmAccent = false }) => {
  const currentDay = flipDayContinuous !== undefined ? Math.floor(flipDayContinuous) : dayNumber;
  const nextDay =
    flipDayContinuous !== undefined ? Math.min(30, currentDay + 1) : dayNumber;
  const frac = flipDayContinuous !== undefined ? flipDayContinuous - currentDay : 0;

  const baseTex = useMemo(
    () => getCalendarPageTexture(toBanglaDigits(frac > 0.02 ? nextDay : currentDay), warmAccent),
    [currentDay, nextDay, frac, warmAccent]
  );
  const flipTex = useMemo(
    () => getCalendarPageTexture(toBanglaDigits(currentDay), warmAccent),
    [currentDay, warmAccent]
  );

  // Flip angle: hinges upward around top edge from 0 to -PI * 0.96
  const isFlipping = flipDayContinuous !== undefined && frac > 0.02 && frac < 0.96;
  const flipAngle = isFlipping ? -smoothstep(0.02, 0.92, frac) * Math.PI * 0.96 : 0;

  return (
    <group position={position}>
      {/* Backing board */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.68, 0.03]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>

      {/* Metal spiral rings at top */}
      {([-0.16, 0, 0.16] as const).map((rx) => (
        <mesh key={`ring-${rx}`} position={[rx, 0.33, 0.02]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.028, 0.007, 8, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}

      {/* Base visible calendar page */}
      <mesh position={[0, -0.01, 0.018]}>
        <planeGeometry args={[0.50, 0.61]} />
        <meshStandardMaterial map={baseTex} roughness={0.65} />
      </mesh>

      {/* Actively flipping sheet hinged at top edge (y = +0.295) */}
      {isFlipping && (
        <group position={[0, 0.295, 0.022]} rotation={[flipAngle, 0, 0]}>
          <mesh position={[0, -0.305, 0]} castShadow>
            <boxGeometry args={[0.50, 0.61, 0.006]} />
            <meshStandardMaterial map={flipTex} roughness={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * Stack of completed study notebooks growing on Right desk (Day 14 -> Day 30)
 */
const NOTEBOOK_COLORS = ['#b45309', '#0f766e', '#1d4ed8', '#7e22ce', '#be123c'];

export const NotebookStack3D: React.FC<{
  position?: [number, number, number];
  count: number; // e.g. 0..5, supports fractional value for animated stacking!
}> = ({ position = [0.36, 0.865, 0.18], count }) => {
  const full = Math.floor(Math.max(0, count));
  const frac = count - full;
  const totalToRender = frac > 0.05 ? full + 1 : full;

  return (
    <group position={position}>
      {Array.from({ length: Math.min(5, totalToRender) }).map((_, i) => {
        const isTopPartial = i === full && frac > 0.05;
        const dropProgress = isTopPartial ? smoothstep(0.05, 0.95, frac) : 1;
        const yOff = i * 0.046 + (1 - dropProgress) * 0.18;
        const rotY = ((i * 37) % 13 - 6) * 0.025;
        const col = NOTEBOOK_COLORS[i % NOTEBOOK_COLORS.length];

        return (
          <group
            key={`nb-${i}`}
            position={[0, yOff + 0.02, 0]}
            rotation={[0, rotY, 0]}
            scale={[dropProgress, dropProgress, dropProgress]}
          >
            {/* Hardcover */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.25, 0.040, 0.31]} />
              <meshStandardMaterial color={col} roughness={0.48} />
            </mesh>
            {/* Cream pages */}
            <mesh position={[0.008, 0, 0]}>
              <boxGeometry args={[0.242, 0.028, 0.296]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.68} />
            </mesh>
            {/* Gold bookmark ribbon tail */}
            <mesh position={[0.04, -0.004, 0.16]}>
              <boxGeometry args={[0.024, 0.006, 0.035]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * 3D Multi-Petal Flower for Day 30 Plant Bloom
 */
const FlowerBlossom3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  petalColor: string;
  bloom: number; // 0..1
  scale?: number;
}> = ({ position, rotation = [0.25, 0, 0], petalColor, bloom, scale = 1 }) => {
  const b = clamp01(bloom);
  if (b <= 0.01) return null;

  return (
    <group
      position={position}
      rotation={rotation}
      scale={[scale * (0.25 + 0.75 * b), scale * (0.25 + 0.75 * b), scale * (0.25 + 0.75 * b)]}
    >
      {/* Glowing golden pollen center */}
      <mesh castShadow>
        <sphereGeometry args={[0.042, 14, 14]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#f59e0b"
          emissiveIntensity={0.85}
          roughness={0.3}
        />
      </mesh>
      {/* 6 sculpted petals fanning outward as bloom increases */}
      {[0, 1, 2, 3, 4, 5].map((pi) => {
        const ang = (pi / 6) * Math.PI * 2;
        const openPitch = 0.35 + b * 0.85;
        return (
          <group key={`petal-${pi}`} rotation={[0, ang, 0]}>
            <group rotation={[openPitch, 0, 0]}>
              <mesh position={[0, 0.058, 0]} scale={[0.72, 1.35, 0.28]} castShadow>
                <sphereGeometry args={[0.044, 12, 12]} />
                <meshStandardMaterial
                  color={petalColor}
                  emissive={petalColor}
                  emissiveIntensity={0.22}
                  roughness={0.38}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Wooden Pedestal + Terracotta Pot + Growing Botanical 3D Plant
 * - dryEmpty: weathered pot with dry cracked soil (Left side Day 30)
 * - growth: 0 (no plant) -> 0.20 (sprout, Scene 2) -> 0.50 (medium, Scene 3-4) -> 0.82 (tall, Scene 5) -> 1.0 (tall + flowers, Scene 6-8)
 * - flowerBloom: 0..1 (blooms vibrantly on Day 30!)
 */
export const GrowingPlantPot3D: React.FC<{
  position: [number, number, number];
  growth: number;
  flowerBloom?: number;
  dryEmpty?: boolean;
  swayTime?: number;
}> = ({ position, growth, flowerBloom = 0, dryEmpty = false, swayTime = 0 }) => {
  const g = clamp01(growth);
  const sway = Math.sin(swayTime * 1.8) * 0.035 * g;

  // Stem height scales smoothly from 0 to 1.08 units above soil (soil is at local y = 0.74)
  const stemH = g * 1.08;

  const leafSpecs = [
    { threshold: 0.08, hFrac: 0.75, yaw: 0.4, size: 0.085, color: '#4ade80' },
    { threshold: 0.10, hFrac: 0.78, yaw: 3.5, size: 0.085, color: '#4ade80' },
    { threshold: 0.28, hFrac: 0.42, yaw: 1.4, size: 0.115, color: '#22c55e' },
    { threshold: 0.34, hFrac: 0.52, yaw: 4.5, size: 0.120, color: '#16a34a' },
    { threshold: 0.42, hFrac: 0.64, yaw: 2.5, size: 0.115, color: '#22c55e' },
    { threshold: 0.46, hFrac: 0.84, yaw: 5.5, size: 0.105, color: '#4ade80' },
    { threshold: 0.60, hFrac: 0.32, yaw: 0.8, size: 0.130, color: '#15803d' },
    { threshold: 0.66, hFrac: 0.58, yaw: 3.9, size: 0.130, color: '#16a34a' },
    { threshold: 0.72, hFrac: 0.72, yaw: 1.9, size: 0.125, color: '#22c55e' },
    { threshold: 0.78, hFrac: 0.88, yaw: 5.0, size: 0.115, color: '#4ade80' },
    { threshold: 0.84, hFrac: 0.94, yaw: 2.9, size: 0.105, color: '#4ade80' },
  ];

  return (
    <group position={position}>
      {/* Sleek wooden plant stand (height 0.44) */}
      <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.20, 0.20, 0.04, 20]} />
        <meshStandardMaterial color={dryEmpty ? '#262b36' : '#4a3525'} roughness={0.6} />
      </mesh>
      {[0, 1, 2].map((li) => {
        const a = (li / 3) * Math.PI * 2 + 0.4;
        return (
          <mesh
            key={`sleg-${li}`}
            position={[Math.cos(a) * 0.13, 0.21, Math.sin(a) * 0.13]}
            rotation={[Math.sin(a) * 0.10, 0, -Math.cos(a) * 0.10]}
            castShadow
          >
            <cylinderGeometry args={[0.02, 0.015, 0.43, 10]} />
            <meshStandardMaterial color="#181e29" roughness={0.6} />
          </mesh>
        );
      })}

      {/* Terracotta Pot sitting on stand (y = 0.45..0.75) */}
      <mesh position={[0, 0.59, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.175, 0.125, 0.28, 22]} />
        <meshStandardMaterial
          color={dryEmpty ? '#6b5344' : '#c25934'}
          roughness={dryEmpty ? 0.88 : 0.62}
        />
      </mesh>
      {/* Pot upper rim */}
      <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.192, 0.182, 0.045, 22]} />
        <meshStandardMaterial
          color={dryEmpty ? '#755c4c' : '#d4653f'}
          roughness={dryEmpty ? 0.86 : 0.58}
        />
      </mesh>

      {/* Soil surface at y = 0.742 */}
      <mesh position={[0, 0.742, 0]} receiveShadow>
        <cylinderGeometry args={[0.168, 0.168, 0.02, 20]} />
        <meshStandardMaterial
          color={dryEmpty ? '#78716c' : '#3b2314'}
          roughness={0.95}
        />
      </mesh>

      {/* Dry cracked soil clods & tiny withered stub when dryEmpty */}
      {dryEmpty && (
        <group position={[0, 0.755, 0]}>
          {[
            [-0.06, 0.03, 0.3],
            [0.05, -0.04, -0.5],
            [0.02, 0.06, 0.8],
          ].map(([cx, cz, cr], idx) => (
            <mesh key={`clod-${idx}`} position={[cx, 0, cz]} rotation={[0, cr, 0]}>
              <boxGeometry args={[0.055, 0.016, 0.042]} />
              <meshStandardMaterial color="#57534e" roughness={0.98} />
            </mesh>
          ))}
          {/* Tiny dry lifeless grey twig */}
          <mesh position={[0, 0.035, 0]} rotation={[0.18, 0, 0.28]}>
            <cylinderGeometry args={[0.005, 0.008, 0.075, 6]} />
            <meshStandardMaterial color="#78716c" roughness={0.95} />
          </mesh>
        </group>
      )}

      {/* Living Green Plant Stem, Leaves & Flowers */}
      {g > 0.02 && (
        <group position={[0, 0.745, 0]} rotation={[0, 0, sway]}>
          {/* Main stem */}
          <mesh position={[0, stemH / 2, 0]} castShadow>
            <cylinderGeometry args={[0.014 + g * 0.008, 0.020 + g * 0.012, stemH, 12]} />
            <meshStandardMaterial color="#16a34a" roughness={0.5} />
          </mesh>

          {/* Sculpted 3D Leaves */}
          {leafSpecs.map((lf, idx) => {
            if (g < lf.threshold) return null;
            const leafMaturity = clamp01((g - lf.threshold) / 0.16);
            const ly = stemH * lf.hFrac;
            const sc = lf.size * (0.35 + 0.65 * leafMaturity) * (0.75 + 0.35 * g);
            return (
              <group
                key={`leaf-${idx}`}
                position={[0, ly, 0]}
                rotation={[0, lf.yaw + Math.sin(swayTime * 2 + idx) * 0.04, 0]}
              >
                <group rotation={[0.62, 0, 0]}>
                  <mesh position={[0, sc * 0.9, 0]} scale={[0.62, 1.45, 0.18]} castShadow>
                    <sphereGeometry args={[sc, 12, 12]} />
                    <meshStandardMaterial
                      color={lf.color}
                      emissive="#15803d"
                      emissiveIntensity={0.14}
                      roughness={0.42}
                    />
                  </mesh>
                </group>
              </group>
            );
          })}

          {/* Closed Flower Buds on Day 21 (when growth > 0.75 and flowerBloom < 0.15) */}
          {g > 0.75 && flowerBloom < 0.2 && (
            <mesh position={[0, stemH + 0.03, 0]} scale={[0.8, 1.3, 0.8]}>
              <sphereGeometry args={[0.038, 12, 12]} />
              <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.25} />
            </mesh>
          )}

          {/* Day 30 Radiant Multi-Petal Flowers */}
          {flowerBloom > 0.02 && (
            <>
              <FlowerBlossom3D
                position={[0, stemH + 0.04, 0.02]}
                rotation={[0.38, 0, 0]}
                petalColor="#fef08a"
                bloom={flowerBloom}
                scale={1.15}
              />
              <FlowerBlossom3D
                position={[-0.14, stemH * 0.86, 0.10]}
                rotation={[0.48, -0.35, 0.2]}
                petalColor="#fb7185"
                bloom={clamp01((flowerBloom - 0.1) * 1.12)}
                scale={0.96}
              />
              <FlowerBlossom3D
                position={[0.15, stemH * 0.82, 0.09]}
                rotation={[0.48, 0.35, -0.2]}
                petalColor="#ffffff"
                bloom={clamp01((flowerBloom - 0.15) * 1.18)}
                scale={0.95}
              />
              <FlowerBlossom3D
                position={[-0.10, stemH * 0.66, 0.13]}
                rotation={[0.55, -0.22, 0.15]}
                petalColor="#fdba74"
                bloom={clamp01((flowerBloom - 0.22) * 1.25)}
                scale={0.88}
              />
              <FlowerBlossom3D
                position={[0.11, stemH * 0.62, 0.12]}
                rotation={[0.55, 0.25, -0.15]}
                petalColor="#f472b6"
                bloom={clamp01((flowerBloom - 0.26) * 1.28)}
                scale={0.86}
              />
              <pointLight
                position={[0, stemH * 0.85, 0.22]}
                color="#fde047"
                intensity={flowerBloom * 1.1}
                distance={1.6}
              />
            </>
          )}
        </group>
      )}
    </group>
  );
};

/**
 * Warm Study Desk Lamp on Right desk (or Scene 7-8 Left desk)
 */
export const StudyDeskLamp3D: React.FC<{
  position?: [number, number, number];
  on?: boolean;
}> = ({ position = [0.44, 0.865, -0.02], on = true }) => {
  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.095, 0.03, 18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Arm */}
      <mesh position={[0.02, 0.22, -0.02]} rotation={[0.12, 0, -0.12]} castShadow>
        <cylinderGeometry args={[0.012, 0.014, 0.42, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Angled Neck & Shade */}
      <group position={[-0.06, 0.42, 0.04]} rotation={[0.45, -0.35, 0.35]}>
        <mesh castShadow>
          <coneGeometry args={[0.095, 0.14, 18, 1, true]} />
          <meshStandardMaterial color="#1e293b" side={THREE.DoubleSide} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <sphereGeometry args={[0.036, 12, 12]} />
          <meshBasicMaterial color={on ? '#fef08a' : '#475569'} />
        </mesh>
        {on && (
          <pointLight position={[0, -0.12, 0]} color="#fbbf24" intensity={1.35} distance={2.2} decay={1.8} />
        )}
      </group>
    </group>
  );
};

/**
 * Cozy 3D Bed for Scene 4 (Rainy Night Left Character Asleep in Bed)
 */
export const CozyBed3D: React.FC<{
  breathTime: number;
}> = ({ breathTime }) => {
  const breath = Math.sin(breathTime * 1.5) * 0.018;

  return (
    <group position={[0, 0, 0.05]} rotation={[0, 0.18, 0]}>
      {/* Wooden bed frame */}
      <mesh position={[0, 0.32, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.22, 1.82]} />
        <meshStandardMaterial color="#1e2533" roughness={0.65} />
      </mesh>
      {/* Headboard at back (-Z) */}
      <mesh position={[0, 0.72, -0.86]} castShadow>
        <boxGeometry args={[0.98, 0.68, 0.07]} />
        <meshStandardMaterial color="#273142" roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[
        [-0.43, -0.80],
        [0.43, -0.80],
        [-0.43, 0.86],
        [0.43, 0.86],
      ].map(([lx, lz], i) => (
        <mesh key={`bleg-${i}`} position={[lx, 0.11, lz]} castShadow>
          <boxGeometry args={[0.07, 0.22, 0.07]} />
          <meshStandardMaterial color="#111827" roughness={0.7} />
        </mesh>
      ))}
      {/* Mattress */}
      <mesh position={[0, 0.48, 0.04]} receiveShadow>
        <boxGeometry args={[0.88, 0.14, 1.72]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {/* Pillow */}
      <mesh position={[0, 0.60, -0.58]} scale={[1.05, 0.55, 0.90]} castShadow>
        <sphereGeometry args={[0.27, 18, 18]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
      </mesh>
      {/* Cozy dark-slate blanket covering sleeping character's torso & legs */}
      <mesh position={[0, 0.58 + breath, 0.34]} castShadow receiveShadow>
        <boxGeometry args={[0.91, 0.22 + breath, 1.14]} />
        <meshStandardMaterial color="#334155" roughness={0.82} />
      </mesh>
      {/* Folded top sheet edge */}
      <mesh position={[0, 0.66 + breath, -0.22]} castShadow>
        <boxGeometry args={[0.92, 0.08, 0.14]} />
        <meshStandardMaterial color="#64748b" roughness={0.75} />
      </mesh>
    </group>
  );
};

/**
 * Umbrella + Warm Glowing Rain Lamp for Scene 4 Right Character Reading in the Rain
 */
export const RainUmbrellaAndLamp3D: React.FC<{
  swayTime: number;
}> = ({ swayTime }) => {
  const uSway = Math.sin(swayTime * 1.6) * 0.018;

  return (
    <group>
      {/* Vintage Tall Warm Street/Courtyard Lamp at right-rear of desk */}
      <group position={[0.56, 0, -0.36]}>
        {/* Cast-iron base & pole */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.10, 0.14, 0.12, 16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.28, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.036, 2.45, 14]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Curved top arm overhanging desk */}
        <mesh position={[-0.18, 2.48, 0.12]} rotation={[0.3, 0, 0.85]}>
          <cylinderGeometry args={[0.022, 0.025, 0.48, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Warm Glowing Lantern Head */}
        <group position={[-0.36, 2.38, 0.24]}>
          <mesh>
            <coneGeometry args={[0.16, 0.11, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.11, 0]}>
            <cylinderGeometry args={[0.10, 0.075, 0.16, 8]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          {/* Soft volumetric golden light cone */}
          <mesh position={[0, -0.85, 0]}>
            <coneGeometry args={[0.85, 1.65, 22, 1, true]} />
            <meshBasicMaterial
              color="#fbbf24"
              transparent
              opacity={0.09}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <pointLight position={[0, -0.18, 0]} color="#fbbf24" intensity={3.2} distance={4.8} decay={1.6} />
        </group>
      </group>

      {/* Protective 3D Domed Umbrella sheltering yellow character & open book */}
      <group position={[-0.08, 0.86, 0.02]} rotation={[0.08, 0, -0.06 + uSway]}>
        {/* Umbrella shaft mounted at side of desk */}
        <mesh position={[-0.28, 0.58, -0.12]} rotation={[0, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 1.24, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Domed canopy at height ~1.16 above desk (world y ~ 2.02) */}
        <group position={[-0.14, 1.16, -0.08]}>
          <mesh castShadow>
            <sphereGeometry args={[0.74, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44]} />
            <meshStandardMaterial
              color="#b45309"
              emissive="#78350f"
              emissiveIntensity={0.22}
              roughness={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Top ferrule tip */}
          <mesh position={[0, 0.76, 0]}>
            <coneGeometry args={[0.022, 0.08, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * Deterministic 3D Falling Rain System + Wet Ground Ripples for Scene 4
 */
export const RainSystem3D: React.FC<{
  time: number;
}> = ({ time }) => {
  const drops = useMemo(() => {
    const arr: Array<{ x: number; z: number; phase: number; speed: number; len: number }> = [];
    let s = 40404;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 140; i++) {
      arr.push({
        x: (rnd() - 0.5) * 4.8,
        z: -0.9 + rnd() * 2.4,
        phase: rnd(),
        speed: 4.6 + rnd() * 2.2,
        len: 0.16 + rnd() * 0.11,
      });
    }
    return arr;
  }, []);

  const ripples = useMemo(() => {
    const arr: Array<{ x: number; z: number; phase: number }> = [];
    let s = 90909;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 26; i++) {
      arr.push({
        x: (rnd() - 0.5) * 4.4,
        z: 0.25 + rnd() * 1.3,
        phase: rnd(),
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {drops.map((d, idx) => {
        const ySpan = 4.2;
        const y = 3.9 - (((time * d.speed + d.phase * ySpan) % ySpan));
        // Keep rain from passing directly under the right umbrella dome (world x ~ 0.08..1.65, z ~ -0.50..0.68, y < 2.15)
        if (d.x > 0.06 && d.x < 1.66 && d.z > -0.50 && d.z < 0.68 && y < 2.15) {
          return null;
        }
        const isWarmZone = d.x > 0.2 && y < 2.5;
        return (
          <mesh key={`drop-${idx}`} position={[d.x, y, d.z]} rotation={[0, 0, -0.09]}>
            <cylinderGeometry args={[0.004, 0.004, d.len, 6]} />
            <meshBasicMaterial
              color={isWarmZone ? '#fde68a' : '#93c5fd'}
              transparent
              opacity={isWarmZone ? 0.52 : 0.36}
            />
          </mesh>
        );
      })}

      {/* Expanding wet floor raindrop ripples */}
      {ripples.map((rp, idx) => {
        const p = (time * 1.3 + rp.phase) % 1.0;
        const r = 0.03 + p * 0.14;
        const op = (1 - p) * 0.42;
        return (
          <mesh key={`rip-${idx}`} position={[rp.x, 0.006, rp.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r, r + 0.012, 18]} />
            <meshBasicMaterial
              color={rp.x > 0 ? '#fcd34d' : '#7dd3fc'}
              transparent
              opacity={op}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Tall Back-Wall Window + Golden Sunrise Sun & Volumetric God-Rays (Scenes 6, 7, 8)
 */
export const BackWindowAndSunrise3D: React.FC<{
  position: [number, number, number];
  sunriseAmount: number; // 0 = dark moody night, 1 = radiant golden sunrise
  isRainy?: boolean;
}> = ({ position, sunriseAmount, isRainy = false }) => {
  const s = clamp01(sunriseAmount);
  const skyColor = useMemo(() => {
    const night = new THREE.Color(isRainy ? '#0b1526' : '#0d1321');
    const dawn = new THREE.Color('#f59e0b');
    return night.lerp(dawn, s);
  }, [s, isRainy]);

  const upperSky = useMemo(() => {
    const night = new THREE.Color('#090d16');
    const dawnTop = new THREE.Color('#fbbf24');
    return night.lerp(dawnTop, s * 0.65);
  }, [s]);

  return (
    <group position={position}>
      {/* Window Frame */}
      <mesh castShadow>
        <boxGeometry args={[0.76, 1.18, 0.06]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>
      {/* Lower warm horizon glass pane */}
      <mesh position={[0, -0.26, 0.034]}>
        <planeGeometry args={[0.66, 0.54]} />
        <meshBasicMaterial color={skyColor} />
      </mesh>
      {/* Upper sky glass pane */}
      <mesh position={[0, 0.28, 0.034]}>
        <planeGeometry args={[0.66, 0.54]} />
        <meshBasicMaterial color={upperSky} />
      </mesh>

      {/* Rising Golden Sun Disc inside window when sunriseAmount > 0.05 */}
      {s > 0.05 && (
        <mesh position={[0, -0.34 + s * 0.36, 0.038]}>
          <circleGeometry args={[0.20, 28]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={clamp01(s * 1.2)} />
        </mesh>
      )}

      {/* Window Mullions (crossbars) */}
      <mesh position={[0, 0, 0.042]}>
        <boxGeometry args={[0.68, 0.035, 0.02]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 0, 0.042]}>
        <boxGeometry args={[0.035, 1.10, 0.02]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Volumetric Sunrise Sunbeam Shafts angling forward into the room */}
      {s > 0.12 && (
        <group position={[0, 0.0, 0.08]} rotation={[0.68, 0, 0]}>
          <mesh position={[0, -0.8, 0.55]}>
            <coneGeometry args={[0.72, 2.5, 20, 1, true]} />
            <meshBasicMaterial
              color="#fde047"
              transparent
              opacity={s * 0.11}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <pointLight
            position={[0, 0.1, 0.35]}
            color="#fbbf24"
            intensity={s * 2.8}
            distance={5.5}
            decay={1.5}
          />
        </group>
      )}
    </group>
  );
};
