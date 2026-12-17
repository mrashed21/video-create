import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBrickTextures,
  getGrassTexture,
  getMuseumPaintingTexture,
  getPlasterTextures,
  getWaterBumpTexture,
  getWoodTextures,
} from './heritageTextures';
import {
  getAhsanCeramicTileTexture,
  getDebtLedger1911Texture,
  getDeed1830Texture,
  getNawabEstateMapTexture,
  getPinkPalaceTextures,
} from './ahsanTextures';
import { getBanglaPlacardTexture, getBengal1905MapTexture } from './curzonTextures';
import { AhsanFlag3D, AhsanManzil3D, Sailboat3D } from './AhsanManzil3D';
import { RoyalPalm3D, StylizedPerson3D } from './CurzonHall3D';
import { ERA_MOODS, FacetedTree3D, HeritageSkyAndLights } from './HeritageProps3D';

/**
 * CUE 3 (0:20): Mughal Era Riverside Rangmahal Pleasure Pavilion of Sheikh Enayetullah on Buriganga!
 */
export const MughalRangmahalScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const plasterTex = useMemo(() => getPlasterTextures('sandstone', 2, 2), []);
  const brickTex = useMemo(() => getBrickTextures('fresh', 2, 2), []);
  const grassTex = useMemo(() => getGrassTexture(18, 18, false), []);
  const waterBump = useMemo(() => getWaterBumpTexture(14, 8), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={26} />
      {/* Lush Mughal Riverbank Lawn stopping cleanly at embankment */}
      <mesh receiveShadow position={[0, -0.02, -26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 72]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      {/* Stone Riverbank & Shimmering Golden Buriganga */}
      <group position={[0, -0.3, 21]}>
        <mesh castShadow receiveShadow position={[0, 0.25, -11]}>
          <boxGeometry args={[120, 0.85, 0.9]} />
          <meshStandardMaterial color="#a69278" roughness={0.88} />
        </mesh>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[150, 22]} />
          <meshStandardMaterial color="#2f6e7e" roughness={0.14} metalness={0.42} bumpMap={waterBump} bumpScale={0.045} />
        </mesh>
      </group>

      {/* Charming Mughal Riverside Pleasure Pavilion (রংমহল) */}
      <group position={[0, 0, -1.5]}>
        <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[12.5, 0.9, 8.2]} />
          <meshStandardMaterial map={plasterTex.map} roughness={0.8} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 2.8, 0]}>
          <boxGeometry args={[10.8, 3.8, 6.4]} />
          <meshStandardMaterial map={plasterTex.map} color="#f1e1c4" roughness={0.78} />
        </mesh>
        {/* Terracotta Mughal frieze + 3 graceful domes */}
        <mesh castShadow position={[0, 4.82, 0]}>
          <boxGeometry args={[11.4, 0.35, 6.9]} />
          <meshStandardMaterial map={brickTex.map} roughness={0.85} />
        </mesh>
        {[
          [0, 5.0, 0, 1.85],
          [-3.4, 4.95, 0, 1.1],
          [3.4, 4.95, 0, 1.1],
        ].map(([dx, dy, dz, r], i) => (
          <group key={`md-${i}`} position={[dx, dy, dz]}>
            <mesh castShadow>
              <sphereGeometry args={[r, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color="#f5ebd8" roughness={0.68} />
            </mesh>
            <mesh castShadow position={[0, r + 0.32, 0]}>
              <cylinderGeometry args={[0.03, 0.05, 0.65, 8]} />
              <meshStandardMaterial color="#e5b842" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        ))}
        {/* Dark arched doorway & colonnade openings */}
        {[-3.2, 0, 3.2].map((ax, i) => (
          <mesh key={`ma-${i}`} position={[ax, 2.35, 3.22]}>
            <boxGeometry args={[1.65, 2.75, 0.14]} />
            <meshStandardMaterial color="#241712" roughness={0.9} />
          </mesh>
        ))}
        <AhsanFlag3D era="mughal" position={[5.6, 0, 4.4]} t={localT} poleHeight={6.6} />
      </group>

      {/* Mughal Garden Palms, Trees & People strolling in dhoti-panjabi */}
      <RoyalPalm3D position={[-8.8, 0, 4.5]} height={6.8} t={localT} seed={1} />
      <RoyalPalm3D position={[8.8, 0, 4.2]} height={7.0} t={localT} seed={2} />
      <FacetedTree3D position={[-11.5, 0, -4.5]} scale={1.5} />
      <FacetedTree3D position={[11.5, 0, -4.2]} scale={1.45} />
      <StylizedPerson3D position={[-2.6, 0, 6.2]} shirtColor="#f4ead6" pantsColor="#ede3cd" hat="turban" scale={1.06} />
      <StylizedPerson3D position={[1.8, 0, 6.6]} shirtColor="#9b2c2c" pantsColor="#f4ead6" hat="turban" scale={1.05} />
      {/* Traditional Sailboats gliding across golden Buriganga */}
      <Sailboat3D position={[-8.5 + localT * 1.15, 0.05, 14.5]} t={localT} scale={1.05} />
      <Sailboat3D position={[7.5 - localT * 0.9, 0.05, 17.5]} rotationY={Math.PI} t={localT} scale={0.95} sailColor="#eeddb8" />
    </group>
  );
};

/**
 * CUE 4 (0:30): Mid-1700s French Trading Factory (ফরাসি বাণিজ্য কুঠি) on Buriganga Ghat!
 */
