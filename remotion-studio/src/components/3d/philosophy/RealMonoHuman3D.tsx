import React, { useEffect, useMemo, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { continueRender, delayRender, staticFile } from 'remotion';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { getTupiCrochetTextures } from './philosophyTextures';

export type RealMonoPoseMode = 'sitting_weeping' | 'walking' | 'sujood' | 'dua';

const MODEL_URL = 'models/avatarsdk.glb';
const WALK_URL = 'animations/walk.glb';

const HIDE_MESH_NAMES = new Set([
  'AvatarEyelashes',
  'AvatarTeethLower',
  'AvatarTeethUpper',
]);
const SOCKET_FILL_MESH_NAMES = new Set([
  'AvatarLeftEyeball',
  'AvatarRightEyeball',
]);

function getBone(root: THREE.Object3D, name: string): THREE.Object3D | undefined {
  return (
    root.getObjectByName(name) ||
    root.getObjectByName(`mixamorig:${name}`) ||
    root.getObjectByName(`mixamorig${name}`)
  );
}

/**
 * Aim a bone in WORLD space so the vector `bone -> child` matches `desiredDirWorld`.
 */
function aimBoneWorld(bone: THREE.Object3D | undefined, child: THREE.Object3D | undefined, desiredDirWorld: THREE.Vector3) {
  if (!bone || !child) return;
  bone.updateWorldMatrix(true, false);
  child.updateWorldMatrix(true, false);
  const bp = new THREE.Vector3();
  const cp = new THREE.Vector3();
  bone.getWorldPosition(bp);
  child.getWorldPosition(cp);
  const curDir = cp.sub(bp);
  if (curDir.lengthSq() < 1e-8) return;
  curDir.normalize();
  const tgt = desiredDirWorld.clone().normalize();
  const deltaQ = new THREE.Quaternion().setFromUnitVectors(curDir, tgt);
  const curWQ = new THREE.Quaternion();
  bone.getWorldQuaternion(curWQ);
  const parentWQ = new THREE.Quaternion();
  if (bone.parent) bone.parent.getWorldQuaternion(parentWQ);
  const nextWQ = deltaQ.multiply(curWQ);
  bone.quaternion.copy(parentWQ.invert().multiply(nextWQ));
  bone.updateWorldMatrix(true, true);
}

/**
 * Roll a bone around its longitudinal axis `axisWorld` so `fromVec` aligns with `toVec` in the plane perpendicular to `axisWorld`.
 * Used for foolproof palm-upward Dua alignment using thumb -> pinky vector!
 */
function twistBoneWorld(
  bone: THREE.Object3D | undefined,
  axisWorld: THREE.Vector3,
  ptA: THREE.Object3D | undefined,
  ptB: THREE.Object3D | undefined,
  desiredABWorld: THREE.Vector3
) {
  if (!bone || !ptA || !ptB) return;
  bone.updateWorldMatrix(true, true);
  const ax = axisWorld.clone().normalize();
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  ptA.getWorldPosition(pA);
  ptB.getWorldPosition(pB);
  const cur = pB.sub(pA);
  // Project both vectors onto plane orthogonal to axis
  cur.addScaledVector(ax, -cur.dot(ax));
  const tgt = desiredABWorld.clone();
  tgt.addScaledVector(ax, -tgt.dot(ax));
  if (cur.lengthSq() < 1e-8 || tgt.lengthSq() < 1e-8) return;
  cur.normalize();
  tgt.normalize();
  const cross = new THREE.Vector3().crossVectors(cur, tgt);
  const sinA = cross.dot(ax);
  const cosA = cur.dot(tgt);
  const angle = Math.atan2(sinA, cosA);
  const twistQ = new THREE.Quaternion().setFromAxisAngle(ax, angle);
  const curWQ = new THREE.Quaternion();
  bone.getWorldQuaternion(curWQ);
  const parentWQ = new THREE.Quaternion();
  if (bone.parent) bone.parent.getWorldQuaternion(parentWQ);
  bone.quaternion.copy(parentWQ.invert().multiply(twistQ.multiply(curWQ)));
  bone.updateWorldMatrix(true, true);
}

/**
 * Curl a finger chain gently using the bone's own curl axis inferred perpendicular to (fingerDir, palmUpDir).
 */
function curlFinger(
  root: THREE.Object3D,
  prefix: string,
  curlRad: [number, number, number],
  palmUpWorld: THREE.Vector3
) {
  const b1 = getBone(root, `${prefix}1`);
  const b2 = getBone(root, `${prefix}2`);
  const b3 = getBone(root, `${prefix}3`);
  const b4 = getBone(root, `${prefix}4`);
  const pairs: Array<[THREE.Object3D | undefined, THREE.Object3D | undefined, number]> = [
    [b1, b2, curlRad[0]],
    [b2, b3, curlRad[1]],
    [b3, b4, curlRad[2]],
  ];
  for (const [b, ch, ang] of pairs) {
    if (!b || !ch || Math.abs(ang) < 1e-4) continue;
    b.updateWorldMatrix(true, false);
    ch.updateWorldMatrix(true, false);
    const bp = new THREE.Vector3();
    const cp = new THREE.Vector3();
    b.getWorldPosition(bp);
    ch.getWorldPosition(cp);
    const fDir = cp.sub(bp).normalize();
    // Right-hand rotation curling finger TOWARD palmUpWorld: axis = fDir × palmUpWorld
    const axis = new THREE.Vector3().crossVectors(fDir, palmUpWorld);
    if (axis.lengthSq() < 1e-6) continue;
    axis.normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(axis, ang);
    const curWQ = new THREE.Quaternion();
    b.getWorldQuaternion(curWQ);
    const parentWQ = new THREE.Quaternion();
    if (b.parent) b.parent.getWorldQuaternion(parentWQ);
    b.quaternion.copy(parentWQ.invert().multiply(q.multiply(curWQ)));
    b.updateWorldMatrix(true, true);
  }
}

/**
 * Translate a root/hip bone so that `targetBone` ends up at a desired local Y coordinate inside the character wrapper.
 */
function retargetWalkClip(sourceClip: THREE.AnimationClip, targetRoot: THREE.Object3D): THREE.AnimationClip {
  const existing = new Set<string>();
  targetRoot.traverse((obj) => {
    if (obj.name) existing.add(obj.name);
  });
  const hips = getBone(targetRoot, 'Hips');
  const hipsPos = hips ? hips.position.clone() : new THREE.Vector3(0, 0.934, 0);

  const tracks: THREE.KeyframeTrack[] = [];
  for (const tr of sourceClip.tracks) {
    const dot = tr.name.lastIndexOf('.');
    if (dot === -1) continue;
    const raw = tr.name.slice(0, dot);
    const prop = tr.name.slice(dot + 1);
    if (prop === 'scale') continue;
    const clean = raw.replace(/^mixamorig:?/, '');
    if (!existing.has(clean)) continue;

    if (prop === 'position') {
      if (clean !== 'Hips') continue;
      const cloned = tr.clone();
      const v = cloned.values;
      if (v.length >= 3) {
        const y0 = v[1];
        const ys = y0 > 0.2 ? hipsPos.y / y0 : 1.0;
        for (let i = 0; i < v.length; i += 3) {
          v[i] = hipsPos.x;
          v[i + 1] = hipsPos.y + (v[i + 1] - y0) * ys * 0.55;
          v[i + 2] = hipsPos.z;
        }
      }
      cloned.name = `${clean}.position`;
      tracks.push(cloned);
    } else {
      const cloned = tr.clone();
      cloned.name = `${clean}.${prop}`;
      tracks.push(cloned);
    }
  }
  return new THREE.AnimationClip('walk_mono', sourceClip.duration, tracks);
}

/**
 * Monochrome crocheted Islamic Tupi (prayer cap) mesh snug over the ENTIRE crown & front hairline of `AvatarHead`.
 */
function buildTupiGroup(tone: string): THREE.Group {
  const { map, bumpMap } = getTupiCrochetTextures();
  const group = new THREE.Group();
  group.name = 'IslamicTupiCap';

  // Sleek snug Bangladeshi crocheted Tupi profile (fits temples cleanly, tall enough to cover sculpted hair crest!)
  const curve = new THREE.SplineCurve([
    new THREE.Vector2(0.095, 0.000),
    new THREE.Vector2(0.099, 0.024),
    new THREE.Vector2(0.099, 0.056),
    new THREE.Vector2(0.094, 0.084),
    new THREE.Vector2(0.075, 0.108),
    new THREE.Vector2(0.042, 0.122),
    new THREE.Vector2(0.001, 0.126),
  ]);
  const geo = new THREE.LatheGeometry(curve.getPoints(32), 48);
  geo.scale(1.03, 1.06, 1.27);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.0035,
    color: tone,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.FrontSide,
  });

  const cap = new THREE.Mesh(geo, mat);
  cap.castShadow = true;
  cap.receiveShadow = true;
  group.add(cap);

  // Neat folded stitched lower rim band
  const rimGeo = new THREE.TorusGeometry(0.096, 0.0052, 10, 48);
  rimGeo.scale(1.03, 1.27, 1.0);
  const rim = new THREE.Mesh(rimGeo, mat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.002;
  group.add(rim);

  // Centered snugly over forehead hairline & back crown
  group.position.set(0, 0.094, 0.030);
  group.rotation.set(0.02, 0, 0);
  return group;
}

