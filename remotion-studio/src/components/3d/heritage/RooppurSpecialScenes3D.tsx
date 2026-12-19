import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getCheckeredFloorTexture,
  getGrassTexture,
  getPlasterTextures,
  getWaterBumpTexture,
  getWoodTextures,
} from './heritageTextures';
import { getBanglaPlacardTexture } from './curzonTextures';
import { getHighwayAsphaltTexture } from './padmaTextures';
import {
  getCalendarYearTexture,
  getConcreteDomeTextures,
  getControlMonitorTexture,
  getDocumentSheetTexture,
  getNeutralNewspaperTexture,
  getRooppurBlueprintTexture,
  getRooppurMapTexture,
} from './rooppurTextures';
import {
  BullockCart3D,
  ContainmentDome3D,
  CoolingTower3D,
  FuelCask3D,
  RussiaFlag3D,
  TurbineHall3D,
} from './RooppurPlant3D';
import { AhsanFlag3D } from './AhsanManzil3D';
import { DhakaRickshaw3D, StylizedPerson3D } from './CurzonHall3D';
import { DhakaBus3D } from './KamalapurStation3D';
import { Aircraft3D, TowerCrane3D } from './HsiaTerminal3D';
import { CargoTruck3D } from './PadmaBridge3D';
import {
  DhakaCNG3D,
  ERA_MOODS,
  FacetedTree3D,
  HeritageSkyAndLights,
  ModernCar3D,
  MughalBoat3D,
  PalmTree3D,
} from './HeritageProps3D';

const toBn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

/**
 * Worker with yellow safety helmet & optional white surgical mask (Cues 11, 12, 13, 20).
 */
const NuclearWorker3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  t: number;
  vestColor?: string;
  helmetColor?: string;
  masked?: boolean;
  walking?: boolean;
  scale?: number;
}> = ({
  position,
  rotationY = 0,
  t,
  vestColor = '#f97316',
  helmetColor = '#facc15',
  masked = false,
  walking = true,
  scale = 1,
}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    <StylizedPerson3D
      position={[0, 0, 0]}
      shirtColor={vestColor}
      pantsColor="#1e3a5f"
      walkPhase={walking ? t * 4.8 + position[0] : 0}
      hat="none"
    />
    {/* Hard Hat Helmet */}
    <mesh castShadow position={[0, 1.67, 0]}>
      <sphereGeometry args={[0.185, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
      <meshStandardMaterial color={helmetColor} roughness={0.35} />
    </mesh>
    <mesh position={[0, 1.62, 0.06]}>
      <cylinderGeometry args={[0.2, 0.21, 0.03, 12]} />
      <meshStandardMaterial color={helmetColor} roughness={0.35} />
    </mesh>
    {/* Optional COVID-19 Surgical Mask */}
    {masked && (
      <mesh position={[0, 1.51, 0.145]}>
        <boxGeometry args={[0.18, 0.1, 0.05]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.6} />
      </mesh>
    )}
  </group>
);

/**
 * CUE 3 (0:20): 1961 East Pakistan — Old Dhaka Government Office Desk, Map & Files + 1960s Street (Pakistan Flag, Rickshaw, Old Bus)!
 */
export const Proposal1961Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const plasterTex = useMemo(() => getPlasterTextures('sandstone', 3, 2), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);
  const mapTex = useMemo(() => getRooppurMapTexture('1963_pin'), []);
  const docTex = useMemo(
    () =>
      getDocumentSheetTexture(
        'পাকিস্তান পরমাণু শক্তি কমিশন · ১৯৬১',
        'প্রথম পারমাণবিক প্রস্তাব',
        'পূর্ব পাকিস্তান · ১৯৬১',
        'প্রস্তাবিত',
        true
      ),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.pakistan_era} t={localT} shadowRadius={26} />

      {/* 1960s Dhaka Street Outside the Open Colonial Office Veranda */}
      <mesh receiveShadow position={[0, -0.05, -12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 26]} />
        <meshStandardMaterial color="#736b5e" roughness={0.92} />
      </mesh>
      <mesh receiveShadow position={[0, -0.08, -28]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 24]} />
        <meshStandardMaterial color="#657a52" roughness={0.95} />
      </mesh>

      {/* Vintage 1960s Street Life: Pakistan Flag, Cycle Rickshaw, Vintage Red/Cream Bus & Old Building */}
      <AhsanFlag3D era="pakistan" position={[-6.2, 0, -9.2]} t={localT} poleHeight={6.6} scale={1.0} />
      <DhakaRickshaw3D
        position={[-6.5 + ((localT * 1.4) % 16), 0, -7.8]}
        rotationY={0}
        hoodColor="#b91c1c"
        scale={0.92}
      />
      <DhakaBus3D
        position={[11.5 - ((localT * 1.8) % 24), 0, -12.5]}
        rotationY={Math.PI}
        color="#991b1b"
      />
      {/* Vintage 1960s Secretariat Building across street */}
      <mesh castShadow position={[0, 4.2, -21]}>
        <boxGeometry args={[28, 8.4, 5]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
      </mesh>
      <PalmTree3D position={[8.5, 0, -14.5]} height={6.6} t={localT} seed={3} />
      <FacetedTree3D position={[-10.5, 0, -14]} scale={1.2} color="#3d6e39" />

      {/* Elevated 1961 Office Floor & Open Veranda Pillars */}
      <mesh receiveShadow position={[0, 0.2, 3.2]}>
        <boxGeometry args={[15, 0.4, 10.5]} />
        <meshStandardMaterial color="#8f785f" roughness={0.85} />
      </mesh>
      {[-5.2, -2.0, 2.0, 5.2].map((px, i) => (
        <mesh key={`col-${i}`} castShadow position={[px, 3.1, -1.6]}>
          <boxGeometry args={[0.55, 5.8, 0.55]} />
          <meshStandardMaterial map={plasterTex.map} roughness={0.84} />
        </mesh>
      ))}
      <mesh position={[0, 5.9, -1.6]}>
        <boxGeometry args={[15, 0.6, 0.8]} />
        <meshStandardMaterial color="#d6cbb8" roughness={0.85} />
      </mesh>

      {/* Heavy Mahogany Government Desk with Map, Official Proposal File & Brass Lamp */}
      <mesh castShadow receiveShadow position={[0, 1.02, 2.5]}>
        <boxGeometry args={[4.8, 0.18, 2.4]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.55} />
      </mesh>
      {[-2.1, 2.1].map((lx) =>
        [1.55, 3.45].map((lz) => (
          <mesh key={`dl-${lx}-${lz}`} castShadow position={[lx, 0.58, lz]}>
            <boxGeometry args={[0.16, 0.85, 0.16]} />
            <meshStandardMaterial color="#4a2e1a" roughness={0.7} />
          </mesh>
        ))
      )}

      {/* Map & 1961 PAEC Proposal Document on Desk */}
      <mesh position={[-0.75, 1.13, 2.5]} rotation={[-Math.PI / 2, 0, 0.06]}>
        <planeGeometry args={[2.1, 1.75]} />
        <meshStandardMaterial map={mapTex} roughness={0.7} />
      </mesh>
      <mesh position={[1.15, 1.15, 2.55]} rotation={[-Math.PI / 2, 0, -0.1]}>
        <planeGeometry args={[1.15, 1.48]} />
        <meshStandardMaterial map={docTex} roughness={0.72} />
      </mesh>
      {/* Stacked Manila Archive Files */}
      {[0, 1, 2, 3].map((fi) => (
        <mesh key={`fl-${fi}`} castShadow position={[1.85, 1.16 + fi * 0.08, 1.85]} rotation={[0, fi * 0.09, 0]}>
          <boxGeometry args={[0.7, 0.07, 0.92]} />
          <meshStandardMaterial color={fi % 2 === 0 ? '#d6c198' : '#b89f74'} roughness={0.82} />
        </mesh>
      ))}

      {/* 1960s Officials in White Panjabi & Cap examining the map */}
      <StylizedPerson3D position={[-2.2, 0.4, 2.3]} rotationY={1.15} shirtColor="#f4f1ea" pantsColor="#e5e0d4" hat="cap" />
      <StylizedPerson3D position={[2.3, 0.4, 2.1]} rotationY={-1.05} shirtColor="#ece7dc" pantsColor="#3b3730" hat="cap" />
    </group>
  );
};

/**
 * CUE 4 (0:30): 1963 Rooppur Selected — Two-Beat: Bangladesh Map Pin on Pabna/Rooppur -> Cut to Padma Bank Survey Field & Bullock Cart!
 */
