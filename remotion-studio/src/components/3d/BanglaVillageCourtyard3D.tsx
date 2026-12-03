import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Helper to create crisp procedural CanvasTextures once per mount.
 */
function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat: [number, number] = [1, 1]
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Lush continuous arching 3D banana frond built via hierarchical nested segments (zero gaps!).
 */
const BananaLeafSeg: React.FC<{
  index: number;
  total: number;
  segLen: number;
  leafTex: THREE.CanvasTexture;
}> = ({ index, total, segLen, leafTex }) => {
  if (index >= total) return null;
  const frac = index / total;
  const width = Math.sin(Math.min(1, (index + 0.55) / total) * Math.PI) * 0.44 + 0.14;
  return (
    <group position={[0, 0, index === 0 ? 0 : segLen * 0.96]} rotation={[0.14 + frac * 0.06, 0, 0]}>
      <mesh position={[0, 0.014, segLen * 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.017 * (1 - frac * 0.45), 0.022 * (1 - frac * 0.35), segLen * 1.06, 6]} />
        <meshStandardMaterial color="#4a8c32" roughness={0.5} />
      </mesh>
      <mesh position={[-width * 0.46, -0.016, segLen * 0.5]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[width * 0.96, 0.014, segLen * 1.08]} />
        <meshStandardMaterial map={leafTex} roughness={0.42} metalness={0.04} />
      </mesh>
      <mesh position={[width * 0.46, -0.016, segLen * 0.5]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[width * 0.96, 0.014, segLen * 1.08]} />
        <meshStandardMaterial map={leafTex} roughness={0.42} metalness={0.04} />
      </mesh>
      <BananaLeafSeg index={index + 1} total={total} segLen={segLen} leafTex={leafTex} />
    </group>
  );
};

const BananaLeaf3D: React.FC<{
  angleY: number;
  pitch: number;
  length: number;
  swayPhase: number;
  leafTex: THREE.CanvasTexture;
}> = ({ angleY, pitch, length, swayPhase, leafTex }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sway = Math.sin(t * 1.35 + swayPhase) * 0.04;
  const segs = 5;
  const segLen = length / segs;

  return (
    <group rotation={[0, angleY, 0]}>
      <group rotation={[pitch + sway, 0, sway * 0.35]}>
        <BananaLeafSeg index={0} total={segs} segLen={segLen} leafTex={leafTex} />
      </group>
    </group>
  );
};

const BananaTree3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed?: number;
  leafTex: THREE.CanvasTexture;
}> = ({ position, scale = 1, seed = 0, leafTex }) => {
  const fronds = [
    { angleY: 0.2 + seed, pitch: -0.58, len: 1.75, ph: 0.2 },
    { angleY: 1.05 + seed, pitch: -0.45, len: 1.85, ph: 1.1 },
    { angleY: 1.95 + seed, pitch: -0.62, len: 1.7, ph: 2.0 },
    { angleY: 2.85 + seed, pitch: -0.42, len: 1.8, ph: 2.9 },
    { angleY: 3.75 + seed, pitch: -0.55, len: 1.75, ph: 3.7 },
    { angleY: 4.65 + seed, pitch: -0.38, len: 1.85, ph: 4.6 },
    { angleY: 5.5 + seed, pitch: -0.68, len: 1.55, ph: 5.4 },
    { angleY: 0.65 + seed, pitch: -0.82, len: 1.35, ph: 0.9 },
    { angleY: 2.4 + seed, pitch: -0.85, len: 1.3, ph: 2.5 },
  ];

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Organic tapered green banana pseudostem */}
      <mesh castShadow receiveShadow position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.14, 0.23, 2.15, 14]} />
        <meshStandardMaterial color="#588537" roughness={0.78} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.02, 2.25, 0.01]} rotation={[0.04, 0, -0.04]}>
        <cylinderGeometry args={[0.10, 0.145, 0.65, 12]} />
        <meshStandardMaterial color="#679b3e" roughness={0.72} />
      </mesh>
      {/* Hanging cluster of green village bananas & maroon mocha flower */}
      <group position={[0.28, 1.95, 0.22]} rotation={[0.18, 0.4, -0.22]}>
        {[0, 1, 2].map((row) =>
          [-1, 0, 1].map((col) => (
            <mesh key={`${row}-${col}`} castShadow position={[col * 0.06, -row * 0.11, 0.05]} rotation={[0.35, 0, col * 0.2]}>
              <capsuleGeometry args={[0.025, 0.11, 6, 8]} />
              <meshStandardMaterial color="#7cb342" roughness={0.45} />
            </mesh>
          ))
        )}
        {/* Maroon banana blossom (mocha) */}
        <mesh castShadow position={[0, -0.44, 0.04]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.065, 0.20, 10]} />
          <meshStandardMaterial color="#6e1d35" roughness={0.55} />
        </mesh>
      </group>
      {/* Crown of swaying fronds */}
      <group position={[0.03, 2.45, 0.02]}>
        {fronds.map((f, idx) => (
          <BananaLeaf3D
            key={idx}
            angleY={f.angleY}
            pitch={f.pitch}
            length={f.len}
            swayPhase={f.ph + seed}
            leafTex={leafTex}
          />
        ))}
      </group>
    </group>
  );
};