export const FrenchFactoryScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const plasterTex = useMemo(() => getPlasterTextures('cream', 2, 2), []);
  const brickTex = useMemo(() => getBrickTextures('weathered', 2, 2), []);
  const waterBump = useMemo(() => getWaterBumpTexture(14, 8), []);
  const signTex = useMemo(() => getBanglaPlacardTexture('ফরাসি বাণিজ্য কুঠি', 'FRENCH TRADING FACTORY · DACCA', '#f5eedc', '#1e3a6e', '#1e3a6e'), []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.british_street} t={localT} shadowRadius={26} />
      {/* Stone Quay / Ghat Yard */}
      <mesh receiveShadow position={[0, 0, -24]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 72]} />
        <meshStandardMaterial color="#b4a38d" roughness={0.92} />
      </mesh>
      <group position={[0, -0.32, 22]}>
        <mesh castShadow receiveShadow position={[0, 0.25, -10.5]}>
          <boxGeometry args={[130, 0.85, 0.95]} />
          <meshStandardMaterial color="#8f7e6a" roughness={0.9} />
        </mesh>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[150, 22]} />
          <meshStandardMaterial color="#2e677a" roughness={0.16} metalness={0.38} bumpMap={waterBump} bumpScale={0.04} />
        </mesh>
      </group>

      {/* French Colonial Warehouse & Trading Counting-House */}
      <group position={[0, 0, -2.5]}>
        <mesh castShadow receiveShadow position={[0, 2.8, 0]}>
          <boxGeometry args={[16.5, 5.6, 7.6]} />
          <meshStandardMaterial map={plasterTex.map} color="#e5dbc9" roughness={0.82} />
        </mesh>
        <mesh castShadow position={[0, 5.85, 0]}>
          <boxGeometry args={[17.2, 0.5, 8.2]} />
          <meshStandardMaterial map={brickTex.map} roughness={0.88} />
        </mesh>
        {/* Warehouse wooden loading bay doors */}
        {[-4.8, 0, 4.8].map((dx, i) => (
          <mesh key={`wd-${i}`} position={[dx, 1.85, 3.85]}>
            <boxGeometry args={[2.4, 3.4, 0.14]} />
            <meshStandardMaterial color="#4e3420" roughness={0.86} />
          </mesh>
        ))}
        {/* Signboard above warehouse doorway */}
        <mesh castShadow position={[0, 4.45, 3.9]}>
          <boxGeometry args={[4.4, 1.25, 0.1]} />
          <meshStandardMaterial map={signTex} roughness={0.55} />
        </mesh>
        <AhsanFlag3D era="french" position={[7.4, 0, 4.6]} t={localT} poleHeight={7.2} />
      </group>

      {/* Stacked Muslin/Jute Bales, Timber Crates & Trade Barrels on Ghat */}
      {[
        [-5.2, 0.55, 6.4, 1.6, 1.1, 1.2, '#b69462'],
        [-3.4, 0.45, 7.2, 1.3, 0.9, 1.1, '#a68252'],
        [4.2, 0.55, 6.2, 1.6, 1.1, 1.2, '#9e784a'],
        [5.8, 0.45, 7.4, 1.4, 0.9, 1.1, '#b89868'],
      ].map(([cx, cy, cz, cw, ch, cd, col], i) => (
        <mesh key={`cr-${i}`} castShadow receiveShadow position={[cx as number, cy as number, cz as number]} rotation={[0, i * 0.25, 0]}>
          <boxGeometry args={[cw as number, ch as number, cd as number]} />
          <meshStandardMaterial color={col as string} roughness={0.9} />
        </mesh>
      ))}

      {/* European French Merchants & Local Coolies carrying cargo bales */}
      <StylizedPerson3D position={[-1.4, 0, 5.8]} shirtColor="#1e3a6e" pantsColor="#f1ece0" hat="colonial" scale={1.08} />
      <StylizedPerson3D position={[1.2, 0, 6.1]} shirtColor="#8b1e24" pantsColor="#f1ece0" hat="colonial" scale={1.06} />
      <StylizedPerson3D position={[-4.2 + localT * 0.45, 0, 8.8]} shirtColor="#e5dcc8" pantsColor="#6b5842" walkPhase={localT * 5} carryingBrick scale={1.02} />
      <StylizedPerson3D position={[3.6 - localT * 0.4, 0, 9.2]} shirtColor="#dfd3bc" pantsColor="#5a4936" walkPhase={localT * 5.2 + 1} carryingBrick scale={1.02} />

      {/* Cargo Trade Boats Moored Along Ghat */}
      <Sailboat3D position={[-4.8, 0.05, 14.2]} t={localT} scale={1.08} />
      <Sailboat3D position={[5.6 + localT * 0.35, 0.05, 16.0]} rotationY={Math.PI} t={localT} scale={1.0} />
    </group>
  );
};

/**
 * CUE 5 (0:40): 1830 Khwaja Alimullah Land Purchase Deed + Red Wax Seal Close-Up!
 */
