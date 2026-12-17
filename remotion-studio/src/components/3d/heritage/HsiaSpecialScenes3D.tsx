import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBrickTextures,
  getCheckeredFloorTexture,
  getGrassTexture,
  getPlasterTextures,
  getWoodTextures,
} from './heritageTextures';
import { getBanglaPlacardTexture } from './curzonTextures';
import {
  getBlueprintT3Texture,
  getChangiSketchTexture,
  getDhakaAirportMapTexture,
  getFidsBoardTexture,
  getGlassCurtainWallTextures,
  getJapanFlagTexture,
  getRunwayAsphaltTexture,
  getTerminalNameplateTexture,
  getWoodCeilingTextures,
  getWorldRouteMapTexture,
} from './hsiaTextures';
import { AhsanFlag3D } from './AhsanManzil3D';
import { DhakaRickshaw3D, StylizedPerson3D } from './CurzonHall3D';
import {
  Aircraft3D,
  BoardingBridge3D,
  Terminal3Building3D,
  TowerCrane3D,
} from './HsiaTerminal3D';
import {
  ERA_MOODS,
  FacetedTree3D,
  HeritageSkyAndLights,
  HorseCarriage3D,
  PalmTree3D,
} from './HeritageProps3D';

/**
 * Reusable Masked Worker / Uniformed Person with optional face mask & safety helmet.
 */
const AirportPerson3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  shirtColor: string;
  pantsColor?: string;
  walkPhase?: number;
  helmetColor?: string;
  masked?: boolean;
  suitcase?: boolean;
  scale?: number;
}> = ({
  position,
  rotationY = 0,
  shirtColor,
  pantsColor = '#1e293b',
  walkPhase = 0,
  helmetColor,
  masked = false,
  suitcase = false,
  scale = 1,
}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    <StylizedPerson3D
      position={[0, 0, 0]}
      shirtColor={shirtColor}
      pantsColor={pantsColor}
      walkPhase={walkPhase}
    />
    {helmetColor && (
      <mesh castShadow position={[0, 1.73, 0]}>
        <sphereGeometry args={[0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={helmetColor} roughness={0.38} />
      </mesh>
    )}
    {masked && (
      <mesh position={[0, 1.54, 0.145]}>
        <boxGeometry args={[0.17, 0.085, 0.04]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.6} />
      </mesh>
    )}
    {suitcase && (
      <mesh castShadow position={[0.32, 0.34, 0.06]}>
        <boxGeometry args={[0.24, 0.56, 0.4]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
    )}
  </group>
);

/**
 * CUE 3 (0:20): 1941 Tejgaon British WWII Military Airfield — Dirt Runway, Hangar, Union Jack & Propeller Plane!
 */
export const Tejgaon1941Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, true), []);
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={28} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial map={grassTex} roughness={0.96} />
      </mesh>
      {/* Laterite mud/dirt wartime airstrip */}
      <mesh receiveShadow position={[0, 0.01, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[130, 8.5]} />
        <meshStandardMaterial color="#8d7254" roughness={0.96} />
      </mesh>

      {/* Corrugated-iron WWII Military Hangar */}
      <group position={[-8.5, 0, -9.5]}>
        <mesh castShadow receiveShadow position={[0, 2.1, 0]}>
          <boxGeometry args={[12.5, 4.2, 8.5]} />
          <meshStandardMaterial color="#575b50" metalness={0.35} roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, 4.4, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[4.4, 4.4, 12.6, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#484d42" metalness={0.4} roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.9, 4.28]}>
          <boxGeometry args={[7.8, 3.6, 0.12]} />
          <meshStandardMaterial color="#1e221b" roughness={0.9} />
        </mesh>
      </group>

      {/* Sandbag revetments */}
      {[-3.5, -2.2, -0.9].map((sx, i) => (
        <mesh key={`sb-${i}`} castShadow position={[sx, 0.38, -4.8]}>
          <boxGeometry args={[1.15, 0.76, 0.9]} />
          <meshStandardMaterial color="#a89474" roughness={0.95} />
        </mesh>
      ))}

      {/* British Union Jack Flag */}
      <AhsanFlag3D era="british" position={[5.8, 0, -7.2]} t={localT} poleHeight={7.2} />

      {/* 1941 Propeller Fighter/Transport taxiing along dirt strip */}
      <Aircraft3D
        type="ww2_prop"
        position={[-6.0 + localT * 1.15, 0, 0.8]}
        rotation={[0, -0.06, 0]}
        t={localT}
        scale={1.15}
      />

      {/* British Soldiers on Patrol */}
      <StylizedPerson3D position={[3.2, 0, -3.5]} shirtColor="#6b6848" pantsColor="#575438" hat="colonial" scale={1.06} />
      <StylizedPerson3D position={[4.5, 0, -3.2]} shirtColor="#6b6848" pantsColor="#575438" hat="colonial" walkPhase={localT * 4} scale={1.05} />

      {/* Drifting dust puffs behind propeller wash */}
      {[0, 1, 2, 3].map((i) => {
        const dx = -10.5 + localT * 1.45 - i * 1.4;
        const dy = 0.55 + ((localT + i * 0.4) % 1.2) * 0.5;
        return (
          <mesh key={`dust-${i}`} position={[dx, dy, 2.2 + Math.sin(i) * 0.6]}>
            <sphereGeometry args={[0.75 + i * 0.16, 10, 8]} />
            <meshBasicMaterial color="#c4ab89" transparent opacity={0.34} />
          </mesh>
        );
      })}
      <FacetedTree3D position={[14, 0, -10]} scale={1.6} color="#48683a" />
    </group>
  );
};

/**
 * CUE 4 (0:30): 1947 Partition — Tejgaon Becomes East Bengal's First Civil Airport (DC-3 + Pakistan Flag + Rickshaw & Horse Carriage).
 */
export const Tejgaon1947Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, false), []);
  const brickTex = useMemo(() => getBrickTextures('fresh', 3, 2), []);
  const signTex = useMemo(
    () => getBanglaPlacardTexture('তেজগাঁও বিমানবন্দর · ১৯৪৭', 'DACCA CIVIL AIRPORT', '#f7f1e3', '#1e1b18', '#065f46'),
    []
  );

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.pakistan_era} t={localT} shadowRadius={28} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      {/* Paved apron & short runway */}
      <mesh receiveShadow position={[0, 0.01, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 14]} />
        <meshStandardMaterial color="#6b7280" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 13.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 4.6]} />
        <meshStandardMaterial color="#9e876e" roughness={0.92} />
      </mesh>

      {/* Modest 1947 Tejgaon Civil Terminal Building */}
      <group position={[-8.5, 0, 4.5]}>
        <mesh castShadow receiveShadow position={[0, 2.1, 0]}>
          <boxGeometry args={[11.5, 4.2, 5.2]} />
          <meshStandardMaterial map={brickTex.map} bumpMap={brickTex.bumpMap} bumpScale={0.04} roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, 4.35, 0]}>
          <boxGeometry args={[12.2, 0.35, 5.8]} />
          <meshStandardMaterial color="#e5dfd5" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.3, -2.66]} rotation={[0, Math.PI, 0]}>
          <boxGeometry args={[4.8, 1.0, 0.1]} />
          <meshStandardMaterial map={signTex} roughness={0.5} />
        </mesh>
        <AhsanFlag3D era="pakistan" position={[6.8, 0, 0.5]} t={localT} poleHeight={6.8} />
      </group>

      {/* DC-3 Propeller Airliner Parked on Apron + Mobile Boarding Stairs */}
      <Aircraft3D
        type="dc3"
        position={[3.8, 0, -5.5]}
        rotation={[0, 0.38, 0]}
        t={localT}
        scale={1.08}
      />
      {/* Mobile boarding stairs & disembarking passengers */}
      <group position={[1.2, 0, -3.5]} rotation={[0, 0.38, 0]}>
        {[0, 1, 2, 3].map((st) => (
          <mesh key={`st-${st}`} castShadow position={[0, 0.28 + st * 0.28, -st * 0.35]}>
            <boxGeometry args={[0.9, 0.26, 0.4]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
        ))}
      </group>
      <AirportPerson3D position={[0.6, 0, -1.5]} shirtColor="#f8fafc" pantsColor="#475569" walkPhase={localT * 4} suitcase />
      <AirportPerson3D position={[-1.0, 0, 0.2]} shirtColor="#e5dfd3" pantsColor="#334155" walkPhase={localT * 4 + 1.5} />

      {/* 1947 Dhaka Transport: Horse Carriage & Cycle Rickshaw */}
      <HorseCarriage3D position={[-9.5 + localT * 1.4, 0, 13.8]} t={localT} scale={1.1} />
      <DhakaRickshaw3D position={[7.5 - localT * 1.1, 0, 13.2]} rotationY={Math.PI} hoodColor="#065f46" scale={1.05} />
      <PalmTree3D position={[14, 0, 5]} height={6.8} t={localT} seed={2} />
    </group>
  );
};

