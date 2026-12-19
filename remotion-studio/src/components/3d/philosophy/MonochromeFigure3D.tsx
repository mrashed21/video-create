import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Shared Blender-style matte charcoal clay / obsidian sculpture materials.
 * Strictly neutral monochrome greys — zero facial features.
 */
function useSculptMaterials() {
  return useMemo(() => {
    const body = new THREE.MeshStandardMaterial({
      color: '#1b1b1b',
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const robe = new THREE.MeshStandardMaterial({
      color: '#202020',
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const skin = new THREE.MeshStandardMaterial({
      color: '#2c2c2c',
      roughness: 0.62,
      metalness: 0.04,
    });
    return { body, robe, skin };
  }, []);
}

/**
 * Vector-aligned tapered limb segment connecting exact 3D points `start` -> `end`.
 * Eliminates Euler rotation errors and guarantees seamless anatomical poses!
 */
const BoneLimb3D: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  rStart: number;
  rEnd: number;
  material: THREE.Material;
  capStart?: boolean;
  capEnd?: boolean;
  scaleZ?: number;
}> = ({ start, end, rStart, rEnd, material, capStart = true, capEnd = true, scaleZ = 1.0 }) => {
  const { mid, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(b, a);
    const l = Math.max(0.001, dir.length());
    const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { mid: m, quat: q, len: l };
  }, [start, end]);

  return (
    <group>
      <mesh position={mid} quaternion={quat} scale={[1, 1, scaleZ]} material={material} castShadow receiveShadow>
        <cylinderGeometry args={[rEnd, rStart, len, 20, 1, false]} />
      </mesh>
      {capStart && (
        <mesh position={start} scale={[1, 1, scaleZ]} material={material} castShadow receiveShadow>
          <sphereGeometry args={[rStart * 1.02, 16, 12]} />
        </mesh>
      )}
      {capEnd && (
        <mesh position={end} scale={[1, 1, scaleZ]} material={material} castShadow receiveShadow>
          <sphereGeometry args={[rEnd * 1.02, 16, 12]} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Smooth featureless sculpted head (egg/cranium silhouette, zero eyes/nose/mouth).
 * Front faces +Z, top points +Y.
 */
const FacelessHead: React.FC<{
  material: THREE.Material;
  scale?: number;
}> = ({ material, scale = 1 }) => {
  const headGeo = useMemo(() => {
    // High-resolution SplineCurve cranium profile (100% silky smooth, zero facets!)
    const curve = new THREE.SplineCurve([
      new THREE.Vector2(0.001, -0.130),
      new THREE.Vector2(0.042, -0.120),
      new THREE.Vector2(0.072, -0.086),
      new THREE.Vector2(0.089, -0.032),
      new THREE.Vector2(0.097, 0.022),
      new THREE.Vector2(0.098, 0.072),
      new THREE.Vector2(0.085, 0.118),
      new THREE.Vector2(0.056, 0.148),
      new THREE.Vector2(0.001, 0.160),
    ]);
    const pts = curve.getPoints(36);
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.scale(0.92, 1.0, 1.08);
    geo.computeVertexNormals();
    return geo;
  }, []);

  return <mesh geometry={headGeo} scale={scale} material={material} castShadow receiveShadow />;
};

/**
 * Cleanly rounded smooth cupped palm + fused fingers for mid-shot silhouettes.
 */
const SmoothHand3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material;
  scale?: number;
  side?: 'left' | 'right';
}> = ({ position, rotation = [0, 0, 0], material, scale = 1, side = 'left' }) => {
  const s = side === 'left' ? 1 : -1;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.045, 0]} scale={[0.92, 1.18, 0.36]} material={material} castShadow receiveShadow>
        <sphereGeometry args={[0.048, 16, 12]} />
      </mesh>
      <mesh position={[0, 0.105, 0.010]} rotation={[0.35, 0, 0]} scale={[0.88, 1.05, 0.30]} material={material} castShadow>
        <sphereGeometry args={[0.042, 16, 12]} />
      </mesh>
      <mesh position={[0.038 * s, 0.05, 0.010]} rotation={[0.1, 0, -0.45 * s]} scale={[0.6, 1.1, 0.5]} material={material} castShadow>
        <capsuleGeometry args={[0.011, 0.036, 6, 10]} />
      </mesh>
    </group>
  );
};

// =========================================================================
// SCENE 1: Seated figure on edge of bed, hunched deeply forward,
// elbows braced on knees, face buried tightly into cupped hands,
// shoulders trembling with quiet sobs.
// Built with exact anatomical 3D points so pose is 100% authentic!
// =========================================================================
export const SittingWeepingFigure3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  time: number;
  sobIntensity?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], time, sobIntensity = 1.0 }) => {
  const m = useSculptMaterials();
  // Quiet emotional sobbing rhythm: gentle sharp inhale hitch + shuddering shoulders
  const sobWave = Math.pow(Math.max(0, Math.sin(time * 2.65)), 2.2) * sobIntensity;
  const microShake = (Math.sin(time * 19.0) * 0.005 + Math.sin(time * 31.0) * 0.002) * sobIntensity;
  const shLift = sobWave * 0.032 + Math.sin(time * 14.0) * 0.004 * sobIntensity;

  // Anatomical landmarks (y = 0 is top of mattress)
  const pelvis: [number, number, number] = [0, 0.11, -0.02];
  const chest: [number, number, number] = [microShake * 0.5, 0.44 - sobWave * 0.018, 0.25];
  const neckBase: [number, number, number] = [microShake * 0.7, 0.54 - sobWave * 0.024, 0.34];
  const headPos: [number, number, number] = [microShake * 0.9, 0.60 - sobWave * 0.028, 0.46];

  const lShoulder: [number, number, number] = [-0.185, 0.51 + shLift, 0.27];
  const rShoulder: [number, number, number] = [0.185, 0.51 + shLift, 0.27];

  const lKnee: [number, number, number] = [-0.125, 0.11, 0.42];
  const rKnee: [number, number, number] = [0.125, 0.11, 0.42];

  // Elbows braced squarely down onto knees!
  const lElbow: [number, number, number] = [-0.135, 0.18, 0.41];
  const rElbow: [number, number, number] = [0.135, 0.18, 0.41];

  // Forearms rise strictly upward & inward to press palms directly over the bowed face!
  const lHand: [number, number, number] = [-0.072 + microShake, 0.53 - sobWave * 0.025, 0.525];
  const rHand: [number, number, number] = [0.072 + microShake, 0.53 - sobWave * 0.025, 0.525];

  return (
    <group position={position} rotation={rotation}>
      {/* Pelvis / draped lower shirt resting solidly on mattress */}
      <mesh position={pelvis} scale={[1.28, 0.85, 1.0]} material={m.robe} castShadow receiveShadow>
        <sphereGeometry args={[0.145, 22, 16]} />
      </mesh>

      {/* Rounded hunched back torso connecting pelvis -> neck */}
      <BoneLimb3D start={[0, 0.14, 0.0]} end={chest} rStart={0.145} rEnd={0.188} material={m.robe} scaleZ={0.78} />
      <BoneLimb3D start={chest} end={neckBase} rStart={0.185} rEnd={0.115} material={m.robe} scaleZ={0.82} />
      {/* Broad soft hunched upper back mass (catches dramatic moonlight rim!) */}
      <mesh
        position={[microShake * 0.4, 0.48 + shLift * 0.7, 0.20]}
        rotation={[0.55, 0, 0]}
        scale={[1.42, 0.92, 0.95]}
        material={m.robe}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.148, 24, 18]} />
      </mesh>

      {/* Neck & Bowed Featureless Head buried deep inside palms */}
      <BoneLimb3D start={neckBase} end={[headPos[0], headPos[1] - 0.03, headPos[2] - 0.03]} rStart={0.056} rEnd={0.052} material={m.skin} />
      <group position={headPos} rotation={[0.92 + sobWave * 0.06, microShake * 1.4, microShake]}>
        <FacelessHead material={m.skin} scale={1.16} />
      </group>

      {/* Thighs, Lower Legs & Feet resting on floor (floor is at y = -0.56 relative to mattress top) */}
      <BoneLimb3D start={[-0.105, 0.10, 0.02]} end={lKnee} rStart={0.082} rEnd={0.064} material={m.robe} />
      <BoneLimb3D start={[0.105, 0.10, 0.02]} end={rKnee} rStart={0.082} rEnd={0.064} material={m.robe} />
      <BoneLimb3D start={lKnee} end={[-0.125, -0.50, 0.43]} rStart={0.060} rEnd={0.038} material={m.body} />
      <BoneLimb3D start={rKnee} end={[0.125, -0.50, 0.43]} rStart={0.060} rEnd={0.038} material={m.body} />
      {([-0.125, 0.125] as const).map((fx, i) => (
        <mesh key={i} position={[fx, -0.525, 0.50]} scale={[0.85, 0.46, 1.8]} material={m.body} castShadow>
          <sphereGeometry args={[0.048, 14, 10]} />
        </mesh>
      ))}

      {/* Arms: Shoulders -> Elbows braced on knees -> Forearms rising tightly to cover face! */}
      <BoneLimb3D start={lShoulder} end={lElbow} rStart={0.074} rEnd={0.050} material={m.robe} />
      <BoneLimb3D start={rShoulder} end={rElbow} rStart={0.074} rEnd={0.050} material={m.robe} />
      <BoneLimb3D start={lElbow} end={lHand} rStart={0.048} rEnd={0.032} material={m.body} />
      <BoneLimb3D start={rElbow} end={rHand} rStart={0.048} rEnd={0.032} material={m.body} />

      {/* Cupped palms pressed firmly over front/cheeks of the featureless bowed head */}
      <SmoothHand3D position={[lHand[0] + 0.015, lHand[1] - 0.02, lHand[2] + 0.02]} rotation={[-0.25, 0.85, -0.22]} material={m.skin} scale={1.18} side="right" />
      <SmoothHand3D position={[rHand[0] - 0.015, rHand[1] - 0.02, rHand[2] + 0.02]} rotation={[-0.25, -0.85, 0.22]} material={m.skin} scale={1.18} side="left" />
    </group>
  );
};

