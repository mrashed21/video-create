import React from 'react';
import { ContactShadows } from '@react-three/drei';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { DhakaStreet3D, FuchkaCart3D, FuchkaPlate3D } from './DhakaStreet3D';

export type EnvironmentType =
  | 'constitution_hall'
  | 'voting_booth'
  | 'justice_court'
  | 'policy_office'
  | 'economy_market'
  | 'dhaka_street'
  | 'sunset_street'
  | 'tech_studio';

export interface EnvironmentStyleMeta {
  skyGradient: string;
  accentGradient: [string, string];
  badgeGradient: string;
}

export const ENVIRONMENT_META: Record<EnvironmentType, EnvironmentStyleMeta> = {
  constitution_hall: {
    skyGradient: 'linear-gradient(180deg, #0b3b2e 0%, #145340 42%, #1d3540 78%, #101820 100%)',
    accentGradient: ['#059669', '#065f46'],
    badgeGradient: 'linear-gradient(135deg, #d97706, #b45309)',
  },
  voting_booth: {
    skyGradient: 'linear-gradient(180deg, #0e4a5a 0%, #1d7a85 40%, #d8f1f0 74%, #c6d5d7 100%)',
    accentGradient: ['#0284c7', '#0369a1'],
    badgeGradient: 'linear-gradient(135deg, #059669, #047857)',
  },
  justice_court: {
    skyGradient: 'linear-gradient(180deg, #2b1f18 0%, #593b27 42%, #b0885a 76%, #3d2c22 100%)',
    accentGradient: ['#d97706', '#92400e'],
    badgeGradient: 'linear-gradient(135deg, #0f766e, #115e59)',
  },
  policy_office: {
    skyGradient: 'linear-gradient(180deg, #17304d 0%, #2d5885 45%, #dbeafe 78%, #cbd5e1 100%)',
    accentGradient: ['#1d4ed8', '#1e3a8a'],
    badgeGradient: 'linear-gradient(135deg, #0284c7, #0369a1)',
  },
  economy_market: {
    skyGradient: 'linear-gradient(180deg, #3b9ee8 0%, #9cd4fa 44%, #fef3c7 74%, #d6cbb8 100%)',
    accentGradient: ['#16a34a', '#15803d'],
    badgeGradient: 'linear-gradient(135deg, #ea580c, #c2410c)',
  },
  dhaka_street: {
    skyGradient: 'linear-gradient(180deg, #56b0f5 0%, #bde0fb 44%, #fff3d6 72%, #dcd6c8 100%)',
    accentGradient: ['#ef4444', '#b91c1c'],
    badgeGradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
  },
  sunset_street: {
    skyGradient: 'linear-gradient(180deg, #58467a 0%, #d97866 26%, #f8b86a 54%, #ffe0a3 74%, #a87b60 100%)',
    accentGradient: ['#ea580c', '#9f1239'],
    badgeGradient: 'linear-gradient(135deg, #f43f5e, #e11d48)',
  },
  tech_studio: {
    skyGradient: 'radial-gradient(circle at 50% 35%, #234770 0%, #111c32 65%, #080d18 100%)',
    accentGradient: ['#0ea5e9', '#1d4ed8'],
    badgeGradient: 'linear-gradient(135deg, #0e845e, #065f46)',
  },
};