export interface BanglaVillageCourtyard3DProps {
  /** Emphasizes warm TV glow inside doorway (e.g. Scene 1 & Scene 6) */
  tvBright?: boolean;
}

/**
 * Pixar-style golden-afternoon Bangladeshi village home courtyard:
 * corrugated tin-roof house with open doorway & glowing old black CRT TV inside,
 * woven bamboo fence, swaying banana trees, patterned reed mat (madur),
 * wooden chouki, distant green paddy fields, golden sunbeams & drifting dust motes.
 */
export const BanglaVillageCourtyard3D: React.FC<BanglaVillageCourtyard3DProps> = ({
  tvBright = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Procedural high-res Pixar-warm CanvasTextures
  const textures = useMemo(() => {
    // 1. Swept warm golden village courtyard earth
    const groundTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.72);
      grad.addColorStop(0, '#d8ad78');
      grad.addColorStop(0.65, '#c69761');
      grad.addColorStop(1, '#a97b49');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Subtle swept earth texture strokes
      ctx.strokeStyle = 'rgba(130, 86, 42, 0.14)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 180; i++) {
        const x = (i * 73) % w;
        const y = (i * 139) % h;
        ctx.beginPath();
        ctx.arc(x, y, 22 + (i % 28), 0.2, 1.5);
        ctx.stroke();
      }
      for (let i = 0; i < 650; i++) {
        const x = (i * 97 + 13) % w;
        const y = (i * 61 + 29) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,230,185,0.16)' : 'rgba(105,68,32,0.14)';
        ctx.fillRect(x, y, 3, 3);
      }
    }, [3, 3]);

    // 2. Traditional Bangladeshi woven reed mat (Madur / Shital Pati)
    const matTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e7c582';
      ctx.fillRect(0, 0, w, h);
      // Fine woven horizontal reeds
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = y % 12 === 0 ? '#dfb568' : '#edd093';
        ctx.fillRect(0, y, w, 4);
      }
      // Vertical weave threads
      for (let x = 0; x < w; x += 18) {
        ctx.fillStyle = 'rgba(155, 102, 42, 0.22)';
        ctx.fillRect(x, 0, 2, h);
      }
      // Classic crimson & terracotta woven decorative borders
      const drawBorder = (yPos: number) => {
        ctx.fillStyle = '#b9312a';
        ctx.fillRect(0, yPos, w, 26);
        ctx.fillStyle = '#f5d27a';
        for (let x = 8; x < w; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, yPos + 4);
          ctx.lineTo(x + 10, yPos + 13);
          ctx.lineTo(x, yPos + 22);
          ctx.lineTo(x - 10, yPos + 13);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#1f6f50';
        ctx.fillRect(0, yPos - 7, w, 5);
        ctx.fillRect(0, yPos + 28, w, 5);
      };
      drawBorder(30);
      drawBorder(h - 56);
      // Center traditional geometric diamond motif
      ctx.strokeStyle = 'rgba(185, 49, 42, 0.55)';
      ctx.lineWidth = 4;
      for (let x = 64; x < w; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, h * 0.5 - 32);
        ctx.lineTo(x + 32, h * 0.5);
        ctx.lineTo(x, h * 0.5 + 32);
        ctx.lineTo(x - 32, h * 0.5);
        ctx.closePath();
        ctx.stroke();
      }
    });

    // 3. Corrugated tin roof (টিনের চাল)
    const tinTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      for (let x = 0; x < w; x += 16) {
        const g = ctx.createLinearGradient(x, 0, x + 16, 0);
        g.addColorStop(0, '#788490');
        g.addColorStop(0.35, '#bcc8d4');
        g.addColorStop(0.55, '#dfe7ef');
        g.addColorStop(0.85, '#8c97a3');
        g.addColorStop(1, '#68737e');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 16, h);
      }
      // Subtle warm golden rust/weathering patina
      for (let i = 0; i < 36; i++) {
        const rx = (i * 89) % w;
        const ry = (i * 127) % h;
        const rg = ctx.createRadialGradient(rx, ry, 4, rx, ry, 48);
        rg.addColorStop(0, 'rgba(160, 88, 42, 0.24)');
        rg.addColorStop(1, 'rgba(160, 88, 42, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(rx - 50, ry - 50, 100, 100);
      }
    }, [2.5, 1]);

    // 4. Woven bamboo fence (বাঁশের বেড়া)
    const bambooTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#9c7542';
      ctx.fillRect(0, 0, w, h);
      const step = 24;
      for (let y = -h; y < h * 2; y += step) {
        ctx.strokeStyle = '#d8b06c';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + w);
        ctx.stroke();

        ctx.strokeStyle = '#c09352';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(w, y);
        ctx.lineTo(0, y + w);
        ctx.stroke();
      }
      // Subtle dark weave shadows
      ctx.strokeStyle = 'rgba(72, 46, 18, 0.25)';
      ctx.lineWidth = 2;
      for (let y = -h; y < h * 2; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y + 6);
        ctx.lineTo(w, y + w + 6);
        ctx.stroke();
      }
    }, [3, 1.5]);

    // 5. Lush sunlit banana leaf
    const leafTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#3a862c');
      grad.addColorStop(0.5, '#59a938');
      grad.addColorStop(1, '#367c29');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(182, 232, 118, 0.34)';
      ctx.lineWidth = 3;
      for (let y = 0; y < h; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + 10);
        ctx.stroke();
      }
    });

    // 6. Warm village house wall (cream-ochre tin/mud plaster)
    const wallTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#f4dfb8');
      grad.addColorStop(0.75, '#e8cb9a');
      grad.addColorStop(1, '#c99f6a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,230,0.14)' : 'rgba(130,90,45,0.10)';
        ctx.fillRect((i * 53) % w, (i * 89) % h, 6, 4);
      }
    });

    return { groundTex, matTex, tinTex, bambooTex, leafTex, wallTex };
  }, []);

  // Deterministic floating golden afternoon dust motes
  const dustMotes = useMemo(
    () =>
      Array.from({ length: 42 }).map((_, i) => ({
        x: ((i * 1.73) % 5.6) - 2.8,
        y: 0.45 + ((i * 0.91) % 3.1),
        z: -1.8 + ((i * 1.13) % 3.4),
        r: 0.015 + (i % 4) * 0.006,
        speed: 0.45 + (i % 5) * 0.16,
        phase: i * 0.77,
      })),
    []
  );

  // Subtle animated TV screen shimmer color
  const tvFlicker = 0.82 + Math.sin(t * 7.5) * 0.12 + Math.cos(t * 13.0) * 0.06;

  return (
    <group>
      {/* GOLDEN AFTERNOON ATMOSPHERIC FOG */}
      <fog attach="fog" args={['#f8d39a', 11, 28]} />

      {/* PIXAR GOLDEN-HOUR 3-POINT + SKY LIGHTING */}
      <hemisphereLight args={['#ffe8bd', '#7a5230', 1.15]} />
      {/* Warm golden afternoon key sun from upper-left-front */}
      <directionalLight
        position={[-5.5, 7.2, 5.0]}
        intensity={2.45}
        color="#ffd089"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0006}
      />
      {/* Warm sunset rim backlight for Pixar hair/beard glow */}
      <directionalLight position={[4.5, 4.2, -5.5]} intensity={1.35} color="#ffaa5c" />
      {/* Soft warm bounce fill on characters' faces */}
      <pointLight position={[0.2, 1.8, 3.2]} intensity={0.75} distance={9} color="#ffe3bc" />

      {/* LOW GOLDEN AFTERNOON SUN GLOW IN BACKGROUND SKY */}
      <mesh position={[-3.2, 5.2, -14.0]}>
        <sphereGeometry args={[1.65, 24, 24]} />
        <meshBasicMaterial color="#fff3c4" />
      </mesh>
      <mesh position={[-3.2, 5.2, -14.2]}>
        <sphereGeometry args={[3.4, 24, 24]} />
        <meshBasicMaterial color="#ffbe63" transparent opacity={0.34} />
      </mesh>

      {/* SOFT PIXAR CLOUDS IN WARM SKY */}
      {[
        [-2.8, 5.6, -11.5, 1.3],
        [2.6, 5.1, -12.0, 1.1],
        [0.1, 6.2, -13.0, 1.4],
      ].map(([cx, cy, cz, cs], idx) => (
        <group key={idx} position={[cx + Math.sin(t * 0.12 + idx) * 0.25, cy, cz]} scale={[cs, cs * 0.55, cs * 0.6]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.9, 16, 16]} />
            <meshBasicMaterial color="#ffebd2" transparent opacity={0.78} />
          </mesh>
          <mesh position={[-0.75, -0.1, 0.1]}>
            <sphereGeometry args={[0.68, 14, 14]} />
            <meshBasicMaterial color="#ffe0ba" transparent opacity={0.74} />
          </mesh>
          <mesh position={[0.78, -0.08, 0.05]}>
            <sphereGeometry args={[0.72, 14, 14]} />
            <meshBasicMaterial color="#ffe5c4" transparent opacity={0.74} />
          </mesh>
        </group>
      ))}

      {/* EARTHEN VILLAGE COURTYARD GROUND */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial map={textures.groundTex} roughness={0.92} />
      </mesh>

      {/* DISTANT SUNLIT GREEN PADDY FIELDS & VILLAGE TREELINE */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -9.8]}>
        <planeGeometry args={[34, 12]} />
        <meshStandardMaterial color="#6ca141" roughness={0.95} />
      </mesh>
      {[
        [-5.2, 1.6, -7.8, 1.7],
        [-2.6, 1.5, -8.5, 1.5],
        [2.8, 1.7, -8.2, 1.6],
        [5.4, 1.6, -7.5, 1.8],
        [0.4, 1.8, -9.6, 1.9],
      ].map(([tx, ty, tz, ts], i) => (
        <group key={i} position={[tx, 0, tz]} scale={[ts, ts, ts]}>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 1.4, 8]} />
            <meshStandardMaterial color="#6b4c32" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <sphereGeometry args={[0.85, 14, 14]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#4d8734' : '#5e9b3a'} roughness={0.85} />
          </mesh>
          <mesh position={[0.45, 1.35, 0.25]}>
            <sphereGeometry args={[0.58, 12, 12]} />
            <meshStandardMaterial color="#68a83e" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* HERO WOVEN REED MAT (মাদুর) IN FOREGROUND COURTYARD */}
      <group position={[0, 0.015, 0.15]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[2.95, 0.028, 1.98]} />
          <meshStandardMaterial map={textures.matTex} roughness={0.84} />
        </mesh>
        {/* Slight rolled mat edge detail */}
        <mesh position={[-1.48, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 1.98, 12]} />
          <meshStandardMaterial color="#c99c55" roughness={0.85} />
        </mesh>
        <mesh position={[1.48, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 1.98, 12]} />
          <meshStandardMaterial color="#c99c55" roughness={0.85} />
        </mesh>
      </group>

      {/* BANGLADESHI TIN-ROOF VILLAGE HOUSE (টিনের ঘর) */}
      <group position={[0.18, 0, -4.15]}>
        {/* Raised traditional mud/brick plinth (ভিটা) */}
        <mesh receiveShadow castShadow position={[0, 0.16, 0.35]}>
          <boxGeometry args={[4.4, 0.32, 2.7]} />
          <meshStandardMaterial color="#b98656" roughness={0.92} />
        </mesh>
        {/* Front plinth step */}
        <mesh receiveShadow castShadow position={[0.78, 0.08, 1.82]}>
          <boxGeometry args={[1.12, 0.16, 0.40]} />
          <meshStandardMaterial color="#aa7749" roughness={0.92} />
        </mesh>

        {/* Main House Walls around open doorway at x=0.78 */}
        <mesh receiveShadow castShadow position={[-0.92, 1.30, 0.15]}>
          <boxGeometry args={[2.32, 1.98, 1.9]} />
          <meshStandardMaterial map={textures.wallTex} roughness={0.85} />
        </mesh>
        <mesh receiveShadow castShadow position={[1.76, 1.30, 0.15]}>
          <boxGeometry args={[0.88, 1.98, 1.9]} />
          <meshStandardMaterial map={textures.wallTex} roughness={0.85} />
        </mesh>
        <mesh receiveShadow castShadow position={[0.78, 2.08, 1.05]}>
          <boxGeometry args={[1.12, 0.44, 0.14]} />
          <meshStandardMaterial map={textures.wallTex} roughness={0.85} />
        </mesh>
        {/* Cozy interior room behind doorway */}
        <mesh position={[0.78, 1.30, -0.72]}>
          <boxGeometry args={[1.25, 1.98, 0.14]} />
          <meshStandardMaterial color="#3c2a21" roughness={0.95} />
        </mesh>
        <mesh position={[0.78, 0.34, 0.15]}>
          <boxGeometry args={[1.25, 0.06, 1.85]} />
          <meshStandardMaterial color="#5c4230" roughness={0.9} />
        </mesh>

        {/* Wooden Door Frame + Open Wooden Door Leaf */}
        <mesh castShadow position={[0.25, 1.12, 1.12]}>
          <boxGeometry args={[0.09, 1.68, 0.12]} />
          <meshStandardMaterial color="#6e4324" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[1.31, 1.12, 1.12]}>
          <boxGeometry args={[0.09, 1.68, 0.12]} />
          <meshStandardMaterial color="#6e4324" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0.78, 1.92, 1.12]}>
          <boxGeometry args={[1.15, 0.09, 0.12]} />
          <meshStandardMaterial color="#6e4324" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0.30, 1.12, 0.78]} rotation={[0, 1.22, 0]}>
          <boxGeometry args={[0.72, 1.62, 0.06]} />
          <meshStandardMaterial color="#7d4c29" roughness={0.75} />
        </mesh>

        {/* OLD BLACK CRT TELEVISION INSIDE THE HOUSE DOORWAY */}
        <group position={[0.78, 0.36, 0.25]} rotation={[0, -0.06, 0]}>
          {/* Wooden TV table */}
          <mesh castShadow position={[0, 0.32, 0]}>
            <boxGeometry args={[0.74, 0.06, 0.46]} />
            <meshStandardMaterial color="#6b3f20" roughness={0.75} />
          </mesh>
          {[[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.16, lz]}>
              <boxGeometry args={[0.06, 0.32, 0.06]} />
              <meshStandardMaterial color="#593218" roughness={0.8} />
            </mesh>
          ))}
          {/* Chunky old black CRT TV cabinet */}
          <mesh castShadow position={[0, 0.62, 0]}>
            <boxGeometry args={[0.62, 0.52, 0.40]} />
            <meshStandardMaterial color="#1f2329" roughness={0.42} metalness={0.22} />
          </mesh>
          {/* Curved glowing CRT screen */}
          <mesh position={[-0.04, 0.64, 0.205]}>
            <boxGeometry args={[0.42, 0.34, 0.02]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive={tvBright ? '#60c8ff' : '#38bdf8'}
              emissiveIntensity={(tvBright ? 1.55 : 0.92) * tvFlicker}
              roughness={0.18}
            />
          </mesh>
          {/* Little colorful cartoon shapes on screen */}
          <mesh position={[-0.10, 0.66, 0.218]}>
            <circleGeometry args={[0.065, 16]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh position={[0.04, 0.58, 0.218]}>
            <planeGeometry args={[0.14, 0.08]} />
            <meshBasicMaterial color="#fb7185" />
          </mesh>
          {/* Old TV rotary dials */}
          <mesh position={[0.23, 0.72, 0.206]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.025, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0.23, 0.61, 0.206]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.025, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Classic rabbit-ear V-antennas */}
          <mesh position={[-0.06, 1.05, 0.02]} rotation={[0, 0, 0.42]}>
            <cylinderGeometry args={[0.008, 0.01, 0.42, 6]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.06, 1.05, 0.02]} rotation={[0, 0, -0.42]}>
            <cylinderGeometry args={[0.008, 0.01, 0.42, 6]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Warm TV glow light inside room */}
          <pointLight
            position={[0, 0.7, 0.55]}
            intensity={(tvBright ? 1.8 : 0.85) * tvFlicker}
            distance={3.2}
            color="#93ddff"
          />
        </group>

        {/* Charming Rustic Village Window with Turquoise Shutters on Left Wall */}
        <group position={[-0.96, 1.30, 1.11]}>
          <mesh>
            <boxGeometry args={[0.84, 0.78, 0.08]} />
            <meshStandardMaterial color="#59351c" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.70, 0.64, 0.06]} />
            <meshStandardMaterial color="#2a1f1b" roughness={0.9} />
          </mesh>
          {[-0.20, 0, 0.20].map((bx, i) => (
            <mesh key={i} position={[bx, 0, 0.05]}>
              <cylinderGeometry args={[0.011, 0.011, 0.64, 6]} />
              <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          <mesh castShadow position={[-0.50, 0, 0.12]} rotation={[0, -0.55, 0]}>
            <boxGeometry args={[0.34, 0.68, 0.05]} />
            <meshStandardMaterial color="#2d7a78" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0.50, 0, 0.12]} rotation={[0, 0.55, 0]}>
            <boxGeometry args={[0.34, 0.68, 0.05]} />
            <meshStandardMaterial color="#2d7a78" roughness={0.72} />
          </mesh>
        </group>

        {/* Wooden Veranda Pillars (placed cleanly outside center hero framing!) */}
        {[-2.05, 0.05, 1.55, 2.12].map((px, i) => (
          <mesh key={i} castShadow receiveShadow position={[px, 1.24, 1.56]}>
            <cylinderGeometry args={[0.060, 0.072, 1.92, 10]} />
            <meshStandardMaterial color="#704425" roughness={0.82} />
          </mesh>
        ))}
        {/* Horizontal Veranda Beam */}
        <mesh castShadow position={[0, 2.18, 1.56]}>
          <boxGeometry args={[4.45, 0.12, 0.14]} />
          <meshStandardMaterial color="#613a1f" roughness={0.82} />
        </mesh>

        {/* PITCHED CORRUGATED TIN ROOF (টিনের চাল — clearly visible against golden sky!) */}
        <mesh castShadow receiveShadow position={[0, 2.66, 0.88]} rotation={[0.36, 0, 0]}>
          <boxGeometry args={[4.95, 0.08, 2.38]} />
          <meshStandardMaterial map={textures.tinTex} roughness={0.44} metalness={0.46} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 2.68, -0.88]} rotation={[-0.36, 0, 0]}>
          <boxGeometry args={[4.95, 0.08, 2.25]} />
          <meshStandardMaterial map={textures.tinTex} roughness={0.44} metalness={0.46} />
        </mesh>
        <mesh castShadow position={[0, 3.10, 0]}>
          <boxGeometry args={[5.02, 0.11, 0.22]} />
          <meshStandardMaterial color="#9aa6b2" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Rustic Clay Water Pitcher (মাটির কলসি) on Veranda */}
        <group position={[-1.65, 0.34, 1.42]}>
          <mesh castShadow position={[0, 0.22, 0]}>
            <sphereGeometry args={[0.20, 18, 16]} />
            <meshStandardMaterial color="#b45334" roughness={0.78} />
          </mesh>
          <mesh castShadow position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.090, 0.072, 0.10, 16]} />
            <meshStandardMaterial color="#a6482b" roughness={0.78} />
          </mesh>
        </group>
      </group>

      {/* WOVEN BAMBOO FENCE (বাঁশের বেড়া) CLEARLY VISIBLE FLANKING THE COURTYARD */}
      <group position={[-2.62, 0, -2.75]} rotation={[0, 0.42, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
          <boxGeometry args={[2.5, 1.38, 0.07]} />
          <meshStandardMaterial map={textures.bambooTex} roughness={0.85} />
        </mesh>
        {[-1.2, -0.4, 0.4, 1.2].map((bx, i) => (
          <mesh key={i} castShadow position={[bx, 0.78, 0.04]}>
            <cylinderGeometry args={[0.046, 0.052, 1.56, 10]} />
            <meshStandardMaterial color="#b7914c" roughness={0.74} />
          </mesh>
        ))}
        <mesh position={[0, 1.32, 0.05]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.034, 0.034, 2.55, 8]} />
          <meshStandardMaterial color="#caa45d" roughness={0.74} />
        </mesh>
      </group>

      <group position={[2.95, 0, -2.85]} rotation={[0, -0.42, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
          <boxGeometry args={[2.5, 1.38, 0.07]} />
          <meshStandardMaterial map={textures.bambooTex} roughness={0.85} />
        </mesh>
        {[-1.2, -0.4, 0.4, 1.2].map((bx, i) => (
          <mesh key={i} castShadow position={[bx, 0.78, 0.04]}>
            <cylinderGeometry args={[0.046, 0.052, 1.56, 10]} />
            <meshStandardMaterial color="#b7914c" roughness={0.74} />
          </mesh>
        ))}
        <mesh position={[0, 1.32, 0.05]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.034, 0.034, 2.55, 8]} />
          <meshStandardMaterial color="#caa45d" roughness={0.74} />
        </mesh>
      </group>

      {/* WOODEN CHOUKI (কাঠের চৌকি) ON FAR LEFT COURTYARD */}
      <group position={[-2.10, 0, -1.05]} rotation={[0, 0.48, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.44, 0]}>
          <boxGeometry args={[1.38, 0.08, 0.84]} />
          <meshStandardMaterial color="#87542d" roughness={0.78} />
        </mesh>
        {[[-0.58, -0.34], [0.58, -0.34], [-0.58, 0.34], [0.58, 0.34]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.22, lz]}>
            <boxGeometry args={[0.085, 0.44, 0.085]} />
            <meshStandardMaterial color="#6e4322" roughness={0.82} />
          </mesh>
        ))}
        <mesh castShadow position={[-0.22, 0.53, 0]}>
          <boxGeometry args={[0.58, 0.11, 0.54]} />
          <meshStandardMaterial color="#d96b43" roughness={0.88} />
        </mesh>
      </group>

      {/* HERO BANANA TREES (কলাগাছ — arching lushly into the golden 9:16 portrait frame!) */}
      <BananaTree3D position={[-1.78, 0, -2.08]} scale={1.08} seed={0.2} leafTex={textures.leafTex} />
      <BananaTree3D position={[2.12, 0, -2.35]} scale={1.04} seed={2.1} leafTex={textures.leafTex} />

      {/* GOLDEN AFTERNOON SUNBEAM SHAFTS */}
      <mesh position={[-1.4, 2.8, -0.6]} rotation={[0.12, 0, -0.44]}>
        <cylinderGeometry args={[0.45, 1.35, 6.4, 16, 1, true]} />
        <meshBasicMaterial
          color="#ffe09e"
          transparent
          opacity={0.075}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0.45, 2.7, -1.1]} rotation={[0.1, 0, -0.42]}>
        <cylinderGeometry args={[0.38, 1.15, 6.2, 16, 1, true]} />
        <meshBasicMaterial
          color="#ffd88d"
          transparent
          opacity={0.055}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* FLOATING GOLDEN AFTERNOON DUST MOTES */}
      {dustMotes.map((m, idx) => (
        <mesh
          key={idx}
          position={[
            m.x + Math.sin(t * m.speed + m.phase) * 0.22,
            m.y + Math.cos(t * m.speed * 0.75 + m.phase) * 0.15,
            m.z,
          ]}
        >
          <sphereGeometry args={[m.r, 8, 8]} />
          <meshBasicMaterial
            color="#fff0b8"
            transparent
            opacity={0.38 + 0.28 * Math.sin(t * 2.1 + m.phase)}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};
