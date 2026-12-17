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
import {
  getDonorLogoTexture,
  getHighwayAsphaltTexture,
  getPadmaBlueprintTexture,
  getPadmaRouteMapTexture,
  getRepaymentGridTexture,
} from './padmaTextures';
import { getJapanFlagTexture } from './hsiaTextures';
import { AhsanFlag3D } from './AhsanManzil3D';
import { StylizedPerson3D } from './CurzonHall3D';
import { IntercityTrain3D } from './KamalapurStation3D';
import {
  Ambulance3D,
  CargoTruck3D,
  FloatingCraneBarge3D,
  PadmaBridgeComplex3D,
  PadmaPier3D,
  PadmaTrussSpan3D,
  RiverFerry3D,
  ScaledBus3D,
} from './PadmaBridge3D';
import {
  ERA_MOODS,
  FacetedTree3D,
  HeritageSkyAndLights,
  ModernCar3D,
  PalmTree3D,
} from './HeritageProps3D';

const toBn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

/**
 * CUE 3 (0:20): Night/Foggy Mawa-Kawaorakandi Ferry Ghat — Long Vehicle Queue & Stalled Ferry in River Mist!
 */
export const FerryGhatQueueScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const hwyTex = useMemo(() => getHighwayAsphaltTexture(4, 1), []);
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);
  const ghatSign = useMemo(
    () => getBanglaPlacardTexture('মাওয়া ফেরিঘাট · দীর্ঘ অপেক্ষা', 'MAWA–KAWRAKANDI FERRY', '#1e293b', '#fde047', '#f59e0b'),
    []
  );

  return (
    <group>
      <color attach="background" args={['#141e2e']} />
      <fog attach="fog" args={['#3b4859', 14, 58]} />
      <ambientLight intensity={0.48} color="#93c5fd" />
      <directionalLight position={[12, 16, 10]} intensity={0.68} color="#fde68a" />

      {/* Foggy Padma River */}
      <mesh receiveShadow position={[0, 0, -16]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 60]} />
        <meshStandardMaterial color="#1f4860" roughness={0.22} bumpMap={waterBump} bumpScale={0.05} />
      </mesh>
      {/* Muddy Ghat Shore & Approach Road */}
      <mesh receiveShadow position={[0, 0.25, 16]}>
        <boxGeometry args={[120, 0.6, 36]} />
        <meshStandardMaterial color="#685d4d" roughness={0.94} />
      </mesh>
      <mesh receiveShadow position={[0, 0.56, 14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.4, 34]} />
        <meshStandardMaterial map={hwyTex} roughness={0.85} />
      </mesh>
      {/* Ghat Sign */}
      <mesh castShadow position={[3.6, 2.8, 3.5]} rotation={[0, -0.35, 0]}>
        <boxGeometry args={[3.8, 1.5, 0.12]} />
        <meshStandardMaterial map={ghatSign} roughness={0.45} />
      </mesh>

      {/* Long Stalled Queue of Buses & Cargo Trucks */}
      <ScaledBus3D position={[-1.0, 0.56, 3.5]} rotationY={-Math.PI / 2} color="#dc2626" scale={0.62} />
      <CargoTruck3D position={[1.1, 0.56, 5.2]} rotationY={Math.PI / 2} color="#0284c7" scale={0.72} />
      <ScaledBus3D position={[-1.0, 0.56, 9.5]} rotationY={-Math.PI / 2} color="#16a34a" scale={0.62} />
      <CargoTruck3D position={[1.1, 0.56, 11.2]} rotationY={Math.PI / 2} color="#d97706" scale={0.72} />
      <ModernCar3D position={[-1.0, 0.56, 15.2]} rotationY={-Math.PI / 2} color="#e2e8f0" scale={0.78} />

      {/* Ferry Waiting Out in the Mist */}
      <RiverFerry3D position={[-2.5 + Math.sin(localT * 0.4) * 0.6, 0, -10.5]} rotationY={0.18} t={localT} scale={0.95} />

      {/* Drifting River Fog Puffs */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={`fg-${i}`} position={[-10 + i * 5 + Math.sin(localT + i) * 1.2, 2.4, -5 - i * 1.8]}>
          <sphereGeometry args={[2.6, 10, 8]} />
          <meshBasicMaterial color="#cbd5e1" transparent opacity={0.22} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * CUE 4 (0:30): Ferry Deck Ambulance + Produce Truck & Glowing 21 Isolated Southern Districts Map Board!
 */
export const Isolated21DistrictsScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getPadmaRouteMapTexture('isolated_21'), []);
  const waterBump = useMemo(() => getWaterBumpTexture(16, 8), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={26} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#275c73" roughness={0.2} bumpMap={waterBump} bumpScale={0.05} />
      </mesh>

      {/* Ferry Deck Holding Waiting Emergency Ambulance & Produce Truck */}
      <RiverFerry3D position={[-1.5, 0, 2.5]} rotationY={0.2} t={localT} scale={1.08} withVehicles={false} />
      <group position={[-1.5, 1.05, 2.5]} rotation={[0, 0.2, 0]}>
        <Ambulance3D position={[-2.4, 0, 0.2]} t={localT} scale={0.85} />
        <CargoTruck3D position={[2.2, 0, 0.2]} color="#ea580c" scale={0.78} />
      </group>

      {/* Glowing 21 Isolated Districts Map Board Rising Behind */}
      <mesh castShadow position={[0, 5.2, -5.5]}>
        <boxGeometry args={[7.4, 5.2, 0.22]} />
        <meshStandardMaterial map={mapTex} roughness={0.4} />
      </mesh>
    </group>
  );
};