export const RooppurSelected1963Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getRooppurMapTexture('1963_pin'), []);
  const grassTex = useMemo(() => getGrassTexture(16, 16, false), []);
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);
  const pinDrop = Math.max(0, 1.8 - localT * 1.15);

  if (localT < 4.4) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={20} />
        <mesh receiveShadow position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[36, 36]} />
          <meshStandardMaterial color="#3b2b1e" roughness={0.78} />
        </mesh>
        {/* Framed Cartographic Map Table */}
        <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
          <boxGeometry args={[10.4, 0.45, 10.4]} />
          <meshStandardMaterial color="#593a22" roughness={0.62} />
        </mesh>
        <mesh receiveShadow position={[0, 0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[9.6, 9.6]} />
          <meshStandardMaterial map={mapTex} roughness={0.65} />
        </mesh>
        {/* Dropping 3D Crimson Location Pin at Rooppur, Ishwardi, Pabna */}
        <group position={[-1.35, 0.52 + pinDrop, -0.4]}>
          <mesh castShadow position={[0, 1.15, 0]}>
            <sphereGeometry args={[0.42, 16, 16]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh castShadow position={[0, 0.45, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.26, 0.9, 14]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.35} />
          </mesh>
        </group>
      </group>
    );
  }

  // Beat 2 (4.4s - 10s): Lush Green Padma Riverbank Fields (260 Acres), Surveyors, Village Huts & Bullock Cart
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={28} />
      {/* Wide Padma River behind the green fields */}
      <mesh receiveShadow position={[0, -0.35, -24]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[160, 40]} />
        <meshStandardMaterial color="#2c708e" roughness={0.18} metalness={0.38} bumpMap={waterBump} bumpScale={0.05} />
      </mesh>
      <MughalBoat3D position={[-6 + localT * 0.7, -0.25, -14]} rotationY={0.1} t={localT} scale={0.95} />

      {/* Acquired 260-Acre Lush Green Rooppur Meadow */}
      <mesh receiveShadow position={[0, 0, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 44]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>

      {/* White/Red Survey Boundary Stakes */}
      {[-5.5, -1.8, 1.8, 5.5].map((sx, i) => (
        <group key={`sk-${i}`} position={[sx, 0, -2.5 + (i % 2) * 1.4]}>
          <mesh castShadow position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.3, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.7} />
          </mesh>
          <mesh position={[0.16, 1.12, 0]}>
            <boxGeometry args={[0.32, 0.22, 0.04]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      ))}

      {/* Surveyors with Yellow Theodolite Tripod */}
      <group position={[0.2, 0, 2.2]}>
        {[0, 2.1, 4.2].map((a, i) => (
          <mesh key={`tl-${i}`} castShadow position={[Math.cos(a) * 0.35, 0.75, Math.sin(a) * 0.35]} rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}>
            <cylinderGeometry args={[0.03, 0.03, 1.6, 6]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
        ))}
        <mesh castShadow position={[0, 1.56, 0]}>
          <boxGeometry args={[0.38, 0.26, 0.45]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.3} roughness={0.4} />
        </mesh>
      </group>
      <StylizedPerson3D position={[-0.75, 0, 2.6]} rotationY={0.8} shirtColor="#f8fafc" pantsColor="#475569" hat="cap" />
      <StylizedPerson3D position={[2.2, 0, 1.4]} rotationY={-0.9} shirtColor="#e2e8f0" pantsColor="#334155" hat="none" />

      {/* Traditional Rural Pabna Thatched Village Huts */}
      {[
        [-7.2, 0, -3.5, 0.25],
        [-10.2, 0, -1.2, -0.15],
      ].map(([hx, hy, hz, ry], i) => (
        <group key={`ht-${i}`} position={[hx, hy, hz]} rotation={[0, ry, 0]}>
          <mesh castShadow position={[0, 1.1, 0]}>
            <boxGeometry args={[3.2, 2.2, 2.4]} />
            <meshStandardMaterial color="#d4c2a3" roughness={0.92} />
          </mesh>
          <mesh castShadow position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.55, 1.45, 4]} />
            <meshStandardMaterial color="#8f6b3e" roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Bullock Cart (গরুর গাড়ি) rolling gently along dirt village path */}
      <BullockCart3D position={[4.5 + (localT - 4.4) * 0.35, 0, 3.2]} rotationY={-0.35} scale={0.92} />

      <PalmTree3D position={[-6.0, 0, -6.5]} height={6.8} t={localT} seed={2} />
      <FacetedTree3D position={[8.5, 0, -4.2]} scale={1.35} color="#3b7338" />
    </group>
  );
};

/**
 * CUE 5 (0:40): 1969–1973 Contrast — Karachi Reactor Rising vs Empty Rooppur Field -> Cut to 1973 Independent Bangladesh BAEC Office!
 */
export const KarachiVs1973Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(16, 16, true), []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const karachiSign = useMemo(
    () => getBanglaPlacardTexture('করাচি কেন্দ্র এগিয়ে', 'পাকিস্তানের অগ্রাধিকার · ১৯৬৯–৭১', '#334155', '#fde047', '#94a3b8'),
    []
  );
  const baecSign = useMemo(
    () => getBanglaPlacardTexture('বাংলাদেশ পরমাণু শক্তি কমিশন', 'প্রতিষ্ঠা ১৯৭৩ · স্বপ্ন আবার জাগল', '#064e3b', '#fef08a', '#facc15'),
    []
  );

  if (localT < 5.0) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={30} />
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[140, 120]} />
          <meshStandardMaterial map={grassTex} roughness={0.95} />
        </mesh>
        {/* Left/Far side: Karachi KANUPP Dome Rising under Pakistan Flag */}
        <group position={[-8.8, 0, -10.5]} scale={[0.72, 0.72, 0.72]}>
          <ContainmentDome3D position={[0, 0, 0]} buildProgress={0.92} />
          <AhsanFlag3D era="pakistan" position={[4.8, 0, 3.6]} t={localT} poleHeight={6.5} />
        </group>
        {/* Right/Foreground: Empty Acquired Rooppur Field with Lone Boundary Pillar */}
        <mesh castShadow position={[5.4, 0.85, 2.0]}>
          <boxGeometry args={[0.95, 1.7, 0.95]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.88} />
        </mesh>
        <mesh castShadow position={[-4.5, 4.4, -2.5]}>
          <boxGeometry args={[4.4, 1.65, 0.16]} />
          <meshStandardMaterial map={karachiSign} roughness={0.48} />
        </mesh>
        <FacetedTree3D position={[8.2, 0, -1.5]} scale={1.1} color="#586942" />
      </group>
    );
  }

  // Beat 2 (5.0s - 10s): 1973 Independent Bangladesh — BAEC Office, Waving Red-Green Flag & Signboard
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={24} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#8c8372" roughness={0.9} />
      </mesh>
      {/* 1973 Dhaka Office Facade */}
      <mesh castShadow receiveShadow position={[0, 3.6, -5.5]}>
        <boxGeometry args={[14.5, 7.2, 5.5]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.8} />
      </mesh>
      {/* Prominent 1973 BAEC Signboard */}
      <mesh castShadow position={[0.4, 3.8, -2.65]}>
        <boxGeometry args={[5.4, 1.85, 0.22]} />
        <meshStandardMaterial map={baecSign} roughness={0.4} />
      </mesh>
      {/* Tall Waving Red-Green Bangladesh Flag in Courtyard */}
      <AhsanFlag3D era="bangladesh" position={[-3.8, 0, 1.8]} t={localT} poleHeight={6.2} scale={1.0} />
      <StylizedPerson3D position={[2.4, 0, 1.6]} rotationY={-0.6} shirtColor="#f8fafc" pantsColor="#334155" walkPhase={localT * 3} />
      <StylizedPerson3D position={[3.6, 0, 2.2]} rotationY={-0.8} shirtColor="#dbeafe" pantsColor="#1e293b" />
      <PalmTree3D position={[7.4, 0, -2.5]} height={6.6} t={localT} seed={5} />
    </group>
  );
};

/**
 * CUE 6 (0:50): 1980s–2000s Decades of Waiting — Dusty Proposal Files, Flipping Calendar Pages & Trees Growing in Empty Field!
 */
