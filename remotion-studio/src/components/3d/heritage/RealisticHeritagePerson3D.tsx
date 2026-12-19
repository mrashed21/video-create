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
  /** Legacy boolean walk toggle (still 100% supported; overridden if `action` is set explicitly) */
  walking?: boolean;
  /** Legacy brick-carrying toggle (still 100% supported) */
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

const DEFAULT_SKIN_TONES = ['#c99672', '#be8863', '#d4a37f', '#b27a56', '#ca9978'];

function pickSkinTone(phase: number): string {
  const idx = Math.abs(Math.round(phase * 13)) % DEFAULT_SKIN_TONES.length;
  return DEFAULT_SKIN_TONES[idx];
}

/**
 * Upgraded Photoreal-Leaning Articulated PBR 3D Human for the Heritage 3D Series.
 *
 * Hierarchy (true multi-joint biomechanical skeleton, ~1.72m real-world proportions):
 *   Root -> Pelvis (hip bounce, lateral sway, pelvic yaw)
 *     ├── Left Hip -> Thigh -> Knee -> Shin -> Ankle -> Shoe
 *     ├── Right Hip -> Thigh -> Knee -> Shin -> Ankle -> Shoe
 *     └── Spine / Torso (counter-rotation, breathing expansion, lean)
 *           ├── Neck -> Sculpted Head (jaw, ears, nose, layered blinking eyes, brows, mouth, hair, headgear)
 *           ├── Left Shoulder -> Upper Arm -> Elbow -> Forearm -> Wrist/Hand
 *           └── Right Shoulder -> Upper Arm -> Elbow -> Forearm -> Wrist/Hand
 *
 * 100% drop-in backwards-compatible with all existing HeritagePerson3D / StylizedPerson3D calls!
 */
