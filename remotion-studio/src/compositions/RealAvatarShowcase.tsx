import React, { useEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { ContactShadows } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { GLBCharacter3D } from '../components/3d/GLBCharacter3D';
import { BanglaPillBadge, BanglaTitlePlate } from '../components/ui/BanglaOverlays';

const CameraRig: React.FC<{ pos: [number, number, number]; target: [number, number, number] }> = ({
  pos,
  target,
}) => {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
  }, [camera, pos, target]);
  return null;
};

/**
 * Real 3D Rigged Human & Expressive Robot Showcase (10s, 1080x1920, 30fps).
 * Demonstrates loading true textured photorealistic GLB/GLTF 3D human characters
 * (Avaturn / MakeHuman-MPFB / Mixamo / Blender) with frame-perfect Remotion animation,
 * ARKit facial expressions (smile & blink), and bright 3-point cinema studio lighting.
 */
export const RealAvatarShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const camAngle = interpolate(frame, [0, durationInFrames], [-0.22, 0.22]);
  const camX = Math.sin(camAngle) * 7.8;
  const camZ = Math.cos(camAngle) * 7.8;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 35%, #234770 0%, #111c32 65%, #080d18 100%)',
      }}
    >
      <ThreeCanvas width={width} height={height} shadows camera={{ position: [camX, 1.85, camZ], fov: 40 }}>
        <CameraRig pos={[camX, 1.85, camZ]} target={[0, 1.22, 0]} />

        {/* Bright 3-Point Cinema Studio Lighting so 3D human faces & skin glow naturally */}
        <ambientLight intensity={0.85} color="#eef6ff" />
        <hemisphereLight args={['#dff0ff', '#28364e', 1.15]} />
        <directionalLight
          castShadow
          position={[3.5, 5.5, 6.5]}
          intensity={2.4}
          color="#fff6e6"
          shadow-mapSize={[1024, 1024]}
        />
        {/* Teal & Gold Studio Rim Lights */}
        <directionalLight position={[-5.0, 3.8, -3.0]} intensity={1.8} color="#22d3ee" />
        <directionalLight position={[4.5, 2.8, -3.5]} intensity={1.4} color="#fbbf24" />

        {/* Glowing Studio Podium Stage */}
        <mesh receiveShadow position={[0, -0.06, 0]}>
          <cylinderGeometry args={[2.25, 2.45, 0.12, 48]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.06, 2.18, 64]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Photorealistic 3D Human Character (Avaturn GLB) smiling & greeting */}
        <GLBCharacter3D
          modelPath="models/avaturn.glb"
          pose="idle"
          expression="warm"
          position={[-0.88, 0, 0.15]}
          rotation={[0, 0.24, 0]}
          scale={1.06}
        />

        {/* Realistic 3D Human Character (Brunette GLB) smiling & blinking in center */}
        <GLBCharacter3D
          modelPath="models/brunette.glb"
          pose="idle"
          expression="smile"
          position={[0.02, 0, -0.15]}
          rotation={[0, 0.04, 0]}
          scale={1.08}
          phase={1.1}
        />

        {/* Real Rigged Expressive 3D Robot (RobotExpressive.glb) waving alongside */}
        <GLBCharacter3D
          modelPath="models/RobotExpressive.glb"
          animation="Wave"
          speed={1.0}
          position={[1.05, 0, 0.12]}
          rotation={[0, -0.35, 0]}
          scale={0.35}
        />

        <ContactShadows position={[0, 0.012, 0]} opacity={0.62} scale={6.0} blur={2.0} far={3} />
      </ThreeCanvas>

      <BanglaTitlePlate text="রিয়েল ৩ডি ক্যারেক্টার স্টুডিও" gradient={['#0ea5e9', '#1d4ed8']} />
      <BanglaPillBadge
        text="রিমোশন + থ্রি.জেএস সিনেমা কোয়ালিটি"
        top={1520}
        startFrame={15}
        bg="linear-gradient(135deg, #0e845e, #065f46)"
      />
    </AbsoluteFill>
  );
};
