import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBrickTextures,
  getGrassTexture,
  getSkylineBuildingTexture,
} from './heritageTextures';
import {
  getConcreteShellTextures,
  getDepartureBoardTexture,
} from './kamalapurTextures';
import { AhsanFlag3D, AhsanFlagType } from './AhsanManzil3D';
import { EraMoodConfig } from './HeritageProps3D';

/**
 * Creates a true sculpted 3D thin-shell parabolic concrete umbrella vault (Kamalapur signature!).
 * Square plan with upward-sweeping Islamic pointed-arch scallops along all 4 sides and central ridge!
 */
export function createKamalapurShellGeometry(span = 4.5, rise = 2.15, segs = 14): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(span, span, segs, segs);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const half = span / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = x / half; // -1..1
    const nz = z / half; // -1..1
    // Parabolic scalloped umbrella vault: peaks at center & mid-edge arch crowns, dips sharply down to 4 corner columns!
    const archX = 1 - nx * nx;
    const archZ = 1 - nz * nz;
    const y = rise * (0.42 * (archX + archZ) + 0.16 * archX * archZ);
    pos.setY(i, y);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Single Sculpted Kamalapur Umbrella Shell + Branching Capital Ribs (reusable for 36-shell grid & close-up models!).
 */
export const KamalapurUmbrellaModule3D: React.FC<{
  position: [number, number, number];
  span?: number;
  rise?: number;
  shellMat: THREE.Material;
  ribMat: THREE.Material;
}> = ({ position, span = 4.5, rise = 2.15, shellMat, ribMat }) => {
  const shellGeo = useMemo(() => createKamalapurShellGeometry(span, rise, 14), [span, rise]);
  return (
    <group position={position}>
      {/* Upper thin parabolic concrete shell */}
      <mesh castShadow receiveShadow geometry={shellGeo} material={shellMat} />
      {/* Thin soffit thickness drop-shadow copy slightly below so concrete shell has realistic rim thickness */}
      <mesh geometry={shellGeo} position={[0, -0.14, 0]} material={ribMat} />
      {/* Central skylight/crown keystone finial */}
      <mesh position={[0, rise + 0.08, 0]} material={ribMat}>
        <boxGeometry args={[0.35, 0.16, 0.35]} />
      </mesh>
    </group>
  );
};

/**
 * Classic 1885–1968 Black Steam Locomotive + Tender + Jute/Passenger Wagons (Cues 4, 6, 14)!
 */