/**
 * CUE 5 (0:40): Two-Beat 1960s Relocation: Dhaka Map Pin Slides Tejgaon -> Kurmitola, Then Cut to French Engineers Surveying Green Fields!
 */
export const KurmitolaSurvey1960sScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getDhakaAirportMapTexture(), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);
  const grassTex = useMemo(() => getGrassTexture(22, 22, false), []);

  if (localT < 4.5) {
    const slide = Math.min(1, localT / 3.8);
    const pinZ = 2.0 - slide * 4.2;
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={18} />
        <mesh receiveShadow position={[0, -0.3, 0]}>
          <boxGeometry args={[20, 0.6, 20]} />
          <meshStandardMaterial map={woodTex.map} roughness={0.75} />
        </mesh>
        <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10.5, 10.5]} />
          <meshStandardMaterial map={mapTex} roughness={0.62} />
        </mesh>
        {/* Sliding 3D Aviation Pin from Tejgaon -> Kurmitola */}
        <group position={[0.0, 0.08 + Math.sin(slide * Math.PI) * 1.2, pinZ]}>
          <mesh castShadow position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.07, 0.04, 1.5, 10]} />
            <meshStandardMaterial color="#facc15" metalness={0.55} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, 1.6, 0]}>
            <sphereGeometry args={[0.38, 16, 14]} />
            <meshStandardMaterial color="#dc2626" roughness={0.35} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={28} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      {/* Survey Tripod Theodolite */}
      <group position={[0, 0, 0]}>
        {[0, 2.09, 4.18].map((a, i) => (
          <mesh key={`leg-${i}`} castShadow position={[Math.cos(a) * 0.35, 0.72, Math.sin(a) * 0.35]} rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}>
            <cylinderGeometry args={[0.03, 0.025, 1.55, 6]} />
            <meshStandardMaterial color="#d97706" roughness={0.55} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 1.58, 0]}>
          <boxGeometry args={[0.34, 0.28, 0.42]} />
          <meshStandardMaterial color="#eab308" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[0, 1.64, -0.26]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.45, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} />
        </mesh>
      </group>
      {/* Red-and-white surveyor range poles across the future runway field */}
      {[-6, -2, 4, 8].map((px, i) => (
        <mesh key={`rp-${i}`} castShadow position={[px, 1.0, -7 - i * 2]}>
          <cylinderGeometry args={[0.05, 0.05, 2.0, 8]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#ef4444' : '#f8fafc'} />
        </mesh>
      ))}
      {/* French & Bengali Engineers with blueprints */}
      <AirportPerson3D position={[-0.95, 0, 0.45]} rotationY={0.4} shirtColor="#f8fafc" pantsColor="#334155" helmetColor="#f8fafc" />
      <AirportPerson3D position={[1.1, 0, 0.6]} rotationY={-0.6} shirtColor="#93c5fd" pantsColor="#1e293b" />
      <AirportPerson3D position={[3.2, 0, -2.5]} rotationY={0.2} shirtColor="#e2e8f0" pantsColor="#475569" walkPhase={localT * 3} />
      <PalmTree3D position={[-11, 0, -10]} height={7.2} t={localT} seed={4} />
      <FacetedTree3D position={[12, 0, -12]} scale={1.7} />
    </group>
  );
};