export const DeedSeal1830Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);
  const deedTex = useMemo(() => getDeed1830Texture(), []);
  // Brass signet seal stamps cleanly onto crimson wax at localT = 2.0..3.6s then lifts to reveal embossed seal!
  const stampY = localT < 2.2 ? 1.4 - (localT / 2.2) * 1.05 : localT < 3.4 ? 0.35 : 0.35 + Math.min(1.1, (localT - 3.4) * 0.65);

  return (
    <group>
      <color attach="background" args={['#201610']} />
      <ambientLight intensity={0.55} />
      <directionalLight castShadow position={[5, 10, 6]} intensity={1.85} color="#ffebc8" />
      <pointLight position={[1.2, 3.8, 1.2]} intensity={14} distance={15} color="#ffd089" />

      {/* Teak Desk Table */}
      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[12, 0.7, 9]} />
        <meshStandardMaterial map={woodTex} roughness={0.55} />
      </mesh>
      {/* Antique 1830 Land Purchase Deed Sheet */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.4, 5.6]} />
        <meshStandardMaterial map={deedTex} roughness={0.82} />
      </mesh>

      {/* Crimson Melted Wax Seal + Brass Signet Stamp */}
      <group position={[1.95, 0.04, 1.55]}>
        <mesh castShadow receiveShadow position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.56, 0.62, 0.08, 20]} />
          <meshStandardMaterial color="#991b1b" roughness={0.32} metalness={0.12} />
        </mesh>
        <mesh castShadow position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.38, 0.42, 0.05, 18]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.28} />
        </mesh>
        {/* Golden Brass Signet Stamp */}
        <group position={[0, stampY, 0]}>
          <mesh castShadow position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.38, 0.42, 0.28, 16]} />
            <meshStandardMaterial color="#e0b245" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh castShadow position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.16, 0.12, 0.75, 14]} />
            <meshStandardMaterial color="#4a2814" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* Brass Inkwell & Quill Feather */}
      <group position={[-2.6, 0.02, 1.6]}>
        <mesh castShadow position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.26, 0.32, 0.48, 14]} />
          <meshStandardMaterial color="#d4a744" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh castShadow position={[0.18, 0.88, -0.1]} rotation={[0.25, 0, -0.35]}>
          <coneGeometry args={[0.14, 1.3, 6]} />
          <meshStandardMaterial color="#faf5e8" roughness={0.7} />
        </mesh>
      </group>

      {/* Small White Mosque Dome + Residence Silhouette Behind Desk */}
      <group position={[-1.2, 0.02, -3.5]} scale={[0.42, 0.42, 0.42]}>
        <mesh castShadow position={[0, 1.4, 0]}>
          <boxGeometry args={[6.2, 2.8, 3.6]} />
          <meshStandardMaterial color="#ebd8c2" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[3.8, 1.2, 0]}>
          <boxGeometry args={[2.6, 2.4, 2.6]} />
          <meshStandardMaterial color="#f2ece0" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[3.8, 2.45, 0]}>
          <sphereGeometry args={[1.1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#faf5eb" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 6 (0:50): Mid-1800s Dhaka Nawab Estate Map Table (Khwaja Abdul Ghani's East Bengal Zamindari).
 */
export const NawabEstateMapScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);
  const mapTex = useMemo(() => getNawabEstateMapTexture(), []);
  const pinDrop = Math.max(0, 1.5 - localT * 0.75);

  return (
    <group>
      <color attach="background" args={['#1d1410']} />
      <ambientLight intensity={0.58} />
      <directionalLight castShadow position={[4, 10, 6]} intensity={1.9} color="#ffe8c2" />
      <pointLight position={[0.4, 4.2, 0.4]} intensity={14} distance={16} color="#ffcf88" />

      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[12.5, 0.7, 9.8]} />
        <meshStandardMaterial map={woodTex} roughness={0.55} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 8.6]} />
        <meshStandardMaterial map={mapTex} roughness={0.82} />
      </mesh>

      {/* Golden Royal Nawab Crest Pin dropping onto Dhaka */}
      <group position={[0.35, 0.04 + pinDrop, 0.35]}>
        <mesh castShadow position={[0, 0.6, 0]}>
          <coneGeometry args={[0.14, 0.92, 12]} />
          <meshStandardMaterial color="#e5b842" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh castShadow position={[0, 1.15, 0]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshStandardMaterial color="#be185d" emissive="#9d174d" emissiveIntensity={0.35} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.4 + (localT % 1.5) * 0.65, 0.5 + (localT % 1.5) * 0.65, 28]} />
          <meshBasicMaterial color="#e11d48" transparent opacity={0.75 * (1 - (localT % 1.5) / 1.5)} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 9 (1:20): Pink Palace Architectural Detail Close-Up (Pink Arches, White Corinthian Pilasters, White-Green-Yellow Ceramic Tiles).
 */