/**
 * CUE 5 (0:40): Two-Beat 1998–2001: Padma Map Pins -> 2001 Mawa Foundation Stone Ceremony!
 */
export const Foundation2001Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getPadmaRouteMapTexture('isolated_21'), []);
  const grassTex = useMemo(() => getGrassTexture(18, 18, false), []);
  const stoneTex = useMemo(
    () => getBanglaPlacardTexture('ভিত্তিপ্রস্তর · ২০০১', 'মাওয়া প্রান্ত · পদ্মা সেতু প্রকল্প', '#1e293b', '#fde047', '#f59e0b'),
    []
  );

  if (localT < 4.5) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={18} />
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 9]} />
          <meshStandardMaterial map={mapTex} roughness={0.5} />
        </mesh>
        {/* Two blinking pins on Mawa (North) and Jajira (South) banks */}
        {[[0.4, -0.8], [-0.4, 0.8]].map(([px, pz], i) => (
          <group key={`mp-${i}`} position={[px, 0.1 + Math.abs(Math.sin(localT * 3 + i)) * 0.4, pz]}>
            <mesh castShadow position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.06, 0.04, 1.3, 8]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
            <mesh castShadow position={[0, 1.4, 0]}>
              <sphereGeometry args={[0.32, 14, 12]} />
              <meshStandardMaterial color={i === 0 ? '#16a34a' : '#dc2626'} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={26} />
      <mesh receiveShadow position={[0, 0, -14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 48]} />
        <meshStandardMaterial color="#2e6f8c" roughness={0.22} />
      </mesh>
      <mesh receiveShadow position={[0, 0.35, 10]}>
        <boxGeometry args={[120, 0.7, 36]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      {/* 2001 Foundation Stone Monument */}
      <mesh castShadow position={[0, 1.8, 2.2]}>
        <boxGeometry args={[4.2, 2.1, 0.45]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.85, 2.46]}>
        <boxGeometry args={[3.8, 1.7, 0.08]} />
        <meshStandardMaterial map={stoneTex} roughness={0.4} />
      </mesh>
      <AhsanFlag3D era="bangladesh" position={[4.5, 0.6, 2.0]} t={localT} poleHeight={6.5} />
      <StylizedPerson3D position={[-2.2, 0.7, 4.5]} shirtColor="#f8fafc" pantsColor="#1e293b" />
      <StylizedPerson3D position={[2.2, 0.7, 4.5]} shirtColor="#0f172a" pantsColor="#1e293b" />
      <PalmTree3D position={[-9, 0.6, 4]} height={6.8} t={localT} seed={3} />
    </group>
  );
};

