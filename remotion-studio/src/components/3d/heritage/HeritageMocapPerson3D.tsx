import React from 'react';
import { FacialExpression, GLBCharacter3D } from '../GLBCharacter3D';
import { MocapClip } from '../mocapLibrary';

export type HeritageMocapRole =
  | 'male_citizen'
  | 'female_presenter'
  | 'female_student'
  | 'female_street'
  | 'soldier';

const ROLE_CONFIG: Record<HeritageMocapRole, { modelPath: string; baseScale: number }> = {
  male_citizen: { modelPath: 'models/avatarsdk.glb', baseScale: 1.0 },
  female_presenter: { modelPath: 'models/avaturn.glb', baseScale: 1.0 },
  female_student: { modelPath: 'models/brunette.glb', baseScale: 1.02 },
  female_street: { modelPath: 'models/Michelle.glb', baseScale: 1.04 },
  soldier: { modelPath: 'models/Soldier.glb', baseScale: 1.0 },
};

export interface HeritageMocapPerson3DProps {
  role?: HeritageMocapRole;
  position: [number, number, number];
  rotationY?: number;
  /** Real motion-capture clip from public/animations/ (e.g., 'walk', 'talk_explain', 'idle', 'express_wave') */
  mocap?: MocapClip;
  expression?: FacialExpression;
  shirtColor?: string;
  speed?: number;
  phase?: number;
  scale?: number;
  lockRootXZ?: boolean;
}

/**
 * Photorealistic Rigged GLB Human with Real Mixamo Motion-Capture Animations for Heritage Hero Close-Ups!
 *
 * NOTE for render scripts: When a composition uses `HeritageMocapPerson3D`, mount a lightweight
 * public dir exposing `models/` & `animations/` (from `remotion-studio/public/`) instead of `_empty_public`.
 */
export const HeritageMocapPerson3D: React.FC<HeritageMocapPerson3DProps> = ({
  role = 'male_citizen',
  position,
  rotationY = 0,
  mocap = 'idle_relaxed',
  expression = 'warm',
  shirtColor,
  speed = 1.0,
  phase = 0,
  scale = 1.0,
  lockRootXZ = true,
}) => {
  const cfg = ROLE_CONFIG[role];
  return (
    <GLBCharacter3D
      modelPath={cfg.modelPath}
      mocap={mocap}
      expression={expression}
      autoBlink
      lockRootXZ={lockRootXZ}
      shirtColor={shirtColor}
      speed={speed}
      phase={phase}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={cfg.baseScale * scale}
    />
  );
};