export const DecadesWaiting1980Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);
  const grassTex = useMemo(() => getGrassTexture(16, 16, false), []);
  const yearIdx = Math.min(3, Math.floor(localT / 2.5));
  const years = ['১৯৮০', '১৯৯০', '২০০০', '২০০৭'];
  const calTex = useMemo(() => getCalendarYearTexture(years[yearIdx]), [yearIdx]);
  const fileSign = useMemo(
    () => getBanglaPlacardTexture('১৯৮০ · ১২৫ মেগাওয়াট অনুমোদন', 'অর্থায়ন মেলেনি · দশকের অপেক্ষা', '#451a03', '#fef3c7', '#d97706'),
    []
  );
  const treeScale = 0.45 + (localT / 10) * 1.15;

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.british_street} t={localT} shadowRadius={22} />

      {/* Outside Tall Window: Empty Rooppur Field where Trees Grow Over Decades */}
      <mesh receiveShadow position={[0, -0.5, -14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 40]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      <FacetedTree3D position={[-4.5, -0.5, -9.5]} scale={treeScale} color="#3a7236" />
      <FacetedTree3D position={[0.4, -0.5, -11.5]} scale={treeScale * 1.12} color="#2f632d" />
      <FacetedTree3D position={[5.2, -0.5, -10.0]} scale={treeScale * 0.92} color="#477f3f" />

      {/* Archive Room Walls with Wide Window Opening */}
      <mesh position={[-6.8, 3.2, -4.5]}>
        <boxGeometry args={[5.5, 8.5, 0.5]} />
        <meshStandardMaterial color="#cbbba0" roughness={0.86} />
      </mesh>
      <mesh position={[6.8, 3.2, -4.5]}>
        <boxGeometry args={[5.5, 8.5, 0.5]} />
        <meshStandardMaterial color="#cbbba0" roughness={0.86} />
      </mesh>
      <mesh position={[0, 6.4, -4.5]}>
        <boxGeometry args={[9.0, 2.2, 0.5]} />
        <meshStandardMaterial color="#cbbba0" roughness={0.86} />
      </mesh>

      {/* Long Archive Table Covered with Tall Stacks of Dusty Proposal Files */}
      <mesh castShadow receiveShadow position={[0, 1.0, 1.5]}>
        <boxGeometry args={[7.4, 0.2, 2.8]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.62} />
      </mesh>
      {[
        [-2.4, 8],
        [-1.3, 11],
        [-0.2, 6],
        [1.1, 9],
      ].map(([fx, cnt], si) => (
        <group key={`fs-${si}`} position={[fx, 1.12, 1.55]}>
          {Array.from({ length: cnt }).map((_, i) => (
            <mesh key={`f-${i}`} castShadow position={[0, i * 0.085, 0]} rotation={[0, Math.sin(i * 1.7 + si) * 0.09, 0]}>
              <boxGeometry args={[0.88, 0.075, 1.18]} />
              <meshStandardMaterial color={i % 3 === 0 ? '#d8c5a0' : i % 3 === 1 ? '#bca682' : '#e5d8bc'} roughness={0.88} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Standing Wall/Desk Calendar Flipping 1980 -> 1990 -> 2000 -> 2007 */}
      <mesh castShadow position={[2.6, 2.2, 1.35]} rotation={[0, -0.24, 0]}>
        <boxGeometry args={[1.65, 2.0, 0.14]} />
        <meshStandardMaterial map={calTex} roughness={0.55} />
      </mesh>
      {/* Floating Fluttering Calendar Pages */}
      {[0, 1, 2].map((pi) => (
        <mesh
          key={`pg-${pi}`}
          position={[2.2 - ((localT * 1.1 + pi * 1.5) % 4.5), 2.4 + Math.sin(localT * 2.5 + pi) * 0.5, 2.1]}
          rotation={[localT + pi, localT * 1.2, 0.3]}
        >
          <boxGeometry args={[0.42, 0.02, 0.54]} />
          <meshStandardMaterial color="#fef9c3" />
        </mesh>
      ))}

      {/* File Stamp Sign */}
      <mesh castShadow position={[0.1, 2.75, 1.0]}>
        <boxGeometry args={[2.75, 0.98, 0.14]} />
        <meshStandardMaterial map={fileSign} roughness={0.45} />
      </mesh>
    </group>
  );
};

/**
 * CUE 7 (1:00): 2009–2011 Diplomatic Treaty Signing Hall — Bangladesh & Russian Flags, Suited Officials & 3D Reactor Model!
 */
export const Treaty2011Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const igaBanner = useMemo(
    () => getBanglaPlacardTexture('২ নভেম্বর ২০১১ · আন্তঃসরকার চুক্তি', 'বাংলাদেশ — রাশিয়া (রোসাটম)', '#0f294a', '#fde047', '#38bdf8'),
    []
  );
  const treatyDoc = useMemo(
    () => getDocumentSheetTexture('আন্তঃসরকার চুক্তি (IGA)', 'রূপপুর পারমাণবিক কেন্দ্র', '২ নভেম্বর ২০১১ · ঢাকা', 'স্বাক্ষরিত', false),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={22} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial map={floorTex} roughness={0.42} metalness={0.12} />
      </mesh>
      {/* Conference Hall Back Wall */}
      <mesh receiveShadow position={[0, 4.5, -6.5]}>
        <boxGeometry args={[22, 9, 0.6]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 4.65, -6.1]}>
        <boxGeometry args={[5.2, 1.5, 0.16]} />
        <meshStandardMaterial map={igaBanner} roughness={0.38} />
      </mesh>

      {/* Bangladesh & Russian Flags Standing Proudly Together */}
      <AhsanFlag3D era="bangladesh" position={[-3.4, 0, -4.0]} t={localT} poleHeight={5.6} scale={0.85} />
      <RussiaFlag3D position={[3.4, 0, -4.0]} t={localT} poleHeight={5.6} scale={0.85} />

      {/* Treaty Signing Table with Signed IGA Folders */}
      <mesh castShadow receiveShadow position={[0, 0.92, 1.4]}>
        <boxGeometry args={[5.4, 0.18, 2.1]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.45} />
      </mesh>
      <mesh castShadow position={[0, 0.45, 1.4]}>
        <boxGeometry args={[4.8, 0.88, 1.75]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.03, 1.45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.35, 1.55]} />
        <meshStandardMaterial map={treatyDoc} roughness={0.5} />
      </mesh>

      {/* Suited Officials Shaking Hands Behind Table */}
      <StylizedPerson3D position={[-0.72, 0, 0.2]} rotationY={0.65} shirtColor="#0f172a" pantsColor="#0f172a" />
      <StylizedPerson3D position={[0.72, 0, 0.2]} rotationY={-0.65} shirtColor="#1e293b" pantsColor="#1e293b" />

      {/* Illuminated Architectural 3D Scale Model of VVER-1200 on Glass Display Plinth Behind */}
      <group position={[0, 0, -2.5]}>
        <mesh castShadow receiveShadow position={[0, 0.65, 0]}>
          <boxGeometry args={[3.8, 1.3, 2.4]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.35} />
        </mesh>
        <group position={[0, 1.32, 0]} scale={[0.13, 0.13, 0.13]} rotation={[0, localT * 0.45, 0]}>
          <ContainmentDome3D position={[-4.5, 0, 0]} />
          <ContainmentDome3D position={[4.5, 0, 0]} />
          <CoolingTower3D position={[-4.5, 0, -8]} t={localT} steamIntensity={0} scale={0.7} />
          <CoolingTower3D position={[4.5, 0, -8]} t={localT} steamIntensity={0} scale={0.7} />
        </group>
      </group>
    </group>
  );
};

/**
 * CUE 8 (1:10): VVER-1200 Gen III+ Engineering Blueprint Studio — Rotating Illuminated 3D Twin-Unit Model!
 */
export const BlueprintVVER1200Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const bpTex = useMemo(() => getRooppurBlueprintTexture(), []);
  const stage = Math.floor(localT / 3.33) % 3; // 0 = domes glow, 1 = towers glow, 2 = turbines glow
  const specsSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        '২ × VVER-1200 = ২,৪০০ মেগাওয়াট',
        'প্রজন্ম ৩+ প্রযুক্তি · নকশা আয়ু ৬০ বছর',
        '#072448',
        '#fde047',
        '#38bdf8'
      ),
    []
  );

  return (
    <group>
      <color attach="background" args={['#061426']} />
      <fog attach="fog" args={['#061426', 18, 52]} />
      <ambientLight intensity={0.45} color="#bae6fd" />
      <directionalLight position={[10, 18, 12]} intensity={1.6} color="#e0f2fe" castShadow />
      <pointLight position={[0, 8, 4]} intensity={2.6} distance={24} color="#38bdf8" />

      {/* Large Illuminated Blueprint Table */}
      <mesh receiveShadow position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial map={bpTex} roughness={0.55} />
      </mesh>

      {/* Slowly Rotating 3D Model of Both Units on Blueprint */}
      <group position={[0, 0.05, 0]} rotation={[0, localT * 0.36, 0]} scale={[0.25, 0.25, 0.25]}>
        <ContainmentDome3D
          position={[-6.8, 0, 2.0]}
          highlightEmissive={stage === 0 ? '#38bdf8' : undefined}
        />
        <ContainmentDome3D
          position={[6.8, 0, 2.0]}
          highlightEmissive={stage === 0 ? '#38bdf8' : undefined}
        />
        <TurbineHall3D
          position={[-6.8, 0, 9.6]}
          scale={0.9}
          lightsOn={stage === 2}
          highlightEmissive={stage === 2 ? '#facc15' : undefined}
        />
        <TurbineHall3D
          position={[6.8, 0, 9.6]}
          scale={0.9}
          lightsOn={stage === 2}
          highlightEmissive={stage === 2 ? '#facc15' : undefined}
        />
        <CoolingTower3D position={[-11, 0, -10]} t={localT} steamIntensity={stage === 1 ? 0.7 : 0.15} nightGlow />
        <CoolingTower3D position={[-3.6, 0, -11.5]} t={localT} steamIntensity={stage === 1 ? 0.7 : 0.15} nightGlow />
        <CoolingTower3D position={[3.6, 0, -11.5]} t={localT} steamIntensity={stage === 1 ? 0.7 : 0.15} nightGlow />
        <CoolingTower3D position={[11, 0, -10]} t={localT} steamIntensity={stage === 1 ? 0.7 : 0.15} nightGlow />
      </group>

      {/* Floating Holo Spec Board positioned neatly below top overlay */}
      <mesh position={[0, 4.1, -6.5]}>
        <boxGeometry args={[5.2, 1.45, 0.14]} />
        <meshStandardMaterial map={specsSign} roughness={0.35} />
      </mesh>
    </group>
  );
};

/**
 * CUE 9 (1:20): 25 Dec 2015 $12.65B General Contract — Signing Close-Up & Rising 90% Russian Loan Graphic!
 */