export const SteamTrain3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  withJuteWagons?: boolean;
  scale?: number;
}> = ({ position, rotationY = 0, t, withJuteWagons = true, scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* Steam Locomotive Boiler & Cab */}
    <group position={[0, 0, 0]}>
      {/* Chassis */}
      <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
        <boxGeometry args={[6.2, 0.45, 2.0]} />
        <meshStandardMaterial color="#18181b" roughness={0.65} />
      </mesh>
      {/* Cylindrical Black Cast-Iron Boiler */}
      <mesh castShadow position={[0.75, 1.62, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.78, 0.78, 4.1, 18]} />
        <meshStandardMaterial color="#1f2328" metalness={0.45} roughness={0.48} />
      </mesh>
      {/* Brass Boiler Rings & Tall Smokestack */}
      <mesh castShadow position={[2.25, 2.65, 0]}>
        <cylinderGeometry args={[0.24, 0.18, 1.15, 12]} />
        <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh castShadow position={[0.6, 2.52, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.55, 14]} />
        <meshStandardMaterial color="#d4a744" metalness={0.78} roughness={0.28} />
      </mesh>
      {/* Animated Rising White Steam Puffs! */}
      {[0, 1, 2, 3, 4].map((i) => {
        const age = (t * 1.3 + i * 0.45) % 2.2;
        const sx = 2.25 - age * 1.4;
        const sy = 3.35 + age * 1.15;
        const rad = 0.28 + age * 0.36;
        return (
          <mesh key={`sm-${i}`} position={[sx, sy, Math.sin(age * 4 + i) * 0.25]}>
            <sphereGeometry args={[rad, 10, 10]} />
            <meshBasicMaterial color="#f1f5f9" transparent opacity={Math.max(0, 0.65 - age * 0.28)} />
          </mesh>
        );
      })}
      {/* Locomotive Cab */}
      <mesh castShadow position={[-1.95, 1.95, 0]}>
        <boxGeometry args={[1.95, 1.9, 2.08]} />
        <meshStandardMaterial color="#272b30" roughness={0.62} />
      </mesh>
      {/* Red Cowcatcher & Headlight */}
      <mesh castShadow position={[3.25, 0.55, 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.92, 0.9, 4]} />
        <meshStandardMaterial color="#991b1b" roughness={0.65} />
      </mesh>
      <mesh position={[2.86, 1.72, 0]}>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.2} />
      </mesh>
      {/* Red Cast-Iron Driving Wheels */}
      {[-1.6, -0.2, 1.2, 2.2].map((wx, i) =>
        [-1.02, 1.02].map((wz, j) => (
          <mesh key={`sw-${i}-${j}`} castShadow position={[wx, 0.45, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.14, 16]} />
            <meshStandardMaterial color="#991b1b" metalness={0.35} roughness={0.55} />
          </mesh>
        ))
      )}
    </group>

    {/* 2 Trailing Wooden Wagons (Jute Bales / Vintage Passenger Carriages) */}
    {[1, 2].map((cIdx) => (
      <group key={`wg-${cIdx}`} position={[-6.8 * cIdx, 0, 0]}>
        <mesh castShadow receiveShadow position={[0, 1.32, 0]}>
          <boxGeometry args={[5.8, 1.75, 2.02]} />
          <meshStandardMaterial color={withJuteWagons && cIdx === 1 ? '#7c4e2a' : '#6e2c26'} roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0, 2.28, 0]}>
          <boxGeometry args={[6.0, 0.24, 2.15]} />
          <meshStandardMaterial color="#333840" roughness={0.75} />
        </mesh>
        {/* Jute sacks heaped on open cargo wagon if withJuteWagons */}
        {withJuteWagons && cIdx === 1 && (
          <mesh castShadow position={[0, 2.52, 0]}>
            <boxGeometry args={[4.6, 0.52, 1.65]} />
            <meshStandardMaterial color="#b69362" roughness={0.94} />
          </mesh>
        )}
        {/* Passenger windows */}
        {[-1.8, -0.6, 0.6, 1.8].map((wx, k) => (
          <mesh key={`win-${k}`} position={[wx, 1.48, 1.03]}>
            <boxGeometry args={[0.72, 0.62, 0.04]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.25} />
          </mesh>
        ))}
        {[-1.8, 1.8].map((wx, k) =>
          [-1.0, 1.0].map((wz, m) => (
            <mesh key={`ww-${k}-${m}`} position={[wx, 0.36, wz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.35, 0.35, 0.14, 12]} />
              <meshStandardMaterial color="#1f2937" roughness={0.7} />
            </mesh>
          ))
        )}
      </group>
    ))}
  </group>
);

/**
 * Modern Bangladesh Railway Red-and-Green Intercity Express Train (Cues 1, 2, 16, 17, 18, 23)!
 */