/**
 * CUE 6 (0:50): 1980 Opening — Dhaka International Airport at Kurmitola with Boeing 707 & Bangladesh Flag!
 */
export const Kurmitola1980Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(18, 18, false), []);
  const signTex = useMemo(() => getTerminalNameplateTexture('dhaka_1980'), []);
  const runwayTex = useMemo(() => getRunwayAsphaltTexture(4, 1), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={32} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, 0.01, -14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 26]} />
        <meshStandardMaterial map={runwayTex} roughness={0.86} />
      </mesh>

      {/* 1980 Terminal 1 Building & ATC Tower */}
      <group position={[0, 0, 4]}>
        <mesh castShadow receiveShadow position={[0, 3.2, 0]}>
          <boxGeometry args={[28, 6.4, 9.5]} />
          <meshStandardMaterial color="#e5dfd5" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 6.65, 0]}>
          <boxGeometry args={[29.4, 0.7, 11.2]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.7} />
        </mesh>
        <mesh position={[0, 3.2, -4.8]}>
          <boxGeometry args={[24, 3.4, 0.14]} />
          <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.4} />
        </mesh>
        <mesh castShadow position={[0, 5.4, -4.9]} rotation={[0, Math.PI, 0]}>
          <boxGeometry args={[9.4, 1.9, 0.16]} />
          <meshStandardMaterial map={signTex} roughness={0.45} />
        </mesh>
        {/* ATC Tower */}
        <mesh castShadow position={[17, 7.5, -1]}>
          <cylinderGeometry args={[1.25, 1.7, 15, 16]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[17, 15.8, -1]}>
          <cylinderGeometry args={[2.3, 1.45, 2.0, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.5} />
        </mesh>
      </group>

      {/* Bangladesh Flag */}
      <AhsanFlag3D era="bangladesh" position={[-15.5, 0, -3.5]} t={localT} poleHeight={8.5} />

      {/* Boeing 707 4-Engine Jetliner */}
      <Aircraft3D
        type="b707"
        position={[-4 + localT * 1.1, 0, -14.5]}
        rotation={[0, -0.25, 0]}
        t={localT}
        scale={0.92}
      />

      {/* Inaugural Crowd Celebrating */}
      {[-8, -5.5, -3, -0.5, 2, 4.5, 7].map((px, i) => (
        <AirportPerson3D
          key={`c80-${i}`}
          position={[px, 0, -3.2 + (i % 2) * 0.7]}
          rotationY={Math.PI}
          shirtColor={['#f8fafc', '#16a34a', '#dc2626', '#2563eb'][i % 4]}
          walkPhase={localT * 3 + i}
        />
      ))}
    </group>
  );
};

/**
 * CUE 7 (1:00): 1983–2010 Nameplate Morph Close-Up: Zia International -> Hazrat Shahjalal International!
 */
