import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getGrassTexture, getWaterBumpTexture } from './heritageTextures';
import { getBanglaPlacardTexture } from './curzonTextures';
import { getHighwayAsphaltTexture, getSteelTrussTexture } from './padmaTextures';
import { AhsanFlag3D } from './AhsanManzil3D';
import { DhakaBus3D, IntercityTrain3D } from './KamalapurStation3D';
import { EraMoodConfig, ModernCar3D, MughalBoat3D } from './HeritageProps3D';

/**
 * Helper to draw a 3D steel beam between two 3D points (x0,y0,z0) -> (x1,y1,z1).
 */
const TrussBeam3D: React.FC<{
  p0: [number, number, number];
  p1: [number, number, number];
  thickness?: number;
  material: THREE.Material;
}> = ({ p0, p1, thickness = 0.2, material }) => {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const mx = (p0[0] + p1[0]) / 2;
  const my = (p0[1] + p1[1]) / 2;
  const mz = (p0[2] + p1[2]) / 2;

  const q = useMemo(() => {
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [dx, dy, dz]);

  return (
    <mesh castShadow receiveShadow position={[mx, my, mz]} quaternion={q} material={material}>
      <boxGeometry args={[thickness, len, thickness]} />
    </mesh>
  );
};

/**
 * Single Sculpted 3D Padma Bridge Double-Deck Warren Steel Truss Span (150m equivalent = 12 units):
 * - Diagonal grey-silver steel Warren trusses on both sides + overhead cross bracing
 * - Lower Deck: Broad-gauge railway track running inside the truss
 * - Upper Deck: 4-lane highway concrete slab + asphalt + median + guardrails + streetlamps
 */
export const PadmaTrussSpan3D: React.FC<{
  position: [number, number, number];
  spanLen?: number;
  trussH?: number;
  halfW?: number;
  showUpperDeck?: boolean;
  showRailTrack?: boolean;
  lightsOn?: boolean;
  withFlags?: boolean;
  t?: number;
}> = ({
  position,
  spanLen = 12,
  trussH = 3.6,
  halfW = 2.25,
  showUpperDeck = true,
  showRailTrack = true,
  lightsOn = false,
  withFlags = false,
  t = 0,
}) => {
  const steelTex = useMemo(() => getSteelTrussTexture(), []);
  const hwyTex = useMemo(() => getHighwayAsphaltTexture(2, 1), []);
  const steelMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: steelTex, color: '#cbd5e1', metalness: 0.25, roughness: 0.44 }),
    [steelTex]
  );

  const bays = 6;
  const bayW = spanLen / bays;
  const xStart = -spanLen / 2;

  return (
    <group position={position}>
      {/* Side Warren Truss Frames (Left & Right) */}
      {[-halfW, halfW].map((zSide, si) => (
        <group key={`side-${si}`}>
          {/* Top & Bottom Longitudinal Chords */}
          <mesh castShadow position={[0, trussH, zSide]} material={steelMat}>
            <boxGeometry args={[spanLen, 0.24, 0.24]} />
          </mesh>
          <mesh castShadow position={[0, 0, zSide]} material={steelMat}>
            <boxGeometry args={[spanLen, 0.24, 0.24]} />
          </mesh>
          {/* Diagonal Warren Truss Members */}
          {Array.from({ length: bays }).map((_, bi) => {
            const x0 = xStart + bi * bayW;
            const xm = x0 + bayW / 2;
            const x1 = x0 + bayW;
            return (
              <React.Fragment key={`diag-${bi}`}>
                <TrussBeam3D p0={[x0, 0, zSide]} p1={[xm, trussH, zSide]} thickness={0.19} material={steelMat} />
                <TrussBeam3D p0={[xm, trussH, zSide]} p1={[x1, 0, zSide]} thickness={0.19} material={steelMat} />
              </React.Fragment>
            );
          })}
        </group>
      ))}

      {/* Transverse Floor Beams & Top Cross-Bracing */}
      {Array.from({ length: bays + 1 }).map((_, bi) => {
        const bx = xStart + bi * bayW;
        return (
          <React.Fragment key={`xb-${bi}`}>
            <mesh castShadow position={[bx, -0.08, 0]} material={steelMat}>
              <boxGeometry args={[0.22, 0.24, halfW * 2 + 0.4]} />
            </mesh>
            <mesh castShadow position={[bx, trussH, 0]} material={steelMat}>
              <boxGeometry args={[0.2, 0.2, halfW * 2 + 0.2]} />
            </mesh>
          </React.Fragment>
        );
      })}

      {/* Lower Deck Railway Track Inside the Steel Truss */}
      {showRailTrack && (
        <group position={[0, 0.06, 0]}>
          <mesh receiveShadow position={[0, 0.04, 0]}>
            <boxGeometry args={[spanLen, 0.12, 2.2]} />
            <meshStandardMaterial color="#475569" roughness={0.82} />
          </mesh>
          {[-0.45, 0.45].map((rz, ri) => (
            <mesh key={`rl-${ri}`} position={[0, 0.14, rz]}>
              <boxGeometry args={[spanLen, 0.08, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {/* Upper 4-Lane Highway Concrete Deck & Streetlamps */}
      {showUpperDeck && (
        <group position={[0, trussH + 0.24, 0]}>
          {/* Concrete cantilever deck slab */}
          <mesh castShadow receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[spanLen + 0.08, 0.34, halfW * 2 + 1.65]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
          </mesh>
          {/* 4-lane asphalt roadway */}
          <mesh receiveShadow position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[spanLen, halfW * 2 + 1.1]} />
            <meshStandardMaterial map={hwyTex} roughness={0.82} />
          </mesh>
          {/* Center median & outer crash barriers */}
          <mesh castShadow position={[0, 0.36, 0]}>
            <boxGeometry args={[spanLen, 0.34, 0.22]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
          {[-(halfW + 0.72), halfW + 0.72].map((bz, bi) => (
            <mesh key={`cb-${bi}`} castShadow position={[0, 0.42, bz]}>
              <boxGeometry args={[spanLen, 0.48, 0.18]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
          ))}
          {/* Twin-arm Highway Streetlamps */}
          {[-spanLen * 0.25, spanLen * 0.25].map((lx, li) => (
            <group key={`lamp-${li}`} position={[lx, 0.45, 0]}>
              <mesh position={[0, 1.35, 0]}>
                <cylinderGeometry args={[0.05, 0.07, 2.7, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.5} />
              </mesh>
              <mesh position={[0, 2.65, 0]}>
                <boxGeometry args={[0.1, 0.08, 1.35]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
              </mesh>
              {lightsOn &&
                [-0.58, 0.58].map((az, ai) => (
                  <mesh key={`lb-${ai}`} position={[0, 2.58, az]}>
                    <sphereGeometry args={[0.14, 8, 8]} />
                    <meshBasicMaterial color="#fef08a" />
                  </mesh>
                ))}
            </group>
          ))}
          {/* Optional Celebration Flags on Inauguration Day */}
          {withFlags && (
            <AhsanFlag3D era="bangladesh" position={[0, 0.35, -(halfW + 0.6)]} t={t} poleHeight={3.4} scale={0.55} />
          )}
        </group>
      )}
    </group>
  );
};

/**
 * Padma Bridge Concrete Pier Column + Pile Cap Rising from Mighty Padma River.
 */
export const PadmaPier3D: React.FC<{
  position: [number, number, number];
  pierHeight?: number;
  halfW?: number;
}> = ({ position, pierHeight = 4.6, halfW = 2.25 }) => (
  <group position={position}>
    {/* Massive river pile cap base */}
    <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
      <boxGeometry args={[2.6, 1.2, halfW * 2 + 1.4]} />
      <meshStandardMaterial color="#94a3b8" roughness={0.85} />
    </mesh>
    {/* Pier shaft columns */}
    {[-1.35, 1.35].map((pz, i) => (
      <mesh key={`ps-${i}`} castShadow receiveShadow position={[0, 0.9 + pierHeight / 2, pz]}>
        <cylinderGeometry args={[0.58, 0.72, pierHeight, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
      </mesh>
    ))}
    {/* Hammerhead pier cap */}
    <mesh castShadow receiveShadow position={[0, pierHeight + 0.9, 0]}>
      <boxGeometry args={[1.65, 0.75, halfW * 2 + 0.8]} />
      <meshStandardMaterial color="#d8dee6" roughness={0.75} />
    </mesh>
  </group>
);

export const ScaledBus3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
  scale?: number;
}> = ({ position, rotationY = 0, color = '#dc2626', scale = 0.4 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    <DhakaBus3D position={[0, 0, 0]} color={color} />
    {/* Window strip on both sides so buses look crisp from either lane direction */}
    <mesh position={[0, 1.85, -1.07]}>
      <boxGeometry args={[5.6, 0.72, 0.03]} />
      <meshStandardMaterial color="#1e293b" roughness={0.18} />
    </mesh>
  </group>
);

/**
 * Classic Ro-Ro Ferry Carrying Buses & Trucks on the Padma River (Cues 3 & 4).
 */
export const RiverFerry3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  scale?: number;
  withVehicles?: boolean;
}> = ({ position, rotationY = 0, t, scale = 1, withVehicles = true }) => {
  const bob = Math.sin(t * 1.8 + position[0]) * 0.08;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Wide steel ferry hull */}
      <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[11.5, 0.95, 4.4]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      <mesh receiveShadow position={[0, 0.95, 0]}>
        <boxGeometry args={[11.0, 0.08, 4.1]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      {/* Side bridge & wheelhouse cabin */}
      <mesh castShadow position={[-1.2, 2.25, -1.55]}>
        <boxGeometry args={[3.4, 2.5, 1.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>
      <mesh position={[-1.2, 2.95, -1.03]}>
        <boxGeometry args={[2.8, 0.75, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>
      {/* Bow & stern loading ramps */}
      <mesh castShadow position={[5.9, 0.75, 0]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[1.4, 0.14, 3.4]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {withVehicles && (
        <group position={[0, 1.0, 0.4]}>
          <ScaledBus3D position={[-2.4, 0, 0.35]} color="#dc2626" scale={0.58} />
          <CargoTruck3D position={[2.2, 0, 0.35]} color="#0284c7" scale={0.68} />
        </group>
      )}
    </group>
  );
};

/**
 * Freight Cargo Truck for Ferry Lines, Market & Toll Plaza.
 */
export const CargoTruck3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
  scale?: number;
}> = ({ position, rotationY = 0, color = '#0284c7', scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* Cab */}
    <mesh castShadow position={[1.45, 0.98, 0]}>
      <boxGeometry args={[1.35, 1.45, 1.55]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
    <mesh position={[2.14, 1.25, 0]}>
      <boxGeometry args={[0.06, 0.6, 1.32]} />
      <meshStandardMaterial color="#93c5fd" roughness={0.18} />
    </mesh>
    {/* Cargo bed */}
    <mesh castShadow receiveShadow position={[-0.95, 1.2, 0]}>
      <boxGeometry args={[3.35, 1.75, 1.65]} />
      <meshStandardMaterial color="#15803d" roughness={0.75} />
    </mesh>
    {[-1.7, -0.4, 1.4].map((wx, i) =>
      [-0.78, 0.78].map((wz, j) => (
        <mesh key={`tw-${i}-${j}`} castShadow position={[wx, 0.32, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.2, 12]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      ))
    )}
  </group>
);

/**
 * Emergency Ambulance for Ferry Wait Scene (Cue 4).
 */
export const Ambulance3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  scale?: number;
}> = ({ position, rotationY = 0, t, scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    <mesh castShadow receiveShadow position={[0, 0.95, 0]}>
      <boxGeometry args={[3.4, 1.35, 1.5]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    {/* Red medical stripe & cross */}
    <mesh position={[-0.2, 0.95, 0.77]}>
      <boxGeometry args={[2.8, 0.22, 0.03]} />
      <meshStandardMaterial color="#dc2626" />
    </mesh>
    <mesh position={[-0.2, 1.05, 0.78]}>
      <boxGeometry args={[0.24, 0.65, 0.03]} />
      <meshStandardMaterial color="#dc2626" />
    </mesh>
    {/* Flashing red beacon */}
    <mesh position={[0.9, 1.72, 0]}>
      <boxGeometry args={[0.35, 0.18, 0.65]} />
      <meshBasicMaterial color={Math.sin(t * 10) > 0 ? '#ef4444' : '#3b82f6'} />
    </mesh>
    {[-1.0, 1.0].map((wx, i) =>
      [-0.74, 0.74].map((wz, j) => (
        <mesh key={`aw-${i}-${j}`} castShadow position={[wx, 0.3, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.18, 12]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      ))
    )}
  </group>
);

/**
 * Massive Floating Heavy-Lift Crane Barge (Tian Yi style) for Lifting 150m Padma Spans (Cues 11 & 13).
 */
export const FloatingCraneBarge3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  boomPitch?: number;
}> = ({ position, rotationY = 0, t, boomPitch = 0.55 }) => {
  const bob = Math.sin(t * 1.4) * 0.06;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY, 0]}>
      {/* Twin pontoon barge hull */}
      <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[10.5, 1.1, 6.2]} />
        <meshStandardMaterial color="#991b1b" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[10.2, 0.12, 5.9]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>
      {/* Heavy crane gantry A-frame */}
      <group position={[2.2, 1.2, 0]}>
        <mesh castShadow position={[0, 4.2, -1.6]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[0.55, 8.8, 0.55]} />
          <meshStandardMaterial color="#eab308" metalness={0.35} roughness={0.45} />
        </mesh>
        <mesh castShadow position={[0, 4.2, 1.6]} rotation={[-0.14, 0, 0]}>
          <boxGeometry args={[0.55, 8.8, 0.55]} />
          <meshStandardMaterial color="#eab308" metalness={0.35} roughness={0.45} />
        </mesh>
        {/* Cantilever jib arm */}
        <group position={[0, 8.2, 0]} rotation={[0, 0, boomPitch]}>
          <mesh castShadow position={[4.5, 0, -1.0]}>
            <boxGeometry args={[9.5, 0.45, 0.45]} />
            <meshStandardMaterial color="#facc15" metalness={0.35} />
          </mesh>
          <mesh castShadow position={[4.5, 0, 1.0]}>
            <boxGeometry args={[9.5, 0.45, 0.45]} />
            <meshStandardMaterial color="#facc15" metalness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * Full Padma Multipurpose Bridge Complex over Mighty Padma River:
 * - Wide shimmering Padma River + Mawa (left) & Jajira (right) banks with stone river-training blocks
 * - Continuous steel Warren truss spans + 42-pier visual cadence + approach viaducts
 * - Upper 4-lane highway traffic + lower-deck railway train running through the steel truss
 * - Mawa Toll Plaza & expressway ramp
 */
export const PadmaBridgeComplex3D: React.FC<{
  t: number;
  mood: EraMoodConfig;
  spanRange?: [number, number]; // e.g. [-4, 4]
  builtMask?: (idx: number) => boolean;
  showUpperDeck?: boolean;
  showTraffic?: boolean;
  showTrain?: boolean;
  trainX?: number;
  lightsOn?: boolean;
  withFlags?: boolean;
  showTollPlaza?: boolean;
}> = ({
  t,
  mood,
  spanRange = [-4, 4],
  builtMask = () => true,
  showUpperDeck = true,
  showTraffic = true,
  showTrain = true,
  trainX,
  lightsOn = false,
  withFlags = false,
  showTollPlaza = false,
}) => {
  const waterBump = useMemo(() => getWaterBumpTexture(24, 14), []);
  const grassTex = useMemo(() => getGrassTexture(18, 18, mood.mutedGrass), [mood.mutedGrass]);
  const hwyTex = useMemo(() => getHighwayAsphaltTexture(8, 1), []);
  const tollTex = useMemo(
    () => getBanglaPlacardTexture('মাওয়া টোল প্লাজা · পদ্মা সেতু', 'PADMA BRIDGE TOLL PLAZA', '#064e3b', '#fef08a', '#facc15'),
    []
  );

  const spanLen = 12;
  const pierH = 4.6;
  const deckY = pierH + 1.25;
  const indices: number[] = [];
  for (let i = spanRange[0]; i <= spanRange[1]; i++) indices.push(i);

  const activeTrainX = trainX !== undefined ? trainX : -38 + ((t * 5.2) % 76);

  return (
    <group>
      {/* Mighty Padma River Water Plane */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[280, 220]} />
        <meshStandardMaterial
          color={mood.waterColor}
          roughness={0.18}
          metalness={0.35}
          bumpMap={waterBump}
          bumpScale={0.055}
        />
      </mesh>
      {/* Animated River Sparkle Ripples */}
      {Array.from({ length: 28 }).map((_, i) => {
        const rx = ((i * 9.5 + t * (0.8 + (i % 3) * 0.25)) % 96) - 48;
        const rz = -34 + (i % 9) * 8.5;
        return (
          <mesh key={`pr-${i}`} position={[rx, 0.04, rz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.2, 0.14]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.28} />
          </mesh>
        );
      })}

      {/* Mawa (Left, x < -54) & Jajira (Right, x > +54) Riverbanks + River Training Blocks */}
      {[-88, 88].map((bx, bi) => (
        <group key={`bank-${bi}`} position={[bx, 0.45, 0]}>
          <mesh receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[68, 1.0, 140]} />
            <meshStandardMaterial map={grassTex} roughness={0.94} />
          </mesh>
          {/* Concrete river-training revetment slope */}
          <mesh castShadow receiveShadow position={[bx < 0 ? 34 : -34, -0.1, 0]}>
            <boxGeometry args={[4.5, 1.2, 95]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.9} />
          </mesh>
          {/* Approach Expressway Roadway */}
          <mesh receiveShadow position={[0, 0.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[68, 5.6]} />
            <meshStandardMaterial map={hwyTex} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Concrete Approach Viaducts Connecting Truss Ends to Both Shores */}
      {[spanRange[0] * spanLen - 12, spanRange[1] * spanLen + 12].map((vx, vi) => (
        <group key={`viad-${vi}`} position={[vx, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, deckY + 3.6, 0]}>
            <boxGeometry args={[14, 0.6, 5.8]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
          </mesh>
          <mesh castShadow position={[0, (deckY + 3.6) / 2, 0]}>
            <cylinderGeometry args={[0.7, 0.85, deckY + 3.6, 12]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Piers */}
      {Array.from({ length: indices.length + 1 }).map((_, pi) => {
        const px = (indices[0] - 0.5 + pi) * spanLen;
        return <PadmaPier3D key={`pier-${pi}`} position={[px, 0, 0]} pierHeight={pierH} />;
      })}

      {/* Steel Warren Truss Spans */}
      {indices.map((si) => {
        if (!builtMask(si)) return null;
        return (
          <PadmaTrussSpan3D
            key={`span-${si}`}
            position={[si * spanLen, deckY, 0]}
            spanLen={spanLen}
            showUpperDeck={showUpperDeck}
            lightsOn={lightsOn}
            withFlags={withFlags && si % 2 === 0}
            t={t}
          />
        );
      })}

      {/* Upper 4-Lane Highway Moving Vehicles */}
      {showTraffic && showUpperDeck && (
        <group position={[0, deckY + 4.05, 0]}>
          <ScaledBus3D position={[((t * 4.5) % 90) - 45, 0, -1.25]} color="#dc2626" scale={0.4} />
          <ModernCar3D position={[((t * 6.2 + 25) % 90) - 45, 0, -1.25]} color="#f8fafc" scale={0.52} />
          <CargoTruck3D position={[45 - ((t * 3.8) % 90), 0, 1.25]} rotationY={Math.PI} color="#0284c7" scale={0.46} />
          <ScaledBus3D position={[45 - ((t * 4.9 + 36) % 90), 0, 1.25]} rotationY={Math.PI} color="#16a34a" scale={0.4} />
          <ModernCar3D position={[((t * 5.8 + 60) % 90) - 45, 0, -1.25]} color="#3b82f6" scale={0.52} />
        </group>
      )}

      {/* Lower Deck Railway Train Running Inside the Truss */}
      {showTrain && (
        <group position={[activeTrainX, deckY + 0.14, 0]} scale={[0.56, 0.56, 0.56]}>
          <IntercityTrain3D position={[0, 0, 0]} t={t} livery="intercity" />
        </group>
      )}

      {/* Traditional Country Boats on Padma River */}
      <MughalBoat3D position={[-18, 0, 18]} rotationY={0.2} t={t} scale={1.15} />
      <MughalBoat3D position={[22, 0, -20]} rotationY={-0.3} t={t + 1.4} scale={1.1} />

      {/* Optional Mawa Toll Plaza Canopy */}
      {showTollPlaza && (
        <group position={[-62, 1.0, 0]}>
          <mesh castShadow receiveShadow position={[0, 4.2, 0]}>
            <boxGeometry args={[5.8, 0.65, 14.5]} />
            <meshStandardMaterial color="#065f46" roughness={0.5} />
          </mesh>
          <mesh position={[-3.0, 4.2, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <boxGeometry args={[6.8, 1.5, 0.14]} />
            <meshStandardMaterial map={tollTex} roughness={0.4} />
          </mesh>
          {[-4.5, -1.5, 1.5, 4.5].map((tz, ti) => (
            <mesh key={`tb-${ti}`} castShadow position={[0, 1.4, tz]}>
              <boxGeometry args={[3.2, 2.8, 0.95]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
