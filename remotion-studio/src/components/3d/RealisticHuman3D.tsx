import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type HumanOutfit = 'boy' | 'panjabi' | 'sari' | 'suit' | 'casual';
export type HumanMood = 'happy' | 'laugh' | 'warm' | 'proud';

export interface RealisticHuman3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  outfit?: HumanOutfit;
  mood?: HumanMood;
  skinColor?: string;
  hairColor?: string;
  topColor?: string;
  bottomColor?: string;
  accentColor?: string;
  /** 'idle' | 'laugh' | 'wave' | 'offer' | 'walk' */
  action?: 'idle' | 'laugh' | 'wave' | 'offer' | 'walk';
  phase?: number;
}

/**
 * High-detail Stylized Pixar-like 3D PBR Human Character.
 * Anatomically sculpted head, nose, ears, blinking 3D layered eyes, expressive brows,
 * realistic South-Asian/Bangladeshi clothing, articulated shoulders/elbows/legs.
 */
export const RealisticHuman3D: React.FC<RealisticHuman3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  outfit = 'casual',
  mood = 'happy',
  skinColor = '#c68b5e',
  hairColor = '#1c1816',
  topColor,
  bottomColor,
  accentColor = '#e6b64c',
  action = 'idle',
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + phase;

  const isBoy = outfit === 'boy';
  const isSari = outfit === 'sari';
  const isPanjabi = outfit === 'panjabi';
  const isSuit = outfit === 'suit';

  const shirtCol =
    topColor ??
    (isBoy ? '#f59e0b' : isPanjabi ? '#f3ecd8' : isSari ? '#d63b64' : isSuit ? '#1e293b' : '#2563eb');
  const pantCol =
    bottomColor ??
    (isBoy ? '#1d4ed8' : isPanjabi ? '#ebe6d6' : isSari ? '#0f766e' : '#1e293b');

  // Natural deterministic animation cycles
  const breathe = Math.sin(t * 2.4) * 0.015;
  const laughBounce = action === 'laugh' ? Math.abs(Math.sin(t * 9.5)) * 0.14 : 0;
  const walkSwing = action === 'walk' ? Math.sin(t * 7.5) * 0.42 : 0;
  const headNod =
    action === 'laugh'
      ? -0.14 + Math.sin(t * 14) * 0.12
      : Math.sin(t * 1.5) * 0.05;
  const headTurn = Math.sin(t * 0.9) * 0.08;

  // Natural blink every ~3.4 seconds
  const blinkPhase = (t * 0.3) % 1.0;
  const eyeScaleY = blinkPhase > 0.94 ? 0.12 : 1.0;

  // Arm poses
  let leftArmX = -walkSwing * 0.8;
  let rightArmX = walkSwing * 0.8;
  let leftArmZ = 0.14;
  let rightArmZ = -0.14;

  if (action === 'wave') {
    rightArmX = -2.4;
    rightArmZ = -0.35 + Math.sin(t * 9) * 0.25;
  } else if (action === 'offer') {
    leftArmX = -0.95 + Math.sin(t * 2.5) * 0.04;
    rightArmX = -0.95 + Math.sin(t * 2.5) * 0.04;
    leftArmZ = -0.18;
    rightArmZ = 0.18;
  } else if (action === 'laugh') {
    leftArmX = -0.55 + Math.sin(t * 10) * 0.2;
    rightArmX = -0.55 - Math.sin(t * 10) * 0.2;
    leftArmZ = 0.28;
    rightArmZ = -0.28;
  }

  const headScale = isBoy ? 1.15 : 1.0;

  return (
    <group
      position={[position[0], position[1] + laughBounce + Math.abs(walkSwing) * 0.06, position[2]]}
      rotation={rotation}
      scale={[scale, scale, scale]}
    >
      {/* LEGS + SHOES */}
      {isSari ? (
        <group position={[0, 0.56, 0]}>
          {/* Draped long sari skirt */}
          <mesh castShadow receiveShadow position={[0, 0, 0]}>
            <cylinderGeometry args={[0.19, 0.26, 1.02, 24]} />
            <meshStandardMaterial color={pantCol} roughness={0.72} />
          </mesh>
          {/* Golden sari border hem */}
          <mesh position={[0, -0.48, 0]}>
            <cylinderGeometry args={[0.256, 0.262, 0.06, 24]} />
            <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.35} />
          </mesh>
        </group>
      ) : (
        <>
          {/* Left Leg */}
          <group position={[-0.12, 0.92, 0]} rotation={[walkSwing, 0, 0]}>
            <mesh castShadow receiveShadow position={[0, -0.40, 0]}>
              <capsuleGeometry args={[0.088, 0.64, 10, 16]} />
              <meshStandardMaterial color={pantCol} roughness={0.8} />
            </mesh>
            {/* Shoe */}
            <mesh castShadow position={[0, -0.84, 0.05]}>
              <boxGeometry args={[0.15, 0.10, 0.26]} />
              <meshStandardMaterial color="#1f242d" roughness={0.45} />
            </mesh>
          </group>
          {/* Right Leg */}
          <group position={[0.12, 0.92, 0]} rotation={[-walkSwing, 0, 0]}>
            <mesh castShadow receiveShadow position={[0, -0.40, 0]}>
              <capsuleGeometry args={[0.088, 0.64, 10, 16]} />
              <meshStandardMaterial color={pantCol} roughness={0.8} />
            </mesh>
            <mesh castShadow position={[0, -0.84, 0.05]}>
              <boxGeometry args={[0.15, 0.10, 0.26]} />
              <meshStandardMaterial color="#1f242d" roughness={0.45} />
            </mesh>
          </group>
        </>
      )}

      {/* TORSO & CLOTHING */}
      <group position={[0, 1.32 + breathe, 0]}>
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[0.22, isPanjabi ? 0.56 : 0.40, 12, 24]} />
          <meshStandardMaterial color={shirtCol} roughness={0.72} />
        </mesh>

        {/* Sari diagonal anchol drape */}
        {isSari && (
          <mesh castShadow position={[0.01, 0.04, 0.04]} rotation={[0, 0, -0.42]}>
            <boxGeometry args={[0.13, 0.68, 0.40]} />
            <meshStandardMaterial color={pantCol} roughness={0.68} />
          </mesh>
        )}

        {/* Suit tie + crisp white shirt V */}
        {isSuit && (
          <>
            <mesh position={[0, 0.16, 0.19]}>
              <coneGeometry args={[0.09, 0.22, 4]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.05, 0.22]}>
              <boxGeometry args={[0.055, 0.34, 0.02]} />
              <meshStandardMaterial color={accentColor} roughness={0.4} />
            </mesh>
          </>
        )}

        {/* Panjabi golden placket */}
        {isPanjabi && (
          <mesh position={[0, 0.12, 0.215]}>
            <boxGeometry args={[0.06, 0.30, 0.02]} />
            <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.3} />
          </mesh>
        )}

        {/* NECK */}
        <mesh castShadow position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.075, 0.088, 0.16, 16]} />
          <meshPhysicalMaterial color={skinColor} roughness={0.55} sheen={0.2} />
        </mesh>

        {/* LEFT ARM */}
        <group position={[-0.29, 0.20, 0]} rotation={[leftArmX, 0, leftArmZ]}>
          <mesh castShadow position={[0, -0.24, 0]}>
            <capsuleGeometry args={[0.068, 0.36, 10, 16]} />
            <meshStandardMaterial color={shirtCol} roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0, -0.50, 0]}>
            <sphereGeometry args={[0.066, 16, 16]} />
            <meshPhysicalMaterial color={skinColor} roughness={0.52} sheen={0.2} />
          </mesh>
        </group>

        {/* RIGHT ARM */}
        <group position={[0.29, 0.20, 0]} rotation={[rightArmX, 0, rightArmZ]}>
          <mesh castShadow position={[0, -0.24, 0]}>
            <capsuleGeometry args={[0.068, 0.36, 10, 16]} />
            <meshStandardMaterial color={shirtCol} roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0, -0.50, 0]}>
            <sphereGeometry args={[0.066, 16, 16]} />
            <meshPhysicalMaterial color={skinColor} roughness={0.52} sheen={0.2} />
          </mesh>
        </group>

        {/* SCULPTED 3D HEAD & EXPRESSIVE FACE */}
        <group
          position={[0, 0.62, 0]}
          rotation={[headNod, headTurn, 0]}
          scale={[headScale, headScale, headScale]}
        >
          {/* Cranium + soft jawline */}
          <mesh castShadow receiveShadow scale={[0.94, 1.06, 0.96]}>
            <sphereGeometry args={[0.24, 28, 28]} />
            <meshPhysicalMaterial color={skinColor} roughness={0.48} sheen={0.25} sheenColor="#ffdfc4" />
          </mesh>

          {/* Ears */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} castShadow position={[sx * 0.225, -0.01, -0.01]} scale={[0.5, 1.0, 0.6]}>
              <sphereGeometry args={[0.055, 14, 14]} />
              <meshPhysicalMaterial color={skinColor} roughness={0.55} />
            </mesh>
          ))}

          {/* Sculpted 3D Nose */}
          <mesh castShadow position={[0, -0.025, 0.225]} rotation={[0.25, 0, 0]}>
            <capsuleGeometry args={[0.024, 0.042, 8, 12]} />
            <meshPhysicalMaterial color={skinColor} roughness={0.48} />
          </mesh>

          {/* Soft Warm Cheeks */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.125, -0.06, 0.185]}>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshStandardMaterial color="#e88a82" transparent opacity={0.28} roughness={0.8} />
            </mesh>
          ))}

          {/* Realistic Layered 3D Eyes (Sclera + Iris + Pupil + Catchlight) */}
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.088, 0.032, 0.198]} scale={[1, eyeScaleY, 1]}>
              {/* White sclera */}
              <mesh>
                <sphereGeometry args={[0.038, 16, 16]} />
                <meshStandardMaterial color="#ffffff" roughness={0.15} />
              </mesh>
              {/* Deep warm brown iris */}
              <mesh position={[0, 0, 0.024]}>
                <sphereGeometry args={[0.022, 16, 16]} />
                <meshStandardMaterial color="#2b1b12" roughness={0.1} />
              </mesh>
              {/* Specular eye catchlight */}
              <mesh position={[-0.008, 0.010, 0.042]}>
                <sphereGeometry args={[0.007, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}

          {/* Expressive 3D Eyebrows */}
          {[-1, 1].map((sx) => (
            <mesh
              key={sx}
              position={[sx * 0.09, mood === 'laugh' ? 0.098 : 0.088, 0.205]}
              rotation={[0, 0, sx * (mood === 'laugh' ? -0.14 : -0.06)]}
            >
              <capsuleGeometry args={[0.011, 0.056, 6, 10]} />
              <meshStandardMaterial color={hairColor} roughness={0.85} />
            </mesh>
          ))}

          {/* Expressive 3D Mouth (Smile / Laugh) */}
          {mood === 'laugh' ? (
            <group position={[0, -0.105, 0.208]}>
              <mesh scale={[1.4, 0.85, 0.5]}>
                <sphereGeometry args={[0.048, 16, 16]} />
                <meshStandardMaterial color="#8c1d2c" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.018, 0.018]}>
                <boxGeometry args={[0.09, 0.022, 0.02]} />
                <meshStandardMaterial color="#ffffff" roughness={0.2} />
              </mesh>
            </group>
          ) : (
            <mesh position={[0, -0.105, 0.212]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.044, 0.010, 10, 20, Math.PI]} />
              <meshStandardMaterial color="#8f3d38" roughness={0.5} />
            </mesh>
          )}

          {/* Sculpted 3D Hair */}
          <mesh castShadow position={[0, 0.065, -0.02]} scale={[1.02, 0.96, 1.04]}>
            <sphereGeometry args={[0.242, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={hairColor} roughness={0.78} />
          </mesh>
          {isSari && (
            /* Traditional back hair bun */
            <mesh castShadow position={[0, -0.02, -0.25]}>
              <sphereGeometry args={[0.115, 18, 18]} />
              <meshStandardMaterial color={hairColor} roughness={0.78} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};
