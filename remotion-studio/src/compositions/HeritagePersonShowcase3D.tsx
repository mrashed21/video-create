import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ERA_MOODS,
  HeritagePerson3D,
  HeritageSkyAndLights,
} from '../components/3d/heritage/HeritageProps3D';

const ShowcaseCam: React.FC<{ sceneIdx: number; localT: number }> = ({ sceneIdx, localT }) => {
  const { camera } = useThree();
  if (sceneIdx === 0) {
    // Outfits Lineup Close-Up Orbit
    const ang = -0.35 + (localT / 4) * 0.7;
    camera.position.set(Math.sin(ang) * 4.6, 1.55, Math.cos(ang) * 4.6);
    camera.lookAt(0, 1.0, 0);
  } else if (sceneIdx === 1) {
    // Side-Profile Biomechanical Walk Gait Inspection (knees, ankles, elbows, counter-rotation!)
    camera.position.set(-0.2, 1.25, 3.6);
    camera.lookAt(0, 0.95, 0);
  } else {
    // Expressive Actions: Talk, Handshake, Work, Wave, Sit
    const ang = -0.25 + (localT / 4) * 0.5;
    camera.position.set(Math.sin(ang) * 4.9, 1.65, Math.cos(ang) * 4.9);
    camera.lookAt(0, 1.0, 0);
  }
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 42;
    camera.updateProjectionMatrix();
  }
  return null;
};

/**
 * 12-Second (360-frame @ 30fps) Heritage 3D Person Realism & Movement Verification Showcase:
 *  - 0..4s: Outfits Lineup (Panjabi+Tupi, Bangladeshi Sari, Diplomatic Suit, Worker+Helmet, Rural Lungi+Turban)
 *  - 4..8s: Side-Angle Biomechanical Walking Gait Cycle (showing knee flexion, heel/toe ankle pitch, elbow swing!)
 *  - 8..12s: Expressive Lifelike Actions (Talking, Handshake, Working, Waving, Seated)
 */
