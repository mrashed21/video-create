import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getGrassTexture,
  getSkylineBuildingTexture,
} from './heritageTextures';
import {
  getGlassCurtainWallTextures,
  getRunwayAsphaltTexture,
  getTerminalNameplateTexture,
  getWoodCeilingTextures,
} from './hsiaTextures';
import { AhsanFlag3D, AhsanFlagType } from './AhsanManzil3D';
import { EraMoodConfig } from './HeritageProps3D';

/**
 * Creates HSIA Terminal 3's signature sweeping aerodynamic gull-wing cantilevered roof geometry.
 */
export function createTerminal3RoofGeo(width = 44, depth = 17, segX = 28, segZ = 14): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = x / (width / 2); // -1..1
    const nz = z / (depth / 2); // -1..1 (front = +1, airside = -1)
    // Gentle double-wave gull-wing profile: proud central crown + subtly upturned outer wing tips
    const wingWave = 1.15 * Math.cos(nx * Math.PI * 0.5) + 0.65 * Math.pow(Math.abs(nx), 2.4);
    // Sweeping front cantilever upward flare over the departure drop-off plaza
    const frontFlare = nz > 0 ? 1.45 * Math.pow(nz, 1.8) : -0.35 * Math.pow(-nz, 1.5);
    pos.setY(i, wingWave + frontFlare);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export type AircraftType = 'ww2_prop' | 'dc3' | 'b707' | 'b787';

/**
 * Detailed Era-Accurate 3D Aircraft:
 * - 'ww2_prop': 1941 British RAF olive-drab single-engine propeller fighter/trainer
 * - 'dc3': 1947 silver/white Douglas DC-3 twin-engine propeller airliner
 * - 'b707': 1980 classic 4-engine swept-wing jetliner (vintage Biman stripe)
 * - 'b787': 2026 Biman Bangladesh Boeing 787 Dreamliner (raked wingtips, red-green tail, glowing cabin windows)
 */
