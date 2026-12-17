import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBrickTextures,
  getCheckeredFloorTexture,
  getGrassTexture,
  getPlasterTextures,
  getWoodTextures,
} from './heritageTextures';
import {
  getBlueprintTexture,
  getConcreteShellTextures,
  getDepartureBoardTexture,
  getNews2020Texture,
  getRailMap1886Texture,
} from './kamalapurTextures';
import { getBanglaPlacardTexture } from './curzonTextures';
import { AhsanFlag3D } from './AhsanManzil3D';
import { DhakaRickshaw3D, StylizedPerson3D } from './CurzonHall3D';
import {
  IntercityTrain3D,
  KamalapurStation3D,
  KamalapurUmbrellaModule3D,
  SteamTrain3D,
} from './KamalapurStation3D';
import { ERA_MOODS, FacetedTree3D, HeritageSkyAndLights, HorseCarriage3D } from './HeritageProps3D';

/**
 * Reusable 1885–1968 Fulbaria Colonial Red-Brick Railway Station + 3 Meter-Gauge Tracks.
 */
export const FulbariaStationModel3D: React.FC<{
  t: number;
  flagEra: 'british' | 'pakistan';
  crowdedShops?: boolean;
}> = ({ t, flagEra, crowdedShops = false }) => {
  const brickTex = useMemo(() => getBrickTextures(crowdedShops ? 'weathered' : 'fresh', 3, 2), [crowdedShops]);
  const signTex = useMemo(
    () => getBanglaPlacardTexture('ফুলবাড়িয়া স্টেশন · ঢাকা', 'FULBARIA RAILWAY STATION · 1885', '#f6efe0', '#2b1810', '#8b1e16'),
    []
  );

  return (
    <group>
      {/* Colonial Victorian Red-Brick Station Building */}
      <group position={[0, 0, -4.5]}>
        <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[20.5, 0.7, 7.2]} />
          <meshStandardMaterial color="#b4a694" roughness={0.88} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 2.75, -0.6]}>
          <boxGeometry args={[18.8, 4.1, 5.2]} />
          <meshStandardMaterial map={brickTex.map} bumpMap={brickTex.bumpMap} bumpScale={0.05} roughness={0.86} />
        </mesh>
        {/* Pitched Colonial Tin Shed Roof & Platform Canopy */}
        <mesh castShadow position={[0, 5.35, -0.4]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[19.8, 0.3, 7.6]} />
          <meshStandardMaterial color="#6e352c" roughness={0.78} />
        </mesh>
        {/* Arched Entrance Doors */}
        {[-5.6, -2.8, 0, 2.8, 5.6].map((ax, i) => (
          <mesh key={`fa-${i}`} position={[ax, 2.0, 2.04]}>
            <boxGeometry args={[1.45, 2.55, 0.12]} />
            <meshStandardMaterial color="#241612" roughness={0.9} />
          </mesh>
        ))}
        {/* Signboard */}
        <mesh castShadow position={[0, 4.15, 2.15]}>
          <boxGeometry args={[5.4, 1.15, 0.1]} />
          <meshStandardMaterial map={signTex} roughness={0.55} />
        </mesh>
        <AhsanFlag3D era={flagEra} position={[8.6, 0, 2.8]} t={t} poleHeight={6.8} />
      </group>

      {/* Exactly 3 Meter-Gauge Railway Lines in Front of Fulbaria Station! */}
      {[2.4, 6.2, 10.0].map((tz, ti) => (
        <group key={`ft-${ti}`} position={[0, 0.04, tz]}>
          <mesh position={[0, 0.05, -0.52]}>
            <boxGeometry args={[110, 0.09, 0.09]} />
            <meshStandardMaterial color="#52525b" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.05, 0.52]}>
            <boxGeometry args={[110, 0.09, 0.09]} />
            <meshStandardMaterial color="#52525b" metalness={0.75} roughness={0.35} />
          </mesh>
          {Array.from({ length: 28 }).map((_, si) => (
            <mesh key={`slp-${si}`} position={[-34 + si * 2.5, 0.02, 0]}>
              <boxGeometry args={[0.28, 0.06, 1.65]} />
              <meshStandardMaterial color="#594028" roughness={0.92} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Dense Encroaching Urban Shops & Shanties Pressing In After 1947 */}
      {crowdedShops &&
        [
          [-12.5, 13.8, 4.2, 3.2, '#b89f88'],
          [-7.6, 14.4, 3.8, 2.9, '#c7b8a3'],
          [7.8, 14.2, 4.0, 3.1, '#a99b8d'],
          [12.8, 13.6, 4.4, 3.3, '#bfa48d'],
        ].map(([sx, sz, sw, sh, col], i) => (
          <mesh key={`sh47-${i}`} castShadow receiveShadow position={[sx as number, (sh as number) / 2, sz as number]}>
            <boxGeometry args={[sw as number, sh as number, 3.4]} />
            <meshStandardMaterial color={col as string} roughness={0.88} />
          </mesh>
        ))}
    </group>
  );
};

/**
 * CUE 3 (0:20): 1885 Fulbaria Station on Dhaka's Edge — Horse Carriage, 3 Tracks & Jute Coolies!
 */
export const Fulbaria1885Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(20, 20, false), []);
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.british_street} t={localT} shadowRadius={26} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      {/* Dirt station approach road */}
      <mesh receiveShadow position={[0, 0.01, 13.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 4.8]} />
        <meshStandardMaterial color="#9c876e" roughness={0.92} />
      </mesh>

      <FulbariaStationModel3D t={localT} flagEra="british" />
      <FacetedTree3D position={[-13.5, 0, -3.5]} scale={1.55} />
      <FacetedTree3D position={[13.5, 0, -4.0]} scale={1.6} />

      <HorseCarriage3D position={[-9.5 + localT * 1.5, 0, 14.2]} t={localT} scale={1.15} />
      {/* Coolies carrying jute bales & local passengers in dhoti-panjabi */}
      <StylizedPerson3D position={[-3.4 + localT * 0.45, 0, 0.2]} shirtColor="#ebe2cf" pantsColor="#6b5842" walkPhase={localT * 5} carryingBrick scale={1.04} />
      <StylizedPerson3D position={[2.8 - localT * 0.4, 0, 0.4]} shirtColor="#e2d5bc" pantsColor="#5a4936" walkPhase={localT * 5 + 1} carryingBrick scale={1.04} />
      <StylizedPerson3D position={[-1.2, 0, 12.2]} shirtColor="#f5f0e2" pantsColor="#ede6d6" scale={1.05} />
      <StylizedPerson3D position={[1.8, 0, 12.6]} shirtColor="#d9c6a3" pantsColor="#3b3328" hat="colonial" scale={1.08} />
    </group>
  );
};