export const Contract2015Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);
  const grassTex = useMemo(() => getGrassTexture(12, 12, true), []);
  const docTex = useMemo(
    () =>
      getDocumentSheetTexture(
        '২৫ ডিসেম্বর ২০১৫ · সাধারণ চুক্তি',
        '১২.৬৫ বিলিয়ন ডলার',
        'BAEC × Atomstroyexport (Rosatom)',
        '৯০% রুশ ঋণ',
        false
      ),
    []
  );
  const progress = Math.min(1, localT / 5.5);
  const barVal = (progress * 12.65).toFixed(2).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const counterTex = useMemo(
    () =>
      getBanglaPlacardTexture(
        `$${barVal} বিলিয়ন ডলার`,
        '৯০% রুশ ঋণ · ১০% বাংলাদেশ',
        '#0f172a',
        '#fde047',
        '#38bdf8'
      ),
    [barVal]
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={24} />
      {/* Blurred Construction Field Visible Behind Table */}
      <mesh receiveShadow position={[0, -0.5, -14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 48]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      <TowerCrane3D position={[-8, -0.5, -12]} height={11} t={localT} />
      <TowerCrane3D position={[8, -0.5, -14]} height={12} t={localT} />
      <AhsanFlag3D era="bangladesh" position={[-4.5, -0.5, -8]} t={localT} poleHeight={5.6} scale={0.85} />
      <RussiaFlag3D position={[4.5, -0.5, -8]} t={localT} poleHeight={5.6} scale={0.85} />

      {/* Signing Desk Foreground */}
      <mesh castShadow receiveShadow position={[0, 1.0, 2.2]}>
        <boxGeometry args={[6.4, 0.24, 3.0]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.48} />
      </mesh>
      {/* Signed General Contract Sheet + Brass Pen */}
      <mesh position={[-1.0, 1.15, 2.25]} rotation={[-Math.PI / 2, 0, 0.08]}>
        <planeGeometry args={[2.1, 2.6]} />
        <meshStandardMaterial map={docTex} roughness={0.5} />
      </mesh>
      <mesh castShadow position={[-0.2 + progress * 0.7, 1.32, 2.85]} rotation={[0.4, 0.2, -0.55]}>
        <cylinderGeometry args={[0.04, 0.02, 0.95, 10]} />
        <meshStandardMaterial color="#d97706" metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Rising 3D Financing Bars (90% Russian Loan + 10% BD) */}
      <mesh castShadow position={[1.45, 1.12 + progress * 1.6, 2.0]}>
        <boxGeometry args={[0.85, Math.max(0.1, progress * 3.2), 0.85]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh castShadow position={[2.45, 1.12 + progress * 0.35, 2.0]}>
        <boxGeometry args={[0.85, Math.max(0.1, progress * 0.7), 0.85]} />
        <meshStandardMaterial color="#16a34a" roughness={0.35} metalness={0.25} />
      </mesh>

      {/* Big Rising Number Display Above Bars */}
      <mesh castShadow position={[0, 4.75, 0.6]}>
        <boxGeometry args={[4.1, 1.3, 0.16]} />
        <meshStandardMaterial map={counterTex} roughness={0.36} />
      </mesh>
    </group>
  );
};

/**
 * CUE 10 (1:30): Cost Rise in BDT — Approved 1.13 Lakh Crore Rising to 1.39 Lakh Crore with USD Exchange Rate Graph!
 */
export const CostEscalationScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const p = Math.min(1, Math.max(0, (localT - 1.2) / 5.8));
  const curCrore = Math.round(113092 + p * (139274 - 113092));
  const signTex = useMemo(
    () =>
      getBanglaPlacardTexture(
        `${toBn(curCrore)} কোটি টাকা`,
        'অনুমোদিত ১.১৩ লাখ কোটি → প্রস্তাবিত ১.৩৯ লাখ কোটি',
        '#1e1b4b',
        '#fde047',
        '#f59e0b'
      ),
    [Math.floor(curCrore / 1500)]
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={localT} shadowRadius={30} />
      {/* Rooppur Silhouette Domes Below on Dark Horizon */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>
      <group position={[0, 0, -14]} scale={[0.75, 0.75, 0.75]}>
        <ContainmentDome3D position={[-6.5, 0, 0]} lightsOn />
        <ContainmentDome3D position={[6.5, 0, 0]} lightsOn />
      </group>

      {/* 3D Animated Cost Columns (Approved vs Revised Proposal) */}
      <group position={[-2.2, 0, 1.5]}>
        <mesh castShadow position={[0, 2.2, 0]}>
          <boxGeometry args={[1.6, 4.4, 1.6]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} metalness={0.2} />
        </mesh>
      </group>
      <group position={[0.4, 0, 1.5]}>
        <mesh castShadow position={[0, (4.4 + p * 1.9) / 2, 0]}>
          <boxGeometry args={[1.6, 4.4 + p * 1.9, 1.6]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.32} metalness={0.25} />
        </mesh>
      </group>

      {/* Rising USD/BDT Exchange-Rate 3D Staircase Bars on Right */}
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 1.2 + i * 0.95 * (0.4 + 0.6 * p);
        return (
          <mesh key={`fx-${i}`} castShadow position={[2.6 + i * 0.78, h / 2, 1.2]}>
            <boxGeometry args={[0.52, h, 0.52]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.22} />
          </mesh>
        );
      })}

      {/* Floating BDT Counter Sign */}
      <mesh castShadow position={[0.4, 6.2, -1.5]}>
        <boxGeometry args={[5.4, 1.55, 0.18]} />
        <meshStandardMaterial map={signTex} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 11 (1:40): 30 Nov 2017 First Concrete & 14 Jul 2018 Unit 2 Pit — Deep Excavation, Concrete Mixers, Cranes & Padma Behind!
 */
export const FirstConcrete2017Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, true), []);
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);
  const pourY = 0.2 + Math.min(1, localT / 8.5) * 0.65;
  const dateSign = useMemo(
    () => getBanglaPlacardTexture('৩০ নভেম্বর ২০১৭ · প্রথম কংক্রিট', 'ইউনিট ১ ও ইউনিট ২ মূল নির্মাণ', '#7c2d12', '#fef08a', '#facc15'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={36} />
      {/* Distant Padma River behind construction site */}
      <mesh receiveShadow position={[0, -0.6, -28]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 40]} />
        <meshStandardMaterial color="#2f6d82" roughness={0.18} bumpMap={waterBump} bumpScale={0.05} />
      </mesh>
      {/* Excavated Red-Earth Construction Plateau */}
      <mesh receiveShadow position={[0, 0, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 62]} />
        <meshStandardMaterial color="#9e876d" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, -0.05, -22]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 14]} />
        <meshStandardMaterial map={grassTex} roughness={0.96} />
      </mesh>

      {/* UNIT 1 MASSIVE CIRCULAR FOUNDATION PIT with Fresh Grey Concrete Pour */}
      <group position={[-6.2, 0.05, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[5.4, 5.8, 0.65, 32]} />
          <meshStandardMaterial color="#57534e" roughness={0.92} />
        </mesh>
        {/* Rising Fresh Poured Wet Concrete Base Mat */}
        <mesh receiveShadow position={[0, pourY, 0]}>
          <cylinderGeometry args={[4.85, 4.95, 0.7, 32]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} />
        </mesh>
        {/* Rebar Mesh Ring */}
        <mesh position={[0, pourY + 0.55, 0]}>
          <torusGeometry args={[4.4, 0.14, 8, 28]} />
          <meshStandardMaterial color="#78350f" metalness={0.5} roughness={0.6} />
        </mesh>
      </group>

      {/* UNIT 2 EXCAVATED FOUNDATION PIT NEXT TO IT (14 July 2018) */}
      <group position={[7.2, 0.05, -2.5]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[5.2, 5.5, 0.5, 28]} />
          <meshStandardMaterial color="#6b5d4e" roughness={0.94} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <torusGeometry args={[4.3, 0.12, 8, 24]} />
          <meshStandardMaterial color="#92400e" />
        </mesh>
      </group>

      {/* Concrete Mixer Truck & Pouring Boom */}
      <group position={[-12.8, 0, 4.5]} rotation={[0, 0.45, 0]}>
        <CargoTruck3D position={[0, 0, 0]} color="#f59e0b" scale={0.95} />
        <mesh castShadow position={[2.8, 2.8, 0]} rotation={[0, 0, -0.45]}>
          <cylinderGeometry args={[0.16, 0.18, 6.2, 10]} />
          <meshStandardMaterial color="#ea580c" roughness={0.45} />
        </mesh>
      </group>

      {/* Row of Tall Yellow Tower Cranes */}
      <TowerCrane3D position={[-13.5, 0, -5.5]} height={15} t={localT} rotationY={0.4} />
      <TowerCrane3D position={[0.5, 0, -9.0]} height={17} t={localT} rotationY={-0.6} />
      <TowerCrane3D position={[14.5, 0, -6.5]} height={15.5} t={localT} rotationY={-1.8} />

      {/* Hard-Hat Workers around Pit */}
      <NuclearWorker3D position={[-2.2, 0, 6.2]} rotationY={-0.7} t={localT} />
      <NuclearWorker3D position={[1.4, 0, 5.4]} rotationY={-1.1} t={localT} vestColor="#38bdf8" />
      <NuclearWorker3D position={[4.5, 0, 4.2]} rotationY={2.4} t={localT} />

      <mesh castShadow position={[0, 4.8, -11.5]}>
        <boxGeometry args={[5.6, 1.6, 0.2]} />
        <meshStandardMaterial map={dateSign} roughness={0.42} />
      </mesh>
    </group>
  );
};

/**
 * CUE 12 (1:50): Ishwardi Construction Boom — Busy Local Bazaar, Worker Crowds, Rental Houses, CNGs & Rising Domes on Horizon!
 */
