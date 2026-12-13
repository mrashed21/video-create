import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type ChotuAction =
  | 'ask_tv'
  | 'pout'
  | 'count_fingers'
  | 'worry_hug_cat'
  | 'shy_laugh'
  | 'count_again'
  | 'listen_innocent'
  | 'deadpan_innocent'
  | 'jump_delight'
  | 'run_to_tv'
  | 'watch_tv';

export interface ChotuPixar3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  action?: ChotuAction;
  /** Audio-driven lip-sync mouth openness 0..1 */
  mouthOpen?: number;
  /** Show illustrated school book in Chotu's hands */
  holdingBook?: boolean;
  /** Head yaw (- left toward Dadu, + right toward TV/camera) */
  lookAtX?: number;
}

/**
 * CHARACTER-LOCKED CHOTU (8-year-old Bangladeshi Boy — Pixar 3D Style):
 * Smooth round chubby Pixar face, horizontal black eyebrows, short black hair, big sparkling eyes,
 * warm brown skin. Dress: Red t-shirt, blue half-pant, red sandals, illustrated school book.
 */
export const ChotuPixar3D: React.FC<ChotuPixar3DProps> = ({
  position = [0.50, 0.03, 0.18],
  rotation = [0, -0.32, 0],
  scale = 1.0,
  action = 'ask_tv',
  mouthOpen = 0,
  holdingBook = true,
  lookAtX = -0.22,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const skin = '#b87c52';
  const skinCheek = '#c4865c';
  const hairBlack = '#181414';
  const shirtRed = '#dc2626';
  const shortBlue = '#1d4ed8';
  const sandalRed = '#e11d48';

  const isRunning = action === 'run_to_tv';
  const isStanding = isRunning || action === 'jump_delight';
  const isCounting = action === 'count_fingers' || action === 'count_again';
  const isWorried = action === 'worry_hug_cat';
  const isShy = action === 'shy_laugh';
  const isDeadpan = action === 'deadpan_innocent';
  const isAskTv = action === 'ask_tv';
  const isPout = action === 'pout';
  const isDelight = action === 'jump_delight';

  const breathe = Math.sin(t * 2.8 + 0.7) * 0.012;
  const runCycle = isRunning ? Math.sin(t * 14.5) : 0;
  const runBounce = isRunning
    ? Math.abs(Math.sin(t * 14.5)) * 0.14
    : isDelight
      ? Math.abs(Math.sin(t * 10)) * 0.10
      : 0;
  const talkBob = mouthOpen * 0.036;

  // Natural playful blink
  const blinkPhase = (t * 0.34 + 0.15) % 1.0;
  const eyeScaleY = isShy ? 0.24 : blinkPhase > 0.94 ? 0.12 : 1.0;

  let headPitch = 0.02 + Math.sin(t * 1.8) * 0.035 - talkBob * 0.40;
  let headYaw = lookAtX + Math.sin(t * 1.1) * 0.04;
  let headRoll = Math.sin(t * 1.4) * 0.04;

  if (isAskTv) {
    const tvGlance = Math.sin(t * 1.4) > 0.2 ? 0.28 : -0.18;
    headYaw = tvGlance;
    headPitch = -0.04;
    headRoll = 0.08;
  } else if (isPout) {
    headPitch = 0.09;
    headRoll = -0.07;
  } else if (isCounting) {
    headPitch = 0.05 + Math.sin(t * 4.5) * 0.05;
    headRoll = Math.sin(t * 2.6) * 0.08;
  } else if (isWorried) {
    headPitch = 0.06;
    headRoll = 0.07;
    headYaw = lookAtX - 0.04;
  } else if (isShy) {
    headPitch = 0.12;
    headRoll = 0.16;
    headYaw = -0.08;
  } else if (isDeadpan) {
    headPitch = -0.04;
    headYaw = lookAtX - 0.10;
    headRoll = 0.06;
  } else if (isRunning) {
    headPitch = -0.06;
    headYaw = Math.sin(t * 5) * 0.12;
    headRoll = runCycle * 0.07;
  }

  // Horizontal black eyebrow transforms (Math.PI/2 rotates capsule horizontally!)
  let browY = 0.108 + mouthOpen * 0.010;
  let browTilt = 0.08; // Friendly gentle arch
  if (isWorried || isPout) {
    browY = 0.114;
    browTilt = 0.30; // Cute worried inner-up eyebrows!
  } else if (isDeadpan) {
    browY = 0.116;
    browTilt = 0.10;
  } else if (isDelight || isRunning) {
    browY = 0.124;
    browTilt = 0.16;
  }

  // Articulated arms
  let leftUpper: [number, number, number] = [-0.52, 0.18, 0.24];
  let leftFore: [number, number, number] = [-0.72, 0, -0.35];
  let rightUpper: [number, number, number] = [-0.52, -0.18, -0.24];
  let rightFore: [number, number, number] = [-0.72, 0, 0.35];

  if (isCounting) {
    const countTap = Math.sin(t * 6.2) * 0.18;
    leftUpper = [-0.92, 0.26, 0.26];
    leftFore = [-0.85 + countTap, 0, -0.26];
    rightUpper = [-0.88, -0.24, -0.26];
    rightFore = [-0.80 - countTap, 0, 0.30];
  } else if (isWorried) {
    // Hugging Katty snugly around her fluffy sides!
    leftUpper = [-0.75, 0.32, 0.18];
    leftFore = [-0.95, 0, -0.68];
    rightUpper = [-0.75, -0.32, -0.18];
    rightFore = [-0.95, 0, 0.68];
  } else if (isShy) {
    rightUpper = [-1.02, -0.15, -0.26];
    rightFore = [-1.10, 0, 0.42];
    leftUpper = [-0.42, 0.1, 0.28];
    leftFore = [-0.70, 0, -0.22];
  } else if (isDelight) {
    // Wide cheerful open-arms celebration (arms raised up & outward cleanly!)
    leftUpper = [-0.25, 0.08, -2.35];
    leftFore = [-0.22, 0, -0.15];
    rightUpper = [-0.25, -0.08, 2.35];
    rightFore = [-0.22, 0, 0.15];
  } else if (isRunning) {
    leftUpper = [-0.35 + runCycle * 0.95, 0, 0.28];
    leftFore = [-1.05, 0, -0.15];
    rightUpper = [-0.35 - runCycle * 0.95, 0, -0.28];
    rightFore = [-1.05, 0, 0.15];
  }

  const bodyBaseY = isStanding ? 0.62 + runBounce : 0.36 + breathe;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* LEGS: SEATED OR STANDING/RUNNING IN BLUE HALF-PANT + RED SANDALS */}
      {isStanding ? (
        <group position={[0, 0.50 + runBounce, 0]}>
          {/* Left Leg */}
          <group position={[-0.105, 0, 0]} rotation={[-runCycle * 0.85, 0, 0]}>
            <mesh castShadow position={[0, -0.11, 0]}>
              <capsuleGeometry args={[0.078, 0.14, 8, 14]} />
              <meshStandardMaterial color={shortBlue} roughness={0.78} />
            </mesh>
            <mesh castShadow position={[0, -0.28, 0]}>
              <capsuleGeometry args={[0.056, 0.18, 8, 12]} />
              <meshPhysicalMaterial color={skin} roughness={0.5} />
            </mesh>
            <group position={[0, -0.42, 0.04]}>
              <mesh castShadow>
                <boxGeometry args={[0.105, 0.036, 0.20]} />
                <meshStandardMaterial color={sandalRed} roughness={0.44} />
              </mesh>
              <mesh position={[0, 0.028, 0.02]}>
                <torusGeometry args={[0.045, 0.011, 8, 14, Math.PI]} />
                <meshStandardMaterial color="#b91c1c" roughness={0.44} />
              </mesh>
            </group>
          </group>
          {/* Right Leg */}
          <group position={[0.105, 0, 0]} rotation={[runCycle * 0.85, 0, 0]}>
            <mesh castShadow position={[0, -0.11, 0]}>
              <capsuleGeometry args={[0.078, 0.14, 8, 14]} />
              <meshStandardMaterial color={shortBlue} roughness={0.78} />
            </mesh>
            <mesh castShadow position={[0, -0.28, 0]}>
              <capsuleGeometry args={[0.056, 0.18, 8, 12]} />
              <meshPhysicalMaterial color={skin} roughness={0.5} />
            </mesh>
            <group position={[0, -0.42, 0.04]}>
              <mesh castShadow>
                <boxGeometry args={[0.105, 0.036, 0.20]} />
                <meshStandardMaterial color={sandalRed} roughness={0.44} />
              </mesh>
              <mesh position={[0, 0.028, 0.02]}>
                <torusGeometry args={[0.045, 0.011, 8, 14, Math.PI]} />
                <meshStandardMaterial color="#b91c1c" roughness={0.44} />
              </mesh>
            </group>
          </group>
        </group>
      ) : (
        <group position={[0, 0.11, 0.04]}>
          <mesh castShadow receiveShadow scale={[1.18, 0.62, 1.05]}>
            <sphereGeometry args={[0.20, 18, 14]} />
            <meshStandardMaterial color={shortBlue} roughness={0.78} />
          </mesh>
          <mesh castShadow position={[-0.17, 0.0, 0.11]} rotation={[0.08, 0.52, Math.PI / 2 - 0.08]}>
            <capsuleGeometry args={[0.075, 0.18, 8, 12]} />
            <meshStandardMaterial color={shortBlue} roughness={0.78} />
          </mesh>
          <mesh castShadow position={[-0.08, -0.02, 0.21]} rotation={[0.06, -0.25, Math.PI / 2]}>
            <capsuleGeometry args={[0.055, 0.20, 8, 12]} />
            <meshPhysicalMaterial color={skin} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0.17, 0.0, 0.11]} rotation={[0.08, -0.52, -(Math.PI / 2 - 0.08)]}>
            <capsuleGeometry args={[0.075, 0.18, 8, 12]} />
            <meshStandardMaterial color={shortBlue} roughness={0.78} />
          </mesh>
          <mesh castShadow position={[0.08, -0.02, 0.21]} rotation={[0.06, 0.25, -Math.PI / 2]}>
            <capsuleGeometry args={[0.055, 0.20, 8, 12]} />
            <meshPhysicalMaterial color={skin} roughness={0.5} />
          </mesh>
          {[-0.19, 0.19].map((fx, i) => (
            <group key={i} position={[fx, -0.03, 0.24]} rotation={[0, i === 0 ? -0.4 : 0.4, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.095, 0.034, 0.18]} />
                <meshStandardMaterial color={sandalRed} roughness={0.44} />
              </mesh>
              <mesh position={[0, 0.025, 0.015]}>
                <torusGeometry args={[0.042, 0.010, 8, 14, Math.PI]} />
                <meshStandardMaterial color="#b91c1c" roughness={0.44} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* UPPER BODY: BRIGHT RED T-SHIRT + SMOOTH SHOULDERS + PIXAR HEAD */}
      <group
        position={[0, bodyBaseY, 0]}
        rotation={[isRunning ? 0.22 : isCounting ? 0.06 : 0, 0, isShy ? 0.06 : 0]}
      >
        <mesh castShadow receiveShadow position={[0, 0.06, 0]} scale={[1.02, 1.0, 0.92]}>
          <capsuleGeometry args={[0.182, 0.24, 12, 20]} />
          <meshStandardMaterial color={shirtRed} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.26, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.082, 0.018, 10, 20]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.72} />
        </mesh>

        {/* Smooth Rounded Red T-Shirt Shoulder Caps */}
        {[-0.19, 0.19].map((sx, i) => (
          <mesh key={i} castShadow position={[sx, 0.19, 0]}>
            <sphereGeometry args={[0.072, 14, 14]} />
            <meshStandardMaterial color={shirtRed} roughness={0.72} />
          </mesh>
        ))}

        {/* LEFT ARM */}
        <group position={[-0.20, 0.19, 0]} rotation={leftUpper}>
          <mesh castShadow position={[0, -0.09, 0]}>
            <capsuleGeometry args={[0.060, 0.11, 8, 12]} />
            <meshStandardMaterial color={shirtRed} roughness={0.72} />
          </mesh>
          <group position={[0, -0.18, 0]} rotation={leftFore}>
            <mesh castShadow position={[0, -0.10, 0]}>
              <capsuleGeometry args={[0.046, 0.15, 8, 12]} />
              <meshPhysicalMaterial color={skin} roughness={0.48} />
            </mesh>
            <mesh castShadow position={[0, -0.21, 0]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshPhysicalMaterial color={skin} roughness={0.48} />
            </mesh>
            {isCounting && (
              <group position={[0, -0.25, 0.02]}>
                {[-0.024, -0.008, 0.008, 0.024].map((fx, i) => (
                  <mesh key={i} position={[fx, -0.032, 0]} rotation={[0.15, 0, fx * 4]}>
                    <capsuleGeometry args={[0.009, 0.042, 4, 8]} />
                    <meshPhysicalMaterial color={skin} roughness={0.48} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        </group>

        {/* RIGHT ARM */}
        <group position={[0.20, 0.19, 0]} rotation={rightUpper}>
          <mesh castShadow position={[0, -0.09, 0]}>
            <capsuleGeometry args={[0.060, 0.11, 8, 12]} />
            <meshStandardMaterial color={shirtRed} roughness={0.72} />
          </mesh>
          <group position={[0, -0.18, 0]} rotation={rightFore}>
            <mesh castShadow position={[0, -0.10, 0]}>
              <capsuleGeometry args={[0.046, 0.15, 8, 12]} />
              <meshPhysicalMaterial color={skin} roughness={0.48} />
            </mesh>
            <mesh castShadow position={[0, -0.21, 0]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshPhysicalMaterial color={skin} roughness={0.48} />
            </mesh>
            {isCounting && (
              <group position={[0, -0.25, 0.02]}>
                {[-0.018, 0.0, 0.018].map((fx, i) => (
                  <mesh key={i} position={[fx, -0.032, 0]} rotation={[0.15, 0, fx * 4]}>
                    <capsuleGeometry args={[0.009, 0.042, 4, 8]} />
                    <meshPhysicalMaterial color={skin} roughness={0.48} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        </group>

        {/* ILLUSTRATED SCHOOL BOOK (NO TEXT) */}
        {holdingBook && !isRunning && !isWorried && (
          <group position={[0, -0.02, 0.30]} rotation={[0.38, 0, Math.sin(t * 2.2) * 0.03]}>
            <mesh castShadow>
              <boxGeometry args={[0.34, 0.24, 0.032]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.004, 0.016]}>
              <boxGeometry args={[0.31, 0.215, 0.016]} />
              <meshStandardMaterial color="#fffdf5" roughness={0.85} />
            </mesh>
            <mesh position={[-0.075, 0.02, 0.026]}>
              <circleGeometry args={[0.036, 16]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            <mesh position={[0.075, -0.01, 0.026]}>
              <planeGeometry args={[0.08, 0.06]} />
              <meshBasicMaterial color="#4ade80" />
            </mesh>
          </group>
        )}

        {/* NECK */}
        <mesh castShadow position={[0, 0.31, 0]}>
          <cylinderGeometry args={[0.062, 0.072, 0.11, 14]} />
          <meshPhysicalMaterial color={skin} roughness={0.48} />
        </mesh>

        {/* ADORABLE SMOOTH ROUND CHUBBY PIXAR 8-YEAR-OLD HEAD */}
        <group position={[0, 0.54, 0.02]} rotation={[headPitch, headYaw, headRoll]}>
          {/* Main round chubby cranium */}
          <mesh castShadow receiveShadow scale={[1.08, 1.0, 1.0]}>
            <sphereGeometry args={[0.244, 32, 32]} />
            <meshPhysicalMaterial color={skin} roughness={0.44} sheen={0.34} sheenColor="#ffe3c8" />
          </mesh>
          {/* Softly blended lower chubby cheeks (seamless Pixar contour, NO harsh bump!) */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.102, -0.048, 0.105]} scale={[1.05, 0.90, 0.80]}>
              <sphereGeometry args={[0.095, 18, 18]} />
              <meshPhysicalMaterial color={skinCheek} roughness={0.45} sheen={0.30} />
            </mesh>
          ))}
          {/* Soft warm rosy blush */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.132, -0.044, 0.205]}>
              <sphereGeometry args={[0.044, 14, 14]} />
              <meshStandardMaterial
                color="#ef6b6b"
                transparent
                opacity={isShy ? 0.48 : 0.22}
                roughness={0.85}
              />
            </mesh>
          ))}

          {/* Cute round ears */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} castShadow position={[sx * 0.252, -0.008, -0.01]} scale={[0.50, 0.94, 0.62]}>
              <sphereGeometry args={[0.056, 14, 14]} />
              <meshPhysicalMaterial color={skin} roughness={0.48} />
            </mesh>
          ))}

          {/* Cute button nose */}
          <mesh castShadow position={[0, -0.022, 0.238]} scale={[1.04, 0.86, 0.95]}>
            <sphereGeometry args={[0.030, 16, 16]} />
            <meshPhysicalMaterial color="#c9885d" roughness={0.42} sheen={0.35} />
          </mesh>

          {/* BIG EXPRESSIVE SPARKLING PIXAR BOY EYES */}
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.090, 0.034, 0.210]} scale={[1.08, eyeScaleY * 1.12, 1.0]}>
              <mesh>
                <sphereGeometry args={[0.047, 20, 20]} />
                <meshStandardMaterial color="#ffffff" roughness={0.12} />
              </mesh>
              <mesh position={[0, 0, 0.028]}>
                <sphereGeometry args={[0.030, 18, 18]} />
                <meshStandardMaterial color="#2e190d" roughness={0.08} />
              </mesh>
              <mesh position={[0, 0, 0.044]}>
                <sphereGeometry args={[0.017, 14, 14]} />
                <meshStandardMaterial color="#090707" roughness={0.04} />
              </mesh>
              <mesh position={[-0.013, 0.015, 0.055]}>
                <sphereGeometry args={[0.011, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0.012, -0.010, 0.053]}>
                <sphereGeometry args={[0.0055, 8, 8]} />
                <meshBasicMaterial color="#fff8e3" />
              </mesh>
            </group>
          ))}

          {/* HORIZONTAL EXPRESSIVE BLACK EYEBROWS (Math.PI/2 rotated cleanly!) */}
          {[-1, 1].map((sx) => (
            <mesh
              key={sx}
              castShadow
              position={[sx * 0.092, browY, 0.226]}
              rotation={[0, sx * -0.18, Math.PI / 2 - sx * browTilt]}
            >
              <capsuleGeometry args={[0.011, 0.056, 6, 10]} />
              <meshStandardMaterial color={hairBlack} roughness={0.78} />
            </mesh>
          ))}

          {/* AUDIO-DRIVEN LIP-SYNC PIXAR BOY MOUTH */}
          <group position={[0, -0.098, 0.224]}>
            {mouthOpen > 0.06 || isDelight || isRunning ? (
              <group>
                <mesh
                  scale={[
                    isDelight || isRunning ? 1.45 : 0.92 + mouthOpen * 0.42,
                    isDelight || isRunning ? 1.05 : 0.36 + mouthOpen * 0.98,
                    0.55,
                  ]}
                >
                  <sphereGeometry args={[0.042, 16, 14]} />
                  <meshStandardMaterial color="#7a1826" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.018, 0.016]}>
                  <boxGeometry args={[0.062, 0.016, 0.016]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.2} />
                </mesh>
                <mesh position={[0, -0.016, 0.014]} scale={[1.1, 0.52, 0.6]}>
                  <sphereGeometry args={[0.022, 12, 10]} />
                  <meshStandardMaterial color="#e06674" roughness={0.5} />
                </mesh>
              </group>
            ) : (
              <mesh
                position={[0, 0, 0.008]}
                rotation={[0, 0, isWorried || isPout ? 0 : Math.PI]}
              >
                <torusGeometry args={[0.038, 0.009, 10, 20, Math.PI]} />
                <meshStandardMaterial color="#873530" roughness={0.48} />
              </mesh>
            )}
          </group>

          {/* SCULPTED SHORT PLAYFUL BLACK HAIR (ছোট কালো চুল) */}
          <group position={[0, 0.062, -0.015]}>
            <mesh castShadow scale={[1.09, 1.0, 1.06]}>
              <sphereGeometry args={[0.240, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <meshStandardMaterial color={hairBlack} roughness={0.72} />
            </mesh>
            {/* Playful sculpted Pixar front hair waves slightly above eyebrows */}
            <mesh castShadow position={[-0.08, 0.135, 0.165]} rotation={[0.42, -0.2, 0.35]} scale={[1.0, 0.65, 0.72]}>
              <sphereGeometry args={[0.072, 14, 12]} />
              <meshStandardMaterial color={hairBlack} roughness={0.72} />
            </mesh>
            <mesh castShadow position={[0.04, 0.152, 0.172]} rotation={[0.40, 0.15, -0.25]} scale={[1.15, 0.62, 0.72]}>
              <sphereGeometry args={[0.078, 14, 12]} />
              <meshStandardMaterial color={hairBlack} roughness={0.72} />
            </mesh>
            <mesh castShadow position={[0.14, 0.118, 0.132]} rotation={[0.30, 0.3, -0.42]} scale={[0.9, 0.68, 0.75]}>
              <sphereGeometry args={[0.068, 12, 12]} />
              <meshStandardMaterial color={hairBlack} roughness={0.72} />
            </mesh>
            <mesh castShadow position={[0.01, 0.245, 0.04]} rotation={[-0.3, 0.1, -0.45]}>
              <capsuleGeometry args={[0.020, 0.058, 6, 10]} />
              <meshStandardMaterial color={hairBlack} roughness={0.7} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