export const NameplateChangeScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const ziaTex = useMemo(() => getTerminalNameplateTexture('zia_1983'), []);
  const hsiaTex = useMemo(() => getTerminalNameplateTexture('shahjalal_2010'), []);
  const glassTex = useMemo(() => getGlassCurtainWallTextures('day', 4, 2), []);

  // Flip board cleanly between t=4.2s and t=5.4s
  const flipP = Math.max(0, Math.min(1, (localT - 4.0) / 1.2));
  const flipAngle = flipP * Math.PI;

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={24} />
      {/* Terminal Fascia Backdrop */}
      <mesh receiveShadow position={[0, 4.2, -3]}>
        <boxGeometry args={[28, 9, 2]} />
        <meshStandardMaterial map={glassTex.map} roughness={0.22} metalness={0.45} />
      </mesh>
      <mesh castShadow position={[0, 8.9, -2.2]}>
        <boxGeometry args={[29, 0.8, 3.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
      </mesh>

      {/* Architectural Rotating Nameplate Board */}
      <group position={[0, 4.6, 0.5]} rotation={[flipAngle, 0, 0]}>
        <mesh castShadow position={[0, 0, 0.12]}>
          <boxGeometry args={[9.8, 3.1, 0.18]} />
          <meshStandardMaterial map={ziaTex} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[0, 0, -0.12]} rotation={[Math.PI, 0, 0]}>
          <boxGeometry args={[9.8, 3.1, 0.18]} />
          <meshStandardMaterial map={hsiaTex} roughness={0.35} />
        </mesh>
      </group>

      {/* Jet flying gracefully behind in the sky */}
      <Aircraft3D
        type="b787"
        position={[-16 + localT * 3.4, 11.5 + localT * 0.65, -24]}
        rotation={[0, 0.15, 0.18]}
        t={localT}
        scale={0.55}
        gearDown={false}
      />
      <AhsanFlag3D era="bangladesh" position={[7.2, 0, -1.2]} t={localT} poleHeight={8.5} />
    </group>
  );
};

/**
 * CUE 8 (1:10): Pre-T3 Overcrowded Terminal 1/2 Interior — Long Lines, Stacked Suitcases & Delayed FIDS!
 */
export const OldTerminalCrowdScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const fidsTex = useMemo(() => getFidsBoardTexture('crowded'), []);
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={20} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 34]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} />
      </mesh>
      {/* Low cramped ceiling & concrete pillars */}
      <mesh position={[0, 6.2, -2]}>
        <boxGeometry args={[34, 0.5, 34]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {[-7, 7].map((px, i) => (
        <mesh key={`op-${i}`} castShadow position={[px, 3.1, -3]}>
          <boxGeometry args={[0.9, 6.2, 0.9]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.75} />
        </mesh>
      ))}
      {/* Back Check-in Desks & Delayed FIDS Board */}
      <mesh castShadow position={[0, 0.65, -8.5]}>
        <boxGeometry args={[14, 1.3, 1.4]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      <mesh position={[0, 4.1, -9.0]}>
        <boxGeometry args={[5.4, 2.2, 0.16]} />
        <meshStandardMaterial map={fidsTex} roughness={0.35} />
      </mesh>

      {/* Dense Winding Queue Lines & Luggage Piles */}
      {[-3.2, 0, 3.2].map((qx, qi) => (
        <group key={`ql-${qi}`}>
          {[0, 1, 2, 3, 4, 5].map((pi) => (
            <AirportPerson3D
              key={`qp-${qi}-${pi}`}
              position={[qx + Math.sin(pi) * 0.18, 0, -6.2 + pi * 1.65]}
              rotationY={Math.PI}
              shirtColor={['#2563eb', '#dc2626', '#f8fafc', '#0f766e', '#eab308', '#64748b'][(qi + pi) % 6]}
              walkPhase={localT * 1.2 + pi}
              suitcase
            />
          ))}
        </group>
      ))}
    </group>
  );
};

/**
 * CUE 9 (1:20): Eid Baggage Wait — Tired Expat Family Waiting by Baggage Carousel, Sleeping Child, Advancing Clock!
 */
export const EidBaggageWaitScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const plasterTex = useMemo(() => getPlasterTextures('interior', 3, 2), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={localT} shadowRadius={18} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={floorTex} roughness={0.55} />
      </mesh>
      {/* Back arrivals wall & ticking wall clock */}
      <mesh receiveShadow position={[0, 3.5, -7.5]}>
        <boxGeometry args={[28, 7, 0.4]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.8} />
      </mesh>
      <group position={[0, 4.8, -7.2]}>
        <mesh>
          <cylinderGeometry args={[0.95, 0.95, 0.12, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.08]} rotation={[0, 0, -localT * 1.2]}>
          <boxGeometry args={[0.07, 0.72, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0, 0.09]} rotation={[0, 0, -localT * 0.15]}>
          <boxGeometry args={[0.09, 0.48, 0.04]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>

      {/* Baggage Carousel Belt */}
      <group position={[-2.2, 0, -1.5]}>
        <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[9.5, 0.7, 3.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[9.0, 0.08, 3.0]} />
          <meshStandardMaterial color="#334155" roughness={0.75} />
        </mesh>
        {/* Sparse moving suitcases */}
        {[-3.0, 1.5].map((bx, i) => {
          const sx = ((bx + localT * 0.8 + 4.5) % 9) - 4.5;
          return (
            <mesh key={`bag-${i}`} castShadow position={[sx, 1.0, i === 0 ? 0.8 : -0.8]}>
              <boxGeometry args={[0.7, 0.48, 0.52]} />
              <meshStandardMaterial color={i === 0 ? '#dc2626' : '#0284c7'} roughness={0.55} />
            </mesh>
          );
        })}
      </group>

      {/* Waiting Expat Family on Bench + Sleeping Child */}
      <group position={[3.8, 0, 2.2]}>
        <mesh castShadow position={[0, 0.42, 0]}>
          <boxGeometry args={[3.4, 0.14, 0.9]} />
          <meshStandardMaterial color="#475569" roughness={0.6} />
        </mesh>
        <AirportPerson3D position={[-0.9, 0.45, 0]} shirtColor="#0f766e" pantsColor="#1e293b" />
        <AirportPerson3D position={[0.1, 0.45, 0]} shirtColor="#be185d" pantsColor="#831843" />
        {/* Sleeping child lying curled on bench */}
        <mesh castShadow position={[1.0, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.18, 0.18, 0.95, 10]} />
          <meshStandardMaterial color="#fde047" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 10 (1:30): 2016–17 Project Approval — Blueprint Table & Rotating 3D Scale Model of Terminal 3!
 */
export const BlueprintT3Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const bpTex = useMemo(() => getBlueprintT3Texture(), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={16} />
      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[16, 0.7, 14]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.65} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.2, 9.2]} />
        <meshStandardMaterial map={bpTex} roughness={0.45} />
      </mesh>

      {/* Slowly Rotating Miniature 3D Terminal 3 Architectural Scale Model */}
      <group position={[0, 0.12, 0]} rotation={[0, localT * 0.45, 0]} scale={[0.11, 0.11, 0.11]}>
        <Terminal3Building3D
          t={localT}
          glassMode="day"
          showBridges
          aircraftCount={2}
          showSignboard={false}
          showRunway={false}
          skylineDensity={0}
          mood={ERA_MOODS.present_bright}
        />
      </group>
    </group>
  );
};