export const IshwardiBoomScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const hwyTex = useMemo(() => getHighwayAsphaltTexture(5, 1), []);
  const shopSign1 = useMemo(
    () => getBanglaPlacardTexture('ঈশ্বরদী বাজার · নতুন দোকান', 'হোটেল · বাড়ি ভাড়া · কর্মসংস্থান', '#065f46', '#fde047', '#34d399'),
    []
  );
  const shopSign2 = useMemo(
    () => getBanglaPlacardTexture('আবাসিক ভবন · ভাড়া হবে', 'রূপপুর প্রকল্পের শ্রমিক ও প্রকৌশলী', '#1e3a8a', '#ffffff', '#60a5fa'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={32} />
      {/* Busy Ishwardi Street */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#7b756a" roughness={0.92} />
      </mesh>
      <mesh receiveShadow position={[0, 0.04, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.4, 60]} />
        <meshStandardMaterial map={hwyTex} roughness={0.85} />
      </mesh>

      {/* Left & Right New Multi-Story Rental Buildings & Colorful Market Shops */}
      {[
        [-7.2, 4.2, -4, '#fef3c7', 5.4, 8.4],
        [-7.5, 3.0, 5.5, '#dbeafe', 5.0, 6.0],
        [7.4, 4.6, -5.5, '#fde68a', 5.6, 9.2],
        [7.2, 3.2, 4.8, '#dcfce7', 5.2, 6.4],
      ].map(([bx, by, bz, col, bw, bh], i) => (
        <group key={`bd-${i}`} position={[bx as number, by as number, bz as number]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[bw as number, bh as number, 6.8]} />
            <meshStandardMaterial color={col as string} roughness={0.78} />
          </mesh>
          {/* Colorful Shop Awning */}
          <mesh castShadow position={[(bx as number) < 0 ? 3.0 : -3.0, -(bh as number) / 2 + 2.4, 0]}>
            <boxGeometry args={[1.4, 0.16, 6.2]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#dc2626' : '#0284c7'} roughness={0.6} />
          </mesh>
        </group>
      ))}

      <mesh castShadow position={[-4.5, 4.2, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[4.4, 1.4, 0.16]} />
        <meshStandardMaterial map={shopSign1} roughness={0.45} />
      </mesh>
      <mesh castShadow position={[4.5, 4.6, -3.5]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[4.4, 1.4, 0.16]} />
        <meshStandardMaterial map={shopSign2} roughness={0.45} />
      </mesh>

      {/* Green CNG Auto-Rickshaws & Rickshaw Moving Down the Street */}
      <DhakaCNG3D position={[-1.4, 0.05, 11.5 - localT * 1.4]} rotationY={Math.PI / 2} scale={0.92} />
      <DhakaCNG3D position={[1.5, 0.05, -7.5 + localT * 1.2]} rotationY={-Math.PI / 2} scale={0.92} />
      <DhakaRickshaw3D position={[-2.4, 0.05, 3.2 - localT * 0.5]} rotationY={Math.PI / 2} scale={0.85} />

      {/* Crowds of Bangladeshi Workers Walking on Sidewalks */}
      {[-3.6, -4.1, -3.5, 3.6, 4.0, 3.5].map((wx, i) => (
        <NuclearWorker3D
          key={`wk-${i}`}
          position={[wx, 0.05, -2.5 + i * 2.1]}
          rotationY={i % 2 === 0 ? 0.3 : -0.4}
          t={localT}
          vestColor={i % 2 === 0 ? '#f97316' : '#eab308'}
        />
      ))}

      {/* Rising White Containment Domes & Cranes Towering on the Horizon Behind Ishwardi! */}
      <group position={[0, 0, -28]} scale={[0.92, 0.92, 0.92]}>
        <ContainmentDome3D position={[-6.8, 0, 0]} buildProgress={0.78} />
        <ContainmentDome3D position={[6.8, 0, 0]} buildProgress={0.62} />
        <TowerCrane3D position={[0, 0, 2]} height={16} t={localT} />
      </group>
    </group>
  );
};

/**
 * CUE 13 (2:00): 2020–2022 Delays — Overcast Sky, Masked Workers, Half-Built Containment Dome & Stalled Equipment Cargo Ship!
 */
export const PandemicDelays2020Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);
  const delaySign = useMemo(
    () => getBanglaPlacardTexture('কোভিড · যুদ্ধ · পেমেন্ট জট', '২০২৩-এর লক্ষ্য পিছিয়ে ২০২৬', '#7f1d1d', '#fef2f2', '#f87171'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={34} />

      {/* Grey Overcast Port/River Basin in Distance with Stalled Equipment Ship */}
      <mesh receiveShadow position={[0, -0.5, -26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 44]} />
        <meshStandardMaterial color="#334756" roughness={0.26} bumpMap={waterBump} bumpScale={0.05} />
      </mesh>
      {/* Stalled Cargo Vessel Carrying Reactor Equipment Crates */}
      <group position={[8.5, -0.35 + Math.sin(localT * 1.4) * 0.08, -16.5]} rotation={[0, -0.18, 0]}>
        <mesh castShadow position={[0, 1.0, 0]}>
          <boxGeometry args={[12.5, 2.0, 3.6]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[-4.2, 3.2, 0]}>
          <boxGeometry args={[2.6, 2.8, 3.0]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
        </mesh>
        {[-1.0, 1.4, 3.6].map((cx, i) => (
          <mesh key={`cr-${i}`} castShadow position={[cx, 2.6, 0]}>
            <boxGeometry args={[2.0, 1.35, 2.4]} />
            <meshStandardMaterial color={i === 1 ? '#eab308' : '#0284c7'} roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* Construction Concrete Deck Foreground */}
      <mesh receiveShadow position={[0, 0, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 42]} />
        <meshStandardMaterial color="#6b7280" roughness={0.9} />
      </mesh>

      {/* Half-Built Containment Dome with Exposed Rebar & Stalled Crane */}
      <ContainmentDome3D position={[-5.2, 0, -2.5]} buildProgress={0.62} />
      <TowerCrane3D position={[-11.5, 0, -5.5]} height={15} t={0} />

      {/* Masked Workers Standing Pause on Site */}
      <NuclearWorker3D position={[1.8, 0, 5.2]} rotationY={-0.8} t={localT} masked walking={false} />
      <NuclearWorker3D position={[3.4, 0, 4.5]} rotationY={-1.1} t={localT} masked walking={false} vestColor="#0284c7" />
      <NuclearWorker3D position={[-0.6, 0, 6.0]} rotationY={0.4} t={localT} masked walking={false} />

      <mesh castShadow position={[2.2, 3.8, -2.5]}>
        <boxGeometry args={[4.6, 1.45, 0.16]} />
        <meshStandardMaterial map={delaySign} roughness={0.45} />
      </mesh>
    </group>
  );
};

/**
 * CUE 14 (2:10): Safety Cutaway — Half-Sliced Double Containment Walls, Steel RPV & Glowing Core Catcher Underneath!
 */
export const SafetyCutawayScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const domeTex = useMemo(() => getConcreteDomeTextures(4, 2), []);
  const pulse = 0.72 + Math.sin(localT * 3.4) * 0.28;
  const wallLabel = useMemo(
    () => getBanglaPlacardTexture('দ্বৈত কন্টেইনমেন্ট দেয়াল', 'ভেতরে ও বাইরে মোটা কংক্রিট ঢাল', '#0f172a', '#7dd3fc', '#38bdf8'),
    []
  );
  const catcherLabel = useMemo(
    () => getBanglaPlacardTexture('কোর ক্যাচার (Core Catcher)', 'গলিত জ্বালানি আটকে রাখার শেষ ঢাল', '#7c2d12', '#fde047', '#f97316'),
    []
  );

  return (
    <group>
      <color attach="background" args={['#09121e']} />
      <fog attach="fog" args={['#09121e', 24, 65]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[12, 18, 14]} intensity={1.8} color="#f8fafc" castShadow />
      <pointLight position={[0, -0.6, 2.2]} intensity={4.2 * pulse} distance={14} color="#f97316" />

      {/* Ground Cutaway Basement Slab */}
      <mesh receiveShadow position={[0, -3.2, 0]}>
        <boxGeometry args={[16, 0.8, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* OUTER REINFORCED CONCRETE CONTAINMENT (Half-Cutaway Back Arc: PI..2PI) */}
      <mesh castShadow receiveShadow position={[0, 4.6, 0]}>
        <cylinderGeometry args={[4.85, 4.95, 9.6, 32, 1, false, Math.PI * 0.95, Math.PI * 1.1]} />
        <meshStandardMaterial map={domeTex.map} bumpMap={domeTex.bumpMap} bumpScale={0.05} side={THREE.DoubleSide} roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0, 9.4, 0]}>
        <sphereGeometry args={[4.85, 32, 18, Math.PI * 0.95, Math.PI * 1.1, 0, Math.PI * 0.5]} />
        <meshStandardMaterial map={domeTex.map} side={THREE.DoubleSide} roughness={0.72} />
      </mesh>

      {/* INNER PRESTRESSED CONTAINMENT WALL (Steel-Lined Double Shield!) */}
      <mesh castShadow receiveShadow position={[0, 4.3, 0]}>
        <cylinderGeometry args={[3.95, 4.02, 8.8, 32, 1, false, Math.PI, Math.PI]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.35} roughness={0.48} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow position={[0, 8.7, 0]}>
        <sphereGeometry args={[3.95, 28, 16, Math.PI, Math.PI, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.45} side={THREE.DoubleSide} />
      </mesh>

      {/* Reactor Pressure Vessel (RPV) in Center */}
      <group position={[0, 4.4, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[1.38, 1.38, 4.1, 24]} />
          <meshStandardMaterial color="#64748b" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.15, 0]}>
          <sphereGeometry args={[1.38, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.24} />
        </mesh>
        <mesh position={[0, -2.05, 0]}>
          <sphereGeometry args={[1.38, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
          <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.3} />
        </mesh>
        {/* Control Rod Drive Mechanisms on Top */}
        {[-0.5, 0, 0.5].map((rx, i) => (
          <mesh key={`cr-${i}`} position={[rx, 3.6, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 1.5, 8]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.6} roughness={0.25} />
          </mesh>
        ))}
        {/* Primary Coolant Pipes */}
        {[-2.2, 2.2].map((px, i) => (
          <mesh key={`pp-${i}`} position={[px, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.32, 0.32, 2.2, 14]} />
            <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.32} />
          </mesh>
        ))}
      </group>

      {/* GLOWING CORE CATCHER DIRECTLY BELOW RPV */}
      <group position={[0, -0.7, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[2.15, 1.35, 2.6, 24]} />
          <meshStandardMaterial
            color="#ea580c"
            emissive="#f97316"
            emissiveIntensity={0.65 * pulse}
            metalness={0.45}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <torusGeometry args={[2.18, 0.18, 10, 28]} />
          <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.5 * pulse} />
        </mesh>
      </group>

      {/* Crisp Technical Callout Placards framed inside portrait width */}
      <mesh position={[3.3, 6.8, 2.2]} rotation={[0, -0.22, 0]}>
        <boxGeometry args={[3.4, 1.2, 0.12]} />
        <meshStandardMaterial map={wallLabel} roughness={0.35} />
      </mesh>
      <mesh position={[3.3, -0.5, 2.4]} rotation={[0, -0.22, 0]}>
        <boxGeometry args={[3.5, 1.2, 0.12]} />
        <meshStandardMaterial map={catcherLabel} roughness={0.35} />
      </mesh>
    </group>
  );
};

/**
 * CUE 15 (2:20): Passive Safety & Oversight — Beat 1: Nuclear Main Control Room (BAERA / IAEA) -> Beat 2: Gravity Passive Cooling Water Tanks!
 */
export const PassiveSafetyControlScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const scrReactor = useMemo(() => getControlMonitorTexture('reactor'), []);
  const scrPassive = useMemo(() => getControlMonitorTexture('passive'), []);

  if (localT < 5.0) {
    return (
      <group>
        <color attach="background" args={['#091422']} />
        <ambientLight intensity={0.5} color="#cbd5e1" />
        <directionalLight position={[6, 10, 8]} intensity={1.3} color="#e0f2fe" />
        <pointLight position={[0, 4.5, -2]} intensity={2.4} distance={16} color="#38bdf8" />

        {/* Control Room Floor & Wall */}
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[24, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 4.2, -5.2]}>
          <boxGeometry args={[18, 8.4, 0.4]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>

        {/* Wide Wall Telemetry Display Screens */}
        <mesh position={[-3.3, 4.2, -4.9]}>
          <boxGeometry args={[5.4, 3.2, 0.12]} />
          <meshStandardMaterial map={scrReactor} emissive="#0ea5e9" emissiveIntensity={0.22} />
        </mesh>
        <mesh position={[3.3, 4.2, -4.9]}>
          <boxGeometry args={[5.4, 3.2, 0.12]} />
          <meshStandardMaterial map={scrPassive} emissive="#0ea5e9" emissiveIntensity={0.22} />
        </mesh>

        {/* Curved Operator Console Desk & Glowing Sub-Monitors */}
        <mesh castShadow position={[0, 0.9, 0.4]}>
          <boxGeometry args={[9.4, 1.1, 1.8]} />
          <meshStandardMaterial color="#334155" roughness={0.48} />
        </mesh>
        {[-3.0, -1.0, 1.0, 3.0].map((mx, i) => (
          <mesh key={`cm-${i}`} position={[mx, 1.72, 0.1]} rotation={[-0.2, 0, 0]}>
            <boxGeometry args={[1.5, 0.9, 0.08]} />
            <meshStandardMaterial map={i % 2 === 0 ? scrReactor : scrPassive} emissive="#38bdf8" emissiveIntensity={0.25} />
          </mesh>
        ))}

        {/* Bangladeshi & Technical Control Engineers Monitoring Screens */}
        <StylizedPerson3D position={[-2.1, 0, 1.9]} rotationY={Math.PI} shirtColor="#f8fafc" pantsColor="#1e293b" />
        <StylizedPerson3D position={[0.4, 0, 2.0]} rotationY={Math.PI} shirtColor="#38bdf8" pantsColor="#0f172a" />
        <StylizedPerson3D position={[2.6, 0, 1.8]} rotationY={Math.PI} shirtColor="#e2e8f0" pantsColor="#1e293b" />
      </group>
    );
  }

  // Beat 2 (5.0s - 10s): Elevated Emergency Water Tanks Feeding Gravity Passive Cooling Loops Around Containment!
  const flowT = localT - 5.0;
  return (
    <group>
      <color attach="background" args={['#081828']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[10, 16, 12]} intensity={1.5} color="#bae6fd" />
      <ContainmentDome3D position={[0, 0, 0]} scale={0.78} />

      {/* 4 Elevated Passive Cooling Water Tanks Around Upper Ring */}
      {[-3.8, 3.8].map((tx, i) => (
        <group key={`wt-${i}`} position={[tx, 9.6, 1.8]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.05, 1.05, 2.4, 18]} />
            <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={0.35} transparent opacity={0.86} />
          </mesh>
          {/* Gravity Downcomer Pipes + Animated Falling Blue Coolant Droplets */}
          <mesh position={[tx < 0 ? 1.1 : -1.1, -3.5, -0.4]}>
            <cylinderGeometry args={[0.14, 0.14, 7.2, 10]} />
            <meshStandardMaterial color="#7dd3fc" transparent opacity={0.55} />
          </mesh>
          {[0, 1, 2, 3].map((di) => {
            const dropY = -0.8 - ((flowT * 2.4 + di * 1.8) % 6.8);
            return (
              <mesh key={`dr-${di}`} position={[tx < 0 ? 1.1 : -1.1, dropY, -0.4]}>
                <sphereGeometry args={[0.24, 10, 10]} />
                <meshBasicMaterial color="#38bdf8" />
              </mesh>
            );
          })}
        </group>
      ))}
      <mesh position={[0, 12.6, 0]}>
        <boxGeometry args={[6.4, 1.8, 0.14]} />
        <meshStandardMaterial map={scrPassive} emissive="#38bdf8" emissiveIntensity={0.22} />
      </mesh>
    </group>
  );
};

/**
 * CUE 16 (2:30): Oct 2023 First Uranium Arrival — Beat 1: Cargo Plane Unloading TVEL Fuel Cask -> Beat 2: Armed Security Convoy Entering Rooppur Gate!
 */
export const FirstUranium2023Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const hwyTex = useMemo(() => getHighwayAsphaltTexture(6, 1), []);
  const gateSign = useMemo(
    () => getBanglaPlacardTexture('রূপপুর পারমাণবিক বিদ্যুৎকেন্দ্র', '৫ অক্টোবর ২০২৩ · প্রথম ইউরেনিয়াম', '#064e3b', '#fde047', '#facc15'),
    []
  );

  if (localT < 4.6) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={34} />
        {/* Airport Apron Tarmac */}
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[120, 120]} />
          <meshStandardMaterial color="#4b5563" roughness={0.86} />
        </mesh>
        {/* Special Widebody Uranium Cargo Aircraft */}
        <Aircraft3D type="b787" position={[-3.2, 0, -5.8]} rotation={[0, 0.35, 0]} t={localT} scale={1.15} gearDown />
        {/* Specialized Uranium Fuel Cask Being Transferred to Convoy Flatbed */}
        <group position={[3.8 - localT * 0.3, 0, 3.2]}>
          <CargoTruck3D position={[0, 0, 0]} rotationY={Math.PI} color="#1e3a5f" scale={1.0} />
          <FuelCask3D position={[-0.6, 1.45, 0]} scale={0.75} />
        </group>
        <AhsanFlag3D era="bangladesh" position={[10.5, 0, -4]} t={localT} poleHeight={6.5} />
      </group>
    );
  }

  // Beat 2 (4.6s - 10s): Armed Convoy Crossing Bridge & Entering Rooppur Security Gate
  const convX = -5.5 + (localT - 4.6) * 2.8;
  const flashBlue = Math.floor(localT * 8) % 2 === 0;
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={localT} shadowRadius={34} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 120]} />
        <meshStandardMaterial color="#4e6b42" roughness={0.94} />
      </mesh>
      <mesh receiveShadow position={[0, 0.04, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 6.2]} />
        <meshStandardMaterial map={hwyTex} roughness={0.84} />
      </mesh>

      {/* Grand Rooppur Security Gate Archway */}
      <group position={[7.5, 0, 1.5]}>
        {[-3.8, 3.8].map((gz, i) => (
          <mesh key={`gp-${i}`} castShadow position={[0, 3.2, gz]}>
            <boxGeometry args={[1.1, 6.4, 1.1]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 6.2, 0]} rotation={[0, -0.35, 0]}>
          <boxGeometry args={[8.8, 2.2, 0.45]} />
          <meshStandardMaterial map={gateSign} roughness={0.4} />
        </mesh>
        <AhsanFlag3D era="bangladesh" position={[0, 0, -5.2]} t={localT} poleHeight={7.2} />
      </group>

      {/* Armed Security Escort SUV + Fuel Cask Carrier Truck + Rear Military Escort */}
      <group position={[convX + 6.0, 0.05, 1.5]}>
        <ModernCar3D position={[0, 0, 0]} color="#14532d" scale={0.95} />
        <mesh position={[0, 1.52, 0]}>
          <boxGeometry args={[0.45, 0.16, 0.55]} />
          <meshBasicMaterial color={flashBlue ? '#38bdf8' : '#ef4444'} />
        </mesh>
      </group>
      <group position={[convX, 0.05, 1.5]}>
        <CargoTruck3D position={[0, 0, 0]} color="#f8fafc" scale={0.98} />
        <FuelCask3D position={[-0.6, 1.45, 0]} scale={0.74} />
      </group>
      <group position={[convX - 6.4, 0.05, 1.5]}>
        <ModernCar3D position={[0, 0, 0]} color="#1e293b" scale={0.95} />
        <mesh position={[0, 1.52, 0]}>
          <boxGeometry args={[0.45, 0.16, 0.55]} />
          <meshBasicMaterial color={flashBlue ? '#ef4444' : '#38bdf8'} />
        </mesh>
      </group>

      {/* Twin White Domes Rising Behind Gate */}
      <group position={[22, 0, -10]} scale={[0.78, 0.78, 0.78]}>
        <ContainmentDome3D position={[-6, 0, 0]} />
        <ContainmentDome3D position={[6, 0, 0]} />
      </group>
    </group>
  );
};

