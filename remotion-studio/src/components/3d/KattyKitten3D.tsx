import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type KattyAction = 'sleep' | 'meow' | 'hugged' | 'run_jump';

export interface KattyKitten3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  action?: KattyAction;
}

/**
 * CHARACTER-LOCKED CAT KATTY (Small Orange-White Kitten — Pixar 3D Style):
 * Adorable fluffy orange-ginger & cream-white kitten sleeping near Dadu's feet in every scene,
 * meowing in Scene 2, cuddled in Chotu's arms in Scene 3, jumping & running behind Chotu in Scene 6!
 */
export const KattyKitten3D: React.FC<KattyKitten3DProps> = ({
  position = [-0.26, 0.03, 0.66],
  rotation = [0, 0.42, 0],
  scale = 1.0,
  action = 'sleep',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const orange = '#f28c38';
  const orangeDeep = '#d97224';
  const creamWhite = '#fff7eb';
  const pink = '#f49ca8';

  const isSleep = action === 'sleep';
  const isMeow = action === 'meow';
  const isHugged = action === 'hugged';
  const isRun = action === 'run_jump';

  const breathe = Math.sin(t * 2.6) * 0.015;
  const runHop = isRun ? Math.abs(Math.sin(t * 13.5)) * 0.24 : 0;
  const runPitch = isRun ? Math.sin(t * 13.5) * 0.28 : 0;
  const tailWag = isSleep
    ? Math.sin(t * 1.4) * 0.14
    : isRun
      ? Math.sin(t * 14) * 0.45
      : Math.sin(t * 4.2) * 0.35;

  const meowMouth = isMeow ? 0.5 + 0.5 * Math.sin(t * 8.5) : 0;

  return (
    <group
      position={[position[0], position[1] + runHop, position[2]]}
      rotation={[rotation[0] + runPitch, rotation[1], rotation[2]]}
      scale={[scale, scale, scale]}
    >
      {/* FLUFFY ORANGE-WHITE BODY */}
      <group position={[0, isSleep ? 0.10 : 0.14, 0]} scale={[1.0, 1.0 + breathe, 1.0]}>
        {/* Main plump kitten body (orange back) */}
        <mesh castShadow receiveShadow scale={isSleep ? [1.28, 0.72, 1.05] : [0.95, 0.92, 1.32]}>
          <sphereGeometry args={[0.145, 22, 18]} />
          <meshStandardMaterial color={orange} roughness={0.82} />
        </mesh>
        {/* Creamy white soft chest & tummy patch */}
        <mesh castShadow position={[0, -0.02, 0.085]} scale={[0.78, 0.72, 0.85]}>
          <sphereGeometry args={[0.11, 16, 14]} />
          <meshStandardMaterial color={creamWhite} roughness={0.84} />
        </mesh>
        {/* Soft ginger tabby stripes on back */}
        {[-0.04, 0.02, 0.08].map((sz, i) => (
          <mesh key={i} position={[0, 0.095, sz - 0.04]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 0.4, 0.5]}>
            <torusGeometry args={[0.075, 0.015, 8, 16, Math.PI]} />
            <meshStandardMaterial color={orangeDeep} roughness={0.85} />
          </mesh>
        ))}

        {/* CUTE WHITE PAWS */}
        {isSleep ? (
          /* Tucked sleeping little white paws under chin */
          [-0.07, 0.07].map((px, i) => (
            <mesh key={i} castShadow position={[px, -0.05, 0.13]} scale={[0.9, 0.55, 1.2]}>
              <sphereGeometry args={[0.044, 12, 10]} />
              <meshStandardMaterial color={creamWhite} roughness={0.84} />
            </mesh>
          ))
        ) : (
          /* Four animated legs/paws */
          <>
            {[
              [-0.07, -0.09, 0.11, 1],
              [0.07, -0.09, 0.11, -1],
              [-0.075, -0.09, -0.10, -1],
              [0.075, -0.09, -0.10, 1],
            ].map(([px, py, pz, dir], idx) => (
              <group
                key={idx}
                position={[px, py, pz]}
                rotation={[isRun ? Math.sin(t * 13.5) * 0.75 * dir : isHugged ? -0.45 : 0, 0, 0]}
              >
                <mesh castShadow position={[0, -0.02, 0]}>
                  <capsuleGeometry args={[0.032, 0.07, 6, 10]} />
                  <meshStandardMaterial color={creamWhite} roughness={0.82} />
                </mesh>
              </group>
            ))}
          </>
        )}

        {/* CURLY ANIMATED ORANGE-AND-WHITE-TIP TAIL */}
        <group
          position={[0, isSleep ? -0.02 : 0.04, -0.15]}
          rotation={[isSleep ? 0.1 : -0.75, tailWag, isSleep ? 0.55 : 0]}
        >
          <mesh castShadow position={[0, 0.08, -0.04]} rotation={[-0.45, 0, 0]}>
            <capsuleGeometry args={[0.028, 0.16, 8, 12]} />
            <meshStandardMaterial color={orange} roughness={0.82} />
          </mesh>
          <mesh castShadow position={[0, 0.17, -0.09]}>
            <sphereGeometry args={[0.034, 12, 10]} />
            <meshStandardMaterial color={creamWhite} roughness={0.84} />
          </mesh>
        </group>

        {/* ADORABLE BIG PIXAR KITTEN HEAD */}
        <group
          position={[0, isSleep ? 0.065 : 0.165, isSleep ? 0.13 : 0.12]}
          rotation={[
            isSleep ? 0.24 : isMeow ? -0.25 : 0.04,
            isSleep ? 0.22 : Math.sin(t * 2.1) * 0.12,
            isMeow ? 0.14 : isHugged ? -0.08 : 0,
          ]}
        >
          {/* Round fluffy kitten head */}
          <mesh castShadow scale={[1.12, 0.96, 0.98]}>
            <sphereGeometry args={[0.125, 24, 20]} />
            <meshStandardMaterial color={orange} roughness={0.8} />
          </mesh>
          {/* Creamy white lower cheeks & muzzle */}
          <mesh castShadow position={[0, -0.036, 0.078]} scale={[1.18, 0.72, 0.78]}>
            <sphereGeometry args={[0.076, 16, 14]} />
            <meshStandardMaterial color={creamWhite} roughness={0.82} />
          </mesh>
          {/* Cute white forehead blaze */}
          <mesh position={[0, 0.025, 0.102]} scale={[0.55, 0.85, 0.4]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color={creamWhite} roughness={0.82} />
          </mesh>

          {/* Pointy Kitten Ears with Soft Pink Inner Triangles */}
          {[-1, 1].map((sx) => (
            <group
              key={sx}
              position={[sx * 0.088, 0.098, 0.0]}
              rotation={[0.08, 0, sx * -0.34 + (isSleep && sx > 0 ? Math.sin(t * 4) * 0.06 : 0)]}
            >
              <mesh castShadow>
                <coneGeometry args={[0.048, 0.095, 10]} />
                <meshStandardMaterial color={orange} roughness={0.82} />
              </mesh>
              <mesh position={[0, -0.006, 0.026]} scale={[0.62, 0.65, 0.45]}>
                <coneGeometry args={[0.042, 0.078, 8]} />
                <meshStandardMaterial color={pink} roughness={0.7} />
              </mesh>
            </group>
          ))}

          {/* BIG PIXAR KITTEN EYES (Sleeping closed arcs vs huge sparkling eyes!) */}
          {[-1, 1].map((sx) =>
            isSleep ? (
              <mesh key={sx} position={[sx * 0.052, 0.012, 0.114]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.022, 0.0055, 8, 16, Math.PI]} />
                <meshStandardMaterial color="#4a2a14" roughness={0.6} />
              </mesh>
            ) : (
              <group key={sx} position={[sx * 0.052, 0.015, 0.102]}>
                <mesh>
                  <sphereGeometry args={[0.032, 16, 16]} />
                  <meshStandardMaterial color="#2a8a5e" roughness={0.12} />
                </mesh>
                <mesh position={[0, 0, 0.016]}>
                  <sphereGeometry args={[0.021, 14, 14]} />
                  <meshStandardMaterial color="#0c0a0a" roughness={0.05} />
                </mesh>
                <mesh position={[-0.009, 0.010, 0.032]}>
                  <sphereGeometry args={[0.0085, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            )
          )}

          {/* Tiny Pink Triangle Nose */}
          <mesh position={[0, -0.016, 0.128]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial color={pink} roughness={0.4} />
          </mesh>

          {/* Animated Meow Mouth! */}
          {isMeow && meowMouth > 0.15 && (
            <mesh position={[0, -0.045, 0.122]} scale={[0.9, 0.65 + meowMouth * 0.85, 0.6]}>
              <sphereGeometry args={[0.020, 12, 10]} />
              <meshStandardMaterial color="#a62b42" roughness={0.5} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};