/**
 * CUE 6 (0:50): 2004 JICA Survey & 2007 Approval — Blueprint Table & Rotating 3D Padma Bridge Truss Scale Model!
 */
export const DesignTable2007Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const bpTex = useMemo(() => getPadmaBlueprintTexture(), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={16} />
      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[16, 0.7, 14]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.65} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.4, 9.4]} />
        <meshStandardMaterial map={bpTex} roughness={0.45} />
      </mesh>
      {/* Slowly Rotating Miniature 3D Truss Bridge Model */}
      <group position={[0, 0.45, 0]} rotation={[0, localT * 0.4, 0]} scale={[0.24, 0.24, 0.24]}>
        <PadmaPier3D position={[-12, -1.5, 0]} pierHeight={2.5} />
        <PadmaPier3D position={[0, -1.5, 0]} pierHeight={2.5} />
        <PadmaPier3D position={[12, -1.5, 0]} pierHeight={2.5} />
        <PadmaTrussSpan3D position={[-6, 1.5, 0]} spanLen={12} />
        <PadmaTrussSpan3D position={[6, 1.5, 0]} spanLen={12} />
      </group>
    </group>
  );
};

/**
 * CUE 7 (1:00): 2011 Donors Pledge ($1.2B World Bank, ADB, JICA, IsDB) & Cost Escalating to 20,507 Crore!
 */
export const DonorTable2011Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);
  const wbTex = useMemo(() => getDonorLogoTexture('WORLD BANK', '#0c4a6e', '#ffffff'), []);
  const adbTex = useMemo(() => getDonorLogoTexture('ADB · এডিবি', '#1e3a8a', '#fde047'), []);
  const jpTex = useMemo(() => getJapanFlagTexture(), []);
  const costVal = Math.round(10161 + Math.min(1, localT / 7.5) * (20507 - 10161));
  const costTex = useMemo(() => {
    const r = costVal >= 20300 ? 20507 : Math.round(costVal / 500) * 500;
    return getBanglaPlacardTexture(`খরচ: ${toBn(r)} কোটি টাকা`, 'বিশ্বব্যাংক $১২০ কোটি · এডিবি · জাইকা', '#0f172a', '#fde047', '#38bdf8');
  }, [costVal]);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={16} />
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[14, 0.5, 10]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.5} />
      </mesh>
      {/* Donor Nameplates & Flags */}
      <mesh castShadow position={[-2.6, 1.1, -1.2]} rotation={[-0.2, 0.25, 0]}>
        <boxGeometry args={[2.3, 1.15, 0.12]} />
        <meshStandardMaterial map={wbTex} />
      </mesh>
      <mesh castShadow position={[0, 1.1, -1.5]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[2.3, 1.15, 0.12]} />
        <meshStandardMaterial map={adbTex} />
      </mesh>
      <mesh castShadow position={[2.6, 1.1, -1.2]} rotation={[-0.2, -0.25, 0]}>
        <boxGeometry args={[2.0, 1.25, 0.08]} />
        <meshStandardMaterial map={jpTex} />
      </mesh>
      {/* Signed Loan Dossiers */}
      <mesh castShadow position={[-1.0, 0.35, 1.4]}>
        <boxGeometry args={[1.4, 0.14, 1.0]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh castShadow position={[1.0, 0.35, 1.4]}>
        <boxGeometry args={[1.4, 0.14, 1.0]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>
      {/* Cost Display Board */}
      <mesh castShadow position={[0, 3.3, -2.8]}>
        <boxGeometry args={[4.8, 1.85, 0.16]} />
        <meshStandardMaterial map={costTex} roughness={0.35} />
      </mesh>
    </group>
  );
};

/**
 * CUE 8 (1:10): 29 June 2012 Loan Cancelled — Stormy Sky Over Empty Riverbank & Wind-Blown Papers!
 */