export const RealisticHeritagePerson3D: React.FC<HeritagePerson3DProps> = ({
  position,
  rotationY = 0,
  shirtColor = '#ebe6dc',
  lowerColor = '#334155',
  skinColor,
  hairColor = '#1b1715',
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
  // Always stays alive with deterministic Remotion clock even when callers pass t=0!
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

  // Breathing & natural alive micro-motion
  const breathe = Math.sin(localT * 2.1) * 0.011;
  const idleSwayX = !isWalking && !isSeated ? Math.sin(localT * 1.05) * 0.018 : 0;
  const idleWeightRoll = !isWalking && !isSeated ? Math.sin(localT * 1.05) * 0.032 : 0;

  // Pelvis vertical bounce (double frequency of stride: peaks at mid-stance, dips at heel strike)
  const strideAmp = resolvedAction === 'carry' ? 0.34 : 0.48;
  const pelvisBob = isWalking
    ? Math.abs(Math.cos(gaitPhase)) * 0.044 - 0.022
    : isSeated
    ? -0.36
    : Math.sin(localT * 2.1) * 0.006;
  const pelvisSwayX = isWalking ? Math.sin(gaitPhase) * 0.026 : idleSwayX;
  const pelvisYaw = isWalking ? Math.sin(gaitPhase) * 0.095 : Math.sin(localT * 0.65) * 0.035;
  const pelvisRoll = isWalking ? Math.cos(gaitPhase) * 0.045 : idleWeightRoll;

  // Upper torso counter-rotation (real human gait cancels angular momentum!)
  let torsoYaw = isWalking ? -Math.sin(gaitPhase) * 0.12 : Math.sin(localT * 0.8) * 0.05;
  let torsoPitch = isWalking ? 0.045 : 0.01 + Math.sin(localT * 1.4) * 0.015;
  let torsoRoll = isWalking ? -Math.cos(gaitPhase) * 0.032 : -idleWeightRoll * 0.6;

  // Legs: Hip pitch, Knee bend (flexes forward -> +X rotation in Three.js bends shin backward!), Ankle pitch
  let lHipX = 0;
  let rHipX = 0;
  let lKneeX = 0.05;
  let rKneeX = 0.05;
  let lAnkleX = 0;
  let rAnkleX = 0;

  if (isWalking) {
    lHipX = -sL * strideAmp;
    rHipX = -sR * strideAmp;
    // Knee bends strongly during swing phase (when foot lifts & passes forward), stays softly flexed in stance
    const lSwingLift = Math.max(0, cL);
    const rSwingLift = Math.max(0, cR);
    const lStance = Math.max(0, -cL);
    const rStance = Math.max(0, -cR);
    lKneeX = 0.06 + lSwingLift * 0.78 + lStance * 0.09;
    rKneeX = 0.06 + rSwingLift * 0.78 + rStance * 0.09;
    // Foot dorsiflexion on heel-strike & plantarflexion on toe-off
    lAnkleX = -sL * 0.22 - lSwingLift * 0.14;
    rAnkleX = -sR * 0.22 - rSwingLift * 0.14;
  } else if (isSeated) {
    lHipX = -1.48;
    rHipX = -1.48;
    lKneeX = 1.48;
    rKneeX = 1.48;
    lAnkleX = 0.05;
    rAnkleX = 0.05;
  } else {
    // Relaxed natural contrapposto stance (subtle knee softness)
    lHipX = -0.03 + idleWeightRoll * 0.35;
    rHipX = 0.04 - idleWeightRoll * 0.35;
    lKneeX = 0.06;
    rKneeX = 0.09;
  }

  // Arms: Shoulder pitch (X), Shoulder abduction (Z), Elbow flexion (X negative bends forearm forward/up!)
  let lShX = 0.04;
  let rShX = 0.04;
  let lShZ = isFemale ? 0.08 : 0.11;
  let rShZ = isFemale ? -0.08 : -0.11;
  let lElbX = -0.22;
  let rElbX = -0.22;
  let lElbZ = 0;
  let rElbZ = 0;

  // Head & expressive blink / gaze
  let headX = headPitch + Math.sin(localT * 1.25) * 0.035;
  let headY = headYaw + Math.sin(localT * 0.72) * 0.09;
  let headZ = Math.sin(localT * 0.95) * 0.025;
  let mouthTalk = 0;

  if (resolvedAction === 'walk') {
    // Natural counter-phase arm swing with fluid elbow bend
    lShX = sL * 0.42;
    rShX = sR * 0.42;
    lElbX = -0.26 - Math.max(0, -sL) * 0.42;
    rElbX = -0.26 - Math.max(0, -sR) * 0.42;
  } else if (resolvedAction === 'carry') {
    // Both arms raised gracefully stabilizing head basket / brick tray
    lShX = -2.25;
    rShX = -2.25;
    lShZ = 0.55;
    rShZ = -0.55;
    lElbX = -1.15;
    rElbX = -1.15;
    lElbZ = -0.45;
    rElbZ = 0.45;
    headX = headPitch + 0.02;
    headY = headYaw * 0.4;
  } else if (resolvedAction === 'talk') {
    // Natural Bangladeshi conversational explaining gestures
    const g1 = Math.sin(localT * 3.8);
    const g2 = Math.cos(localT * 2.9);
    torsoPitch = 0.04 + Math.sin(localT * 1.9) * 0.03;
    torsoYaw = Math.sin(localT * 1.3) * 0.09;
    lShX = -0.35 + g1 * 0.22;
    rShX = -0.48 - g2 * 0.28;
    lShZ = 0.18 + Math.abs(g1) * 0.1;
    rShZ = -0.18 - Math.abs(g2) * 0.12;
    lElbX = -0.95 + g1 * 0.24;
    rElbX = -1.12 - g2 * 0.26;
    headX = headPitch + Math.sin(localT * 4.4) * 0.065;
    headY = headYaw + Math.sin(localT * 1.7) * 0.14;
    mouthTalk = Math.max(0, Math.sin(localT * 13.5)) * 0.85;
  } else if (resolvedAction === 'handshake') {
    torsoPitch = 0.08;
    torsoYaw = -0.12;
    rShX = -0.82 + Math.sin(localT * 6.5) * 0.07;
    rShZ = -0.05;
    rElbX = -0.45 + Math.sin(localT * 6.5) * 0.08;
    lShX = 0.06;
    lElbX = -0.25;
    headX = headPitch + 0.06 + Math.sin(localT * 3.2) * 0.04;
    headY = headYaw;
  } else if (resolvedAction === 'work') {
    // Attentive operator / engineer / surveyor hands working at chest/desk level
    const w1 = Math.sin(localT * 3.4);
    const w2 = Math.cos(localT * 2.7);
    torsoPitch = 0.09;
    lShX = -0.62 + w1 * 0.09;
    rShX = -0.68 + w2 * 0.11;
    lShZ = 0.12;
    rShZ = -0.12;
    lElbX = -0.88 + w1 * 0.14;
    rElbX = -0.92 - w2 * 0.14;
    headX = headPitch + 0.12 + Math.sin(localT * 1.6) * 0.04;
    headY = headYaw + Math.sin(localT * 1.2) * 0.18;
  } else if (resolvedAction === 'wave') {
    const wv = Math.sin(localT * 8.2);
    rShX = -2.35;
    rShZ = -0.35 + wv * 0.18;
    rElbX = -0.52 + wv * 0.22;
    lShX = 0.04;
    lElbX = -0.22;
    torsoRoll = -0.04 + wv * 0.025;
    headX = headPitch - 0.04;
    headY = headYaw + wv * 0.06;
  } else {
    // Alive relaxed idle (gentle micro-shift, soft elbow bend, subtle glance)
    lShX = 0.03 + Math.sin(localT * 1.1) * 0.03;
    rShX = 0.03 - Math.sin(localT * 1.1 + 1.2) * 0.03;
    lElbX = -0.22 - Math.sin(localT * 1.3) * 0.04;
    rElbX = -0.24 + Math.sin(localT * 1.2) * 0.04;
  }

  // Natural deterministic eye blink every ~3.2s
  const blinkCycle = ((animT + Math.abs(seed) * 0.73) * 0.31) % 1;
  const eyeScaleY = blinkCycle > 0.945 ? 0.1 : 1.0;

  // Build proportions (realistic ~1.72m human figure; feet rest cleanly at y = 0!)
  const shoulderW = isFemale ? 0.21 : 0.245;
  const chestW = isFemale ? 0.175 : 0.205;
  const waistW = isFemale ? 0.135 : 0.162;
  const hipW = isFemale ? 0.175 : 0.168;
  const sleeveColor = outfit === 'worker' ? '#e2e8f0' : shirtColor;
  const shoeColor =
    outfit === 'worker' ? '#57361d' : outfit === 'lungi' ? '#4a3525' : '#1b1f26';

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale, scale]}
    >
      {/* PELVIS ROOT (y = 0.86m in standing pose -> soles rest cleanly at y = 0.000, head center at 1.565m!) */}
      <group
        position={[pelvisSwayX, 0.86 + pelvisBob, 0]}
        rotation={[0, pelvisYaw, pelvisRoll]}
      >
        {/* Sculpted Pelvis / Waistband */}
        <mesh castShadow receiveShadow position={[0, 0.02, 0]} scale={[1.08, 0.85, 0.78]}>
          <sphereGeometry args={[hipW, 14, 12]} />
          <meshStandardMaterial color={lowerColor} roughness={0.82} />
        </mesh>

        {/* Belt detail on casual/suit/uniform/worker */}
        {(outfit === 'casual' || outfit === 'suit' || outfit === 'uniform' || outfit === 'worker') && (
          <group position={[0, 0.075, 0]}>
            <mesh castShadow scale={[1.06, 1, 0.78]}>
              <cylinderGeometry args={[waistW + 0.012, waistW + 0.016, 0.048, 16]} />
              <meshStandardMaterial color="#1f1b18" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, waistW * 0.8]}>
              <boxGeometry args={[0.055, 0.042, 0.018]} />
              <meshStandardMaterial color="#d4a64a" metalness={0.75} roughness={0.28} />
            </mesh>
          </group>
        )}

        {/* Draped Sari Skirt OR Lungi Wrap OR Articulated Two-Joint Legs */}
        {outfit === 'sari' ? (
          <group position={[0, -0.41, 0]}>
            <mesh castShadow receiveShadow position={[0, 0.02, 0]} scale={[1.06, 1, 0.84]}>
              <cylinderGeometry args={[0.16, 0.24, 0.82, 20]} />
              <meshStandardMaterial color={lowerColor} roughness={0.74} />
            </mesh>
            {/* Front pleat fold highlight */}
            <mesh castShadow position={[0, 0, 0.16]} rotation={[0.06, 0, 0]}>
              <boxGeometry args={[0.085, 0.8, 0.04]} />
              <meshStandardMaterial color={lowerColor} roughness={0.7} />
            </mesh>
            {/* Golden woven sari border hem */}
            <mesh position={[0, -0.37, 0]} scale={[1.06, 1, 0.84]}>
              <cylinderGeometry args={[0.236, 0.242, 0.052, 20]} />
              <meshStandardMaterial color={accentColor} metalness={0.35} roughness={0.38} />
            </mesh>
            {/* Subtle animated feet peeking below hem */}
            <mesh castShadow position={[-0.085, -0.42, 0.04 + (isWalking ? sL * 0.09 : 0)]}>
              <boxGeometry args={[0.085, 0.048, 0.17]} />
              <meshStandardMaterial color={shoeColor} roughness={0.5} />
            </mesh>
            <mesh castShadow position={[0.085, -0.42, 0.04 + (isWalking ? sR * 0.09 : 0)]}>
              <boxGeometry args={[0.085, 0.048, 0.17]} />
              <meshStandardMaterial color={shoeColor} roughness={0.5} />
            </mesh>
          </group>
        ) : outfit === 'lungi' ? (
          <group>
            <mesh castShadow receiveShadow position={[0, -0.32, 0]} scale={[1.05, 1, 0.82]}>
              <cylinderGeometry args={[0.162, 0.21, 0.68, 18]} />
              <meshStandardMaterial color={lowerColor} roughness={0.84} />
            </mesh>
            <mesh position={[0, -0.62, 0]} scale={[1.05, 1, 0.82]}>
              <cylinderGeometry args={[0.208, 0.212, 0.052, 18]} />
              <meshStandardMaterial color={accentColor} roughness={0.82} />
            </mesh>
            {/* Lower ankles & sandals */}
            {[
              [-0.09, lHipX * 0.45],
              [0.09, rHipX * 0.45],
            ].map(([lx, ang], idx) => (
              <group key={`lfoot-${idx}`} position={[lx, -0.64, 0]} rotation={[ang, 0, 0]}>
                <mesh castShadow position={[0, -0.1, 0]}>
                  <cylinderGeometry args={[0.042, 0.036, 0.19, 10]} />
                  <meshPhysicalMaterial color={resolvedSkin} roughness={0.55} />
                </mesh>
                <mesh castShadow position={[0, -0.195, 0.04]}>
                  <boxGeometry args={[0.088, 0.04, 0.185]} />
                  <meshStandardMaterial color={shoeColor} roughness={0.7} />
                </mesh>
              </group>
            ))}
          </group>
        ) : (
          /* TRUE MULTI-JOINT ARTICULATED LEGS (Hip -> Thigh -> Knee -> Shin -> Ankle -> Shoe) */
          <>
            {[
              { side: -1, hipX: lHipX, kneeX: lKneeX, ankleX: lAnkleX },
              { side: 1, hipX: rHipX, kneeX: rKneeX, ankleX: rAnkleX },
            ].map(({ side, hipX, kneeX, ankleX }) => (
              <group key={`leg-${side}`} position={[side * 0.096, -0.02, 0]} rotation={[hipX, 0, 0]}>
                {/* Upper Thigh */}
                <mesh castShadow receiveShadow position={[0, -0.195, 0]}>
                  <capsuleGeometry args={[0.068, 0.25, 8, 12]} />
                  <meshStandardMaterial color={lowerColor} roughness={0.82} />
                </mesh>
                {/* Articulated Knee Joint */}
                <group position={[0, -0.39, 0]} rotation={[kneeX, 0, 0]}>
                  <mesh castShadow receiveShadow position={[0, -0.185, 0]}>
                    <capsuleGeometry args={[0.054, 0.24, 8, 12]} />
                    <meshStandardMaterial color={lowerColor} roughness={0.82} />
                  </mesh>
                  {/* Ankle + Sculpted Leather Shoe / Work Boot */}
                  <group position={[0, -0.37, 0]} rotation={[ankleX, 0, 0]}>
                    <mesh castShadow position={[0, -0.032, 0.035]}>
                      <boxGeometry args={[0.095, 0.064, 0.205]} />
                      <meshStandardMaterial color={shoeColor} roughness={0.44} metalness={0.08} />
                    </mesh>
                    {/* Rounded Toe Cap */}
                    <mesh castShadow position={[0, -0.038, 0.13]} scale={[1, 0.72, 1]}>
                      <sphereGeometry args={[0.047, 10, 8]} />
                      <meshStandardMaterial color={shoeColor} roughness={0.4} />
                    </mesh>
                    {/* Sole Rim resting cleanly on y=0.00 */}
                    <mesh position={[0, -0.072, 0.042]}>
                      <boxGeometry args={[0.1, 0.016, 0.22]} />
                      <meshStandardMaterial color="#111318" roughness={0.85} />
                    </mesh>
                  </group>
                </group>
              </group>
            ))}
          </>
        )}

        {/* SPINE & UPPER TORSO (counter-rotates against pelvis + subtle breathing!) */}
        <group
          position={[0, 0.07, 0]}
          rotation={[torsoPitch, torsoYaw, torsoRoll]}
        >
          {/* Tapered Mid-Torso / Ribcage */}
          <mesh
            castShadow
            receiveShadow
            position={[0, 0.21 + breathe, 0]}
            scale={[1.05, 1 + breathe * 0.8, 0.76]}
          >
            <cylinderGeometry args={[chestW, waistW, 0.42, 16]} />
            <meshStandardMaterial color={shirtColor} roughness={0.76} />
          </mesh>
          {/* Rounded Upper Chest / Shoulder Yoke */}
          <mesh
            castShadow
            receiveShadow
            position={[0, 0.4 + breathe, 0]}
            scale={[1.18, 0.52, 0.78]}
          >
            <sphereGeometry args={[chestW, 16, 12]} />
            <meshStandardMaterial color={shirtColor} roughness={0.74} />
          </mesh>

          {/* Panjabi Long Lower Skirt Tail + Traditional Placket */}
          {outfit === 'panjabi' && (
            <>
              <mesh castShadow position={[0, -0.08, 0]} scale={[1.06, 1, 0.8]}>
                <cylinderGeometry args={[waistW + 0.008, hipW + 0.03, 0.26, 16]} />
                <meshStandardMaterial color={shirtColor} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.32, chestW * 0.76]}>
                <boxGeometry args={[0.048, 0.24, 0.016]} />
                <meshStandardMaterial color={accentColor} roughness={0.42} metalness={0.25} />
              </mesh>
              {/* Mandarin Collar */}
              <mesh castShadow position={[0, 0.48, 0]}>
                <cylinderGeometry args={[0.072, 0.082, 0.055, 14]} />
                <meshStandardMaterial color={shirtColor} roughness={0.75} />
              </mesh>
            </>
          )}

          {/* Sari Diagonal Anchol Drape Over Shoulder */}
          {outfit === 'sari' && (
            <mesh castShadow position={[0.01, 0.24, 0.01]} rotation={[0, 0, -0.48]}>
              <boxGeometry args={[0.11, 0.56, 0.31]} />
              <meshStandardMaterial color={lowerColor} roughness={0.72} />
            </mesh>
          )}

          {/* Tailored Suit Lapels, Crisp White Shirt V & Necktie */}
          {outfit === 'suit' && (
            <>
              <mesh position={[0, 0.36, chestW * 0.74]}>
                <coneGeometry args={[0.075, 0.22, 4]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.58} />
              </mesh>
              <mesh position={[0, 0.27, chestW * 0.78]}>
                <boxGeometry args={[0.042, 0.28, 0.016]} />
                <meshStandardMaterial color={accentColor} roughness={0.42} />
              </mesh>
              <mesh castShadow position={[0, -0.02, 0]} scale={[1.07, 1, 0.8]}>
                <cylinderGeometry args={[waistW + 0.01, hipW + 0.018, 0.16, 16]} />
                <meshStandardMaterial color={shirtColor} roughness={0.72} />
              </mesh>
            </>
          )}

          {/* High-Visibility Reflective Safety Vest Stripes for Engineers / Construction Workers */}
          {outfit === 'worker' && (
            <>
              <mesh position={[0, 0.16, 0]} scale={[1.08, 1, 0.79]}>
                <cylinderGeometry args={[waistW + 0.02, waistW + 0.015, 0.045, 16]} />
                <meshStandardMaterial color="#e2e8f0" emissive="#fef08a" emissiveIntensity={0.28} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.28, 0]} scale={[1.08, 1, 0.79]}>
                <cylinderGeometry args={[chestW - 0.008, waistW + 0.022, 0.042, 16]} />
                <meshStandardMaterial color="#e2e8f0" emissive="#fef08a" emissiveIntensity={0.28} roughness={0.35} />
              </mesh>
              {[-0.095, 0.095].map((vx, i) => (
                <mesh key={`vs-${i}`} position={[vx, 0.34, chestW * 0.75]}>
                  <boxGeometry args={[0.036, 0.24, 0.016]} />
                  <meshStandardMaterial color="#f1f5f9" emissive="#fef08a" emissiveIntensity={0.25} />
                </mesh>
              ))}
            </>
          )}

          {/* Shirt Collar on Casual / Uniform */}
          {(outfit === 'casual' || outfit === 'uniform') && (
            <mesh castShadow position={[0, 0.47, 0]}>
              <cylinderGeometry args={[0.072, 0.088, 0.05, 14]} />
              <meshStandardMaterial color={shirtColor} roughness={0.74} />
            </mesh>
          )}
          {outfit === 'uniform' && (
            <>
              {[-0.17, 0.17].map((ex, i) => (
                <mesh key={`ep-${i}`} position={[ex, 0.49, 0]}>
                  <boxGeometry args={[0.09, 0.022, 0.05]} />
                  <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.35} />
                </mesh>
              ))}
            </>
          )}

          {/* ARTICULATED LEFT & RIGHT ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand) */}
          {[
            { side: -1, shX: lShX, shZ: lShZ, elbX: lElbX, elbZ: lElbZ },
            { side: 1, shX: rShX, shZ: rShZ, elbX: rElbX, elbZ: rElbZ },
          ].map(({ side, shX, shZ, elbX, elbZ }) => (
            <group
              key={`arm-${side}`}
              position={[side * shoulderW, 0.39 + breathe, 0]}
              rotation={[shX, 0, shZ]}
            >
              {/* Rounded Shoulder Cap */}
              <mesh castShadow>
                <sphereGeometry args={[0.058, 12, 10]} />
                <meshStandardMaterial color={sleeveColor} roughness={0.76} />
              </mesh>
              {/* Upper Arm */}
              <mesh castShadow position={[0, -0.135, 0]}>
                <capsuleGeometry args={[0.045, 0.175, 8, 12]} />
                <meshStandardMaterial color={sleeveColor} roughness={0.76} />
              </mesh>
              {/* Articulated Elbow Joint */}
              <group position={[0, -0.255, 0]} rotation={[elbX, 0, elbZ]}>
                <mesh castShadow position={[0, -0.12, 0]}>
                  <capsuleGeometry args={[0.038, 0.165, 8, 12]} />
                  <meshStandardMaterial
                    color={outfit === 'sari' || outfit === 'lungi' ? resolvedSkin : sleeveColor}
                    roughness={outfit === 'sari' || outfit === 'lungi' ? 0.52 : 0.76}
                  />
                </mesh>
                {/* Sculpted Hand + Thumb */}
                <group position={[0, -0.245, 0]}>
                  <mesh castShadow scale={[0.72, 1.08, 0.92]}>
                    <sphereGeometry args={[0.044, 12, 10]} />
                    <meshPhysicalMaterial color={resolvedSkin} roughness={0.5} sheen={0.2} />
                  </mesh>
                  <mesh castShadow position={[-side * 0.024, 0.005, 0.03]} rotation={[0.4, 0, side * 0.4]}>
                    <capsuleGeometry args={[0.012, 0.026, 6, 8]} />
                    <meshPhysicalMaterial color={resolvedSkin} roughness={0.5} />
                  </mesh>
                </group>
              </group>
            </group>
          ))}

          {/* NECK & SCULPTED EXPRESSIVE HEAD */}
          <group position={[0, 0.45 + breathe, 0]}>
            <mesh castShadow position={[0, 0.042, 0]}>
              <cylinderGeometry args={[0.054, 0.064, 0.1, 14]} />
              <meshPhysicalMaterial color={resolvedSkin} roughness={0.52} sheen={0.2} />
            </mesh>

            <group position={[0, 0.185, 0.008]} rotation={[headX, headY, headZ]}>
              {/* Sculpted Cranium + Soft Jawline */}
              <mesh castShadow receiveShadow scale={[0.88, 1.04, 0.94]}>
                <sphereGeometry args={[0.148, 22, 20]} />
                <meshPhysicalMaterial
                  color={resolvedSkin}
                  roughness={0.48}
                  sheen={0.22}
                  sheenColor="#ffe4cc"
                />
              </mesh>
              {/* Chin / Jaw contour */}
              <mesh castShadow position={[0, -0.088, 0.032]} scale={[0.76, 0.72, 0.85]}>
                <sphereGeometry args={[0.09, 14, 12]} />
                <meshPhysicalMaterial color={resolvedSkin} roughness={0.5} />
              </mesh>

              {/* Ears */}
              {[-1, 1].map((sx) => (
                <mesh key={`ear-${sx}`} castShadow position={[sx * 0.132, -0.008, -0.008]} scale={[0.46, 1.0, 0.62]}>
                  <sphereGeometry args={[0.034, 10, 10]} />
                  <meshPhysicalMaterial color={resolvedSkin} roughness={0.54} />
                </mesh>
              ))}

              {/* Sculpted Nose Bridge */}
              <mesh castShadow position={[0, -0.014, 0.138]} rotation={[0.24, 0, 0]}>
                <capsuleGeometry args={[0.015, 0.028, 6, 10]} />
                <meshPhysicalMaterial color={resolvedSkin} roughness={0.48} />
              </mesh>

              {/* Layered Blinking Eyes (Sclera + Dark Brown Iris + Specular Catchlight) */}
              {[-1, 1].map((sx) => (
                <group key={`eye-${sx}`} position={[sx * 0.052, 0.022, 0.118]} scale={[1, eyeScaleY, 1]}>
                  <mesh>
                    <sphereGeometry args={[0.022, 12, 12]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.18} />
                  </mesh>
                  <mesh position={[0, 0, 0.014]}>
                    <sphereGeometry args={[0.013, 12, 12]} />
                    <meshStandardMaterial color="#24160e" roughness={0.12} />
                  </mesh>
                  <mesh position={[-0.004, 0.005, 0.025]}>
                    <sphereGeometry args={[0.004, 8, 8]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                </group>
              ))}

              {/* Eyebrows */}
              {[-1, 1].map((sx) => (
                <mesh
                  key={`br-${sx}`}
                  position={[sx * 0.054, 0.054, 0.124]}
                  rotation={[0, 0, sx * -0.08]}
                >
                  <capsuleGeometry args={[0.0065, 0.032, 6, 8]} />
                  <meshStandardMaterial color={hairColor} roughness={0.85} />
                </mesh>
              ))}

              {/* Natural Mouth / Animated Speech Lip */}
              {!masked && (
                <mesh
                  position={[0, -0.068, 0.124]}
                  scale={[1, 0.65 + mouthTalk * 1.15, 0.6]}
                >
                  <boxGeometry args={[0.044, 0.014, 0.016]} />
                  <meshStandardMaterial color="#7c3d38" roughness={0.55} />
                </mesh>
              )}

              {/* Optional Surgical Mask */}
              {masked && (
                <mesh castShadow position={[0, -0.052, 0.124]}>
                  <boxGeometry args={[0.145, 0.088, 0.046]} />
                  <meshStandardMaterial color="#e0f2fe" roughness={0.62} />
                </mesh>
              )}

              {/* Sculpted Hair Cap + Female Traditional Bun */}
              {hat !== 'turban' && hat !== 'helmet' && (
                <group>
                  <mesh castShadow position={[0, 0.036, -0.015]} scale={[0.92, 0.96, 0.98]}>
                    <sphereGeometry args={[0.151, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                    <meshStandardMaterial color={hairColor} roughness={0.82} />
                  </mesh>
                  {isFemale && (
                    <mesh castShadow position={[0, -0.018, -0.155]}>
                      <sphereGeometry args={[0.072, 14, 14]} />
                      <meshStandardMaterial color={hairColor} roughness={0.8} />
                    </mesh>
                  )}
                </group>
              )}

              {/* Era & Role-Accurate Headgear */}
              {hat === 'turban' && (
                <group position={[0, 0.095, -0.005]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.148, 0.132, 0.11, 16]} />
                    <meshStandardMaterial color="#f2ead8" roughness={0.84} />
                  </mesh>
                  <mesh castShadow position={[0, 0.035, 0]} rotation={[0.15, 0, 0.12]}>
                    <torusGeometry args={[0.125, 0.036, 8, 18]} />
                    <meshStandardMaterial color="#e5dac2" roughness={0.85} />
                  </mesh>
                </group>
              )}

              {hat === 'tupi' && (
                <mesh castShadow position={[0, 0.095, -0.005]}>
                  <cylinderGeometry args={[0.126, 0.138, 0.085, 18]} />
                  <meshStandardMaterial color="#f8f6f0" roughness={0.78} />
                </mesh>
              )}

              {hat === 'cap' && (
                <group position={[0, 0.095, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.135, 0.142, 0.078, 16]} />
                    <meshStandardMaterial color="#374151" roughness={0.72} />
                  </mesh>
                  <mesh castShadow position={[0, -0.024, 0.105]} rotation={[0.08, 0, 0]}>
                    <boxGeometry args={[0.15, 0.02, 0.12]} />
                    <meshStandardMaterial color="#1f2937" roughness={0.55} />
                  </mesh>
                </group>
              )}

              {hat === 'colonial' && (
                <group position={[0, 0.095, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.21, 0.23, 0.034, 18]} />
                    <meshStandardMaterial color="#e6dec8" roughness={0.75} />
                  </mesh>
                  <mesh castShadow position={[0, 0.055, 0]}>
                    <sphereGeometry args={[0.138, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                    <meshStandardMaterial color="#e6dec8" roughness={0.75} />
                  </mesh>
                </group>
              )}

              {hat === 'helmet' && (
                <group position={[0, 0.08, 0]}>
                  <mesh castShadow>
                    <sphereGeometry args={[0.162, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                    <meshStandardMaterial color="#facc15" roughness={0.34} metalness={0.12} />
                  </mesh>
                  <mesh castShadow position={[0, -0.015, 0.032]}>
                    <cylinderGeometry args={[0.175, 0.185, 0.026, 18]} />
                    <meshStandardMaterial color="#eab308" roughness={0.36} />
                  </mesh>
                  {/* Top structural ridge */}
                  <mesh castShadow position={[0, 0.145, 0]}>
                    <boxGeometry args={[0.044, 0.034, 0.22]} />
                    <meshStandardMaterial color="#facc15" roughness={0.34} />
                  </mesh>
                </group>
              )}

              {/* Brick Basket on Head when carryingBricks is enabled */}
              {carryingBricks && (
                <group position={[0, 0.18, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.24, 0.15, 0.1, 14]} />
                    <meshStandardMaterial color="#7b5a3c" roughness={0.88} />
                  </mesh>
                  <mesh castShadow position={[-0.05, 0.085, 0]}>
                    <boxGeometry args={[0.14, 0.085, 0.2]} />
                    <meshStandardMaterial color="#a64b34" roughness={0.88} />
                  </mesh>
                  <mesh castShadow position={[0.08, 0.08, 0.02]}>
                    <boxGeometry args={[0.12, 0.08, 0.18]} />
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