/**
 * CUE 4 (0:30): 1885 Dhaka–Narayanganj First Steam Train Rolling Down Meter-Gauge Track with Jute Wagons!
 */
export const SteamTrain1885Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(22, 22, false), []);
  const trainX = -10.5 + localT * 2.15;

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={28} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* Meter-Gauge Ballast Bed, Rails & Wooden Sleepers */}
      <mesh receiveShadow position={[0, 0.04, 0]}>
        <boxGeometry args={[130, 0.14, 3.2]} />
        <meshStandardMaterial color="#7d7265" roughness={0.95} />
      </mesh>
      {[-0.55, 0.55].map((rz, i) => (
        <mesh key={`sr-${i}`} position={[0, 0.15, rz]}>
          <boxGeometry args={[130, 0.1, 0.1]} />
          <meshStandardMaterial color="#52525b" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
      {Array.from({ length: 34 }).map((_, i) => (
        <mesh key={`ss-${i}`} position={[-42 + i * 2.5, 0.12, 0]}>
          <boxGeometry args={[0.3, 0.08, 1.75]} />
          <meshStandardMaterial color="#593f28" roughness={0.92} />
        </mesh>
      ))}

      {/* Billowing Steam Locomotive Pulling Jute & Passenger Wagons! */}
      <SteamTrain3D position={[trainX, 0.14, 0]} t={localT} withJuteWagons scale={1.1} />

      {/* Curious Bengali Villagers & Merchants Watching the First Steam Train! */}
      <FacetedTree3D position={[-9.5, 0, -6.5]} scale={1.5} />
      <FacetedTree3D position={[8.5, 0, -7.2]} scale={1.6} />
      {[
        [-5.2, 4.4, '#f5f0e2'],
        [-3.4, 4.8, '#e8dcc4'],
        [-1.2, 4.5, '#f4efe2'],
        [1.4, 4.9, '#dce5ef'],
        [3.6, 4.3, '#f2ead8'],
        [5.8, 4.7, '#d9c6a3'],
      ].map(([px, pz, col], i) => (
        <StylizedPerson3D key={`sp85-${i}`} position={[px as number, 0, pz as number]} shirtColor={col as string} pantsColor="#e6decb" rotationY={Math.PI} scale={1.04} />
      ))}
    </group>
  );
};

/**
 * CUE 5 (0:40): 1886 Dhaka – Narayanganj – Mymensingh Vintage Railway Parchment Map!
 */
export const RailMap1886Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);
  const mapTex = useMemo(() => getRailMap1886Texture(), []);
  const trainProg = Math.max(0, Math.min(1, localT / 5.5));

  return (
    <group>
      <color attach="background" args={['#1d150f']} />
      <ambientLight intensity={0.58} />
      <directionalLight castShadow position={[4, 10, 6]} intensity={1.9} color="#ffe9c4" />
      <pointLight position={[0, 4.5, 0.6]} intensity={14} distance={16} color="#ffd088" />

      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[14.5, 0.7, 13.5]} />
        <meshStandardMaterial map={woodTex} roughness={0.55} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.4, 7.6]} />
        <meshStandardMaterial map={mapTex} roughness={0.82} />
      </mesh>

      {/* Crimson Pin at Dhaka — Fulbaria Station */}
      <group position={[-0.06, 0.04, 0.14]}>
        <mesh castShadow position={[0, 0.55, 0]}>
          <coneGeometry args={[0.13, 0.85, 12]} />
          <meshStandardMaterial color="#e5b842" metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh castShadow position={[0, 1.05, 0]}>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.32 + (localT % 1.4) * 0.45, 0.40 + (localT % 1.4) * 0.45, 24]} />
          <meshBasicMaterial color="#dc2626" transparent opacity={0.75 * (1 - (localT % 1.4) / 1.4)} />
        </mesh>
      </group>

      {/* Glowing Animated Railway Track Progress Dot traveling Narayanganj -> Fulbaria -> Mymensingh! */}
      <mesh position={[0.52 - trainProg * 0.9, 0.12, 2.12 - trainProg * 4.2]}>
        <boxGeometry args={[0.24, 0.2, 0.52]} />
        <meshStandardMaterial color="#1f2937" emissive="#f59e0b" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
};