export const LoanCancelled2012Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, true), []);
  const newsTex = useMemo(
    () => getBanglaPlacardTexture('২৯ জুন ২০১২ · ঋণ বাতিল', 'বিশ্বব্যাংক ঋণ ফিরিয়ে নিল', '#7f1d1d', '#ffffff', '#f87171'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={28} />
      <mesh receiveShadow position={[0, 0, -16]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 56]} />
        <meshStandardMaterial color="#2c3e4c" roughness={0.28} />
      </mesh>
      <mesh receiveShadow position={[0, 0.35, 10]}>
        <boxGeometry args={[130, 0.7, 36]} />
        <meshStandardMaterial map={grassTex} roughness={0.96} />
      </mesh>
      {/* Lone Abandoned Foundation Stone & Storm Banner */}
      <mesh castShadow position={[0, 1.5, 2]}>
        <boxGeometry args={[3.4, 1.6, 0.4]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0, 4.2, -1]}>
        <boxGeometry args={[4.6, 1.8, 0.16]} />
        <meshStandardMaterial map={newsTex} roughness={0.5} />
      </mesh>
      {/* Wind-blown white contract sheets drifting across the empty shore */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh
          key={`wp-${i}`}
          position={[-6 + ((localT * 1.8 + i * 1.4) % 12), 0.9 + Math.sin(localT * 3 + i) * 0.6, 3 + (i % 4) * 1.6]}
          rotation={[localT + i, localT * 1.4, i]}
        >
          <boxGeometry args={[0.45, 0.02, 0.62]} />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>
      ))}
    </group>
  );
};

/**
 * CUE 9 (1:20): Two-Beat 2012–13 Self-Funding: Parliament Announcement -> Bangladesh Flag & Own-Budget Allocation!
 */
export const ParliamentSelfFund2013Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const bannerTex = useMemo(
    () => getBanglaPlacardTexture('নিজের টাকায় পদ্মা সেতু!', 'জাতীয় বাজেট বরাদ্দ · নিজস্ব অর্থায়ন', '#064e3b', '#fef08a', '#facc15'),
    []
  );

  if (localT < 4.8) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={localT} shadowRadius={20} />
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28, 28]} />
          <meshStandardMaterial map={floorTex} roughness={0.5} />
        </mesh>
        {/* Jatiya Sangsad Iconic Brutalist Concrete Interior Pillars */}
        {[-6, 6].map((px, i) => (
          <mesh key={`jp-${i}`} castShadow position={[px, 4.5, -5]}>
            <boxGeometry args={[1.4, 9, 1.4]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
          </mesh>
        ))}
        {/* Speaker Podium + Crescent Tiered Benches */}
        <mesh castShadow position={[0, 1.0, -3.5]}>
          <boxGeometry args={[3.4, 2.0, 1.8]} />
          <meshStandardMaterial color="#78350f" roughness={0.5} />
        </mesh>
        <StylizedPerson3D position={[0, 2.0, -3.5]} shirtColor="#f8fafc" pantsColor="#0f172a" />
        {[-3.2, -1.6, 1.6, 3.2].map((bx, i) => (
          <group key={`mp-${i}`}>
            <mesh castShadow position={[bx, 0.55, 1.5]}>
              <boxGeometry args={[1.3, 0.9, 1.0]} />
              <meshStandardMaterial color="#92400e" />
            </mesh>
            <StylizedPerson3D position={[bx, 0.6, 2.2]} rotationY={Math.PI} shirtColor={i % 2 === 0 ? '#f8fafc' : '#334155'} />
          </group>
        ))}
      </group>
    );
  }

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={20} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <AhsanFlag3D era="bangladesh" position={[0, 0, -2.5]} t={localT} poleHeight={6.8} scale={1.1} />
      <mesh castShadow position={[0, 1.8, 2.2]}>
        <boxGeometry args={[4.6, 1.9, 0.2]} />
        <meshStandardMaterial map={bannerTex} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 10 (1:30): 2017–2025 Canada Court Acquittal & ACC Re-Inquiry — Courthouse, Files & Swinging Scales!
 */
