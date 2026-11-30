import React, { useEffect, useMemo, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';

export type HumanoidPose = 'none' | 'idle' | 'laugh' | 'offer' | 'wave' | 'walk';
export type FacialExpression = 'neutral' | 'smile' | 'laugh' | 'warm' | 'surprised';

export interface GLBCharacter3DProps {
  /** Path inside public/, e.g. 'models/avaturn.glb', 'models/brunette.glb', 'models/Michelle.glb' */
  modelPath: string;
  /** Name or index of the skeletal animation clip inside the GLB (ignored if GLB has no clips) */
  animation?: string | number;
  /** Procedural Mixamo/Humanoid pose & motion when GLB has no embedded animation clip */
  pose?: HumanoidPose;
  /** Facial blendshape expression (works on Avaturn, MakeHuman/MPFB, Ready Player Me, ARKit GLBs) */
  expression?: FacialExpression;
  /** Realistic deterministic eye blinking via ARKit eyeBlinkLeft/eyeBlinkRight morphs */
  autoBlink?: boolean;
  /** Playback speed multiplier */
  speed?: number;
  /** Optional time offset in seconds */
  timeOffset?: number;
  /** Phase offset so multiple characters move/blink naturally out of sync */
  phase?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  /** Optional raw morph target overrides, e.g. { Surprised: 0.9 } */
  morphs?: Record<string, number>;
}

const findBone = (root: THREE.Object3D, baseName: string): THREE.Object3D | undefined => {
  return (
    root.getObjectByName(baseName) ||
    root.getObjectByName(`mixamorig:${baseName}`) ||
    root.getObjectByName(`mixamorig${baseName}`)
  );
};

const GLBInner: React.FC<GLBCharacter3DProps & { onReady: () => void }> = ({
  modelPath,
  animation = 0,
  pose = 'idle',
  expression = 'neutral',
  autoBlink = true,
  speed = 1.0,
  timeOffset = 0,
  phase = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  morphs,
  onReady,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gltf = useGLTF(staticFile(modelPath));

  const { clonedScene, restQuats, restPositions, isTPose } = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    const quats = new Map<string, THREE.Quaternion>();
    const poss = new Map<string, THREE.Vector3>();

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
      }
      if (obj.name) {
        quats.set(obj.name, obj.quaternion.clone());
        poss.set(obj.name, obj.position.clone());
      }
    });

    const leftArm = findBone(clone, 'LeftArm');
    const tPose = leftArm ? Math.abs(leftArm.quaternion.x) < 0.18 : false;

    return { clonedScene: clone, restQuats: quats, restPositions: poss, isTPose: tPose };
  }, [gltf.scene]);

  const { mixer, clip } = useMemo(() => {
    const m = new THREE.AnimationMixer(clonedScene);
    let chosen: THREE.AnimationClip | undefined;
    if (gltf.animations && gltf.animations.length > 0) {
      if (typeof animation === 'string') {
        chosen =
          gltf.animations.find((a) => a.name.toLowerCase() === animation.toLowerCase()) ??
          gltf.animations[0];
      } else {
        chosen = gltf.animations[animation % gltf.animations.length];
      }
      if (chosen) {
        m.clipAction(chosen).play();
      }
    }
    return { mixer: m, clip: chosen };
  }, [clonedScene, gltf.animations, animation]);

  // Deterministically apply skeletal animation OR procedural humanoid bone animation + ARKit facial morphs
  useEffect(() => {
    const t = (frame / fps) * speed + timeOffset + phase;

    if (clip) {
      const clipTime = ((frame / fps) * speed + timeOffset) % Math.max(0.01, clip.duration);
      mixer.setTime(clipTime < 0 ? clipTime + clip.duration : clipTime);
    } else if (pose !== 'none') {
      // Helper to apply local Euler delta on top of bone's rest quaternion
      const applyBone = (baseName: string, rx: number, ry: number, rz: number) => {
        const b = findBone(clonedScene, baseName);
        if (!b) return;
        const rest = restQuats.get(b.name);
        if (!rest) return;
        const delta = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
        b.quaternion.copy(rest).multiply(delta);
      };

      // Reset hips position + add subtle life bounce
      const hips = findBone(clonedScene, 'Hips');
      if (hips && restPositions.has(hips.name)) {
        const hp = restPositions.get(hips.name)!;
        const bounce =
          pose === 'laugh'
            ? Math.abs(Math.sin(t * 7.5)) * 0.025
            : pose === 'walk'
              ? Math.abs(Math.sin(t * 6.5)) * 0.03
              : Math.sin(t * 2.1) * 0.008;
        hips.position.set(hp.x, hp.y + bounce, hp.z);
      }

      // Amount needed to lower arms naturally from T-pose (~1.32 rad) vs A-pose (~0.44 rad)
      const armRelaxX = isTPose ? 1.32 : 0.44;
      const breathe = Math.sin(t * 2.2);

      // Spine & Head natural motion
      if (pose === 'laugh') {
        const laughPulse = Math.sin(t * 8.5);
        applyBone('Spine', -0.05 + laughPulse * 0.05, Math.sin(t * 2.2) * 0.05, 0);
        applyBone('Spine1', -0.04 + laughPulse * 0.04, 0, 0);
        applyBone('Neck', -0.05 + laughPulse * 0.04, 0, 0);
        applyBone('Head', -0.08 + laughPulse * 0.07, Math.sin(t * 3.0) * 0.12, Math.cos(t * 2.5) * 0.06);
        // Natural laughing arm posture without stiff sticking-out elbows
        applyBone('LeftArm', armRelaxX - 0.12 + laughPulse * 0.06, 0, 0.18);
        applyBone('LeftForeArm', 0, 0.25, 0.72 + laughPulse * 0.1);
        applyBone('RightArm', armRelaxX - 0.12 - laughPulse * 0.06, 0, -0.18);
        applyBone('RightForeArm', 0, -0.25, -0.22 - laughPulse * 0.08);
        applyBone('LeftUpLeg', 0, 0, 0);
        applyBone('RightUpLeg', 0, 0, 0);
        applyBone('LeftLeg', 0, 0, 0);
        applyBone('RightLeg', 0, 0, 0);
      } else if (pose === 'offer') {
        // Warm friendly leaning posture gently offering the fuchka plate toward the robot
        const gentle = Math.sin(t * 2.4);
        applyBone('Spine', 0.06 + breathe * 0.015, 0, 0);
        applyBone('Spine1', 0.03, 0, 0);
        applyBone('Head', -0.04 + gentle * 0.04, 0.08 + Math.sin(t * 1.4) * 0.07, Math.sin(t * 1.2) * 0.04);
        // Left arm relaxed cleanly at side, right arm gently extended toward the plate
        applyBone('LeftArm', armRelaxX + breathe * 0.02, 0, 0.08);
        applyBone('LeftForeArm', 0, 0, 0.28);
        applyBone('RightArm', armRelaxX - 0.56 + gentle * 0.04, 0.22, -0.14);
        applyBone('RightForeArm', 0.22, -0.18, -0.15);
        applyBone('LeftUpLeg', 0, 0, 0);
        applyBone('RightUpLeg', 0, 0, 0);
        applyBone('LeftLeg', 0, 0, 0);
        applyBone('RightLeg', 0, 0, 0);
      } else if (pose === 'wave') {
        applyBone('Spine', breathe * 0.02, Math.sin(t * 1.5) * 0.04, 0);
        applyBone('Head', Math.sin(t * 1.8) * 0.05, Math.sin(t * 1.2) * 0.1, 0.04);
        applyBone('LeftArm', armRelaxX + breathe * 0.02, 0, 0.08);
        applyBone('LeftForeArm', 0, 0, 0.24);
        // Friendly subtle gesture without extending outside 9:16 portrait frame
        applyBone('RightArm', armRelaxX - 0.45, 0.25, -0.12);
        applyBone('RightForeArm', 0.35 + Math.sin(t * 5.0) * 0.18, -0.35, -0.15);
        applyBone('LeftUpLeg', 0, 0, 0);
        applyBone('RightUpLeg', 0, 0, 0);
      } else if (pose === 'walk') {
        const stride = Math.sin(t * 6.5);
        applyBone('Spine', 0.04, -stride * 0.08, 0);
        applyBone('Head', -0.03, stride * 0.04, 0);
        applyBone('LeftArm', armRelaxX, 0, stride * 0.35);
        applyBone('LeftForeArm', 0, 0, 0.35);
        applyBone('RightArm', armRelaxX, 0, -stride * 0.35);
        applyBone('RightForeArm', 0, 0, -0.35);
        applyBone('LeftUpLeg', stride * 0.38, 0, 0);
        applyBone('LeftLeg', Math.max(0, -stride) * 0.45, 0, 0);
        applyBone('RightUpLeg', -stride * 0.38, 0, 0);
        applyBone('RightLeg', Math.max(0, stride) * 0.45, 0, 0);
      } else {
        // Natural relaxed idle pose (breathing, subtle sway, relaxed arms)
        applyBone('Spine', breathe * 0.018, Math.sin(t * 0.9) * 0.04, 0);
        applyBone('Spine1', breathe * 0.014, 0, 0);
        applyBone('Head', Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.85) * 0.12, Math.cos(t * 0.95) * 0.04);
        applyBone('LeftArm', armRelaxX + breathe * 0.02, 0, 0.08);
        applyBone('LeftForeArm', 0, 0, 0.24);
        applyBone('RightArm', armRelaxX + breathe * 0.02, 0, -0.08);
        applyBone('RightForeArm', 0, 0, -0.24);
        applyBone('LeftUpLeg', 0, 0, 0);
        applyBone('RightUpLeg', 0, 0, 0);
        applyBone('LeftLeg', 0, 0, 0);
        applyBone('RightLeg', 0, 0, 0);
      }
    }

    // Build combined ARKit/Oculus facial morph targets
    const targetMorphs: Record<string, number> = {};

    if (expression === 'smile' || expression === 'warm') {
      const s = expression === 'warm' ? 0.78 : 0.65;
      targetMorphs.mouthSmile = s;
      targetMorphs.mouthSmileLeft = s;
      targetMorphs.mouthSmileRight = s;
      targetMorphs.cheekSquintLeft = s * 0.55;
      targetMorphs.cheekSquintRight = s * 0.55;
      targetMorphs.browInnerUp = expression === 'warm' ? 0.25 : 0.1;
    } else if (expression === 'laugh') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 8.5);
      targetMorphs.mouthSmile = 0.92;
      targetMorphs.mouthSmileLeft = 0.92;
      targetMorphs.mouthSmileRight = 0.92;
      targetMorphs.cheekSquintLeft = 0.72;
      targetMorphs.cheekSquintRight = 0.72;
      targetMorphs.jawOpen = 0.28 + pulse * 0.22;
      targetMorphs.mouthOpen = 0.35 + pulse * 0.25;
      targetMorphs.browOuterUpLeft = 0.3;
      targetMorphs.browOuterUpRight = 0.3;
    } else if (expression === 'surprised') {
      targetMorphs.jawOpen = 0.45;
      targetMorphs.mouthOpen = 0.5;
      targetMorphs.browInnerUp = 0.7;
      targetMorphs.browOuterUpLeft = 0.6;
      targetMorphs.browOuterUpRight = 0.6;
    }

    if (autoBlink) {
      const blinkCycle = (t + 0.7) % 3.4;
      const blink =
        blinkCycle > 3.24 ? Math.sin(((blinkCycle - 3.24) / 0.16) * Math.PI) : 0;
      targetMorphs.eyeBlinkLeft = blink;
      targetMorphs.eyeBlinkRight = blink;
      targetMorphs.eyesClosed = blink * 0.85;
    }

    if (morphs) {
      Object.assign(targetMorphs, morphs);
    }

    clonedScene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
        // Reset previous frame morphs first so animations stay deterministic
        for (let i = 0; i < mesh.morphTargetInfluences.length; i++) {
          mesh.morphTargetInfluences[i] = 0;
        }
        for (const [key, val] of Object.entries(targetMorphs)) {
          const idx = mesh.morphTargetDictionary[key];
          if (idx !== undefined) {
            mesh.morphTargetInfluences[idx] = val;
          }
        }
      }
    });

    clonedScene.updateMatrixWorld(true);
    onReady();
  }, [
    frame,
    fps,
    speed,
    timeOffset,
    phase,
    mixer,
    clip,
    pose,
    expression,
    autoBlink,
    morphs,
    clonedScene,
    restQuats,
    restPositions,
    isTPose,
    onReady,
  ]);

  const sc: [number, number, number] = Array.isArray(scale) ? scale : [scale, scale, scale];

  return (
    <group position={position} rotation={rotation} scale={sc}>
      <primitive object={clonedScene} />
    </group>
  );
};

/**
 * Deterministic Remotion-synced Real 3D Rigged GLB/GLTF Character Loader.
 * Supports:
 *  - Embedded GLB skeletal animations (Mixamo / Three.js / Blender)
 *  - Procedural humanoid skeleton posing & walking/laughing/waving/offering (Avaturn / MPFB / RPM)
 *  - ARKit & Oculus facial morph targets (smiling, laughing, blinking, eyebrows)
 * Uses Remotion delayRender/continueRender so frames NEVER render before the 3D model is ready.
 */
export const GLBCharacter3D: React.FC<GLBCharacter3DProps> = (props) => {
  const [handle] = useState(() => delayRender(`Loading 3D GLB: ${props.modelPath}`));
  const [released, setReleased] = useState(false);

  const handleReady = () => {
    if (!released) {
      setReleased(true);
      continueRender(handle);
    }
  };

  return (
    <React.Suspense fallback={null}>
      <GLBInner {...props} onReady={handleReady} />
    </React.Suspense>
  );
};
