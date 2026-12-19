import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getCheckeredFloorTexture,
  getGrassTexture,
  getPlasterTextures,
  getSkylineBuildingTexture,
  getWoodTextures,
} from './heritageTextures';
import { getBanglaPlacardTexture } from './curzonTextures';
import { getJapanFlagTexture } from './hsiaTextures';
import { getHighwayAsphaltTexture } from './padmaTextures';
import { getDocumentSheetTexture } from './rooppurTextures';
import {
  getCoachRouteDisplayTexture,
  getDhakaMetroMapTexture,
  getSpeedometerTexture,
  getStationSignTexture,
  getViaductConcreteTextures,
} from './metroTextures';
import {
  DhakaCityCorridor3D,
  DhakaMetroTrain3D,
  MetroElevatedStation3D,
  MetroElevatedViaduct3D,
} from './DhakaMetro3D';
import { AhsanFlag3D } from './AhsanManzil3D';
import { DhakaRickshaw3D } from './CurzonHall3D';
import { Aircraft3D, TowerCrane3D } from './HsiaTerminal3D';
import { DhakaBus3D, KamalapurUmbrellaModule3D } from './KamalapurStation3D';
import { CargoTruck3D } from './PadmaBridge3D';
import {
  DhakaCNG3D,
  ERA_MOODS,
  FacetedTree3D,
  HeritagePerson3D,
  HeritageSkyAndLights,
  ModernCar3D,
} from './HeritageProps3D';

const toBn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

/**
 * Waving 3D Japanese Flag (for JICA financing & Kawasaki-Mitsubishi trainset scenes).
 */
const JapanFlag3D: React.FC<{
  position: [number, number, number];
  t: number;
  poleHeight?: number;
  scale?: number;
}> = ({ position, t, poleHeight = 5.8, scale = 1 }) => {
  const tex = useMemo(() => getJapanFlagTexture(), []);
  const clothGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.2, 1.35, 14, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const u = Math.max(0, Math.min(1, (x + 1.1) / 2.2));
      pos.setZ(i, Math.sin(u * 5.8 - t * 4.1 + 0.7) * 0.14 * u);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [t]);

  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh castShadow position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[0.055, 0.08, poleHeight, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh castShadow geometry={clothGeo} position={[1.12, poleHeight - 0.75, 0]}>
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.6} />
      </mesh>
    </group>
  );
};

/**
 * CUE 3 (0:20): Rokeya Sarani Gridlock — Crawling Buses/Rickshaws/Cars + Animated Speedometer Dropping 21 -> 4 km/h!
 */
export const TrafficSpeedDropScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const kmh = Math.max(4, Math.round(21 - (localT / 8.0) * 17));
  const speedTex = useMemo(() => getSpeedometerTexture(kmh), [kmh]);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={32} />
      <DhakaCityCorridor3D t={localT} denseTraffic showPedestrians />
      {/* Floating 3D Speedometer Board cleanly framed below top header */}
      <mesh castShadow position={[0, 5.2, -1.5]}>
        <boxGeometry args={[4.4, 4.4, 0.22]} />
        <meshStandardMaterial map={speedTex} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 4 (0:30): Inside Jammed Bus — Realistic Seated/Standing Commuters, Spinning 3D Clock & Frozen Traffic Outside!
 */
export const BusClockLossScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const lossSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        'প্রতিদিন ৫০ লাখ কর্মঘণ্টা নষ্ট',
        'বছরে ক্ষতি প্রায় ৩৭,০০০ কোটি টাকা',
        '#7f1d1d',
        '#fef08a',
        '#f87171'
      ),
    []
  );
  const minuteAngle = -localT * 3.8;
  const hourAngle = -localT * 0.65;

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={26} />
      {/* Frozen Traffic Right Outside the Bus Windows */}
      <group position={[0, -0.5, -5.8]}>
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[80, 30]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>
        <DhakaBus3D position={[-4.5, 0, -2.5]} color="#16a34a" />
        <DhakaBus3D position={[4.8, 0, -2.5]} color="#dc2626" />
        <DhakaCNG3D position={[0.2, 0, 1.2]} scale={0.92} />
        <ModernCar3D position={[-5.2, 0, 1.4]} color="#cbd5e1" scale={0.9} />
      </group>

      {/* Bus Interior Floor, Open Side Window Frame & Seats */}
      <mesh receiveShadow position={[0, 0.2, 1.8]}>
        <boxGeometry args={[8.5, 0.25, 4.4]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
      {/* Window Pillars */}
      {[-3.6, -1.2, 1.2, 3.6].map((wx, i) => (
        <mesh key={`wp-${i}`} castShadow position={[wx, 2.0, -0.25]}>
          <boxGeometry args={[0.22, 3.5, 0.22]} />
          <meshStandardMaterial color="#991b1b" roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 3.7, -0.25]}>
        <boxGeometry args={[8.4, 0.22, 0.3]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>

      {/* Bus Bench Seats & Tired Seated Commuters */}
      {[-2.2, 0.2, 2.3].map((sx, i) => (
        <mesh key={`bs-${i}`} castShadow position={[sx, 0.62, 0.75]}>
          <boxGeometry args={[1.35, 0.55, 0.75]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.8} />
        </mesh>
      ))}
      <HeritagePerson3D
        position={[-2.1, 0.32, 0.92]}
        rotationY={0.2}
        outfit="suit"
        shirtColor="#1e293b"
        lowerColor="#0f172a"
        action="sit"
        headPitch={0.14}
        t={localT}
        phase={0.2}
      />
      <HeritagePerson3D
        position={[0.2, 0.32, 0.92]}
        rotationY={-0.15}
        outfit="sari"
        gender="female"
        shirtColor="#be123c"
        lowerColor="#0f766e"
        action="sit"
        headPitch={0.12}
        t={localT}
        phase={1.0}
      />
      <HeritagePerson3D
        position={[2.3, 0.32, 0.92]}
        rotationY={-0.25}
        outfit="panjabi"
        shirtColor="#f4efe4"
        lowerColor="#475569"
        hat="tupi"
        action="sit"
        t={localT}
        phase={1.8}
      />

      {/* Giant Spinning 3D Wall Clock Showing Lost Hours */}
      <group position={[0, 2.85, -0.1]}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.05, 1.05, 0.16, 28]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.06, 0.08, 10, 28]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <group position={[0, 0, 0.11]} rotation={[0, 0, minuteAngle]}>
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[0.06, 0.72, 0.04]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
        </group>
        <group position={[0, 0, 0.13]} rotation={[0, 0, hourAngle]}>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.09, 0.48, 0.04]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
        </group>
      </group>

      <mesh castShadow position={[0, 4.25, -1.4]}>
        <boxGeometry args={[4.2, 1.2, 0.16]} />
        <meshStandardMaterial map={lossSign} roughness={0.4} />
      </mesh>
    </group>
  );
};

