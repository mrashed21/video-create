import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getGrassTexture, getWaterBumpTexture } from './heritageTextures';
import {
  getConcreteDomeTextures,
  getCoolingTowerTextures,
  getRussianFlagTexture,
  getTurbineCladdingTexture,
} from './rooppurTextures';
import {
  EraMoodConfig,
  FacetedTree3D,
  MughalBoat3D,
  PalmTree3D,
} from './HeritageProps3D';
import { AhsanFlag3D, Sailboat3D } from './AhsanManzil3D';

/**
 * Authentic Hyperbolic Cooling Tower LatheGeometry (VVER-1200 Rooppur 175m tall natural-draft towers).
 */
export function createHyperbolicTowerGeo(
  height = 14.2,
  rBase = 3.55,
  rWaist = 2.15,
  rTop = 2.42,
  radialSegs = 28,
  heightSegs = 22
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const yWaist = height * 0.72;
  for (let i = 0; i <= heightSegs; i++) {
    const u = i / heightSegs;
    const y = u * height;
    let r: number;
    if (y <= yWaist) {
      const k = (yWaist - y) / yWaist;
      r = rWaist + (rBase - rWaist) * Math.pow(k, 1.72);
    } else {
      const k = (y - yWaist) / (height - yWaist);
      r = rWaist + (rTop - rWaist) * Math.pow(k, 1.45);
    }
    pts.push(new THREE.Vector2(r, y));
  }
  // Rim thickness lip
  pts.push(new THREE.Vector2(rTop - 0.18, height));
  pts.push(new THREE.Vector2(rTop - 0.2, height - 0.65));
  return new THREE.LatheGeometry(pts, radialSegs);
}

/**
 * Giant Hyperbolic Concrete Cooling Tower with diagonal base struts & volumetric rising steam plume.
 */