/**
 * Core renderer using real scanned rigged human avatarsdk.glb + real Mixamo walk mocap + crocheted Tupi!
 */
const RealMonoHumanCore: React.FC<{
  mode: RealMonoPoseMode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  time: number;
  showTupi?: boolean;
  tupiTone?: string;
  skinTone?: string;
  headTone?: string;
  topTone?: string;
  bottomTone?: string;
  headLift?: number;
  trembleAmp?: number;
  sobIntensity?: number;
  walkSpeed?: number;
  phaseOffset?: number;
  onReady: () => void;
}> = ({
  mode,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  time,
  showTupi = true,
  tupiTone = '#c8c8c8',
  skinTone = '#484848',
  headTone = '#191919',
  topTone = '#242424',
  bottomTone = '#1b1b1b',
  headLift = 0,
  trembleAmp = 0.012,
  sobIntensity = 1.0,
  walkSpeed = 1.0,
  phaseOffset = 0,
  onReady,
}) => {
  const gltf = useGLTF(staticFile(MODEL_URL));
  const walkGltf = useGLTF(staticFile(WALK_URL));

  const rigged = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    const restQuats = new Map<string, THREE.Quaternion>();
    const restPos = new Map<string, THREE.Vector3>();

    const skinMat = new THREE.MeshStandardMaterial({
      color: skinTone,
      roughness: 0.56,
      metalness: 0.03,
    });
    const headMat = new THREE.MeshStandardMaterial({
      color: headTone,
      roughness: 0.88,
      metalness: 0.01,
    });
    const eyeMaskMat = new THREE.MeshStandardMaterial({
      color: '#080808',
      roughness: 1.0,
      metalness: 0.0,
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: topTone,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.FrontSide,
    });
    const bottomMat = new THREE.MeshStandardMaterial({
      color: bottomTone,
      roughness: 0.90,
      metalness: 0.02,
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: '#111111',
      roughness: 0.78,
      metalness: 0.04,
    });

    clone.traverse((obj) => {
      if (obj.name) {
        restQuats.set(obj.name, obj.quaternion.clone());
        restPos.set(obj.name, obj.position.clone());
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const nm = mesh.name || '';
        if (HIDE_MESH_NAMES.has(nm)) {
          mesh.visible = false;
          return;
        }
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;

        if (nm === 'AvatarBody') mesh.material = skinMat;
        else if (nm === 'AvatarHead') mesh.material = headMat;
        else if (SOCKET_FILL_MESH_NAMES.has(nm)) mesh.material = eyeMaskMat;
        else if (nm === 'outfit_top') mesh.material = topMat;
        else if (nm === 'outfit_bottom') mesh.material = bottomMat;
        else if (nm === 'outfit_shoes') mesh.material = shoeMat;
        else mesh.material = topMat;
      }
    });

    // Attach crocheted Islamic Tupi to Head bone if requested
    if (showTupi) {
      const headBone = getBone(clone, 'Head');
      if (headBone) {
        headBone.add(buildTupiGroup(tupiTone));
      }
    }

    // Prepare deterministic walk mixer & retargeted Mixamo walk clip
    let walkMixer: THREE.AnimationMixer | null = null;
    let walkAction: THREE.AnimationAction | null = null;
    if (walkGltf.animations.length > 0) {
      const clip = retargetWalkClip(walkGltf.animations[0], clone);
      walkMixer = new THREE.AnimationMixer(clone);
      walkAction = walkMixer.clipAction(clip);
      walkAction.play();
    }

    return { clone, restQuats, restPos, walkMixer, walkAction };
  }, [gltf.scene, walkGltf.animations, showTupi, tupiTone, skinTone, headTone, topTone, bottomTone]);

  // Apply deterministic pose every frame!
  const { clone, restQuats, restPos, walkMixer } = rigged;

  // Reset all bones to exact GLB rest state before posing (safe for Remotion out-of-order concurrency!)
  clone.traverse((obj) => {
    const rq = restQuats.get(obj.name);
    const rp = restPos.get(obj.name);
    if (rq) obj.quaternion.copy(rq);
    if (rp) obj.position.copy(rp);
  });
  clone.updateMatrixWorld(true);

  // Temporarily clear parent reference so ALL bone world-space helpers operate in pure
  // character-local identity space (+Z forward, +Y up, +X left) on EVERY frame — both
  // fresh mounts (renderStill) AND subsequent frames (renderMedia)!
  const savedParent = clone.parent;
  const oldPos = clone.position.clone();
  const oldQuat = clone.quaternion.clone();
  const oldScale = clone.scale.clone();
  if (savedParent) clone.parent = null;
  clone.position.set(0, 0, 0);
  clone.quaternion.identity();
  clone.scale.set(1, 1, 1);
  clone.updateMatrixWorld(true);

  try {
    if (mode === 'walking' && walkMixer) {
      const dur = Math.max(0.01, walkGltf.animations[0].duration);
      const evalT = ((time * walkSpeed + phaseOffset) % dur + dur) % dur;
      walkMixer.setTime(evalT);
      clone.updateMatrixWorld(true);
      // Tuck arms inward toward body midline in pure character-local space so gait looks calm & humble!
      const lArmW = getBone(clone, 'LeftArm');
      const lForeW = getBone(clone, 'LeftForeArm');
      const rArmW = getBone(clone, 'RightArm');
      const rForeW = getBone(clone, 'RightForeArm');
      if (lArmW && lForeW) {
        const lp = new THREE.Vector3();
        const lfp = new THREE.Vector3();
        lArmW.getWorldPosition(lp);
        lForeW.getWorldPosition(lfp);
        const d = lfp.sub(lp).normalize();
        d.x *= 0.42;
        d.y -= 0.12;
        aimBoneWorld(lArmW, lForeW, d);
      }
      if (rArmW && rForeW) {
        const rp = new THREE.Vector3();
        const rfp = new THREE.Vector3();
        rArmW.getWorldPosition(rp);
        rForeW.getWorldPosition(rfp);
        const d = rfp.sub(rp).normalize();
        d.x *= 0.42;
        d.y -= 0.12;
        aimBoneWorld(rArmW, rForeW, d);
      }
      // Keep hero's head calmly held high in Scene 3
      if (headLift > 0.01) {
        const head = getBone(clone, 'Head');
        if (head) {
          const pitchQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.16 * headLift);
          head.quaternion.multiply(pitchQ);
        }
      }
      clone.updateMatrixWorld(true);
    } else {
      const hips = getBone(clone, 'Hips');
    const spine = getBone(clone, 'Spine');
    const spine1 = getBone(clone, 'Spine1');
    const spine2 = getBone(clone, 'Spine2');
    const neck = getBone(clone, 'Neck');
    const head = getBone(clone, 'Head');
    const headTop = getBone(clone, 'HeadTop_End');

    const lArm = getBone(clone, 'LeftArm');
    const lFore = getBone(clone, 'LeftForeArm');
    const lHand = getBone(clone, 'LeftHand');
    const lIdx1 = getBone(clone, 'LeftHandIndex1');
    const lMid1 = getBone(clone, 'LeftHandMiddle1');
    const lPnk1 = getBone(clone, 'LeftHandPinky1');
    const lThb1 = getBone(clone, 'LeftHandThumb1');

    const rArm = getBone(clone, 'RightArm');
    const rFore = getBone(clone, 'RightForeArm');
    const rHand = getBone(clone, 'RightHand');
    const rIdx1 = getBone(clone, 'RightHandIndex1');
    const rMid1 = getBone(clone, 'RightHandMiddle1');
    const rPnk1 = getBone(clone, 'RightHandPinky1');
    const rThb1 = getBone(clone, 'RightHandThumb1');

    const lUpLeg = getBone(clone, 'LeftUpLeg');
    const lLeg = getBone(clone, 'LeftLeg');
    const lFoot = getBone(clone, 'LeftFoot');
    const lToe = getBone(clone, 'LeftToeBase');

    const rUpLeg = getBone(clone, 'RightUpLeg');
    const rLeg = getBone(clone, 'RightLeg');
    const rFoot = getBone(clone, 'RightFoot');
    const rToe = getBone(clone, 'RightToeBase');

    if (mode === 'sitting_weeping') {
      // Scene 1: Sitting on bed edge (wrapper y = 0 is top of mattress!), hunched weeping into hands!
      const sob = Math.pow(Math.max(0, Math.sin(time * 2.6)), 2.2) * sobIntensity;
      const shTrem = Math.sin(time * 18.0) * 0.008 * sobIntensity;
      if (hips) hips.position.set(shTrem * 0.5, 0.13, 0.0);
      clone.updateMatrixWorld(true);

      // Thighs forward, shins straight down to floor
      aimBoneWorld(lUpLeg, lLeg, new THREE.Vector3(0.14, -0.05, 0.99));
      aimBoneWorld(rUpLeg, rLeg, new THREE.Vector3(-0.14, -0.05, 0.99));
      aimBoneWorld(lLeg, lFoot, new THREE.Vector3(0.02, -0.99, 0.06));
      aimBoneWorld(rLeg, rFoot, new THREE.Vector3(-0.02, -0.99, 0.06));
      aimBoneWorld(lFoot, lToe, new THREE.Vector3(0.05, -0.08, 0.99));
      aimBoneWorld(rFoot, rToe, new THREE.Vector3(-0.05, -0.08, 0.99));

      // Hunched grieving spine bowing forward
      aimBoneWorld(spine, spine1, new THREE.Vector3(shTrem * 0.5, 0.80, 0.60 + sob * 0.08));
      aimBoneWorld(spine1, spine2, new THREE.Vector3(0, 0.65, 0.76 + sob * 0.08));
      aimBoneWorld(spine2, neck, new THREE.Vector3(0, 0.52 - sob * 0.06, 0.85));
      aimBoneWorld(neck, head, new THREE.Vector3(0, 0.44 - sob * 0.06, 0.90));
      aimBoneWorld(head, headTop, new THREE.Vector3(0, 0.28 - sob * 0.08, 0.96));

      // Shoulders lifted slightly with sob hitch, elbows braced down near knees, hands buried on face!
      aimBoneWorld(lArm, lFore, new THREE.Vector3(-0.10, -0.82 + sob * 0.06, 0.56));
      aimBoneWorld(rArm, rFore, new THREE.Vector3(0.10, -0.82 + sob * 0.06, 0.56));
      aimBoneWorld(lFore, lHand, new THREE.Vector3(-0.22, 0.90, 0.36));
      aimBoneWorld(rFore, rHand, new THREE.Vector3(0.22, 0.90, 0.36));
      aimBoneWorld(lHand, lMid1, new THREE.Vector3(-0.32, 0.94, 0.08));
      aimBoneWorld(rHand, rMid1, new THREE.Vector3(0.32, 0.94, 0.08));
      twistBoneWorld(lHand, new THREE.Vector3(-0.32, 0.94, 0.08), lPnk1, lIdx1, new THREE.Vector3(0, 0, -1));
      twistBoneWorld(rHand, new THREE.Vector3(0.32, 0.94, 0.08), rPnk1, rIdx1, new THREE.Vector3(0, 0, -1));
      for (const f of ['LeftHandIndex', 'LeftHandMiddle', 'LeftHandRing', 'LeftHandPinky']) {
        curlFinger(clone, f, [0.35, 0.32, 0.22], new THREE.Vector3(-1, 0, -0.4));
      }
      for (const f of ['RightHandIndex', 'RightHandMiddle', 'RightHandRing', 'RightHandPinky']) {
        curlFinger(clone, f, [0.35, 0.32, 0.22], new THREE.Vector3(1, 0, -0.4));
      }
    } else if (mode === 'sujood') {
      // Scene 4: Authentic grounded Islamic prostration (Sujood) on prayer mat (y = 0)!
      const breath = Math.sin(time * 1.15) * 0.014;
      if (hips) hips.position.set(0, 0.45 + breath * 0.5, -0.28);
      clone.updateMatrixWorld(true);

      // Thighs angled slightly back to knees resting solidly on mat, shins flat backward, toes tucked upright
      aimBoneWorld(lUpLeg, lLeg, new THREE.Vector3(0.06, -0.96, -0.24));
      aimBoneWorld(rUpLeg, rLeg, new THREE.Vector3(-0.06, -0.96, -0.24));
      aimBoneWorld(lLeg, lFoot, new THREE.Vector3(-0.02, -0.02, -1.0));
      aimBoneWorld(rLeg, rFoot, new THREE.Vector3(0.02, -0.02, -1.0));
      aimBoneWorld(lFoot, lToe, new THREE.Vector3(0, 0.96, -0.26));
      aimBoneWorld(rFoot, rToe, new THREE.Vector3(0, 0.96, -0.26));

      // Gently arched back sloping down deeply so forehead & palms touch the prayer mat!
      aimBoneWorld(spine, spine1, new THREE.Vector3(0, -0.34 + breath * 0.3, 0.94));
      aimBoneWorld(spine1, spine2, new THREE.Vector3(0, -0.44, 0.90));
      aimBoneWorld(spine2, neck, new THREE.Vector3(0, -0.50, 0.87));
      aimBoneWorld(neck, head, new THREE.Vector3(0, -0.48, 0.88));
      aimBoneWorld(head, headTop, new THREE.Vector3(0, -0.18, 0.98));

      // Arms angled gracefully outward & elbows lifted cleanly off the floor, palms pressed FLAT directly ON mat!
      aimBoneWorld(lArm, lFore, new THREE.Vector3(0.64, -0.66, 0.38));
      aimBoneWorld(rArm, rFore, new THREE.Vector3(-0.64, -0.66, 0.38));
      aimBoneWorld(lFore, lHand, new THREE.Vector3(-0.30, -0.54, 0.78));
      aimBoneWorld(rFore, rHand, new THREE.Vector3(0.30, -0.54, 0.78));
      // Palms flat forward on prayer mat
      aimBoneWorld(lHand, lMid1, new THREE.Vector3(0, -0.05, 1.0));
      aimBoneWorld(rHand, rMid1, new THREE.Vector3(0, -0.05, 1.0));
      twistBoneWorld(lHand, new THREE.Vector3(0, 0, 1), lPnk1, lThb1, new THREE.Vector3(-1, 0, 0));
      twistBoneWorld(rHand, new THREE.Vector3(0, 0, 1), rPnk1, rThb1, new THREE.Vector3(1, 0, 0));

      // Auto-ground lowest contact (hands/knees) cleanly onto prayer mat y = 0.025!
      if (lHand && lLeg && hips) {
        clone.updateMatrixWorld(true);
        const kp = new THREE.Vector3();
        const hp = new THREE.Vector3();
        lLeg.getWorldPosition(kp);
        lHand.getWorldPosition(hp);
        const shiftY = Math.min(0.055 - kp.y, 0.026 - hp.y);
        hips.position.y += shiftY;
        clone.updateMatrixWorld(true);
      }
    } else if (mode === 'dua') {
      // Scenes 5, 6 & Thumbnail: Authentic tender cupped human hands raised in Dua!
      // Gentle prayer breathing + delicate synchronized organic tremor (never pulling hands sideways!)
      const breath = Math.sin(time * 1.15) * 0.018;
      const trem = (Math.sin(time * 8.2) * 0.58 + Math.sin(time * 14.1) * 0.42) * trembleAmp;
      const tremLat = Math.sin(time * 6.4) * trembleAmp * 0.25;

      // Gentle torso bow when praying quietly -> upright serene posture in dawn light
      const bow = THREE.MathUtils.lerp(0.16, -0.02, headLift);
      aimBoneWorld(spine, spine1, new THREE.Vector3(0, 0.98, bow * 0.75 + breath * 0.4));
      aimBoneWorld(spine1, spine2, new THREE.Vector3(0, 0.97, bow + 0.05));
      aimBoneWorld(spine2, neck, new THREE.Vector3(0, 0.96, bow + 0.08));

      // Head humbly bowed in Scene 5 -> serenely lifted skyward in Scene 6!
      const headPitchZ = THREE.MathUtils.lerp(0.56, -0.34, headLift);
      aimBoneWorld(neck, head, new THREE.Vector3(0, 0.92, headPitchZ * 0.55));
      aimBoneWorld(head, headTop, new THREE.Vector3(0, 0.92, headPitchZ));

      // Upper arms forward-down along ribs to softly bent elbows
      aimBoneWorld(lArm, lFore, new THREE.Vector3(-0.22, -0.78 + breath * 0.5, 0.58));
      aimBoneWorld(rArm, rFore, new THREE.Vector3(0.22, -0.78 + breath * 0.5, 0.58));

      // Forearms angled naturally forward & upward, rising smoothly together with breath + tiny tender tremor!
      aimBoneWorld(lFore, lHand, new THREE.Vector3(-0.22 + tremLat, 0.46 + breath + trem * 0.7, 0.86));
      aimBoneWorld(rFore, rHand, new THREE.Vector3(0.22 + tremLat, 0.46 + breath + trem * 0.7, 0.86));

      // Real human hands cupped skyward (+Y & slightly toward face -Z)!
      const lFingerDir = new THREE.Vector3(-0.08 + tremLat * 0.3, 0.54 + breath * 0.6 + trem, 0.84).normalize();
      const rFingerDir = new THREE.Vector3(0.08 + tremLat * 0.3, 0.54 + breath * 0.6 + trem, 0.84).normalize();
      aimBoneWorld(lHand, lMid1, lFingerDir);
      aimBoneWorld(rHand, rMid1, rFingerDir);

      // Foolproof PALM-UP twist: thumb-to-pinky points to outer sides (+X left hand, -X right hand)!
      twistBoneWorld(lHand, lFingerDir, lPnk1, lThb1, new THREE.Vector3(1.0, 0.30, 0.0));
      twistBoneWorld(rHand, rFingerDir, rPnk1, rThb1, new THREE.Vector3(-1.0, 0.30, 0.0));

      // Natural soft cupped finger curls (ZERO robotic straight planks!)
      const cup = THREE.MathUtils.lerp(1.0, 0.72, headLift);
      const lPalmUp = new THREE.Vector3(0.18, 0.86, -0.46).normalize();
      const rPalmUp = new THREE.Vector3(-0.18, 0.86, -0.46).normalize();

      curlFinger(clone, 'LeftHandIndex', [0.22 * cup, 0.24 * cup, 0.18 * cup], lPalmUp);
      curlFinger(clone, 'LeftHandMiddle', [0.20 * cup, 0.22 * cup, 0.16 * cup], lPalmUp);
      curlFinger(clone, 'LeftHandRing', [0.23 * cup, 0.25 * cup, 0.18 * cup], lPalmUp);
      curlFinger(clone, 'LeftHandPinky', [0.26 * cup, 0.28 * cup, 0.20 * cup], lPalmUp);
      curlFinger(clone, 'LeftHandThumb', [0.08 * cup, 0.12 * cup, 0.08 * cup], lPalmUp);

      curlFinger(clone, 'RightHandIndex', [0.22 * cup, 0.24 * cup, 0.18 * cup], rPalmUp);
      curlFinger(clone, 'RightHandMiddle', [0.20 * cup, 0.22 * cup, 0.16 * cup], rPalmUp);
      curlFinger(clone, 'RightHandRing', [0.23 * cup, 0.25 * cup, 0.18 * cup], rPalmUp);
      curlFinger(clone, 'RightHandPinky', [0.26 * cup, 0.28 * cup, 0.20 * cup], rPalmUp);
      curlFinger(clone, 'RightHandThumb', [0.08 * cup, 0.12 * cup, 0.08 * cup], rPalmUp);
      }
    }
  } finally {
    clone.position.copy(oldPos);
    clone.quaternion.copy(oldQuat);
    clone.scale.copy(oldScale);
    if (savedParent) clone.parent = savedParent;
    clone.updateMatrixWorld(true);
  }

  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={clone} />
    </group>
  );
};

export interface RealMonoHuman3DProps {
  mode: RealMonoPoseMode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  time: number;
  showTupi?: boolean;
  tupiTone?: string;
  skinTone?: string;
  headTone?: string;
  topTone?: string;
  bottomTone?: string;
  headLift?: number;
  trembleAmp?: number;
  sobIntensity?: number;
  walkSpeed?: number;
  phaseOffset?: number;
}

export const RealMonoHuman3D: React.FC<RealMonoHuman3DProps> = (props) => {
  const [handle] = useState(() => delayRender(`Loading RealMonoHuman3D (${props.mode})`));
  const handleReady = useMemo(() => {
    let done = false;
    return () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
  }, [handle]);

  return (
    <React.Suspense fallback={null}>
      <RealMonoHumanCore {...props} onReady={handleReady} />
    </React.Suspense>
  );
};