export const PinkPalaceDetailScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const pinkTex = useMemo(() => getPinkPalaceTextures('pristine', 2, 2), []);
  const whiteTex = useMemo(() => getPlasterTextures('cream', 2, 2), []);
  const tileTex = useMemo(() => getAhsanCeramicTileTexture(6, 4), []);

  const archGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-1.5, 0); sh.lineTo(1.5, 0); sh.lineTo(1.5, 4.2); sh.lineTo(-1.5, 4.2); sh.closePath();
    const h = new THREE.Path();
    h.moveTo(-0.96, 0);
    h.lineTo(-0.96, 2.2);
    h.absarc(0, 2.2, 0.96, Math.PI, 0, true);
    h.lineTo(0.96, 0);
    h.closePath();
    sh.holes.push(h);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.025, bevelSegments: 2 });
    g.translate(0, 0, -0.275);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={18} />
      {/* Sunlit Veranda Floor with Iconic White-Green-Yellow Ceramic Tiles! */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 12]} />
        <meshStandardMaterial map={tileTex} roughness={0.35} />
      </mesh>

      {/* Long Row of Vibrant Pink Arched Colonnades + Crisp White Corinthian Pilasters + Green Louvers */}
      {[-6, -3, 0, 3, 6].map((ax, i) => (
        <group key={`pa-${i}`} position={[ax, 0, -1.8]}>
          <mesh castShadow receiveShadow geometry={archGeo}>
            <meshStandardMaterial map={pinkTex.map} bumpMap={pinkTex.bumpMap} bumpScale={0.05} roughness={0.75} />
          </mesh>
          <mesh castShadow position={[1.48, 2.1, 0.34]}>
            <cylinderGeometry args={[0.14, 0.16, 4.2, 12]} />
            <meshStandardMaterial map={whiteTex.map} color="#faf6ef" roughness={0.65} />
          </mesh>
          {/* Green Venetian louvered French door behind arch */}
          <mesh position={[0, 1.55, -1.4]}>
            <boxGeometry args={[1.3, 2.9, 0.14]} />
            <meshStandardMaterial color="#1b5e3d" roughness={0.72} />
          </mesh>
          {/* White balustrade railing */}
          <mesh castShadow position={[0, 0.45, 0.42]}>
            <boxGeometry args={[2.1, 0.78, 0.14]} />
            <meshStandardMaterial color="#faf6ef" roughness={0.68} />
          </mesh>
        </group>
      ))}
      {/* Continuous white cornice & pink inner wall */}
      <mesh castShadow position={[0, 4.3, -1.6]}>
        <boxGeometry args={[18, 0.3, 1.2]} />
        <meshStandardMaterial color="#faf6ef" roughness={0.65} />
      </mesh>
      <mesh receiveShadow position={[0, 2.4, -3.5]}>
        <boxGeometry args={[20, 4.8, 0.4]} />
        <meshStandardMaterial map={pinkTex.map} roughness={0.82} />
      </mesh>
    </group>
  );
};

/**
 * CUE 10 (1:30): Opulent Nawabi Durbar Hall Interior — Crystal Chandelier, Banquet Table, Nawab & Buriganga Outside!
 */