export const CoolingTower3D: React.FC<{
  position: [number, number, number];
  t: number;
  scale?: number;
  steamIntensity?: number;
  seed?: number;
  nightGlow?: boolean;
}> = ({
  position,
  t,
  scale = 1,
  steamIntensity = 1,
  seed = 1,
  nightGlow = false,
}) => {
  const towerGeo = useMemo(() => createHyperbolicTowerGeo(), []);
  const ctTex = useMemo(() => getCoolingTowerTextures(6, 4), []);

  const strutAngles = useMemo(
    () => Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2),
    []
  );

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Dark cooling water basin ring */}
      <mesh receiveShadow position={[0, 0.35, 0]}>
        <cylinderGeometry args={[3.85, 4.0, 0.7, 28]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.55, 24]} />
        <meshStandardMaterial color="#164e63" roughness={0.22} metalness={0.3} />
      </mesh>

      {/* Diagonal V-Strut Air Intake Colonnade */}
      {strutAngles.map((ang, i) => {
        const rx = Math.cos(ang) * 3.45;
        const rz = Math.sin(ang) * 3.45;
        return (
          <mesh
            key={`st-${i}`}
            castShadow
            position={[rx, 1.3, rz]}
            rotation={[Math.sin(ang) * 0.25, -ang, (i % 2 === 0 ? 1 : -1) * 0.22]}
          >
            <cylinderGeometry args={[0.11, 0.13, 1.45, 6]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.82} />
          </mesh>
        );
      })}

      {/* Main Hyperbolic Reinforced Concrete Shell */}
      <mesh castShadow receiveShadow geometry={towerGeo} position={[0, 1.85, 0]}>
        <meshStandardMaterial
          map={ctTex.map}
          bumpMap={ctTex.bumpMap}
          bumpScale={0.08}
          roughness={0.84}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Aviation Warning Red Band near top */}
      <mesh position={[0, 15.1, 0]}>
        <cylinderGeometry args={[2.46, 2.38, 0.55, 28, 1, true]} />
        <meshStandardMaterial color="#dc2626" roughness={0.62} />
      </mesh>
      {/* Top Rim Aircraft Beacons */}
      {[0, Math.PI].map((a, i) => (
        <mesh key={`bc-${i}`} position={[Math.cos(a) * 2.44, 16.25, Math.sin(a) * 2.44]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      ))}

      {/* Volumetric Soft Wispy Rising Steam Plume */}
      {steamIntensity > 0.05 && (
        <group position={[0, 16.1, 0]}>
          {Array.from({ length: 14 }).map((_, idx) => {
            const cycle = (t * 0.22 + idx / 14 + seed * 0.19) % 1;
            const py = cycle * 11.8;
            const px =
              Math.pow(cycle, 1.35) * 4.8 +
              Math.sin(t * 1.1 + idx * 2.1 + seed) * (0.4 + cycle * 0.8);
            const pz =
              Math.cos(t * 0.9 + idx * 1.7 + seed) * (0.45 + cycle * 0.7) -
              cycle * 1.2;
            const rad = (1.45 + cycle * 2.55) * (0.72 + 0.28 * steamIntensity);
            const fade = Math.sin(cycle * Math.PI) * 0.25 * steamIntensity;
            return (
              <mesh key={`stm-${idx}`} position={[px, py, pz]} scale={[1.18, 0.84, 1.05]}>
                <sphereGeometry args={[rad, 12, 10]} />
                <meshStandardMaterial
                  color={nightGlow ? '#dbeafe' : '#fff7ed'}
                  emissive={nightGlow ? '#60a5fa' : '#f1f5f9'}
                  emissiveIntensity={nightGlow ? 0.28 : 0.1}
                  transparent
                  opacity={fade}
                  roughness={1}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/**
 * Iconic White VVER-1200 Cylindrical Containment Dome + Auxiliary Nuclear Island Wing.
 */
export const ContainmentDome3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  buildProgress?: number; // 1 = finished white dome, 0.55 = half-built concrete ring
  lightsOn?: boolean;
  highlightEmissive?: string;
  auxSide?: 'left' | 'right';
}> = ({
  position,
  scale = 1,
  buildProgress = 1,
  lightsOn = false,
  highlightEmissive,
  auxSide = 'left',
}) => {
  const domeTex = useMemo(() => getConcreteDomeTextures(5, 3), []);
  const wallH = 8.4 * Math.min(1, Math.max(0.25, buildProgress / 0.78));
  const showDomeCap = buildProgress >= 0.82;
  const auxDir = auxSide === 'left' ? -1 : 1;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Reinforced Concrete Pedestal / Base Collar */}
      <mesh castShadow receiveShadow position={[0, 1.1, 0]}>
        <boxGeometry args={[8.8, 2.2, 8.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>
      {/* Signature Blue Architectural Accent Band around Auxiliary Base */}
      <mesh position={[0, 2.02, 0]}>
        <boxGeometry args={[8.92, 0.36, 8.92]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.45} metalness={0.2} />
      </mesh>

      {/* Main White Cylindrical Containment Shell */}
      <mesh castShadow receiveShadow position={[0, 2.2 + wallH / 2, 0]}>
        <cylinderGeometry args={[3.45, 3.55, wallH, 32]} />
        <meshStandardMaterial
          map={domeTex.map}
          bumpMap={domeTex.bumpMap}
          bumpScale={0.06}
          roughness={0.74}
          emissive={highlightEmissive ?? '#000000'}
          emissiveIntensity={highlightEmissive ? 0.25 : 0}
        />
      </mesh>

      {/* Vertical Prestress Buttress Ribs around cylinder */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={`rib-${i}`}
            castShadow
            position={[Math.cos(a) * 3.5, 2.2 + wallH / 2, Math.sin(a) * 3.5]}
            rotation={[0, -a, 0]}
          >
            <boxGeometry args={[0.26, wallH, 0.32]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
          </mesh>
        );
      })}

      {/* Circular Equipment Hatch on front face */}
      <mesh castShadow position={[0, 4.4, 3.48]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.92, 0.98, 0.36, 20]} />
        <meshStandardMaterial color="#64748b" metalness={0.45} roughness={0.42} />
      </mesh>

      {/* Polar Crane Ring Collar + Iconic White Hemispherical Dome */}
      {showDomeCap ? (
        <group position={[0, 2.2 + wallH, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[3.62, 3.56, 0.52, 32]} />
            <meshStandardMaterial color="#dce3ec" roughness={0.7} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.15, 0]}>
            <sphereGeometry args={[3.46, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial
              map={domeTex.map}
              bumpMap={domeTex.bumpMap}
              bumpScale={0.04}
              roughness={0.68}
              emissive={highlightEmissive ?? '#000000'}
              emissiveIntensity={highlightEmissive ? 0.28 : 0}
            />
          </mesh>
          {/* Passive Heat Removal Chimney Cap + Red Aviation Beacon */}
          <mesh castShadow position={[0, 3.55, 0]}>
            <cylinderGeometry args={[0.42, 0.56, 0.85, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
          </mesh>
          <mesh position={[0, 4.18, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
      ) : (
        /* Exposed Steel Rebar & Formwork Ring when under construction */
        <group position={[0, 2.2 + wallH, 0]}>
          <mesh>
            <torusGeometry args={[3.45, 0.22, 8, 28]} />
            <meshStandardMaterial color="#92400e" roughness={0.82} />
          </mesh>
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return (
              <mesh key={`rb-${i}`} position={[Math.cos(a) * 3.45, 0.7, Math.sin(a) * 3.45]}>
                <cylinderGeometry args={[0.045, 0.045, 1.4, 6]} />
                <meshStandardMaterial color="#78350f" metalness={0.4} roughness={0.7} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Adjacent Nuclear Auxiliary Wing + Ventilation Stack (mirrored cleanly on outer side!) */}
      <mesh castShadow receiveShadow position={[auxDir * 4.8, 3.1, -0.5]}>
        <boxGeometry args={[2.8, 6.2, 6.2]} />
        <meshStandardMaterial color="#d5dde6" roughness={0.78} />
      </mesh>
      <mesh castShadow position={[auxDir * 5.4, 8.8, -1.6]}>
        <cylinderGeometry args={[0.36, 0.48, 6.4, 14]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
      </mesh>
      <mesh position={[auxDir * 5.4, 11.4, -1.6]}>
        <cylinderGeometry args={[0.38, 0.4, 0.8, 14]} />
        <meshStandardMaterial color="#dc2626" roughness={0.55} />
      </mesh>

      {/* Floodlight Glow Ring at Night/Dusk */}
      {lightsOn && (
        <pointLight position={[0, 7.5, 5.2]} intensity={3.6} distance={18} color="#fff7ed" />
      )}
    </group>
  );
};

/**
 * Industrial Corrugated-Steel Turbine Hall Building (aligned beside each reactor unit).
 */
export const TurbineHall3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  lightsOn?: boolean;
  highlightEmissive?: string;
}> = ({ position, scale = 1, lightsOn = false, highlightEmissive }) => {
  const cladding = useMemo(() => getTurbineCladdingTexture(lightsOn), [lightsOn]);
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh castShadow receiveShadow position={[0, 2.7, 0]}>
        <boxGeometry args={[9.4, 5.4, 4.8]} />
        <meshStandardMaterial
          map={cladding}
          roughness={0.48}
          metalness={0.32}
          emissive={highlightEmissive ?? (lightsOn ? '#fde68a' : '#000000')}
          emissiveIntensity={highlightEmissive ? 0.3 : lightsOn ? 0.16 : 0}
        />
      </mesh>
      {/* Roof parapet & industrial air vents */}
      <mesh castShadow position={[0, 5.58, 0]}>
        <boxGeometry args={[9.6, 0.36, 5.0]} />
        <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.5} />
      </mesh>
      {[-2.8, 0, 2.8].map((vx, i) => (
        <mesh key={`tv-${i}`} castShadow position={[vx, 6.1, 0]}>
          <boxGeometry args={[1.4, 0.72, 1.6]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.45} roughness={0.42} />
        </mesh>
      ))}
      {/* Twin Heavy Steam Pipe Bridge toward Reactor */}
      {[-0.9, 0.9].map((px, i) => (
        <mesh key={`sp-${i}`} castShadow position={[px, 4.4, -3.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 2.6, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Tall Steel-Lattice High-Voltage 400kV Transmission Pylon (ট্রান্সমিশন টাওয়ার).
 */
export const TransmissionTower3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* 4 Tapered Corner Legs */}
    {[
      [-0.75, -0.75, 0.11, -0.11],
      [0.75, -0.75, -0.11, -0.11],
      [-0.75, 0.75, 0.11, 0.11],
      [0.75, 0.75, -0.11, 0.11],
    ].map(([lx, lz, rz, rx], i) => (
      <mesh key={`leg-${i}`} castShadow position={[lx, 5.8, lz]} rotation={[rx, 0, rz]}>
        <cylinderGeometry args={[0.06, 0.12, 12.0, 6]} />
        <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.38} />
      </mesh>
    ))}
    {/* Horizontal & X-Bracing Rings */}
    {[2.2, 4.6, 7.0, 9.2].map((by, i) => {
      const w = 1.85 - i * 0.34;
      return (
        <mesh key={`br-${i}`} position={[0, by, 0]}>
          <boxGeometry args={[w, 0.12, w]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.42} wireframe />
        </mesh>
      );
    })}
    {/* 3 Sets of High-Voltage Cross-Arms + Insulators */}
    {[
      [7.4, 5.4],
      [9.4, 4.8],
      [11.2, 3.6],
    ].map(([ay, aw], idx) => (
      <group key={`arm-${idx}`} position={[0, ay, 0]}>
        <mesh castShadow>
          <boxGeometry args={[aw, 0.22, 0.24]} />
          <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.38} />
        </mesh>
        {[-aw / 2 + 0.15, aw / 2 - 0.15].map((ix, j) => (
          <mesh key={`ins-${j}`} position={[ix, -0.35, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.58, 8]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.25} metalness={0.2} />
          </mesh>
        ))}
      </group>
    ))}
    {/* Lightning Spire Top */}
    <mesh position={[0, 12.3, 0]}>
      <coneGeometry args={[0.32, 1.5, 4]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.35} />
    </mesh>
  </group>
);

/**
 * Row of High-Voltage Transmission Towers with Sagging Cables & Animated Electric Grid Pulses!
 */
export const TransmissionCorridor3D: React.FC<{
  positions: Array<[number, number, number]>;
  t: number;
  pulseActive?: boolean;
  rotationY?: number;
}> = ({ positions, t, pulseActive = true, rotationY = 0 }) => {
  return (
    <group>
      {positions.map((pos, idx) => (
        <TransmissionTower3D key={`tw-${idx}`} position={pos} rotationY={rotationY} />
      ))}
      {/* Connecting Cables & Racing Golden-Cyan Grid Pulses */}
      {positions.slice(0, -1).map((a, idx) => {
        const b = positions[idx + 1];
        const dx = b[0] - a[0];
        const dz = b[2] - a[2];
        const len = Math.hypot(dx, dz);
        const midX = (a[0] + b[0]) / 2;
        const midZ = (a[2] + b[2]) / 2;
        const angY = Math.atan2(dx, dz);

        return (
          <group key={`wire-seg-${idx}`}>
            {[
              [-2.2, 6.9],
              [2.2, 6.9],
              [-1.9, 8.9],
              [1.9, 8.9],
            ].map(([lat, wy], wi) => {
              const ox = Math.cos(rotationY) * lat;
              const oz = -Math.sin(rotationY) * lat;
              const u = (t * 0.72 + idx * 0.25 + wi * 0.18) % 1;
              const px = a[0] + ox + dx * u;
              const pz = a[2] + oz + dz * u;
              const sag = Math.sin(u * Math.PI) * 0.65;
              return (
                <group key={`w-${wi}`}>
                  <mesh
                    position={[midX + ox, wy - 0.32, midZ + oz]}
                    rotation={[Math.PI / 2, 0, -angY]}
                  >
                    <cylinderGeometry args={[0.032, 0.032, len, 6]} />
                    <meshBasicMaterial color={pulseActive ? '#bae6fd' : '#334155'} />
                  </mesh>
                  {pulseActive && (
                    <mesh position={[px, wy - sag, pz]}>
                      <sphereGeometry args={[0.24, 10, 10]} />
                      <meshBasicMaterial color={wi % 2 === 0 ? '#fde047' : '#38bdf8'} />
                    </mesh>
                  )}
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/**
 * Waving 3D Russian Tricolor Flag (matching AhsanFlag3D wave physics).
 */
export const RussiaFlag3D: React.FC<{
  position: [number, number, number];
  t: number;
  poleHeight?: number;
  scale?: number;
}> = ({ position, t, poleHeight = 6.2, scale = 1 }) => {
  const flagTex = useMemo(() => getRussianFlagTexture(), []);
  const clothGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.3, 1.4, 16, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = Math.max(0, Math.min(1, (x + 1.15) / 2.3));
      const wave =
        Math.sin(u * 6.0 - t * 4.3 + 0.9) * 0.15 * Math.pow(u, 0.85) +
        Math.cos(u * 3.0 + y * 2.0 - t * 3.1) * 0.045 * u;
      pos.setZ(i, wave);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [t]);

  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh castShadow position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[0.055, 0.085, poleHeight, 10]} />
        <meshStandardMaterial color="#e2dfd7" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, poleHeight + 0.1, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh castShadow geometry={clothGeo} position={[1.18, poleHeight - 0.78, 0]}>
        <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} roughness={0.62} />
      </mesh>
    </group>
  );
};

/**
 * Radiation-Shielded TVEL Fresh/Spent Uranium Fuel Transport Cask (yellow/steel cylinder with impact collars).
 */
export const FuelCask3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* Steel Cradle Frame */}
    <mesh castShadow position={[0, 0.22, 0]}>
      <boxGeometry args={[3.4, 0.44, 1.45]} />
      <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
    </mesh>
    {/* Heavy Shielded Cylindrical Body */}
    <mesh castShadow position={[0, 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.56, 0.56, 3.1, 18]} />
      <meshStandardMaterial color="#eab308" metalness={0.3} roughness={0.38} />
    </mesh>
    {/* Shock-Absorber End Caps + Cooling Fins */}
    {[-1.55, 1.55].map((ex, i) => (
      <mesh key={`ec-${i}`} castShadow position={[ex, 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.64, 0.64, 0.34, 18]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.32} />
      </mesh>
    ))}
    {[-0.8, 0, 0.8].map((fx, i) => (
      <mesh key={`fn-${i}`} castShadow position={[fx, 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.61, 0.61, 0.1, 18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
    ))}
  </group>
);

/**
 * 1963 Rural Pabna Bullock Cart (গরুর গাড়ি) for Cue 4 riverbank survey scene.
 */
export const BullockCart3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* Wooden Bed + Bamboo Arched Cover */}
    <mesh castShadow position={[0, 0.82, 0]}>
      <boxGeometry args={[2.5, 0.18, 1.3]} />
      <meshStandardMaterial color="#784c28" roughness={0.9} />
    </mesh>
    <mesh castShadow position={[-0.15, 1.38, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.72, 0.72, 1.85, 12, 1, false, 0, Math.PI]} />
      <meshStandardMaterial color="#c8ab72" roughness={0.92} side={THREE.DoubleSide} />
    </mesh>
    {/* 2 Large Spoked Wooden Wheels */}
    {[-0.78, 0.78].map((wz, i) => (
      <group key={`bw-${i}`} position={[-0.1, 0.65, wz]}>
        <mesh castShadow>
          <torusGeometry args={[0.62, 0.06, 8, 18]} />
          <meshStandardMaterial color="#59351c" roughness={0.86} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.2, 0.06, 0.05]} />
          <meshStandardMaterial color="#59351c" roughness={0.86} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[1.2, 0.06, 0.05]} />
          <meshStandardMaterial color="#59351c" roughness={0.86} />
        </mesh>
      </group>
    ))}
    {/* Yoke Shaft & Pair of White Oxen */}
    <mesh castShadow position={[1.7, 0.85, 0]}>
      <boxGeometry args={[1.8, 0.08, 0.08]} />
      <meshStandardMaterial color="#6b4222" roughness={0.9} />
    </mesh>
    {[-0.45, 0.45].map((oz, i) => (
      <group key={`ox-${i}`} position={[2.25, 0, oz]}>
        <mesh castShadow position={[0, 0.88, 0]}>
          <boxGeometry args={[1.25, 0.58, 0.46]} />
          <meshStandardMaterial color={i === 0 ? '#ede6da' : '#d6cab8'} roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0.72, 1.05, 0]}>
          <boxGeometry args={[0.38, 0.34, 0.3]} />
          <meshStandardMaterial color="#e2d9c8" roughness={0.85} />
        </mesh>
        {[
          [-0.4, 0.36, -0.14],
          [-0.4, 0.36, 0.14],
          [0.4, 0.36, -0.14],
          [0.4, 0.36, 0.14],
        ].map(([lx, ly, lz], j) => (
          <mesh key={`ol-${j}`} castShadow position={[lx, ly, lz]}>
            <cylinderGeometry args={[0.055, 0.045, 0.72, 6]} />
            <meshStandardMaterial color="#c4b59e" roughness={0.88} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

/**
 * Full Photoreal-Leaning Low-Poly Rooppur Nuclear Power Plant Complex on the Padma Riverbank!
 * Features:
 * - Two white VVER-1200 containment domes (Unit 1 & Unit 2)
 * - Four giant hyperbolic cooling towers with animated volumetric steam plumes
 * - Two corrugated-steel & glass turbine halls
 * - High-voltage steel transmission tower corridor with live grid pulses
 * - Wide shimmering Padma River, protective stone revetment, boats, lush trees & Bangladesh flag
 */
export const RooppurPlantComplex3D: React.FC<{
  t: number;
  mood: EraMoodConfig;
  steamIntensity?: number;
  lightsOn?: boolean;
  gridPulse?: boolean;
  showBoats?: boolean;
  showBDFlag?: boolean;
  unit1Progress?: number;
  unit2Progress?: number;
  showTransmissionRow?: boolean;
}> = ({
  t,
  mood,
  steamIntensity = 1,
  lightsOn = false,
  gridPulse = true,
  showBoats = true,
  showBDFlag = true,
  unit1Progress = 1,
  unit2Progress = 1,
  showTransmissionRow = true,
}) => {
  const grassTex = useMemo(() => getGrassTexture(18, 14, mood.mutedGrass), [mood.mutedGrass]);
  const waterBump = useMemo(() => getWaterBumpTexture(18, 12), []);

  const towerRow: Array<[number, number, number]> = [
    [13.5, 0.5, 4.5],
    [22.0, 0.5, 0.8],
    [31.5, 0.5, -3.5],
    [42.0, 0.5, -8.5],
    [53.5, 0.5, -14.0],
  ];

  return (
    <group>
      {/* Wide Shimmering Padma River in Foreground (Z = +10 .. +80) */}
      <group position={[0, -0.45, 36]}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[220, 74]} />
          <meshStandardMaterial
            color={lightsOn ? '#0c2238' : mood.waterColor}
            roughness={0.14}
            metalness={0.44}
            bumpMap={waterBump}
            bumpScale={0.055}
          />
        </mesh>
        {/* Animated Sunlight / Dusk Reflection Glints on the Padma */}
        {Array.from({ length: 28 }).map((_, i) => {
          const rx = (((i * 7.4 + t * (0.55 + (i % 4) * 0.14)) % 68) - 34);
          const rz = -22 + (i % 8) * 3.4;
          return (
            <mesh key={`pg-${i}`} position={[rx, 0.04, rz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.6 + (i % 3) * 0.9, 0.12]} />
              <meshBasicMaterial
                color={lightsOn ? '#fde68a' : '#fff7ed'}
                transparent
                opacity={lightsOn ? 0.28 : 0.34}
              />
            </mesh>
          );
        })}
      </group>

      {/* Riverfront Padma Bank & Protected Industrial Site Plateau */}
      <mesh receiveShadow position={[0, 0.1, -24]}>
        <boxGeometry args={[200, 1.1, 70]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      {/* Concrete Plant Apron & Internal Service Road */}
      <mesh receiveShadow position={[0, 0.68, -7.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 30]} />
        <meshStandardMaterial color="#8d96a2" roughness={0.88} />
      </mesh>
      {/* Sloped Stone River-Training Riprap Embankment along Padma */}
      <mesh castShadow receiveShadow position={[0, 0.18, 10.6]} rotation={[0.42, 0, 0]}>
        <boxGeometry args={[200, 1.2, 2.2]} />
        <meshStandardMaterial color="#78716c" roughness={0.92} />
      </mesh>

      {/* UNIT 1 & UNIT 2: Twin White VVER-1200 Containment Domes */}
      <ContainmentDome3D
        position={[-6.8, 0.65, -4.5]}
        buildProgress={unit1Progress}
        lightsOn={lightsOn}
        auxSide="left"
      />
      <ContainmentDome3D
        position={[6.8, 0.65, -4.5]}
        buildProgress={unit2Progress}
        lightsOn={lightsOn}
        auxSide="right"
      />

      {/* Twin Corrugated-Steel Turbine Halls in front/beside domes */}
      <TurbineHall3D position={[-6.8, 0.65, 3.6]} scale={0.92} lightsOn={lightsOn} />
      <TurbineHall3D position={[6.8, 0.65, 3.6]} scale={0.92} lightsOn={lightsOn} />

      {/* FOUR GIANT HYPERBOLIC COOLING TOWERS behind the reactor units */}
      <CoolingTower3D
        position={[-14.5, 0.65, -18.0]}
        t={t}
        steamIntensity={steamIntensity}
        seed={1}
        nightGlow={lightsOn}
      />
      <CoolingTower3D
        position={[-5.2, 0.65, -20.5]}
        t={t}
        steamIntensity={steamIntensity}
        seed={2}
        nightGlow={lightsOn}
      />
      <CoolingTower3D
        position={[5.2, 0.65, -20.5]}
        t={t}
        steamIntensity={steamIntensity * 0.92}
        seed={3}
        nightGlow={lightsOn}
      />
      <CoolingTower3D
        position={[14.5, 0.65, -18.0]}
        t={t}
        steamIntensity={steamIntensity * 0.88}
        seed={4}
        nightGlow={lightsOn}
      />

      {/* Electrical Switchyard Transformers */}
      {[-1.5, 1.5].map((tx, i) => (
        <group key={`tr-${i}`} position={[15.2, 0.65, tx]}>
          <mesh castShadow position={[0, 1.2, 0]}>
            <boxGeometry args={[2.4, 2.4, 1.8]} />
            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.8, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 1.2, 8]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* High-Voltage Transmission Corridor Stretching Out to the National Grid */}
      {showTransmissionRow && (
        <TransmissionCorridor3D positions={towerRow} t={t} pulseActive={gridPulse} rotationY={-0.32} />
      )}

      {/* Bangladesh Flag waving proudly at the Padma Riverfront Promenade */}
      {showBDFlag && (
        <AhsanFlag3D era="bangladesh" position={[0, 0.65, 8.6]} t={t} poleHeight={7.8} scale={1.08} />
      )}

      {/* Green Pabna Riverfront Trees & Palms framing left/right banks */}
      <PalmTree3D position={[-21.5, 0.65, 6.2]} height={6.8} lean={0.55} t={t} seed={2} />
      <PalmTree3D position={[-18.2, 0.65, 7.6]} height={5.6} lean={-0.35} t={t} seed={4} />
      <FacetedTree3D position={[-24.0, 0.65, 2.5]} scale={1.35} color="#346b32" />
      <FacetedTree3D position={[23.5, 0.65, 6.4]} scale={1.25} color="#3b7537" />
      <PalmTree3D position={[26.0, 0.65, 7.2]} height={6.5} lean={-0.45} t={t} seed={6} />

      {/* Traditional Wooden Country Boats & Sailboat gliding gently across the Padma */}
      {showBoats && (
        <group>
          <MughalBoat3D
            position={[-9.5 + Math.sin(t * 0.25) * 3.2, -0.35, 16.5]}
            rotationY={0.12}
            t={t}
            scale={1.05}
          />
          <Sailboat3D
            position={[8.2 - t * 0.42, -0.35, 21.0]}
            rotationY={-0.15}
            t={t}
            scale={1.15}
          />
          <MughalBoat3D
            position={[2.4 + t * 0.32, -0.35, 27.5]}
            rotationY={0.08}
            t={t}
            scale={0.85}
          />
        </group>
      )}
    </group>
  );
};