export const CourtAndAccScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);
  const swing = Math.sin(localT * 2.2) * 0.14;
  const caseTex = useMemo(
    () =>
      getBanglaPlacardTexture(
        localT > 5.0 ? 'দুদকের পুনঃতদন্ত শুরু' : '২০১৭ · কানাডার আদালতে খালাস',
        localT > 5.0 ? 'চূড়ান্ত ফল এখনো আসেনি' : 'আড়িপাতার প্রমাণ বাতিল',
        '#1e293b',
        '#fde047',
        '#94a3b8'
      ),
    [localT > 5.0]
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={18} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.55} />
      </mesh>
      {/* Classical Courthouse Columns Behind */}
      <mesh position={[0, 4, -5.5]}>
        <boxGeometry args={[18, 8, 0.5]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.8} />
      </mesh>
      {[-4.5, 4.5].map((cx, i) => (
        <mesh key={`cc-${i}`} castShadow position={[cx, 3.8, -4.6]}>
          <cylinderGeometry args={[0.42, 0.48, 7.6, 14]} />
          <meshStandardMaterial color="#e5dfd3" roughness={0.7} />
        </mesh>
      ))}

      {/* Swinging Golden Scales of Justice */}
      <group position={[0, 1.2, 0]}>
        <mesh castShadow position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.08, 0.14, 2.8, 10]} />
          <meshStandardMaterial color="#d97706" metalness={0.7} roughness={0.28} />
        </mesh>
        <group position={[0, 2.65, 0]} rotation={[0, 0, swing]}>
          <mesh castShadow>
            <boxGeometry args={[3.0, 0.1, 0.1]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.28} />
          </mesh>
          {[-1.35, 1.35].map((sx, i) => (
            <group key={`pan-${i}`} position={[sx, -0.95, 0]}>
              <mesh position={[0, 0.48, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.95, 6]} />
                <meshStandardMaterial color="#d97706" metalness={0.7} />
              </mesh>
              <mesh castShadow>
                <cylinderGeometry args={[0.48, 0.3, 0.16, 14]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.28} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Stacked Legal Files & Status Board */}
      <mesh castShadow position={[-2.4, 0.35, 1.6]}>
        <boxGeometry args={[1.1, 0.7, 0.85]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh castShadow position={[2.4, 0.25, 1.6]}>
        <boxGeometry args={[1.1, 0.5, 0.85]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh castShadow position={[0, 4.9, -3.5]}>
        <boxGeometry args={[3.9, 1.55, 0.16]} />
        <meshStandardMaterial map={caseTex} roughness={0.4} />
      </mesh>
    </group>
  );
};

/**
 * CUE 11 (1:40): Late 2014 Construction Begins — Floating Cranes, River-Training Concrete Blocks & Engineers!
 */
export const ConstructionStart2014Scene3D: React.FC<{ localT: number }> = ({ localT }) => (
  <group>
    <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={36} />
    <PadmaBridgeComplex3D
      t={localT}
      mood={ERA_MOODS.construction_day}
      spanRange={[-3, 3]}
      builtMask={() => false}
      showUpperDeck={false}
      showTraffic={false}
      showTrain={false}
    />
    <FloatingCraneBarge3D position={[-10, 0, 8]} rotationY={0.3} t={localT} />
    <FloatingCraneBarge3D position={[12, 0, -9]} rotationY={-2.6} t={localT + 1.5} />
    {/* River-Training Concrete Protection Blocks Stacked Along Bank */}
    {[-52, -52, -50].map((bx, i) => (
      <mesh key={`blk-${i}`} castShadow position={[bx, 1.15, -6 + i * 4.5]}>
        <boxGeometry args={[2.2, 1.1, 2.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/**
 * CUE 12 (1:50): 127m Deepest Piles Underwater Cross-Section!
 */
export const DeepPilesCrossSectionScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const driveY = Math.max(0, 1.8 - localT * 0.28);
  const signTex = useMemo(
    () => getBanglaPlacardTexture('পাইল গভীরতা ~১২৭ মিটার', 'বিশ্বে গভীরতম · নরম তলদেশ ভেদ', '#0f172a', '#fde047', '#38bdf8'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={24} />
      {/* Translucent Blue Padma Water Layer */}
      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[18, 3.6, 10]} />
        <meshStandardMaterial color="#0284c7" transparent opacity={0.42} roughness={0.18} />
      </mesh>
      {/* Riverbed Silt & Deep Sand Strata Cutaway */}
      <mesh receiveShadow position={[0, -2.0, 0]}>
        <boxGeometry args={[18, 4.0, 10]} />
        <meshStandardMaterial color="#785e42" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, -5.6, 0]}>
        <boxGeometry args={[18, 3.2, 10]} />
        <meshStandardMaterial color="#4a3825" roughness={0.95} />
      </mesh>

      {/* Pier Cap Above Water + 6 Angled Raked Steel Piles Driven 127m Deep */}
      <PadmaPier3D position={[0, 3.5, 0]} pierHeight={2.8} />
      {[
        [-1.1, -1.3, 0.14],
        [1.1, -1.3, -0.14],
        [-1.1, 1.3, 0.14],
        [1.1, 1.3, -0.14],
        [0, -1.5, 0.08],
        [0, 1.5, -0.08],
      ].map(([px, pz, tilt], i) => (
        <mesh key={`pile-${i}`} castShadow position={[px, -1.8 + driveY, pz]} rotation={[0, 0, tilt]}>
          <cylinderGeometry args={[0.28, 0.28, 11.4, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.38} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 5.2, 3.2]}>
        <boxGeometry args={[4.3, 1.65, 0.18]} />
        <meshStandardMaterial map={signTex} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 13 (2:00): 10 Dec 2020 — Floating Crane Lifting Final 41st Span Into Place Connecting Both Shores!
 */
export const LastSpanInstall2020Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const liftFrac = Math.min(1, localT / 6.8);
  const spanY = 10.5 - liftFrac * (10.5 - 5.85);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={localT} shadowRadius={36} />
      <PadmaBridgeComplex3D
        t={localT}
        mood={ERA_MOODS.golden_aerial}
        spanRange={[-3, 3]}
        builtMask={(si) => si !== 0}
        showUpperDeck
        showTraffic={false}
        showTrain={false}
      />
      {/* Final 41st Steel Truss Span Descending Into Place Between Piers */}
      <PadmaTrussSpan3D position={[0, spanY, 0]} spanLen={12} showUpperDeck={false} />
      {/* Floating Heavy Crane Barge Holding the Span */}
      <FloatingCraneBarge3D position={[-2.5, 0, 9.5]} rotationY={-Math.PI / 2} t={localT} boomPitch={0.62} />
    </group>
  );
};

/**
 * CUE 14 (2:10): 2020–22 Pandemic Road Deck Slabs & Masked Workers — Cost Rising to 30,770 Crore!
 */
export const PandemicDeck2022Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const costVal = Math.round(28000 + Math.min(1, localT / 7.0) * (30770 - 28000));
  const costTex = useMemo(() => {
    const r = costVal >= 30600 ? 30770 : Math.round(costVal / 400) * 400;
    return getBanglaPlacardTexture(`মোট খরচ: ${toBn(r)} কোটি টাকা`, 'করোনার মধ্যেও সড়ক স্ল্যাব নির্মাণ', '#0f172a', '#fde047', '#ef4444');
  }, [costVal]);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={28} />
      <PadmaBridgeComplex3D
        t={localT}
        mood={ERA_MOODS.construction_day}
        spanRange={[-2, 2]}
        showUpperDeck
        showTraffic={false}
        showTrain={false}
      />
      {/* Masked Workers on Upper Deck */}
      {[-6, -2, 2, 6].map((wx, i) => (
        <group key={`dw-${i}`} position={[wx, 9.9, i % 2 === 0 ? -1.1 : 1.1]}>
          <StylizedPerson3D position={[0, 0, 0]} shirtColor="#f97316" pantsColor="#1e293b" walkPhase={localT * 3 + i} />
          <mesh position={[0, 1.55, 0.14]}>
            <boxGeometry args={[0.16, 0.08, 0.04]} />
            <meshStandardMaterial color="#bae6fd" />
          </mesh>
        </group>
      ))}
      <mesh castShadow position={[0, 13.8, -2.5]}>
        <boxGeometry args={[4.6, 1.8, 0.18]} />
        <meshStandardMaterial map={costTex} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 16 (2:30): Double-Deck Cross-Section Tracking — Buses on Upper 4 Lanes, Train Running Inside Lower Truss!
 */
export const DoubleDeckCrossSectionScene3D: React.FC<{ localT: number }> = ({ localT }) => (
  <group>
    <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={28} />
    <PadmaBridgeComplex3D
      t={localT}
      mood={ERA_MOODS.present_bright}
      spanRange={[-3, 3]}
      showUpperDeck
      showTraffic
      showTrain
      trainX={-14 + localT * 3.4}
    />
  </group>
);

/**
 * CUE 17 (2:40): Southern Connectivity Map — Dhaka to Barishal 2.5h, Khulna 4h, Mongla -100km!
 */
export const RouteMap2022Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getPadmaRouteMapTexture('connected_routes'), []);
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={18} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial map={mapTex} roughness={0.38} />
      </mesh>
      <ScaledBus3D position={[0.4, 0.1, -2.5 + localT * 0.65]} rotationY={-Math.PI / 2} color="#16a34a" scale={0.2} />
    </group>
  );
};

/**
 * CUE 18 (2:50): Southern Economy Boom — Fish/Produce Trucks, Tourist Cars & Vibrant Highway Market!
 */
export const SouthernEconomyScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, false), []);
  const hwyTex = useMemo(() => getHighwayAsphaltTexture(4, 1), []);
  const marketSign = useMemo(
    () => getBanglaPlacardTexture('দক্ষিণের অর্থনীতি · কৃষি ও পর্যটন', 'মাছ-সবজি ও কুয়াকাটা সড়ক', '#065f46', '#fef08a', '#facc15'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={24} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 6.2]} />
        <meshStandardMaterial map={hwyTex} roughness={0.82} />
      </mesh>
      {/* Roadside Market Stalls & Shop Canopies */}
      {[-5.5, 0, 5.5].map((sx, i) => (
        <group key={`mkt-${i}`} position={[sx, 0, -2.2]}>
          <mesh castShadow position={[0, 1.3, 0]}>
            <boxGeometry args={[3.4, 2.6, 2.6]} />
            <meshStandardMaterial color={['#f97316', '#0284c7', '#16a34a'][i]} roughness={0.7} />
          </mesh>
          <mesh castShadow position={[0, 2.75, 0.4]}>
            <boxGeometry args={[3.8, 0.25, 3.2]} />
            <meshStandardMaterial color="#facc15" roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh castShadow position={[0, 4.4, -2.0]}>
        <boxGeometry args={[4.4, 1.65, 0.16]} />
        <meshStandardMaterial map={marketSign} roughness={0.4} />
      </mesh>

      <CargoTruck3D position={[-9 + localT * 1.9, 0, 2.8]} color="#0284c7" scale={0.85} />
      <ModernCar3D position={[10 - localT * 2.1, 0, 5.4]} rotationY={Math.PI} color="#f8fafc" />
      <StylizedPerson3D position={[-3.2, 0, 0.2]} shirtColor="#e11d48" walkPhase={localT * 3} />
      <StylizedPerson3D position={[2.8, 0, 0.4]} shirtColor="#2563eb" walkPhase={localT * 3 + 1} />
      <FacetedTree3D position={[-11, 0, -4]} scale={1.5} />
      <PalmTree3D position={[11, 0, -4]} height={7.0} t={localT} seed={5} />
    </group>
  );
};

/**
 * CUE 19 (3:00): Two-Beat 2023–24 Rail Line Opens: Train Exits Padma Truss -> Khulna Station Crowd!
 */
export const RailOpens2024Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  if (localT < 4.8) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={localT} shadowRadius={28} />
        <PadmaBridgeComplex3D
          t={localT}
          mood={ERA_MOODS.golden_aerial}
          spanRange={[-2, 2]}
          showUpperDeck
          showTraffic
          showTrain
          trainX={-10 + localT * 4.2}
        />
      </group>
    );
  }

  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const stSign = useMemo(
    () => getBanglaPlacardTexture('জাহানাবাদ এক্সপ্রেস · খুলনা স্টেশন', 'ঢাকা–খুলনা পৌনে ৪ ঘণ্টা', '#064e3b', '#fef08a', '#facc15'),
    []
  );
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={24} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 40]} />
        <meshStandardMaterial map={floorTex} roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 4.5, -5]}>
        <boxGeometry args={[28, 0.4, 7]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh castShadow position={[0, 3.6, -2.5]}>
        <boxGeometry args={[4.4, 1.65, 0.16]} />
        <meshStandardMaterial map={stSign} roughness={0.4} />
      </mesh>
      <IntercityTrain3D position={[-2 + (localT - 4.8) * 1.6, 0, -4.5]} t={localT} livery="intercity" />
      {[-4.5, -2.2, 0, 2.2, 4.5].map((px, i) => (
        <StylizedPerson3D
          key={`kp-${i}`}
          position={[px, 0, 0.5 + (i % 2) * 0.6]}
          rotationY={Math.PI}
          shirtColor={['#2563eb', '#e11d48', '#16a34a', '#f8fafc', '#f59e0b'][i]}
          walkPhase={localT * 3 + i}
        />
      ))}
    </group>
  );
};