/** 3D Animated Glowing Constitution Book on Marble Pedestal */
export const ConstitutionBook3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, -0.35], scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const floatY = Math.sin(t * 2.1) * 0.04;
  const glowPulse = 0.65 + Math.sin(t * 3.0) * 0.25;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Classical Marble Pedestal */}
      <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
        <boxGeometry args={[1.15, 0.16, 0.85]} />
        <meshStandardMaterial color="#e8e2d5" roughness={0.4} metalness={0.08} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.32, 0.38, 0.86, 24]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.35} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.02, 0]}>
        <boxGeometry args={[0.98, 0.12, 0.72]} />
        <meshStandardMaterial color="#d4af37" metalness={0.68} roughness={0.26} />
      </mesh>

      {/* Open Glowing Constitution Book */}
      <group position={[0, 1.24 + floatY, 0]} rotation={[0.38, Math.sin(t * 0.9) * 0.08, 0]}>
        {/* Emerald Leather Cover Spine */}
        <mesh castShadow position={[0, -0.04, 0]}>
          <boxGeometry args={[0.92, 0.05, 0.62]} />
          <meshStandardMaterial color="#065f46" roughness={0.42} metalness={0.18} />
        </mesh>
        {/* Left Open Page */}
        <mesh castShadow position={[-0.22, 0.02, 0]} rotation={[0, 0, 0.14]}>
          <boxGeometry args={[0.42, 0.045, 0.56]} />
          <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={0.22 * glowPulse} roughness={0.7} />
        </mesh>
        {/* Right Open Page (Glowing Article) */}
        <mesh castShadow position={[0.22, 0.02, 0]} rotation={[0, 0, -0.14]}>
          <boxGeometry args={[0.42, 0.045, 0.56]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fbbf24" emissiveIntensity={0.55 * glowPulse} roughness={0.5} />
        </mesh>
        {/* Gold Emblem Seal */}
        <mesh position={[0.22, 0.06, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.1, 24]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.8 * glowPulse} metalness={0.7} />
        </mesh>
        {/* Warm Golden Halo Ring above book */}
        <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, t * 0.7]}>
          <torusGeometry args={[0.48, 0.014, 12, 48]} />
          <meshBasicMaterial color="#fcd34d" transparent opacity={0.65} />
        </mesh>
      </group>
    </group>
  );
};

/** 3D Animated Golden Balance Scale (Justice & Equality) */
export const BalanceScale3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, -0.35], scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // Gently swings and settles toward perfect balance!
  const tilt = Math.sin(t * 2.2) * Math.exp(-t * 0.22) * 0.18 + Math.sin(t * 1.1) * 0.025;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Marble Base */}
      <mesh castShadow receiveShadow position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.56, 0.65, 0.18, 32]} />
        <meshStandardMaterial color="#f1ece1" roughness={0.35} />
      </mesh>
      {/* Golden Center Pillar */}
      <mesh castShadow position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 1.65, 24]} />
        <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh castShadow position={[0, 1.82, 0]}>
        <sphereGeometry args={[0.11, 24, 24]} />
        <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
      </mesh>

      {/* Tilting Golden Beam */}
      <group position={[0, 1.72, 0]} rotation={[0, 0, tilt]}>
        <mesh castShadow>
          <boxGeometry args={[1.42, 0.06, 0.07]} />
          <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.2} />
        </mesh>
        {/* Left Pan (stays level via counter-rotation) */}
        <group position={[-0.65, 0, 0]} rotation={[0, 0, -tilt]}>
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.68, 8]} />
            <meshStandardMaterial color="#ca8a04" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh castShadow position={[0, -0.68, 0]}>
            <cylinderGeometry args={[0.3, 0.16, 0.09, 28]} />
            <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.61, 0]}>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.4} roughness={0.25} />
          </mesh>
        </group>
        {/* Right Pan */}
        <group position={[0.65, 0, 0]} rotation={[0, 0, -tilt]}>
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.68, 8]} />
            <meshStandardMaterial color="#ca8a04" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh castShadow position={[0, -0.68, 0]}>
            <cylinderGeometry args={[0.3, 0.16, 0.09, 28]} />
            <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.61, 0]}>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** 3D Animated Ballot Box with Dropping Ballot Paper */