/**
 * CUE 11 (1:40): Architect Rohani Baharin's Office + JICA Loan — Japanese Flag, Changi-Style Roof Sketch & Glass Model!
 */
export const DesignOfficeRohaniScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const sketchTex = useMemo(() => getChangiSketchTexture(), []);
  const jpFlagTex = useMemo(() => getJapanFlagTexture(), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={18} />
      {/* Studio floor & sunny back window wall */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.6, -5.2]}>
        <boxGeometry args={[18, 7.2, 0.2]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>
      {/* Framed Changi-Inspired Canopy Sketch on Wall */}
      <mesh castShadow position={[0, 3.05, -4.9]}>
        <boxGeometry args={[5.4, 3.4, 0.12]} />
        <meshStandardMaterial map={sketchTex} roughness={0.42} />
      </mesh>

      {/* Architect Work Desk */}
      <mesh castShadow receiveShadow position={[0, 1.0, 0]}>
        <boxGeometry args={[6.5, 0.22, 3.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
      </mesh>
      {/* Japanese Flag Stand (JICA Loan) */}
      <group position={[-2.3, 1.12, 0.8]}>
        <mesh castShadow position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.3, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} />
        </mesh>
        <mesh castShadow position={[0.45, 1.0, 0]}>
          <boxGeometry args={[0.85, 0.55, 0.03]} />
          <meshStandardMaterial map={jpFlagTex} roughness={0.5} />
        </mesh>
      </group>

      {/* Glowing Glass Terminal 3 Maquette on Table */}
      <group position={[0.6, 1.25, 0]} rotation={[0, -0.35 + localT * 0.2, 0]} scale={[0.08, 0.08, 0.08]}>
        <Terminal3Building3D
          t={localT}
          glassMode="evening"
          showBridges
          aircraftCount={1}
          showSignboard={false}
          showRunway={false}
          skylineDensity={0}
          mood={ERA_MOODS.present_bright}
        />
      </group>
    </group>
  );
};

/**
 * CUE 12 (1:50): 28 Dec 2019 Foundation Stone Ceremony — Mitsubishi, Fujita & Samsung Cranes Rising!
 */
export const Foundation2019Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const stoneTex = useMemo(
    () => getBanglaPlacardTexture('ভিত্তিপ্রস্তর · ২৮ ডিসেম্বর ২০১৯', 'মিতসুবিশি · ফুজিতা · স্যামসাং কনসোর্টিয়াম', '#1e293b', '#fde047', '#f59e0b'),
    []
  );
  const grassTex = useMemo(() => getGrassTexture(18, 18, true), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={32} />
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      {/* Cleared earthworks construction pad */}
      <mesh receiveShadow position={[0, 0.02, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 44]} />
        <meshStandardMaterial color="#a68d6f" roughness={0.95} />
      </mesh>

      {/* Ceremonial Foundation Stone Plaque */}
      <group position={[0, 0, 6]}>
        <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[6.4, 0.7, 3.2]} />
          <meshStandardMaterial color="#991b1b" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[0, 1.8, -0.4]}>
          <boxGeometry args={[4.4, 2.2, 0.5]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.85, -0.1]}>
          <boxGeometry args={[4.0, 1.8, 0.08]} />
          <meshStandardMaterial map={stoneTex} roughness={0.4} />
        </mesh>
      </group>

      {/* Row of Towering Yellow Tower Cranes Behind */}
      <TowerCrane3D position={[-14, 0, -12]} rotationY={0.4} height={17} t={localT} />
      <TowerCrane3D position={[0, 0, -18]} rotationY={-0.3} height={20} t={localT + 1.2} />
      <TowerCrane3D position={[15, 0, -10]} rotationY={-0.7} height={16} t={localT + 2.4} />

      {/* Engineers & Dignitaries */}
      <AirportPerson3D position={[-2.6, 0, 8.8]} rotationY={Math.PI} shirtColor="#1e293b" helmetColor="#ffffff" />
      <AirportPerson3D position={[2.6, 0, 8.8]} rotationY={Math.PI} shirtColor="#f8fafc" helmetColor="#facc15" />
    </group>
  );
};

/**
 * CUE 13 (2:00): 2020–21 Pandemic Construction — Exposed Steel Trusses, Glass Panels & Masked Workers!
 */