/**
 * CUE 5 (0:40): Uttara–Motijheel 2–3 Hours Bus Wait — Standing Commuters Inside Bus + Slow Route Progress & Sunset!
 */
export const BusWaitSunsetScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const crawlPct = Math.min(0.32, 0.06 + (localT / 10) * 0.24);
  const routeSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        'উত্তরা → মতিঝিল (বাসে ২–৩ ঘণ্টা)',
        'অফিস · ক্লাস · হাসপাতাল — শুধুই অপেক্ষা',
        '#451a03',
        '#fde047',
        '#f59e0b'
      ),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={localT} shadowRadius={26} />
      {/* Bus Cabin Floor & Grab Rail */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#374151" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.05, 0.4]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 8.2, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Standing Commuters (Office Worker, Student, Family) Waiting Inside Bus */}
      <HeritagePerson3D position={[-2.1, 0, 0.7]} rotationY={0.18} outfit="casual" shirtColor="#2563eb" lowerColor="#1e293b" action="idle" t={localT} phase={0.3} />
      <HeritagePerson3D position={[-0.6, 0, 0.4]} rotationY={-0.1} outfit="sari" gender="female" shirtColor="#9f1239" lowerColor="#1d4ed8" action="idle" t={localT} phase={1.1} />
      <HeritagePerson3D position={[0.9, 0, 0.65]} rotationY={-0.15} outfit="suit" shirtColor="#334155" lowerColor="#0f172a" action="idle" t={localT} phase={2.0} />
      <HeritagePerson3D position={[2.2, 0, 0.5]} rotationY={-0.25} outfit="panjabi" shirtColor="#f5efe2" lowerColor="#475569" hat="tupi" action="idle" t={localT} phase={2.8} />

      {/* Slow Route Progress Track Bar */}
      <group position={[0, 2.65, -1.5]}>
        <mesh>
          <boxGeometry args={[4.8, 0.24, 0.16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[-2.4 + (4.8 * crawlPct) / 2, 0, 0.1]}>
          <boxGeometry args={[4.8 * crawlPct, 0.26, 0.12]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <mesh position={[-2.4 + 4.8 * crawlPct, 0.24, 0.14]}>
          <boxGeometry args={[0.38, 0.26, 0.2]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      </group>
      <mesh castShadow position={[0, 3.85, -1.7]}>
        <boxGeometry args={[4.5, 1.25, 0.16]} />
        <meshStandardMaterial map={routeSign} roughness={0.4} />
      </mesh>
    </group>
  );
};

/**
 * CUE 6 (0:50): 20-Year Strategic Transport Plan & JICA Survey — Beat 1: Dhaka 3D Elevated Map -> Beat 2: JICA & BD Engineers at Planning Table!
 */
export const JicaPlan20YrScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getDhakaMetroMapTexture('line6_plan'), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);

  if (localT < 4.6) {
    return (
      <group>
        <color attach="background" args={['#061224']} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[10, 18, 12]} intensity={1.5} color="#e0f2fe" />
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12.5, 12.5]} />
          <meshStandardMaterial map={mapTex} roughness={0.5} />
        </mesh>
        {/* Glowing Elevated Line 6 Marker Spine */}
        <mesh position={[-0.3, 0.22, -0.3]} rotation={[0, -0.22, 0]}>
          <boxGeometry args={[0.24, 0.35, 8.6]} />
          <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={0.85} />
        </mesh>
      </group>
    );
  }

  // Beat 2: BD & JICA Engineers Discussing Elevated Metro Model at Conference Table
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={22} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      <AhsanFlag3D era="bangladesh" position={[-3.4, 0, -3.5]} t={localT} poleHeight={5.6} scale={0.86} />
      <JapanFlag3D position={[3.4, 0, -3.5]} t={localT} poleHeight={5.6} scale={0.86} />

      <mesh castShadow receiveShadow position={[0, 0.9, 0.8]}>
        <boxGeometry args={[5.2, 0.2, 2.6]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.03, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 2.2]} />
        <meshStandardMaterial map={mapTex} roughness={0.5} />
      </mesh>
      {/* Scale Mini Viaduct & Train Model on Table */}
      <group position={[0, 1.05, 0.8]} scale={[0.14, 0.14, 0.14]}>
        <DhakaMetroTrain3D position={[0, 2.2, 0]} coaches={3} />
      </group>

      {/* Realistic Articulated BD & JICA Engineers Talking & Examining Plans */}
      <HeritagePerson3D position={[-2.1, 0, -0.6]} rotationY={0.45} outfit="suit" shirtColor="#1e293b" lowerColor="#0f172a" action="talk" t={localT} phase={0.2} />
      <HeritagePerson3D position={[0.0, 0, -0.8]} rotationY={0} outfit="sari" gender="female" shirtColor="#0f766e" lowerColor="#1d4ed8" action="work" t={localT} phase={0.9} />
      <HeritagePerson3D position={[2.1, 0, -0.6]} rotationY={-0.45} outfit="suit" shirtColor="#334155" lowerColor="#1e293b" action="talk" t={localT} phase={1.7} />
    </group>
  );
};

/**
 * CUE 7 (1:00): 2012 Approval & 2013 DMTCL Formation — Official Stamped Document + Metro Rail Bhaban Plaque & Scale Viaduct!
 */
