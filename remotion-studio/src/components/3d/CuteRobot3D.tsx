import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';

export type RobotMood3D = 'eating' | 'spicy_cry' | 'sad' | 'smile_love';

export interface CuteRobot3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  mood?: RobotMood3D;
}

/** Generate crisp glowing LED visor texture matching the robot's emotional mood */
function createVisorTexture(mood: RobotMood3D): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d')!;

  // Glossy dark OLED screen base
  ctx.fillStyle = '#0d1624';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle scanlines
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 512, 2);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mood === 'eating') {
    // Big sparkling cyan Pixar eyes + cute 'o' mouth
    for (const ex of [165, 347]) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#38f2ff';
      ctx.beginPath();
      ctx.ellipse(ex, 118, 36, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 12, 100, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff9a6c';
    ctx.beginPath();
    ctx.ellipse(256, 194, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'spicy_cry') {
    // Glowing red spicy cheeks + "> <" crying eyes + wide shouting mouth
    for (const cx of [105, 407]) {
      ctx.fillStyle = 'rgba(255, 62, 62, 0.72)';
      ctx.beginPath();
      ctx.arc(cx, 162, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#7ee8ff';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 18;
    // Left >
    ctx.beginPath();
    ctx.moveTo(135, 86);
    ctx.lineTo(192, 118);
    ctx.lineTo(135, 150);
    ctx.stroke();
    // Right <
    ctx.beginPath();
    ctx.moveTo(377, 86);
    ctx.lineTo(320, 118);
    ctx.lineTo(377, 150);
    ctx.stroke();
    // Watery tear puddles
    ctx.fillStyle = '#60d5ff';
    ctx.beginPath();
    ctx.ellipse(165, 162, 34, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(347, 162, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Fiery open mouth
    ctx.shadowColor = '#ff3b3b';
    ctx.fillStyle = '#ff4d4d';
    ctx.beginPath();
    ctx.ellipse(256, 195, 42, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(256, 208, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'sad') {
    // Sad droopy watery blue eyes + tiny frown
    for (const ex of [165, 347]) {
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.ellipse(ex, 128, 30, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 9, 115, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(256, 212, 34, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else {
    // Joyful glowing "^ ^" smiling eyes + rosy pink cheeks + big warm smile!
    for (const cx of [108, 404]) {
      ctx.fillStyle = 'rgba(255, 118, 168, 0.65)';
      ctx.beginPath();
      ctx.arc(cx, 158, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#5efce8';
    ctx.shadowColor = '#2dd4bf';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 18;
    for (const ex of [165, 347]) {
      ctx.beginPath();
      ctx.arc(ex, 134, 36, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = '#facc15';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 168, 44, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glossy Pixar/Wall-E style 3D PBR Cute Robot with clearcoat ceramic shell,
 * metallic joints, glowing curved OLED face visor, 3D tears, 3D ear steam, and glowing chest heart.
 */
export const CuteRobot3D: React.FC<CuteRobot3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  mood = 'eating',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const visorTex = useMemo(() => createVisorTexture(mood), [mood]);

  const shellColor = mood === 'spicy_cry' ? '#ffd0c7' : '#f4f8fc';
  const accentColor =
    mood === 'spicy_cry' ? '#f43f5e' : mood === 'smile_love' ? '#f472b6' : '#14b8a6';

  const bounce =
    mood === 'spicy_cry'
      ? Math.abs(Math.sin(t * 11)) * 0.18
      : mood === 'smile_love'
      ? Math.sin(t * 3.5) * 0.06
      : Math.sin(t * 2.2) * 0.03;

  const headShakeY = mood === 'spicy_cry' ? Math.sin(t * 22) * 0.14 : Math.sin(t * 1.2) * 0.06;
  const armRaise = mood === 'spicy_cry' ? -2.2 + Math.sin(t * 16) * 0.35 : mood === 'smile_love' ? -0.9 : -0.45;

  return (
    <group
      position={[position[0], position[1] + bounce, position[2]]}
      rotation={rotation}
      scale={[scale, scale, scale]}
    >
      {/* ROUNDED BOOTS / FEET */}
      {[-0.22, 0.22].map((lx, idx) => (
        <group key={idx} position={[lx, 0.14, 0]}>
          <mesh castShadow receiveShadow>
            <capsuleGeometry args={[0.10, 0.12, 10, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh castShadow position={[0, -0.06, 0.06]} scale={[1.1, 0.7, 1.4]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshPhysicalMaterial color={accentColor} clearcoat={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* GLOSSY CERAMIC CHUBBY TORSO */}
      <group position={[0, 0.68, 0]}>
        <mesh castShadow receiveShadow scale={[1.05, 1.0, 0.88]}>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshPhysicalMaterial
            color={shellColor}
            clearcoat={1.0}
            clearcoatRoughness={0.12}
            roughness={0.18}
            metalness={0.08}
          />
        </mesh>

        {/* Glowing Chest Screen / Heart Reactor */}
        <mesh position={[0, 0.02, 0.35]}>
          <boxGeometry args={[0.30, 0.22, 0.05]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.02, 0.382]}>
          <sphereGeometry args={[mood === 'smile_love' ? 0.075 : 0.055, 18, 18]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={mood === 'smile_love' ? 2.2 : 1.4}
          />
        </mesh>

        {/* ARTICULATED 3D ARMS */}
        {[-1, 1].map((sx) => (
          <group
            key={sx}
            position={[sx * 0.45, 0.12, 0]}
            rotation={[armRaise, 0, sx * (mood === 'spicy_cry' ? -0.45 : -0.22)]}
          >
            <mesh castShadow>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.25} />
            </mesh>
            <mesh castShadow position={[0, -0.22, 0]}>
              <capsuleGeometry args={[0.075, 0.28, 10, 16]} />
              <meshPhysicalMaterial color={shellColor} clearcoat={0.9} roughness={0.2} />
            </mesh>
            <mesh castShadow position={[0, -0.42, 0]}>
              <sphereGeometry args={[0.085, 16, 16]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* NECK RING */}
        <mesh castShadow position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 0.14, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.25} />
        </mesh>

        {/* BIG CUTE 3D ROUNDED HEAD + CURVED OLED VISOR */}
        <group position={[0, 0.86, 0]} rotation={[0, headShakeY, 0]}>
          {/* Ceramic outer helmet */}
          <mesh castShadow receiveShadow scale={[1.25, 0.92, 0.96]}>
            <sphereGeometry args={[0.45, 32, 32]} />
            <meshPhysicalMaterial
              color={shellColor}
              clearcoat={1.0}
              clearcoatRoughness={0.1}
              roughness={0.16}
            />
          </mesh>

          {/* Metallic visor bezel + Curved OLED Visor Screen sitting cleanly in front of helmet */}
          <mesh position={[0, 0, 0.415]}>
            <boxGeometry args={[0.80, 0.45, 0.05]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.445]}>
            <planeGeometry args={[0.74, 0.39]} />
            <meshBasicMaterial map={visorTex} toneMapped={false} />
          </mesh>

          {/* Cute Ear Pods */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} castShadow position={[sx * 0.57, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, 0.10, 20]} />
              <meshPhysicalMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={mood === 'spicy_cry' ? 0.6 : 0.2}
                clearcoat={0.9}
                roughness={0.2}
              />
            </mesh>
          ))}

          {/* Spring Antenna + Glowing Orb */}
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.022, 0.028, 0.22, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.075, 18, 18]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={1.8}
            />
          </mesh>

          {/* 3D Animated Steam Puffs & Comic Tears during Spicy Cry! */}
          {mood === 'spicy_cry' &&
            [0, 1, 2].map((k) => {
              const s = (t * 1.1 + k * 0.33) % 1.0;
              return (
                <React.Fragment key={k}>
                  {[-1, 1].map((dir) => (
                    <React.Fragment key={dir}>
                      {/* 3D White Steam Sphere puffing from ears */}
                      <mesh position={[dir * (0.68 + s * 0.55), 0.08 + s * 0.48, 0]}>
                        <sphereGeometry args={[0.08 + s * 0.14, 14, 14]} />
                        <meshStandardMaterial
                          color="#ffffff"
                          transparent
                          opacity={Math.sin(Math.PI * s) * 0.78}
                          roughness={1}
                        />
                      </mesh>
                      {/* 3D Glossy Blue Tear Drops arcing out */}
                      <mesh
                        position={[
                          dir * (0.28 + s * 0.65),
                          -0.05 + Math.sin(Math.PI * s) * 0.22 - s * s * 0.55,
                          0.42,
                        ]}
                      >
                        <sphereGeometry args={[0.055, 14, 14]} />
                        <meshPhysicalMaterial
                          color="#38bdf8"
                          emissive="#0ea5e9"
                          emissiveIntensity={0.4}
                          clearcoat={1}
                          roughness={0.05}
                        />
                      </mesh>
                    </React.Fragment>
                  ))}
                </React.Fragment>
              );
            })}
        </group>
      </group>
    </group>
  );
};