/**
 * CUE 6 (0:50): Post-1947 Congested Fulbaria Level Crossing — Shops, Rickshaws Halted by Train!
 */
export const FulbariaCrowded1947Scene3D: React.FC<{ localT: number }> = ({ localT }) => (
  <group>
    <HeritageSkyAndLights mood={ERA_MOODS.pakistan_era} t={localT} shadowRadius={26} />
    <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[150, 150]} />
      <meshStandardMaterial color="#76736c" roughness={0.94} />
    </mesh>
    <FulbariaStationModel3D t={localT} flagEra="pakistan" crowdedShops />
    <SteamTrain3D position={[-12 + localT * 2.2, 0.1, 6.2]} t={localT} withJuteWagons={false} />

    {/* Red-and-White Level Crossing Barrier Gate Halting Traffic */}
    <group position={[-4.5, 0, 11.4]}>
      <mesh castShadow position={[0, 0.9, 0]}>
        <boxGeometry args={[0.25, 1.8, 0.25]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[4.2, 1.15, 0]}>
        <boxGeometry args={[8.4, 0.14, 0.14]} />
        <meshStandardMaterial color="#dc2626" roughness={0.6} />
      </mesh>
    </group>
    {/* Halted Rickshaws & Dense Post-1947 Commuters */}
    <DhakaRickshaw3D position={[-2.4, 0, 13.8]} rotationY={-Math.PI / 2} hoodColor="#065f46" scale={1.08} />
    <DhakaRickshaw3D position={[2.2, 0, 14.2]} rotationY={-Math.PI / 2} hoodColor="#991b1b" scale={1.05} />
    {[-4.2, -0.4, 0.8, 4.0, 5.4].map((px, i) => (
      <StylizedPerson3D key={`c47-${i}`} position={[px, 0, 12.6 + (i % 2) * 0.8]} shirtColor={i % 2 === 0 ? '#f4f0e6' : '#d6d3cb'} pantsColor="#262c38" rotationY={Math.PI} scale={1.04} />
    ))}
  </group>
);

/**
 * CUE 7 (1:00): 1958 Track Relocation Through Lush Green Paddy Fields (Tejgaon -> Khilgaon -> Kamalapur)!
 */