export const NawabDurbarHallScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const tileTex = useMemo(() => getAhsanCeramicTileTexture(8, 8), []);
  const pinkTex = useMemo(() => getPinkPalaceTextures('pristine', 2, 2), []);
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);

  return (
    <group>
      <color attach="background" args={['#79b5db']} />
      <ambientLight intensity={0.65} />
      <hemisphereLight args={['#fff5dc', '#6c5048', 0.78]} />
      <directionalLight castShadow position={[6, 10, 8]} intensity={1.7} color="#ffe8c2" />
      <pointLight position={[0, 5.4, 0]} intensity={20} distance={22} color="#ffdf9e" />

      {/* Patterned Ceramic Tile Palace Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 18]} />
        <meshStandardMaterial map={tileTex} roughness={0.32} />
      </mesh>

      {/* Tall Arched Rear Wall Opening Out to Glistening Buriganga River! */}
      {[-5.5, -1.8, 1.8, 5.5].map((px, i) => (
        <mesh key={`dw-${i}`} receiveShadow position={[px, 3.4, -5.2]}>
          <boxGeometry args={[1.35, 6.8, 0.48]} />
          <meshStandardMaterial map={pinkTex.map} roughness={0.78} />
        </mesh>
      ))}
      <mesh receiveShadow position={[0, 5.8, -5.2]}>
        <boxGeometry args={[14, 1.8, 0.48]} />
        <meshStandardMaterial color="#f6efe2" roughness={0.75} />
      </mesh>
      {/* Buriganga water sparkling outside the windows */}
      <mesh position={[0, -0.2, -13]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[42, 16]} />
        <meshStandardMaterial color="#2b7690" roughness={0.18} metalness={0.35} />
      </mesh>
      <Sailboat3D position={[-4 + localT * 0.8, 0.0, -10.5]} t={localT} scale={0.9} />

      {/* Ornate Crystal & Gold Chandelier Hanging Overhead */}
      <group position={[0, 5.6, -0.8]} rotation={[0, localT * 0.2, 0]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
          <meshStandardMaterial color="#e5b842" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh>
          <torusGeometry args={[1.25, 0.07, 8, 22]} />
          <meshStandardMaterial color="#e8be4a" metalness={0.85} roughness={0.2} />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <mesh key={`cl-${i}`} position={[Math.cos(a) * 1.25, 0.14, Math.sin(a) * 1.25]}>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial color="#fffbeb" emissive="#fbbf24" emissiveIntensity={2.2} />
            </mesh>
          );
        })}
      </group>

      {/* Long Royal Teak Durbar / Banquet Table with Gilded Centerpieces */}
      <group position={[0, 0, -0.8]}>
        <mesh castShadow receiveShadow position={[0, 0.92, 0]}>
          <boxGeometry args={[2.4, 0.14, 7.6]} />
          <meshStandardMaterial map={woodTex} roughness={0.38} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[1.6, 0.88, 6.4]} />
          <meshStandardMaterial color="#4a2b18" roughness={0.62} />
        </mesh>
        {/* Golden Candelabras & Royal Silverware along Table */}
        {[-2.2, 0, 2.2].map((tz, i) => (
          <mesh key={`cd-${i}`} castShadow position={[0, 1.32, tz]}>
            <cylinderGeometry args={[0.08, 0.18, 0.68, 12]} />
            <meshStandardMaterial color="#e8be4a" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
      </group>

      {/* Nawab seated at head of table + Aristocratic Guests & British Officials */}
      <StylizedPerson3D position={[0, 0, -4.1]} shirtColor="#9b1c31" pantsColor="#f4ead6" hat="turban" scale={1.12} />
      <StylizedPerson3D position={[-1.75, 0, -2.2]} shirtColor="#1e3a5f" pantsColor="#1e293b" rotationY={Math.PI / 2} scale={1.04} />
      <StylizedPerson3D position={[1.75, 0, -2.2]} shirtColor="#ebe1cb" pantsColor="#f4ead6" rotationY={-Math.PI / 2} hat="turban" scale={1.04} />
      <StylizedPerson3D position={[-1.75, 0, 0.2]} shirtColor="#0f5432" pantsColor="#f4ead6" rotationY={Math.PI / 2} hat="turban" scale={1.04} />
      <StylizedPerson3D position={[1.75, 0, 0.2]} shirtColor="#334155" pantsColor="#1e293b" rotationY={-Math.PI / 2} scale={1.04} />
      <StylizedPerson3D position={[-1.75, 0, 2.2]} shirtColor="#7c2d12" pantsColor="#f4ead6" rotationY={Math.PI / 2} hat="turban" scale={1.04} />
      <StylizedPerson3D position={[1.75, 0, 2.2]} shirtColor="#e5dfd0" pantsColor="#1f2937" rotationY={-Math.PI / 2} scale={1.04} />
    </group>
  );
};

/**
 * CUE 11 (1:40): 7 April 1888 Devastating Cyclone/Tornado Hitting Ahsan Manzil & Andarmahal!
 */
export const Cyclone1888Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const lightning = (localT > 2.1 && localT < 2.35) || (localT > 6.4 && localT < 6.62) ? 2.4 : 0.42;
  const windSway = Math.sin(localT * 7.5) * 0.24;

  const rainDrops = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; spd: number }> = [];
    for (let i = 0; i < 65; i++) {
      arr.push({
        x: ((i * 7.3) % 34) - 17,
        y: (i * 2.7) % 18,
        z: ((i * 5.1) % 24) - 6,
        spd: 14 + (i % 5) * 2.5,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      <color attach="background" args={[lightning > 1 ? '#5c6978' : '#1b222c']} />
      <fog attach="fog" args={['#242c36', 18, 72]} />
      <ambientLight intensity={lightning * 0.55} color="#9bb2cc" />
      <directionalLight castShadow position={[-14, 22, 16]} intensity={lightning * 1.35} color="#cfe0f5" />

      <AhsanManzil3D
        t={localT}
        condition="faded"
        showLotusDome={false}
        showAndarmahal
        andarmahalRuined
        flagEra="none"
        skylineDensity={0.1}
        mood={ERA_MOODS.ruin_overcast}
      />

      {/* Fiercely Bending / Snapped Trees in Storm */}
      <group position={[-11.5, 0, 6.2]} rotation={[0, 0, 0.42 + windSway]}>
        <FacetedTree3D position={[0, 0, 0]} scale={1.45} />
      </group>
      <group position={[11.2, 0, 6.5]} rotation={[0, 0, 0.55 + windSway * 1.1]}>
        <FacetedTree3D position={[0, 0, 0]} scale={1.4} />
      </group>

      {/* Flying Roof Debris Swirling Away from Andarmahal */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={`deb-${i}`}
          position={[-14 + ((localT * 4.5 + i * 3.1) % 18), 5.5 + Math.sin(localT * 4 + i) * 2.2, 2 + (i % 3) * 2.5]}
          rotation={[localT * 3.2 + i, localT * 2.5, i]}
        >
          <boxGeometry args={[1.6, 0.16, 0.42]} />
          <meshStandardMaterial color="#593a24" roughness={0.9} />
        </mesh>
      ))}

      {/* Diagonal Slashing 3D Rain Streaks */}
      {rainDrops.map((r, i) => {
        const ry = 18 - ((r.y + localT * r.spd) % 18);
        return (
          <mesh key={`rn-${i}`} position={[r.x + (18 - ry) * 0.18, ry, r.z]} rotation={[0, 0, 0.25]}>
            <cylinderGeometry args={[0.022, 0.022, 1.35, 4]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.45} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * CUE 13 (2:00 — SHOWSTOPPER!): 7 December 1901 — First Electric Streetlights in Dhaka Lit from Ahsan Manzil!
 */
export const Electricity1901NightScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  // Lights switch ON in a dramatic cascade starting at localT = 1.6s!
  const isLit = localT >= 1.6;
  const glowFrac = isLit ? Math.min(1, (localT - 1.6) / 0.8) : 0;

  return (
    <group>
      <color attach="background" args={['#091020']} />
      <fog attach="fog" args={['#0d1528', 22, 88]} />
      <ambientLight intensity={0.28 + glowFrac * 0.24} color="#7e99c8" />
      <directionalLight position={[12, 18, 16]} intensity={0.45 + glowFrac * 0.45} color={isLit ? '#ffdf9e' : '#8aa5d4'} />

      <AhsanManzil3D
        t={localT}
        condition="pristine"
        showLotusDome
        warmLights={isLit}
        flagEra="british"
        skylineDensity={0.25}
        mood={{
          ...ERA_MOODS.tomb_twilight,
          waterColor: '#102438',
          mutedGrass: true,
        }}
      />

      {/* Row of Historic 1901 Cast-Iron Electric Street Lamp Posts along Buriganga Embankment Road! */}
      {[-12, -8, -4, 0, 4, 8, 12].map((lx, idx) => {
        const lampDelay = 1.6 + idx * 0.16;
        const lampOn = localT >= lampDelay;
        const lampInt = lampOn ? Math.min(1, (localT - lampDelay) / 0.35) : 0;
        return (
          <group key={`lamp-${idx}`} position={[lx, 0, 12.6]}>
            <mesh castShadow position={[0, 2.3, 0]}>
              <cylinderGeometry args={[0.075, 0.13, 4.6, 10]} />
              <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.4} />
            </mesh>
            {/* Glowing incandescent globe */}
            <mesh position={[0, 4.78, 0]}>
              <sphereGeometry args={[0.32, 14, 14]} />
              <meshStandardMaterial
                color={lampOn ? '#fffbeb' : '#475569'}
                emissive="#fbbf24"
                emissiveIntensity={lampInt * 4.2}
              />
            </mesh>
            {/* Soft golden volumetric halo */}
            {lampOn && (
              <mesh position={[0, 4.78, 0]}>
                <sphereGeometry args={[0.92 * lampInt, 12, 12]} />
                <meshBasicMaterial color="#fde047" transparent opacity={0.22 * lampInt} depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Warm golden lighting spilling over palace & river once switched on */}
      {isLit && (
        <>
          <pointLight position={[0, 5.5, 11.5]} intensity={26 * glowFrac} distance={28} color="#ffd478" />
          <pointLight position={[-8, 5.5, 11.5]} intensity={18 * glowFrac} distance={22} color="#ffd478" />
          <pointLight position={[8, 5.5, 11.5]} intensity={18 * glowFrac} distance={22} color="#ffd478" />
        </>
      )}

      {/* Nawab Ahsanullah & British Lieutenant-Governor on Upper Balcony flipping the switch! */}
      <StylizedPerson3D position={[0, 4.9, 2.5]} shirtColor="#9b1c31" pantsColor="#f4ead6" hat="turban" scale={1.06} />
      <StylizedPerson3D position={[1.4, 4.9, 2.5]} shirtColor="#f2eee4" pantsColor="#1e293b" hat="colonial" scale={1.06} />

      {/* Cheering Amazed Crowd Below on the Illuminated Street */}
      {[-7.5, -5.2, -2.8, -0.4, 2.1, 4.6, 7.2].map((cx, i) => (
        <group key={`ec-${i}`} position={[cx, isLit ? Math.abs(Math.sin(localT * 6 + i)) * 0.12 : 0, 10.6]}>
          <StylizedPerson3D position={[0, 0, 0]} shirtColor={i % 2 === 0 ? '#f1ece0' : '#d6cdb8'} pantsColor="#262c36" rotationY={Math.PI} scale={1.02} />
        </group>
      ))}
    </group>
  );
};

/**
 * CUE 14 (2:10): 16 December 1901 — Quiet Grief Inside Palace While New Streetlamps Shine Outside!
 */
export const NawabGrief1901Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getWoodTextures(4, 4).map, []);
  const pinkTex = useMemo(() => getPinkPalaceTextures('faded', 2, 2), []);

  return (
    <group>
      <color attach="background" args={['#090e1c']} />
      <ambientLight intensity={0.24} color="#7c92b8" />
      <pointLight position={[0, 1.8, 0.8]} intensity={14 + Math.sin(localT * 9) * 1.8} distance={12} color="#ffb347" />

      {/* Dark Quiet Chamber Floor & Tall Arched Window */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} />
      </mesh>
      {[-4.4, 4.4].map((px, i) => (
        <mesh key={`gw-${i}`} receiveShadow position={[px, 3.2, -4.4]}>
          <boxGeometry args={[5.4, 6.4, 0.45]} />
          <meshStandardMaterial map={pinkTex.map} roughness={0.85} />
        </mesh>
      ))}
      <mesh receiveShadow position={[0, 5.5, -4.4]}>
        <boxGeometry args={[4.2, 1.8, 0.45]} />
        <meshStandardMaterial map={pinkTex.map} roughness={0.85} />
      </mesh>
      <mesh receiveShadow position={[0, 0.65, -4.4]}>
        <boxGeometry args={[4.2, 1.3, 0.45]} />
        <meshStandardMaterial map={pinkTex.map} roughness={0.85} />
      </mesh>

      {/* OUTSIDE THE WINDOW: Bright Golden 1901 Electric Streetlamps Glowing in the Night! */}
      {[-2.2, 0, 2.2].map((lx, i) => (
        <group key={`ol-${i}`} position={[lx, 2.6, -8.8]}>
          <mesh>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshStandardMaterial color="#fffbeb" emissive="#fbbf24" emissiveIntensity={4.0} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.75, 12, 12]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Draped Empty Royal Nawab Chair + White Flowers & Flickering Mourning Candles */}
      <group position={[0, 0, -1.4]}>
        <mesh castShadow position={[0, 0.65, 0]}>
          <boxGeometry args={[1.45, 1.3, 1.25]} />
          <meshStandardMaterial color="#5c1d24" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0, 1.65, -0.52]}>
          <boxGeometry args={[1.45, 1.65, 0.2]} />
          <meshStandardMaterial color="#4a161c" roughness={0.78} />
        </mesh>
        {/* White mourning garland draped gently on seat */}
        <mesh position={[0, 1.34, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.09, 8, 18]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
      </group>

      {/* Flickering Brass Candle Holders in Foreground */}
      {[-1.8, -0.9, 0.9, 1.8].map((cx, i) => {
        const fl = 0.9 + Math.sin(localT * 11 + i * 1.7) * 0.16;
        return (
          <group key={`mc-${i}`} position={[cx, 0, 1.15]}>
            <mesh castShadow position={[0, 0.52, 0]}>
              <cylinderGeometry args={[0.06, 0.16, 1.04, 10]} />
              <meshStandardMaterial color="#c99b3b" metalness={0.78} roughness={0.3} />
            </mesh>
            <mesh castShadow position={[0, 1.22, 0]}>
              <cylinderGeometry args={[0.055, 0.06, 0.42, 10]} />
              <meshStandardMaterial color="#f8f2e4" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.5, 0]} scale={[fl, fl * 1.35, fl]}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshStandardMaterial color="#fef08a" emissive="#f97316" emissiveIntensity={3.2} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * CUE 16 (2:30): 30 December 1906 — All-India Muslim League Founding Conference (Nawab Salimullah Proposing!).
 */
export const MuslimLeague1906Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getWoodTextures(4, 4).map, []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const bannerTex = useMemo(() => getBanglaPlacardTexture('৩০ ডিসেম্বর ১৯০৬ · ঢাকা', 'মুসলিম লীগ প্রতিষ্ঠা · নবাব সলিমুল্লাহ', '#064e3b', '#fef08a', '#eab308'), []);
  const raiseFrac = Math.max(0, Math.min(1, (localT - 2.6) / 1.4));

  const delegates = useMemo(() => {
    const arr: Array<{ x: number; z: number; col: string; idx: number }> = [];
    const cols = ['#1e293b', '#3f2e26', '#14532d', '#334155', '#4c1d24', '#ebe3d2'];
    for (let r = 0; r < 4; r++) {
      for (let c = -3; c <= 3; c++) {
        if (c === 0) continue;
        arr.push({ x: c * 1.25, z: -0.2 + r * 1.55, col: cols[(Math.abs(c) + r * 2) % cols.length], idx: r * 7 + c + 10 });
      }
    }
    return arr;
  }, []);

  return (
    <group>
      <color attach="background" args={['#241a14']} />
      <ambientLight intensity={0.6} />
      <hemisphereLight args={['#ffecd2', '#3c2b1e', 0.72]} />
      <directionalLight castShadow position={[0, 10, 6]} intensity={1.7} color="#ffe7bc" />
      <pointLight position={[0, 5.5, -2.5]} intensity={16} distance={20} color="#ffd48a" />

      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 18]} />
        <meshStandardMaterial map={floorTex} roughness={0.5} />
      </mesh>
      <mesh receiveShadow position={[0, 3.8, -6.2]}>
        <boxGeometry args={[16, 7.6, 0.45]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.82} />
      </mesh>
      {/* Conference Hall Banner positioned cleanly below top HUD */}
      <mesh position={[0, 3.55, -5.9]}>
        <boxGeometry args={[4.4, 1.42, 0.08]} />
        <meshStandardMaterial map={bannerTex} roughness={0.5} />
      </mesh>

      {/* Raised Stage + Nawab Salimullah Presenting Resolution */}
      <group position={[0, 0, -4.4]}>
        <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
          <boxGeometry args={[9.2, 1.1, 2.8]} />
          <meshStandardMaterial color="#4a2b18" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 1.65, 0.95]}>
          <boxGeometry args={[0.95, 1.1, 0.65]} />
          <meshStandardMaterial color="#3c2212" roughness={0.55} />
        </mesh>
        <StylizedPerson3D position={[0, 1.1, 0.42]} shirtColor="#14532d" pantsColor="#f4ead6" hat="turban" scale={1.1} />
        <StylizedPerson3D position={[-2.4, 1.1, 0.1]} shirtColor="#1e293b" pantsColor="#e8e1d1" hat="cap" scale={1.02} />
        <StylizedPerson3D position={[2.4, 1.1, 0.1]} shirtColor="#4c1d24" pantsColor="#e8e1d1" hat="turban" scale={1.02} />
      </group>

      {/* Delegates Raising Hands in Unanimous Support */}
      {delegates.map((d) => (
        <group key={`dl-${d.idx}`} position={[d.x, 0, d.z]}>
          <StylizedPerson3D position={[0, 0, 0]} shirtColor={d.col} pantsColor="#f0e8d8" rotationY={Math.PI} hat={d.idx % 2 === 0 ? 'cap' : 'turban'} scale={1.0} />
          {raiseFrac > 0.1 && (
            <mesh castShadow position={[0.26, 1.35 + raiseFrac * 0.25, 0]} rotation={[0, 0, -0.25]}>
              <cylinderGeometry args={[0.052, 0.058, 0.68, 8]} />
              <meshStandardMaterial color={d.col} roughness={0.8} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

/**
 * CUE 17 (2:40): 1911 Revocation of Partition Map (Dhaka -> Kolkata) & Open Estate Debt Ledger!
 */
export const RevocationDebt1911Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);
  const mapTex = useMemo(() => getBengal1905MapTexture(), []);
  const ledgerTex = useMemo(() => getDebtLedger1911Texture(), []);
  const shiftFrac = Math.max(0, Math.min(1, localT / 3.5));

  return (
    <group>
      <color attach="background" args={['#181412']} />
      <ambientLight intensity={0.54} />
      <directionalLight castShadow position={[4, 10, 5]} intensity={1.75} color="#f5dfbe" />

      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[16, 0.7, 9.8]} />
        <meshStandardMaterial map={woodTex} roughness={0.55} />
      </mesh>

      {/* LEFT: Vintage Partition Map with Capital Pin Moving Back from Dhaka -> Kolkata */}
      <group position={[-2.9, 0.02, 0]}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.4, 5.4]} />
          <meshStandardMaterial map={mapTex} roughness={0.84} />
        </mesh>
        {/* Sliding Capital Marker moving West back to Kolkata */}
        <group position={[0.9 - shiftFrac * 1.65, 0.08, 0.4 + shiftFrac * 0.38]}>
          <mesh castShadow position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.85, 10]} />
            <meshStandardMaterial color="#e5b842" metalness={0.8} />
          </mesh>
          <mesh castShadow position={[0, 0.92, 0]}>
            <sphereGeometry args={[0.24, 14, 14]} />
            <meshStandardMaterial color="#b91c1c" emissive="#991b1b" emissiveIntensity={0.4} />
          </mesh>
        </group>
      </group>

      {/* RIGHT: Open Heavy Nawab Estate Debt Ledger ("COURT OF WARDS" stamped in red!) */}
      <group position={[2.8, 0.16, 0.2]} rotation={[0, -0.1, 0]}>
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[5.5, 0.26, 4.2]} />
          <meshStandardMaterial color="#4a221c" roughness={0.7} />
        </mesh>
        <mesh receiveShadow position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.2, 3.9]} />
          <meshStandardMaterial map={ledgerTex} roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 23 (3:40): 1992–Today Restored Ahsan Manzil National Museum Gallery (4,077+ Artifacts & Buriganga Outside!).
 */
export const AhsanMuseumGalleryScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const tileTex = useMemo(() => getAhsanCeramicTileTexture(8, 8), []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const p0 = useMemo(() => getMuseumPaintingTexture(0), []);
  const p1 = useMemo(() => getMuseumPaintingTexture(1), []);
  const p2 = useMemo(() => getMuseumPaintingTexture(2), []);
  const signTex = useMemo(() => getBanglaPlacardTexture('আহসান মঞ্জিল জাদুঘর', '৪,০৭৭+ ঐতিহাসিক নিদর্শন · ১৯৯২', '#1e293b', '#fde047', '#d97706'), []);

  return (
    <group>
      <color attach="background" args={['#9ec8e4']} />
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#eef6ff', '#6c5a4c', 0.82]} />
      <directionalLight castShadow position={[6, 10, 8]} intensity={1.75} color="#fff5e0" />

      {/* Gleaming Restored Ceramic Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={tileTex} roughness={0.28} />
      </mesh>
      {/* Cream Gallery Back Wall with Arched Window on Right showing Buriganga */}
      <mesh receiveShadow position={[-2.2, 3.2, -4.6]}>
        <boxGeometry args={[10.5, 6.4, 0.45]} />
        <meshStandardMaterial map={plasterTex.map} color="#f5efe2" roughness={0.78} />
      </mesh>
      {/* River outside right gallery window */}
      <mesh position={[5.2, -0.2, -10.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 14]} />
        <meshStandardMaterial color="#2a728c" roughness={0.18} metalness={0.35} />
      </mesh>

      {/* Framed Historic Paintings + Museum Signboard */}
      {[
        [-5.2, 3.2, p0],
        [-2.2, 3.2, p1],
        [0.8, 3.2, p2],
      ].map(([px, py, tex], i) => (
        <group key={`mp-${i}`} position={[px as number, py as number, -4.3]}>
          <mesh castShadow>
            <boxGeometry args={[2.15, 1.55, 0.1]} />
            <meshStandardMaterial color="#59351c" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[1.92, 1.32]} />
            <meshStandardMaterial map={tex as THREE.CanvasTexture} roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.85, -4.32]}>
        <boxGeometry args={[2.8, 0.9, 0.06]} />
        <meshStandardMaterial map={signTex} roughness={0.5} />
      </mesh>

      {/* Glass Exhibition Display Showcases with Nawabi Silver/Gold Artifacts */}
      {[
        [-2.6, -1.2, '#e8be4a'],
        [0.4, -0.8, '#cbd5e1'],
        [2.8, -1.5, '#f59e0b'],
      ].map(([cx, cz, artCol], i) => (
        <group key={`sc-${i}`} position={[cx as number, 0, cz as number]}>
          <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
            <boxGeometry args={[1.45, 1.12, 1.15]} />
            <meshStandardMaterial color="#f4efe6" roughness={0.55} />
          </mesh>
          {/* Illuminated Royal Artifact inside Glass Case */}
          <mesh castShadow position={[0, 1.48, 0]} rotation={[0, localT * 0.6 + i, 0]}>
            {i === 0 ? <octahedronGeometry args={[0.28, 0]} /> : i === 1 ? <cylinderGeometry args={[0.16, 0.24, 0.52, 12]} /> : <torusGeometry args={[0.24, 0.08, 10, 18]} />}
            <meshStandardMaterial color={artCol as string} metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Glass Vitrine Box */}
          <mesh position={[0, 1.56, 0]}>
            <boxGeometry args={[1.38, 0.92, 1.08]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.08} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Modern Museum Visitors Exploring */}
      <StylizedPerson3D position={[-2.2, 0, 1.1]} shirtColor="#2563eb" pantsColor="#1e293b" rotationY={Math.PI + 0.15} scale={1.03} />
      <StylizedPerson3D position={[0.2, 0, 1.35]} shirtColor="#e11d48" pantsColor="#1e293b" rotationY={Math.PI - 0.1} scale={1.0} />
      <StylizedPerson3D position={[2.4, 0, 0.85]} shirtColor="#0f766e" pantsColor="#334155" rotationY={Math.PI + 0.25} scale={1.02} />
    </group>
  );
};
