import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type DaduAction =
  | 'warm_smile'
  | 'wave_refuse'
  | 'listen'
  | 'laugh_dog'
  | 'wink_tease'
  | 'proud_talk'
  | 'shock_freeze'
  | 'mock_angry_point'
  | 'burst_laugh';

export interface DaduPixar3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  action?: DaduAction;
  /** Audio-driven lip-sync mouth openness 0..1 */
  mouthOpen?: number;
  /** Head yaw towards Chotu (+ right) or camera (0) */
  lookAtX?: number;
  /** Shock intensity 0..1 for smooth snap in Scene 5 */
  shockAmount?: number;
}

/**
 * CHARACTER-LOCKED DADU (72-year-old Bangladeshi Grandfather — Pixar 3D Style):
 * Round warm face, horizontal white eyebrows, curving white moustache, lush white chin beard,
 * sparse white hair on sides, round glasses, light wrinkles, brown skin.
 * Dress: White panjabi, white lungi, white gamchha on shoulder, black sandals beside feet.
 */
export const DaduPixar3D: React.FC<DaduPixar3DProps> = ({
  position = [-0.48, 0.03, 0.14],
  rotation = [0, 0.30, 0],
  scale = 1.0,
  action = 'warm_smile',
  mouthOpen = 0,
  lookAtX = 0.22,
  shockAmount = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const skin = '#b57b52';
  const skinWarm = '#c2865b';
  const skinBlush = '#cf7d65';
  const whiteHair = '#f5f6f8';
  const whiteCloth = '#f7f6f0';
  const whiteLungi = '#eceae2';
  const gamchhaWhite = '#ffffff';

  const isShocked = action === 'shock_freeze' && shockAmount > 0.25;
  const isBurstLaugh = action === 'burst_laugh';
  const isLaughDog = action === 'laugh_dog';
  const isWink = action === 'wink_tease';
  const isAngryPoint = action === 'mock_angry_point';
  const isWave = action === 'wave_refuse';
  const isProud = action === 'proud_talk';

  const breathe = isShocked ? 0 : Math.sin(t * 2.2) * 0.012;
  const laughShake = isBurstLaugh
    ? Math.sin(t * 16.0) * 0.034
    : isLaughDog
      ? Math.sin(t * 12.0) * 0.018
      : 0;
  const talkBob = mouthOpen * 0.04;

  // Natural eye blink
  const blinkCycle = (t * 0.28 + 0.4) % 1.0;
  const autoBlink = blinkCycle > 0.94 ? 0.1 : 1.0;

  let leftEyeScaleY = autoBlink;
  let rightEyeScaleY = autoBlink;
  let eyeScaleOverall = 1.0;
  let pupilScale = 1.0;

  if (isWink) {
    // Clear playful right-eye wink!
    const winkOn = Math.sin(t * 2.2) > -0.15;
    rightEyeScaleY = winkOn ? 0.12 : autoBlink;
  } else if (isShocked) {
    leftEyeScaleY = 1.24;
    rightEyeScaleY = 1.24;
    eyeScaleOverall = 1.20;
    pupilScale = 0.62;
  } else if (isBurstLaugh) {
    leftEyeScaleY = 0.16;
    rightEyeScaleY = 0.16;
  } else if (isAngryPoint) {
    leftEyeScaleY = 0.80;
    rightEyeScaleY = 0.80;
  }

  // Head animation
  let headPitch = 0.02 + Math.sin(t * 1.4) * 0.03 - talkBob * 0.35;
  let headYaw = lookAtX + Math.sin(t * 0.85) * 0.04;
  let headRoll = Math.sin(t * 1.1) * 0.025;

  if (action === 'listen') {
    headPitch = 0.05 + Math.sin(t * 3.2) * 0.065;
    headRoll = 0.05;
  } else if (isLaughDog) {
    headPitch = -0.05 + Math.sin(t * 11) * 0.06;
  } else if (isWink) {
    headRoll = -0.08;
    headYaw = lookAtX + 0.06;
  } else if (isProud) {
    headPitch = -0.08 + Math.sin(t * 2.5) * 0.035;
  } else if (isShocked) {
    headPitch = -0.07 * shockAmount;
    headYaw = lookAtX + 0.08 * shockAmount;
    headRoll = -0.04 * shockAmount;
  } else if (isAngryPoint) {
    headPitch = 0.04;
    headYaw = lookAtX + 0.10;
  } else if (isBurstLaugh) {
    headPitch = -0.20 + Math.sin(t * 15) * 0.10;
    headRoll = Math.sin(t * 7.5) * 0.08;
  }

  // Horizontal eyebrow transforms (Math.PI / 2 rotates capsule horizontal!)
  let browY = 0.118 + mouthOpen * 0.008;
  let browTilt = 0.10; // Gentle friendly arch (outer slightly lower)
  if (isShocked) {
    browY = 0.148;
    browTilt = 0.18;
  } else if (isAngryPoint) {
    browY = 0.102;
    browTilt = -0.34; // Furrowed mock-angry V!
  } else if (isWink) {
    browY = 0.124;
  } else if (isBurstLaugh || isLaughDog) {
    browY = 0.128;
    browTilt = 0.16;
  }

  // Articulated arms (natural rounded shoulder poses)
  let leftUpper: [number, number, number] = [0.22, 0.05, 0.24];
  let leftFore: [number, number, number] = [-0.88, 0, -0.34];
  let rightUpper: [number, number, number] = [0.22, -0.05, -0.24];
  let rightFore: [number, number, number] = [-0.88, 0, 0.34];

  if (isWave) {
    // Warm gentle waving hand refusing TV
    rightUpper = [-0.85, 0.15, -0.48];
    rightFore = [-1.05, 0, 0.25 + Math.sin(t * 7.2) * 0.36];
    leftUpper = [0.24, 0.08, 0.22];
    leftFore = [-0.78, 0, -0.25];
  } else if (isLaughDog) {
    rightUpper = [-0.68, 0.12, -0.36 - Math.sin(t * 4.5) * 0.14];
    rightFore = [-0.75 + Math.sin(t * 5) * 0.14, 0, 0.22];
    leftUpper = [-0.55, -0.1, 0.32 + Math.sin(t * 4.5) * 0.12];
    leftFore = [-0.72, 0, -0.22];
  } else if (isWink) {
    rightUpper = [-0.88, 0.28, -0.18];
    rightFore = [-0.55, 0, 0.14 + Math.sin(t * 5) * 0.09];
  } else if (isProud) {
    leftUpper = [-0.48, -0.15, 0.48];
    leftFore = [-0.65, 0, -0.18];
    rightUpper = [-0.58, 0.15, -0.48];
    rightFore = [-0.65, 0, 0.18];
  } else if (isShocked) {
    leftUpper = [-0.35, 0, 0.35];
    leftFore = [-0.95, 0, -0.22];
    rightUpper = [-0.35, 0, -0.35];
    rightFore = [-0.95, 0, 0.22];
  } else if (isAngryPoint) {
    // Pointing clearly UP & RIGHT-BACK toward the open door & glowing TV inside!
    rightUpper = [-0.62, -0.32, 1.45];
    rightFore = [-0.14, 0, 0.14 + Math.sin(t * 10) * 0.08];
    leftUpper = [0.18, 0.1, 0.38];
    leftFore = [-1.05, 0, -0.52];
  } else if (isBurstLaugh) {
    // Holding belly & slapping knee roaring with laughter!
    leftUpper = [-0.28, 0.12, 0.32];
    leftFore = [-1.15, 0, -0.62];
    rightUpper = [-0.15 + Math.sin(t * 11) * 0.22, -0.05, -0.30];
    rightFore = [-0.78 + Math.sin(t * 11) * 0.20, 0, 0.24];
  }

  const glassesTilt = isShocked ? 0.10 * shockAmount : 0;
  const glassesDrop = isShocked ? -0.015 * shockAmount : 0;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* BLACK SANDALS (কালো স্যান্ডেল) RIGHT BESIDE DADU'S FEET ON EDGE OF MAT */}
      <group position={[-0.36, 0.025, 0.38]} rotation={[0, 0.24, 0]}>
        {[-0.08, 0.08].map((sx, i) => (
          <group key={i} position={[sx, 0, i * 0.03]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.11, 0.028, 0.24]} />
              <meshStandardMaterial color="#181b20" roughness={0.55} />
            </mesh>
            <mesh castShadow position={[0, 0.026, 0.02]} rotation={[0.15, 0, 0]}>
              <torusGeometry args={[0.048, 0.011, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#252930" roughness={0.48} />
            </mesh>
          </group>
        ))}
      </group>

      {/* SEATED CROSS-LEGGED WHITE LUNGI BASE (সাদা লুঙ্গি) */}
      <group position={[0, 0.14, 0.04]}>
        <mesh castShadow receiveShadow scale={[1.26, 0.62, 1.08]}>
          <sphereGeometry args={[0.30, 24, 18]} />
          <meshStandardMaterial color={whiteLungi} roughness={0.82} />
        </mesh>
        <mesh castShadow receiveShadow position={[-0.21, -0.02, 0.17]} rotation={[0.1, 0.55, Math.PI / 2 - 0.12]}>
          <capsuleGeometry args={[0.112, 0.33, 10, 16]} />
          <meshStandardMaterial color={whiteLungi} roughness={0.82} />
        </mesh>
        <mesh castShadow receiveShadow position={[0.21, -0.02, 0.17]} rotation={[0.1, -0.55, -(Math.PI / 2 - 0.12)]}>
          <capsuleGeometry args={[0.112, 0.33, 10, 16]} />
          <meshStandardMaterial color={whiteLungi} roughness={0.82} />
        </mesh>
        <mesh castShadow position={[0.14, -0.06, 0.29]} scale={[1.2, 0.55, 0.9]}>
          <sphereGeometry args={[0.070, 14, 12]} />
          <meshPhysicalMaterial color={skin} roughness={0.55} />
        </mesh>
        <mesh castShadow position={[-0.14, -0.06, 0.28]} scale={[1.2, 0.55, 0.9]}>
          <sphereGeometry args={[0.070, 14, 12]} />
          <meshPhysicalMaterial color={skin} roughness={0.55} />
        </mesh>
      </group>

      {/* UPPER BODY: WHITE PANJABI + WHITE GAMCHHA + ARMS + SCULPTED PIXAR HEAD */}
      <group
        position={[0, 0.44 + breathe + laughShake, 0]}
        rotation={[
          isBurstLaugh ? -0.14 : isShocked ? -0.05 : action === 'listen' ? 0.06 : 0.02,
          0,
          isBurstLaugh ? Math.sin(t * 8) * 0.04 : 0,
        ]}
      >
        {/* Soft rounded grandfather torso in crisp WHITE PANJABI (সাদা পাঞ্জাবি) */}
        <mesh castShadow receiveShadow position={[0, 0.08, 0]} scale={[1.08, 1.0, 0.94]}>
          <capsuleGeometry args={[0.25, 0.35, 14, 24]} />
          <meshStandardMaterial color={whiteCloth} roughness={0.76} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, -0.15, 0.02]}>
          <cylinderGeometry args={[0.26, 0.31, 0.24, 24]} />
          <meshStandardMaterial color={whiteCloth} roughness={0.78} />
        </mesh>
        {/* Panjabi Mandarin Collar */}
        <mesh castShadow position={[0, 0.38, 0.01]}>
          <cylinderGeometry args={[0.105, 0.120, 0.085, 20]} />
          <meshStandardMaterial color="#fbfaf7" roughness={0.72} />
        </mesh>
        {/* Panjabi front placket & buttons */}
        <mesh position={[0, 0.20, 0.236]}>
          <boxGeometry args={[0.054, 0.30, 0.016]} />
          <meshStandardMaterial color="#e6e2d8" roughness={0.7} />
        </mesh>
        {[0.28, 0.20, 0.12].map((by, i) => (
          <mesh key={i} position={[0, by, 0.248]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshStandardMaterial color="#cfc9bc" roughness={0.4} />
          </mesh>
        ))}

        {/* WHITE GAMCHHA ON LEFT SHOULDER (কাঁধে সাদা গামছা) */}
        <group position={[-0.19, 0.27, 0.02]} rotation={[0.05, 0.08, 0.12]}>
          <mesh castShadow position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.082, 0.082, 0.14, 14]} />
            <meshStandardMaterial color={gamchhaWhite} roughness={0.86} />
          </mesh>
          <mesh castShadow position={[0.02, -0.15, 0.165]} rotation={[-0.22, 0.08, -0.05]}>
            <boxGeometry args={[0.135, 0.42, 0.032]} />
            <meshStandardMaterial color={gamchhaWhite} roughness={0.86} />
          </mesh>
          {/* Subtle fine woven border stripes near gamchha end so the white gamchha reads cleanly! */}
          <mesh position={[0.024, -0.31, 0.205]} rotation={[-0.22, 0.08, -0.05]}>
            <boxGeometry args={[0.138, 0.028, 0.035]} />
            <meshStandardMaterial color="#d4cfc3" roughness={0.9} />
          </mesh>
          <mesh position={[0.025, -0.35, 0.214]} rotation={[-0.22, 0.08, -0.05]}>
            <boxGeometry args={[0.138, 0.018, 0.035]} />
            <meshStandardMaterial color="#dcd8cd" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[-0.01, -0.14, -0.155]} rotation={[0.20, 0, 0]}>
            <boxGeometry args={[0.13, 0.36, 0.03]} />
            <meshStandardMaterial color="#efeee8" roughness={0.9} />
          </mesh>
        </group>

        {/* SMOOTH ROUNDED SHOULDER CAPS */}
        {[-0.25, 0.25].map((sx, i) => (
          <mesh key={i} castShadow position={[sx, 0.28, 0]}>
            <sphereGeometry args={[0.095, 16, 16]} />
            <meshStandardMaterial color={whiteCloth} roughness={0.78} />
          </mesh>
        ))}

        {/* LEFT ARM */}
        <group position={[-0.27, 0.28, 0]} rotation={leftUpper}>
          <mesh castShadow position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.072, 0.21, 10, 14]} />
            <meshStandardMaterial color={whiteCloth} roughness={0.78} />
          </mesh>
          <group position={[0, -0.29, 0]} rotation={leftFore}>
            <mesh castShadow position={[0, -0.13, 0]}>
              <capsuleGeometry args={[0.062, 0.19, 10, 14]} />
              <meshStandardMaterial color={whiteCloth} roughness={0.78} />
            </mesh>
            <mesh castShadow position={[0, -0.27, 0]} scale={[1.0, 1.12, 0.74]}>
              <sphereGeometry args={[0.062, 14, 14]} />
              <meshPhysicalMaterial color={skin} roughness={0.5} sheen={0.2} />
            </mesh>
          </group>
        </group>

        {/* RIGHT ARM */}
        <group position={[0.27, 0.28, 0]} rotation={rightUpper}>
          <mesh castShadow position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.072, 0.21, 10, 14]} />
            <meshStandardMaterial color={whiteCloth} roughness={0.78} />
          </mesh>
          <group position={[0, -0.29, 0]} rotation={rightFore}>
            <mesh castShadow position={[0, -0.13, 0]}>
              <capsuleGeometry args={[0.062, 0.19, 10, 14]} />
              <meshStandardMaterial color={whiteCloth} roughness={0.78} />
            </mesh>
            <mesh castShadow position={[0, -0.27, 0]} scale={[1.0, 1.12, 0.74]}>
              <sphereGeometry args={[0.062, 14, 14]} />
              <meshPhysicalMaterial color={skin} roughness={0.5} sheen={0.2} />
            </mesh>
            {(isAngryPoint || isWink) && (
              <mesh castShadow position={[0, -0.35, 0.02]} rotation={[0.15, 0, 0]}>
                <capsuleGeometry args={[0.017, 0.085, 6, 10]} />
                <meshPhysicalMaterial color={skin} roughness={0.5} />
              </mesh>
            )}
          </group>
        </group>

        {/* NECK */}
        <mesh castShadow position={[0, 0.43, 0.01]}>
          <cylinderGeometry args={[0.080, 0.092, 0.14, 16]} />
          <meshPhysicalMaterial color={skin} roughness={0.52} sheen={0.2} />
        </mesh>

        {/* SCULPTED PIXAR 3D GRANDFATHER HEAD */}
        <group position={[0, 0.66, 0.02]} rotation={[headPitch, headYaw, headRoll]}>
          {/* Smooth warm round Pixar cranium */}
          <mesh castShadow receiveShadow scale={[1.04, 1.05, 0.98]}>
            <sphereGeometry args={[0.252, 32, 32]} />
            <meshPhysicalMaterial
              color={skin}
              roughness={0.46}
              sheen={0.30}
              sheenColor="#ffdfc0"
            />
          </mesh>
          {/* Gently blended warm grandfather cheeks (NO golf-ball bump!) */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.118, -0.042, 0.125]} scale={[1.05, 0.88, 0.76]}>
              <sphereGeometry args={[0.092, 18, 18]} />
              <meshPhysicalMaterial color={skinWarm} roughness={0.48} sheen={0.25} />
            </mesh>
          ))}
          {/* Subtle warm cheek glow */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.142, -0.035, 0.195]}>
              <sphereGeometry args={[0.040, 14, 14]} />
              <meshStandardMaterial color={skinBlush} transparent opacity={0.22} roughness={0.85} />
            </mesh>
          ))}
          {/* Gentle horizontal forehead wrinkles */}
          {[0.158, 0.184].map((wy, i) => (
            <mesh key={i} position={[0, wy, 0.214 - i * 0.015]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.004, 0.10 - i * 0.02, 4, 8]} />
              <meshStandardMaterial color="#8f5b38" transparent opacity={0.38} roughness={0.8} />
            </mesh>
          ))}

          {/* Ears */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} castShadow position={[sx * 0.255, -0.008, -0.01]} scale={[0.50, 1.02, 0.62]}>
              <sphereGeometry args={[0.060, 14, 14]} />
              <meshPhysicalMaterial color={skin} roughness={0.5} />
            </mesh>
          ))}

          {/* Warm Rounded Pixar Grandpa Nose */}
          <mesh castShadow position={[0, -0.015, 0.246]} scale={[1.05, 0.90, 0.98]}>
            <sphereGeometry args={[0.044, 18, 18]} />
            <meshPhysicalMaterial color="#c48358" roughness={0.42} sheen={0.35} />
          </mesh>

          {/* LITTLE WHITE HAIR ON SIDES & BACK (sparse lovable 72yo hair!) */}
          {[-1, 1].map((sx) => (
            <group key={sx}>
              <mesh castShadow position={[sx * 0.232, 0.082, -0.02]} scale={[0.62, 0.85, 1.12]}>
                <sphereGeometry args={[0.084, 14, 14]} />
                <meshStandardMaterial color={whiteHair} roughness={0.84} />
              </mesh>
              <mesh castShadow position={[sx * 0.205, 0.148, -0.07]} scale={[0.72, 0.68, 1.02]}>
                <sphereGeometry args={[0.074, 14, 14]} />
                <meshStandardMaterial color={whiteHair} roughness={0.84} />
              </mesh>
            </group>
          ))}
          <mesh castShadow position={[0, 0.055, -0.195]} scale={[1.42, 0.88, 0.68]}>
            <sphereGeometry args={[0.135, 16, 16]} />
            <meshStandardMaterial color={whiteHair} roughness={0.86} />
          </mesh>

          {/* EXPRESSIVE PIXAR EYES */}
          {[-1, 1].map((sx) => {
            const sy = sx < 0 ? leftEyeScaleY : rightEyeScaleY;
            return (
              <group
                key={sx}
                position={[sx * 0.095, 0.044, 0.214]}
                scale={[eyeScaleOverall, sy * eyeScaleOverall, eyeScaleOverall]}
              >
                <mesh>
                  <sphereGeometry args={[0.043, 18, 18]} />
                  <meshStandardMaterial color="#fffdf9" roughness={0.14} />
                </mesh>
                <mesh position={[0, 0, 0.026]} scale={[pupilScale, pupilScale, 1]}>
                  <sphereGeometry args={[0.025, 16, 16]} />
                  <meshStandardMaterial color="#382012" roughness={0.1} />
                </mesh>
                <mesh position={[0, 0, 0.040]} scale={[pupilScale, pupilScale, 1]}>
                  <sphereGeometry args={[0.014, 12, 12]} />
                  <meshStandardMaterial color="#0b0908" roughness={0.05} />
                </mesh>
                <mesh position={[-0.011, 0.012, 0.049]}>
                  <sphereGeometry args={[0.0085, 10, 10]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0.010, -0.008, 0.048]}>
                  <sphereGeometry args={[0.0045, 8, 8]} />
                  <meshBasicMaterial color="#fff7df" />
                </mesh>
              </group>
            );
          })}

          {/* HORIZONTAL BUSHY FLUFFY WHITE EYEBROWS (Math.PI/2 rotated cleanly!) */}
          {[-1, 1].map((sx) => (
            <mesh
              key={sx}
              castShadow
              position={[
                sx * 0.098,
                browY + (isWink && sx > 0 ? -0.024 : 0),
                0.230,
              ]}
              rotation={[0, sx * -0.18, Math.PI / 2 - sx * (browTilt + (isWink && sx > 0 ? -0.22 : 0))]}
            >
              <capsuleGeometry args={[0.016, 0.068, 8, 12]} />
              <meshStandardMaterial color={whiteHair} roughness={0.85} />
            </mesh>
          ))}

          {/* CLASSIC ROUND GLASSES (গোল চশমা) */}
          <group position={[0, 0.044 + glassesDrop, 0.262]} rotation={[0, 0, glassesTilt]}>
            {[-1, 1].map((sx) => (
              <group key={sx} position={[sx * 0.098, 0, 0]}>
                <mesh castShadow>
                  <torusGeometry args={[0.066, 0.0072, 12, 28]} />
                  <meshStandardMaterial color="#3a2f28" metalness={0.65} roughness={0.28} />
                </mesh>
                <mesh>
                  <circleGeometry args={[0.062, 24]} />
                  <meshPhysicalMaterial
                    color="#fff6e0"
                    transparent
                    opacity={0.12}
                    roughness={0.06}
                    metalness={0.1}
                    clearcoat={1}
                  />
                </mesh>
                <mesh position={[sx * 0.088, 0.004, -0.11]} rotation={[0, sx * 0.34, 0]}>
                  <boxGeometry args={[0.008, 0.008, 0.23]} />
                  <meshStandardMaterial color="#3a2f28" metalness={0.6} roughness={0.3} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.008, 0.004]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.006, 0.006, 0.065, 8]} />
              <meshStandardMaterial color="#3a2f28" metalness={0.65} roughness={0.28} />
            </mesh>
          </group>

          {/* HORIZONTAL CURVING FLUFFY WHITE MOUSTACHE (সাদা গোঁফ — cleanly above mouth!) */}
          <group position={[0, -0.068 + mouthOpen * 0.006, 0.238]}>
            {[-1, 1].map((sx) => (
              <mesh
                key={sx}
                castShadow
                position={[sx * 0.052, -0.008, 0.002]}
                rotation={[0, sx * -0.25, Math.PI / 2 + sx * 0.32]}
                scale={[0.92, 1.08, 0.72]}
              >
                <capsuleGeometry args={[0.024, 0.066, 8, 14]} />
                <meshStandardMaterial color={whiteHair} roughness={0.86} />
              </mesh>
            ))}
          </group>

          {/* CLEARLY VISIBLE AUDIO-DRIVEN LIP-SYNC MOUTH + LUSH WHITE CHIN BEARD BELOW! */}
          <group position={[0, -0.122 - mouthOpen * 0.018, 0.228]}>
            {mouthOpen > 0.06 || isBurstLaugh || isLaughDog || isShocked ? (
              <group position={[0, 0.008, 0.018]}>
                <mesh
                  scale={[
                    isBurstLaugh ? 1.50 : isShocked ? 0.90 : 1.0 + mouthOpen * 0.35,
                    isBurstLaugh ? 1.10 : isShocked ? 1.15 : 0.40 + mouthOpen * 0.90,
                    0.55,
                  ]}
                >
                  <sphereGeometry args={[0.044, 16, 14]} />
                  <meshStandardMaterial color="#6e1622" roughness={0.55} />
                </mesh>
                {!isShocked && (
                  <mesh position={[0, 0.018, 0.020]}>
                    <boxGeometry args={[0.068, 0.018, 0.018]} />
                    <meshStandardMaterial color="#fffcf5" roughness={0.22} />
                  </mesh>
                )}
                <mesh position={[0, -0.016, 0.016]} scale={[1.1, 0.55, 0.6]}>
                  <sphereGeometry args={[0.024, 12, 10]} />
                  <meshStandardMaterial color="#d4626e" roughness={0.5} />
                </mesh>
              </group>
            ) : (
              <mesh
                position={[0, 0.010, 0.020]}
                rotation={[0, 0, isAngryPoint ? 0 : Math.PI]}
              >
                <torusGeometry args={[0.044, 0.010, 10, 20, Math.PI]} />
                <meshStandardMaterial color="#7d362f" roughness={0.52} />
              </mesh>
            )}

            {/* LUSH SCULPTED WHITE BEARD FRAMING JAW & CHIN (CLEANLY BELOW MOUTH!) */}
            <group position={[0, -0.095, -0.068]}>
              {/* Main soft rounded white chin beard */}
              <mesh castShadow scale={[1.15, 0.95, 0.85]}>
                <sphereGeometry args={[0.118, 20, 18]} />
                <meshStandardMaterial color={whiteHair} roughness={0.86} />
              </mesh>
              {/* Soft pointed lower beard tip */}
              <mesh castShadow position={[0, -0.080, 0.012]} scale={[0.88, 0.90, 0.72]}>
                <sphereGeometry args={[0.088, 16, 16]} />
                <meshStandardMaterial color={whiteHair} roughness={0.86} />
              </mesh>
              {/* Side jaw & sideburn white beard tufts */}
              {[-1, 1].map((sx) => (
                <group key={sx}>
                  <mesh castShadow position={[sx * 0.125, 0.048, -0.022]} scale={[0.82, 1.05, 0.82]}>
                    <sphereGeometry args={[0.088, 16, 14]} />
                    <meshStandardMaterial color={whiteHair} roughness={0.86} />
                  </mesh>
                  <mesh castShadow position={[sx * 0.185, 0.125, -0.065]} scale={[0.58, 1.02, 0.72]}>
                    <sphereGeometry args={[0.068, 14, 12]} />
                    <meshStandardMaterial color={whiteHair} roughness={0.86} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