/**
 * CUE 20 (3:10): Nov 2026 Gopalganj Rail Suspension — Quiet Station, Stationary Train & Shuttered Counter!
 */
export const RailSuspended2026Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const shutSign = useMemo(
    () => getBanglaPlacardTexture('গোপালগঞ্জ হয়ে ট্রেন বন্ধ', 'নিরাপত্তার কারণে অস্থায়ী স্থগিত', '#7f1d1d', '#fef08a', '#f87171'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={22} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 40]} />
        <meshStandardMaterial map={floorTex} color="#94a3b8" roughness={0.65} />
      </mesh>
      <mesh castShadow position={[0, 2.2, -5.5]}>
        <boxGeometry args={[18, 4.4, 2.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {/* Shuttered ticket window */}
      <mesh position={[0, 2.0, -4.2]}>
        <boxGeometry args={[3.2, 2.0, 0.14]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 4.6, -4.0]}>
        <boxGeometry args={[4.4, 1.65, 0.16]} />
        <meshStandardMaterial map={shutSign} roughness={0.4} />
      </mesh>
      <IntercityTrain3D position={[4, 0, -9.5]} t={0} livery="intercity" />
      <StylizedPerson3D position={[-2.2, 0, 1.5]} shirtColor="#475569" />
      <StylizedPerson3D position={[1.8, 0, 2.0]} shirtColor="#64748b" />
    </group>
  );
};

