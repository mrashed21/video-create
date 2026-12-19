import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getCertificateTexture, getPhoneFeedTexture } from './motivationTextures';

export type StickPoseMode =
  | 'scrolling_phone'
  | 'sleeping_desk'
  | 'tired_phone_night'
  | 'sleeping_bed'
  | 'frustrated_page1'
  | 'sad_realization'
  | 'setting_timer_and_opening'
  | 'reading_book'
  | 'holding_certificate';

export interface StickCharacter3DProps {
  variant: 'grey' | 'yellow';
  pose: StickPoseMode;
  /** Local time in seconds within current 5s scene (0..5) */
  localT: number;
  /** Global time in seconds (0..40) for continuous breathing */
  globalT: number;
  /** 0..1 warm awakening glow for the grey character in Scenes 7-8 */
  warmProgress?: number;
  /** Position of hip root (default seated on chair at [0, 0.56, -0.28]) */
  position?: [number, number, number];
  rotationY?: number;
}

interface JointAngles {
  hipOffset: [number, number, number];
  bodyRotX: number;
  spineRx: number;
  spineRz: number;
  spineRy: number;
  headRx: number;
  headRy: number;
  headRz: number;
  lArmRx: number;
  lArmRz: number;
  lArmRy: number;
  lForeRx: number;
  lForeRz: number;
  rArmRx: number;
  rArmRz: number;
  rArmRy: number;
  rForeRx: number;
  rForeRz: number;
  thighRx: number;
  shinRx: number;
  eyeState: 'focused' | 'tired' | 'closed' | 'happy';
  showPhoneInRightHand: boolean;
  phoneBlueIntensity: number;
  showCertificate: boolean;
  showSleepZzz: boolean;
}

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function computePose(pose: StickPoseMode, localT: number, globalT: number): JointAngles {
  const breath = Math.sin(globalT * 2.1) * 0.025;

  // Base seated posture facing +Z
  const j: JointAngles = {
    hipOffset: [0, 0, 0],
    bodyRotX: 0,
    spineRx: 0.12 + breath,
    spineRz: 0,
    spineRy: 0,
    headRx: 0.18,
    headRy: 0,
    headRz: 0,
    lArmRx: -0.68,
    lArmRz: 0.14,
    lArmRy: 0,
    lForeRx: -0.78,
    lForeRz: -0.32,
    rArmRx: -0.68,
    rArmRz: -0.14,
    rArmRy: 0,
    rForeRx: -0.78,
    rForeRz: 0.32,
    thighRx: -1.48,
    shinRx: 1.48,
    eyeState: 'focused',
    showPhoneInRightHand: false,
    phoneBlueIntensity: 0,
    showCertificate: false,
    showSleepZzz: false,
  };

  switch (pose) {
    case 'scrolling_phone': {
      // Slouched back slightly, right hand holding glowing smartphone up, thumb scrolling rhythmically
      const scrollFlick = Math.sin(localT * 5.2) * 0.06;
      j.spineRx = -0.12 + breath;
      j.spineRz = 0.04;
      j.headRx = 0.32 + Math.sin(localT * 1.4) * 0.03;
      j.headRy = -0.16;
      // Left arm resting lazily on desk/lap
      j.lArmRx = -0.52;
      j.lArmRz = 0.18;
      j.lForeRx = -0.88;
      j.lForeRz = -0.22;
      // Right arm raised holding phone in front of chest/face
      j.rArmRx = -0.95;
      j.rArmRz = -0.12;
      j.rForeRx = -1.05 + scrollFlick;
      j.rForeRz = 0.38;
      j.showPhoneInRightHand = true;
      j.phoneBlueIntensity = 1.15;
      j.eyeState = 'focused';
      break;
    }

    case 'sleeping_desk': {
      // Arms folded flat ON TOP of desk surface (y ~ 0.90), torso leaned forward, head resting peacefully on folded arms
      const sleepBreath = Math.sin(globalT * 1.6) * 0.028;
      j.hipOffset = [0, 0, 0.02];
      j.spineRx = 0.58 + sleepBreath;
      j.headRx = 0.42;
      j.headRz = 0.14;
      // Since spineRx = +0.58, lArmRx = -1.66 gives world upper-arm pitch = -1.08 rad -> elbow lands at y = 0.90, z = +0.36 on desk!
      j.lArmRx = -1.66;
      j.lArmRz = 0.22;
      j.lForeRx = -0.46;
      j.lForeRz = -1.18;
      j.rArmRx = -1.66;
      j.rArmRz = -0.22;
      j.rForeRx = -0.46;
      j.rForeRz = 1.18;
      j.eyeState = 'closed';
      j.showSleepZzz = true;
      break;
    }

    case 'tired_phone_night': {
      // Day 14: Deeply exhausted slump in chair, heavy drooping head, harsh blue phone glow right on face
      const sway = Math.sin(localT * 1.1) * 0.04;
      j.hipOffset = [0, -0.04, 0.06];
      j.spineRx = -0.24 + breath;
      j.spineRz = 0.08 + sway;
      j.headRx = 0.38 + Math.sin(localT * 0.9) * 0.05;
      j.headRz = 0.16;
      j.headRy = -0.14;
      // Left arm dangling tiredly
      j.lArmRx = -0.22;
      j.lArmRz = 0.16;
      j.lForeRx = -0.45;
      j.lForeRz = -0.05;
      // Right arm holding phone close to face
      j.rArmRx = -1.08;
      j.rArmRz = -0.06;
      j.rForeRx = -1.16 + Math.sin(localT * 2.4) * 0.03;
      j.rForeRz = 0.42;
      j.showPhoneInRightHand = true;
      j.phoneBlueIntensity = 2.6;
      j.eyeState = 'tired';
      break;
    }

    case 'sleeping_bed': {
      // Lying horizontally in cozy bed, torso tilted slightly up onto pillow so sleeping head is clearly visible
      const sleepBreath = Math.sin(globalT * 1.5) * 0.025;
      j.bodyRotX = -Math.PI / 2;
      j.spineRx = 0.24 + sleepBreath;
      j.headRx = -0.14;
      j.headRy = 0.22;
      j.lArmRx = -0.06;
      j.lArmRz = 0.08;
      j.lForeRx = -0.18;
      j.lForeRz = -0.35;
      j.rArmRx = -0.06;
      j.rArmRz = -0.08;
      j.rForeRx = -0.18;
      j.rForeRz = 0.35;
      j.thighRx = 0.42;
      j.shinRx = -0.42;
      j.eyeState = 'closed';
      j.showSleepZzz = true;
      break;
    }

    case 'frustrated_page1': {
      // Day 21 Left: Stuck on Page 1, slumped forward over desk with drooping head & hands resting beside untouched Page 1
      j.spineRx = 0.16 + breath;
      j.spineRz = -0.06;
      j.headRx = 0.42;
      j.headRz = -0.20;
      j.headRy = -0.10 + Math.sin(localT * 1.4) * 0.08;
      const tap = Math.abs(Math.sin(localT * 5.5)) * 0.06;
      j.rArmRx = -0.78;
      j.rArmRz = -0.18;
      j.rForeRx = -0.72;
      j.rForeRz = 0.26;
      j.lArmRx = -0.78;
      j.lArmRz = 0.20;
      j.lForeRx = -0.72 + tap;
      j.lForeRz = -0.24;
      j.eyeState = 'tired';
      break;
    }

    case 'sad_realization': {
      // Day 30 Left: First looks down at his dry empty pot (left side -X / +X), then slowly turns toward Right side's blooming flowers & sunrise!
      const lookAcross = smoothstep(1.6, 3.8, localT);
      j.spineRx = lerp(0.22, 0.08, lookAcross) + breath;
      j.spineRy = lerp(-0.12, 0.28, lookAcross);
      j.headRx = lerp(0.42, 0.06, lookAcross);
      // Note: Left character is at x = -0.98, Right character is at x = +0.98 (+X direction!)
      // In +Z facing coords, turning head toward +X (world right) is positive rotation around Y!
      j.headRy = lerp(-0.32, 0.58, lookAcross);
      j.lArmRx = -0.58;
      j.lArmRz = 0.16;
      j.lForeRx = -0.82;
      j.lForeRz = -0.26;
      j.rArmRx = -0.58;
      j.rArmRz = -0.16;
      j.rForeRx = -0.82;
      j.rForeRz = 0.26;
      j.eyeState = lookAcross > 0.5 ? 'focused' : 'tired';
      break;
    }

    case 'setting_timer_and_opening': {
      // Scene 7 Left character:
      // Phase 1 (0..1.6s): Reaches left hand (+X side of desk) to press his 10:00 timer button!
      // Phase 2 (1.6..3.2s): Both hands reach to center book and open it wide!
      // Phase 3 (3.2..5.0s): Reading attentively with warm glow!
      const pPress = smoothstep(0.2, 1.0, localT) * (1 - smoothstep(1.2, 1.9, localT));
      const pOpen = smoothstep(1.6, 2.8, localT);
      const scan = pOpen * Math.sin((localT - 2.5) * 2.2) * 0.10;

      j.spineRx = 0.18 + pPress * 0.08 + breath;
      j.spineRy = pPress * 0.15;
      j.headRx = lerp(0.24, 0.30, pOpen);
      j.headRy = pPress * 0.28 + scan;

      // Left arm reaches out to press timer at local (+0.34, desk, +0.28)
      j.lArmRx = lerp(-0.68, -1.06, pPress);
      j.lArmRz = lerp(0.14, 0.34, pPress);
      j.lForeRx = lerp(-0.78, -0.45, pPress);
      j.lForeRz = lerp(-0.32, 0.04, pPress);

      // Right arm opens book cover from center outward
      const openSweep = smoothstep(1.5, 2.7, localT) * (1 - smoothstep(2.7, 3.5, localT));
      j.rArmRx = -0.72 - openSweep * 0.16;
      j.rArmRz = -0.14 - openSweep * 0.22;
      j.rForeRx = -0.78;
      j.rForeRz = lerp(0.38, 0.24, pOpen) - openSweep * 0.28;

      j.eyeState = pOpen > 0.6 ? 'happy' : 'focused';
      break;
    }

    case 'holding_certificate': {
      // Scene 5 Right character: Sitting tall & proud, holding golden framed certificate up toward camera!
      const lift = smoothstep(0.0, 1.1, localT);
      const proudSway = Math.sin(localT * 2.2) * 0.04;
      j.spineRx = 0.04 + breath;
      j.spineRz = proudSway * 0.5;
      j.headRx = -0.04 + Math.sin(localT * 2.6) * 0.04;
      j.headRy = proudSway;
      j.lArmRx = lerp(-0.68, -1.18, lift);
      j.lArmRz = 0.22;
      j.lForeRx = lerp(-0.78, -0.58, lift);
      j.lForeRz = -0.26;
      j.rArmRx = lerp(-0.68, -1.18, lift);
      j.rArmRz = -0.22;
      j.rForeRx = lerp(-0.78, -0.58, lift);
      j.rForeRz = 0.26;
      j.showCertificate = true;
      j.eyeState = 'happy';
      break;
    }

    case 'reading_book':
    default: {
      // Upright, calm, absorbed reading posture with subtle left-to-right eye/head scan & gentle page turn
      const scan = Math.sin(localT * 1.85) * 0.11;
      const pageTurn = Math.max(0, Math.sin((localT - 1.8) * 2.2)) ** 4;
      j.spineRx = 0.18 + breath;
      j.headRx = 0.30 + Math.sin(localT * 1.3) * 0.025;
      j.headRy = scan;
      j.lArmRx = -0.72;
      j.lArmRz = 0.16;
      j.lForeRx = -0.76;
      j.lForeRz = -0.28;
      j.rArmRx = -0.72 - pageTurn * 0.12;
      j.rArmRz = -0.16;
      j.rForeRx = -0.76 - pageTurn * 0.10;
      j.rForeRz = 0.28 - pageTurn * 0.22;
      j.eyeState = 'focused';
      break;
    }
  }

  return j;
}