export const IntercityTrain3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  nightGlow?: boolean;
  livery?: 'intercity' | 'diesel_blue';
  coaches?: number;
  scale?: number;
}> = ({ position, rotationY = 0, nightGlow = false, livery = 'intercity', coaches = 3, scale = 1 }) => {
  const bodyCol = livery === 'diesel_blue' ? '#1e40af' : '#006a4e';
  const stripeCol = livery === 'diesel_blue' ? '#facc15' : '#e11d48';

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Modern Diesel-Electric Locomotive */}
      <group position={[0, 0, 0]}>
        <mesh castShadow receiveShadow position={[0, 1.55, 0]}>
          <boxGeometry args={[7.4, 2.25, 2.24]} />
          <meshStandardMaterial color={bodyCol} roughness={0.38} metalness={0.25} />
        </mesh>
        {/* Iconic Red/Yellow Front Stripe */}
        <mesh position={[0, 1.25, 1.13]}>
          <boxGeometry args={[7.35, 0.42, 0.03]} />
          <meshStandardMaterial color={stripeCol} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.25, -1.13]}>
          <boxGeometry args={[7.35, 0.42, 0.03]} />
          <meshStandardMaterial color={stripeCol} roughness={0.35} />
        </mesh>
        {/* Cab Windshield & Bright LED Headlights */}
        <mesh position={[3.72, 2.02, 0]}>
          <boxGeometry args={[0.06, 0.72, 1.75]} />
          <meshStandardMaterial color="#1e293b" roughness={0.15} metalness={0.5} />
        </mesh>
        <mesh position={[3.74, 1.22, 0]}>
          <sphereGeometry args={[0.24, 12, 12]} />
          <meshStandardMaterial color="#fffbeb" emissive="#fef08a" emissiveIntensity={nightGlow ? 4.2 : 1.8} />
        </mesh>
      </group>

      {/* Trailing Passenger Coaches */}
      {Array.from({ length: coaches }).map((_, idx) => (
        <group key={`ic-${idx}`} position={[-8.2 * (idx + 1), 0, 0]}>
          <mesh castShadow receiveShadow position={[0, 1.55, 0]}>
            <boxGeometry args={[7.8, 2.2, 2.2]} />
            <meshStandardMaterial color={livery === 'diesel_blue' ? '#b91c1c' : '#f1f5f9'} roughness={0.4} metalness={0.18} />
          </mesh>
          <mesh position={[0, 1.05, 1.11]}>
            <boxGeometry args={[7.76, 0.42, 0.03]} />
            <meshStandardMaterial color={bodyCol} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.72, 1.11]}>
            <boxGeometry args={[7.76, 0.16, 0.03]} />
            <meshStandardMaterial color={stripeCol} roughness={0.38} />
          </mesh>
          {/* Coach Windows (Warm illuminated glow at night!) */}
          {[-2.8, -1.7, -0.6, 0.5, 1.6, 2.7].map((wx, k) => (
            <mesh key={`iw-${k}`} position={[wx, 1.82, 1.12]}>
              <boxGeometry args={[0.78, 0.62, 0.04]} />
              <meshStandardMaterial
                color={nightGlow ? '#fef3c7' : '#334155'}
                emissive={nightGlow ? '#fbbf24' : '#000000'}
                emissiveIntensity={nightGlow ? 1.8 : 0}
                roughness={0.18}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/**
 * Modern Dhaka Metro Rail (MRT Line 6) Elevated Concrete Viaduct + Sleek White-and-Green Metro Train!
 */
export const MetroRailViaduct3D: React.FC<{
  position: [number, number, number];
  trainX: number;
  underConstruction?: boolean;
}> = ({ position, trainX, underConstruction = false }) => (
  <group position={position}>
    {/* Elevated Concrete Viaduct Deck */}
    <mesh castShadow receiveShadow position={[0, 10.6, 0]}>
      <boxGeometry args={[84, 1.15, 5.4]} />
      <meshStandardMaterial color="#d4d2cc" roughness={0.78} />
    </mesh>
    {/* Acoustic parapet sides */}
    {[-2.55, 2.55].map((pz, i) => (
      <mesh key={`mp-${i}`} castShadow position={[0, 11.55, pz]}>
        <boxGeometry args={[84, 0.85, 0.25]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.7} />
      </mesh>
    ))}
    {/* Heavy Concrete T-Piers */}
    {[-32, -20, -8, 4, 16, 28].map((px, i) => (
      <group key={`pier-${i}`} position={[px, 0, 0]}>
        <mesh castShadow receiveShadow position={[0, 5.1, 0]}>
          <cylinderGeometry args={[0.92, 1.05, 10.2, 12]} />
          <meshStandardMaterial color="#c4c2bc" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, 9.8, 0]}>
          <boxGeometry args={[2.2, 1.1, 4.8]} />
          <meshStandardMaterial color="#cbc8c0" roughness={0.82} />
        </mesh>
      </group>
    ))}
    {/* Elevated Metro Station Concourse Shell */}
    <group position={[6, 11.2, 0]}>
      <mesh castShadow receiveShadow position={[0, 2.4, 0]}>
        <boxGeometry args={[22, 4.6, 6.8]} />
        <meshStandardMaterial color={underConstruction ? '#94a3b8' : '#f1f5f9'} transparent opacity={underConstruction ? 0.85 : 0.92} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 4.85, 0]}>
        <boxGeometry args={[23.2, 0.35, 7.6]} />
        <meshStandardMaterial color="#006a4e" roughness={0.45} />
      </mesh>
    </group>

    {/* Gleaming Modern Dhaka Metro Rail (MRT-6) White-Green-Red Train Gliding on Viaduct! */}
    {!underConstruction && (
      <group position={[trainX, 11.25, 0]}>
        {[-1, 0, 1].map((car) => (
          <group key={`mc-${car}`} position={[car * 8.4, 0, 0]}>
            <mesh castShadow position={[0, 1.25, 0]}>
              <boxGeometry args={[8.0, 2.25, 2.3]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.22} />
            </mesh>
            {/* Iconic Green & Red Metro Stripes */}
            <mesh position={[0, 1.15, 1.17]}>
              <boxGeometry args={[7.96, 0.24, 0.03]} />
              <meshStandardMaterial color="#006a4e" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.88, 1.17]}>
              <boxGeometry args={[7.96, 0.14, 0.03]} />
              <meshStandardMaterial color="#e11d48" roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.65, 1.17]}>
              <boxGeometry args={[6.8, 0.65, 0.03]} />
              <meshStandardMaterial color="#1e293b" roughness={0.12} metalness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
    )}
  </group>
);

