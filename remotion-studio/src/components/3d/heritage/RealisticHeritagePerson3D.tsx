import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type HeritagePersonAction =
  | 'auto'
  | 'idle'
  | 'walk'
  | 'talk'
  | 'handshake'
  | 'work'
  | 'wave'
  | 'carry'
  | 'sit';

export type HeritagePersonOutfit =
  | 'casual'
  | 'panjabi'
  | 'suit'
  | 'sari'
  | 'worker'
  | 'uniform'
  | 'lungi';

export type HeritagePersonHat =
  | 'none'
  | 'turban'
  | 'cap'
  | 'tupi'
  | 'colonial'
  | 'helmet';

export interface HeritagePerson3DProps {
  position: [number, number, number];
  rotationY?: number;
  shirtColor?: string;
  lowerColor?: string;
  skinColor?: string;
  hairColor?: string;
  accentColor?: string;
  t?: number;
  phase?: number;
  /** Legacy boolean walk toggle (100% supported; overridden if `action` is set explicitly) */
  walking?: boolean;
  /** Legacy brick-carrying toggle (100% supported) */
  carryingBricks?: boolean;
  /** Explicit lifelike biomechanical action */
  action?: HeritagePersonAction;
  /** Detailed Bangladeshi / historical clothing silhouette */
  outfit?: HeritagePersonOutfit;
  /** Subtle anatomical build & hair style */
  gender?: 'male' | 'female';
  hat?: HeritagePersonHat;
  /** Optional surgical/dust mask */
  masked?: boolean;
  /** Optional extra head look yaw (-0.6..0.6 rad) */
  headYaw?: number;
  /** Optional extra head look pitch (-0.4..0.4 rad) */
  headPitch?: number;
  scale?: number;
}

const DEFAULT_SKIN_TONES = ['#c8936e', '#bd8560', '#d2a17d', '#b17854', '#c79573'];

function pickSkinTone(phase: number): string {
  const idx = Math.abs(Math.round(phase * 13)) % DEFAULT_SKIN_TONES.length;
  return DEFAULT_SKIN_TONES[idx];
}

/**
 * Upgraded Seamless Articulated PBR 3D Human for the Heritage 3D Series (~1.71m real human proportions).
 *
 * Improvements over legacy mannequin:
 * - Zero joint gaps: continuous knee, elbow, hip, ankle & tucked shoulder spheres with overlapping limbs
 * - True multi-joint biomechanical gait (pelvis bounce/sway/yaw, counter-rotating torso, flexed swing knee,
 *   heel-strike & toe-off ankle flexion, elbow-bent counter-swinging arms, natural weight shift & breathing)
 * - Recessed natural lidded blinking eyes, sculpted nose/ears/chin, layered hair with back nape & sideburns
 * - Authentic Bangladeshi & historical outfits: Panjabi+Tupi, Draped Sari+Anchol, Tailored Suit+Lapels,
 *   Reflective Worker Vest+Hard Hat, Uniform+Epaulettes, Rural Lungi+Turban, Casual
 * - 100% drop-in compatible with all existing HeritagePerson3D & StylizedPerson3D calls
 */