export const BallotBox3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, -0.2], scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // Cyclical ballot insertion animation every 2.8 seconds
  const cycle = (t % 2.8) / 2.8;
  const paperY = cycle < 0.65 ? 1.55 - (cycle / 0.65) * 0.45 : 1.1;
  const paperOpacity = cycle < 0.72 ? 1 : Math.max(0, 1 - (cycle - 0.72) / 0.2);

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Table Stand */}
      <mesh castShadow receiveShadow position={[0, 0.44, 0]}>
        <boxGeometry args={[1.05, 0.88, 0.72]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.48} />
      </mesh>
      {/* Ballot Box Body */}
      <mesh castShadow receiveShadow position={[0, 1.18, 0]}>
        <boxGeometry args={[0.78, 0.62, 0.56]} />
        <meshStandardMaterial color="#0f766e" roughness={0.32} metalness={0.18} />
      </mesh>
      {/* Red-and-Gold Civic Stripe */}
      <mesh position={[0, 1.18, 0.285]}>
        <circleGeometry args={[0.14, 28]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      {/* Top Lid + Metallic Slot */}
      <mesh castShadow position={[0, 1.51, 0]}>
        <boxGeometry args={[0.84, 0.06, 0.62]} />
        <meshStandardMaterial color="#115e59" roughness={0.3} metalness={0.25} />
      </mesh>
      <mesh position={[0, 1.545, 0]}>
        <boxGeometry args={[0.38, 0.02, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>

      {/* Animated Ballot Paper dropping smoothly into slot */}
      <mesh castShadow position={[0, paperY, 0]} rotation={[0, 0, Math.sin(t * 2.5) * 0.05]}>
        <boxGeometry args={[0.3, 0.36, 0.015]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={paperOpacity} roughness={0.5} />
      </mesh>
    </group>
  );
};

/** 3D Policy & Economic Administration Table */
export const PolicyTable3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, -0.35], scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const barPulse = 0.88 + Math.sin(t * 2.5) * 0.12;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Walnut Conference Table */}
      <mesh castShadow receiveShadow position={[0, 0.82, 0]}>
        <boxGeometry args={[2.1, 0.09, 0.92]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.34} metalness={0.12} />
      </mesh>
      {/* Table Legs */}
      {[-0.86, 0.86].map((lx, i) => (
        <mesh key={i} castShadow position={[lx, 0.4, 0]}>
          <boxGeometry args={[0.1, 0.8, 0.68]} />
          <meshStandardMaterial color="#3b2415" roughness={0.45} />
        </mesh>
      ))}
      {/* Open Policy Document Binder */}
      <mesh castShadow position={[-0.22, 0.89, 0.08]} rotation={[0, 0.08, 0]}>
        <boxGeometry args={[0.64, 0.04, 0.44]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      <mesh position={[-0.22, 0.915, 0.08]}>
        <boxGeometry args={[0.54, 0.01, 0.04]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
      {/* Glowing 3D Economic Policy Chart Display centered cleanly between presenters */}
      <group position={[0.02, 1.38, -0.15]}>
        <mesh>
          <boxGeometry args={[0.92, 0.64, 0.03]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.25} />
        </mesh>
        {[
          { x: -0.24, h: 0.22 * barPulse, c: '#38bdf8' },
          { x: -0.08, h: 0.32 * barPulse, c: '#10b981' },
          { x: 0.08, h: 0.40 * barPulse, c: '#f59e0b' },
          { x: 0.24, h: 0.48 * barPulse, c: '#22c55e' },
        ].map((b, idx) => (
          <mesh key={idx} position={[b.x, -0.25 + b.h / 2, 0.035]}>
            <boxGeometry args={[0.1, b.h, 0.04]} />
            <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={0.45} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** 3D Modular Environment Renderer — Auto-selected by Auto-Scene Director! */
export const SceneEnvironment3D: React.FC<{
  type: EnvironmentType;
  showHeroProp?: boolean;
}> = ({ type, showHeroProp = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (type === 'dhaka_street') {
    return (
      <>
        <DhakaStreet3D mode="day" />
        {showHeroProp && <FuchkaCart3D position={[1.15, 0, -1.85]} rotation={[0, -0.32, 0]} />}
      </>
    );
  }

  if (type === 'sunset_street') {
    return (
      <>
        <DhakaStreet3D mode="sunset" />
        {showHeroProp && <FuchkaPlate3D position={[0.12, 0.85, 0.65]} scale={0.95} spicy={false} />}
      </>
    );
  }

  if (type === 'constitution_hall') {
    return (
      <group>
        <ambientLight intensity={0.85} color="#ecfdf5" />
        <hemisphereLight args={['#fef3c7', '#0f3d32', 1.1]} />
        <directionalLight castShadow position={[3.5, 6.5, 6.2]} intensity={2.4} color="#fff7ed" shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-4.5, 4.0, -3.5]} intensity={1.6} color="#fbbf24" />

        {/* Polished Marble Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
          <planeGeometry args={[18, 18]} />
          <meshStandardMaterial color="#1f3834" roughness={0.35} metalness={0.18} />
        </mesh>
        {/* Golden Floor Inlay Circle */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -0.2]}>
          <ringGeometry args={[1.85, 1.98, 64]} />
          <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Grand Architectural Pillars */}
        {[-2.35, -1.35, 1.35, 2.35].map((px, i) => (
          <group key={i} position={[px, 0, -2.55]}>
            <mesh castShadow receiveShadow position={[0, 2.2, 0]}>
              <cylinderGeometry args={[0.24, 0.27, 4.4, 24]} />
              <meshStandardMaterial color="#e5e0d5" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[0.66, 0.28, 0.66]} />
              <meshStandardMaterial color="#d4af37" metalness={0.65} roughness={0.28} />
            </mesh>
          </group>
        ))}

        {showHeroProp && <ConstitutionBook3D position={[0, 0, -0.65]} scale={0.95} />}
        <ContactShadows position={[0, 0.015, 0]} opacity={0.55} scale={8} blur={2.2} far={3.5} />
      </group>
    );
  }

  if (type === 'justice_court') {
    return (
      <group>
        <ambientLight intensity={0.82} color="#fff7ed" />
        <hemisphereLight args={['#fde68a', '#3b2415', 1.15]} />
        <directionalLight castShadow position={[3.5, 6.2, 6.2]} intensity={2.4} color="#fffbeb" shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-4.5, 3.8, -3.5]} intensity={1.7} color="#f59e0b" />

        {/* Cream Marble Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
          <planeGeometry args={[18, 18]} />
          <meshStandardMaterial color="#d6c8b6" roughness={0.38} metalness={0.12} />
        </mesh>
        {/* Warm Mahogany Back Wall Panels */}
        {[-2.0, 0, 2.0].map((wx, i) => (
          <mesh key={i} position={[wx, 2.2, -2.8]} receiveShadow>
            <boxGeometry args={[1.6, 4.4, 0.18]} />
            <meshStandardMaterial color="#593825" roughness={0.52} />
          </mesh>
        ))}

        {showHeroProp && <BalanceScale3D position={[0, 0, -0.55]} scale={1.0} />}
        <ContactShadows position={[0, 0.015, 0]} opacity={0.5} scale={8} blur={2.1} far={3.5} />
      </group>
    );
  }

  if (type === 'voting_booth') {
    return (
      <group>
        <ambientLight intensity={0.95} color="#f0fdfa" />
        <hemisphereLight args={['#e0f2fe', '#64748b', 1.1]} />
        <directionalLight castShadow position={[3.2, 6.5, 6.2]} intensity={2.2} color="#ffffff" shadow-mapSize={[1024, 1024]} />

        {/* Bright Civic Hall Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
          <planeGeometry args={[18, 18]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
        </mesh>
        {/* Privacy Voting Booth Backdrop */}
        <mesh position={[-1.4, 1.35, -2.1]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 2.7, 0.14]} />
          <meshStandardMaterial color="#0d9488" roughness={0.45} />
        </mesh>
        <mesh position={[1.4, 1.35, -2.1]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 2.7, 0.14]} />
          <meshStandardMaterial color="#0284c7" roughness={0.45} />
        </mesh>

        {showHeroProp && <BallotBox3D position={[0, 0, -0.45]} scale={0.95} />}
        <ContactShadows position={[0, 0.015, 0]} opacity={0.45} scale={8} blur={2.0} far={3.5} />
      </group>
    );
  }

  if (type === 'policy_office') {
    return (
      <group>
        <ambientLight intensity={0.92} color="#eff6ff" />
        <hemisphereLight args={['#dbeafe', '#475569', 1.1]} />
        <directionalLight castShadow position={[3.5, 6.0, 6.5]} intensity={2.2} color="#ffffff" shadow-mapSize={[1024, 1024]} />

        {/* Modern Hardwood Office Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
          <planeGeometry args={[18, 18]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.48} />
        </mesh>
        {/* Architectural Slate Back Pillars */}
        {[-2.2, 0, 2.2].map((bx, i) => (
          <mesh key={i} position={[bx, 2.2, -2.8]}>
            <boxGeometry args={[1.35, 4.4, 0.2]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.55} />
          </mesh>
        ))}

        {showHeroProp && <PolicyTable3D position={[0, 0, -0.75]} scale={0.95} />}
        <ContactShadows position={[0, 0.015, 0]} opacity={0.48} scale={8} blur={2.0} far={3.5} />
      </group>
    );
  }

  if (type === 'economy_market') {
    return (
      <group>
        <DhakaStreet3D mode="day" />
        {showHeroProp && (
          <group position={[0.1, 0, -1.55]}>
            {/* Vibrant Local Market Stall */}
            <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
              <boxGeometry args={[2.1, 1.0, 0.9]} />
              <meshStandardMaterial color="#b45309" roughness={0.65} />
            </mesh>
            <mesh castShadow position={[0, 1.98, 0]}>
              <boxGeometry args={[2.3, 0.16, 1.1]} />
              <meshStandardMaterial color="#15803d" roughness={0.5} />
            </mesh>
            {/* Fresh Golden Produce Crates */}
            {[-0.6, 0, 0.6].map((cx, i) => (
              <mesh key={i} castShadow position={[cx, 1.18, 0.1]}>
                <boxGeometry args={[0.45, 0.28, 0.42]} />
                <meshStandardMaterial color={i === 1 ? '#eab308' : '#16a34a'} roughness={0.55} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    );
  }

  // Default: tech_studio (Cinema 3D Showcase / AI / Explainer Stage)
  return (
    <group>
      <ambientLight intensity={0.85} color="#eef6ff" />
      <hemisphereLight args={['#dff0ff', '#28364e', 1.15]} />
      <directionalLight castShadow position={[3.5, 5.5, 6.5]} intensity={2.4} color="#fff6e6" shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-5.0, 3.8, -3.0]} intensity={1.8} color="#22d3ee" />
      <directionalLight position={[4.5, 2.8, -3.5]} intensity={1.4} color="#fbbf24" />

      {/* Glowing Studio Podium Stage */}
      <mesh receiveShadow position={[0, -0.06, 0]}>
        <cylinderGeometry args={[2.35, 2.55, 0.12, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.16, 2.28, 64]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      {/* Slowly Rotating Holographic Accent Ring */}
      {showHeroProp && (
        <mesh position={[0, 1.6, -1.8]} rotation={[0.25, t * 0.45, 0]}>
          <torusGeometry args={[1.55, 0.02, 12, 64]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.35} />
        </mesh>
      )}
      <ContactShadows position={[0, 0.012, 0]} opacity={0.62} scale={6.2} blur={2.0} far={3} />
    </group>
  );
};