export const TrackLaying1958Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(24, 24, false), []);
  const laidSleepers = Math.min(26, Math.floor(10 + localT * 2.2));

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={28} />
      {/* Vast Emerald Green Paddy Fields (ধানখেত) */}
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[170, 170]} />
        <meshStandardMaterial map={grassTex} color="#549640" roughness={0.95} />
      </mesh>
      {/* Raised Gravel Railway Embankment Slicing Through Green Paddy Fields */}
      <mesh receiveShadow position={[0, 0.25, -4]}>
        <boxGeometry args={[4.6, 0.55, 86]} />
        <meshStandardMaterial color="#8d7c68" roughness={0.95} />
      </mesh>
      {/* Newly Laid Steel Rails & Progressive Wooden Sleepers */}
      {[-0.65, 0.65].map((rx, i) => (
        <mesh key={`nr-${i}`} position={[rx, 0.6, -4 + (26 - laidSleepers) * 0.4]}>
          <boxGeometry args={[0.1, 0.1, laidSleepers * 2.2]} />
          <meshStandardMaterial color="#52525b" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
      {Array.from({ length: laidSleepers }).map((_, i) => (
        <mesh key={`ns-${i}`} castShadow position={[0, 0.56, 16 - i * 1.9]}>
          <boxGeometry args={[2.1, 0.12, 0.32]} />
          <meshStandardMaterial color="#5c3e24" roughness={0.9} />
        </mesh>
      ))}

      {/* Railway Construction Crew Carrying Sleepers & Laying Track */}
      {[
        [-3.2, 6.2, '#e6dcc8'],
        [3.1, 4.8, '#d9cbb0'],
        [-2.8, 0.5, '#ebe2cf'],
        [2.9, -2.5, '#f2ead8'],
        [-3.0, -7.2, '#d8c9ae'],
      ].map(([wx, wz, col], i) => (
        <StylizedPerson3D key={`tw-${i}`} position={[wx as number, 0, wz as number]} shirtColor={col as string} pantsColor="#544434" walkPhase={localT * 4.5 + i} carryingBrick={i % 2 === 0} scale={1.06} />
      ))}
      <FacetedTree3D position={[-14, 0, -14]} scale={1.6} />
      <FacetedTree3D position={[15, 0, -18]} scale={1.7} />
    </group>
  );
};

/**
 * CUE 8 (1:10): 1960s Architectural Studio — Daniel Dunham & Robert Boughey (Louis Berger) Inspecting Umbrella Model!
 */
export const ArchitectOffice1960sScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(7, 7), []);
  const plasterTex = useMemo(() => getPlasterTextures('interior', 3, 2), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2).map, []);
  const bpTex = useMemo(() => getBlueprintTexture(), []);
  const whiteModelMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 }), []);
  const ribModelMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.55 }), []);

  return (
    <group>
      <color attach="background" args={['#2b2a28']} />
      <ambientLight intensity={0.68} />
      <hemisphereLight args={['#fff6e5', '#4c463d', 0.78]} />
      <directionalLight castShadow position={[5, 9, 7]} intensity={1.7} color="#fff0d4" />
      <pointLight position={[0, 4.6, 0.8]} intensity={14} distance={16} color="#ffebb8" />

      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={floorTex} roughness={0.35} />
      </mesh>
      <mesh receiveShadow position={[0, 3.2, -4.6]}>
        <boxGeometry args={[14, 6.4, 0.4]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.85} />
      </mesh>

      {/* Large Louis Berger Elevation Blueprint Pinned on Studio Wall */}
      <mesh castShadow position={[0, 3.45, -4.32]}>
        <boxGeometry args={[4.4, 2.45, 0.08]} />
        <meshStandardMaterial map={bpTex} roughness={0.65} />
      </mesh>

      {/* Grand Wooden Architectural Drafting Table Holding White 3D Scale Model of Kamalapur Roof! */}
      <group position={[0, 0, -0.6]}>
        <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
          <boxGeometry args={[4.8, 1.12, 2.4]} />
          <meshStandardMaterial map={woodTex} roughness={0.55} />
        </mesh>
        {/* Architectural Baseboard + 3×2 Scale Model of Concrete Umbrella Shells! */}
        <group position={[0, 1.18, 0]} rotation={[0, Math.sin(localT * 0.4) * 0.12, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[3.4, 0.08, 1.85]} />
            <meshStandardMaterial color="#d6d0c4" roughness={0.7} />
          </mesh>
          {[-0.95, 0, 0.95].map((mx, ix) =>
            [-0.45, 0.45].map((mz, iz) => (
              <group key={`mod-${ix}-${iz}`} position={[mx, 0.04, mz]}>
                <mesh castShadow position={[0, 0.36, 0]} material={ribModelMat}>
                  <cylinderGeometry args={[0.03, 0.04, 0.72, 8]} />
                </mesh>
                <KamalapurUmbrellaModule3D position={[0, 0.72, 0]} span={0.94} rise={0.38} shellMat={whiteModelMat} ribMat={ribModelMat} />
              </group>
            ))
          )}
        </group>
      </group>

      {/* Two Young American Architects — Daniel Dunham & Robert Boughey — Studying the Model */}
      <StylizedPerson3D position={[-2.9, 0, -0.8]} shirtColor="#f8fafc" pantsColor="#334155" rotationY={Math.PI / 2 - 0.2} scale={1.08} />
      <StylizedPerson3D position={[2.9, 0, -0.6]} shirtColor="#dbeafe" pantsColor="#1e293b" rotationY={-Math.PI / 2 + 0.2} scale={1.08} />
    </group>
  );
};