/**
 * CUE 17 (2:40): 28 Apr–May 2026 Fuel Loading — Gleaming Reactor Hall, Sapphire Water Pool & Gantry Lowering 163 Fuel Assemblies!
 */
export const FuelLoading2026Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const dropY = 5.4 - Math.min(1, localT / 7.5) * 4.2;
  const loadSign = useMemo(
    () => getBanglaPlacardTexture('২৮ এপ্রিল ২০২৬ · জ্বালানি লোডিং', 'কোরে বসল ১৬৩টি ফুয়েল অ্যাসেম্বলি', '#0c4a6e', '#fde047', '#38bdf8'),
    []
  );

  return (
    <group>
      <color attach="background" args={['#081424']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[8, 18, 10]} intensity={1.5} color="#e0f2fe" />
      <pointLight position={[0, 2.2, 0]} intensity={4.0} distance={16} color="#0ea5e9" />

      {/* Reactor Hall Concrete Deck & Circular Sapphire Refueling Pool */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[4.4, 4.4, 0.15, 32]} />
        <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={0.48} roughness={0.14} metalness={0.3} />
      </mesh>
      {/* Safety Yellow Curb Ring */}
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.5, 0.16, 10, 36]} />
        <meshStandardMaterial color="#facc15" roughness={0.45} />
      </mesh>

      {/* Hexagonal Grid of Installed Fuel Assemblies Submerged in Blue Pool */}
      {[-1.8, -0.9, 0, 0.9, 1.8].map((gx) =>
        [-1.8, -0.9, 0, 0.9, 1.8].map((gz) => {
          if (Math.hypot(gx, gz) > 2.25) return null;
          return (
            <mesh key={`fa-${gx}-${gz}`} position={[gx, 0.35, gz]}>
              <cylinderGeometry args={[0.24, 0.24, 0.65, 6]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} emissive="#38bdf8" emissiveIntensity={0.22} />
            </mesh>
          );
        })
      )}

      {/* Overhead Blue Gantry Refueling Machine Lowering Precision Fuel Assembly Rod */}
      <group position={[0, 8.8, 0]}>
        <mesh castShadow>
          <boxGeometry args={[12.5, 0.85, 1.4]} />
          <meshStandardMaterial color="#1d4ed8" metalness={0.45} roughness={0.38} />
        </mesh>
        <mesh castShadow position={[0, -0.8, 0]}>
          <boxGeometry args={[1.6, 1.2, 1.6]} />
          <meshStandardMaterial color="#eab308" metalness={0.4} roughness={0.38} />
        </mesh>
      </group>
      {/* Telescoping Hoist Mast + Lowering Fuel Assembly */}
      <mesh position={[0, (8.2 + dropY) / 2, 0]}>
        <cylinderGeometry args={[0.1, 0.1, Math.max(0.5, 8.2 - dropY), 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh castShadow position={[0, dropY, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 2.8, 6]} />
        <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.35} metalness={0.75} roughness={0.22} />
      </mesh>

      <mesh position={[0, 5.1, -5.8]}>
        <boxGeometry args={[4.8, 1.38, 0.14]} />
        <meshStandardMaterial map={loadSign} roughness={0.36} />
      </mesh>
    </group>
  );
};

