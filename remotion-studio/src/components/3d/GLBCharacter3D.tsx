import React, { useEffect, useMemo, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { MOCAP_PATHS, MocapClip } from './mocapLibrary';

export type HumanoidPose = 'none' | 'idle' | 'laugh' | 'offer' | 'wave' | 'walk';
export type FacialExpression =
  | 'neutral'
  | 'smile'
  | 'laugh'
  | 'warm'
  | 'talk'
  | 'serious'
  | 'surprised';

export interface GLBCharacter3DProps {
  /** Path inside public/, e.g. 'models/avaturn.glb', 'models/brunette.glb', 'models/avatarsdk.glb' */
  modelPath: string;
  /** Real motion-capture GLB clip name from public/animations/ (gives true realistic human motion!) */
  mocap?: MocapClip;
  /** Name or index of embedded skeletal animation clip inside the model GLB (used when mocap is omitted) */
  animation?: string | number;
  /** Procedural fallback pose when neither mocap nor embedded animation clip exists */
  pose?: HumanoidPose;
  /** Facial blendshape expression (works on Avaturn, AvatarSDK, Brunette/RPM, MakeHuman/MPFB ARKit GLBs) */
  expression?: FacialExpression;
  /** Realistic deterministic eye blinking via ARKit eyeBlinkLeft/eyeBlinkRight morphs */
  autoBlink?: boolean;
  /** Lock horizontal root motion (recommended true for walk/jog so Remotion controls world position) */
  lockRootXZ?: boolean;
  /** Playback speed multiplier */
  speed?: number;
  /** Optional time offset in seconds */
  timeOffset?: number;
  /** Phase offset so multiple characters move/blink naturally out of sync */
  phase?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  /** Optional clean solid fabric color to replace branded shirt texture (e.g. outfit_top) */
  shirtColor?: string;
  /** Optional raw morph target overrides */
  morphs?: Record<string, number>;
}

const findBone = (root: THREE.Object3D, baseName: string): THREE.Object3D | undefined => {
  return (
    root.getObjectByName(baseName) ||
    root.getObjectByName(`mixamorig:${baseName}`) ||
    root.getObjectByName(`mixamorig${baseName}`)
  );
};

/**
 * Retargets an external mocap AnimationClip onto any humanoid GLB skeleton:
 *  - Remaps Mixamo/bare bone names cleanly
 *  - Drops scale tracks to prevent mesh distortion
 *  - Preserves realistic hip height ratio & optional root-motion XZ lock so feet stay planted on y=0
 */
const retargetClipToScene = (
  sourceClip: THREE.AnimationClip,
  targetRoot: THREE.Object3D,
  lockRootXZ: boolean
): THREE.AnimationClip => {
  const existingNames = new Set<string>();
  let bonePrefix = '';
  targetRoot.traverse((obj) => {
    if (obj.name) {
      existingNames.add(obj.name);
      if (!bonePrefix && obj.name.startsWith('mixamorig:')) {
        bonePrefix = 'mixamorig:';
      } else if (!bonePrefix && obj.name.startsWith('mixamorig') && obj.name !== 'mixamorig') {
        bonePrefix = 'mixamorig';
      }
    }
  });

  const targetHips = findBone(targetRoot, 'Hips');
  const targetHipsPos = targetHips ? targetHips.position.clone() : new THREE.Vector3(0, 1.0, 0);

  const mappedTracks: THREE.KeyframeTrack[] = [];

  for (const track of sourceClip.tracks) {
    const dotIdx = track.name.lastIndexOf('.');
    if (dotIdx === -1) continue;
    const rawBone = track.name.slice(0, dotIdx);
    const prop = track.name.slice(dotIdx + 1);

    // Never apply scale tracks from external mocap
    if (prop === 'scale') continue;

    // Strip any prefix on source bone to find clean canonical name
    const cleanBone = rawBone.replace(/^mixamorig:?/, '');

    let targetBoneName = cleanBone;
    if (!existingNames.has(targetBoneName)) {
      if (bonePrefix && existingNames.has(`${bonePrefix}${cleanBone}`)) {
        targetBoneName = `${bonePrefix}${cleanBone}`;
      } else if (existingNames.has(rawBone)) {
        targetBoneName = rawBone;
      } else {
        continue;
      }
    }

    // Only keep position track on Hips (root), skip translations on child limbs to preserve avatar proportions
    if (prop === 'position') {
      if (cleanBone !== 'Hips') continue;
      const cloned = track.clone();
      const vals = cloned.values;
      if (vals.length >= 3) {
        const x0 = vals[0];
        const y0 = vals[1];
        const z0 = vals[2];
        const yScale = y0 > 0.2 ? targetHipsPos.y / y0 : 1.0;
        for (let i = 0; i < vals.length; i += 3) {
          if (lockRootXZ) {
            vals[i] = targetHipsPos.x;
            vals[i + 2] = targetHipsPos.z;
          } else {
            vals[i] = targetHipsPos.x + (vals[i] - x0) * yScale;
            vals[i + 2] = targetHipsPos.z + (vals[i + 2] - z0) * yScale;
          }
          vals[i + 1] = vals[i + 1] * yScale;
        }
      }
      cloned.name = `${targetBoneName}.position`;
      mappedTracks.push(cloned);
      continue;
    }

    if (prop === 'quaternion') {
      const cloned = track.clone();
      cloned.name = `${targetBoneName}.quaternion`;
      mappedTracks.push(cloned);
    }
  }

  return new THREE.AnimationClip(sourceClip.name + '_retargeted', sourceClip.duration, mappedTracks);
};

const applyARKitExpressions = (
  clonedScene: THREE.Object3D,
  expression: FacialExpression,
  autoBlink: boolean,
  t: number,
  morphs?: Record<string, number>
) => {
  const targetMorphs: Record<string, number> = {};

  if (expression === 'smile' || expression === 'warm') {
    const s = expression === 'warm' ? 0.78 : 0.62;
    targetMorphs.mouthSmile = s;
    targetMorphs.mouthSmileLeft = s;
    targetMorphs.mouthSmileRight = s;
    targetMorphs.cheekSquintLeft = s * 0.52;
    targetMorphs.cheekSquintRight = s * 0.52;
    targetMorphs.browInnerUp = expression === 'warm' ? 0.24 : 0.08;
  } else if (expression === 'laugh') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 8.5);
    targetMorphs.mouthSmile = 0.92;
    targetMorphs.mouthSmileLeft = 0.92;
    targetMorphs.mouthSmileRight = 0.92;
    targetMorphs.cheekSquintLeft = 0.72;
    targetMorphs.cheekSquintRight = 0.72;
    targetMorphs.jawOpen = 0.28 + pulse * 0.22;
    targetMorphs.mouthOpen = 0.34 + pulse * 0.24;
    targetMorphs.browOuterUpLeft = 0.28;
    targetMorphs.browOuterUpRight = 0.28;
  } else if (expression === 'talk') {
    // Natural multi-frequency organic speech lip-sync cadence + warm presenter smile
    const syll =
      0.5 +
      0.28 * Math.sin(t * 11.5) +
      0.16 * Math.sin(t * 18.2 + 0.8) +
      0.12 * Math.cos(t * 6.4);
    const pauseGate = Math.sin(t * 1.45) > -0.68 ? 1 : 0.12;
    const mouth = Math.max(0, Math.min(0.65, syll * 0.55 * pauseGate));
    targetMorphs.jawOpen = mouth * 0.75;
    targetMorphs.mouthOpen = mouth * 0.85;
    targetMorphs.viseme_aa = mouth * 0.65;
    targetMorphs.viseme_O = Math.max(0, Math.sin(t * 7.8)) * 0.35 * pauseGate;
    targetMorphs.viseme_E = Math.max(0, Math.cos(t * 9.3)) * 0.32 * pauseGate;
    targetMorphs.mouthSmile = 0.32 + Math.sin(t * 1.1) * 0.08;
    targetMorphs.mouthSmileLeft = 0.32;
    targetMorphs.mouthSmileRight = 0.32;
    targetMorphs.browInnerUp = Math.max(0, Math.sin(t * 2.1)) * 0.24;
  } else if (expression === 'serious') {
    targetMorphs.browDownLeft = 0.28;
    targetMorphs.browDownRight = 0.28;
    targetMorphs.mouthSmile = 0.08;
  } else if (expression === 'surprised') {
    targetMorphs.jawOpen = 0.45;
    targetMorphs.mouthOpen = 0.5;
    targetMorphs.browInnerUp = 0.7;
    targetMorphs.browOuterUpLeft = 0.6;
    targetMorphs.browOuterUpRight = 0.6;
  }

  if (autoBlink) {
    const blinkCycle = (t + 0.7) % 3.4;
    const blink = blinkCycle > 3.24 ? Math.sin(((blinkCycle - 3.24) / 0.16) * Math.PI) : 0;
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
};

