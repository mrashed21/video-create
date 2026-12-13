import React from 'react';
import { ContactShadows } from '@react-three/drei';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const FuchkaPlate3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
  spicy?: boolean;
}> = ({ position = [0, 0, 0], scale = 1, spicy = true }) => {
  const balls: [number, number, number][] = [
    [-0.14, 0.08, 0.04],
    [0.0, 0.09, -0.05],
    [0.14, 0.08, 0.04],
    [-0.07, 0.19, 0.0],
    [0.08, 0.19, 0.01],
  ];
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Glossy ceramic street plate */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.30, 0.22, 0.05, 24]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.016, 8, 28]} />
        <meshStandardMaterial color="#0d9488" roughness={0.3} />
      </mesh>
      {/* 5 Crispy 3D Golden Fuchkas! */}
      {balls.map((p, i) => (
        <group key={i} position={p}>
          <mesh castShadow>
            <sphereGeometry args={[0.095, 18, 18]} />
            <meshStandardMaterial color="#d98a2b" roughness={0.78} />
          </mesh>
          {/* Stuffing top + red chili / coriander garnish */}
          <mesh position={[0, 0.07, 0]}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshStandardMaterial color={spicy ? '#ef4444' : '#22c55e'} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const FuchkaCart3D: React.FC<{ position?: [number, number, number]; rotation?: [number, number, number] }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Green painted wooden cart body */}
      <mesh castShadow receiveShadow position={[0, 0.85, 0]}>
        <boxGeometry args={[1.65, 0.78, 0.92]} />
        <meshStandardMaterial color="#0f8a5f" roughness={0.62} />
      </mesh>
      {/* Golden counter rim */}
      <mesh castShadow position={[0, 1.26, 0]}>
        <boxGeometry args={[1.74, 0.08, 1.00]} />
        <meshStandardMaterial color="#eab308" roughness={0.35} metalness={0.2} />
      </mesh>
      {/* Glass showcase box filled with 3D golden fuchkas */}
      <mesh position={[-0.25, 1.62, 0]}>
        <boxGeometry args={[0.92, 0.64, 0.72]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.32} roughness={0.12} metalness={0.1} />
      </mesh>
      {[-0.45, -0.25, -0.05].map((fx, i) =>
        [1.42, 1.60].map((fy, j) => (
          <mesh key={`${i}-${j}`} castShadow position={[fx + j * 0.06, fy, 0]}>
            <sphereGeometry args={[0.095, 14, 14]} />
            <meshStandardMaterial color="#d98a2b" roughness={0.75} />
          </mesh>
        ))
      )}
      {/* Clay tamarind pot (টক) */}
      <mesh castShadow position={[0.48, 1.48, 0]}>
        <sphereGeometry args={[0.20, 18, 18]} />
        <meshStandardMaterial color="#9a4b2c" roughness={0.78} />
      </mesh>
      {/* Canopy poles + red/yellow striped roof */}
      {[-0.76, 0.76].map((px) =>
        [-0.40, 0.40].map((pz) => (
          <mesh key={`${px}-${pz}`} position={[px, 1.75, pz]}>
            <cylinderGeometry args={[0.03, 0.03, 1.15, 10]} />
            <meshStandardMaterial color="#78350f" roughness={0.7} />
          </mesh>
        ))
      )}
      {[-0.68, -0.34, 0, 0.34, 0.68].map((sx, idx) => (
        <mesh key={idx} castShadow position={[sx, 2.34, 0]}>
          <boxGeometry args={[0.35, 0.14, 1.18]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#dc2626' : '#facc15'} roughness={0.55} />
        </mesh>
      ))}
      {/* Cart wheels */}
      {[-0.55, 0.55].map((wx) => (
        <mesh key={wx} castShadow position={[wx, 0.36, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.10, 22]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

export const DhakaStreet3D: React.FC<{ mode: 'day' | 'sunset' }> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const isSunset = mode === 'sunset';

  const buildings: [number, number, number, number][] = [
    [-4.8, 2.4, 1.4, -5.8],
    [-3.1, 3.6, 1.5, -6.2],
    [-1.4, 2.9, 1.3, -6.5],
    [0.3, 4.1, 1.6, -6.8],
    [2.1, 3.1, 1.4, -6.2],
    [3.8, 3.8, 1.5, -5.9],
    [5.2, 2.6, 1.4, -5.6],
  ];

  return (
    <group>
      {/* Cinematic 3-Point Studio + Sky Lighting (bright front face fill + warm sunset rim) */}
      <ambientLight intensity={isSunset ? 0.55 : 0.65} color={isSunset ? '#ffdfba' : '#ffffff'} />
      <hemisphereLight
        args={[isSunset ? '#ffc88a' : '#bae6fd', isSunset ? '#784852' : '#9ca3af', isSunset ? 1.15 : 1.0]}
      />
      {/* Warm front-right Key Light so character faces & glossy robot shine clearly */}
      <directionalLight
        castShadow
        position={isSunset ? [3.5, 5.2, 5.0] : [4.5, 8.5, 6.0]}
        intensity={isSunset ? 2.1 : 2.0}
        color={isSunset ? '#ffc278' : '#fff8e8'}
        shadow-mapSize={[1024, 1024]}
      />
      {/* Rim Light from sunset horizon */}
      <directionalLight
        position={isSunset ? [0, 3.8, -6] : [-5, 5, -4]}
        intensity={isSunset ? 1.8 : 0.9}
        color={isSunset ? '#ff9d3b' : '#93c5fd'}
      />

      {/* Glowing 3D Sunset Sun on Horizon */}
      {isSunset && (
        <group position={[0, 2.7, -8.5]}>
          <mesh>
            <sphereGeometry args={[1.65, 32, 32]} />
            <meshBasicMaterial color="#ffe48f" />
          </mesh>
          <mesh scale={[1.38, 1.38, 1.38]}>
            <sphereGeometry args={[1.65, 24, 24]} />
            <meshBasicMaterial color="#fb923c" transparent opacity={0.28} />
          </mesh>
        </group>
      )}

      {/* 3D Dhaka City Skyline */}
      {buildings.map(([bx, bh, bw, bz], i) => (
        <mesh key={i} receiveShadow position={[bx, bh / 2, bz]}>
          <boxGeometry args={[bw, bh, 1.2]} />
          <meshStandardMaterial
            color={isSunset ? '#6b3e54' : '#94b2c8'}
            roughness={0.85}
          />
        </mesh>
      ))}

      {/* Street Ground + Sidewalk */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color={isSunset ? '#7c5c52' : '#787f88'} roughness={0.92} />
      </mesh>
      {/* Raised Sidewalk Curb */}
      <mesh receiveShadow position={[0, 0.04, -1.8]}>
        <boxGeometry args={[22, 0.08, 3.6]} />
        <meshStandardMaterial color={isSunset ? '#b48a72' : '#d6cfc0'} roughness={0.88} />
      </mesh>
      {/* Dashed Road Center Stripes */}
      {[-3.6, -1.8, 0, 1.8, 3.6].map((rx) => (
        <mesh key={rx} position={[rx, 0.008, 1.65]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 0.14]} />
          <meshStandardMaterial color={isSunset ? '#fde68a' : '#fef9c3'} roughness={0.7} />
        </mesh>
      ))}

      {/* Soft Ground Contact Shadows */}
      <ContactShadows
        position={[0, 0.015, 0.2]}
        opacity={0.48}
        scale={10}
        blur={2.2}
        far={4}
        color={isSunset ? '#3b1c14' : '#1e293b'}
      />

      {/* Floating 3D Golden Sunset Hearts / Bokeh Particles */}
      {isSunset &&
        [0, 1, 2, 3, 4, 5, 6].map((k) => {
          const s = (t * 0.28 + k / 7) % 1.0;
          const px = Math.sin(k * 2.1 + t * 0.8) * 1.9;
          const py = 0.6 + s * 3.4;
          const pz = -0.4 + Math.cos(k * 1.7) * 0.8;
          return (
            <mesh key={k} position={[px, py, pz]}>
              <sphereGeometry args={[0.075 * Math.sin(Math.PI * s) + 0.01, 14, 14]} />
              <meshStandardMaterial
                color={k % 2 === 0 ? '#fb7185' : '#fde047'}
                emissive={k % 2 === 0 ? '#f43f5e' : '#f59e0b'}
                emissiveIntensity={1.6}
                transparent
                opacity={Math.sin(Math.PI * s) * 0.9}
              />
            </mesh>
          );
        })}
    </group>
  );
};