export const DmtclApproval2012Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const docTex = useMemo(
    () =>
      getDocumentSheetTexture(
        'একনেক অনুমোদন · ডিসেম্বর ২০১২',
        'ঢাকা মেট্রোরেল (MRT-6)',
        'DMTCL প্রতিষ্ঠা · ৩ জুন ২০১৩',
        'অনুমোদিত',
        false
      ),
    []
  );
  const dmtclPlaque = useMemo(
    () =>
      getBanglaPlacardTexture(
        'ঢাকা মাস ট্রানজিট কোম্পানি লিমিটেড',
        'DMTCL · মেট্রো রেল ভবন · ২০১৩',
        '#064e3b',
        '#fef08a',
        '#34d399'
      ),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={24} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial map={floorTex} roughness={0.45} />
      </mesh>
      {/* DMTCL Office Wall + Nameplate Plaque */}
      <mesh receiveShadow position={[0, 4.2, -4.8]}>
        <boxGeometry args={[18, 8.4, 0.5]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0.4, 3.8, -4.4]}>
        <boxGeometry args={[4.6, 1.35, 0.16]} />
        <meshStandardMaterial map={dmtclPlaque} roughness={0.35} />
      </mesh>
      <AhsanFlag3D era="bangladesh" position={[-4.2, 0, -3.5]} t={localT} poleHeight={5.2} scale={0.8} />

      {/* Approval Desk Foreground with Stamped 2012 File */}
      <mesh castShadow receiveShadow position={[0, 0.9, 1.6]}>
        <boxGeometry args={[5.6, 0.22, 2.6]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.46} />
      </mesh>
      <mesh position={[-1.1, 1.05, 1.65]} rotation={[-Math.PI / 2, 0, 0.08]}>
        <planeGeometry args={[1.7, 2.15]} />
        <meshStandardMaterial map={docTex} roughness={0.5} />
      </mesh>
      {/* Mini Elevated Metro Scale Model on Display Beside Approval Doc */}
      <group position={[1.2, 1.05, 1.5]} scale={[0.13, 0.13, 0.13]} rotation={[0, localT * 0.4, 0]}>
        <MetroElevatedViaduct3D length={26} height={5.2} pierSpacing={12} showCatenary={false} />
        <DhakaMetroTrain3D position={[0, 5.9, 0]} coaches={3} />
      </group>
    </group>
  );
};

/**
 * CUE 8 (1:10): 26 June 2016 Uttara Diabari Depot Construction — Open Field, Cranes, Rebar Bays & Hard-Hat Workers!
 */
export const DiabariDepot2016Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, true), []);
  const depotSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        '২৬ জুন ২০১৬ · দিয়াবাড়ি ডিপো',
        'জাইকা ঋণ · মেট্রোরেলের নির্মাণ শুরু',
        '#064e3b',
        '#fde047',
        '#facc15'
      ),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={36} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      {/* Graded Sand & Concrete Depot Yard Pad */}
      <mesh receiveShadow position={[0, 0.05, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[42, 32]} />
        <meshStandardMaterial color="#a8977e" roughness={0.92} />
      </mesh>

      {/* Depot Maintenance Shed Skeleton Under Construction */}
      <group position={[0, 0.06, -7]}>
        {[-10, -5, 0, 5, 10].map((px, i) => (
          <group key={`ds-${i}`} position={[px, 0, 0]}>
            <mesh castShadow position={[0, 3.2, -3]}>
              <boxGeometry args={[0.5, 6.4, 0.5]} />
              <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.45} />
            </mesh>
            <mesh castShadow position={[0, 3.2, 3]}>
              <boxGeometry args={[0.5, 6.4, 0.5]} />
              <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.45} />
            </mesh>
            <mesh castShadow position={[0, 6.4, 0]}>
              <boxGeometry args={[0.35, 0.4, 6.6]} />
              <meshStandardMaterial color="#b45309" metalness={0.45} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      <TowerCrane3D position={[-12, 0.05, -6]} height={15} t={localT} rotationY={0.4} />
      <TowerCrane3D position={[12, 0.05, -8]} height={16} t={localT} rotationY={-1.3} />
      <CargoTruck3D position={[-6.5, 0.05, 5.2]} color="#f59e0b" scale={0.95} />

      <AhsanFlag3D era="bangladesh" position={[-4.5, 0.05, 8.2]} t={localT} poleHeight={6.2} />
      <JapanFlag3D position={[4.5, 0.05, 8.2]} t={localT} poleHeight={6.2} />

      {/* Realistic Hard-Hat Construction Workers */}
      <HeritagePerson3D position={[-1.5, 0.05, 5.5]} rotationY={0.6} outfit="worker" shirtColor="#f97316" lowerColor="#1e3a5f" hat="helmet" action="walk" t={localT} phase={0.3} />
      <HeritagePerson3D position={[1.8, 0.05, 4.8]} rotationY={-0.7} outfit="worker" shirtColor="#eab308" lowerColor="#1e293b" hat="helmet" action="work" t={localT} phase={1.2} />
      <HeritagePerson3D position={[4.2, 0.05, 3.5]} rotationY={-1.1} outfit="worker" shirtColor="#f97316" lowerColor="#1e3a5f" hat="helmet" action="talk" t={localT} phase={2.1} />

      <mesh castShadow position={[0, 5.6, -12.5]}>
        <boxGeometry args={[5.8, 1.6, 0.2]} />
        <meshStandardMaterial map={depotSign} roughness={0.42} />
      </mesh>
    </group>
  );
};

/**
 * CUE 9 (1:20): 2017–2022 Elevated Viaduct Construction at Farmgate — Giant Piers, Launching Gantry & Traffic Below!
 */