/**
 * Core renderer receiving an optional pre-loaded external mocap AnimationClip
 */
const GLBCore: React.FC<
  GLBCharacter3DProps & { externalClip?: THREE.AnimationClip; onReady: () => void }
> = ({
  modelPath,
  externalClip,
  animation = 0,
  pose = 'idle',
  expression = 'neutral',
  autoBlink = true,
  lockRootXZ = true,
  speed = 1.0,
  timeOffset = 0,
  phase = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  shirtColor,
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
        // Replace English-branded AvatarSDK shirt texture with clean solid fabric keeping real 3D folds
        if (mesh.name === 'outfit_top' && mesh.material) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          mat.map = null;
          mat.color = new THREE.Color(shirtColor ?? '#155e75');
          mat.roughness = 0.78;
          mat.metalness = 0.05;
          mat.needsUpdate = true;
          mesh.material = mat;
        }
      }
      if (obj.name) {
        quats.set(obj.name, obj.quaternion.clone());
        poss.set(obj.name, obj.position.clone());
      }
    });

    const leftArm = findBone(clone, 'LeftArm');
    const tPose = leftArm ? Math.abs(leftArm.quaternion.x) < 0.18 : false;

    return { clonedScene: clone, restQuats: quats, restPositions: poss, isTPose: tPose };
  }, [gltf.scene, shirtColor]);

  const { mixer, activeClip } = useMemo(() => {
    const m = new THREE.AnimationMixer(clonedScene);
    let chosen: THREE.AnimationClip | undefined;

    if (externalClip) {
      chosen = retargetClipToScene(externalClip, clonedScene, lockRootXZ);
    } else if (gltf.animations && gltf.animations.length > 0) {
      if (typeof animation === 'string') {
        chosen =
          gltf.animations.find((a) => a.name.toLowerCase() === animation.toLowerCase()) ??
          gltf.animations[0];
      } else {
        chosen = gltf.animations[animation % gltf.animations.length];
      }
    }

    if (chosen && chosen.tracks.length > 0) {
      m.clipAction(chosen).play();
    }
    return { mixer: m, activeClip: chosen };
  }, [clonedScene, externalClip, gltf.animations, animation, lockRootXZ]);

  // Deterministic frame-perfect Remotion evaluation
  useEffect(() => {
    const t = (frame / fps) * speed + timeOffset + phase;

    if (activeClip && activeClip.tracks.length > 0) {
      const dur = Math.max(0.05, activeClip.duration);
      const clipTime = (((frame / fps) * speed + timeOffset + phase) % dur + dur) % dur;
      mixer.setTime(clipTime);
    } else if (pose !== 'none') {
      // Procedural humanoid fallback when no mocap clip & no embedded clip is supplied
      const applyBone = (baseName: string, rx: number, ry: number, rz: number) => {
        const b = findBone(clonedScene, baseName);
        if (!b) return;
        const rest = restQuats.get(b.name);
        if (!rest) return;
        const delta = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
        b.quaternion.copy(rest).multiply(delta);
      };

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

      const armRelaxX = isTPose ? 1.32 : 0.44;
      const breathe = Math.sin(t * 2.2);

      if (pose === 'offer') {
        const gentle = Math.sin(t * 2.4);
        applyBone('Spine', 0.06 + breathe * 0.015, 0, 0);
        applyBone('Spine1', 0.03, 0, 0);
        applyBone('Head', -0.04 + gentle * 0.04, 0.08 + Math.sin(t * 1.4) * 0.07, Math.sin(t * 1.2) * 0.04);
        applyBone('LeftArm', armRelaxX + breathe * 0.02, 0, 0.08);
        applyBone('LeftForeArm', 0, 0, 0.28);
        applyBone('RightArm', armRelaxX - 0.56 + gentle * 0.04, 0.22, -0.14);
        applyBone('RightForeArm', 0.22, -0.18, -0.15);
      } else {
        applyBone('Spine', breathe * 0.018, Math.sin(t * 0.9) * 0.04, 0);
        applyBone('Spine1', breathe * 0.014, 0, 0);
        applyBone('Head', Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.85) * 0.12, Math.cos(t * 0.95) * 0.04);
        applyBone('LeftArm', armRelaxX + breathe * 0.02, 0, 0.08);
        applyBone('LeftForeArm', 0, 0, 0.24);
        applyBone('RightArm', armRelaxX + breathe * 0.02, 0, -0.08);
        applyBone('RightForeArm', 0, 0, -0.24);
      }
    }

    // Apply ARKit/Oculus facial expressions, lip-sync cadence & realistic eye blinking
    applyARKitExpressions(clonedScene, expression, autoBlink, t, morphs);

    clonedScene.updateMatrixWorld(true);
    onReady();
  }, [
    frame,
    fps,
    speed,
    timeOffset,
    phase,
    mixer,
    activeClip,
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

/** Loads external mocap GLB animation clip cleanly inside React Suspense */
const GLBWithMocap: React.FC<
  GLBCharacter3DProps & { mocap: MocapClip; onReady: () => void }
> = (props) => {
  const animGltf = useGLTF(staticFile(MOCAP_PATHS[props.mocap]));
  const externalClip = animGltf.animations && animGltf.animations.length > 0 ? animGltf.animations[0] : undefined;
  return <GLBCore {...props} externalClip={externalClip} />;
};

/**
 * Deterministic Remotion-synced Real 3D Rigged GLB/GLTF Character Loader with REAL Mocap Engine.
 * Supports:
 *  - 12 real motion-capture GLB animations (idle, walk, talk_explain, talk_discuss, express_laugh, express_happy, wave, dance, jog...)
 *  - Embedded GLB skeletal animations (Michelle, Soldier, Xbot, RobotExpressive)
 *  - ARKit & Oculus facial morph targets (smiling, laughing, talking lip-sync cadence, blinking, eyebrows)
 * Uses Remotion delayRender/continueRender so frames NEVER render before 3D models & mocap clips are ready.
 */
export const GLBCharacter3D: React.FC<GLBCharacter3DProps> = (props) => {
  const readyRef = React.useRef(false);
  const [handle] = useState(() =>
    delayRender(`Loading 3D GLB: ${props.modelPath}${props.mocap ? ` + mocap:${props.mocap}` : ''}`)
  );

  const handleReady = React.useCallback(() => {
    if (!readyRef.current) {
      readyRef.current = true;
      continueRender(handle);
    }
  }, [handle]);

  // Always release delayRender handle if component unmounts before finishing
  useEffect(() => {
    return () => {
      if (!readyRef.current) {
        readyRef.current = true;
        continueRender(handle);
      }
    };
  }, [handle]);

  return (
    <React.Suspense fallback={null}>
      {props.mocap ? (
        <GLBWithMocap {...props} mocap={props.mocap} onReady={handleReady} />
      ) : (
        <GLBCore {...props} onReady={handleReady} />
      )}
    </React.Suspense>
  );
};