export const PandemicConstructionScene3D: React.FC<{ localT: number; p: number }> = ({ localT, p }) => (
  <group>
    <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={localT} shadowRadius={34} />
    <Terminal3Building3D
      t={localT}
      glassMode="day"
      buildProgress={0.48 + p * 0.35}
      showScaffolding
      flagEra="bangladesh"
      showBridges={false}
      aircraftCount={0}
      showSignboard={false}
      skylineDensity={0.5}
      mood={ERA_MOODS.construction_day}
    />
    <TowerCrane3D position={[-16, 0, 14]} rotationY={0.6} height={18} t={localT} />
    <TowerCrane3D position={[16, 0, 14]} rotationY={-0.8} height={19} t={localT + 1.5} />

    {/* Masked Construction Workers in Safety Vests & Hardhats */}
    {[-6, -3, 0, 3, 6, 9].map((wx, i) => (
      <AirportPerson3D
        key={`mw-${i}`}
        position={[wx, 0, 13.5 + (i % 2) * 1.4]}
        rotationY={Math.PI * 0.15}
        shirtColor={i % 2 === 0 ? '#f97316' : '#eab308'}
        helmetColor="#facc15"
        masked
        walkPhase={localT * 3.5 + i}
      />
    ))}
  </group>
);

/**
 * CUE 15 (2:20): Inside Terminal 3 — 127 Check-In Counters, 129 Passport Gates, 16 Baggage Belts & Boarding Bridges!
 */