export const ViaductConstructionScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const conc = useMemo(() => getViaductConcreteTextures(4, 2), []);
  const hoistY = 9.2 - Math.min(1, localT / 7.0) * 1.8;

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={38} />
      <DhakaCityCorridor3D t={localT} denseTraffic showPedestrians={false} />
      {/* Completed Left Half of Viaduct + Bare Piers on Right Waiting for Precast Segment */}
      <group position={[-24, 0, 0]}>
        <MetroElevatedViaduct3D length={48} height={7.4} pierSpacing={12} showCatenary={false} />
      </group>
      {[12, 24].map((px, i) => (
        <group key={`bp-${i}`} position={[px, 0, 0]}>
          <mesh castShadow position={[0, 3.5, 0]}>
            <cylinderGeometry args={[0.92, 1.05, 7.0, 12]} />
            <meshStandardMaterial map={conc.map} roughness={0.82} />
          </mesh>
          <mesh castShadow position={[0, 6.6, 0]}>
            <boxGeometry args={[2.25, 0.85, 5.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Iconic Blue Overhead Launching Gantry Lowering Precast Box-Girder Segment! */}
      <group position={[6.5, 11.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[24, 1.15, 2.6]} />
          <meshStandardMaterial color="#0284c7" metalness={0.45} roughness={0.4} />
        </mesh>
        {[-9, 9].map((lx, i) => (
          <mesh key={`gl-${i}`} castShadow position={[lx, -2.0, 0]}>
            <boxGeometry args={[0.8, 3.8, 1.4]} />
            <meshStandardMaterial color="#eab308" metalness={0.4} roughness={0.45} />
          </mesh>
        ))}
      </group>
      {/* Segmental Box Girder Being Lowered Into Place */}
      <mesh castShadow position={[6.5, hoistY, 0]}>
        <boxGeometry args={[6.4, 1.25, 5.2]} />
        <meshStandardMaterial map={conc.map} roughness={0.78} />
      </mesh>
      <TowerCrane3D position={[-4.5, 0, -9.5]} height={16} t={localT} rotationY={-0.6} />

      {/* Engineers on Viaduct Deck Supervising Launch */}
      <HeritagePerson3D position={[-2.4, 8.05, 0.6]} rotationY={Math.PI / 2} outfit="worker" shirtColor="#f97316" lowerColor="#1e3a5f" hat="helmet" action="work" t={localT} />
      <HeritagePerson3D position={[-4.0, 8.05, -0.5]} rotationY={Math.PI / 2} outfit="worker" shirtColor="#eab308" lowerColor="#1e293b" hat="helmet" action="talk" t={localT} phase={1.1} />
    </group>
  );
};

/**
 * CUE 10 (1:30): Cost Rise 21,985 -> 33,472 Crore Taka (>1,000 Cr/km) Over Viaduct & Station!
 */
export const MetroCostRiseScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const p = Math.min(1, Math.max(0, (localT - 1.0) / 5.8));
  const curCrore = Math.round(21985 + p * (33472 - 21985));
  const costSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        `${toBn(curCrore)} কোটি টাকা`,
        '২১,৯৮৫ কোটি → ৩৩,৪৭২ কোটি · কিমি প্রতি >১,০০০ কোটি',
        '#1e1b4b',
        '#fde047',
        '#f59e0b'
      ),
    [Math.floor(curCrore / 500)]
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={localT} shadowRadius={34} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>
      {/* Viaduct & Station Silhouette Behind */}
      <group position={[0, 0, -14]}>
        <MetroElevatedViaduct3D length={80} height={6.8} />
        <MetroElevatedStation3D position={[0, 0, 0]} nameBn="ফার্মগেট" nameEn="FARMGATE" underConstruction />
      </group>

      {/* Animated Rising 3D Cost Columns */}
      <mesh castShadow position={[-1.7, 1.8, 1.4]}>
        <boxGeometry args={[1.55, 3.6, 1.55]} />
        <meshStandardMaterial color="#0284c7" roughness={0.35} />
      </mesh>
      <mesh castShadow position={[1.7, (3.6 + p * 1.8) / 2, 1.4]}>
        <boxGeometry args={[1.55, 3.6 + p * 1.8, 1.55]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.32} />
      </mesh>

      <mesh castShadow position={[0, 6.7, 0.5]}>
        <boxGeometry args={[5.0, 1.4, 0.18]} />
        <meshStandardMaterial map={costSign} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 11 (1:40): 24 Kawasaki-Mitsubishi 6-Coach Trainsets Lined Up at Diabari Depot — One Gliding Smoothly Forward!
 */
export const JapaneseTrainsDepotScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const trainSlide = -8.0 + localT * 1.9;
  const depotSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        '২৪টি জাপানি ট্রেন · ৬ কোচ',
        'কাওয়াসাকি–মিতসুবিশি · ২,০০০+ যাত্রী/ট্রেন',
        '#064e3b',
        '#fde047',
        '#34d399'
      ),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={38} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#8d96a2" roughness={0.86} />
      </mesh>

      {/* Parallel Steel Depot Stabling Tracks */}
      {[-5.2, 0, 5.2].map((tz, i) => (
        <group key={`dt-${i}`} position={[0, 0.04, tz]}>
          <mesh position={[0, 0, -0.55]}>
            <boxGeometry args={[80, 0.08, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.55]}>
            <boxGeometry args={[80, 0.08, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Three Parallel 6-Coach Dhaka Metro Trainsets (Center One Gliding Forward!) */}
      <DhakaMetroTrain3D position={[-4.0, 0.08, -5.2]} coaches={6} lightsOn />
      <DhakaMetroTrain3D position={[trainSlide, 0.08, 0]} coaches={6} lightsOn />
      <DhakaMetroTrain3D position={[-6.0, 0.08, 5.2]} coaches={6} />

      <JapanFlag3D position={[6.5, 0, -9.2]} t={localT} poleHeight={6.0} />
      <AhsanFlag3D era="bangladesh" position={[2.2, 0, -9.2]} t={localT} poleHeight={6.0} />

      {/* Realistic Inspecting Depot Engineers */}
      <HeritagePerson3D position={[4.5, 0, 2.8]} rotationY={-0.6} outfit="worker" shirtColor="#f97316" lowerColor="#1e3a5f" hat="helmet" action="work" t={localT} />
      <HeritagePerson3D position={[6.2, 0, 2.5]} rotationY={-0.8} outfit="suit" shirtColor="#1e293b" lowerColor="#0f172a" action="talk" t={localT} phase={1.2} />

      <mesh castShadow position={[0, 5.6, -10.5]}>
        <boxGeometry args={[5.6, 1.55, 0.18]} />
        <meshStandardMaterial map={depotSign} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 12 (1:50): 28 Dec 2022 First Departure at Uttara North — Ribbon Cutting, First Train Rolling Out & Cheering Commuters!
 */
export const Inauguration2022Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const trainX = -2.0 + Math.max(0, localT - 2.2) * 2.4;
  const stnSign = useMemo(() => getStationSignTexture('উত্তরা উত্তর · শুভ উদ্বোধন', '28 DEC 2022 · FIRST METRO'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={30} />
      {/* Elevated Station Platform Floor */}
      <mesh receiveShadow position={[0, 0, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
      </mesh>
      {/* Yellow Tactile Platform Safety Strip */}
      <mesh position={[0, 0.02, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 0.48]} />
        <meshStandardMaterial color="#facc15" roughness={0.5} />
      </mesh>
      {/* Station Canopy Roof Overhead */}
      <mesh position={[0, 6.2, 0]}>
        <boxGeometry args={[48, 0.4, 15]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 4.4, -4.8]}>
        <boxGeometry args={[7.2, 1.55, 0.18]} />
        <meshStandardMaterial map={stnSign} roughness={0.35} />
      </mesh>

      {/* First Green-White Metro Train Departing Along Track */}
      <DhakaMetroTrain3D position={[trainX, -0.45, -3.5]} coaches={6} lightsOn />

      {/* Festive Crimson Inauguration Ribbon Posts */}
      {[-1.8, 1.8].map((rx, i) => (
        <mesh key={`rp-${i}`} castShadow position={[rx, 0.65, 2.2]}>
          <cylinderGeometry args={[0.06, 0.08, 1.3, 10]} />
          <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 1.05, 2.2]}>
        <boxGeometry args={[3.5, 0.14, 0.04]} />
        <meshStandardMaterial color="#dc2626" roughness={0.45} />
      </mesh>

      <AhsanFlag3D era="bangladesh" position={[-5.2, 0, 1.2]} t={localT} poleHeight={4.6} scale={0.75} />
      <JapanFlag3D position={[5.2, 0, 1.2]} t={localT} poleHeight={4.6} scale={0.75} />

      {/* Happy Smiling Bangladeshi First-Day Passengers Waving & Talking */}
      <HeritagePerson3D position={[-2.6, 0, 0.4]} rotationY={0.3} outfit="sari" gender="female" shirtColor="#be123c" lowerColor="#006a4e" action="wave" t={localT} phase={0.1} />
      <HeritagePerson3D position={[-0.9, 0, 0.8]} rotationY={0.15} outfit="suit" shirtColor="#0f172a" lowerColor="#0f172a" action="talk" t={localT} phase={0.6} />
      <HeritagePerson3D position={[0.9, 0, 0.7]} rotationY={-0.15} outfit="panjabi" shirtColor="#f5efe2" lowerColor="#334155" hat="tupi" action="wave" t={localT} phase={1.3} />
      <HeritagePerson3D position={[2.6, 0, 0.5]} rotationY={-0.3} outfit="sari" gender="female" shirtColor="#9f1239" lowerColor="#1d4ed8" action="wave" t={localT} phase={2.1} />
    </group>
  );
};

/**
 * CUE 14 (2:10): Glowing 3D Dhaka MRT Line 6 Route Map — 16 Stations Illuminating as Miniature Train Races South!
 */
export const RouteMap16StationsScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getDhakaMetroMapTexture('line6_16'), []);
  const prog = Math.min(1, localT / 8.8);
  const mx = -1.35 + prog * 2.85;
  const mz = -4.2 + prog * 7.8;

  return (
    <group>
      <color attach="background" args={['#050f1e']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 18, 12]} intensity={1.4} color="#e0f2fe" />
      <pointLight position={[mx, 2.2, mz]} intensity={4.0} distance={14} color="#4ade80" />

      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13.0, 13.0]} />
        <meshStandardMaterial map={mapTex} roughness={0.48} />
      </mesh>
      {/* Glowing Miniature 3D Train Tracing Uttara North -> Motijheel */}
      <group position={[mx, 0.25, mz]} rotation={[0, -Math.PI / 2 + 0.34, 0]} scale={[0.14, 0.14, 0.14]}>
        <DhakaMetroTrain3D position={[0, 0, 0]} coaches={3} lightsOn />
      </group>
    </group>
  );
};

/**
 * CUE 15 (2:20): Inside Cool AC Metro Coach — Seated/Standing Realistic Commuters, City Whizzing Outside & 38 Min Display!
 */
export const AcCoachInteriorScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const stations = ['পল্লবী · PALLABI', 'মিরপুর ১০ · MIRPUR 10', 'ফার্মগেট · FARMGATE', 'মতিঝিল · MOTIJHEEL'];
  const stIdx = Math.min(3, Math.floor(localT / 2.5));
  const dispTex = useMemo(() => getCoachRouteDisplayTexture(stations[stIdx]), [stIdx]);
  const bldgTex = useMemo(() => getSkylineBuildingTexture('#cbd5e1'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={20} />

      {/* City Buildings Whizzing Swiftly Outside Left & Right Panoramic Windows */}
      {[-12, -4, 4, 12, 20].map((bx, i) => {
        const z = ((bx + localT * 11) % 36) - 18;
        return (
          <group key={`wb-${i}`}>
            <mesh position={[-8.5, 4.5, z]}>
              <boxGeometry args={[4.5, 11 + (i % 3) * 3, 5.2]} />
              <meshStandardMaterial map={bldgTex} roughness={0.8} />
            </mesh>
            <mesh position={[8.5, 4.2, -z]}>
              <boxGeometry args={[4.5, 10 + ((i + 1) % 3) * 3, 5.2]} />
              <meshStandardMaterial map={bldgTex} roughness={0.8} />
            </mesh>
          </group>
        );
      })}

      {/* Sleek AC Metro Coach Floor, Ceiling, Stainless Grab Poles & Longitudinal Benches */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.2, 22]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.42} />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <boxGeometry args={[5.4, 0.2, 22]} />
        <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={0.25} />
      </mesh>
      {/* Left & Right Longitudinal Stainless Metro Benches */}
      {[-2.1, 2.1].map((bx, i) => (
        <mesh key={`mb-${i}`} castShadow position={[bx, 0.45, 0]}>
          <boxGeometry args={[0.82, 0.48, 18]} />
          <meshStandardMaterial color="#006a4e" roughness={0.45} />
        </mesh>
      ))}
      {/* Side Stainless Grab Stanchions (keeping center aisle & route display 100% unobstructed!) */}
      {[-3.2, 0.5].map((pz, i) =>
        [-1.35, 1.35].map((px, j) => (
          <mesh key={`gp-${i}-${j}`} position={[px, 1.8, pz]}>
            <cylinderGeometry args={[0.04, 0.04, 3.6, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
          </mesh>
        ))
      )}

      {/* Realistic Seated & Standing Bangladeshi Metro Passengers */}
      <HeritagePerson3D position={[-1.95, 0.25, -2.5]} rotationY={Math.PI / 2} outfit="sari" gender="female" shirtColor="#be123c" lowerColor="#0f766e" action="sit" t={localT} phase={0.2} />
      <HeritagePerson3D position={[-1.95, 0.25, 0.4]} rotationY={Math.PI / 2} outfit="suit" shirtColor="#1e293b" lowerColor="#0f172a" action="sit" t={localT} phase={0.9} />
      <HeritagePerson3D position={[1.95, 0.25, -1.6]} rotationY={-Math.PI / 2} outfit="panjabi" shirtColor="#f5efe2" lowerColor="#334155" hat="tupi" action="sit" t={localT} phase={1.6} />
      <HeritagePerson3D position={[1.95, 0.25, 1.4]} rotationY={-Math.PI / 2} outfit="casual" shirtColor="#0284c7" lowerColor="#1e293b" action="sit" t={localT} phase={2.2} />
      <HeritagePerson3D position={[-0.65, 0, -0.8]} rotationY={0.3} outfit="casual" shirtColor="#0d9488" lowerColor="#1e293b" action="talk" t={localT} phase={0.5} />
      <HeritagePerson3D position={[0.7, 0, -2.8]} rotationY={-0.35} outfit="sari" gender="female" shirtColor="#7c3aed" lowerColor="#db2777" action="idle" t={localT} phase={1.3} />

      {/* Overhead Illuminated Digital Route & Fare Screen */}
      <mesh position={[0, 2.75, -5.8]}>
        <boxGeometry args={[4.2, 1.05, 0.12]} />
        <meshStandardMaterial map={dispTex} emissive="#22c55e" emissiveIntensity={0.22} />
      </mesh>
    </group>
  );
};

/**
 * CUE 16 (2:30): Crowded Mirpur-10 Platform — 10+ Realistic Commuters & Animated Platform Screen Doors Opening as Train Arrives!
 */
export const CrowdedPlatformScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const trainStopX = Math.min(0, -14.0 + localT * 4.5);
  const doorOpen = localT > 3.4 ? Math.min(0.65, (localT - 3.4) * 0.55) : 0;
  const crowdSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        'প্রতিদিন ৪.৫ লাখ+ যাত্রী · মোট ৩১ কোটি+',
        '১০ সেপ্টেম্বর ২০২৬ রেকর্ড ~৫ লাখ যাত্রী',
        '#064e3b',
        '#fde047',
        '#34d399'
      ),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={30} />
      {/* Elevated Platform Deck & Safety Strip */}
      <mesh receiveShadow position={[0, 0, 3.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[44, 11]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.02, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[44, 0.45]} />
        <meshStandardMaterial color="#facc15" roughness={0.48} />
      </mesh>

      {/* Glass Platform Screen Doors (PSDs) with Animated Sliding Leaves */}
      {[-4.5, 0, 4.5].map((dx, i) => (
        <group key={`psd-${i}`} position={[dx, 0.9, -2.0]}>
          <mesh position={[-1.45, 0, 0]}>
            <boxGeometry args={[1.35, 1.75, 0.1]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.55} roughness={0.15} />
          </mesh>
          <mesh position={[1.45, 0, 0]}>
            <boxGeometry args={[1.35, 1.75, 0.1]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.55} roughness={0.15} />
          </mesh>
          {/* Sliding Door Leaves */}
          <mesh position={[-0.45 - doorOpen, 0, 0.05]}>
            <boxGeometry args={[0.8, 1.65, 0.08]} />
            <meshStandardMaterial color="#006a4e" transparent opacity={0.78} />
          </mesh>
          <mesh position={[0.45 + doorOpen, 0, 0.05]}>
            <boxGeometry args={[0.8, 1.65, 0.08]} />
            <meshStandardMaterial color="#006a4e" transparent opacity={0.78} />
          </mesh>
        </group>
      ))}

      {/* Arriving 6-Coach Metro Train Behind Platform Screen Doors */}
      <DhakaMetroTrain3D position={[trainStopX, -0.45, -3.5]} coaches={6} lightsOn />

      {/* Bustling Crowd of 10 Realistic Articulated Bangladeshi Commuters */}
      {[
        [-3.8, 0.4, 'suit', '#1e293b', '#0f172a', 'male'],
        [-2.4, 1.2, 'sari', '#be123c', '#0f766e', 'female'],
        [-1.1, 0.2, 'panjabi', '#f5efe2', '#334155', 'male'],
        [0.1, 1.4, 'casual', '#2563eb', '#1e293b', 'male'],
        [1.2, 0.3, 'sari', '#7c3aed', '#1d4ed8', 'female'],
        [2.5, 1.1, 'suit', '#334155', '#0f172a', 'male'],
        [3.7, 0.5, 'casual', '#0d9488', '#1e293b', 'male'],
        [-2.9, 2.7, 'panjabi', '#dbeafe', '#334155', 'male'],
        [0.4, 2.8, 'sari', '#e11d48', '#006a4e', 'female'],
        [3.1, 2.6, 'casual', '#d97706', '#1e293b', 'male'],
      ].map(([px, pz, outf, sc, lc, gen], i) => (
        <HeritagePerson3D
          key={`cr-${i}`}
          position={[px as number, 0, (pz as number) - (doorOpen > 0.2 ? (localT - 3.4) * 0.28 : 0)]}
          rotationY={Math.PI}
          outfit={outf as any}
          gender={gen as any}
          shirtColor={sc as string}
          lowerColor={lc as string}
          action={doorOpen > 0.2 ? 'walk' : i % 3 === 0 ? 'talk' : 'idle'}
          t={localT}
          phase={i * 0.65}
        />
      ))}

      <mesh castShadow position={[0, 4.2, -4.4]}>
        <boxGeometry args={[4.8, 1.25, 0.16]} />
        <meshStandardMaterial map={crowdSign} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 17 (2:40): Motijheel Station Rush — Office Commuters Streaming Out Beneath Tall Bank-District Skyscrapers!
 */
export const MotijheelRushScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const bldgTex1 = useMemo(() => getSkylineBuildingTexture('#94a3b8'), []);
  const bldgTex2 = useMemo(() => getSkylineBuildingTexture('#cbd5e1'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={36} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      <MetroElevatedStation3D position={[0, 0, -6.5]} nameBn="মতিঝিল" nameEn="MOTIJHEEL · ~1 LAKH/DAY" />
      <MetroElevatedViaduct3D length={90} height={7.4} z={-6.5} />

      {/* Soaring Motijheel Bank-District Towers Behind Station */}
      {[
        [-14, 13, -24, 7, 26],
        [-4, 16, -27, 8, 32],
        [7, 14, -25, 7.5, 28],
        [17, 11.5, -22, 6.5, 23],
      ].map(([bx, by, bz, bw, bh], i) => (
        <mesh key={`mt-${i}`} castShadow position={[bx, by, bz]}>
          <boxGeometry args={[bw, bh, 7]} />
          <meshStandardMaterial map={i % 2 === 0 ? bldgTex1 : bldgTex2} roughness={0.72} />
        </mesh>
      ))}

      {/* Stream of Realistic Walking Office Commuters Pouring Out of Motijheel Station */}
      {[
        [-3.4, 2.2, 'suit', '#1e293b', 'male'],
        [-1.8, 3.8, 'sari', '#be123c', 'female'],
        [-0.3, 1.5, 'suit', '#0f172a', 'male'],
        [1.1, 4.2, 'casual', '#2563eb', 'male'],
        [2.6, 2.8, 'sari', '#0f766e', 'female'],
        [3.8, 5.0, 'panjabi', '#f5efe2', 'male'],
        [-2.2, 6.5, 'casual', '#0284c7', 'male'],
        [0.8, 6.8, 'suit', '#334155', 'male'],
      ].map(([px, pz, outf, sc, gen], i) => (
        <HeritagePerson3D
          key={`mcw-${i}`}
          position={[px as number, 0, ((pz as number) + localT * 1.1) % 10 + 0.5]}
          rotationY={0}
          outfit={outf as any}
          gender={gen as any}
          shirtColor={sc as string}
          lowerColor="#1e293b"
          action="walk"
          t={localT}
          phase={i * 0.8}
        />
      ))}
    </group>
  );
};

/**
 * CUE 18 (2:50): Warm Golden Evening Family Reunion Outside Station — Saving ~3,500 Crore Taka of Lost Time!
 */
export const EveningFamilySavingsScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const saveSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        'বছরে সাশ্রয় ~৩,৫০০ কোটি টাকা',
        'মানুষ ফিরে পাচ্ছে হারানো সময় ও পরিবার',
        '#064e3b',
        '#fef08a',
        '#facc15'
      ),
    []
  );
  const walkMeet = Math.min(1.6, localT * 0.35);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={28} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#b4a794" roughness={0.88} />
      </mesh>
      {/* Glowing Station Entrance Plaza Behind */}
      <group position={[0, 0, -14]}>
        <MetroElevatedStation3D position={[0, 0, 0]} nameBn="ফার্মগেট" nameEn="FARMGATE" lightsOn />
        <MetroElevatedViaduct3D length={80} height={7.4} />
      </group>
      <FacetedTree3D position={[-6.5, 0, -3.5]} scale={1.25} color="#3b7338" />
      <FacetedTree3D position={[6.5, 0, -3.5]} scale={1.25} color="#346b32" />

      {/* Warm Glowing Evening Streetlamps */}
      {[-4.8, 4.8].map((lx, i) => (
        <group key={`sl-${i}`} position={[lx, 0, -1.5]}>
          <mesh castShadow position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.07, 0.1, 4.8, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.6} />
          </mesh>
          <mesh position={[0, 4.8, 0]}>
            <sphereGeometry args={[0.26, 12, 12]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <pointLight position={[0, 4.5, 0]} intensity={2.4} distance={14} color="#fde68a" />
        </group>
      ))}

      {/* Commuter Returning Home Early Greeted Happily by Spouse & Waving Child! */}
      <HeritagePerson3D
        position={[-2.4 + walkMeet, 0, 1.4]}
        rotationY={Math.PI / 2 - 0.15}
        outfit="suit"
        shirtColor="#1e3a5f"
        lowerColor="#0f172a"
        action={walkMeet < 1.5 ? 'walk' : 'wave'}
        t={localT}
        phase={0.1}
      />
      <HeritagePerson3D
        position={[1.8 - walkMeet * 0.4, 0, 1.4]}
        rotationY={-Math.PI / 2 + 0.15}
        outfit="sari"
        gender="female"
        shirtColor="#be123c"
        lowerColor="#0f766e"
        action="wave"
        t={localT}
        phase={0.7}
      />
      {/* Happy Child Running/Waving Beside Mother */}
      <HeritagePerson3D
        position={[0.85 - walkMeet * 0.35, 0, 2.1]}
        rotationY={-Math.PI / 2 + 0.25}
        outfit="casual"
        shirtColor="#f59e0b"
        lowerColor="#1d4ed8"
        action="wave"
        scale={0.64}
        t={localT}
        phase={1.4}
      />

      <mesh castShadow position={[0, 4.4, -2.5]}>
        <boxGeometry args={[5.2, 1.45, 0.16]} />
        <meshStandardMaterial map={saveSign} roughness={0.38} />
      </mesh>
    </group>
  );
};

