import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getSkylineBuildingTexture } from './heritageTextures';
import { getHighwayAsphaltTexture } from './padmaTextures';
import {
  getMetroCoachTexture,
  getStationSignTexture,
  getViaductConcreteTextures,
} from './metroTextures';
import {
  DhakaCNG3D,
  FacetedTree3D,
  HeritagePerson3D,
  ModernCar3D,
} from './HeritageProps3D';
import { DhakaRickshaw3D } from './CurzonHall3D';
import { DhakaBus3D } from './KamalapurStation3D';

/**
 * Iconic Kawasaki-Mitsubishi 6-Coach Green-White-Red Dhaka Metro Rail Trainset (MRT Line 6).
 * Also supports cyan livery for future underground MRT-1.
 */
export const DhakaMetroTrain3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  coaches?: number;
  lightsOn?: boolean;
  accentColor?: string;
  scale?: number;
}> = ({
  position,
  rotationY = 0,
  coaches = 6,
  lightsOn = false,
  accentColor = '#006a4e',
  scale = 1,
}) => {
  const coachTex = useMemo(
    () => getMetroCoachTexture(lightsOn, accentColor),
    [lightsOn, accentColor]
  );
  const coachLen = 5.6;
  const gap = 0.24;
  const step = coachLen + gap;
  const totalLen = coaches * step - gap;
  const startX = -totalLen / 2 + coachLen / 2;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {Array.from({ length: coaches }).map((_, idx) => {
        const cx = startX + idx * step;
        const isFront = idx === coaches - 1;
        const isRear = idx === 0;
        return (
          <group key={`mc-${idx}`} position={[cx, 0, 0]}>
            {/* Undercarriage bogie skirt */}
            <mesh castShadow position={[0, 0.36, 0]}>
              <boxGeometry args={[coachLen - 0.15, 0.45, 1.82]} />
              <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.48} />
            </mesh>
            {/* Main Stainless-White Coach Body with Green-Red Stripes & Windows */}
            <mesh castShadow receiveShadow position={[0, 1.48, 0]}>
              <boxGeometry args={[coachLen, 1.88, 2.02]} />
              <meshStandardMaterial
                map={coachTex}
                metalness={0.28}
                roughness={0.34}
                emissive={lightsOn ? '#fef3c7' : '#000000'}
                emissiveIntensity={lightsOn ? 0.16 : 0}
              />
            </mesh>
            {/* Sculpted Silver Roof + AC Units */}
            <mesh castShadow position={[0, 2.48, 0]}>
              <boxGeometry args={[coachLen - 0.1, 0.16, 1.84]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.42} />
            </mesh>
            {[-1.5, 1.5].map((ax, j) => (
              <mesh key={`ac-${j}`} castShadow position={[ax, 2.64, 0]}>
                <boxGeometry args={[1.1, 0.22, 1.24]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.42} roughness={0.45} />
              </mesh>
            ))}

            {/* Diamond Pantograph on Coaches 2 & 5 */}
            {(idx === 1 || idx === coaches - 2) && (
              <group position={[0, 2.6, 0]}>
                <mesh position={[-0.3, 0.36, 0]} rotation={[0, 0, -0.55]}>
                  <boxGeometry args={[0.06, 0.85, 0.06]} />
                  <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
                </mesh>
                <mesh position={[0.3, 0.36, 0]} rotation={[0, 0, 0.55]}>
                  <boxGeometry args={[0.06, 0.85, 0.06]} />
                  <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.72, 0]}>
                  <boxGeometry args={[0.14, 0.06, 1.25]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
                </mesh>
              </group>
            )}

            {/* Accordion Gangway Connector Between Coaches */}
            {idx < coaches - 1 && (
              <mesh position={[coachLen / 2 + gap / 2, 1.42, 0]}>
                <boxGeometry args={[gap + 0.08, 1.72, 1.65]} />
                <meshStandardMaterial color="#1e293b" roughness={0.8} />
              </mesh>
            )}

            {/* Aerodynamic Sloped Front & Rear Driver Cabs */}
            {(isFront || isRear) && (
              <group
                position={[isFront ? coachLen / 2 : -coachLen / 2, 1.42, 0]}
                rotation={[0, isFront ? 0 : Math.PI, 0]}
              >
                <mesh castShadow position={[0.38, -0.04, 0]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.88, 1.82, 1.98]} />
                  <meshStandardMaterial color="#f1f5f9" metalness={0.25} roughness={0.32} />
                </mesh>
                {/* Signature Emerald Green Front Mask */}
                <mesh position={[0.82, -0.35, 0]}>
                  <boxGeometry args={[0.08, 0.75, 1.86]} />
                  <meshStandardMaterial color={accentColor} roughness={0.38} />
                </mesh>
                {/* Crimson Nose Accent */}
                <mesh position={[0.84, -0.78, 0]}>
                  <boxGeometry args={[0.08, 0.16, 1.82]} />
                  <meshStandardMaterial color="#dc2626" roughness={0.38} />
                </mesh>
                {/* Dark Curved Driver Windshield */}
                <mesh position={[0.79, 0.34, 0]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.1, 0.72, 1.68]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.65} />
                </mesh>
                {/* Glowing Dual LED Headlights (Front) / Tail Lights (Rear) */}
                {[-0.64, 0.64].map((hz, hi) => (
                  <mesh key={`hl-${hi}`} position={[0.87, -0.42, hz]}>
                    <boxGeometry args={[0.06, 0.16, 0.28]} />
                    <meshBasicMaterial color={isFront ? '#fef9c3' : '#ef4444'} />
                  </mesh>
                ))}
                {/* Illuminated Destination LED Header */}
                <mesh position={[0.76, 0.76, 0]}>
                  <boxGeometry args={[0.08, 0.16, 1.05]} />
                  <meshBasicMaterial color="#fde047" />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

/**
 * Authentic Elevated Dhaka Metro Concrete Viaduct:
 * Tall fluted piers, hammerhead pier caps, precast concrete box girder deck, curved sound-barrier walls,
 * dual steel rails & overhead electrification catenary masts!
 */
export const MetroElevatedViaduct3D: React.FC<{
  length?: number;
  height?: number;
  z?: number;
  pierSpacing?: number;
  showCatenary?: boolean;
}> = ({
  length = 120,
  height = 7.4,
  z = 0,
  pierSpacing = 14,
  showCatenary = true,
}) => {
  const conc = useMemo(() => getViaductConcreteTextures(6, 2), []);
  const pierCount = Math.floor(length / pierSpacing);
  const startX = -(pierCount * pierSpacing) / 2;

  return (
    <group position={[0, 0, z]}>
      {/* Continuous Precast Concrete Box-Girder Deck */}
      <mesh castShadow receiveShadow position={[0, height, 0]}>
        <boxGeometry args={[length, 1.25, 5.4]} />
        <meshStandardMaterial map={conc.map} bumpMap={conc.bumpMap} bumpScale={0.05} roughness={0.78} />
      </mesh>
      {/* Left & Right Curved Concrete Acoustic Parapet Walls */}
      {[-2.62, 2.62].map((pz, i) => (
        <group key={`par-${i}`} position={[0, height + 0.92, pz]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[length, 0.95, 0.24]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
          </mesh>
          {/* Subtle Green Dhaka Metro Signature Stripe on Outer Parapet */}
          <mesh position={[0, 0.22, pz > 0 ? 0.13 : -0.13]}>
            <boxGeometry args={[length, 0.16, 0.03]} />
            <meshStandardMaterial color="#006a4e" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Dual Track Steel Rails (Northbound & Southbound) */}
      {[-1.55, -0.75, 0.75, 1.55].map((rz, i) => (
        <mesh key={`rl-${i}`} position={[0, height + 0.66, rz]}>
          <boxGeometry args={[length, 0.08, 0.08]} />
          <meshStandardMaterial color="#64748b" metalness={0.78} roughness={0.3} />
        </mesh>
      ))}

      {/* Supporting Concrete Piers + Flared Hammerhead Pier Caps */}
      {Array.from({ length: pierCount + 1 }).map((_, idx) => {
        const px = startX + idx * pierSpacing;
        return (
          <group key={`pr-${idx}`} position={[px, 0, 0]}>
            {/* Street Median Crash Plinth */}
            <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
              <boxGeometry args={[2.1, 1.1, 2.3]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.86} />
            </mesh>
            {/* Tall Reinforced Concrete Pier Shaft */}
            <mesh castShadow receiveShadow position={[0, height / 2 - 0.15, 0]}>
              <cylinderGeometry args={[0.92, 1.05, height - 1.1, 12]} />
              <meshStandardMaterial map={conc.map} bumpMap={conc.bumpMap} bumpScale={0.05} roughness={0.8} />
            </mesh>
            {/* Hammerhead Pier Cap */}
            <mesh castShadow receiveShadow position={[0, height - 0.98, 0]}>
              <boxGeometry args={[2.25, 0.85, 5.2]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>

            {/* Center Overhead Catenary Mast & Cantilever Arms */}
            {showCatenary && idx % 1 === 0 && (
              <group position={[0, height + 0.65, 0]}>
                <mesh castShadow position={[0, 2.2, 0]}>
                  <cylinderGeometry args={[0.08, 0.1, 4.4, 8]} />
                  <meshStandardMaterial color="#64748b" metalness={0.68} roughness={0.35} />
                </mesh>
                <mesh position={[0, 3.65, 0]}>
                  <boxGeometry args={[0.1, 0.1, 3.6]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.68} roughness={0.35} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Overhead Electrification Contact Wires */}
      {showCatenary &&
        [-1.15, 1.15].map((wz, i) => (
          <mesh key={`cw-${i}`} position={[0, height + 4.15, wz]}>
            <boxGeometry args={[length, 0.035, 0.035]} />
            <meshBasicMaterial color="#cbd5e1" />
          </mesh>
        ))}
    </group>
  );
};

/**
 * Iconic 3-Story Elevated Dhaka Metro Station (Uttara North / Farmgate / Mirpur 10 / Motijheel):
 * Sleek arched steel-louver canopy roof, glass concourse curtain wall, emerald Bangla/English fascia sign,
 * stair entry towers & illuminated Platform Screen Doors!
 */
export const MetroElevatedStation3D: React.FC<{
  position: [number, number, number];
  nameBn?: string;
  nameEn?: string;
  lightsOn?: boolean;
  underConstruction?: boolean;
}> = ({
  position,
  nameBn = 'উত্তরা উত্তর',
  nameEn = 'UTTARA NORTH · MRT LINE 6',
  lightsOn = false,
  underConstruction = false,
}) => {
  const signTex = useMemo(() => getStationSignTexture(nameBn, nameEn), [nameBn, nameEn]);
  const conc = useMemo(() => getViaductConcreteTextures(4, 2), []);

  return (
    <group position={position}>
      {/* Concourse Level (Floor 2) */}
      <mesh castShadow receiveShadow position={[0, 5.2, 0]}>
        <boxGeometry args={[28, 3.2, 10.6]} />
        <meshStandardMaterial
          map={conc.map}
          color={underConstruction ? '#94a3b8' : '#e2e8f0'}
          roughness={0.72}
        />
      </mesh>
      {/* Glass Concourse Ribbon Windows */}
      {!underConstruction && (
        <mesh position={[0, 5.3, 5.36]}>
          <planeGeometry args={[25.5, 1.9]} />
          <meshStandardMaterial
            color={lightsOn ? '#fde68a' : '#38bdf8'}
            emissive={lightsOn ? '#f59e0b' : '#0284c7'}
            emissiveIntensity={lightsOn ? 0.55 : 0.16}
            roughness={0.18}
            metalness={0.45}
          />
        </mesh>
      )}

      {/* Platform Deck Level (Floor 3) */}
      <mesh castShadow receiveShadow position={[0, 7.6, 0]}>
        <boxGeometry args={[30, 0.85, 11.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
      </mesh>

      {/* Iconic Curved Steel-Louver Dhaka Metro Canopy Roof */}
      {!underConstruction ? (
        <group position={[0, 12.1, 0]}>
          <mesh castShadow receiveShadow scale={[1, 0.24, 1]}>
            <cylinderGeometry args={[6.4, 6.4, 31, 20, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.35} roughness={0.38} side={THREE.DoubleSide} />
          </mesh>
          {/* Steel Canopy Ribs */}
          {[-12, -6, 0, 6, 12].map((rx, i) => (
            <mesh key={`sr-${i}`} castShadow position={[rx, -2.2, 5.4]}>
              <cylinderGeometry args={[0.16, 0.18, 4.6, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.36} />
            </mesh>
          ))}
        </group>
      ) : (
        /* Exposed Structural Steel Roof Trusses during Construction (Kamalapur Cue 20) */
        <group position={[0, 11.8, 0]}>
          {[-12, -8, -4, 0, 4, 8, 12].map((rx, i) => (
            <group key={`tr-${i}`} position={[rx, 0, 0]}>
              <mesh castShadow position={[0, -2.0, 5.3]}>
                <boxGeometry args={[0.35, 4.4, 0.35]} />
                <meshStandardMaterial color="#b45309" metalness={0.5} roughness={0.5} />
              </mesh>
              <mesh castShadow position={[0, 0.2, 0]}>
                <boxGeometry args={[0.28, 0.35, 11.2]} />
                <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.4} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Prominent Emerald Green Bangla/English Station Fascia Signboard */}
      <mesh castShadow position={[0, 8.85, 5.82]}>
        <boxGeometry args={[12.8, 2.25, 0.22]} />
        <meshStandardMaterial map={signTex} roughness={0.38} />
      </mesh>
      <mesh castShadow position={[0, 8.85, -5.82]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[12.8, 2.25, 0.22]} />
        <meshStandardMaterial map={signTex} roughness={0.38} />
      </mesh>

      {/* Supporting Columns Down to Street Sidewalk */}
      {[-10, 0, 10].map((cx, i) =>
        [-4.2, 4.2].map((cz, j) => (
          <mesh key={`sc-${i}-${j}`} castShadow position={[cx, 2.1, cz]}>
            <cylinderGeometry args={[0.55, 0.62, 4.2, 12]} />
            <meshStandardMaterial map={conc.map} roughness={0.8} />
          </mesh>
        ))
      )}

      {/* Illuminated Warm Interior Station Glow at Dusk */}
      {lightsOn && (
        <pointLight position={[0, 9.6, 4.2]} intensity={4.5} distance={24} color="#fef3c7" />
      )}
    </group>
  );
};

/**
 * Bustling Dhaka Arterial Avenue (Farmgate / Rokeya Sarani / Motijheel) Beneath the Viaduct:
 * Gridlocked buses, green CNGs, rickshaws, private cars with brake lights, urban commercial buildings & realistic pedestrians!
 */
export const DhakaCityCorridor3D: React.FC<{
  t: number;
  lightsOn?: boolean;
  denseTraffic?: boolean;
  tallSkyline?: boolean;
  showPedestrians?: boolean;
}> = ({
  t,
  lightsOn = false,
  denseTraffic = true,
  tallSkyline = false,
  showPedestrians = true,
}) => {
  const hwyTex = useMemo(() => getHighwayAsphaltTexture(12, 1), []);
  const bldgTex1 = useMemo(() => getSkylineBuildingTexture('#cbd5e1'), []);
  const bldgTex2 = useMemo(() => getSkylineBuildingTexture('#d6c5b3'), []);
  const bldgTex3 = useMemo(() => getSkylineBuildingTexture('#94a3b8'), []);

  const buildings = useMemo(() => {
    const out: Array<{ x: number; z: number; w: number; h: number; d: number; ti: number }> = [];
    // Keep commercial Dhaka skyline strictly behind the avenue (-Z) so +Z portrait cameras are 100% unobstructed!
    for (let i = 0; i < 16; i++) {
      const row = i % 2;
      const idx = Math.floor(i / 2);
      const x = -46 + idx * 12.2 + row * 4.5;
      const z = -15.8 - row * 9.5;
      const baseH = tallSkyline ? 15 + ((i * 7) % 15) : 9 + ((i * 5) % 10);
      out.push({ x, z, w: 7.6 + (i % 3) * 1.4, h: baseH, d: 7.0, ti: i % 3 });
    }
    return out;
  }, [tallSkyline]);

  const crawl = denseTraffic ? Math.sin(t * 0.45) * 0.25 : t * 2.4;

  return (
    <group>
      {/* Urban Ground & Sidewalks */}
      <mesh receiveShadow position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 140]} />
        <meshStandardMaterial color="#64748b" roughness={0.92} />
      </mesh>
      {/* Two Wide 4-Lane Asphalt Carriageways on Either Side of Viaduct Median */}
      {[-5.4, 5.4].map((rz, i) => (
        <mesh key={`rd-${i}`} receiveShadow position={[0, 0.02, rz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[160, 7.6]} />
          <meshStandardMaterial map={hwyTex} roughness={0.86} />
        </mesh>
      ))}
      {/* Raised Center Concrete Median Strip */}
      <mesh receiveShadow position={[0, 0.14, 0]}>
        <boxGeometry args={[160, 0.28, 3.0]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.88} />
      </mesh>

      {/* Gridlocked Dhaka Vehicles Below (Buses, Green CNGs, Rickshaws, Cars + Glowing Headlights/Brakelights!) */}
      <group position={[crawl, 0.03, 5.2]}>
        <DhakaBus3D position={[-14.5, 0, -1.6]} color="#dc2626" />
        <DhakaBus3D position={[-2.2, 0, -1.6]} color="#16a34a" />
        <DhakaBus3D position={[10.5, 0, -1.6]} color="#2563eb" />
        <DhakaCNG3D position={[-8.8, 0, 1.5]} scale={0.95} />
        <ModernCar3D position={[-3.2, 0, 1.5]} color="#f1f5f9" scale={0.95} />
        <DhakaCNG3D position={[2.2, 0, 1.5]} scale={0.95} />
        <ModernCar3D position={[7.4, 0, 1.5]} color="#334155" scale={0.95} />
        <DhakaRickshaw3D position={[13.2, 0, 1.8]} hoodColor="#e11d48" scale={0.9} />
        {lightsOn &&
          [-17.8, -5.5, 7.2, -10.0, -4.8, 1.0, 5.8].map((lx, i) => (
            <mesh key={`bl-${i}`} position={[lx, 0.72, i < 3 ? -1.6 : 1.5]}>
              <sphereGeometry args={[0.24, 8, 8]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
          ))}
      </group>

      {/* Opposite Lane Traffic */}
      <group position={[-crawl, 0.03, -5.2]}>
        <DhakaBus3D position={[12.0, 0, 1.5]} rotationY={Math.PI} color="#d97706" />
        <DhakaBus3D position={[-1.5, 0, 1.5]} rotationY={Math.PI} color="#0284c7" />
        <ModernCar3D position={[-10.2, 0, 1.5]} rotationY={Math.PI} color="#e2e8f0" scale={0.95} />
        <DhakaCNG3D position={[5.8, 0, -1.5]} rotationY={Math.PI} scale={0.95} />
        <ModernCar3D position={[-5.4, 0, -1.5]} rotationY={Math.PI} color="#b91c1c" scale={0.95} />
        {lightsOn &&
          [8.6, -4.8, -11.8, 4.6, -7.0].map((lx, i) => (
            <mesh key={`hl2-${i}`} position={[lx, 0.72, i < 3 ? 1.5 : -1.5]}>
              <sphereGeometry args={[0.24, 8, 8]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
          ))}
      </group>

      {/* Multi-Story Dhaka Commercial Buildings & Trees Framing Avenue */}
      {buildings.map((b, i) => {
        const tex = b.ti === 0 ? bldgTex1 : b.ti === 1 ? bldgTex2 : bldgTex3;
        return (
          <mesh key={`db-${i}`} castShadow receiveShadow position={[b.x, b.h / 2, b.z]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial
              map={tex}
              roughness={0.82}
              emissive={lightsOn ? '#fde68a' : '#000000'}
              emissiveIntensity={lightsOn ? 0.14 : 0}
            />
          </mesh>
        );
      })}
      {[-22, -6, 10, 26].map((tx, i) => (
        <FacetedTree3D key={`dt-${i}`} position={[tx, 0, 11.4]} scale={1.1} color="#346b32" />
      ))}

      {/* Upgraded Realistic Articulated Bangladeshi Pedestrians Walking on Sidewalk */}
      {showPedestrians && (
        <group>
          <HeritagePerson3D
            position={[-6.5 + ((t * 0.7) % 14), 0.04, 10.2]}
            rotationY={Math.PI / 2}
            outfit="panjabi"
            shirtColor="#f4efe4"
            lowerColor="#334155"
            hat="tupi"
            action="walk"
            t={t}
            phase={0.2}
          />
          <HeritagePerson3D
            position={[5.5 - ((t * 0.65) % 12), 0.04, 10.6]}
            rotationY={-Math.PI / 2}
            outfit="sari"
            gender="female"
            shirtColor="#be123c"
            lowerColor="#0f766e"
            action="walk"
            t={t}
            phase={1.1}
          />
          <HeritagePerson3D
            position={[-1.8 + ((t * 0.6) % 10), 0.04, 10.8]}
            rotationY={Math.PI / 2}
            outfit="suit"
            shirtColor="#1e293b"
            lowerColor="#0f172a"
            action="walk"
            t={t}
            phase={2.3}
          />
        </group>
      )}
    </group>
  );
};