export const Terminal3ConcourseInterior3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const woodCeilTex = useMemo(() => getWoodCeilingTextures(6, 4), []);
  const glassTex = useMemo(() => getGlassCurtainWallTextures('day', 6, 2), []);
  const fidsTex = useMemo(() => getFidsBoardTexture('victory_first'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={28} />
      {/* Gleaming Marble/Granite Terminal Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.28} metalness={0.12} />
      </mesh>
      {/* Soaring Warm Timber-Slat Skylight Atrium Ceiling */}
      <mesh position={[0, 11.2, -2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 44]} />
        <meshStandardMaterial map={woodCeilTex.map} roughness={0.55} />
      </mesh>
      {/* Glowing Skylight Rib Strips */}
      {[-10, 0, 10].map((sx, i) => (
        <mesh key={`skl-${i}`} position={[sx, 11.05, -2]}>
          <boxGeometry args={[2.4, 0.14, 40]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.75} />
        </mesh>
      ))}
      {/* Towering Steel Tree Columns */}
      {[-11, 11].map((cx) =>
        [-10, 2].map((cz) => (
          <mesh key={`col-${cx}-${cz}`} castShadow position={[cx, 5.5, cz]}>
            <cylinderGeometry args={[0.35, 0.48, 11, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.45} roughness={0.35} />
          </mesh>
        ))
      )}
      {/* Far Floor-to-Ceiling Airside Glass Wall */}
      <mesh position={[0, 5.5, -18]}>
        <boxGeometry args={[44, 11, 0.2]} />
        <meshStandardMaterial map={glassTex.map} transparent opacity={0.48} roughness={0.15} />
      </mesh>
      {/* Parked Biman 787 & Boarding Bridges visible right through the glass! */}
      <BoardingBridge3D position={[-6, 0, -18.5]} length={6} />
      <BoardingBridge3D position={[6, 0, -18.5]} length={6} />
      <Aircraft3D type="b787" position={[0, 0, -29]} rotation={[0, 0, 0]} t={localT} scale={0.78} />

      {/* Rows of Sleek Check-in Counter Islands */}
      {[-5.5, 5.5].map((ix, ii) => (
        <group key={`isl-${ii}`} position={[ix, 0, -4]}>
          <mesh castShadow receiveShadow position={[0, 0.65, 0]}>
            <boxGeometry args={[3.2, 1.3, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.36, 0]}>
            <boxGeometry args={[3.35, 0.14, 14.2]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          {[-4.5, -1.5, 1.5, 4.5].map((dz, di) => (
            <mesh key={`mon-${di}`} position={[0, 1.85, dz]}>
              <boxGeometry args={[0.65, 0.48, 0.08]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Suspended FIDS Display */}
      <mesh position={[0, 6.8, -10.5]}>
        <boxGeometry args={[4.6, 1.9, 0.15]} />
        <meshStandardMaterial map={fidsTex} roughness={0.3} />
      </mesh>
    </group>
  );
};

/**
 * CUE 17 (2:40): 2024–26 ~3 Years Empty Hall — Silent Darkened Counters & One Lone Security Guard Walking!
 */
export const EmptySilentHallScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const woodCeilTex = useMemo(() => getWoodCeilingTextures(6, 4), []);
  const fidsTex = useMemo(() => getFidsBoardTexture('empty'), []);

  return (
    <group>
      <color attach="background" args={['#18202c']} />
      <fog attach="fog" args={['#1c2636', 18, 72]} />
      <ambientLight intensity={0.62} color="#cbd5e1" />
      <directionalLight position={[10, 18, 12]} intensity={0.98} color="#e2e8f0" />

      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial map={floorTex} color="#cbd5e1" roughness={0.38} />
      </mesh>
      <mesh position={[0, 11.2, -2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 44]} />
        <meshStandardMaterial map={woodCeilTex.map} color="#9c8a78" roughness={0.65} />
      </mesh>
      {/* Closed Darkened Check-in Islands */}
      {[-5.5, 5.5].map((ix, ii) => (
        <mesh key={`eisl-${ii}`} castShadow receiveShadow position={[ix, 0.65, -4]}>
          <boxGeometry args={[3.2, 1.3, 14]} />
          <meshStandardMaterial color="#475569" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 6.4, -10.5]}>
        <boxGeometry args={[4.8, 1.9, 0.15]} />
        <meshStandardMaterial map={fidsTex} roughness={0.4} />
      </mesh>

      {/* Lone Security Guard Walking Slowly Across the Empty Hall */}
      <AirportPerson3D
        position={[-1.2 + localT * 0.42, 0, 2.5 - localT * 0.55]}
        rotationY={Math.PI + 0.35}
        shirtColor="#1e3a8a"
        pantsColor="#0f172a"
        helmetColor="#1e293b"
        walkPhase={localT * 2.4}
      />
    </group>
  );
};

/**
 * CUE 18 (2:50): Cost Escalation 13,610 -> 22,213 Crore Graphic Plinth Outside Empty Terminal 3!
 */
export const CostCounterExteriorScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const frac = Math.max(0, Math.min(1, (localT - 1.2) / 6.5));
  const croreVal = Math.round(13610 + frac * (22213 - 13610));
  const toBn = (n: number) =>
    String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const counterTex = useMemo(() => {
    // Round to nearest 500 for cache efficiency while animating smoothly!
    const rounded = frac >= 0.96 ? 22213 : Math.round(croreVal / 450) * 450;
    return getBanglaPlacardTexture(
      `খরচ: ${toBn(rounded)} কোটি টাকা`,
      rounded >= 22213 ? '১৩,৬১০ থেকে বেড়ে ২২,২১৩ কোটি!' : 'নির্মাণ ব্যয় বাড়ছে...',
      '#0f172a',
      '#fde047',
      '#ef4444'
    );
  }, [croreVal, frac]);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={30} />
      <Terminal3Building3D
        t={localT}
        glassMode="dim_empty"
        flagEra="bangladesh"
        showBridges={false}
        aircraftCount={0}
        skylineDensity={0.7}
        mood={ERA_MOODS.ruin_overcast}
      />
      {/* Rising 3D Bar Plinth + Cost Display */}
      <group position={[0, 0, 13.5]}>
        <mesh castShadow position={[-2.4, 1.6, 0]}>
          <boxGeometry args={[1.3, 3.2, 1.3]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.35} />
        </mesh>
        <mesh castShadow position={[2.4, 1.6 + frac * 1.3, 0]}>
          <boxGeometry args={[1.3, 3.2 + frac * 2.6, 1.3]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} />
        </mesh>
        <mesh castShadow position={[0, 4.9, 0.2]}>
          <boxGeometry args={[4.6, 1.85, 0.22]} />
          <meshStandardMaterial map={counterTex} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 19 (3:00): 30 Nov 2026 — Bangladesh & Japan Consortium 15-Year Operations Agreement Signing!
 */
export const ContractSigning2026Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const jpFlagTex = useMemo(() => getJapanFlagTexture(), []);
  const t3PhotoTex = useMemo(() => getTerminalNameplateTexture('t3_2026'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={18} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial map={floorTex} roughness={0.5} />
      </mesh>
      {/* Conference Room Wall + Terminal 3 Backdrop Sign */}
      <mesh position={[0, 3.6, -5.2]}>
        <boxGeometry args={[18, 7.2, 0.25]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      <mesh position={[0, 4.2, -5.0]}>
        <boxGeometry args={[5.8, 1.85, 0.12]} />
        <meshStandardMaterial map={t3PhotoTex} roughness={0.4} />
      </mesh>

      {/* Conference Signing Table */}
      <mesh castShadow receiveShadow position={[0, 0.95, 0]}>
        <boxGeometry args={[6.8, 0.18, 2.6]} />
        <meshStandardMaterial color="#78350f" roughness={0.4} />
      </mesh>
      {/* Signed Contract Folders */}
      <mesh position={[-0.6, 1.07, 0.4]}>
        <boxGeometry args={[0.9, 0.05, 0.7]} />
        <meshStandardMaterial color="#065f46" />
      </mesh>
      <mesh position={[0.6, 1.07, 0.4]}>
        <boxGeometry args={[0.9, 0.05, 0.7]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>

      {/* Bangladesh & Japan Flags */}
      <AhsanFlag3D era="bangladesh" position={[-3.2, 0, -2.5]} t={localT} poleHeight={4.2} scale={0.75} />
      <group position={[3.2, 0, -2.5]}>
        <mesh castShadow position={[0, 2.1, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 4.2, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
        </mesh>
        <mesh castShadow position={[0.85, 3.55, 0]}>
          <boxGeometry args={[1.65, 1.05, 0.04]} />
          <meshStandardMaterial map={jpFlagTex} roughness={0.5} />
        </mesh>
      </group>

      {/* Bangladeshi & Japanese Officials Facing Each Other */}
      <AirportPerson3D position={[-1.4, 0, -1.6]} rotationY={0.45} shirtColor="#0f172a" pantsColor="#0f172a" />
      <AirportPerson3D position={[1.4, 0, -1.6]} rotationY={-0.45} shirtColor="#334155" pantsColor="#1e293b" />
    </group>
  );
};

/**
 * CUE 21 (3:20): First Flight — Biman Bangladesh 787 Takeoff at 7:55 PM on Lit Runway with Glowing Terminal 3 Behind!
 */
export const FirstFlightTakeoffScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const runwayTex = useMemo(() => getRunwayAsphaltTexture(8, 1), []);
  // Aircraft accelerates down runway (x: -24 -> +32) and lifts off smoothly after localT = 4.5s
  const planeX = -22 + localT * 5.6;
  const liftT = Math.max(0, localT - 4.5);
  const planeY = Math.pow(liftT, 1.65) * 1.15;
  const pitch = Math.min(0.24, liftT * 0.075);

  return (
    <group>
      <color attach="background" args={['#081020']} />
      <fog attach="fog" args={['#0c162b', 28, 115]} />
      <ambientLight intensity={0.34} color="#93c5fd" />
      <directionalLight position={[14, 24, 16]} intensity={0.75} color="#fde68a" />
      <pointLight position={[0, 8, 12]} intensity={35} distance={42} color="#fbbf24" />

      {/* Illuminated Terminal 3 in Background (z = +24) */}
      <group position={[0, 0, 28]} rotation={[0, Math.PI, 0]}>
        <Terminal3Building3D
          t={localT}
          glassMode="night"
          flagEra="bangladesh"
          festiveLights
          showBridges
          aircraftCount={2}
          showRunway={false}
          skylineDensity={0}
          mood={ERA_MOODS.tomb_twilight}
        />
      </group>

      {/* Lit Runway */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[220, 14]} />
        <meshStandardMaterial map={runwayTex} roughness={0.82} />
      </mesh>
      {Array.from({ length: 24 }).map((_, i) => (
        <React.Fragment key={`rnl-${i}`}>
          <mesh position={[-55 + i * 5.0, 0.14, -6.2]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh position={[-55 + i * 5.0, 0.14, 6.2]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </React.Fragment>
      ))}

      {/* Biman Bangladesh Boeing 787 Dreamliner Taking Off! */}
      <Aircraft3D
        type="b787"
        position={[planeX, planeY, 0]}
        rotation={[0, 0, pitch]}
        t={localT}
        scale={1.0}
        lightsOn
        gearDown={liftT < 2.2}
      />
    </group>
  );
};

/**
 * CUE 22 (3:30): Global Route Map (2028 Target) — Glowing Aviation Arcs Radiating From Dhaka!
 */
export const GlobalRouteMap2028Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const mapTex = useMemo(() => getWorldRouteMapTexture(), []);
  return (
    <group>
      <color attach="background" args={['#091426']} />
      <ambientLight intensity={0.6} color="#bae6fd" />
      <directionalLight position={[10, 18, 12]} intensity={1.1} color="#fef3c7" />

      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[22, 14]} />
        <meshStandardMaterial map={mapTex} roughness={0.35} />
      </mesh>

      {/* Miniature Jets Gliding Along Global Routes Out of Dhaka */}
      {[
        [-3.5, 0.8, -1.8, 2.7],
        [3.4, 0.9, 1.5, -0.45],
        [-2.2, 0.7, 0.4, 3.0],
        [4.2, 1.0, -1.4, 0.4],
      ].map(([ax, ay, az, rot], i) => {
        const prog = (localT * 0.22 + i * 0.25) % 1;
        return (
          <Aircraft3D
            key={`rj-${i}`}
            type="b787"
            position={[1.0 + ax * prog, ay + Math.sin(prog * Math.PI) * 1.4, -0.2 + az * prog]}
            rotation={[0, rot, 0.08]}
            t={localT}
            scale={0.14}
            lightsOn
            gearDown={false}
          />
        );
      })}
    </group>
  );
};

/**
 * CUE 23 (3:40): Expat Homecoming & Farewell — Warm Lit Arrivals/Departures Hall!
 */
export const ExpatEmotionScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(), []);
  const glassTex = useMemo(() => getGlassCurtainWallTextures('evening', 5, 2), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={localT} shadowRadius={22} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial map={floorTex} roughness={0.32} />
      </mesh>
      <mesh position={[0, 5.2, -9]}>
        <boxGeometry args={[34, 10.4, 0.25]} />
        <meshStandardMaterial map={glassTex.map} roughness={0.2} />
      </mesh>
      <Aircraft3D type="b787" position={[0, 0, -19]} rotation={[0, 0.2, 0]} t={localT} scale={0.75} lightsOn />

      {/* Warm Homecoming Embrace (Expat with Suitcase + Family) */}
      <group position={[-2.2, 0, 1.5]}>
        <AirportPerson3D position={[-0.28, 0, 0]} rotationY={Math.PI / 2} shirtColor="#0284c7" suitcase />
        <AirportPerson3D position={[0.28, 0, 0]} rotationY={-Math.PI / 2} shirtColor="#e11d48" />
        <AirportPerson3D position={[0.9, 0, 0.6]} rotationY={-0.6} shirtColor="#fde047" scale={0.72} />
      </group>

      {/* Emotional Farewell Near Departure Glass Wall */}
      <group position={[3.6, 0, -2.5]}>
        <AirportPerson3D position={[0, 0, 0]} rotationY={Math.PI} shirtColor="#f8fafc" suitcase />
        <AirportPerson3D position={[1.2, 0, 1.6]} rotationY={0.2} shirtColor="#0f766e" />
      </group>
    </group>
  );
};