export const HeritagePersonShowcase3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const sceneIdx = Math.min(2, Math.floor(t / 4));
  const localT = t - sceneIdx * 4;

  const titles = [
    '১. বাংলাদেশের পোশাক ও বাস্তবসম্মত অবয়ব',
    '২. স্বাভাবিক হাঁটার ভঙ্গি (হাঁটু, গোড়ালি ও কনুই)',
    '৩. জীবন্ত অঙ্গভঙ্গি (কথা, করমর্দন, কাজ, বসা)',
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#16202e' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: 42, near: 0.1, far: 160, position: [0, 1.6, 4.8] }}
      >
        <ShowcaseCam sceneIdx={sceneIdx} localT={localT} />
        <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={t} shadowRadius={10} />

        {/* Clean Studio Courtyard Floor */}
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>

        {sceneIdx === 0 && (
          <group>
            {/* Panjabi + Tupi */}
            <HeritagePerson3D
              position={[-1.45, 0, 0.25]}
              rotationY={0.2}
              outfit="panjabi"
              shirtColor="#f5efe2"
              lowerColor="#e5dfd0"
              hat="tupi"
              action="idle"
              t={t}
              phase={0.1}
            />
            {/* Female Bangladeshi Sari */}
            <HeritagePerson3D
              position={[-0.72, 0, 0.05]}
              rotationY={0.1}
              outfit="sari"
              gender="female"
              shirtColor="#be123c"
              lowerColor="#0f766e"
              accentColor="#facc15"
              action="wave"
              t={t}
              phase={0.4}
            />
            {/* Diplomatic Suit */}
            <HeritagePerson3D
              position={[0.0, 0, -0.1]}
              rotationY={0}
              outfit="suit"
              shirtColor="#1e293b"
              lowerColor="#0f172a"
              accentColor="#dc2626"
              action="talk"
              t={t}
              phase={0.8}
            />
            {/* Nuclear / Construction Engineer with Reflective Vest & Helmet */}
            <HeritagePerson3D
              position={[0.72, 0, 0.05]}
              rotationY={-0.12}
              outfit="worker"
              shirtColor="#f97316"
              lowerColor="#1e3a5f"
              hat="helmet"
              action="work"
              t={t}
              phase={1.3}
            />
            {/* Rural Lungi + Turban */}
            <HeritagePerson3D
              position={[1.45, 0, 0.25]}
              rotationY={-0.22}
              outfit="lungi"
              shirtColor="#ebe5d5"
              lowerColor="#1d4ed8"
              accentColor="#f8fafc"
              hat="turban"
              action="idle"
              t={t}
              phase={1.9}
            />
          </group>
        )}

        {sceneIdx === 1 && (
          <group>
            {/* Three side-profile walkers staggered in gait phase to verify bent knees, ankle flex & bent elbows */}
            <HeritagePerson3D
              position={[-1.05, 0, 0.1]}
              rotationY={Math.PI / 2}
              outfit="panjabi"
              shirtColor="#f4efe4"
              lowerColor="#475569"
              hat="tupi"
              action="walk"
              t={t}
              phase={0.0}
            />
            <HeritagePerson3D
              position={[0.0, 0, 0.1]}
              rotationY={Math.PI / 2}
              outfit="casual"
              shirtColor="#2563eb"
              lowerColor="#1e293b"
              action="walk"
              t={t}
              phase={0.45}
            />
            <HeritagePerson3D
              position={[1.05, 0, 0.1]}
              rotationY={Math.PI / 2}
              outfit="worker"
              shirtColor="#f97316"
              lowerColor="#1e3a5f"
              hat="helmet"
              action="carry"
              carryingBricks
              walking
              t={t}
              phase={0.9}
            />
          </group>
        )}

        {sceneIdx === 2 && (
          <group>
            {/* Pair Shaking Hands */}
            <HeritagePerson3D
              position={[-1.25, 0, 0.2]}
              rotationY={Math.PI / 2 - 0.15}
              outfit="suit"
              shirtColor="#0f172a"
              lowerColor="#0f172a"
              accentColor="#22c55e"
              action="handshake"
              t={t}
            />
            <HeritagePerson3D
              position={[-0.45, 0, 0.2]}
              rotationY={-Math.PI / 2 + 0.15}
              outfit="suit"
              shirtColor="#334155"
              lowerColor="#1e293b"
              accentColor="#38bdf8"
              action="handshake"
              t={t}
              phase={0.3}
            />
            {/* Talking Woman in Sari */}
            <HeritagePerson3D
              position={[0.45, 0, 0.1]}
              rotationY={-0.15}
              outfit="sari"
              gender="female"
              shirtColor="#9f1239"
              lowerColor="#1d4ed8"
              action="talk"
              t={t}
              phase={0.6}
            />
            {/* Seated Commuter on Bench */}
            <mesh castShadow receiveShadow position={[1.3, 0.25, 0.15]}>
              <boxGeometry args={[0.7, 0.5, 0.45]} />
              <meshStandardMaterial color="#78350f" roughness={0.75} />
            </mesh>
            <HeritagePerson3D
              position={[1.3, 0, 0.18]}
              rotationY={-0.25}
              outfit="casual"
              shirtColor="#0d9488"
              lowerColor="#1e293b"
              action="sit"
              t={t}
              phase={1.1}
            />
          </group>
        )}
      </ThreeCanvas>

      {/* Clean Top Caption */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 40,
          right: 40,
          textAlign: 'center',
          fontFamily: "'Hind Siliguri', sans-serif",
          fontSize: 44,
          fontWeight: 700,
          color: '#FFD84A',
          textShadow: '0 4px 16px rgba(0,0,0,0.85)',
        }}
      >
        {titles[sceneIdx]}
      </div>
    </AbsoluteFill>
  );
};