/**
 * CUE 9 (1:20): Macro Rotating Showcase of ONE Parabolic Thin-Shell Concrete Umbrella — Monsoon Rain Sliding Off + Air/Light Gaps!
 */
export const UmbrellaShellModelScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const concTex = useMemo(() => getConcreteShellTextures('fresh', 2, 2), []);
  const shellMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: concTex.map, bumpMap: concTex.bumpMap, bumpScale: 0.04, roughness: 0.72, side: THREE.DoubleSide }),
    [concTex]
  );
  const ribMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#d4cfc5', roughness: 0.78, side: THREE.DoubleSide }),
    []
  );

  const drops = useMemo(() => {
    const arr: Array<{ angle: number; phase: number; speed: number }> = [];
    for (let i = 0; i < 36; i++) {
      arr.push({ angle: (i / 36) * Math.PI * 2, phase: (i * 0.37) % 1, speed: 0.55 + (i % 4) * 0.12 });
    }
    return arr;
  }, []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={16} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#b8b4ac" roughness={0.88} />
      </mesh>

      {/* Rotating Hero Parabolic Concrete Umbrella Shell on Slender Branching Columns */}
      <group position={[0, 0, 0]} rotation={[0, localT * 0.28, 0]}>
        {[
          [-2.35, -2.35],
          [2.35, -2.35],
          [-2.35, 2.35],
          [2.35, 2.35],
        ].map(([cx, cz], i) => (
          <group key={`uc-${i}`} position={[cx, 0, cz]}>
            <mesh castShadow receiveShadow position={[0, 2.6, 0]} material={ribMat}>
              <cylinderGeometry args={[0.14, 0.2, 5.2, 12]} />
            </mesh>
            <mesh castShadow position={[0, 4.95, 0]} material={ribMat}>
              <cylinderGeometry args={[0.58, 0.16, 0.72, 4]} />
            </mesh>
          </group>
        ))}
        <KamalapurUmbrellaModule3D position={[0, 5.2, 0]} span={4.75} rise={2.35} shellMat={shellMat} ribMat={ribMat} />

        {/* Animated Glistening Monsoon Raindrops Cascading Down Off the Curved Umbrella Rim! */}
        {drops.map((d, i) => {
          const u = (d.phase + localT * d.speed) % 1;
          const rad = 2.48 + u * 0.45;
          const ry = 5.35 - u * 4.85;
          return (
            <mesh key={`dr-${i}`} position={[Math.cos(d.angle) * rad, ry, Math.sin(d.angle) * rad]}>
              <cylinderGeometry args={[0.045, 0.045, 0.65, 6]} />
              <meshBasicMaterial color="#bae6fd" transparent opacity={0.88 * (1 - u * 0.45)} />
            </mesh>
          );
        })}

        {/* Warm Airflow & Sunlight Ribbons Sweeping Freely Underneath the Open Vault */}
        {[-0.85, 0, 0.85].map((az, i) => (
          <mesh key={`af-${i}`} position={[((localT * 2.5 + i * 2) % 7) - 3.5, 2.5 + i * 0.55, az]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 2.6, 8]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.65} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * CUE 11 (1:40): 1960s Structural Load Test — Prototype Thin-Shell Umbrella Loaded with Sandbags & Brick Weights!
 */
export const PrototypeLoadTestScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const concTex = useMemo(() => getConcreteShellTextures('fresh', 2, 2), []);
  const shellMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: concTex.map, roughness: 0.8, side: THREE.DoubleSide }),
    [concTex]
  );
  const ribMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#cfc9be', roughness: 0.82, side: THREE.DoubleSide }),
    []
  );
  const signTex = useMemo(() => getBanglaPlacardTexture('কংক্রিট খোলস নমুনা পরীক্ষা', 'STRUCTURAL LOAD TEST · 1960s', '#fef3c7', '#78350f', '#b45309'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={22} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#8c806a" roughness={0.94} />
      </mesh>

      {/* 1:3 Prototype Concrete Umbrella Shell Being Load-Tested! */}
      <group position={[0, 0, 0]}>
        {[
          [-1.55, -1.55],
          [1.55, -1.55],
          [-1.55, 1.55],
          [1.55, 1.55],
        ].map(([cx, cz], i) => (
          <mesh key={`pc-${i}`} castShadow position={[cx, 1.45, cz]} material={ribMat}>
            <cylinderGeometry args={[0.1, 0.14, 2.9, 10]} />
          </mesh>
        ))}
        <KamalapurUmbrellaModule3D position={[0, 2.9, 0]} span={3.2} rise={1.45} shellMat={shellMat} ribMat={ribMat} />

        {/* Stacked Heavy Sandbags & Brick Test Weights Loaded On Top of the Thin Shell! */}
        {[
          [-0.55, 4.05, -0.45],
          [0.55, 4.05, -0.45],
          [-0.55, 4.05, 0.45],
          [0.55, 4.05, 0.45],
          [0, 4.42, 0],
        ].map(([wx, wy, wz], i) => (
          <mesh key={`sb-${i}`} castShadow position={[wx, wy, wz]} rotation={[0, i * 0.3, 0]}>
            <boxGeometry args={[0.72, 0.34, 0.56]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#a18055' : '#9c4532'} roughness={0.92} />
          </mesh>
        ))}
      </group>

      {/* Signboard on Stand (Cleanly Above Subtitle Zone!) & Engineers in White Hardhats Inspecting the Prototype */}
      <group position={[0, 0, 3.1]}>
        <mesh castShadow position={[-1.1, 0.75, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 1.5, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[1.1, 0.75, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 1.5, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[0, 1.65, 0]}>
          <boxGeometry args={[2.9, 0.95, 0.08]} />
          <meshStandardMaterial map={signTex} roughness={0.55} />
        </mesh>
      </group>
      <StylizedPerson3D position={[-2.6, 0, 1.8]} shirtColor="#f8fafc" pantsColor="#334155" hat="cap" scale={1.06} />
      <StylizedPerson3D position={[2.6, 0, 1.6]} shirtColor="#dbeafe" pantsColor="#1e293b" hat="cap" scale={1.06} />
      <StylizedPerson3D position={[3.8, 0, -0.4]} shirtColor="#e5dcc8" pantsColor="#544434" scale={1.02} />
    </group>
  );
};

/**
 * CUE 16 (2:30): Independent Bangladesh's First Inland Container Depot (ICD) Beside Kamalapur Station!
 */
export const ICDContainerYardScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const hoistX = Math.sin(localT * 0.9) * 2.4;
  const hoistY = 4.6 + Math.cos(localT * 1.4) * 0.85;
  const icdBanner = useMemo(
    () => getBanglaPlacardTexture('কমলাপুর আইসিডি · কনটেইনার ডিপো', 'স্বাধীন বাংলাদেশের প্রথম ইনল্যান্ড কনটেইনার হাব', '#065f46', '#fef08a', '#facc15'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={32} />
      <KamalapurStation3D
        t={localT}
        variant="fresh"
        flagEra="bangladesh"
        showTrains
        showFacadeBoard={false}
        trainOffsetX={-4 + localT * 1.1}
        trainLivery="diesel_blue"
        skylineDensity={0.45}
        mood={ERA_MOODS.present_bright}
      />

      {/* Inland Container Depot Yard in Foreground Center */}
      <group position={[0, 0, 15.8]}>
        {/* Stacked Colorful Steel Shipping Containers */}
        {[
          [-4.8, 0.95, 0.4, '#b91c1c'],
          [-4.8, 2.85, 0.4, '#1d4ed8'],
          [-1.2, 0.95, -0.8, '#047857'],
          [1.8, 0.95, 0.6, '#ea580c'],
          [4.8, 0.95, 0.2, '#d97706'],
          [4.8, 2.85, 0.2, '#0284c7'],
        ].map(([cx, cy, cz, col], i) => (
          <mesh key={`cnt-${i}`} castShadow receiveShadow position={[cx as number, cy as number, cz as number]}>
            <boxGeometry args={[3.2, 1.85, 1.8]} />
            <meshStandardMaterial color={col as string} roughness={0.52} metalness={0.35} />
          </mesh>
        ))}

        {/* Yellow Overhead Gantry Crane Hoisting a Container! */}
        <group position={[0, 0, 0]}>
          {[-6.8, 6.8].map((gx, i) => (
            <mesh key={`gl-${i}`} castShadow position={[gx, 3.85, 0]}>
              <boxGeometry args={[0.48, 7.7, 0.48]} />
              <meshStandardMaterial color="#eab308" roughness={0.45} metalness={0.35} />
            </mesh>
          ))}
          <mesh castShadow position={[0, 7.65, 0]}>
            <boxGeometry args={[14.6, 0.58, 0.85]} />
            <meshStandardMaterial color="#facc15" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Crisp ICD Signboard mounted on the gantry crossbeam */}
          <mesh castShadow position={[0, 8.5, 0.45]}>
            <boxGeometry args={[4.1, 1.05, 0.1]} />
            <meshStandardMaterial map={icdBanner} roughness={0.48} />
          </mesh>
          {/* Moving Trolley + Hoisted Container */}
          <mesh position={[hoistX, (7.4 + hoistY) / 2, 0]}>
            <cylinderGeometry args={[0.04, 0.04, Math.max(0.5, 7.4 - hoistY), 6]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          <mesh castShadow position={[hoistX, hoistY, 0]}>
            <boxGeometry args={[3.1, 1.75, 1.7]} />
            <meshStandardMaterial color="#0f766e" roughness={0.48} metalness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * CUE 18 (2:50): Emotional Eid Homecoming Crowd Beneath Kamalapur's Vaulted Umbrella Roof!
 */
export const EidHomecomingScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const concTex = useMemo(() => getConcreteShellTextures('aged', 2, 2), []);
  const shellMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: concTex.map, roughness: 0.78, side: THREE.DoubleSide }),
    [concTex]
  );
  const ribMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c4bfb4', roughness: 0.8, side: THREE.DoubleSide }), []);
  const eidBanner = useMemo(() => getBanglaPlacardTexture('ঈদ যাত্রা · কমলাপুর স্টেশন', 'নাড়ির টানে বাড়ি ফেরা', '#065f46', '#fef08a', '#facc15'), []);

  const crowd = useMemo(() => {
    const cols = ['#e11d48', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0284c7', '#db2777', '#f8fafc'];
    const arr: Array<{ x: number; z: number; col: string; phase: number }> = [];
    for (let r = 0; r < 5; r++) {
      for (let c = -4; c <= 4; c++) {
        arr.push({
          x: c * 1.45 + (r % 2) * 0.55,
          z: -1.5 + r * 1.55,
          col: cols[(Math.abs(c) + r * 3) % cols.length],
          phase: c + r * 2.1,
        });
      }
    }
    return arr;
  }, []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={localT} shadowRadius={24} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#b4afa6" roughness={0.88} />
      </mesh>

      {/* Overhead Iconic Kamalapur Concrete Umbrella Roof & Columns */}
      {[-4.6, 0, 4.6].map((sx, ix) =>
        [-4.6, 0, 4.6].map((sz, iz) => (
          <group key={`eu-${ix}-${iz}`} position={[sx, 0, sz]}>
            <mesh castShadow position={[-2.3, 4.2, -2.3]} material={ribMat}>
              <cylinderGeometry args={[0.16, 0.22, 8.4, 10]} />
            </mesh>
            <KamalapurUmbrellaModule3D position={[0, 8.4, 0]} span={4.6} rise={2.1} shellMat={shellMat} ribMat={ribMat} />
          </group>
        ))
      )}

      {/* Eid Banner & Waiting Intercity Train on Platform Directly Ahead! */}
      <mesh position={[0, 5.15, -5.8]}>
        <boxGeometry args={[4.6, 1.35, 0.1]} />
        <meshStandardMaterial map={eidBanner} roughness={0.5} />
      </mesh>
      <IntercityTrain3D position={[-2 + localT * 0.3, 0.12, -8.5]} coaches={3} />

      {/* Joyful Eid Travelers Carrying Colorful Bags & Suitcases! */}
      {crowd.map((p, i) => (
        <group key={`ec-${i}`} position={[p.x, 0, p.z - localT * 0.22]}>
          <StylizedPerson3D position={[0, 0, 0]} shirtColor={p.col} pantsColor="#1e293b" rotationY={Math.PI} walkPhase={localT * 4.5 + p.phase} scale={1.02} />
          {/* Travel Suitcase / Bag in hand */}
          <mesh castShadow position={[0.32, 0.35, 0]}>
            <boxGeometry args={[0.24, 0.44, 0.48]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#7c2d12' : '#1e3a8a'} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * CUE 19 (3:00): 2020 Heritage Defense — Demolition News Headline & Architects Protesting Outside Kamalapur!
 */
export const Protest2020Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const newsTex = useMemo(() => getNews2020Texture(), []);
  const placardTex = useMemo(() => getBanglaPlacardTexture('কমলাপুর বাঁচাও!', 'এটা ঢাকার ইতিহাস, ভাঙা যাবে না', '#991b1b', '#ffffff', '#facc15'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={26} />
      <KamalapurStation3D
        t={localT}
        variant="aged"
        flagEra="bangladesh"
        showTrains={false}
        showFacadeBoard={false}
        skylineDensity={0.9}
        mood={ERA_MOODS.ruin_overcast}
      />

      {/* Giant 3D Newspaper Breaking Story Display + Protesting Architects Stacked Cleanly Inside 9:16 Portrait Frame! */}
      <group position={[0, 0, 14.5]}>
        <mesh castShadow position={[-0.25, 4.75, -0.3]} rotation={[0, 0.06, 0]}>
          <boxGeometry args={[3.7, 2.4, 0.12]} />
          <meshStandardMaterial map={newsTex} roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0.2, 2.55, 0.6]} rotation={[0, -0.05, 0]}>
          <boxGeometry args={[3.5, 1.25, 0.08]} />
          <meshStandardMaterial map={placardTex} roughness={0.55} />
        </mesh>
        {/* Architects & Heritage Activists Standing United */}
        {[-2.8, -1.4, 0.0, 1.4, 2.8].map((ax, i) => (
          <StylizedPerson3D key={`ar-${i}`} position={[ax, 0, 2.0 + (i % 2) * 0.45]} shirtColor={['#f8fafc', '#1e293b', '#2563eb', '#e11d48', '#0f766e'][i]} pantsColor="#1e293b" scale={1.06} />
        ))}
      </group>
    </group>
  );
};

/**
 * CUE 22 (3:30): Modern Kamalapur Ticket Counter Concourse & Glowing Digital Departure Board Under Vaulted Roof!
 */
export const TicketConcourseScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(10, 10), []);
  const concTex = useMemo(() => getConcreteShellTextures('aged', 2, 2), []);
  const boardTex = useMemo(() => getDepartureBoardTexture('digital_today'), []);
  const counterSign = useMemo(() => getBanglaPlacardTexture('টিকিট কাউন্টার · ১–১২', 'বাংলাদেশ রেলওয়ে · কমলাপুর', '#006a4e', '#fef08a', '#facc15'), []);

  const shellMat = useMemo(() => new THREE.MeshStandardMaterial({ map: concTex.map, roughness: 0.78, side: THREE.DoubleSide }), [concTex]);
  const ribMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c4bfb4', roughness: 0.8, side: THREE.DoubleSide }), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={22} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.35} />
      </mesh>

      {/* Vaulted Concrete Umbrellas Overhead */}
      {[-4.6, 0, 4.6].map((sx, ix) =>
        [-4.6, 0, 4.6].map((sz, iz) => (
          <group key={`tu-${ix}-${iz}`} position={[sx, 0, sz]}>
            <mesh castShadow position={[-2.3, 4.8, -2.3]} material={ribMat}>
              <cylinderGeometry args={[0.16, 0.22, 9.6, 10]} />
            </mesh>
            <KamalapurUmbrellaModule3D position={[0, 9.6, 0]} span={4.6} rise={2.1} shellMat={shellMat} ribMat={ribMat} />
          </group>
        ))
      )}

      {/* Modern Ticket Counter Wall & Glazed Booth Windows */}
      <group position={[0, 0, -4.8]}>
        <mesh castShadow receiveShadow position={[0, 1.8, 0]}>
          <boxGeometry args={[12.4, 3.6, 1.2]} />
          <meshStandardMaterial color="#b94e3a" roughness={0.82} />
        </mesh>
        {[-4.0, -2.0, 0, 2.0, 4.0].map((bx, i) => (
          <mesh key={`tb-${i}`} position={[bx, 1.65, 0.64]}>
            <boxGeometry args={[1.45, 1.35, 0.08]} />
            <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.25} roughness={0.18} />
          </mesh>
        ))}
        {/* Ticket Counter Header + Glowing LED Train Schedule Board Cleanly Below Top Year-Label */}
        <mesh position={[0, 3.1, 0.68]}>
          <boxGeometry args={[4.8, 0.8, 0.08]} />
          <meshStandardMaterial map={counterSign} roughness={0.5} />
        </mesh>
        <mesh position={[0, 4.95, 0.2]}>
          <boxGeometry args={[5.0, 2.05, 0.14]} />
          <meshStandardMaterial map={boardTex} emissive="#0ea5e9" emissiveIntensity={0.18} roughness={0.3} />
        </mesh>
      </group>

      {/* Queues of Modern Passengers Waiting at Ticket Counters */}
      {[-4.0, -2.0, 0, 2.0, 4.0].map((qx, col) =>
        [0, 1, 2].map((row) => (
          <StylizedPerson3D
            key={`pq-${col}-${row}`}
            position={[qx + (row % 2) * 0.12, 0, -2.6 + row * 1.45]}
            shirtColor={['#2563eb', '#e11d48', '#0f766e', '#f59e0b', '#7c3aed', '#f8fafc'][(col + row) % 6]}
            pantsColor="#1e293b"
            rotationY={Math.PI}
            scale={1.02}
          />
        ))
      )}
    </group>
  );
};