/**
 * CUE 19 (3:00): Stark Contrast — Non-Metro Dhaka Road Still Gridlocked While Distant Elevated Metro Glides Past!
 */
export const OutsideMetroJamScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const trainX = -26 + localT * 5.8;

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={38} />
      <DhakaCityCorridor3D t={localT} denseTraffic showPedestrians />
      {/* Distant Elevated Metro Line Gliding Smoothly Far Behind the Jammed Side Street */}
      <group position={[0, 0, -24]}>
        <MetroElevatedViaduct3D length={120} height={8.8} />
        <DhakaMetroTrain3D position={[trainX, 9.5, 0]} coaches={6} lightsOn />
      </group>
    </group>
  );
};

/**
 * CUE 20 (3:10): Kamalapur 1.16 km Extension (~85% Complete, Target July 2027) — Iconic Kamalapur Canopy + 3-Story Metro Construction!
 */
export const KamalapurExtensionScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const kamSign = useMemo(
    () =>
      getBanglaPlacardTexture(
        'কমলাপুর সম্প্রসারণ · কাজ ~৮৫% শেষ',
        '১.১৬ কিমি · যাত্রী চলাচলের লক্ষ্য জুলাই ২০২৭',
        '#7c2d12',
        '#fde047',
        '#f59e0b'
      ),
    []
  );
  const shellMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e5dfd3', roughness: 0.72, side: THREE.DoubleSide }), []);
  const ribMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 }), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={38} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#8f887d" roughness={0.92} />
      </mesh>

      {/* Iconic Kamalapur Railway Station Umbrella Roof Modules in Background */}
      <group position={[0, 0, -16]}>
        {[-9, -4.5, 0, 4.5, 9].map((ux, i) => (
          <KamalapurUmbrellaModule3D key={`ku-${i}`} position={[ux, 0, 0]} shellMat={shellMat} ribMat={ribMat} />
        ))}
      </group>

      {/* New 3-Story Elevated Kamalapur Metro Station (~85% Complete) in Foreground */}
      <MetroElevatedStation3D
        position={[0, 0, 0]}
        nameBn="কমলাপুর মেট্রো"
        nameEn="KAMALAPUR · TARGET JULY 2027"
        underConstruction
      />
      <MetroElevatedViaduct3D length={74} height={7.4} showCatenary={false} />
      <TowerCrane3D position={[-15, 0, 5.5]} height={16} t={localT} rotationY={0.5} />
      <TowerCrane3D position={[15, 0, -5.5]} height={15.5} t={localT} rotationY={-2.2} />

      {/* Realistic Construction Workers on Site */}
      <HeritagePerson3D position={[-4.5, 0, 8.2]} rotationY={0.5} outfit="worker" shirtColor="#f97316" lowerColor="#1e3a5f" hat="helmet" action="walk" t={localT} />
      <HeritagePerson3D position={[2.2, 0, 8.6]} rotationY={-0.6} outfit="worker" shirtColor="#eab308" lowerColor="#1e293b" hat="helmet" action="work" t={localT} phase={1.3} />

      <mesh castShadow position={[0, 12.2, 1.5]}>
        <boxGeometry args={[5.4, 1.45, 0.18]} />
        <meshStandardMaterial map={kamSign} roughness={0.4} />
      </mesh>
    </group>
  );
};