/**
 * Colorful Dhaka City Bus (Cues 2 & 21 Multimodal Hub).
 */
export const DhakaBus3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({ position, rotationY = 0, color = '#dc2626' }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh castShadow receiveShadow position={[0, 1.45, 0]}>
      <boxGeometry args={[6.4, 2.15, 2.1]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
    </mesh>
    <mesh position={[0, 1.85, 1.07]}>
      <boxGeometry args={[5.6, 0.72, 0.03]} />
      <meshStandardMaterial color="#1e293b" roughness={0.18} />
    </mesh>
    {[-2.0, 2.0].map((wx, i) =>
      [-1.06, 1.06].map((wz, j) => (
        <mesh key={`bw-${i}-${j}`} position={[wx, 0.42, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.18, 14]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
        </mesh>
      ))
    )}
  </group>
);

export interface KamalapurStation3DProps {
  t: number;
  variant?: 'fresh' | 'aged' | 'night';
  /** 0..1 progressive build for 1960s construction in paddy fields */
  buildProgress?: number;
  showScaffolding?: boolean;
  paddyFields?: boolean;
  flagEra?: AhsanFlagType;
  showTrains?: boolean;
  trainOffsetX?: number;
  trainLivery?: 'intercity' | 'diesel_blue';
  showMetroViaduct?: boolean;
  metroUnderConstruction?: boolean;
  metroTrainX?: number;
  skylineDensity?: number;
  showFacadeBoard?: boolean;
  mood: EraMoodConfig;
}

/**
 * PHOTOREAL-LEANING TRUE 3D ARCHITECTURAL MODEL OF KAMALAPUR RAILWAY STATION:
 * - Authentic 6×6 = 36 Sculpted Parabolic Concrete Umbrella Shells (~18m high!)
 * - Authentic 7×7 = 49 Slender Branching Concrete Columns
 * - Low red-brick & glass ticket-counter / concourse building nestled beneath the soaring umbrella vault
 * - Steel railway tracks, concrete platforms, digital departure board, animated trains & optional MRT-6 Metro Rail viaduct!
 */
export const KamalapurStation3D: React.FC<KamalapurStation3DProps> = ({
  t,
  variant = 'aged',
  buildProgress = 1.0,
  showScaffolding = false,
  paddyFields = false,
  flagEra = 'bangladesh',
  showTrains = true,
  trainOffsetX = 0,
  trainLivery = 'intercity',
  showMetroViaduct = false,
  metroUnderConstruction = false,
  metroTrainX = -6,
  skylineDensity = 0.85,
  showFacadeBoard = true,
  mood,
}) => {
  const concTex = useMemo(() => getConcreteShellTextures(variant, 2, 2), [variant]);
  const brickTex = useMemo(() => getBrickTextures('fresh', 3, 2), []);
  const grassTex = useMemo(() => getGrassTexture(22, 22, mood.mutedGrass), [mood.mutedGrass]);
  const boardTex = useMemo(() => getDepartureBoardTexture('digital_today'), []);

  const shellMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: concTex.map,
        bumpMap: concTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.78,
        side: THREE.DoubleSide,
      }),
    [concTex]
  );

  const ribMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: variant === 'night' ? '#d4c3a3' : variant === 'fresh' ? '#d8d2c7' : '#bab4a8',
        emissive: variant === 'night' ? '#b45309' : '#000000',
        emissiveIntensity: variant === 'night' ? 0.35 : 0,
        roughness: 0.82,
        side: THREE.DoubleSide,
      }),
    [variant]
  );

  const brickMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: brickTex.map,
        bumpMap: brickTex.bumpMap,
        bumpScale: 0.05,
        roughness: 0.85,
      }),
    [brickTex]
  );

  // Motijheel high-rise Dhaka skyline behind Kamalapur
  const skylineBuildings = useMemo(() => {
    const items: Array<{ x: number; z: number; w: number; h: number; d: number; col: string }> = [];
    const palette = ['#c9b5a0', '#9ea9b2', '#d6d0c4', '#b88f76', '#a8b8c8', '#b8b4ad'];
    for (let i = 0; i < 36; i++) {
      const x = -58 + (i / 35) * 116 + Math.sin(i * 3.8) * 1.8;
      const z = -34 - (i % 4) * 6.5;
      const h = 8.5 + ((i * 19) % 14) * 1.3;
      const w = 3.2 + (i % 3) * 1.1;
      const d = 3.0 + ((i + 1) % 3) * 1.0;
      items.push({ x, z, w, h, d, col: palette[i % palette.length] });
    }
    return items;
  }, []);

  const skylineTextures = useMemo(() => {
    const map = new Map<string, THREE.CanvasTexture>();
    for (const col of ['#c9b5a0', '#9ea9b2', '#d6d0c4', '#b88f76', '#a8b8c8', '#b8b4ad']) {
      map.set(col, getSkylineBuildingTexture(col));
    }
    return map;
  }, []);

  // Exact 6×6 = 36 umbrella shells supported by 7×7 = 49 branching concrete columns!
  const colsX = 6;
  const rowsZ = 6;
  const span = 4.55;
  const colHeight = 9.2; // proportional grand soaring vault above the 3.4m low concourse building!
  const visibleShells = Math.round(36 * Math.max(0.25, Math.min(1, buildProgress)));
  const visibleSkyline = Math.round(skylineBuildings.length * skylineDensity);

  return (
    <group>
      {/* Ground Terrain (Lush Green Paddy Fields in 1960s, or Concrete Urban Station Plaza Today) */}
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial
          map={paddyFields ? grassTex : undefined}
          color={paddyFields ? '#548c3e' : variant === 'night' ? '#1e222a' : '#8b8882'}
          roughness={0.94}
        />
      </mesh>
      {/* Station Forecourt Asphalt & Front Avenue */}
      {!paddyFields && (
        <group>
          <mesh receiveShadow position={[0, 0.01, 17.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[140, 12]} />
            <meshStandardMaterial color={variant === 'night' ? '#252932' : '#4a4e54'} roughness={0.9} />
          </mesh>
          {Array.from({ length: 22 }).map((_, i) => (
            <mesh key={`kd-${i}`} position={[-42 + i * 4, 0.025, 17.5]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.9, 0.16]} />
              <meshStandardMaterial color="#e8e2c8" roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}

      {/* === ICONIC KAMALAPUR STATION CANOPY (36 UMBRELLA SHELLS ON 49 BRANCHING COLUMNS!) === */}
      <group position={[0, 0, -2.0]}>
        {/* Raised Grand Station Concourse Platform Slab */}
        <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
          <boxGeometry args={[colsX * span + 3.6, 0.5, rowsZ * span + 3.2]} />
          <meshStandardMaterial color="#c8c3ba" roughness={0.85} />
        </mesh>

        {/* 7×7 = 49 Slender Tapered Concrete Columns with 4-Way Branching Capitals! */}
        {Array.from({ length: colsX + 1 }).map((_, ix) =>
          Array.from({ length: rowsZ + 1 }).map((__, iz) => {
            const cx = (ix - colsX / 2) * span;
            const cz = (iz - rowsZ / 2) * span;
            return (
              <group key={`kcol-${ix}-${iz}`} position={[cx, 0.5, cz]}>
                <mesh castShadow receiveShadow position={[0, colHeight / 2, 0]} material={ribMat}>
                  <cylinderGeometry args={[0.17, 0.23, colHeight, 10]} />
                </mesh>
                {/* Flared branching column capital supporting the 4 meeting umbrella corners */}
                <mesh castShadow position={[0, colHeight - 0.45, 0]} material={ribMat}>
                  <cylinderGeometry args={[0.68, 0.2, 0.95, 4]} />
                </mesh>
              </group>
            );
          })
        )}

        {/* 6×6 = 36 Sculpted Thin-Shell Parabolic Concrete Umbrellas! */}
        {Array.from({ length: colsX * rowsZ }).map((_, idx) => {
          if (idx >= visibleShells) return null;
          const ix = idx % colsX;
          const iz = Math.floor(idx / colsX);
          const sx = (ix - (colsX - 1) / 2) * span;
          const sz = (iz - (rowsZ - 1) / 2) * span;
          return (
            <KamalapurUmbrellaModule3D
              key={`ksh-${idx}`}
              position={[sx, 0.5 + colHeight, sz]}
              span={span + 0.04}
              rise={2.25}
              shellMat={shellMat}
              ribMat={ribMat}
            />
          );
        })}

        {/* Low Red-Brick & Glazed Concourse Building Nestled Under the Soaring Umbrella Canopy */}
        <group position={[0, 0.5, -1.2]}>
          <mesh castShadow receiveShadow position={[0, 1.75, 0]} material={brickMat}>
            <boxGeometry args={[21.5, 3.5, 8.6]} />
          </mesh>
          {/* Glazed Ticket-Hall Entrance Windows & Warm Lighting */}
          {[-7.2, -3.6, 0, 3.6, 7.2].map((wx, i) => (
            <mesh key={`kw-${i}`} position={[wx, 1.75, 4.35]}>
              <boxGeometry args={[2.55, 2.45, 0.08]} />
              <meshStandardMaterial
                color={variant === 'night' ? '#fef3c7' : '#93c5fd'}
                emissive={variant === 'night' ? '#f59e0b' : '#000000'}
                emissiveIntensity={variant === 'night' ? 1.6 : 0}
                roughness={0.2}
                metalness={0.3}
              />
            </mesh>
          ))}
          {/* Station Facade Illuminated Nameplate */}
          {showFacadeBoard && (
            <mesh position={[0, 3.9, 4.45]}>
              <boxGeometry args={[9.4, 1.05, 0.14]} />
              <meshStandardMaterial map={boardTex} roughness={0.45} />
            </mesh>
          )}
        </group>

        {/* Warm Night Floodlights Illuminating the Curved Umbrella Vault Undersides */}
        {variant === 'night' && (
          <>
            <pointLight position={[-6, 7.5, 6]} intensity={26} distance={26} color="#ffcf75" />
            <pointLight position={[6, 7.5, 6]} intensity={26} distance={26} color="#ffcf75" />
            <pointLight position={[0, 7.5, -8]} intensity={22} distance={26} color="#ffd98c" />
          </>
        )}

        {/* Construction Scaffolding Wrapping Front Shells during 1960s Build */}
        {showScaffolding && (
          <group position={[0, 0.5, 13.8]}>
            {[-12, -8, -4, 0, 4, 8, 12].map((sx, i) => (
              <mesh key={`ks-${i}`} castShadow position={[sx, 5.2, 0]}>
                <cylinderGeometry args={[0.08, 0.09, 10.4, 6]} />
                <meshStandardMaterial color="#7b5a34" roughness={0.92} />
              </mesh>
            ))}
            {[3.0, 6.2, 9.2].map((sy, i) => (
              <mesh key={`kshb-${i}`} castShadow position={[0, sy, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 25.0, 6]} />
                <meshStandardMaterial color="#9e7a4c" roughness={0.92} />
              </mesh>
            ))}
          </group>
        )}

        {/* Era Flag Mast Prominent in Front Plaza */}
        <AhsanFlag3D era={flagEra} position={[11.2, 0, 14.8]} t={t} poleHeight={8.2} scale={1.1} />
      </group>

      {/* === RAILWAY PLATFORMS, STEEL TRACKS & ANIMATED TRAINS BEHIND STATION === */}
      {showTrains && (
        <group position={[0, 0, -21.5]}>
          {/* Platform Concrete Islands */}
          {[-4.2, 4.2].map((pz, i) => (
            <mesh key={`pl-${i}`} castShadow receiveShadow position={[0, 0.45, pz]}>
              <boxGeometry args={[72, 0.9, 3.6]} />
              <meshStandardMaterial color="#b8b4ac" roughness={0.88} />
            </mesh>
          ))}
          {/* Steel Parallel Railway Rails */}
          {[-0.65, 0.65, -8.85, -7.55].map((rz, i) => (
            <mesh key={`rl-${i}`} position={[0, 0.08, rz]}>
              <boxGeometry args={[90, 0.1, 0.1]} />
              <meshStandardMaterial color="#52525b" metalness={0.75} roughness={0.35} />
            </mesh>
          ))}
          {/* Main Intercity / Diesel Train on Platform 1 */}
          <IntercityTrain3D
            position={[trainOffsetX, 0.12, 0]}
            nightGlow={variant === 'night'}
            livery={trainLivery}
            coaches={3}
          />
          {/* Second Intercity Train parked on Track 2 */}
          <IntercityTrain3D
            position={[-trainOffsetX * 0.4 + 6, 0.12, -8.2]}
            rotationY={Math.PI}
            nightGlow={variant === 'night'}
            livery="intercity"
            coaches={2}
          />
        </group>
      )}

      {/* === ELEVATED DHAKA METRO RAIL (MRT LINE 6) VIADUCT BESIDE KAMALAPUR STATION === */}
      {showMetroViaduct && (
        <MetroRailViaduct3D
          position={[0, 0, 22.8]}
          trainX={metroTrainX}
          underConstruction={metroUnderConstruction}
        />
      )}

      {/* Motijheel Modern High-Rise Dhaka Skyline */}
      {visibleSkyline > 0 && (
        <group>
          {skylineBuildings.slice(0, visibleSkyline).map((b, i) => {
            const hh = b.h * (0.5 + 0.5 * skylineDensity);
            return (
              <mesh key={`ksky-${i}`} position={[b.x, hh / 2, b.z]}>
                <boxGeometry args={[b.w, hh, b.d]} />
                <meshStandardMaterial map={skylineTextures.get(b.col)} roughness={0.85} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