/**
 * CUE 18 (2:50): 11 Oct 2026 First Criticality — Cherenkov Electric-Blue Glow Blooming in Core + Control Gauge Needle Climbing!
 */
export const FirstCriticality2026Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const glow = Math.min(1, Math.max(0.12, localT / 5.5));
  const critTex = useMemo(() => getControlMonitorTexture('criticality'), []);
  const needleAngle = 0.85 - Math.min(1, localT / 6.0) * 1.45;

  return (
    <group>
      <color attach="background" args={['#040c18']} />
      <ambientLight intensity={0.35} />
      <pointLight position={[0, 2.5, 1.5]} intensity={7.5 * glow} distance={18} color="#38bdf8" />
      <pointLight position={[0, 1.0, 0]} intensity={4.0 * glow} distance={12} color="#60a5fa" />

      {/* Deep Blue Cherenkov Reactor Core Chamber */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[4.2, 4.2, 0.4, 32]} />
        <meshStandardMaterial color="#0c4a6e" emissive="#0284c7" emissiveIntensity={0.9 * glow} />
      </mesh>

      {/* Glowing Hexagonal Fuel Core Array emitting Cherenkov Radiation Blue */}
      {[-1.8, -0.9, 0, 0.9, 1.8].map((gx) =>
        [-1.8, -0.9, 0, 0.9, 1.8].map((gz) => {
          if (Math.hypot(gx, gz) > 2.35) return null;
          return (
            <mesh key={`ch-${gx}-${gz}`} position={[gx, 1.2, gz]}>
              <cylinderGeometry args={[0.26, 0.26, 2.4, 6]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={1.6 * glow}
                metalness={0.5}
                roughness={0.2}
              />
            </mesh>
          );
        })
      )}

      {/* Concentric Cherenkov Energy Rings */}
      {[1.5, 2.6, 3.6].map((r, i) => (
        <mesh key={`rg-${i}`} position={[0, 2.5 + i * 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.06, 8, 36]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.45 * glow} />
        </mesh>
      ))}

      {/* Control Panel Gauge Dial + Moving Needle Above Core */}
      <group position={[0, 4.5, -3.5]}>
        <mesh>
          <boxGeometry args={[4.8, 2.65, 0.18]} />
          <meshStandardMaterial map={critTex} emissive="#38bdf8" emissiveIntensity={0.22} />
        </mesh>
        {/* Animated 3D Physical Needle Sweeping Into Green Zone */}
        <group position={[0, -0.28, 0.16]} rotation={[0, 0, needleAngle]}>
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[0.09, 1.24, 0.06]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * CUE 20 (3:10): Unit 2 Fuel Arrived & Target Late 2027 — Second Containment Dome, Row of Fuel Casks & Finishing Workers!
 */
export const Unit2Fuel2026Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(16, 16, false), []);
  const unit2Sign = useMemo(
    () => getBanglaPlacardTexture('দ্বিতীয় ইউনিট · জ্বালানি পৌঁছেছে', 'লক্ষ্য ২০২৭-এর শেষ · ২ বছরের মজুত', '#0f294a', '#fde047', '#38bdf8'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={localT} shadowRadius={32} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[130, 130]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      <mesh receiveShadow position={[0, 0.04, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, 28]} />
        <meshStandardMaterial color="#8f98a4" roughness={0.88} />
      </mesh>

      {/* Unit 2 Containment Dome (Completed White Exterior + Finishing Crane) */}
      <ContainmentDome3D position={[0, 0.05, -4.5]} buildProgress={1} />
      <CoolingTower3D position={[-11.5, 0.05, -14.5]} t={localT} steamIntensity={0.35} />
      <CoolingTower3D position={[11.5, 0.05, -14.5]} t={localT} steamIntensity={0.35} />
      <TowerCrane3D position={[8.6, 0.05, -3.0]} height={15.5} t={localT} rotationY={-1.6} />

      {/* Neat Row of Delivered TVEL Yellow Fuel Casks Rolling In */}
      {[-5.2, -1.2, 2.8].map((cx, i) => (
        <FuelCask3D key={`fc-${i}`} position={[cx + Math.min(2.0, localT * 0.35), 0.05, 5.2]} rotationY={0.1} scale={0.85} />
      ))}

      <NuclearWorker3D position={[-6.8, 0.05, 7.6]} rotationY={0.8} t={localT} />
      <NuclearWorker3D position={[5.6, 0.05, 6.8]} rotationY={-0.9} t={localT} vestColor="#0284c7" />

      <mesh castShadow position={[0, 4.6, 2.2]}>
        <boxGeometry args={[5.0, 1.45, 0.16]} />
        <meshStandardMaterial map={unit2Sign} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 21 (3:20): Spent Fuel Management — Beat 1: Submerged Cooling Pool -> Beat 2: Heavy Shielded Transport Casks Loading onto Russia-Bound Ship!
 */
export const SpentFuelReturnScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);
  const shipSign = useMemo(
    () => getBanglaPlacardTexture('ব্যবহৃত জ্বালানি রাশিয়ায় ফেরত', 'চূড়ান্ত বাস্তবায়ন চুক্তি এখনো বাকি', '#1e293b', '#fde047', '#38bdf8'),
    []
  );

  if (localT < 5.0) {
    return (
      <group>
        <color attach="background" args={['#061422']} />
        <ambientLight intensity={0.45} />
        <pointLight position={[0, 3.0, 0]} intensity={4.5} distance={16} color="#0ea5e9" />

        {/* Deep Blue Spent-Fuel Storage Pool */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[12, 0.3, 10]} />
          <meshStandardMaterial color="#0369a1" emissive="#0284c7" emissiveIntensity={0.45} roughness={0.14} />
        </mesh>
        {/* Submerged Metallic Spent-Fuel Storage Racks */}
        {[-3.2, -1.6, 0, 1.6, 3.2].map((rx, i) =>
          [-2.0, 0, 2.0].map((rz, j) => (
            <mesh key={`sr-${i}-${j}`} position={[rx, 0.55, rz]}>
              <boxGeometry args={[1.05, 1.0, 1.05]} />
              <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.28} emissive="#38bdf8" emissiveIntensity={0.18} />
            </mesh>
          ))
        )}
        {/* Rising Soft Cooling Bubbles */}
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh key={`bb-${i}`} position={[-3.5 + (i % 7) * 1.15, 0.4 + ((localT * 1.2 + i * 0.6) % 3.6), -2 + (i % 3) * 1.8]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.65} />
          </mesh>
        ))}
      </group>
    );
  }

  // Beat 2 (5.0s - 10s): Heavy Shielded Casks Loading Onto Specialized Return Vessel
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={30} />
      <mesh receiveShadow position={[0, -0.4, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 60]} />
        <meshStandardMaterial color="#1d5b7a" roughness={0.18} bumpMap={waterBump} bumpScale={0.05} />
      </mesh>
      {/* Concrete Port Jetty */}
      <mesh receiveShadow position={[0, 0.5, 11]}>
        <boxGeometry args={[90, 1.4, 20]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      {/* Specialized Nuclear Transport Ship */}
      <group position={[0, 0.1 + Math.sin(localT * 1.6) * 0.08, -4.5]}>
        <mesh castShadow position={[0, 1.1, 0]}>
          <boxGeometry args={[16, 2.2, 4.4]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.55} />
        </mesh>
        <mesh castShadow position={[-5.4, 3.4, 0]}>
          <boxGeometry args={[3.2, 2.8, 3.6]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <RussiaFlag3D position={[-5.4, 4.8, 0]} t={localT} poleHeight={3.2} scale={0.65} />
        <FuelCask3D position={[0.5, 2.25, 0]} scale={0.95} />
        <FuelCask3D position={[4.5, 2.25, 0]} scale={0.95} />
      </group>
      <TowerCrane3D position={[-5.5, 1.2, 5.5]} height={12} t={localT} rotationY={-1.1} />
      <mesh castShadow position={[0, 6.2, -4.5]}>
        <boxGeometry args={[6.2, 1.75, 0.16]} />
        <meshStandardMaterial map={shipSign} roughness={0.4} />
      </mesh>
    </group>
  );
};