export const RealisticHeritagePerson3D: React.FC<HeritagePerson3DProps> = ({
  position,
  rotationY = 0,
  shirtColor = '#ebe6dc',
  lowerColor = '#334155',
  skinColor,
  hairColor = '#1c1816',
  accentColor = '#d4a64a',
  t = 0,
  phase = 0,
  walking = true,
  carryingBricks = false,
  action = 'auto',
  outfit = 'casual',
  gender,
  hat = 'none',
  masked = false,
  headYaw = 0,
  headPitch = 0,
  scale = 1,
}) => {
  // Always alive on Remotion timeline even when legacy callers pass t=0
  let remotionT = 0;
  try {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    remotionT = frame / Math.max(1, fps);
  } catch {
    remotionT = 0;
  }
  const animT = t > 0.0001 ? t : remotionT;
  const seed = phase + position[0] * 0.37 + position[2] * 0.23;
  const localT = animT + seed * 0.45;

  const isFemale = gender === 'female' || outfit === 'sari';
  const resolvedSkin = skinColor ?? pickSkinTone(seed);
  const resolvedAction: Exclude<HeritagePersonAction, 'auto'> =
    action !== 'auto'
      ? action
      : carryingBricks
      ? 'carry'
      : walking
      ? 'walk'
      : 'idle';

  const isWalking = resolvedAction === 'walk' || (resolvedAction === 'carry' && walking);
  const isSeated = resolvedAction === 'sit';

  // ---- BIOMECHANICAL GAIT & IDLE KINEMATICS ----
  const gaitFreq = resolvedAction === 'carry' ? 4.4 : 5.4;
  const gaitPhase = animT * gaitFreq + seed * 1.7;
  const sL = Math.sin(gaitPhase);
  const cL = Math.cos(gaitPhase);
  const sR = -sL;
  const cR = -cL;

  const breathe = Math.sin(localT * 2.1) * 0.009;
  const idleSwayX = !isWalking && !isSeated ? Math.sin(localT * 1.05) * 0.014 : 0;
  const idleWeightRoll = !isWalking && !isSeated ? Math.sin(localT * 1.05) * 0.025 : 0;

  const strideAmp = resolvedAction === 'carry' ? 0.32 : 0.44;
  const pelvisBob = isWalking
    ? Math.abs(Math.cos(gaitPhase)) * 0.036 - 0.018
    : isSeated
    ? -0.35
    : Math.sin(localT * 2.1) * 0.005;
  const pelvisSwayX = isWalking ? Math.sin(gaitPhase) * 0.022 : idleSwayX;
  const pelvisYaw = isWalking ? Math.sin(gaitPhase) * 0.09 : Math.sin(localT * 0.65) * 0.03;
  const pelvisRoll = isWalking ? Math.cos(gaitPhase) * 0.038 : idleWeightRoll;

  let torsoYaw = isWalking ? -Math.sin(gaitPhase) * 0.11 : Math.sin(localT * 0.8) * 0.045;
  let torsoPitch = isWalking ? 0.04 : 0.01 + Math.sin(localT * 1.4) * 0.012;
  let torsoRoll = isWalking ? -Math.cos(gaitPhase) * 0.028 : -idleWeightRoll * 0.55;

  // Legs: Hip pitch, Knee bend (+X bends shin backward), Ankle pitch
  let lHipX = 0;
  let rHipX = 0;
  let lKneeX = 0.04;
  let rKneeX = 0.04;
  let lAnkleX = 0;
  let rAnkleX = 0;

  if (isWalking) {
    lHipX = -sL * strideAmp;
    rHipX = -sR * strideAmp;
    const lSwingLift = Math.max(0, cL);
    const rSwingLift = Math.max(0, cR);
    const lStance = Math.max(0, -cL);
    const rStance = Math.max(0, -cR);
    lKneeX = 0.05 + lSwingLift * 0.72 + lStance * 0.08;
    rKneeX = 0.05 + rSwingLift * 0.72 + rStance * 0.08;
    lAnkleX = -sL * 0.18 - lSwingLift * 0.12;
    rAnkleX = -sR * 0.18 - rSwingLift * 0.12;
  } else if (isSeated) {
    lHipX = -1.48;
    rHipX = -1.48;
    lKneeX = 1.48;
    rKneeX = 1.48;
    lAnkleX = 0.05;
    rAnkleX = 0.05;
  } else {
    lHipX = -0.025 + idleWeightRoll * 0.3;
    rHipX = 0.03 - idleWeightRoll * 0.3;
    lKneeX = 0.05;
    rKneeX = 0.07;
  }

  // Arms: Shoulder pitch (X), Shoulder abduction (Z), Elbow flexion (X negative bends forearm forward/up)
  let lShX = 0.04;
  let rShX = 0.04;
  let lShZ = isFemale ? 0.08 : 0.1;
  let rShZ = isFemale ? -0.08 : -0.1;
  let lElbX = -0.18;
  let rElbX = -0.18;
  let lElbZ = 0;
  let rElbZ = 0;

  // Head & subtle expression
  let headX = headPitch + Math.sin(localT * 1.25) * 0.03;
  let headY = headYaw + Math.sin(localT * 0.72) * 0.085;
  let headZ = Math.sin(localT * 0.95) * 0.02;
  let mouthTalk = 0;

  if (resolvedAction === 'walk') {
    lShX = sL * 0.38;
    rShX = sR * 0.38;
    lElbX = -0.22 - Math.max(0, -sL) * 0.38;
    rElbX = -0.22 - Math.max(0, -sR) * 0.38;
  } else if (resolvedAction === 'carry') {
    lShX = -2.15;
    rShX = -2.15;
    lShZ = 0.58;
    rShZ = -0.58;
    lElbX = -1.1;
    rElbX = -1.1;
    lElbZ = -0.42;
    rElbZ = 0.42;
    headX = headPitch + 0.02;
    headY = headYaw * 0.35;
  } else if (resolvedAction === 'talk') {
    const g1 = Math.sin(localT * 3.6);
    const g2 = Math.cos(localT * 2.8);
    torsoPitch = 0.035 + Math.sin(localT * 1.8) * 0.025;
    torsoYaw = Math.sin(localT * 1.25) * 0.08;
    lShX = -0.28 + g1 * 0.18;
    rShX = -0.42 - g2 * 0.22;
    lShZ = 0.18 + Math.abs(g1) * 0.08;
    rShZ = -0.18 - Math.abs(g2) * 0.1;
    lElbX = -0.85 + g1 * 0.22;
    rElbX = -1.02 - g2 * 0.24;
    headX = headPitch + Math.sin(localT * 4.2) * 0.055;
    headY = headYaw + Math.sin(localT * 1.6) * 0.12;
    mouthTalk = Math.max(0, Math.sin(localT * 13.0)) * 0.85;
  } else if (resolvedAction === 'handshake') {
    torsoPitch = 0.07;
    torsoYaw = -0.1;
    rShX = -0.78 + Math.sin(localT * 6.2) * 0.06;
    rShZ = -0.06;
    rElbX = -0.42 + Math.sin(localT * 6.2) * 0.07;
    lShX = 0.06;
    lElbX = -0.2;
    headX = headPitch + 0.05 + Math.sin(localT * 3.0) * 0.035;
    headY = headYaw;
  } else if (resolvedAction === 'work') {
    const w1 = Math.sin(localT * 3.2);
    const w2 = Math.cos(localT * 2.6);
    torsoPitch = 0.08;
    lShX = -0.58 + w1 * 0.08;
    rShX = -0.64 + w2 * 0.1;
    lShZ = 0.14;
    rShZ = -0.14;
    lElbX = -0.84 + w1 * 0.12;
    rElbX = -0.88 - w2 * 0.12;
    headX = headPitch + 0.11 + Math.sin(localT * 1.5) * 0.035;
    headY = headYaw + Math.sin(localT * 1.15) * 0.16;
  } else if (resolvedAction === 'wave') {
    // Graceful side-raised wave (never blocks face!)
    const wv = Math.sin(localT * 7.8);
    rShX = -0.35;
    rShZ = 2.15 + wv * 0.16;
    rElbX = -0.18;
    rElbZ = 0.55 + wv * 0.24;
    lShX = 0.05;
    lElbX = -0.2;
    torsoRoll = -0.035 + wv * 0.02;
    headX = headPitch - 0.03;
    headY = headYaw + wv * 0.05;
  } else {
    lShX = 0.03 + Math.sin(localT * 1.1) * 0.025;
    rShX = 0.03 - Math.sin(localT * 1.1 + 1.2) * 0.025;
    lElbX = -0.18 - Math.sin(localT * 1.3) * 0.035;
    rElbX = -0.2 + Math.sin(localT * 1.2) * 0.035;
  }

  // Natural deterministic eye blink every ~3.2s
  const blinkCycle = ((animT + Math.abs(seed) * 0.73) * 0.31) % 1;
  const eyeScaleY = blinkCycle > 0.945 ? 0.1 : 1.0;

  // Natural anatomical proportions (tucked shoulders, smooth chest-to-waist taper, ~1.71m height)
  const shoulderW = isFemale ? 0.175 : 0.205;
  const chestW = isFemale ? 0.165 : 0.195;
  const waistW = isFemale ? 0.132 : 0.158;
  const hipW = isFemale ? 0.172 : 0.164;
  const sleeveColor = outfit === 'worker' ? '#e2e8f0' : shirtColor;
  const shoeColor =
    outfit === 'worker' ? '#57361d' : outfit === 'lungi' ? '#4a3525' : '#1b1f26';

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale, scale]}
    >
      {/* PELVIS ROOT (y = 0.86m -> soles cleanly touch y = 0.000, head center at 1.565m) */}
      <group
        position={[pelvisSwayX, 0.86 + pelvisBob, 0]}
        rotation={[0, pelvisYaw, pelvisRoll]}
      >
        {/* Sculpted Pelvis / Hip Core */}
        <mesh castShadow receiveShadow position={[0, 0.015, 0]} scale={[1.05, 0.84, 0.76]}>
          <sphereGeometry args={[hipW, 16, 12]} />
          <meshStandardMaterial color={lowerColor} roughness={0.82} />
        </mesh>

        {/* Belt detail on casual/uniform/worker (omitted on suit to prevent jacket-hem z-fighting!) */}
        {(outfit === 'casual' || outfit === 'uniform' || outfit === 'worker') && (
          <group position={[0, 0.072, 0]}>
            <mesh castShadow scale={[1.05, 1, 0.77]}>
              <cylinderGeometry args={[waistW + 0.012, waistW + 0.015, 0.044, 18]} />
              <meshStandardMaterial color="#1f1b18" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0, waistW * 0.78]}>
              <boxGeometry args={[0.05, 0.038, 0.016]} />
              <meshStandardMaterial color="#d4a64a" metalness={0.72} roughness={0.28} />
            </mesh>
          </group>
        )}

        {/* Draped Sari Skirt OR Lungi Wrap OR Seamless Multi-Joint Legs */}
        {outfit === 'sari' ? (
          <group position={[0, -0.41, 0]}>
            <mesh castShadow receiveShadow position={[0, 0.02, 0]} scale={[1.06, 1, 0.84]}>
              <cylinderGeometry args={[0.16, 0.238, 0.82, 22]} />
              <meshStandardMaterial color={lowerColor} roughness={0.74} />
            </mesh>
            {/* Front center sari pleats */}
            <mesh castShadow position={[0, 0, 0.162]} rotation={[0.05, 0, 0]}>
              <boxGeometry args={[0.085, 0.8, 0.035]} />
              <meshStandardMaterial color={lowerColor} roughness={0.7} />
            </mesh>
            {/* Woven golden border hem */}
            <mesh position={[0, -0.37, 0]} scale={[1.06, 1, 0.84]}>
              <cylinderGeometry args={[0.234, 0.24, 0.052, 22]} />
              <meshStandardMaterial color={accentColor} metalness={0.32} roughness={0.4} />
            </mesh>
            {/* Feet peeking beneath sari */}
            <mesh castShadow position={[-0.082, -0.42, 0.04 + (isWalking ? sL * 0.085 : 0)]}>
              <boxGeometry args={[0.082, 0.046, 0.165]} />
              <meshStandardMaterial color={shoeColor} roughness={0.48} />
            </mesh>
            <mesh castShadow position={[0.082, -0.42, 0.04 + (isWalking ? sR * 0.085 : 0)]}>
              <boxGeometry args={[0.082, 0.046, 0.165]} />
              <meshStandardMaterial color={shoeColor} roughness={0.48} />
            </mesh>
          </group>
        ) : outfit === 'lungi' ? (
          <group>
            <mesh castShadow receiveShadow position={[0, -0.32, 0]} scale={[1.04, 1, 0.82]}>
              <cylinderGeometry args={[0.16, 0.208, 0.68, 20]} />
              <meshStandardMaterial color={lowerColor} roughness={0.84} />
            </mesh>
            <mesh position={[0, -0.62, 0]} scale={[1.04, 1, 0.82]}>
              <cylinderGeometry args={[0.206, 0.21, 0.05, 20]} />
              <meshStandardMaterial color={accentColor} roughness={0.82} />
            </mesh>
            {[
              [-0.088, lHipX * 0.42],
              [0.088, rHipX * 0.42],
            ].map(([lx, ang], idx) => (
              <group key={`lfoot-${idx}`} position={[lx, -0.64, 0]} rotation={[ang, 0, 0]}>
                <mesh castShadow position={[0, -0.1, 0]}>
                  <cylinderGeometry args={[0.041, 0.036, 0.2, 12]} />
                  <meshPhysicalMaterial color={resolvedSkin} roughness={0.55} />
                </mesh>
                <mesh castShadow position={[0, -0.195, 0.038]}>
                  <boxGeometry args={[0.086, 0.04, 0.18]} />
                  <meshStandardMaterial color={shoeColor} roughness={0.68} />
                </mesh>
              </group>
            ))}
          </group>
        ) : (
          /* SEAMLESS MULTI-JOINT LEGS: overlapping capsules + continuous knee & ankle spheres! */
          <>
            {[
              { side: -1, hipX: lHipX, kneeX: lKneeX, ankleX: lAnkleX },
              { side: 1, hipX: rHipX, kneeX: rKneeX, ankleX: rAnkleX },
            ].map(({ side, hipX, kneeX, ankleX }) => (
              <group key={`leg-${side}`} position={[side * 0.094, -0.02, 0]} rotation={[hipX, 0, 0]}>
                {/* Hip Socket Cap */}
                <mesh castShadow>
                  <sphereGeometry args={[0.072, 12, 10]} />
                  <meshStandardMaterial color={lowerColor} roughness={0.82} />
                </mesh>
                {/* Upper Thigh (tapered cylinder + overlapping length to eliminate any gap!) */}
                <mesh castShadow receiveShadow position={[0, -0.195, 0]}>
                  <cylinderGeometry args={[0.071, 0.059, 0.39, 14]} />
                  <meshStandardMaterial color={lowerColor} roughness={0.82} />
                </mesh>
                {/* Articulated Knee Joint Sphere (seamless continuous bend!) */}
                <group position={[0, -0.39, 0]} rotation={[kneeX, 0, 0]}>
                  <mesh castShadow>
                    <sphereGeometry args={[0.059, 12, 10]} />
                    <meshStandardMaterial color={lowerColor} roughness={0.82} />
                  </mesh>
                  {/* Tapered Lower Leg / Trouser Cuff */}
                  <mesh castShadow receiveShadow position={[0, -0.185, 0]}>
                    <cylinderGeometry args={[0.058, 0.046, 0.37, 14]} />
                    <meshStandardMaterial color={lowerColor} roughness={0.82} />
                  </mesh>
                  {/* Seamless Ankle Joint + Sculpted Leather Shoe / Boot */}
                  <group position={[0, -0.37, 0]} rotation={[ankleX, 0, 0]}>
                    <mesh castShadow>
                      <sphereGeometry args={[0.045, 10, 8]} />
                      <meshStandardMaterial color={lowerColor} roughness={0.82} />
                    </mesh>
                    <mesh castShadow position={[0, -0.032, 0.035]}>
                      <boxGeometry args={[0.092, 0.062, 0.2]} />
                      <meshStandardMaterial color={shoeColor} roughness={0.42} metalness={0.08} />
                    </mesh>
                    <mesh castShadow position={[0, -0.038, 0.128]} scale={[1, 0.7, 1]}>
                      <sphereGeometry args={[0.046, 10, 8]} />
                      <meshStandardMaterial color={shoeColor} roughness={0.38} />
                    </mesh>
                    <mesh position={[0, -0.071, 0.042]}>
                      <boxGeometry args={[0.098, 0.016, 0.215]} />
                      <meshStandardMaterial color="#111318" roughness={0.85} />
                    </mesh>
                  </group>
                </group>
              </group>
            ))}
          </>
        )}

        {/* SPINE & UPPER TORSO */}
        <group position={[0, 0.07, 0]} rotation={[torsoPitch, torsoYaw, torsoRoll]}>
          {/* Tapered Mid-Torso / Ribcage */}
          <mesh
            castShadow
            receiveShadow
            position={[0, 0.21 + breathe, 0]}
            scale={[1.04, 1 + breathe * 0.8, 0.75]}
          >
            <cylinderGeometry args={[chestW, waistW, 0.42, 18]} />
            <meshStandardMaterial color={shirtColor} roughness={0.76} />
          </mesh>
          {/* Smooth Upper Chest / Trapezius Yoke */}
          <mesh
            castShadow
            receiveShadow
            position={[0, 0.4 + breathe, 0]}
            scale={[1.08, 0.48, 0.76]}
          >
            <sphereGeometry args={[chestW, 18, 12]} />
            <meshStandardMaterial color={shirtColor} roughness={0.74} />
          </mesh>

          {/* Panjabi Lower Kurta Skirt + Embroidered Placket + Mandarin Collar */}
          {outfit === 'panjabi' && (
            <>
              <mesh castShadow position={[0, -0.08, 0]} scale={[1.06, 1, 0.79]}>
                <cylinderGeometry args={[waistW + 0.008, hipW + 0.028, 0.26, 18]} />
                <meshStandardMaterial color={shirtColor} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.31, chestW * 0.74]}>
                <boxGeometry args={[0.042, 0.24, 0.015]} />
                <meshStandardMaterial color={accentColor} roughness={0.42} metalness={0.25} />
              </mesh>
              <mesh castShadow position={[0, 0.47, 0]}>
                <cylinderGeometry args={[0.068, 0.078, 0.052, 16]} />
                <meshStandardMaterial color={shirtColor} roughness={0.75} />
              </mesh>
            </>
          )}

          {/* Sari Diagonal Anchol Drape */}
          {outfit === 'sari' && (
            <mesh castShadow position={[0.01, 0.23, 0.012]} rotation={[0, 0, -0.48]}>
              <boxGeometry args={[0.1, 0.54, 0.29]} />
              <meshStandardMaterial color={lowerColor} roughness={0.72} />
            </mesh>
          )}

          {/* Tailored Suit Jacket: Proper Inverted White Shirt V, Left/Right Lapels & Necktie */}
          {outfit === 'suit' && (
            <>
              {/* Clean Jacket Skirt Tail */}
              <mesh castShadow position={[0, -0.03, 0]} scale={[1.06, 1, 0.78]}>
                <cylinderGeometry args={[waistW + 0.01, hipW + 0.018, 0.17, 18]} />
                <meshStandardMaterial color={shirtColor} roughness={0.72} />
              </mesh>
              {/* Inverted White Dress Shirt V-Neck (flattened flush to chest!) */}
              <mesh position={[0, 0.34, chestW * 0.745]} rotation={[0, 0, Math.PI]} scale={[1, 1, 0.14]}>
                <coneGeometry args={[0.072, 0.22, 4]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.55} />
              </mesh>
              {/* Crisp Necktie Centered Over Shirt V */}
              <mesh position={[0, 0.27, chestW * 0.755]}>
                <boxGeometry args={[0.032, 0.22, 0.014]} />
                <meshStandardMaterial color={accentColor} roughness={0.4} />
              </mesh>
              {/* Tailored Suit Lapels Framing V-Neck */}
              {[-1, 1].map((lx) => (
                <mesh
                  key={`lp-${lx}`}
                  position={[lx * 0.054, 0.33, chestW * 0.735]}
                  rotation={[0, 0, lx * -0.26]}
                >
                  <boxGeometry args={[0.038, 0.23, 0.018]} />
                  <meshStandardMaterial color={shirtColor} roughness={0.68} />
                </mesh>
              ))}
              {/* Suit Jacket Buttons */}
              {[0.14, 0.06].map((by, i) => (
                <mesh key={`bt-${i}`} position={[0, by, chestW * 0.73]}>
                  <cylinderGeometry args={[0.012, 0.012, 0.012, 8]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.35} />
                </mesh>
              ))}
            </>
          )}

          {/* High-Visibility Safety Vest Reflective Stripes */}
          {outfit === 'worker' && (
            <>
              <mesh position={[0, 0.15, 0]} scale={[1.06, 1, 0.77]}>
                <cylinderGeometry args={[waistW + 0.018, waistW + 0.014, 0.04, 18]} />
                <meshStandardMaterial color="#e2e8f0" emissive="#fef08a" emissiveIntensity={0.24} roughness={0.38} />
              </mesh>
              <mesh position={[0, 0.27, 0]} scale={[1.06, 1, 0.77]}>
                <cylinderGeometry args={[chestW - 0.008, waistW + 0.02, 0.038, 18]} />
                <meshStandardMaterial color="#e2e8f0" emissive="#fef08a" emissiveIntensity={0.24} roughness={0.38} />
              </mesh>
              {[-0.088, 0.088].map((vx, i) => (
                <mesh key={`vs-${i}`} position={[vx, 0.33, chestW * 0.73]}>
                  <boxGeometry args={[0.034, 0.23, 0.015]} />
                  <meshStandardMaterial color="#f1f5f9" emissive="#fef08a" emissiveIntensity={0.22} />
                </mesh>
              ))}
            </>
          )}

          {/* Collar on Casual / Uniform */}
          {(outfit === 'casual' || outfit === 'uniform') && (
            <mesh castShadow position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.068, 0.082, 0.048, 16]} />
              <meshStandardMaterial color={shirtColor} roughness={0.74} />
            </mesh>
          )}
          {outfit === 'uniform' && (
            <>
              {[-0.155, 0.155].map((ex, i) => (
                <mesh key={`ep-${i}`} position={[ex, 0.47, 0]}>
                  <boxGeometry args={[0.08, 0.02, 0.048]} />
                  <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.35} />
                </mesh>
              ))}
            </>
          )}

          {/* SEAMLESS ARTICULATED ARMS (Tucked Shoulder -> Upper Arm -> Elbow Sphere -> Forearm -> Hand) */}
          {[
            { side: -1, shX: lShX, shZ: lShZ, elbX: lElbX, elbZ: lElbZ },
            { side: 1, shX: rShX, shZ: rShZ, elbX: rElbX, elbZ: rElbZ },
          ].map(({ side, shX, shZ, elbX, elbZ }) => {
            const forearmCol =
              outfit === 'sari' || outfit === 'lungi' ? resolvedSkin : sleeveColor;
            const forearmRough = outfit === 'sari' || outfit === 'lungi' ? 0.52 : 0.76;
            return (
              <group
                key={`arm-${side}`}
                position={[side * shoulderW, 0.39 + breathe, 0]}
                rotation={[shX, 0, shZ]}
              >
                {/* Tucked Smooth Deltoid Shoulder Cap */}
                <mesh castShadow>
                  <sphereGeometry args={[0.052, 12, 10]} />
                  <meshStandardMaterial color={sleeveColor} roughness={0.76} />
                </mesh>
                {/* Tapered Upper Arm */}
                <mesh castShadow position={[0, -0.128, 0]}>
                  <cylinderGeometry args={[0.048, 0.041, 0.256, 12]} />
                  <meshStandardMaterial color={sleeveColor} roughness={0.76} />
                </mesh>
                {/* Seamless Elbow Joint Sphere */}
                <group position={[0, -0.255, 0]} rotation={[elbX, 0, elbZ]}>
                  <mesh castShadow>
                    <sphereGeometry args={[0.041, 10, 8]} />
                    <meshStandardMaterial color={forearmCol} roughness={forearmRough} />
                  </mesh>
                  {/* Tapered Forearm */}
                  <mesh castShadow position={[0, -0.118, 0]}>
                    <cylinderGeometry args={[0.04, 0.032, 0.236, 12]} />
                    <meshStandardMaterial color={forearmCol} roughness={forearmRough} />
                  </mesh>
                  {/* Wrist & Sculpted Natural Hand */}
                  <group position={[0, -0.242, 0]}>
                    <mesh castShadow scale={[0.7, 1.05, 0.9]}>
                      <sphereGeometry args={[0.04, 12, 10]} />
                      <meshPhysicalMaterial color={resolvedSkin} roughness={0.5} sheen={0.18} />
                    </mesh>
                    <mesh castShadow position={[-side * 0.022, 0.004, 0.028]} rotation={[0.4, 0, side * 0.4]}>
                      <capsuleGeometry args={[0.011, 0.024, 6, 8]} />
                      <meshPhysicalMaterial color={resolvedSkin} roughness={0.5} />
                    </mesh>
                  </group>
                </group>
              </group>
            );
          })}

          {/* NECK & REALISTIC SCULPTED HEAD */}
          <group position={[0, 0.45 + breathe, 0]}>
            <mesh castShadow position={[0, 0.042, 0]}>
              <cylinderGeometry args={[0.052, 0.062, 0.1, 14]} />
              <meshPhysicalMaterial color={resolvedSkin} roughness={0.52} sheen={0.18} />
            </mesh>

            <group position={[0, 0.185, 0.008]} rotation={[headX, headY, headZ]}>
              {/* Sculpted Cranium */}
              <mesh castShadow receiveShadow scale={[0.88, 1.04, 0.94]}>
                <sphereGeometry args={[0.146, 24, 20]} />
                <meshPhysicalMaterial
                  color={resolvedSkin}
                  roughness={0.48}
                  sheen={0.2}
                  sheenColor="#ffe4cc"
                />
              </mesh>
              {/* Natural Jaw & Chin Taper */}
              <mesh castShadow position={[0, -0.086, 0.03]} scale={[0.75, 0.72, 0.84]}>
                <sphereGeometry args={[0.088, 14, 12]} />
                <meshPhysicalMaterial color={resolvedSkin} roughness={0.5} />
              </mesh>

              {/* Ears */}
              {[-1, 1].map((sx) => (
                <mesh
                  key={`ear-${sx}`}
                  castShadow
                  position={[sx * 0.128, -0.008, -0.008]}
                  scale={[0.44, 1.0, 0.6]}
                >
                  <sphereGeometry args={[0.032, 10, 10]} />
                  <meshPhysicalMaterial color={resolvedSkin} roughness={0.54} />
                </mesh>
              ))}

              {/* Refined Nose Bridge */}
              <mesh castShadow position={[0, -0.016, 0.132]} rotation={[0.24, 0, 0]}>
                <capsuleGeometry args={[0.013, 0.028, 6, 10]} />
                <meshPhysicalMaterial color={resolvedSkin} roughness={0.48} />
              </mesh>

              {/* Recessed Natural Lidded Eyes (sits cleanly inside face contour in profile!) */}
              {[-1, 1].map((sx) => (
                <group key={`eye-${sx}`} position={[sx * 0.048, 0.016, 0.118]}>
                  {/* Subtle skin-toned upper eyelid hood */}
                  <mesh position={[0, 0.009, 0.004]} scale={[1.18, 0.55, 0.68]}>
                    <sphereGeometry args={[0.019, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                    <meshPhysicalMaterial color={resolvedSkin} roughness={0.52} />
                  </mesh>
                  {/* Flattened natural eyeball with iris & tiny specular catchlight */}
                  <group scale={[1.05, 0.78 * eyeScaleY, 0.52]}>
                    <mesh>
                      <sphereGeometry args={[0.019, 12, 12]} />
                      <meshStandardMaterial color="#f5f5f4" roughness={0.22} />
                    </mesh>
                    <mesh position={[0, 0, 0.013]}>
                      <sphereGeometry args={[0.011, 12, 12]} />
                      <meshStandardMaterial color="#23160e" roughness={0.14} />
                    </mesh>
                    <mesh position={[-0.003, 0.004, 0.022]}>
                      <sphereGeometry args={[0.0032, 8, 8]} />
                      <meshBasicMaterial color="#ffffff" />
                    </mesh>
                  </group>
                </group>
              ))}

              {/* Natural Soft Eyebrows */}
              {[-1, 1].map((sx) => (
                <mesh
                  key={`br-${sx}`}
                  position={[sx * 0.049, 0.044, 0.123]}
                  rotation={[0, 0, sx * -0.07]}
                >
                  <capsuleGeometry args={[0.0055, 0.03, 6, 8]} />
                  <meshStandardMaterial color={hairColor} roughness={0.85} />
                </mesh>
              ))}

              {/* Natural Sculpted Lips / Animated Speech */}
              {!masked && (
                <mesh
                  position={[0, -0.068, 0.121]}
                  rotation={[0.08, 0, Math.PI]}
                  scale={[1, 0.8 + mouthTalk * 0.9, 0.7]}
                >
                  <torusGeometry args={[0.022, 0.0055, 8, 16, Math.PI]} />
                  <meshStandardMaterial color="#8c4740" roughness={0.55} />
                </mesh>
              )}

              {/* Optional Surgical Mask */}
              {masked && (
                <mesh castShadow position={[0, -0.052, 0.121]}>
                  <boxGeometry args={[0.142, 0.084, 0.044]} />
                  <meshStandardMaterial color="#e0f2fe" roughness={0.62} />
                </mesh>
              )}

              {/* Realistic Multi-Part Sculpted Hair (Crown + Full Back Nape + Sideburns — NO floating bowl cut!) */}
              {hat !== 'turban' && hat !== 'helmet' && (
                <group>
                  {/* Top Crown Hair */}
                  <mesh castShadow position={[0, 0.034, -0.012]} scale={[0.92, 0.98, 0.99]}>
                    <sphereGeometry args={[0.151, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
                    <meshStandardMaterial color={hairColor} roughness={0.84} />
                  </mesh>
                  {/* Full Back-of-Head Hair Sweep down to nape */}
                  <mesh castShadow position={[0, -0.018, -0.038]} scale={[0.88, 0.96, 0.86]}>
                    <sphereGeometry args={[0.136, 18, 14]} />
                    <meshStandardMaterial color={hairColor} roughness={0.84} />
                  </mesh>
                  {/* Side Temples / Sideburns framing ears cleanly */}
                  {[-1, 1].map((sx) => (
                    <mesh key={`sb-${sx}`} castShadow position={[sx * 0.118, 0.008, 0.01]}>
                      <boxGeometry args={[0.026, 0.068, 0.068]} />
                      <meshStandardMaterial color={hairColor} roughness={0.84} />
                    </mesh>
                  ))}
                  {/* Female Traditional Back Bun */}
                  {isFemale && (
                    <mesh castShadow position={[0, -0.028, -0.158]}>
                      <sphereGeometry args={[0.072, 16, 14]} />
                      <meshStandardMaterial color={hairColor} roughness={0.82} />
                    </mesh>
                  )}
                </group>
              )}

              {/* Era & Role-Accurate Headgear */}
              {hat === 'turban' && (
                <group position={[0, 0.09, -0.005]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.146, 0.132, 0.105, 18]} />
                    <meshStandardMaterial color="#f2ead8" roughness={0.84} />
                  </mesh>
                  <mesh castShadow position={[0, 0.032, 0]} rotation={[0.15, 0, 0.12]}>
                    <torusGeometry args={[0.124, 0.035, 8, 18]} />
                    <meshStandardMaterial color="#e5dac2" roughness={0.85} />
                  </mesh>
                </group>
              )}

              {hat === 'tupi' && (
                <mesh castShadow position={[0, 0.095, -0.005]}>
                  <cylinderGeometry args={[0.124, 0.138, 0.082, 18]} />
                  <meshStandardMaterial color="#f8f6f0" roughness={0.78} />
                </mesh>
              )}

              {hat === 'cap' && (
                <group position={[0, 0.092, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.134, 0.142, 0.076, 16]} />
                    <meshStandardMaterial color="#374151" roughness={0.72} />
                  </mesh>
                  <mesh castShadow position={[0, -0.024, 0.102]} rotation={[0.08, 0, 0]}>
                    <boxGeometry args={[0.148, 0.02, 0.115]} />
                    <meshStandardMaterial color="#1f2937" roughness={0.55} />
                  </mesh>
                </group>
              )}

              {hat === 'colonial' && (
                <group position={[0, 0.092, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.205, 0.225, 0.032, 18]} />
                    <meshStandardMaterial color="#e6dec8" roughness={0.75} />
                  </mesh>
                  <mesh castShadow position={[0, 0.052, 0]}>
                    <sphereGeometry args={[0.136, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                    <meshStandardMaterial color="#e6dec8" roughness={0.75} />
                  </mesh>
                </group>
              )}

              {hat === 'helmet' && (
                <group position={[0, 0.078, 0]}>
                  {/* Back hair peeking under helmet */}
                  <mesh castShadow position={[0, -0.095, -0.04]} scale={[0.86, 0.85, 0.82]}>
                    <sphereGeometry args={[0.128, 16, 12]} />
                    <meshStandardMaterial color={hairColor} roughness={0.85} />
                  </mesh>
                  <mesh castShadow>
                    <sphereGeometry args={[0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                    <meshStandardMaterial color="#facc15" roughness={0.34} metalness={0.12} />
                  </mesh>
                  <mesh castShadow position={[0, -0.015, 0.03]}>
                    <cylinderGeometry args={[0.172, 0.182, 0.026, 18]} />
                    <meshStandardMaterial color="#eab308" roughness={0.36} />
                  </mesh>
                  <mesh castShadow position={[0, 0.142, 0]}>
                    <boxGeometry args={[0.042, 0.032, 0.215]} />
                    <meshStandardMaterial color="#facc15" roughness={0.34} />
                  </mesh>
                </group>
              )}

              {/* Brick Basket on Head when carryingBricks is enabled */}
              {carryingBricks && (
                <group position={[0, 0.178, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.235, 0.148, 0.096, 14]} />
                    <meshStandardMaterial color="#7b5a3c" roughness={0.88} />
                  </mesh>
                  <mesh castShadow position={[-0.05, 0.082, 0]}>
                    <boxGeometry args={[0.138, 0.082, 0.195]} />
                    <meshStandardMaterial color="#a64b34" roughness={0.88} />
                  </mesh>
                  <mesh castShadow position={[0.078, 0.078, 0.02]}>
                    <boxGeometry args={[0.118, 0.078, 0.178]} />
                    <meshStandardMaterial color="#913d28" roughness={0.88} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