// =========================================================================
// SCENE 3: Tailored modern silhouette walker (ZERO flared A-line skirt,
// ZERO X-ray transparency — solid atmospheric grey tones faded by fog!)
// =========================================================================
export const WalkingSilhouetteFigure3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  phase: number;
  scale?: number;
  shade?: string;
  headHigh?: boolean;
  isLongCoat?: boolean;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  phase,
  scale = 1,
  shade = '#181818',
  headHigh = false,
  isLongCoat = true,
}) => {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: shade,
        roughness: 0.82,
        metalness: 0.03,
      }),
    [shade]
  );

  const swing = Math.sin(phase);
  const bob = Math.abs(Math.cos(phase)) * 0.022;

  // Tailored straight-cut modern men's overcoat / blazer (narrow dignified vertical line!)
  const torsoGeo = useMemo(() => {
    const pts = isLongCoat
      ? [
          new THREE.Vector2(0.001, -0.18),
          new THREE.Vector2(0.168, -0.175),
          new THREE.Vector2(0.162, 0.04),
          new THREE.Vector2(0.156, 0.26),
          new THREE.Vector2(0.192, 0.46),
          new THREE.Vector2(0.180, 0.54),
          new THREE.Vector2(0.068, 0.585),
          new THREE.Vector2(0.001, 0.59),
        ]
      : [
          new THREE.Vector2(0.001, -0.02),
          new THREE.Vector2(0.152, -0.015),
          new THREE.Vector2(0.150, 0.22),
          new THREE.Vector2(0.188, 0.46),
          new THREE.Vector2(0.176, 0.54),
          new THREE.Vector2(0.066, 0.585),
          new THREE.Vector2(0.001, 0.59),
        ];
    const g = new THREE.LatheGeometry(pts, 28);
    g.scale(1.06, 1.0, 0.68);
    g.computeVertexNormals();
    return g;
  }, [isLongCoat]);

  // Smooth trouser legs (no hard ring seams)
  const makeLegPoints = (side: -1 | 1): { knee: [number, number, number]; foot: [number, number, number] } => {
    const hipX = side * 0.088;
    const legAngle = -side * swing * 0.30;
    const kneeBend = Math.max(0, side * swing) * 0.34 + 0.04;
    const kneeY = 0.90 - Math.cos(legAngle) * 0.44;
    const kneeZ = Math.sin(legAngle) * 0.44;
    const ankleAng = legAngle - kneeBend;
    const footY = Math.max(0.025, kneeY - Math.cos(ankleAng) * 0.44);
    const footZ = kneeZ + Math.sin(ankleAng) * 0.44;
    return {
      knee: [hipX, kneeY, kneeZ],
      foot: [hipX, footY, footZ],
    };
  };

  const lLeg = makeLegPoints(-1);
  const rLeg = makeLegPoints(1);

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={scale}>
      {/* Tailored Coat Torso */}
      <group position={[0, 0.88, 0]} rotation={[headHigh ? -0.03 : 0.05, 0, Math.sin(phase) * 0.012]}>
        <mesh geometry={torsoGeo} material={mat} castShadow receiveShadow />
        {/* Smooth collar/neck */}
        <mesh position={[0, 0.60, 0]} material={mat} castShadow>
          <cylinderGeometry args={[0.048, 0.060, 0.10, 16]} />
        </mesh>
        {/* Smooth featureless head — held calmly high for protagonist */}
        <group position={[0, 0.72, 0.01]} rotation={[headHigh ? -0.14 : 0.07, 0, 0]}>
          <FacelessHead material={mat} scale={1.06} />
        </group>

        {/* Rounded shoulders + relaxed coat sleeves (natural downward slope, zero shoulder-pads!) */}
        {([-1, 1] as const).map((side) => {
          const armSw = side * swing * 0.24;
          const elbow: [number, number, number] = [side * 0.195, 0.22, Math.sin(armSw) * 0.28];
          const hand: [number, number, number] = [side * 0.205, -0.05, Math.sin(armSw) * 0.46 + 0.04];
          return (
            <React.Fragment key={side}>
              <BoneLimb3D start={[side * 0.168, 0.455, 0]} end={elbow} rStart={0.058} rEnd={0.046} material={mat} />
              <BoneLimb3D start={elbow} end={hand} rStart={0.045} rEnd={0.032} material={mat} />
            </React.Fragment>
          );
        })}
      </group>

      {/* Seamless trousers & shoes */}
      <BoneLimb3D start={[-0.088, 0.88, 0]} end={lLeg.knee} rStart={0.078} rEnd={0.058} material={mat} />
      <BoneLimb3D start={lLeg.knee} end={lLeg.foot} rStart={0.057} rEnd={0.038} material={mat} />
      <mesh position={[lLeg.foot[0], lLeg.foot[1], lLeg.foot[2] + 0.055]} scale={[0.82, 0.42, 1.75]} material={mat} castShadow>
        <sphereGeometry args={[0.044, 12, 8]} />
      </mesh>

      <BoneLimb3D start={[0.088, 0.88, 0]} end={rLeg.knee} rStart={0.078} rEnd={0.058} material={mat} />
      <BoneLimb3D start={rLeg.knee} end={rLeg.foot} rStart={0.057} rEnd={0.038} material={mat} />
      <mesh position={[rLeg.foot[0], rLeg.foot[1], rLeg.foot[2] + 0.055]} scale={[0.82, 0.42, 1.75]} material={mat} castShadow>
        <sphereGeometry args={[0.044, 12, 8]} />
      </mesh>
    </group>
  );
};