/**
 * CUE 22 (3:30): ~10% of National Electricity & Tariff Debate — Glowing Bangladesh Grid Map, Warm Lit Village Homes & Price Tag `?`!
 */
export const NationalGrid10PctScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getRooppurMapTexture('2026_grid'), []);
  const priceTag = useMemo(
    () => getBanglaPlacardTexture('প্রতি ইউনিট দাম  ?', 'চূড়ান্ত ট্যারিফ এখনো হয়নি', '#7c2d12', '#fde047', '#f59e0b'),
    []
  );
  const pulse = 0.72 + Math.sin(localT * 3.8) * 0.28;

  return (
    <group>
      <color attach="background" args={['#061020']} />
      <fog attach="fog" args={['#061020', 22, 65]} />
      <ambientLight intensity={0.45} color="#93c5fd" />
      <directionalLight position={[10, 18, 12]} intensity={1.35} color="#fde68a" />
      <pointLight position={[-1.4, 2.5, -0.4]} intensity={4.0 * pulse} distance={16} color="#facc15" />

      {/* Glowing Elevated Bangladesh Grid Map */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13.5, 13.5]} />
        <meshStandardMaterial map={mapTex} roughness={0.48} />
      </mesh>

      {/* Mini Glowing Rooppur Beacon on Map */}
      <mesh position={[-1.9, 0.65, -0.55]}>
        <cylinderGeometry args={[0.38, 0.44, 1.2, 18]} />
        <meshStandardMaterial color="#f8fafc" emissive="#38bdf8" emissiveIntensity={0.65} />
      </mesh>

      {/* Warm Glowing Village Houses Around the Map Edge Lighting Up! */}
      {[
        [-5.2, 0, 4.8],
        [-2.8, 0, 5.4],
        [3.6, 0, 5.2],
        [5.4, 0, 3.8],
      ].map(([hx, hy, hz], i) => (
        <group key={`vh-${i}`} position={[hx, hy, hz]}>
          <mesh castShadow position={[0, 0.55, 0]}>
            <boxGeometry args={[1.3, 1.1, 1.1]} />
            <meshStandardMaterial color="#334155" roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0, 1.38, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.05, 0.72, 4]} />
            <meshStandardMaterial color="#78350f" roughness={0.85} />
          </mesh>
          {/* Warm Glowing Lit Window */}
          <mesh position={[0, 0.58, 0.57]}>
            <planeGeometry args={[0.48, 0.44]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
        </group>
      ))}

      {/* Floating 3D Question-Mark Price Debate Tag Beside Map */}
      <group position={[1.9, 3.2 + Math.sin(localT * 2.2) * 0.14, -2.6]} rotation={[0, -0.18, 0]}>
        <mesh castShadow>
          <boxGeometry args={[3.8, 1.45, 0.2]} />
          <meshStandardMaterial map={priceTag} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 23 (3:40): STRICTLY NEUTRAL Controversy Scene — ONLY Newspapers & Balanced Brass Scales (Allegation vs Denial), Blurred Domes Behind!
 * Zero individuals, zero guilt depicted.
 */
export const BalancedDebateScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);
  const newsTex = useMemo(() => getNeutralNewspaperTexture(), []);
  const leftPanTex = useMemo(
    () => getBanglaPlacardTexture('অভিযোগ ও তদন্ত', 'প্রমাণ এখনো চূড়ান্ত নয়', '#7f1d1d', '#fef2f2', '#f87171'),
    []
  );
  const rightPanTex = useMemo(
    () => getBanglaPlacardTexture('অভিযোগ অস্বীকার', 'রোসাটম ও রুশ দূতাবাস', '#1e3a8a', '#eff6ff', '#60a5fa'),
    []
  );
  // Gentle balanced oscillation around perfect equilibrium (zero bias!)
  const tilt = Math.sin(localT * 1.9) * 0.085;

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={24} />

      {/* Softly Distant Twin Containment Domes Framed Through Back Window */}
      <group position={[0, -1.8, -22]} scale={[0.9, 0.9, 0.9]}>
        <ContainmentDome3D position={[-6.5, 0, 0]} />
        <ContainmentDome3D position={[6.5, 0, 0]} />
      </group>

      {/* Clean Editorial Wooden Desk Foreground */}
      <mesh castShadow receiveShadow position={[0, 0.9, 1.6]}>
        <boxGeometry args={[9.2, 0.26, 4.2]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.5} />
      </mesh>

      {/* Stacked Neutral Bangla Broadsheet Newspapers on Front of Desk */}
      <mesh castShadow position={[0, 1.07, 2.55]} rotation={[-Math.PI / 2, 0, -0.04]}>
        <planeGeometry args={[4.4, 3.1]} />
        <meshStandardMaterial map={newsTex} roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0.08, 1.04, 2.58]}>
        <boxGeometry args={[4.45, 0.05, 3.15]} />
        <meshStandardMaterial color="#e5dfd1" roughness={0.85} />
      </mesh>

      {/* Gleaming 3D Brass Balance Scale (দাঁড়িপাল্লা) Centered on Desk */}
      <group position={[0, 1.05, 0.35]}>
        {/* Pedestal Base & Central Pillar */}
        <mesh castShadow position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.78, 0.96, 0.32, 24]} />
          <meshStandardMaterial color="#b45309" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh castShadow position={[0, 1.95, 0]}>
          <cylinderGeometry args={[0.11, 0.16, 3.4, 16]} />
          <meshStandardMaterial color="#d97706" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh castShadow position={[0, 3.72, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Gently Balancing Crossbeam & Hanging Scale Pans */}
        <group position={[0, 3.45, 0]} rotation={[0, 0, tilt]}>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.065, 0.065, 4.1, 14]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.84} roughness={0.22} />
          </mesh>

          {/* Left Pan: Allegation & Inquiry */}
          <group position={[-1.88, 0, 0]} rotation={[0, 0, -tilt]}>
            {[-0.32, 0.32].map((cx, i) => (
              <mesh key={`lc-${i}`} position={[cx * 0.45, -0.78, 0]} rotation={[0, 0, cx * 0.4]}>
                <cylinderGeometry args={[0.02, 0.02, 1.65, 6]} />
                <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
            <mesh castShadow position={[0, -1.6, 0]}>
              <cylinderGeometry args={[0.8, 0.56, 0.16, 20]} />
              <meshStandardMaterial color="#b45309" metalness={0.78} roughness={0.26} />
            </mesh>
            <mesh castShadow position={[0, -0.92, 0.05]}>
              <boxGeometry args={[1.95, 0.88, 0.08]} />
              <meshStandardMaterial map={leftPanTex} roughness={0.45} />
            </mesh>
          </group>

          {/* Right Pan: Denial by Rosatom & Embassy */}
          <group position={[1.88, 0, 0]} rotation={[0, 0, -tilt]}>
            {[-0.32, 0.32].map((cx, i) => (
              <mesh key={`rc-${i}`} position={[cx * 0.45, -0.78, 0]} rotation={[0, 0, cx * 0.4]}>
                <cylinderGeometry args={[0.02, 0.02, 1.65, 6]} />
                <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
            <mesh castShadow position={[0, -1.6, 0]}>
              <cylinderGeometry args={[0.8, 0.56, 0.16, 20]} />
              <meshStandardMaterial color="#b45309" metalness={0.78} roughness={0.26} />
            </mesh>
            <mesh castShadow position={[0, -0.92, 0.05]}>
              <boxGeometry args={[1.95, 0.88, 0.08]} />
              <meshStandardMaterial map={rightPanTex} roughness={0.45} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