export const Aircraft3D: React.FC<{
  type: AircraftType;
  position: [number, number, number];
  rotation?: [number, number, number];
  t: number;
  scale?: number;
  lightsOn?: boolean;
  gearDown?: boolean;
}> = ({
  type,
  position,
  rotation = [0, 0, 0],
  t,
  scale = 1,
  lightsOn = false,
  gearDown = true,
}) => {
  const propAngle = t * 28;

  if (type === 'ww2_prop') {
    return (
      <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
        {/* Olive-drab fuselage */}
        <mesh castShadow position={[0, 1.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.56, 5.2, 12]} />
          <meshStandardMaterial color="#4b5336" roughness={0.68} metalness={0.18} />
        </mesh>
        {/* Nose cowling */}
        <mesh castShadow position={[2.8, 1.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.28, 0.54, 0.8, 12]} />
          <meshStandardMaterial color="#b45309" roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Glass cockpit canopy */}
        <mesh castShadow position={[0.2, 1.56, 0]}>
          <boxGeometry args={[1.45, 0.45, 0.58]} />
          <meshStandardMaterial color="#93c5fd" transparent opacity={0.62} roughness={0.15} />
        </mesh>
        {/* Straight tapered main wings + RAF roundels */}
        <mesh castShadow position={[0.6, 0.92, 0]}>
          <boxGeometry args={[1.65, 0.14, 8.2]} />
          <meshStandardMaterial color="#55603e" roughness={0.7} />
        </mesh>
        {[-2.5, 2.5].map((rz, i) => (
          <mesh key={`raf-${i}`} position={[0.6, 1.0, rz]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.45, 16]} />
            <meshStandardMaterial color="#1d4ed8" />
          </mesh>
        ))}
        {/* Tailplane & vertical fin */}
        <mesh castShadow position={[-2.2, 1.18, 0]}>
          <boxGeometry args={[0.8, 0.1, 2.5]} />
          <meshStandardMaterial color="#4b5336" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[-2.25, 1.65, 0]}>
          <boxGeometry args={[0.85, 0.95, 0.1]} />
          <meshStandardMaterial color="#4b5336" roughness={0.7} />
        </mesh>
        {/* Spinning twin-blade propeller */}
        <group position={[3.28, 1.1, 0]} rotation={[propAngle, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.06, 1.85, 0.16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.12, 0.25, 0.25]} />
            <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
        {/* Fixed taildragger landing gear */}
        {gearDown &&
          [-1.1, 1.1].map((gz, i) => (
            <group key={`wg-${i}`} position={[1.1, 0.45, gz]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.05, 0.05, 0.85, 6]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              <mesh castShadow position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.26, 0.26, 0.14, 12]} />
                <meshStandardMaterial color="#111827" roughness={0.85} />
              </mesh>
            </group>
          ))}
      </group>
    );
  }

  if (type === 'dc3') {
    return (
      <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
        {/* Polished aluminum fuselage */}
        <mesh castShadow position={[0, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.72, 0.92, 9.4, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.32} />
        </mesh>
        {/* Nose cone */}
        <mesh castShadow position={[5.1, 1.48, 0]} scale={[1.1, 0.82, 0.82]}>
          <sphereGeometry args={[0.78, 14, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.3} />
        </mesh>
        {/* Green-white vintage airline cheatline */}
        <mesh position={[0.2, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.935, 0.74, 8.2, 16, 1, true]} />
          <meshStandardMaterial color="#065f46" roughness={0.45} />
        </mesh>
        {/* Swept-back classic DC-3 wings */}
        <mesh castShadow position={[1.1, 1.1, 0]}>
          <boxGeometry args={[2.5, 0.22, 14.4]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.45} roughness={0.38} />
        </mesh>
        {/* Twin radial engines + spinning 3-blade propellers */}
        {[-2.8, 2.8].map((ez, i) => (
          <group key={`dc3e-${i}`} position={[2.2, 1.2, ez]}>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.42, 0.44, 1.45, 12]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
            </mesh>
            <group position={[0.82, 0, 0]} rotation={[propAngle + i, 0, 0]}>
              <mesh>
                <boxGeometry args={[0.07, 2.1, 0.16]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <boxGeometry args={[0.07, 2.1, 0.16]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
            </group>
          </group>
        ))}
        {/* Tail fin & horizontal stabilizer */}
        <mesh castShadow position={[-4.2, 1.7, 0]}>
          <boxGeometry args={[1.3, 0.14, 4.4]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[-4.1, 2.55, 0]}>
          <boxGeometry args={[1.45, 1.85, 0.14]} />
          <meshStandardMaterial color="#065f46" roughness={0.5} />
        </mesh>
        {/* Landing gear */}
        {gearDown &&
          [-2.8, 2.8].map((gz, i) => (
            <group key={`dcg-${i}`} position={[2.1, 0.52, gz]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.06, 0.06, 1.0, 8]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
              <mesh castShadow position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.34, 0.34, 0.2, 12]} />
                <meshStandardMaterial color="#111827" roughness={0.85} />
              </mesh>
            </group>
          ))}
      </group>
    );
  }

  // Jetliners: Boeing 707 (1980, 4 engines) or Biman Bangladesh Boeing 787 Dreamliner (2026, 2 large turbofans)
  const is707 = type === 'b707';
  const fuseLen = is707 ? 15.5 : 19.5;
  const fuseRad = is707 ? 0.96 : 1.32;
  const wingSpan = is707 ? 16.5 : 21.0;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Sleek pressurized white fuselage */}
      <mesh castShadow receiveShadow position={[0, fuseRad + 1.0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[fuseRad, fuseRad, fuseLen, 20]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.18} />
      </mesh>
      {/* Aerodynamic nose cone + dark cockpit windscreen */}
      <mesh castShadow position={[fuseLen / 2 + 0.95, fuseRad + 0.92, 0]} scale={[1.6, 0.92, 0.94]}>
        <sphereGeometry args={[fuseRad, 18, 14]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.26} metalness={0.18} />
      </mesh>
      <mesh position={[fuseLen / 2 + 1.1, fuseRad + 1.24, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.9, 0.34, fuseRad * 1.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.65} />
      </mesh>
      {/* Tapered tail cone */}
      <mesh castShadow position={[-fuseLen / 2 - 1.3, fuseRad + 1.08, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.28, fuseRad, 2.8, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.18} />
      </mesh>

      {/* Red-and-Green Bangladesh Airline Cheatline & Tail Fin */}
      <mesh position={[0, fuseRad + 0.98, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[fuseRad + 0.012, fuseRad + 0.012, fuseLen * 0.92, 20, 1, true, 0.4, 0.3]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* Illuminated passenger cabin window strip */}
      {[-1, 1].map((side) => (
        <mesh key={`win-${side}`} position={[0.4, fuseRad + 1.22, side * (fuseRad - 0.04)]}>
          <boxGeometry args={[fuseLen * 0.78, 0.19, 0.1]} />
          <meshStandardMaterial
            color={lightsOn ? '#fef08a' : '#1e293b'}
            emissive={lightsOn ? '#f59e0b' : '#000000'}
            emissiveIntensity={lightsOn ? 1.5 : 0}
            roughness={0.15}
          />
        </mesh>
      ))}

      {/* Swept Wings (Left & Right) */}
      {[-1, 1].map((side) => (
        <group key={`wing-${side}`} position={[0.8, fuseRad + 0.55, 0]}>
          <mesh
            castShadow
            receiveShadow
            position={[-1.1, 0.12, side * (wingSpan * 0.27)]}
            rotation={[side * -0.05, side * 0.42, 0]}
          >
            <boxGeometry args={[2.75, 0.22, wingSpan * 0.52]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.35} />
          </mesh>
          {/* Modern raked wingtips on 787 */}
          {!is707 && (
            <mesh
              castShadow
              position={[-3.3, 0.55, side * (wingSpan * 0.52)]}
              rotation={[side * -0.25, side * 0.62, 0]}
            >
              <boxGeometry args={[1.1, 0.52, 1.35]} />
              <meshStandardMaterial color="#dc2626" roughness={0.35} />
            </mesh>
          )}
          {/* Nav lights on wingtips */}
          {lightsOn && (
            <mesh position={[-3.3, 0.4, side * (wingSpan * 0.52)]}>
              <sphereGeometry args={[0.14, 8, 8]} />
              <meshBasicMaterial color={side === -1 ? '#ef4444' : '#22c55e'} />
            </mesh>
          )}
        </group>
      ))}

      {/* Underwing Turbofan Engines (4 for B707, 2 large chevron turbofans for B787) */}
      {(is707 ? [-3.4, -6.2, 3.4, 6.2] : [-3.8, 3.8]).map((ez, idx) => {
        const outer = is707 && Math.abs(ez) > 5;
        const ex = outer ? -0.4 : 1.4;
        const er = is707 ? 0.38 : 0.66;
        return (
          <group key={`eng-${idx}`} position={[ex, fuseRad + 0.08, ez]}>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[er, er * 0.92, is707 ? 2.1 : 2.65, 16]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.45} />
            </mesh>
            {/* Dark turbine intake fan */}
            <mesh position={[is707 ? 1.06 : 1.34, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[er * 0.85, er * 0.85, 0.08, 16]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.25} />
            </mesh>
          </group>
        );
      })}

      {/* Vertical Tail Stabilizer — Biman Red & Green Heritage Livery */}
      <group position={[-fuseLen / 2 - 1.25, fuseRad + 2.7, 0]}>
        <mesh castShadow rotation={[0, 0, 0.35]}>
          <boxGeometry args={[2.7, 3.45, 0.18]} />
          <meshStandardMaterial color="#065f46" roughness={0.38} />
        </mesh>
        {/* Red sun disc emblem on tail */}
        {[-0.1, 0.1].map((tz, i) => (
          <mesh key={`tsun-${i}`} position={[-0.1, 0.15, tz]} rotation={[0, tz > 0 ? 0 : Math.PI, 0]}>
            <circleGeometry args={[0.72, 18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
        ))}
      </group>
      {/* Horizontal Tailplane */}
      <mesh castShadow position={[-fuseLen / 2 - 1.45, fuseRad + 1.25, 0]}>
        <boxGeometry args={[1.65, 0.14, 6.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.38} metalness={0.3} />
      </mesh>

      {/* Tricycle Landing Gear + Nose Landing Lights */}
      {gearDown && (
        <group>
          <mesh castShadow position={[fuseLen / 2 - 0.6, 0.55, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 1.1, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh castShadow position={[fuseLen / 2 - 0.6, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.28, 12]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          {lightsOn && (
            <mesh position={[fuseLen / 2 + 0.1, 0.65, 0]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshBasicMaterial color="#fef9c3" />
            </mesh>
          )}
          {[-1.7, 1.7].map((mz, i) => (
            <group key={`mg-${i}`} position={[-0.4, 0.55, mz]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.09, 0.09, 1.15, 8]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
              <mesh castShadow position={[0, 0.16 - 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.35, 0.35, 0.45, 14]} />
                <meshStandardMaterial color="#111827" />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/**
 * Articulated 3D Passenger Boarding Bridge (Jetway) connecting Terminal 3 Concourse to Aircraft.
 */
export const BoardingBridge3D: React.FC<{
  position: [number, number, number];
  length?: number;
  yaw?: number;
  lightsOn?: boolean;
}> = ({ position, length = 7.5, yaw = 0, lightsOn = false }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    {/* Rotunda glass connector */}
    <mesh castShadow position={[0, 3.3, 0]}>
      <cylinderGeometry args={[0.75, 0.75, 1.65, 12]} />
      <meshStandardMaterial color="#475569" metalness={0.45} roughness={0.4} />
    </mesh>
    {/* Glass-sided bridge tunnel */}
    <mesh castShadow position={[0, 3.3, -length / 2]}>
      <boxGeometry args={[1.15, 1.45, length]} />
      <meshStandardMaterial
        color={lightsOn ? '#fde68a' : '#94a3b8'}
        emissive={lightsOn ? '#f59e0b' : '#000000'}
        emissiveIntensity={lightsOn ? 0.35 : 0}
        metalness={0.4}
        roughness={0.3}
      />
    </mesh>
    {/* Support drive column & wheels */}
    <mesh castShadow position={[0, 1.55, -length + 1.1]}>
      <cylinderGeometry args={[0.2, 0.24, 3.1, 8]} />
      <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
    </mesh>
    <mesh castShadow position={[0, 0.3, -length + 1.1]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.32, 0.32, 1.1, 10]} />
      <meshStandardMaterial color="#111827" roughness={0.85} />
    </mesh>
  </group>
);

/**
 * Tall Yellow Lattice Tower Crane for Terminal 3 Construction (Cues 12 & 13).
 */
export const TowerCrane3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  height?: number;
  t?: number;
}> = ({ position, rotationY = 0, height = 16, t = 0 }) => {
  const yaw = rotationY + Math.sin(t * 0.55) * 0.22;
  const trolleyX = 4.5 + Math.sin(t * 0.9) * 2.5;
  return (
    <group position={position}>
      {/* Concrete crane base */}
      <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
        <boxGeometry args={[2.2, 0.8, 2.2]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      {/* Lattice mast */}
      <mesh castShadow position={[0, height / 2 + 0.4, 0]}>
        <boxGeometry args={[0.85, height, 0.85]} />
        <meshStandardMaterial color="#eab308" metalness={0.35} roughness={0.45} />
      </mesh>
      {/* Slewing jib + counterweight */}
      <group position={[0, height + 0.6, 0]} rotation={[0, yaw, 0]}>
        <mesh castShadow position={[4.2, 0.35, 0]}>
          <boxGeometry args={[14.5, 0.65, 0.72]} />
          <meshStandardMaterial color="#facc15" metalness={0.35} roughness={0.45} />
        </mesh>
        {/* Operator cab */}
        <mesh castShadow position={[0.65, -0.35, 0.55]}>
          <boxGeometry args={[0.95, 1.0, 0.8]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} />
        </mesh>
        {/* Counterweight block */}
        <mesh castShadow position={[-3.2, 0.1, 0]}>
          <boxGeometry args={[1.8, 1.2, 1.1]} />
          <meshStandardMaterial color="#475569" roughness={0.8} />
        </mesh>
        {/* Hanging cable & steel beam load */}
        <mesh position={[trolleyX, -2.8, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 5.6, 6]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh castShadow position={[trolleyX, -5.6, 0]}>
          <boxGeometry args={[2.2, 0.35, 0.55]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Full 3D Hazrat Shahjalal International Airport Terminal 3 Complex:
 * - Sculpted gull-wing cantilevered roof + timber-slat soffit ceiling
 * - Towering glass curtain-wall facade with steel V-diagrid struts
 * - Elevated departure viaduct + ground arrival road + flagpoles
 * - Airside concourse with 12 boarding bridges + parked Boeing 777/787s
 * - Optional adjacent runway, Terminal 1/2 + ATC Control Tower, and Dhaka skyline!
 */
export const Terminal3Building3D: React.FC<{
  t: number;
  glassMode?: 'day' | 'evening' | 'night' | 'dim_empty';
  buildProgress?: number; // 0..1 for 2020-21 construction
  showScaffolding?: boolean;
  flagEra?: AhsanFlagType;
  showBridges?: boolean;
  aircraftCount?: number;
  festiveLights?: boolean;
  showSignboard?: boolean;
  showRunway?: boolean;
  showT12?: boolean;
  skylineDensity?: number;
  mood: EraMoodConfig;
}> = ({
  t,
  glassMode = 'day',
  buildProgress = 1,
  showScaffolding = false,
  flagEra = 'bangladesh',
  showBridges = true,
  aircraftCount = 3,
  festiveLights = false,
  showSignboard = true,
  showRunway = true,
  showT12 = false,
  skylineDensity = 0.85,
  mood,
}) => {
  const glassTex = useMemo(() => getGlassCurtainWallTextures(glassMode, 6, 2), [glassMode]);
  const woodCeilTex = useMemo(() => getWoodCeilingTextures(6, 3), []);
  const roofGeo = useMemo(() => createTerminal3RoofGeo(44, 17, 28, 14), []);
  const runwayTex = useMemo(() => getRunwayAsphaltTexture(5, 1), []);
  const signTex = useMemo(() => getTerminalNameplateTexture('t3_2026'), []);
  const t1SignTex = useMemo(() => getTerminalNameplateTexture('shahjalal_2010'), []);
  const grassTex = useMemo(() => getGrassTexture(18, 18, mood.mutedGrass), [mood.mutedGrass]);

  const skylineBuildings = useMemo(() => {
    const palette = ['#cbd5e1', '#94a3b8', '#d6d0c4', '#b8c4cf'];
    return Array.from({ length: 24 }).map((_, i) => ({
      x: -72 + (i / 23) * 144 + Math.sin(i * 2.1) * 1.6,
      z: -66 - (i % 3) * 8.0,
      w: 3.4 + (i % 3) * 1.2,
      h: 7.5 + ((i * 13) % 10) * 1.2,
      d: 3.2 + ((i + 1) % 3) * 1.0,
      col: palette[i % palette.length],
    }));
  }, []);

  const skylineTextures = useMemo(() => {
    const map = new Map<string, THREE.CanvasTexture>();
    for (const c of ['#cbd5e1', '#94a3b8', '#d6d0c4', '#b8c4cf']) {
      map.set(c, getSkylineBuildingTexture(c));
    }
    return map;
  }, []);

  const lightsOn = glassMode === 'evening' || glassMode === 'night';
  const glassHeight = Math.max(0.5, 8.6 * Math.min(1, buildProgress * 1.15));

  return (
    <group>
      {/* Vast Airport Grounds */}
      <mesh receiveShadow position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* Airside Concrete Apron */}
      <mesh receiveShadow position={[0, 0.01, -24]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 32]} />
        <meshStandardMaterial color="#8b929a" roughness={0.88} />
      </mesh>

      {/* Active Runway & Taxiway Parallel Behind Airside Apron */}
      {showRunway && (
        <group position={[0, 0.03, -48]}>
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[190, 12.5]} />
            <meshStandardMaterial map={runwayTex} roughness={0.84} />
          </mesh>
          {/* Runway edge beacon lights */}
          {lightsOn &&
            Array.from({ length: 18 }).map((_, i) => (
              <React.Fragment key={`rl-${i}`}>
                <mesh position={[-52 + i * 6.2, 0.14, -5.8]}>
                  <sphereGeometry args={[0.14, 6, 6]} />
                  <meshBasicMaterial color="#fef08a" />
                </mesh>
                <mesh position={[-52 + i * 6.2, 0.14, 5.8]}>
                  <sphereGeometry args={[0.14, 6, 6]} />
                  <meshBasicMaterial color="#fef08a" />
                </mesh>
              </React.Fragment>
            ))}
        </group>
      )}

      {/* Landside Drop-off Plaza & Elevated Departure Viaduct Roadway */}
      <mesh receiveShadow position={[0, 0.02, 13.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 18]} />
        <meshStandardMaterial color="#3b4048" roughness={0.88} />
      </mesh>
      {/* Elevated Departure Viaduct Deck */}
      <group position={[0, 3.2, 10.6]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[58, 0.55, 5.8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
        {/* Viaduct safety parapet */}
        <mesh castShadow position={[0, 0.55, 2.8]}>
          <boxGeometry args={[58, 0.65, 0.22]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.75} />
        </mesh>
        {/* Support piers */}
        {[-22, -14, -6, 2, 10, 18].map((px, i) => (
          <mesh key={`vp-${i}`} castShadow position={[px, -1.6, 0]}>
            <cylinderGeometry args={[0.42, 0.48, 3.2, 10]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.82} />
          </mesh>
        ))}
      </group>

      {/* MAIN TERMINAL 3 BUILDING STRUCTURE */}
      <group position={[0, 0, 0]}>
        {/* Structural floor plinth */}
        <mesh castShadow receiveShadow position={[0, 0.45, -1.5]}>
          <boxGeometry args={[42, 0.9, 15]} />
          <meshStandardMaterial color="#d4d8dd" roughness={0.75} />
        </mesh>

        {/* Warm Lit Interior Atrium Core (visible behind glass wall!) */}
        <mesh position={[0, 4.4, -1.8]}>
          <boxGeometry args={[39.2, 7.6, 11.4]} />
          <meshStandardMaterial
            color={lightsOn ? '#fde68a' : glassMode === 'dim_empty' ? '#334155' : '#94a3b8'}
            emissive={lightsOn ? '#f59e0b' : '#000000'}
            emissiveIntensity={lightsOn ? 0.55 : 0}
            roughness={0.5}
          />
        </mesh>

        {/* Massive Sloped Glass Curtain Wall Facade (Landside & Airside) */}
        <mesh castShadow receiveShadow position={[0, 0.9 + glassHeight / 2, 4.8]}>
          <boxGeometry args={[40.5, glassHeight, 0.32]} />
          <meshStandardMaterial
            map={glassTex.map}
            bumpMap={glassTex.bumpMap}
            bumpScale={0.04}
            roughness={0.14}
            metalness={0.55}
            transparent
            opacity={0.88}
          />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.9 + glassHeight / 2, -8.2]}>
          <boxGeometry args={[40.5, glassHeight, 0.32]} />
          <meshStandardMaterial
            map={glassTex.map}
            bumpMap={glassTex.bumpMap}
            bumpScale={0.04}
            roughness={0.14}
            metalness={0.55}
          />
        </mesh>

        {/* Architectural Steel V-Strut Columns Supporting Cantilevered Canopy */}
        {[-17, -11.5, -6, 0, 6, 11.5, 17].map((vx, i) => (
          <group key={`vstrut-${i}`} position={[vx, 0.9, 6.4]}>
            <mesh castShadow position={[-0.7, 4.4, 0.6]} rotation={[0.14, 0, 0.16]}>
              <cylinderGeometry args={[0.16, 0.22, 9.2, 8]} />
              <meshStandardMaterial
                color={festiveLights ? (i % 2 === 0 ? '#16a34a' : '#ef4444') : '#e2e8f0'}
                emissive={festiveLights ? (i % 2 === 0 ? '#15803d' : '#b91c1c') : '#000000'}
                emissiveIntensity={festiveLights ? 0.65 : 0}
                metalness={0.5}
                roughness={0.35}
              />
            </mesh>
            <mesh castShadow position={[0.7, 4.4, 0.6]} rotation={[0.14, 0, -0.16]}>
              <cylinderGeometry args={[0.16, 0.22, 9.2, 8]} />
              <meshStandardMaterial
                color={festiveLights ? (i % 2 === 0 ? '#ef4444' : '#16a34a') : '#e2e8f0'}
                emissive={festiveLights ? (i % 2 === 0 ? '#b91c1c' : '#15803d') : '#000000'}
                emissiveIntensity={festiveLights ? 0.65 : 0}
                metalness={0.5}
                roughness={0.35}
              />
            </mesh>
          </group>
        ))}

        {/* Sweeping Sculpted Gull-Wing Roof Canopy + Warm Timber-Slat Soffit */}
        {buildProgress > 0.35 && (
          <group position={[0, 9.5, 0.4]}>
            {/* Exposed steel space-frame trusses during construction */}
            {showScaffolding &&
              Array.from({ length: 11 }).map((_, ti) => (
                <mesh key={`truss-${ti}`} castShadow position={[-20 + ti * 4, -0.15, 0]}>
                  <boxGeometry args={[0.28, 0.55, 16.5]} />
                  <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.4} />
                </mesh>
              ))}
            {/* Top titanium-silver aerodynamic roof skin (scales along X with buildProgress) */}
            <group scale={[Math.min(1, (buildProgress - 0.25) / 0.75), 1, 1]}>
              <mesh castShadow receiveShadow geometry={roofGeo} position={[0, 0.18, 0]}>
                <meshStandardMaterial color="#dce2e8" metalness={0.48} roughness={0.34} />
              </mesh>
              {/* Warm timber-slat soffit underside */}
              <mesh geometry={roofGeo} position={[0, -0.08, 0]}>
                <meshStandardMaterial
                  map={woodCeilTex.map}
                  bumpMap={woodCeilTex.bumpMap}
                  bumpScale={0.03}
                  roughness={0.62}
                  side={THREE.BackSide}
                />
              </mesh>
              {/* Roof Skylight Glazing Strips */}
              {[-6, 0, 6].map((sx, i) => (
                <mesh key={`sky-${i}`} position={[sx, 1.32, -1.2]} rotation={[0, 0, 0]}>
                  <boxGeometry args={[3.4, 0.16, 10.5]} />
                  <meshStandardMaterial
                    color={lightsOn ? '#fef08a' : '#7dd3fc'}
                    emissive={lightsOn ? '#f59e0b' : '#000000'}
                    emissiveIntensity={lightsOn ? 0.8 : 0}
                    roughness={0.18}
                    metalness={0.4}
                  />
                </mesh>
              ))}
            </group>
          </group>
        )}

        {/* Architectural Fascia Nameplate on Front Overhang */}
        {showSignboard && buildProgress > 0.8 && (
          <mesh castShadow position={[0, 8.95, 8.45]}>
            <boxGeometry args={[9.4, 2.05, 0.18]} />
            <meshStandardMaterial map={signTex} roughness={0.38} />
          </mesh>
        )}

        {/* Flagpole in Front Plaza */}
        <AhsanFlag3D era={flagEra} position={[18.5, 0, 12.2]} t={t} poleHeight={9.2} scale={1.15} />

        {/* Airside Concourse Boarding Bridges (12 Jetways represented along Airside Pier) */}
        {showBridges && (
          <group position={[0, 0, -8.4]}>
            {Array.from({ length: 12 }).map((_, bi) => {
              const bx = -18.5 + bi * 3.35;
              const yaw = (bi % 2 === 0 ? 0.08 : -0.08);
              return (
                <BoardingBridge3D
                  key={`jb-${bi}`}
                  position={[bx, 0, 0]}
                  length={6.6}
                  yaw={yaw}
                  lightsOn={lightsOn}
                />
              );
            })}
          </group>
        )}

        {/* Parked Widebody Boeing 777/787 Jets at Boarding Bridges */}
        {aircraftCount >= 1 && (
          <Aircraft3D
            type="b787"
            position={[-9.5, 0, -21.5]}
            rotation={[0, -Math.PI / 2, 0]}
            t={t}
            scale={0.78}
            lightsOn={lightsOn}
          />
        )}
        {aircraftCount >= 2 && (
          <Aircraft3D
            type="b787"
            position={[7.5, 0, -21.5]}
            rotation={[0, -Math.PI / 2, 0]}
            t={t}
            scale={0.78}
            lightsOn={lightsOn}
          />
        )}
        {aircraftCount >= 3 && (
          <Aircraft3D
            type="b787"
            position={[18.5, 0, -22.5]}
            rotation={[0, -Math.PI / 2 - 0.12, 0]}
            t={t}
            scale={0.74}
            lightsOn={lightsOn}
          />
        )}
      </group>

      {/* Optional Adjacent Original Terminals 1 & 2 + Dhaka ATC Control Tower (for Aerial Establishing Shots!) */}
      {showT12 && (
        <group position={[-44, 0, -4]}>
          {/* Original 1980s Curved Concrete Terminal 1 & 2 */}
          <mesh castShadow receiveShadow position={[0, 3.2, 0]}>
            <boxGeometry args={[28, 6.4, 11]} />
            <meshStandardMaterial color="#d6cfc2" roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0, 6.6, 0]}>
            <boxGeometry args={[29.5, 0.7, 12.4]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.75} />
          </mesh>
          <mesh position={[0, 3.4, 5.56]}>
            <boxGeometry args={[24, 3.6, 0.12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.4} />
          </mesh>
          <mesh position={[0, 5.6, 5.66]}>
            <boxGeometry args={[9.5, 1.8, 0.14]} />
            <meshStandardMaterial map={t1SignTex} roughness={0.5} />
          </mesh>
          {/* Iconic Dhaka ATC Control Tower */}
          <group position={[16.5, 0, -3]}>
            <mesh castShadow receiveShadow position={[0, 8.5, 0]}>
              <cylinderGeometry args={[1.35, 1.85, 17, 16]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
            </mesh>
            <mesh castShadow position={[0, 17.8, 0]}>
              <cylinderGeometry args={[2.55, 1.6, 2.2, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.55} />
            </mesh>
            <mesh castShadow position={[0, 19.1, 0]}>
              <cylinderGeometry args={[2.8, 2.8, 0.45, 16]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
            </mesh>
            {/* Rotating radar dish */}
            <mesh position={[0, 20.1, 0]} rotation={[0, t * 1.4, 0]}>
              <boxGeometry args={[2.2, 0.45, 0.16]} />
              <meshStandardMaterial color="#ef4444" roughness={0.4} />
            </mesh>
          </group>
        </group>
      )}

      {/* Distant Dhaka City Skyline Behind Landside Airport Road */}
      {skylineDensity > 0 && (
        <group>
          {skylineBuildings.slice(0, Math.round(skylineBuildings.length * skylineDensity)).map((b, i) => (
            <mesh key={`hsky-${i}`} position={[b.x, b.h / 2, b.z]}>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial map={skylineTextures.get(b.col)} roughness={0.85} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