/**
 * CUE 21 (3:20): MRT Line 1 Underground Cutaway — Airport Plane & City Above, Sliced Earth Revealing Subterranean Tunnel & Cyan Metro Train!
 */
export const UndergroundMrt1Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const bldgTex = useMemo(() => getSkylineBuildingTexture('#cbd5e1'), []);
  const subX = -16 + localT * 3.6;
  const mrt1Sign = useMemo(
    () =>
      getBanglaPlacardTexture(
        'MRT Line 1 · দেশের প্রথম পাতাল মেট্রো',
        'বিমানবন্দর — কমলাপুর + পূর্বাচল · লক্ষ্য ২০৩৩',
        '#0c4a6e',
        '#fde047',
        '#38bdf8'
      ),
    []
  );

  return (
    <group>
      <color attach="background" args={['#091628']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 18, 14]} intensity={1.6} color="#e0f2fe" />
      <pointLight position={[subX + 6, -3.5, 2.5]} intensity={5.0} distance={18} color="#38bdf8" />

      {/* Above-Ground Surface Slab: Airport Plane + Dhaka Skyline */}
      <mesh receiveShadow position={[0, 0.2, -3.5]}>
        <boxGeometry args={[52, 0.6, 16]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      <Aircraft3D type="b787" position={[-8.5, 0.55, -4.5]} rotation={[0, 0.25, 0]} t={localT} scale={0.75} />
      {[
        [4, 4.5, -5.5, 4.2, 8.5],
        [9.5, 6.0, -6.5, 4.8, 11.5],
        [15, 4.0, -5.0, 4.0, 7.5],
      ].map(([bx, by, bz, bw, bh], i) => (
        <mesh key={`ub-${i}`} castShadow position={[bx, by, bz]}>
          <boxGeometry args={[bw, bh, 4.5]} />
          <meshStandardMaterial map={bldgTex} roughness={0.78} />
        </mesh>
      ))}

      {/* Sliced Earth Cross-Section Block Below Ground (y = 0 .. -9) */}
      <mesh position={[0, -4.5, -4.2]}>
        <boxGeometry args={[52, 9.0, 6.2]} />
        <meshStandardMaterial color="#443225" roughness={0.95} />
      </mesh>

      {/* Glowing Half-Cutaway Circular Concrete Bored Metro Tunnel! */}
      <mesh position={[0, -4.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[2.55, 2.55, 48, 24, 1, true, Math.PI, Math.PI]} />
        <meshStandardMaterial color="#94a3b8" side={THREE.DoubleSide} roughness={0.72} />
      </mesh>
      {/* Tunnel Floor Trackbed & Glowing Safety Strip */}
      <mesh position={[0, -5.9, 0]}>
        <boxGeometry args={[48, 0.35, 4.4]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
      <mesh position={[0, -4.2, -2.35]}>
        <boxGeometry args={[48, 0.14, 0.08]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* Sleek Cyan Subterranean MRT-1 Train Gliding Through Bored Tunnel */}
      <DhakaMetroTrain3D position={[subX, -5.65, 0]} coaches={5} lightsOn accentColor="#0284c7" scale={0.88} />

      <mesh position={[0, 4.9, 1.2]}>
        <boxGeometry args={[5.0, 1.35, 0.16]} />
        <meshStandardMaterial map={mrt1Sign} roughness={0.36} />
      </mesh>
    </group>
  );
};

/**
 * CUE 22 (3:30): MRT Line 5 North (2032) & South (Newly Approved) Crossing Line 6 at Mirpur-10 Interchange!
 */
export const Mrt5CrossMapScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getDhakaMetroMapTexture('line5_cross'), []);
  const pulse = 0.72 + Math.sin(localT * 4.2) * 0.28;

  return (
    <group>
      <color attach="background" args={['#061020']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 18, 12]} intensity={1.4} color="#fde68a" />
      <pointLight position={[-1.4, 2.5, -1.8]} intensity={4.5 * pulse} distance={14} color="#facc15" />

      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13.2, 13.2]} />
        <meshStandardMaterial map={mapTex} roughness={0.48} />
      </mesh>
      {/* Glowing Beacon Ring at Mirpur-10 Interchange */}
      <mesh position={[-1.35, 0.35, -1.95]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.12, 10, 28]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
    </group>
  );
};