export const StickCharacter3D: React.FC<StickCharacter3DProps> = ({
  variant,
  pose,
  localT,
  globalT,
  warmProgress = 0,
  position = [0, 0.56, -0.28],
  rotationY = 0,
}) => {
  const j = computePose(pose, localT, globalT);
  const phoneTex = useMemo(() => getPhoneFeedTexture(), []);
  const certTex = useMemo(() => getCertificateTexture(), []);

  // Stick character color & emissive glow
  const isYellow = variant === 'yellow';
  const bodyColor = useMemo(() => {
    if (isYellow) return new THREE.Color('#fde047');
    const cool = new THREE.Color('#cfd8e3');
    const warm = new THREE.Color('#fef3c7');
    return cool.lerp(warm, Math.max(0, Math.min(1, warmProgress)));
  }, [isYellow, warmProgress]);

  const emissiveColor = useMemo(() => {
    if (isYellow) return new THREE.Color('#f59e0b');
    const coolE = new THREE.Color('#334155');
    const warmE = new THREE.Color('#f59e0b');
    return coolE.lerp(warmE, Math.max(0, Math.min(1, warmProgress)));
  }, [isYellow, warmProgress]);

  const emissiveIntensity = isYellow
    ? 0.82 + Math.sin(globalT * 2.6) * 0.08
    : 0.06 + warmProgress * 0.52;

  const roughness = isYellow ? 0.28 : lerp(0.58, 0.34, warmProgress);

  const stickMatProps = {
    color: bodyColor,
    emissive: emissiveColor,
    emissiveIntensity,
    roughness,
    metalness: 0.06,
  };

  // Limb dimensions
  const spineLen = 0.60;
  const upperArmLen = 0.35;
  const foreArmLen = 0.33;
  const thighLen = 0.36;
  const shinLen = 0.36;
  const limbR = 0.044;

  const certLift = smoothstep(0.0, 1.1, localT);

  return (
    <group>
      {/* Upright world-aligned floating 'z Z z' sleep particles above sleeping character */}
      {j.showSleepZzz &&
        [0, 1, 2].map((zi) => {
          const phase = (globalT * 0.52 + zi * 0.33) % 1.0;
          const basePos =
            pose === 'sleeping_bed'
              ? [position[0] + 0.10, position[1] + 0.48, position[2] - 0.85]
              : [position[0] + 0.16, position[1] + 0.86, position[2] + 0.32];
          const zy = basePos[1] + phase * 0.58;
          const zx = basePos[0] + Math.sin(phase * 4.5 + zi) * 0.07 + phase * 0.14;
          const op = Math.sin(phase * Math.PI) * 0.82;
          const sc = 0.65 + phase * 0.65;
          return (
            <group key={`zzz-${zi}`} position={[zx, zy, basePos[2]]} scale={[sc, sc, sc]}>
              <mesh position={[0, 0.04, 0]}>
                <boxGeometry args={[0.095, 0.020, 0.020]} />
                <meshBasicMaterial color="#cbd5e1" transparent opacity={op} />
              </mesh>
              <mesh rotation={[0, 0, 0.68]}>
                <boxGeometry args={[0.112, 0.020, 0.020]} />
                <meshBasicMaterial color="#cbd5e1" transparent opacity={op} />
              </mesh>
              <mesh position={[0, -0.04, 0]}>
                <boxGeometry args={[0.095, 0.020, 0.020]} />
                <meshBasicMaterial color="#cbd5e1" transparent opacity={op} />
              </mesh>
            </group>
          );
        })}

      <group
        position={[
          position[0] + j.hipOffset[0],
          position[1] + j.hipOffset[1],
          position[2] + j.hipOffset[2],
        ]}
        rotation={[j.bodyRotX, rotationY, 0]}
      >
      {/* Warm inner light radiated by glowing yellow character (or awakened grey character in Scenes 7-8) */}
      {(isYellow || warmProgress > 0.08) && (
        <pointLight
          position={[0, 0.65, 0.22]}
          color="#fbbf24"
          intensity={isYellow ? 2.4 : warmProgress * 1.9}
          distance={3.6}
          decay={1.8}
        />
      )}

      {/* Pelvis / Hip Joint */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.065, 18, 18]} />
        <meshStandardMaterial {...stickMatProps} />
      </mesh>

      {/* Legs (Left +X, Right -X) */}
      {([-1, 1] as const).map((side) => (
        <group key={`leg-${side}`} position={[side * 0.10, -0.02, 0]} rotation={[j.thighRx, 0, 0]}>
          <mesh position={[0, -thighLen / 2, 0]} castShadow>
            <cylinderGeometry args={[limbR, limbR * 0.95, thighLen, 14]} />
            <meshStandardMaterial {...stickMatProps} />
          </mesh>
          <group position={[0, -thighLen, 0]} rotation={[j.shinRx, 0, 0]}>
            <mesh>
              <sphereGeometry args={[limbR * 0.98, 12, 12]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>
            <mesh position={[0, -shinLen / 2, 0]} castShadow>
              <cylinderGeometry args={[limbR * 0.92, limbR * 0.85, shinLen, 14]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>
            {/* Simple rounded stick foot */}
            <mesh position={[0, -shinLen, 0.05]} scale={[1, 0.65, 1.7]} castShadow>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Torso / Spine */}
      <group rotation={[j.spineRx, j.spineRy, j.spineRz]}>
        <mesh position={[0, spineLen / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.058, 0.052, spineLen, 16]} />
          <meshStandardMaterial {...stickMatProps} />
        </mesh>

        {/* Soft volumetric golden aura around chest of yellow character */}
        {(isYellow || warmProgress > 0.35) && (
          <mesh position={[0, spineLen * 0.75, 0]}>
            <sphereGeometry args={[0.42, 20, 20]} />
            <meshBasicMaterial
              color="#fbbf24"
              transparent
              opacity={isYellow ? 0.11 : (warmProgress - 0.35) * 0.14}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Shoulder Crossbar + Collar Joint */}
        <group position={[0, spineLen, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.042, 0.042, 0.38, 14]} />
            <meshStandardMaterial {...stickMatProps} />
          </mesh>

          {/* Neck + Iconic 3D Stick-Figure Spherical Head */}
          <group position={[0, 0.06, 0]} rotation={[j.headRx, j.headRy, j.headRz]}>
            <mesh position={[0, 0.06, 0]} castShadow>
              <cylinderGeometry args={[0.038, 0.042, 0.12, 12]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>

            {/* Spherical 3D Head */}
            <group position={[0, 0.32, 0]}>
              <mesh castShadow receiveShadow>
                <sphereGeometry args={[0.235, 28, 28]} />
                <meshStandardMaterial {...stickMatProps} />
              </mesh>

              {/* Soft outer head halo for glowing yellow stick figure */}
              {(isYellow || warmProgress > 0.25) && (
                <mesh>
                  <sphereGeometry args={[0.31, 22, 22]} />
                  <meshBasicMaterial
                    color="#fde047"
                    transparent
                    opacity={isYellow ? 0.16 : warmProgress * 0.13}
                    depthWrite={false}
                  />
                </mesh>
              )}

              {/* Minimalist expressive eyes on front (+Z) of head */}
              {([-1, 1] as const).map((es) => {
                const ex = es * 0.078;
                if (j.eyeState === 'closed') {
                  return (
                    <mesh key={`eye-${es}`} position={[ex, -0.01, 0.224]} rotation={[0, 0, 0]}>
                      <boxGeometry args={[0.056, 0.014, 0.016]} />
                      <meshBasicMaterial color="#1e293b" />
                    </mesh>
                  );
                }
                if (j.eyeState === 'tired') {
                  return (
                    <group key={`eye-${es}`} position={[ex, -0.01, 0.222]}>
                      {/* Half-lidded tired eye */}
                      <mesh scale={[1.1, 0.55, 0.5]}>
                        <sphereGeometry args={[0.025, 10, 10]} />
                        <meshBasicMaterial color="#0f172a" />
                      </mesh>
                      {/* Subtle tired under-eye shadow */}
                      <mesh position={[0, -0.026, -0.002]}>
                        <boxGeometry args={[0.054, 0.010, 0.012]} />
                        <meshBasicMaterial color="#475569" transparent opacity={0.65} />
                      </mesh>
                    </group>
                  );
                }
                if (j.eyeState === 'happy') {
                  return (
                    <mesh key={`eye-${es}`} position={[ex, 0.005, 0.222]} scale={[1.05, 1.25, 0.5]}>
                      <sphereGeometry args={[0.026, 12, 12]} />
                      <meshBasicMaterial color={isYellow ? '#451a03' : '#0f172a'} />
                    </mesh>
                  );
                }
                // Focused reading / normal
                return (
                  <mesh key={`eye-${es}`} position={[ex, 0.0, 0.222]} scale={[1.0, 1.15, 0.5]}>
                    <sphereGeometry args={[0.024, 12, 12]} />
                    <meshBasicMaterial color={isYellow ? '#451a03' : '#0f172a'} />
                  </mesh>
                );
              })}
            </group>
          </group>

          {/* LEFT ARM (+X side) */}
          <group position={[0.19, 0, 0]} rotation={[j.lArmRx, j.lArmRy, j.lArmRz]}>
            <mesh>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>
            <mesh position={[0, -upperArmLen / 2, 0]} castShadow>
              <cylinderGeometry args={[0.041, 0.038, upperArmLen, 14]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>
            <group position={[0, -upperArmLen, 0]} rotation={[j.lForeRx, 0, j.lForeRz]}>
              <mesh>
                <sphereGeometry args={[0.042, 12, 12]} />
                <meshStandardMaterial {...stickMatProps} />
              </mesh>
              <mesh position={[0, -foreArmLen / 2, 0]} castShadow>
                <cylinderGeometry args={[0.038, 0.034, foreArmLen, 14]} />
                <meshStandardMaterial {...stickMatProps} />
              </mesh>
              <mesh position={[0, -foreArmLen, 0]} castShadow>
                <sphereGeometry args={[0.050, 14, 14]} />
                <meshStandardMaterial {...stickMatProps} />
              </mesh>
            </group>
          </group>

          {/* RIGHT ARM (-X side) */}
          <group position={[-0.19, 0, 0]} rotation={[j.rArmRx, j.rArmRy, j.rArmRz]}>
            <mesh>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>
            <mesh position={[0, -upperArmLen / 2, 0]} castShadow>
              <cylinderGeometry args={[0.041, 0.038, upperArmLen, 14]} />
              <meshStandardMaterial {...stickMatProps} />
            </mesh>
            <group position={[0, -upperArmLen, 0]} rotation={[j.rForeRx, 0, j.rForeRz]}>
              <mesh>
                <sphereGeometry args={[0.042, 12, 12]} />
                <meshStandardMaterial {...stickMatProps} />
              </mesh>
              <mesh position={[0, -foreArmLen / 2, 0]} castShadow>
                <cylinderGeometry args={[0.038, 0.034, foreArmLen, 14]} />
                <meshStandardMaterial {...stickMatProps} />
              </mesh>
              {/* Right Hand */}
              <group position={[0, -foreArmLen, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.050, 14, 14]} />
                  <meshStandardMaterial {...stickMatProps} />
                </mesh>

                {/* Glowing Blue Smartphone held in Right Hand (Scenes 1 & 3) */}
                {j.showPhoneInRightHand && (
                  <group position={[0.03, -0.02, 0.04]} rotation={[1.35, 0.15, -0.25]}>
                    {/* Phone chassis */}
                    <mesh castShadow>
                      <boxGeometry args={[0.13, 0.24, 0.018]} />
                      <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.6} />
                    </mesh>
                    {/* Glowing blue screen facing character's face */}
                    <mesh position={[0, 0, -0.011]} rotation={[0, Math.PI, 0]}>
                      <planeGeometry args={[0.114, 0.216]} />
                      <meshBasicMaterial map={phoneTex} color="#93c5fd" />
                    </mesh>
                    {/* Subtle cyan glass glow on back/edge */}
                    <mesh>
                      <boxGeometry args={[0.145, 0.255, 0.025]} />
                      <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} depthWrite={false} />
                    </mesh>
                    {/* Point light casting cool blue phone glow onto face & chest */}
                    <pointLight
                      position={[0.04, 0.05, -0.14]}
                      color="#38bdf8"
                      intensity={j.phoneBlueIntensity}
                      distance={1.65}
                      decay={1.8}
                    />
                  </group>
                )}
              </group>
            </group>
          </group>

          {/* Golden Framed Certificate held proudly in front of chest (Scene 5 Day 21) */}
          {j.showCertificate && (
            <group
              position={[0, -0.08 + certLift * 0.14, 0.48]}
              rotation={[-0.10, 0, Math.sin(localT * 2.2) * 0.03]}
              scale={[0.5 + certLift * 0.5, 0.5 + certLift * 0.5, 0.5 + certLift * 0.5]}
            >
              {/* Gold/Mahogany Frame */}
              <mesh castShadow>
                <boxGeometry args={[0.64, 0.46, 0.032]} />
                <meshStandardMaterial
                  color="#d97706"
                  emissive="#b45309"
                  emissiveIntensity={0.32}
                  roughness={0.28}
                  metalness={0.65}
                />
              </mesh>
              {/* Certificate Parchment Face */}
              <mesh position={[0, 0, 0.018]}>
                <planeGeometry args={[0.58, 0.40]} />
                <meshStandardMaterial
                  map={certTex}
                  emissive="#fef08a"
                  emissiveIntensity={0.18}
                  roughness={0.45}
                />
              </mesh>
              {/* Soft celebratory golden glow */}
              <pointLight position={[0, 0, 0.25]} color="#fde047" intensity={1.4} distance={1.8} />
            </group>
          )}
        </group>
      </group>
    </group>
    </group>
  );
};