/**
 * CUE 21 (3:20): Toll Plaza Success — Vehicles Passing Through Toll Gates & Counter Climbing to 3,429 Crore!
 */
export const TollPlaza2026Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const tollVal = Math.round(1200 + Math.min(1, localT / 7.2) * (3429 - 1200));
  const tollCounterTex = useMemo(() => {
    const r = tollVal >= 3380 ? 3429 : Math.round(tollVal / 150) * 150;
    return getBanglaPlacardTexture(`টোল আদায়: ${toBn(r)} কোটি+`, '২ কোটি ৬৮ লাখ+ যানবাহন পারাপার', '#064e3b', '#fde047', '#4ade80');
  }, [tollVal]);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={30} />
      <PadmaBridgeComplex3D
        t={localT}
        mood={ERA_MOODS.present_bright}
        spanRange={[-3, 3]}
        showUpperDeck
        showTraffic
        showTrain={false}
        showTollPlaza
      />
      <mesh castShadow position={[-62, 8.2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[5.2, 1.9, 0.2]} />
        <meshStandardMaterial map={tollCounterTex} roughness={0.35} />
      </mesh>
    </group>
  );
};

/**
 * CUE 22 (3:30): 35-Year Loan Repayment — 16 Installments Paid Grid Outside Ministry / Over Bridge!
 */
export const LoanRepayment2026Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const paidCount = Math.min(16, Math.max(1, Math.floor((localT / 7.0) * 16) + 1));
  const gridTex = useMemo(() => getRepaymentGridTexture(paidCount), [paidCount]);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={28} />
      <PadmaBridgeComplex3D
        t={localT}
        mood={ERA_MOODS.present_bright}
        spanRange={[-3, 3]}
        showUpperDeck
        showTraffic
        showTrain={false}
      />
      <mesh castShadow position={[0, 14.5, 5.5]}>
        <boxGeometry args={[6.4, 4.2, 0.22]} />
        <meshStandardMaterial map={gridTex} roughness={0.35} />
      </mesh>
    </group>
  );
};