/**
 * CUE 23 (3:40): Futuristic 6-Line Dhaka Metro Network (~129 km) — Glowing Transit Web Over Twilight Dhaka Skyline!
 */
export const SixLineNetworkScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getDhakaMetroMapTexture('network_6'), []);
  const glow = 0.75 + Math.sin(localT * 3.0) * 0.25;

  return (
    <group>
      <color attach="background" args={['#050b18']} />
      <fog attach="fog" args={['#050b18', 20, 68]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[12, 22, 14]} intensity={1.2} color="#93c5fd" />

      {/* Glowing 6-Line Dhaka Network Map Plane */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16.0, 16.0]} />
        <meshStandardMaterial map={mapTex} roughness={0.42} />
      </mesh>

      {/* Low-Poly Illuminated Dhaka City Blocks Rising Around the Transit Web */}
      {[
        [-5.2, 1.4, -3.5, 1.2, 2.8],
        [-3.5, 1.8, 2.5, 1.3, 3.6],
        [2.8, 2.2, 3.2, 1.4, 4.4],
        [4.8, 1.6, -2.5, 1.2, 3.2],
        [0.4, 2.5, 4.2, 1.5, 5.0],
        [-4.8, 1.2, 4.8, 1.1, 2.4],
      ].map(([bx, by, bz, bw, bh], i) => (
        <mesh key={`nb-${i}`} position={[bx, by, bz]}>
          <boxGeometry args={[bw, bh, bw]} />
          <meshStandardMaterial color="#1e293b" emissive="#38bdf8" emissiveIntensity={0.28 * glow} roughness={0.45} />
        </mesh>
      ))}

      {/* Glowing Light Pillars Rising From Major Interchange Hubs */}
      {[
        [-1.6, -2.4, '#22c55e'],
        [2.5, 4.9, '#38bdf8'],
        [-0.4, 1.1, '#f97316'],
        [1.1, -5.2, '#facc15'],
      ].map(([hx, hz, col], i) => (
        <mesh key={`hp-${i}`} position={[hx as number, 1.8, hz as number]}>
          <cylinderGeometry args={[0.14, 0.28, 3.6, 12]} />
          <meshBasicMaterial color={col as string} transparent opacity={0.68 * glow} />
        </mesh>
      ))}
    </group>
  );
};
