import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export type CameraMotionType =
  | 'dolly_in'
  | 'dolly_out'
  | 'orbit_slow'
  | 'pan_left'
  | 'pan_right'
  | 'comedy_shake'
  | 'hero_rise';

export interface CinemaCameraRigProps {
  motion?: CameraMotionType;
  baseDistance?: number;
  baseHeight?: number;
  targetY?: number;
  /** Optional time (in seconds) when comedy shake hits */
  shakeAtSec?: number;
}

/**
 * Deterministic Remotion-driven cinema camera rig for 9:16 & 16:9 3D scenes.
 * Smoothly moves camera position and lookAt target every frame with natural breathing.
 */
export const CinemaCameraRig: React.FC<CinemaCameraRigProps> = ({
  motion = 'dolly_in',
  baseDistance = 8.4,
  baseHeight = 1.85,
  targetY = 1.28,
  shakeAtSec = 2.35,
}) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const prog = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  useEffect(() => {
    let x = 0;
    let y = baseHeight;
    let z = baseDistance;
    let tx = 0;
    let ty = targetY;

    // Subtle organic handheld breathing (very gentle, real cinema feel)
    const breatheX = Math.sin(t * 0.85) * 0.04;
    const breatheY = Math.cos(t * 1.15) * 0.03;

    if (motion === 'dolly_in') {
      z = interpolate(prog, [0, 1], [baseDistance + 0.55, baseDistance - 0.65]);
      x = interpolate(prog, [0, 1], [-0.22, 0.22]) + breatheX;
      y = baseHeight + breatheY;
    } else if (motion === 'dolly_out') {
      z = interpolate(prog, [0, 1], [baseDistance - 0.55, baseDistance + 0.6]);
      x = interpolate(prog, [0, 1], [0.22, -0.22]) + breatheX;
      y = baseHeight + breatheY;
    } else if (motion === 'orbit_slow') {
      const ang = interpolate(prog, [0, 1], [-0.26, 0.26]);
      x = Math.sin(ang) * baseDistance;
      z = Math.cos(ang) * baseDistance;
      y = baseHeight + Math.sin(prog * Math.PI) * 0.14 + breatheY;
    } else if (motion === 'pan_right') {
      x = interpolate(prog, [0, 1], [-0.75, 0.75]);
      tx = interpolate(prog, [0, 1], [-0.18, 0.18]);
      z = baseDistance - 0.15;
      y = baseHeight + breatheY;
    } else if (motion === 'pan_left') {
      x = interpolate(prog, [0, 1], [0.75, -0.75]);
      tx = interpolate(prog, [0, 1], [0.18, -0.18]);
      z = baseDistance - 0.15;
      y = baseHeight + breatheY;
    } else if (motion === 'hero_rise') {
      y = interpolate(prog, [0, 1], [baseHeight - 0.35, baseHeight + 0.25]);
      z = interpolate(prog, [0, 1], [baseDistance + 0.3, baseDistance - 0.5]);
      x = Math.sin(prog * Math.PI) * 0.35;
      ty = targetY + 0.05;
    } else if (motion === 'comedy_shake') {
      z = interpolate(prog, [0, 1], [baseDistance + 0.4, baseDistance - 0.5]);
      const decay =
        t >= shakeAtSec && t <= shakeAtSec + 0.65
          ? Math.pow(1 - (t - shakeAtSec) / 0.65, 1.5)
          : 0;
      x = decay * Math.sin(t * 58) * 0.2 + breatheX;
      y = baseHeight + decay * Math.cos(t * 72) * 0.14 + breatheY;
    }

    camera.position.set(x, y, z);
    camera.lookAt(tx, ty, 0);
  }, [camera, motion, baseDistance, baseHeight, targetY, shakeAtSec, t, prog]);

  return null;
};