// =========================================================================
// SCENE 4: Authentic, dignified, mathematically GROUNDED Islamic Sujood!
// Every contact point (toes, knees, palms, forehead) sits squarely ON y=0
// (the woven prayer mat surface). Facing +Z in local space!
// =========================================================================
export const SujoodFigure3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  time: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], time }) => {
  const m = useSculptMaterials();
  const breath = Math.sin(time * 1.15) * 0.014;
  const microSob = Math.pow(Math.max(0, Math.sin(time * 2.2)), 3.0) * 0.008;

  // Exact grounded local coordinates (prayer mat surface is y = 0, facing +Z)
  const hips: [number, number, number] = [0, 0.46 + breath * 0.4, -0.32];
  const midBack: [number, number, number] = [0, 0.36 + breath, -0.02];
  const upperBack: [number, number, number] = [0, 0.23 + breath * 0.8 + microSob, 0.27];
  const neckPoint: [number, number, number] = [0, 0.145, 0.41];
  const headCenter: [number, number, number] = [0, 0.100, 0.49]; // Forehead rests squarely on y ≈ 0.005!

  // Smooth single continuous draped torso/back Curve (zero segmented cylinder rings!)
  const backTubeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, hips[1] - 0.02, hips[2] - 0.02),
      new THREE.Vector3(0, midBack[1] + 0.02, midBack[2]),
      new THREE.Vector3(0, upperBack[1], upperBack[2] - 0.02),
    ]);
    const geo = new THREE.TubeGeometry(curve, 24, 0.158, 28, false);
    geo.scale(1.12, 0.88, 1.0);
    geo.computeVertexNormals();
    return geo;
  }, [hips[1], hips[2], midBack[1], midBack[2], upperBack[1], upperBack[2]]);

  return (
    <group position={position} rotation={rotation}>
      {/* Legs: Knees resting solidly on mat, shins flat backward, feet upright on toes */}
      {([-1, 1] as const).map((side) => {
        const lx = side * 0.115;
        const knee: [number, number, number] = [lx, 0.058, -0.36];
        const ankle: [number, number, number] = [lx * 0.82, 0.048, -0.74];
        return (
          <React.Fragment key={side}>
            {/* Thigh rising from knee straight up to elevated hip */}
            <BoneLimb3D start={knee} end={[lx * 0.85, hips[1] - 0.04, hips[2]]} rStart={0.072} rEnd={0.092} material={m.robe} />
            {/* Shin resting flat back along mat */}
            <BoneLimb3D start={knee} end={ankle} rStart={0.068} rEnd={0.042} material={m.robe} />
            {/* Upright foot tucked gracefully on toes at back of prayer mat */}
            <mesh position={[ankle[0], 0.088, ankle[2] - 0.028]} rotation={[-0.18, 0, 0]} scale={[0.78, 1.55, 0.56]} material={m.body} castShadow>
              <sphereGeometry args={[0.052, 14, 10]} />
            </mesh>
          </React.Fragment>
        );
      })}

      {/* Draped Hips / Elevated Backfold */}
      <mesh position={[0, hips[1] - 0.04, hips[2] - 0.02]} scale={[1.28, 0.90, 1.05]} material={m.robe} castShadow receiveShadow>
        <sphereGeometry args={[0.155, 28, 22]} />
      </mesh>

      {/* Silky continuous gently curved draped back */}
      <mesh geometry={backTubeGeo} material={m.robe} castShadow receiveShadow />
      {/* Broad rounded shoulder drape catching crisp moonlight rim */}
      <mesh position={[0, upperBack[1] - 0.02, upperBack[2] - 0.01]} scale={[1.38, 0.78, 0.98]} material={m.robe} castShadow receiveShadow>
        <sphereGeometry args={[0.146, 28, 22]} />
      </mesh>

      {/* Neck & Featureless Head bowed deeply — forehead resting gently right ON the prayer mat! */}
      <BoneLimb3D start={upperBack} end={neckPoint} rStart={0.062} rEnd={0.052} material={m.skin} />
      <group position={headCenter} rotation={[1.48, 0, 0]}>
        <FacelessHead material={m.skin} scale={1.12} />
      </group>

      {/* Arms: elbows slightly raised outward off the floor, palms laid flat ON prayer mat beside head! */}
      {([-1, 1] as const).map((side) => {
        const sh: [number, number, number] = [side * 0.175, upperBack[1] - 0.01, upperBack[2] - 0.01];
        const el: [number, number, number] = [side * 0.295, 0.155, 0.23];
        const wr: [number, number, number] = [side * 0.225, 0.022, 0.44];
        return (
          <React.Fragment key={`arm-${side}`}>
            <BoneLimb3D start={sh} end={el} rStart={0.062} rEnd={0.044} material={m.robe} />
            <BoneLimb3D start={el} end={wr} rStart={0.042} rEnd={0.028} material={m.body} />
            {/* Flat palm resting gently onto prayer mat right beside the forehead */}
            <mesh position={[wr[0], 0.016, wr[2] + 0.055]} scale={[0.92, 0.26, 1.38]} material={m.skin} castShadow>
              <sphereGeometry args={[0.048, 16, 10]} />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
};

// =========================================================================
// SCENES 5, 6 & THUMBNAIL: Graceful natural sculpted Dua hands & silhouette
// Viewed in poetic 3/4 SIDE-PROFILE so both the bowed/lifted faceless head
// AND cupped praying hands silhouetted in moonlight/dawn look BREATHTAKING!
// =========================================================================
const GracefulSingleHand3D: React.FC<{
  side: 'left' | 'right';
  handMat: THREE.Material;
  sleeveMat: THREE.Material;
  cupAmount?: number;
  tremblePhase?: number;
  trembleAmp?: number;
}> = ({ side, handMat, sleeveMat, cupAmount = 1.0, tremblePhase = 0, trembleAmp = 0.0 }) => {
  const s = side === 'left' ? 1 : -1;

  // Smooth SplineCurve modest sleeve closing snugly around wrist (zero hollow tube gap!)
  const sleeveGeo = useMemo(() => {
    const curve = new THREE.SplineCurve([
      new THREE.Vector2(0.104, -0.38),
      new THREE.Vector2(0.095, -0.25),
      new THREE.Vector2(0.082, -0.12),
      new THREE.Vector2(0.068, -0.04),
      new THREE.Vector2(0.058, -0.005),
      new THREE.Vector2(0.045, -0.015),
    ]);
    const g = new THREE.LatheGeometry(curve.getPoints(24), 32);
    g.scale(1.02, 1.0, 0.78);
    g.computeVertexNormals();
    return g;
  }, []);

  // Gentle micro-tremor
  const tremX = Math.sin(tremblePhase * 14.5) * trembleAmp;
  const tremZ = Math.cos(tremblePhase * 18.2 + s) * trembleAmp * 0.5;

  // Slender natural fingers flowing seamlessly out of the palm along +Y (curling gently toward +Z)
  const fingers = [
    { x: 0.042 * s, y: 0.148, l1: 0.068, l2: 0.048, l3: 0.036, r: 0.0152, curl: 0.24 }, // Index
    { x: 0.014 * s, y: 0.158, l1: 0.076, l2: 0.054, l3: 0.038, r: 0.0160, curl: 0.22 }, // Middle
    { x: -0.014 * s, y: 0.152, l1: 0.070, l2: 0.050, l3: 0.035, r: 0.0150, curl: 0.25 }, // Ring
    { x: -0.042 * s, y: 0.136, l1: 0.054, l2: 0.040, l3: 0.030, r: 0.0132, curl: 0.30 }, // Pinky
  ];

  return (
    <group rotation={[tremX, 0, tremZ]}>
      {/* Smooth forearm fitting snugly inside soft fabric cuff (NO bright gap!) */}
      <mesh position={[0, -0.17, 0]} scale={[1.02, 1.0, 0.76]} material={handMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.048, 0.058, 0.36, 26]} />
      </mesh>
      <mesh geometry={sleeveGeo} material={sleeveMat} castShadow receiveShadow />

      {/* Graceful sculpted palm curving slightly skyward */}
      <mesh position={[0, 0.088, -0.004]} scale={[0.98, 1.24, 0.44]} material={handMat} castShadow receiveShadow>
        <sphereGeometry args={[0.068, 28, 22]} />
      </mesh>
      {/* Smooth wrist-to-palm bridge */}
      <mesh position={[0, 0.014, 0]} scale={[1.02, 0.88, 0.62]} material={handMat} castShadow>
        <sphereGeometry args={[0.048, 22, 16]} />
      </mesh>

      {/* 4 Slender Seamless Articulated Fingers (no protruding robot knuckles!) */}
      {fingers.map((f, i) => {
        const mf = Math.sin(tremblePhase * (11.0 + i * 1.9)) * trembleAmp * 0.5;
        const c1 = f.curl * cupAmount + mf;
        const c2 = f.curl * 0.85 * cupAmount + mf * 0.5;
        const c3 = f.curl * 0.65 * cupAmount;
        return (
          <group key={i} position={[f.x, f.y, 0.004]} rotation={[c1, 0, -f.x * 0.45]}>
            <mesh position={[0, f.l1 * 0.46, 0]} material={handMat} castShadow receiveShadow>
              <capsuleGeometry args={[f.r * 0.94, f.l1 * 0.72, 8, 12]} />
            </mesh>
            <group position={[0, f.l1, 0]} rotation={[c2, 0, 0]}>
              <mesh position={[0, f.l2 * 0.46, 0]} material={handMat} castShadow receiveShadow>
                <capsuleGeometry args={[f.r * 0.86, f.l2 * 0.72, 8, 12]} />
              </mesh>
              <group position={[0, f.l2, 0]} rotation={[c3, 0, 0]}>
                <mesh position={[0, f.l3 * 0.44, 0]} material={handMat} castShadow receiveShadow>
                  <capsuleGeometry args={[f.r * 0.76, f.l3 * 0.68, 8, 12]} />
                </mesh>
              </group>
            </group>
          </group>
        );
      })}

      {/* Graceful Thumb tucked gently ALONG the side of the palm (NOT sticking forward at camera!) */}
      <group position={[0.056 * s, 0.075, 0.012]} rotation={[0.14 * cupAmount, 0.12 * s, -0.22 * s]}>
        <mesh position={[0, 0.042, 0]} material={handMat} castShadow receiveShadow>
          <capsuleGeometry args={[0.0155, 0.056, 8, 12]} />
        </mesh>
        <group position={[0, 0.082, 0]} rotation={[0.18 * cupAmount, 0, 0.16 * s]}>
          <mesh position={[0, 0.028, 0]} material={handMat} castShadow receiveShadow>
            <capsuleGeometry args={[0.0138, 0.042, 8, 12]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * Complete Poetic 3/4 Profile Praying Figure for Scene 5, Scene 6, and Thumbnail.
 * Facing +Z in local space; rotate Y ≈ 1.05 rad for breathtaking iconic profile silhouette!
 * Head bows humbly at `headLift = 0` (lips absent & still), lifts peacefully at `headLift = 1`!
 */
export const CompleteDuaSilhouette3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  time: number;
  headLift?: number;
  trembleAmp?: number;
  cupAmount?: number;
  handShade?: string;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  time,
  headLift = 0,
  trembleAmp = 0.016,
  cupAmount = 1.0,
  handShade = '#333333',
}) => {
  const m = useSculptMaterials();
  const handMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: handShade,
        roughness: 0.54,
        metalness: 0.06,
      }),
    [handShade]
  );
  const sleeveMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1e1e1e',
        roughness: 0.88,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    []
  );

  // Subtle calm prayer breathing
  const breath = Math.sin(time * 1.15) * 0.012;
  const microRoll = Math.sin(time * 12.2) * trembleAmp * 0.45;

  // Silky SplineCurve draped robe torso (zero sharp faceted shoulder ridge!)
  const robeGeo = useMemo(() => {
    const curve = new THREE.SplineCurve([
      new THREE.Vector2(0.001, -0.52),
      new THREE.Vector2(0.28, -0.50),
      new THREE.Vector2(0.23, -0.10),
      new THREE.Vector2(0.20, 0.20),
      new THREE.Vector2(0.238, 0.40),
      new THREE.Vector2(0.215, 0.50),
      new THREE.Vector2(0.145, 0.55),
      new THREE.Vector2(0.080, 0.575),
      new THREE.Vector2(0.001, 0.585),
    ]);
    const g = new THREE.LatheGeometry(curve.getPoints(40), 48);
    g.scale(1.08, 1.0, 0.74);
    g.computeVertexNormals();
    return g;
  }, []);

  // Humble bow (+0.42 rad) -> serene gaze lifted calmly toward dawn light (-0.46 rad)
  const headPitch = THREE.MathUtils.lerp(0.42, -0.46, headLift);
  const torsoPitch = THREE.MathUtils.lerp(0.14, -0.05, headLift);

  // Upper arms curving seamlessly from shoulders forward to bent elbows matching forearm origins!
  const elbowY = 0.21 + breath * 0.5;
  const elbowZ = 0.20;
  const wristY = 0.44 + breath;
  const wristZ = 0.48;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group rotation={[torsoPitch, 0, 0]}>
        {/* Modest Draped Torso */}
        <mesh geometry={robeGeo} material={m.robe} castShadow receiveShadow />

        {/* Smooth Neck & Featureless Head */}
        <BoneLimb3D start={[0, 0.53, 0.0]} end={[0, 0.67, 0.025]} rStart={0.072} rEnd={0.056} material={m.skin} />
        <group position={[0, 0.735, 0.04]} rotation={[headPitch, 0, 0]}>
          <FacelessHead material={m.skin} scale={1.18} />
        </group>

        {/* Left & Right Upper Arms: shoulder -> exact elbow socket */}
        <BoneLimb3D start={[-0.215, 0.45, -0.01]} end={[-0.125, elbowY, elbowZ]} rStart={0.080} rEnd={0.068} material={sleeveMat} />
        <BoneLimb3D start={[0.215, 0.45, -0.01]} end={[0.125, elbowY, elbowZ]} rStart={0.080} rEnd={0.068} material={sleeveMat} />

        {/* Raised Cupped Forearms & Articulated Hands — palms facing UPWARD toward sky & slightly inward! */}
        {/* Outer group pitches forward-upward (Rx +0.88), inner Ry(Math.PI) turns palms skyward! */}
        <group position={[-0.086, wristY, wristZ]} rotation={[0.88, 0, -0.10 - microRoll]}>
          <group rotation={[0, Math.PI, 0]}>
            <GracefulSingleHand3D
              side="left"
              handMat={handMat}
              sleeveMat={sleeveMat}
              cupAmount={cupAmount}
              tremblePhase={time}
              trembleAmp={trembleAmp}
            />
          </group>
        </group>
        <group position={[0.086, wristY, wristZ]} rotation={[0.88, 0, 0.10 + microRoll]}>
          <group rotation={[0, Math.PI, 0]}>
            <GracefulSingleHand3D
              side="right"
              handMat={handMat}
              sleeveMat={sleeveMat}
              cupAmount={cupAmount}
              tremblePhase={time + 0.4}
              trembleAmp={trembleAmp}
            />
          </group>
        </group>
      </group>
    </group>
  );
};
