import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getCheckeredFloorTexture,
  getGrassTexture,
  getPlasterTextures,
  getWoodTextures,
} from './heritageTextures';
import {
  getBanglaPlacardTexture,
  getBlackboardTexture,
  getBengal1905MapTexture,
  getCurzonBrickTextures,
  getFoundationStoneTexture,
  getJaliTexture,
  getPartition1947MapTexture,
} from './curzonTextures';
import { CurzonChhatri3D, CurzonFlag3D, CurzonHall3D, StylizedPerson3D } from './CurzonHall3D';
import { ERA_MOODS, HeritageSkyAndLights, FacetedTree3D } from './HeritageProps3D';

/**
 * CUE 4 (0:30): Macro 3D close-up of the 19 February 1904 Foundation Stone ceremony.
 */
export const FoundationStoneScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const brickTex = useMemo(() => getCurzonBrickTextures('fresh', 2, 2), []);
  const stoneTex = useMemo(() => getFoundationStoneTexture(), []);
  const plasterTex = useMemo(() => getPlasterTextures('sandstone', 2, 2), []);

  // Gentle trowel lowering animation setting mortar
  const trowelDip = Math.sin(localT * 1.8) * 0.08;
  const stoneLower = Math.max(0, 0.35 - localT * 0.14);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.british_street} t={localT} shadowRadius={14} />

      {/* Courtyard stone ground */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#bfa98c" roughness={0.92} />
      </mesh>

      {/* Partial fresh brick base wall of Curzon Hall entrance rising behind */}
      <mesh castShadow receiveShadow position={[0, 2.4, -2.8]}>
        <boxGeometry args={[12, 4.8, 1.2]} />
        <meshStandardMaterial map={brickTex.map} bumpMap={brickTex.bumpMap} bumpScale={0.05} roughness={0.86} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.35, -1.8]}>
        <boxGeometry args={[5.4, 0.7, 2.2]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.8} />
      </mesh>

      {/* Hero Masonry Pedestal holding the 19 Feb 1904 Foundation Stone */}
      <group position={[0, 0.7, -0.4]}>
        <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[3.4, 0.9, 1.55]} />
          <meshStandardMaterial map={brickTex.map} bumpMap={brickTex.bumpMap} bumpScale={0.06} roughness={0.86} />
        </mesh>
        {/* Fresh pale lime mortar layer */}
        <mesh receiveShadow position={[0, 0.93, 0]}>
          <boxGeometry args={[3.15, 0.08, 1.38]} />
          <meshStandardMaterial color="#e8decb" roughness={0.92} />
        </mesh>
        {/* Engraved Dark Granite Foundation Stone Plaque */}
        <group position={[0, 1.48 + stoneLower, 0.06]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.95, 1.12, 1.18]} />
            <meshStandardMaterial color="#34363a" roughness={0.48} metalness={0.12} />
          </mesh>
          {/* Front engraved face */}
          <mesh position={[0, 0, 0.6]}>
            <planeGeometry args={[2.8, 1.02]} />
            <meshStandardMaterial
              map={stoneTex.map}
              bumpMap={stoneTex.bumpMap}
              bumpScale={0.03}
              roughness={0.38}
              metalness={0.18}
            />
          </mesh>
        </group>

        {/* Ceremonial Golden Silver-Brass Trowel resting / tapping mortar */}
        <group position={[1.38, 1.08 + trowelDip, 0.72]} rotation={[0.25, -0.45, 0.35]}>
          <mesh castShadow position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.045, 0.38, 10]} />
            <meshStandardMaterial color="#593218" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -0.28, 0.04]} rotation={[0.15, 0, 0]}>
            <coneGeometry args={[0.16, 0.36, 4]} />
            <meshStandardMaterial color="#e8c35c" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>

        {/* Ceremonial velvet velvet-ribbon stanchion posts */}
        {[-2.1, 2.1].map((px, i) => (
          <mesh key={`st-${i}`} castShadow position={[px, 0.55, 0.9]}>
            <cylinderGeometry args={[0.05, 0.08, 1.1, 10]} />
            <meshStandardMaterial color="#d9aa3c" metalness={0.78} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* Lord Curzon (ceremonial white Viceroy coat & pith helmet) on left */}
      <StylizedPerson3D position={[-2.55, 0, 0.1]} shirtColor="#f2eee4" pantsColor="#222a38" rotationY={0.55} scale={1.18} hat />
      {/* Two Bhawal Princes (royal deep-burgundy & gold zamindar sherwanis + turbans) on right */}
      <StylizedPerson3D position={[2.45, 0, 0.05]} shirtColor="#8b1e3f" pantsColor="#f0e7d5" rotationY={-0.55} scale={1.15} hat="turban" />
      <StylizedPerson3D position={[3.65, 0, -0.4]} shirtColor="#1e4d4f" pantsColor="#f0e7d5" rotationY={-0.7} scale={1.12} hat="turban" />
      {/* British officer aide */}
      <StylizedPerson3D position={[-3.75, 0, -0.5]} shirtColor="#c8b38a" pantsColor="#3b3328" rotationY={0.7} scale={1.12} hat />
    </group>
  );
};

/**
 * CUE 6 (0:50): Indo-Saracenic Architectural Detail Close-Up (Horseshoe arch + Chhatri + Jali)
 * paired side-by-side with a 3D sandstone Fatehpur Sikri Diwan-i-Khas comparison model!
 */
export const ArchitectureCloseupScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const brickTex = useMemo(() => getCurzonBrickTextures('fresh', 2, 2), []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 2, 2), []);
  const jaliTex = useMemo(() => getJaliTexture(2, 1), []);
  const sandstoneTex = useMemo(() => getPlasterTextures('sandstone', 2, 2), []);
  const signCurzon = useMemo(() => getBanglaPlacardTexture('কার্জন হল · ঢাকা', 'লাল ইট ও খাঁজকাটা খিলান', '#2b1814', '#ffe066', '#d97706'), []);
  const signFatehpur = useMemo(() => getBanglaPlacardTexture('ফতেহপুর সিক্রি · অনুপ্রেরণা', 'দেওয়ান-ই-খাস (মোগল)', '#2b1e14', '#f8e5b8', '#b45309'), []);

  const brickMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: brickTex.map, bumpMap: brickTex.bumpMap, bumpScale: 0.06, roughness: 0.85 }),
    [brickTex]
  );
  const creamMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: plasterTex.map, color: '#f4ead8', roughness: 0.72 }),
    [plasterTex]
  );
  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e8bc4a', metalness: 0.8, roughness: 0.25 }),
    []
  );
  const sandMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: sandstoneTex.map, color: '#c97856', roughness: 0.82 }),
    [sandstoneTex]
  );

  // Extruded ornate cusped horseshoe arch showcase wall
  const archGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-2.3, 0); sh.lineTo(2.3, 0); sh.lineTo(2.3, 4.4); sh.lineTo(-2.3, 4.4); sh.closePath();
    const h = new THREE.Path();
    h.moveTo(-1.25, 0);
    h.lineTo(-1.25, 1.85);
    h.quadraticCurveTo(-1.52, 2.45, -1.05, 3.05);
    h.quadraticCurveTo(-0.55, 3.55, 0, 3.72);
    h.quadraticCurveTo(0.55, 3.55, 1.05, 3.05);
    h.quadraticCurveTo(1.52, 2.45, 1.25, 1.85);
    h.lineTo(1.25, 0);
    h.closePath();
    sh.holes.push(h);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.65, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 });
    g.translate(0, 0, -0.325);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={localT} shadowRadius={18} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color="#c8b396" roughness={0.92} />
      </mesh>

      {/* LEFT HERO: Full-Scale Curzon Hall Horseshoe Arch, Jali Panel & Rooftop Chhatri */}
      <group position={[-1.45, 0, 0]}>
        <mesh position={[0, 2.2, -1.2]}>
          <boxGeometry args={[4.4, 4.3, 1.8]} />
          <meshStandardMaterial color="#1d120e" roughness={0.92} />
        </mesh>
        <mesh castShadow receiveShadow geometry={archGeo} position={[0, 0, 0]} material={brickMat} />
        {/* White fluted side colonnettes */}
        {[-2.18, 2.18].map((cx, i) => (
          <mesh key={`ac-${i}`} castShadow position={[cx, 2.2, 0.36]} material={creamMat}>
            <cylinderGeometry args={[0.14, 0.16, 4.35, 12]} />
          </mesh>
        ))}
        {/* Carved Jali lattice screen inset */}
        <mesh castShadow position={[0, 0.6, 0.36]}>
          <boxGeometry args={[2.55, 1.1, 0.14]} />
          <meshStandardMaterial map={jaliTex.map} bumpMap={jaliTex.bumpMap} bumpScale={0.07} roughness={0.78} />
        </mesh>
        {/* Sloped Chhajja eave + brackets */}
        <mesh castShadow position={[0, 4.42, 0.56]} rotation={[0.28, 0, 0]} material={creamMat}>
          <boxGeometry args={[4.85, 0.16, 0.95]} />
        </mesh>
        {[-1.8, -0.9, 0, 0.9, 1.8].map((bx, i) => (
          <mesh key={`ab-${i}`} castShadow position={[bx, 4.18, 0.42]} material={creamMat}>
            <boxGeometry args={[0.15, 0.38, 0.44]} />
          </mesh>
        ))}
        {/* Crowning Mughal Chhatri dome right above */}
        <CurzonChhatri3D position={[0, 4.5, 0]} scale={0.92} brickMat={brickMat} creamMat={creamMat} goldMat={goldMat} />

        {/* Label Plaque placed cleanly at mid-lower base */}
        <mesh castShadow position={[0, 0.85, 1.25]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[2.35, 0.78, 0.08]} />
          <meshStandardMaterial map={signCurzon} roughness={0.5} />
        </mesh>
      </group>

      {/* RIGHT SIDE-BY-SIDE COMPARISON: Rotating 3D Fatehpur Sikri Diwan-i-Khas Miniature */}
      <group position={[2.45, 0, 0.55]}>
        {/* Museum display plinth */}
        <mesh castShadow receiveShadow position={[0, 1.15, 0]}>
          <boxGeometry args={[2.3, 2.3, 2.3]} />
          <meshStandardMaterial color="#34261c" roughness={0.62} />
        </mesh>
        <group position={[0, 2.32, 0]} rotation={[0, localT * 0.25, 0]}>
          {/* Sandstone Diwan-i-Khas cube pavilion */}
          <mesh castShadow receiveShadow position={[0, 0.78, 0]} material={sandMat}>
            <boxGeometry args={[1.85, 1.56, 1.85]} />
          </mesh>
          {/* Overhanging red sandstone chhajja */}
          <mesh castShadow position={[0, 1.58, 0]} material={sandMat}>
            <boxGeometry args={[2.25, 0.12, 2.25]} />
          </mesh>
          {/* 4 corner Fatehpur Sikri sandstone chhatris */}
          {[
            [-0.7, -0.7],
            [0.7, -0.7],
            [-0.7, 0.7],
            [0.7, 0.7],
          ].map(([cx, cz], i) => (
            <CurzonChhatri3D key={`fs-${i}`} position={[cx, 1.62, cz]} scale={0.28} brickMat={sandMat} creamMat={creamMat} goldMat={goldMat} />
          ))}
        </group>
        {/* Label Plaque cleanly positioned on plinth face */}
        <mesh castShadow position={[0, 1.22, 1.2]} rotation={[0, 0, 0]}>
          <boxGeometry args={[2.15, 0.74, 0.06]} />
          <meshStandardMaterial map={signFatehpur} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 7 (1:00): 1905 Partition of Bengal 3D Parchment Map Table + Glowing Divider + Rising Ramna Buildings.
 */
export const Partition1905MapScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);
  const mapTex = useMemo(() => getBengal1905MapTexture(), []);
  const splitFrac = Math.max(0.05, Math.min(1, localT / 3.4));
  const pinDrop = Math.max(0, 1.8 - localT * 0.9);
  const bldgRise = Math.max(0.02, Math.min(1, (localT - 2.6) / 3.2));

  return (
    <group>
      <color attach="background" args={['#1d140e']} />
      <ambientLight intensity={0.58} />
      <directionalLight castShadow position={[4, 10, 6]} intensity={1.9} color="#ffe9c4" shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[1.2, 4.2, 0.8]} intensity={12} distance={16} color="#ffcf88" />

      {/* Teak Council Table */}
      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[12.5, 0.7, 9.8]} />
        <meshStandardMaterial map={woodTex} roughness={0.55} />
      </mesh>
      {/* Rolled Parchment Map Sheet */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 8.6]} />
        <meshStandardMaterial map={mapTex} roughness={0.82} />
      </mesh>
      {/* Brass corner weights */}
      {[[-4.1, -4.0], [4.1, -4.0], [-4.1, 4.0], [4.1, 4.0]].map(([wx, wz], i) => (
        <mesh key={`bw-${i}`} castShadow position={[wx, 0.14, wz]}>
          <cylinderGeometry args={[0.24, 0.28, 0.24, 16]} />
          <meshStandardMaterial color="#d4a644" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}

      {/* Glowing 1905 Partition Line dividing Bengal */}
      <mesh position={[0.02, 0.08, -2.0 + splitFrac * 2.2]}>
        <boxGeometry args={[0.12, 0.06, splitFrac * 4.5]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.65} />
      </mesh>

      {/* Crimson 3D Capital Pin dropping onto Dhaka (East Bengal & Assam Capital!) */}
      <group position={[1.42, 0.04 + pinDrop, 0.68]}>
        <mesh castShadow position={[0, 0.55, 0]}>
          <coneGeometry args={[0.12, 0.85, 12]} />
          <meshStandardMaterial color="#e5c05b" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh castShadow position={[0, 1.05, 0]}>
          <sphereGeometry args={[0.28, 16, 16]} />
          <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.35} roughness={0.25} />
        </mesh>
        {/* Expanding golden capital ring */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35 + (localT % 1.4) * 0.4, 0.44 + (localT % 1.4) * 0.4, 24]} />
          <meshBasicMaterial color="#dc2626" transparent opacity={0.75 * (1 - (localT % 1.4) / 1.4)} />
        </mesh>
      </group>

      {/* Rising Miniature 3D Ramna Colonial/Heritage Buildings around Dhaka */}
      {[
        [1.95, 0.18, 0.55, 0.36],
        [0.85, 1.15, 0.44, 0.3],
        [2.25, 1.18, 0.48, 0.32],
        [1.45, -0.35, 0.62, 0.42],
      ].map(([bx, bz, bw, bh], i) => (
        <group key={`mb-${i}`} position={[bx, 0.03, bz]} scale={[1, bldgRise, 1]}>
          <mesh castShadow position={[0, bh / 2, 0]}>
            <boxGeometry args={[bw, bh, bw * 0.7]} />
            <meshStandardMaterial color="#a6362b" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0, bh + 0.08, 0]}>
            <sphereGeometry args={[bw * 0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#f2e6d0" roughness={0.65} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * CUE 10 (1:30): 1921 Dhaka University Science Laboratory Interior (Test tubes, Globe, Blackboard, Students).
 */
export const ScienceLab1921Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(7, 7), []);
  const plasterTex = useMemo(() => getPlasterTextures('interior', 3, 2), []);
  const woodTex = useMemo(() => getWoodTextures(2, 2).map, []);
  const boardTex = useMemo(() => getBlackboardTexture('science1921'), []);
  const brickTex = useMemo(() => getCurzonBrickTextures('fresh', 2, 2), []);

  return (
    <group>
      <color attach="background" args={['#2b251f']} />
      <ambientLight intensity={0.65} />
      <hemisphereLight args={['#fff5dc', '#5c4b3a', 0.72]} />
      <directionalLight castShadow position={[6, 9, 8]} intensity={1.7} color="#ffecc8" />
      <pointLight position={[0, 4.6, 1.5]} intensity={14} distance={18} color="#ffdfaa" />

      {/* Checkered Marble Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={floorTex} roughness={0.35} />
      </mesh>
      {/* Ceiling & Cream Plaster Back + Side Walls */}
      <mesh receiveShadow position={[0, 3.2, -4.6]}>
        <boxGeometry args={[14, 6.4, 0.4]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.85} />
      </mesh>
      {[-6.5, 6.5].map((wx, i) => (
        <mesh key={`lw-${i}`} receiveShadow position={[wx, 3.2, 0]}>
          <boxGeometry args={[0.4, 6.4, 14]} />
          <meshStandardMaterial map={brickTex.map} roughness={0.86} />
        </mesh>
      ))}

      {/* Large Wooden-Framed Blackboard with Physics / Math / Chemistry Equations */}
      <mesh castShadow position={[0, 2.75, -4.32]}>
        <boxGeometry args={[6.4, 2.75, 0.12]} />
        <meshStandardMaterial map={boardTex} roughness={0.8} />
      </mesh>

      {/* Main Front Science Demonstration Bench */}
      <group position={[0, 0, -1.65]}>
        <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
          <boxGeometry args={[5.4, 1.12, 1.35]} />
          <meshStandardMaterial map={woodTex} roughness={0.55} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 1.14, 0]}>
          <boxGeometry args={[5.55, 0.08, 1.48]} />
          <meshStandardMaterial color="#25282c" roughness={0.42} />
        </mesh>
        {/* Brass Antique Terrestrial Globe rotating gently */}
        <group position={[-1.9, 1.56, 0.1]} rotation={[0, localT * 0.45, 0.22]}>
          <mesh castShadow position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 0.14, 12]} />
            <meshStandardMaterial color="#c89b3c" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh castShadow>
            <sphereGeometry args={[0.32, 18, 16]} />
            <meshStandardMaterial color="#3b7899" roughness={0.45} />
          </mesh>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.37, 0.025, 8, 24]} />
            <meshStandardMaterial color="#d4a744" metalness={0.82} roughness={0.24} />
          </mesh>
        </group>
        {/* Test Tube Rack with 5 Colored Glass Test Tubes */}
        <group position={[0.1, 1.24, 0.05]}>
          <mesh castShadow position={[0, 0.06, 0]}>
            <boxGeometry args={[1.15, 0.1, 0.3]} />
            <meshStandardMaterial color="#6e472b" roughness={0.7} />
          </mesh>
          {['#38bdf8', '#f59e0b', '#34d399', '#f43f5e', '#a78bfa'].map((col, idx) => (
            <group key={`tt-${idx}`} position={[-0.42 + idx * 0.21, 0.34, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.048, 0.048, 0.56, 12]} />
                <meshStandardMaterial color="#e0f2fe" transparent opacity={0.45} roughness={0.1} />
              </mesh>
              <mesh position={[0, -0.1, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.3, 12]} />
                <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.25} roughness={0.2} />
              </mesh>
            </group>
          ))}
        </group>
        {/* Conical Flasks & Brass Microscope */}
        <mesh castShadow position={[1.55, 1.38, -0.05]}>
          <coneGeometry args={[0.22, 0.42, 16]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.75} roughness={0.15} />
        </mesh>
        <mesh castShadow position={[2.05, 1.48, 0.12]}>
          <cylinderGeometry args={[0.06, 0.1, 0.56, 12]} />
          <meshStandardMaterial color="#b58932" metalness={0.82} roughness={0.25} />
        </mesh>
      </group>

      {/* Professor standing at blackboard + 1921 DU Students at lab benches */}
      <StylizedPerson3D position={[-2.4, 0, -3.1]} shirtColor="#ede5d4" pantsColor="#3b332b" rotationY={0.45} scale={1.06} />
      <StylizedPerson3D position={[-1.4, 0, 1.3]} shirtColor="#f4efe4" pantsColor="#d6cfbe" rotationY={Math.PI - 0.15} scale={1.02} />
      <StylizedPerson3D position={[0.1, 0, 1.45]} shirtColor="#d8e2ec" pantsColor="#2e3745" rotationY={Math.PI} scale={1.0} />
      <StylizedPerson3D position={[1.65, 0, 1.25]} shirtColor="#ebe1cb" pantsColor="#d9d0be" rotationY={Math.PI + 0.18} scale={1.02} />
    </group>
  );
};

/**
 * CUE 12 (1:50): 1947 Partition of India Map Table + Rising Pakistani Flag over Dhaka + Tense Atmosphere.
 */
export const Partition1947MapScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);
  const mapTex = useMemo(() => getPartition1947MapTexture(), []);
  const flagRise = Math.max(0.25, Math.min(1, localT / 3.8));

  return (
    <group>
      <color attach="background" args={['#15181c']} />
      <ambientLight intensity={0.52} />
      <directionalLight castShadow position={[5, 11, 5]} intensity={1.75} color="#f5e6cc" />
      <pointLight position={[2.1, 3.8, 0.6]} intensity={10} distance={14} color="#c2f0d4" />

      <mesh receiveShadow position={[0, -0.35, 0]}>
        <boxGeometry args={[12.5, 0.7, 9.8]} />
        <meshStandardMaterial map={woodTex} roughness={0.55} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 8.6]} />
        <meshStandardMaterial map={mapTex} roughness={0.82} />
      </mesh>

      {/* Rising Pakistani flag planted at Dhaka on East Bengal */}
      <CurzonFlag3D
        era="pakistan"
        position={[2.38, 0.02, 0.25]}
        t={localT}
        poleHeight={2.5}
        flagHeightFrac={flagRise}
        scale={0.62}
      />
      {/* Pin at Karachi on West Pakistan */}
      <group position={[-2.62, 0.04, -0.2]}>
        <mesh castShadow position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.84, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} />
        </mesh>
        <mesh castShadow position={[0, 0.85, 0]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color="#15803d" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * CUE 13 (2:00): February 1948 Constituent Assembly Chamber in Karachi — Dhirendranath Datta speaking for Bangla.
 */
export const KarachiAssemblyScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const woodTex = useMemo(() => getWoodTextures(3, 2).map, []);
  const plasterTex = useMemo(() => getPlasterTextures('sandstone', 3, 2), []);
  const speechSign = useMemo(() => getBanglaPlacardTexture('গণপরিষদ · করাচি', 'বাংলার পক্ষে প্রস্তাব — ধীরেন্দ্রনাথ দত্ত', '#1f2937', '#fde047', '#d97706'), []);

  return (
    <group>
      <color attach="background" args={['#1d1712']} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#ffecd2', '#3a2b1d', 0.68]} />
      <directionalLight castShadow position={[0, 10, 6]} intensity={1.7} color="#ffe5b8" />
      <pointLight position={[0, 4.8, -1.5]} intensity={16} distance={18} color="#ffcf82" />

      {/* Polished Wooden Assembly Floor & Back Wall */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial map={woodTex} roughness={0.58} />
      </mesh>
      <mesh receiveShadow position={[0, 3.6, -5.8]}>
        <boxGeometry args={[18, 7.2, 0.5]} />
        <meshStandardMaterial map={plasterTex.map} roughness={0.85} />
      </mesh>
      {/* Wood Wall Wainscoting */}
      <mesh receiveShadow position={[0, 1.35, -5.48]}>
        <boxGeometry args={[17.5, 2.7, 0.12]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} />
      </mesh>
      {/* Assembly Banner Plaque positioned cleanly below top HUD */}
      <mesh position={[0, 3.25, -5.45]}>
        <boxGeometry args={[3.8, 1.25, 0.08]} />
        <meshStandardMaterial map={speechSign} roughness={0.5} />
      </mesh>

      {/* Elevated Speaker's Dais at rear center */}
      <mesh castShadow receiveShadow position={[0, 0.55, -3.9]}>
        <boxGeometry args={[3.4, 1.1, 1.8]} />
        <meshStandardMaterial color="#4a2e1a" roughness={0.6} />
      </mesh>
      <StylizedPerson3D position={[0, 1.1, -4.1]} shirtColor="#1e293b" pantsColor="#111827" scale={0.98} />

      {/* Curved Semicircular Assembly Benches */}
      {[-3.4, -1.8, 1.8, 3.4].map((bx, i) => (
        <group key={`ab-${i}`} position={[bx, 0, -0.4 + Math.abs(bx) * 0.25]} rotation={[0, -bx * 0.14, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.48, 0]}>
            <boxGeometry args={[1.5, 0.96, 0.72]} />
            <meshStandardMaterial color="#59351e" roughness={0.62} />
          </mesh>
          <StylizedPerson3D position={[0, 0, 0.52]} shirtColor={i % 2 === 0 ? '#e5dfd2' : '#334155'} pantsColor="#1f2937" rotationY={Math.PI} scale={0.95} />
        </group>
      ))}

      {/* HERO FOREGROUND: Dhirendranath Datta standing earnestly at wooden lectern with microphone */}
      <group position={[0, 0, 0.85]}>
        <mesh castShadow receiveShadow position={[0, 0.68, -0.45]}>
          <boxGeometry args={[1.05, 1.36, 0.7]} />
          <meshStandardMaterial color="#5e361c" roughness={0.55} />
        </mesh>
        {/* Vintage silver microphone */}
        <mesh castShadow position={[0, 1.52, -0.42]}>
          <cylinderGeometry args={[0.02, 0.02, 0.34, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh castShadow position={[0, 1.72, -0.42]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Dhirendranath Datta in white dhoti-panjabi raising arm subtly as he speaks */}
        <group position={[0, 0, 0.25]} rotation={[0, Math.sin(localT * 1.4) * 0.08, 0]}>
          <StylizedPerson3D position={[0, 0, 0]} shirtColor="#f5f1e6" pantsColor="#ede6d6" rotationY={Math.PI} scale={1.12} />
        </group>
      </group>
    </group>
  );
};

/**
 * CUE 14 (2:10): 21 March 1948 Racecourse Maidan Massive Public Rally.
 */
export const RacecourseRallyScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const grassTex = useMemo(() => getGrassTexture(22, 22, true), []);
  const crowd = useMemo(() => {
    const arr: Array<{ x: number; z: number; col: string; phase: number }> = [];
    const cols = ['#ece7dc', '#d7ceb8', '#b8b1a2', '#e2d9c6', '#94a3b8', '#c9c2b2'];
    for (let row = 0; row < 6; row++) {
      for (let col = -5; col <= 5; col++) {
        const x = col * 1.35 + ((row % 2) * 0.55);
        const z = 1.6 + row * 1.45;
        arr.push({ x, z, col: cols[(Math.abs(col) + row * 3) % cols.length], phase: col + row * 1.7 });
      }
    }
    return arr;
  }, []);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={26} />
      {/* Vast Racecourse Maidan grass */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial map={grassTex} roughness={0.96} />
      </mesh>

      {/* Distant Racecourse perimeter trees */}
      {[-18, -11, -4, 4, 11, 18].map((tx, i) => (
        <FacetedTree3D key={`rt-${i}`} position={[tx, 0, -16 - (i % 2) * 3]} scale={1.45} />
      ))}

      {/* Elevated Draped Rally Stage / Dais */}
      <group position={[0, 0, -4.8]}>
        <mesh castShadow receiveShadow position={[0, 0.9, 0]}>
          <boxGeometry args={[9.2, 1.8, 4.4]} />
          <meshStandardMaterial color="#384a3d" roughness={0.84} />
        </mesh>
        {/* Overhead cloth shamiana canopy */}
        <mesh castShadow position={[0, 4.6, 0]}>
          <boxGeometry args={[9.6, 0.22, 4.8]} />
          <meshStandardMaterial color="#0e4f31" roughness={0.82} />
        </mesh>
        {[-4.4, 4.4].map((px) =>
          [-2.0, 2.0].map((pz) => (
            <mesh key={`sp-${px}-${pz}`} castShadow position={[px, 3.2, pz]}>
              <cylinderGeometry args={[0.07, 0.08, 2.8, 8]} />
              <meshStandardMaterial color="#d6cfc2" roughness={0.6} />
            </mesh>
          ))
        )}
        {/* Speaker Podium + Horn Loudspeakers */}
        <mesh castShadow position={[0, 2.38, 1.55]}>
          <boxGeometry args={[0.92, 1.15, 0.65]} />
          <meshStandardMaterial color="#4e301b" roughness={0.6} />
        </mesh>
        {/* Jinnah in dark sherwani & Jinnah cap at podium */}
        <StylizedPerson3D position={[0, 1.8, 1.0]} shirtColor="#1e242b" pantsColor="#f1ece0" scale={1.08} hat="cap" />
        {/* Stage dignitaries */}
        <StylizedPerson3D position={[-2.2, 1.8, 0.4]} shirtColor="#e5dfd0" pantsColor="#22272e" scale={1.0} />
        <StylizedPerson3D position={[2.2, 1.8, 0.4]} shirtColor="#334155" pantsColor="#1e293b" scale={1.0} />

        {/* Flanking Pakistani flags */}
        <CurzonFlag3D era="pakistan" position={[-5.2, 0, 1.2]} t={localT} poleHeight={6.2} scale={0.95} />
        <CurzonFlag3D era="pakistan" position={[5.2, 0, 1.2]} t={localT} poleHeight={6.2} scale={0.95} />
      </group>

      {/* Massive Dense Public Crowd stretching across Racecourse Maidan */}
      {crowd.map((c, idx) => (
        <StylizedPerson3D
          key={`rc-${idx}`}
          position={[c.x, 0, c.z]}
          shirtColor={c.col}
          pantsColor="#2d333c"
          rotationY={Math.PI}
          scale={0.96}
        />
      ))}
    </group>
  );
};

/**
 * CUE 15 (2:20 — THE CLIMAX!): 24 March 1948 Curzon Hall Convocation Interior —
 * Gowned Students Standing Up & Protesting "নো! নো!" ("No! No!").
 */
export const ConvocationNoNoScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getWoodTextures(4, 4).map, []);
  const brickTex = useMemo(() => getCurzonBrickTextures('fresh', 3, 2), []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const noBannerTex = useMemo(() => getBanglaPlacardTexture('নো!  নো!', 'রাষ্ট্রভাষা বাংলা চাই!', '#b91c1c', '#ffffff', '#fde047'), []);

  // Students leap up in protest starting around localT = 2.6s!
  const standFrac = Math.max(0, Math.min(1, (localT - 2.4) / 1.1));
  const pulse = 1 + Math.sin(localT * 7.5) * 0.06;

  const studentRows = useMemo(() => {
    const items: Array<{ x: number; z: number; idx: number }> = [];
    for (let r = 0; r < 5; r++) {
      for (let c = -3; c <= 3; c++) {
        if (c === 0) continue; // central aisle for dramatic camera push-in!
        items.push({ x: c * 1.18, z: -0.2 + r * 1.55, idx: r * 7 + c + 10 });
      }
    }
    return items;
  }, []);

  return (
    <group>
      <color attach="background" args={['#211410']} />
      <ambientLight intensity={0.58} />
      <hemisphereLight args={['#ffebc8', '#3c251c', 0.72]} />
      <directionalLight castShadow position={[0, 10, 4]} intensity={1.65} color="#ffe3b3" />
      <pointLight position={[0, 6.2, -3.5]} intensity={18} distance={22} color="#ffcf80" />
      <pointLight position={[0, 6.2, 2.5]} intensity={14} distance={20} color="#ffd89b" />

      {/* Polished Teak Auditorium Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 20]} />
        <meshStandardMaterial map={floorTex} roughness={0.5} />
      </mesh>
      {/* Iconic Curzon Hall Interior Crimson Brick + Cream Arched Walls */}
      <mesh receiveShadow position={[0, 4.2, -7.8]}>
        <boxGeometry args={[16, 8.4, 0.5]} />
        <meshStandardMaterial map={brickTex.map} roughness={0.84} />
      </mesh>
      {[-6.8, 6.8].map((wx, i) => (
        <group key={`cw-${i}`} position={[wx, 4.2, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[0.5, 8.4, 20]} />
            <meshStandardMaterial map={brickTex.map} roughness={0.85} />
          </mesh>
          {/* Decorative cream arched pilasters inside hall */}
          {[-5, -2, 1, 4].map((pz, j) => (
            <mesh key={`pil-${j}`} position={[i === 0 ? 0.3 : -0.3, 0, pz]}>
              <boxGeometry args={[0.25, 7.8, 0.45]} />
              <meshStandardMaterial map={plasterTex.map} roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Overhead Chandeliers */}
      {[-3.2, 1.8].map((cz, i) => (
        <group key={`ch-${i}`} position={[0, 6.6, cz]}>
          <mesh>
            <torusGeometry args={[1.1, 0.06, 8, 20]} />
            <meshStandardMaterial color="#e0b245" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial color="#fff3cc" emissive="#fbbf24" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Grand Convocation Stage with Crimson Velvet Curtain & Podium */}
      <group position={[0, 0, -5.6]}>
        <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
          <boxGeometry args={[11.2, 1.2, 3.6]} />
          <meshStandardMaterial color="#4a2b18" roughness={0.62} />
        </mesh>
        {/* Crimson Velvet Stage Backdrop */}
        <mesh position={[0, 3.8, -1.7]}>
          <boxGeometry args={[9.4, 5.2, 0.25]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.88} />
        </mesh>
        {/* Lectern & Jinnah */}
        <mesh castShadow position={[0, 1.78, 1.15]}>
          <boxGeometry args={[0.92, 1.15, 0.65]} />
          <meshStandardMaterial color="#3c2212" roughness={0.55} />
        </mesh>
        <StylizedPerson3D position={[0, 1.2, 0.58]} shirtColor="#181b20" pantsColor="#f1ece0" scale={1.08} hat="cap" />
        {/* University Senate / Vice-Chancellor dignitaries in ceremonial gowns */}
        <StylizedPerson3D position={[-2.6, 1.2, 0.1]} shirtColor="#7c2d12" pantsColor="#18181b" scale={1.0} hat />
        <StylizedPerson3D position={[2.6, 1.2, 0.1]} shirtColor="#7c2d12" pantsColor="#18181b" scale={1.0} hat />
      </group>

      {/* Rows of University Graduates in Black Convocation Gowns & Mortarboards Standing Up in Protest! */}
      {studentRows.map((s) => {
        const yOff = standFrac * 0.26;
        const armRaise = standFrac * (0.65 + Math.sin(localT * 9 + s.idx) * 0.18);
        return (
          <group key={`st-${s.idx}`} position={[s.x, yOff, s.z]}>
            {/* Black academic gown & mortarboard cap */}
            <StylizedPerson3D position={[0, 0, 0]} shirtColor="#181b22" pantsColor="#111318" rotationY={Math.PI} scale={1.02} hat="cap" />
            {/* Raised protesting arm once "No, No!" breaks out */}
            {standFrac > 0.1 && (
              <mesh castShadow position={[0.28, 1.32 + armRaise * 0.25, 0]} rotation={[0, 0, -0.35]}>
                <cylinderGeometry args={[0.055, 0.06, 0.72, 8]} />
                <meshStandardMaterial color="#181b22" roughness={0.8} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Pulsing Dramatic 3D "নো! নো!" Protest Echoes centered boldly inside 9:16 corridor! */}
      {standFrac > 0.25 && (
        <group position={[0, 3.35 + standFrac * 0.35, -0.4]} scale={[standFrac * pulse, standFrac * pulse, 1]}>
          <mesh position={[-1.15, 0.35, -0.25]} rotation={[0, 0.14, 0.04]}>
            <boxGeometry args={[1.85, 0.85, 0.06]} />
            <meshStandardMaterial map={noBannerTex} emissive="#7f1d1d" emissiveIntensity={0.32} roughness={0.45} />
          </mesh>
          <mesh position={[1.15, -0.15, 0.15]} rotation={[0, -0.14, -0.04]}>
            <boxGeometry args={[1.85, 0.85, 0.06]} />
            <meshStandardMaterial map={noBannerTex} emissive="#7f1d1d" emissiveIntensity={0.32} roughness={0.45} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * CUE 16 (2:30): 1952 Campus Protest Gathering, Bangla Placards & Section 144 Police Barricade.
 */
export const Section144CampusScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const placard1 = useMemo(() => getBanglaPlacardTexture('রাষ্ট্রভাষা বাংলা চাই!', 'একুশে ফেব্রুয়ারি · ১৯৫২', '#faf7f0', '#991b1b', '#b91c1c'), []);
  const placard2 = useMemo(() => getBanglaPlacardTexture('১৪৪ ধারা মানি না!', 'ছাত্র সমাজ · ঢাকা বিশ্ববিদ্যালয়', '#18181b', '#fde047', '#dc2626'), []);
  const brickTex = useMemo(() => getCurzonBrickTextures('aged', 3, 2), []);

  const marchZ = Math.max(0, 1.4 - localT * 0.22);

  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={localT} shadowRadius={22} />
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#585956" roughness={0.92} />
      </mesh>

      {/* Campus Red Brick Boundary Wall & Gate Pillars on Sides */}
      {[-7.5, 7.5].map((gx, i) => (
        <mesh key={`gp-${i}`} castShadow receiveShadow position={[gx, 2.2, -5.2]}>
          <boxGeometry args={[4.8, 4.4, 1.2]} />
          <meshStandardMaterial map={brickTex.map} roughness={0.88} />
        </mesh>
      ))}
      <FacetedTree3D position={[-9.5, 0, -2]} scale={1.4} />
      <FacetedTree3D position={[9.5, 0, -2.5]} scale={1.45} />

      {/* Section 144 Timber & Steel Police Barricades */}
      {[-3.2, -1.05, 1.05, 3.2].map((bx, i) => (
        <group key={`bar-${i}`} position={[bx, 0, -1.6]}>
          <mesh castShadow position={[0, 0.92, 0]}>
            <boxGeometry args={[1.95, 0.28, 0.12]} />
            <meshStandardMaterial color="#d97706" roughness={0.65} />
          </mesh>
          <mesh castShadow position={[0, 0.54, 0]}>
            <boxGeometry args={[1.95, 0.2, 0.12]} />
            <meshStandardMaterial color="#1f2937" roughness={0.7} />
          </mesh>
          {[-0.82, 0.82].map((lx, j) => (
            <mesh key={`bl-${j}`} castShadow position={[lx, 0.56, 0]}>
              <boxGeometry args={[0.1, 1.12, 0.55]} />
              <meshStandardMaterial color="#374151" roughness={0.78} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Uniformed Police Line behind barricade */}
      {[-3.4, -1.8, -0.2, 1.4, 3.0].map((px, i) => (
        <StylizedPerson3D key={`pol-${i}`} position={[px, 0, -3.1]} shirtColor="#786b4e" pantsColor="#5a503a" scale={1.06} hat="cap" />
      ))}

      {/* Marching Students carrying Bangla Placards in front! */}
      <group position={[0, 0, marchZ]}>
        {[
          [-3.1, 1.2, '#f5f1e6'],
          [-1.7, 0.8, '#dbeafe'],
          [-0.3, 1.1, '#f3ede0'],
          [1.2, 0.9, '#e2e8f0'],
          [2.7, 1.3, '#fef3c7'],
          [-2.3, 2.5, '#e5e7eb'],
          [-0.7, 2.7, '#f8fafc'],
          [0.9, 2.4, '#d1d5db'],
          [2.4, 2.8, '#f1ece0'],
        ].map(([sx, sz, col], idx) => (
          <StylizedPerson3D
            key={`pr-${idx}`}
            position={[sx as number, 0, sz as number]}
            shirtColor={col as string}
            pantsColor="#252c37"
            rotationY={Math.PI}
            walkPhase={localT * 4.5 + idx}
            scale={1.04}
          />
        ))}
        {/* Raised Placard 1 */}
        <group position={[-1.15, 2.55, 1.05]} rotation={[0, 0.08, Math.sin(localT * 4) * 0.03]}>
          <mesh castShadow position={[0, -0.8, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.8, 6]} />
            <meshStandardMaterial color="#6e4b2e" roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0, 0.25, 0]}>
            <boxGeometry args={[1.95, 0.92, 0.06]} />
            <meshStandardMaterial map={placard1} roughness={0.65} />
          </mesh>
        </group>
        {/* Raised Placard 2 */}
        <group position={[1.15, 2.65, 1.25]} rotation={[0, -0.08, -Math.sin(localT * 4.2) * 0.03]}>
          <mesh castShadow position={[0, -0.8, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.8, 6]} />
            <meshStandardMaterial color="#6e4b2e" roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0, 0.25, 0]}>
            <boxGeometry args={[1.95, 0.92, 0.06]} />
            <meshStandardMaterial map={placard2} roughness={0.65} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * CUE 17 (2:40): 21 February 1952 Dhaka Medical Area — Solemn, Respectful Tribute:
 * Fallen Bangla placard on pavement surrounded by red/white memorial flowers in soft twilight hush.
 */
export const Feb21MedicalRoadScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const fallenPlacard = useMemo(() => getBanglaPlacardTexture('রাষ্ট্রভাষা বাংলা চাই', '২১ ফেব্রুয়ারি ১৯৫২ · অমর একুশে', '#ede7db', '#8b1e1e', '#7f1d1d'), []);
  const brickTex = useMemo(() => getCurzonBrickTextures('aged', 2, 2), []);

  // Gentle memorial petal/flower placement & warm tribute spotlight
  const hush = Math.max(0, Math.min(1, (localT - 1.5) / 2.2));

  return (
    <group>
      <color attach="background" args={['#262c34']} />
      <fog attach="fog" args={['#2d333b', 14, 52]} />
      <ambientLight intensity={0.42} />
      <hemisphereLight args={['#8fa4ba', '#3b3530', 0.58]} />
      {/* Warm golden memorial beam illuminating the fallen placard & flowers */}
      <pointLight position={[0, 4.2, 1.4]} intensity={14 + hush * 8} distance={15} color="#ffd79c" />

      {/* Quiet Tree-lined Medical Road Pavement */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#4c4d4f" roughness={0.92} />
      </mesh>

      {/* Distant Dhaka Medical College Brick Silhouette & Trees */}
      <mesh castShadow receiveShadow position={[0, 3.2, -14]}>
        <boxGeometry args={[22, 6.4, 4.2]} />
        <meshStandardMaterial map={brickTex.map} roughness={0.9} />
      </mesh>
      <FacetedTree3D position={[-7.5, 0, -7.5]} scale={1.5} />
      <FacetedTree3D position={[7.5, 0, -8.0]} scale={1.45} />

      {/* Distant silent halted student silhouettes */}
      {[-4.2, -2.6, 2.8, 4.4].map((sx, i) => (
        <StylizedPerson3D key={`sh-${i}`} position={[sx, 0, -5.8 - (i % 2) * 1.1]} shirtColor="#d6d3cb" pantsColor="#262930" scale={0.96} />
      ))}

      {/* HERO FOREGROUND: Fallen Bangla Placard resting gently on pavement + Scattered Red & White Flowers */}
      <group position={[0, 0.05, 1.2]} rotation={[0, -0.18, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0.08]}>
          <boxGeometry args={[2.55, 1.18, 0.05]} />
          <meshStandardMaterial map={fallenPlacard} roughness={0.78} />
        </mesh>
        {/* Broken wooden pole beside placard */}
        <mesh castShadow position={[-1.4, 0.04, 0.25]} rotation={[0, 0.22, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 2.2, 8]} />
          <meshStandardMaterial color="#614229" roughness={0.9} />
        </mesh>

        {/* Dignified Red & White Tribute Flowers (শহীদ শ্রদ্ধা) */}
        {[
          [-0.95, 0.14, 0.72, '#dc2626'],
          [-0.35, 0.13, 0.85, '#f8fafc'],
          [0.32, 0.14, 0.78, '#e11d48'],
          [0.98, 0.13, 0.65, '#f1f5f9'],
          [1.22, 0.14, -0.25, '#dc2626'],
          [-1.12, 0.13, -0.45, '#f8fafc'],
          [0.12, 0.14, -0.78, '#dc2626'],
          [-0.52, 0.13, -0.68, '#fbbf24'],
          [0.68, 0.14, -0.62, '#f8fafc'],
        ].map(([fx, fy, fz, col], i) => (
          <group key={`fl-${i}`} position={[fx as number, fy as number, fz as number]}>
            <mesh castShadow>
              <sphereGeometry args={[0.14, 10, 8]} />
              <meshStandardMaterial color={col as string} roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.2, 8]} />
              <meshStandardMaterial color="#2f6638" roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * CUE 20 (3:10): Two-beat March 1971 —
 * First half (0-4.7s): 2 March 1971 Bottala Historic First Flag Hoisting (green + red + gold Bangladesh map) in sunlit campus.
 * Second half (4.7-10s): 25 March 1971 Dark Night — Military Armored Tank & Headlights on Silent Campus!
 */
export const March1971Scene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const isNight = localT >= 4.7;
  const tankX = isNight ? -8.5 + (localT - 4.7) * 2.1 : -20;

  if (!isNight) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={24} />
        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[120, 120]} />
          <meshStandardMaterial color="#58804a" roughness={0.94} />
        </mesh>
        {/* Historic Bottala Banyan Tree (বটতলা) */}
        <group position={[-3.4, 0, -2.5]}>
          <mesh castShadow position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.75, 1.15, 4.4, 10]} />
            <meshStandardMaterial color="#59412c" roughness={0.92} />
          </mesh>
          {/* Sprawling banyan crown */}
          {[
            [0, 5.2, 0, 3.1],
            [-2.4, 4.6, 0.8, 2.2],
            [2.4, 4.7, 0.6, 2.3],
            [0, 5.8, -1.6, 2.4],
          ].map(([cx, cy, cz, cr], i) => (
            <mesh key={`bc-${i}`} castShadow position={[cx, cy, cz]}>
              <dodecahedronGeometry args={[cr, 1]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#2f6d3a' : '#3d8246'} roughness={0.86} />
            </mesh>
          ))}
        </group>

        {/* Historic 2 March 1971 Map Flag Flying High in Full Frame! */}
        <CurzonFlag3D
          era="bd1971"
          position={[-0.35, 0, -0.6]}
          t={localT}
          poleHeight={5.8}
          flagHeightFrac={Math.min(1, 0.55 + localT * 0.16)}
          scale={1.15}
        />

        {/* Cheering Students Gathered Around Bottala */}
        {[
          [-1.8, 1.8, '#e11d48'],
          [-0.4, 2.2, '#f8fafc'],
          [1.1, 1.9, '#16a34a'],
          [2.5, 2.4, '#f59e0b'],
          [3.6, 1.3, '#2563eb'],
          [-2.9, 2.8, '#f1f5f9'],
          [0.5, 3.2, '#0f766e'],
          [2.1, 3.4, '#f8fafc'],
        ].map(([sx, sz, col], i) => (
          <StylizedPerson3D key={`b71-${i}`} position={[sx as number, 0, sz as number]} shirtColor={col as string} pantsColor="#1e293b" rotationY={Math.PI} scale={1.04} />
        ))}
      </group>
    );
  }

  // Second beat: 25 March 1971 Dark Night — Armored Convoy & Headlights in Eerie Stillness
  return (
    <group>
      <color attach="background" args={['#090d16']} />
      <fog attach="fog" args={['#0c1220', 16, 62]} />
      <ambientLight intensity={0.22} color="#6b85b5" />
      <directionalLight position={[-12, 18, 10]} intensity={0.45} color="#8ba8d8" />

      {/* Dark Campus Ground & Asphalt Street */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#181c22" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 5.6]} />
        <meshStandardMaterial color="#252930" roughness={0.92} />
      </mesh>

      {/* Darkly Silhouetted Curzon Hall in Background */}
      <group position={[0, 0, -7]}>
        <CurzonHall3D
          t={localT}
          variant="aged"
          flagEra="none"
          showFrontGarden={false}
          skylineDensity={0}
          mood={ERA_MOODS.ruin_overcast}
        />
      </group>

      {/* Olive-Drab Armored Military Tank Rolling Silently Across Campus Road with Headlights */}
      <group position={[tankX, 0, 5.2]}>
        {/* Tank tracks */}
        {[-1.18, 1.18].map((tz, i) => (
          <mesh key={`tk-${i}`} castShadow position={[0, 0.45, tz]}>
            <boxGeometry args={[4.8, 0.85, 0.56]} />
            <meshStandardMaterial color="#1f2420" roughness={0.92} />
          </mesh>
        ))}
        {/* Armored hull */}
        <mesh castShadow position={[0, 1.05, 0]}>
          <boxGeometry args={[4.4, 0.88, 2.2]} />
          <meshStandardMaterial color="#384234" roughness={0.8} metalness={0.22} />
        </mesh>
        {/* Turret + Gun Barrel */}
        <mesh castShadow position={[-0.2, 1.78, 0]}>
          <cylinderGeometry args={[0.92, 1.08, 0.72, 12]} />
          <meshStandardMaterial color="#323b2e" roughness={0.78} metalness={0.25} />
        </mesh>
        <mesh castShadow position={[1.95, 1.82, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.12, 3.2, 10]} />
          <meshStandardMaterial color="#2a3127" roughness={0.7} metalness={0.35} />
        </mesh>
        {/* Blazing Twin Headlights + Volumetric Cone Beams */}
        {[-0.75, 0.75].map((hz, i) => (
          <group key={`hl-${i}`} position={[2.22, 1.15, hz]}>
            <mesh>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial color="#fffbeb" emissive="#fef08a" emissiveIntensity={3.5} />
            </mesh>
            <mesh position={[3.2, -0.3, 0]} rotation={[0, 0, -Math.PI / 2 - 0.08]}>
              <coneGeometry args={[1.3, 6.4, 14, 1, true]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          </group>
        ))}
        <pointLight position={[3.8, 1.4, 0]} intensity={14} distance={14} color="#fef3c7" />
      </group>
    </group>
  );
};

/**
 * CUE 21 (3:20): Night Remembrance Candles -> Radiant 16 December 1971 Victory Dawn & Bangladesh Flag!
 */
export const Dec16VictoryScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const isVictoryDawn = localT >= 4.2;

  if (!isVictoryDawn) {
    // Solemn Pre-Dawn Candlelight Vigil around Memorial Stone
    return (
      <group>
        <color attach="background" args={['#0d111a']} />
        <fog attach="fog" args={['#111622', 12, 48]} />
        <ambientLight intensity={0.26} color="#7c93b8" />
        <pointLight position={[0, 1.6, 1.2]} intensity={16 + Math.sin(localT * 10) * 2} distance={12} color="#ffb347" />

        <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[80, 80]} />
          <meshStandardMaterial color="#1f232b" roughness={0.92} />
        </mesh>

        {/* Dignified White Stone Memorial Monument (স্মৃতিস্তম্ভ) */}
        <group position={[0, 0, -1.5]}>
          <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
            <boxGeometry args={[4.4, 0.6, 3.2]} />
            <meshStandardMaterial color="#c8c2b8" roughness={0.82} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 2.8, 0]}>
            <boxGeometry args={[0.92, 4.6, 0.72]} />
            <meshStandardMaterial color="#ebe6dc" roughness={0.7} />
          </mesh>
          <mesh castShadow position={[-1.2, 2.0, 0.1]}>
            <boxGeometry args={[0.52, 3.0, 0.52]} />
            <meshStandardMaterial color="#dfd9cf" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[1.2, 2.0, 0.1]}>
            <boxGeometry args={[0.52, 3.0, 0.52]} />
            <meshStandardMaterial color="#dfd9cf" roughness={0.72} />
          </mesh>
          {/* Red sun circle tribute behind pillar */}
          <mesh position={[0, 2.75, -0.42]}>
            <circleGeometry args={[1.35, 28]} />
            <meshStandardMaterial color="#b91c1c" emissive="#991b1b" emissiveIntensity={0.45} />
          </mesh>
        </group>

        {/* Glowing Memorial Candles arranged along foreground steps */}
        {[-2.2, -1.5, -0.8, -0.2, 0.4, 1.0, 1.7, 2.3].map((cx, i) => {
          const fl = 0.9 + Math.sin(localT * 12 + i * 2.1) * 0.18;
          return (
            <group key={`cn-${i}`} position={[cx, 0, 1.1 + (i % 2) * 0.45]}>
              <mesh castShadow position={[0, 0.24, 0]}>
                <cylinderGeometry args={[0.07, 0.08, 0.48, 10]} />
                <meshStandardMaterial color="#f5efe2" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.56, 0]} scale={[fl, fl * 1.35, fl]}>
                <sphereGeometry args={[0.075, 10, 10]} />
                <meshStandardMaterial color="#fef08a" emissive="#f97316" emissiveIntensity={3.2} />
              </mesh>
            </group>
          );
        })}
      </group>
    );
  }

  // Radiant 16 December 1971 Victory Sunrise over Curzon Hall with Bangladesh Flag & Cheering Crowds!
  const victoryT = localT - 4.2;
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={localT} shadowRadius={28} />
      <CurzonHall3D
        t={localT}
        variant="fresh"
        flagEra="bangladesh"
        flagHeightFrac={Math.min(1, 0.55 + victoryT * 0.25)}
        warmInteriorGlow
        showFrontGarden
        skylineDensity={0.45}
        mood={ERA_MOODS.golden_aerial}
      />
      {/* Joyful Victory Crowd celebrating in front of Curzon Hall */}
      {[
        [-4.2, 8.8, '#006a4e'],
        [-2.6, 9.6, '#f42a41'],
        [-1.1, 8.9, '#f8fafc'],
        [0.4, 9.8, '#006a4e'],
        [1.9, 9.1, '#f59e0b'],
        [3.4, 9.5, '#f42a41'],
        [-3.2, 11.2, '#e2e8f0'],
        [-0.2, 11.4, '#16a34a'],
        [2.6, 11.0, '#f8fafc'],
      ].map(([px, pz, col], i) => (
        <group key={`vic-${i}`} position={[px as number, Math.abs(Math.sin(localT * 6 + i)) * 0.16, pz as number]}>
          <StylizedPerson3D position={[0, 0, 0]} shirtColor={col as string} pantsColor="#1e293b" rotationY={Math.PI} scale={1.06} />
        </group>
      ))}
    </group>
  );
};

/**
 * CUE 22 (3:30): Modern Curzon Hall Chemistry Lab & Exam Hall Interior —
 * Contemporary lab flasks, modern students, and crimson-brick horseshoe arches visible right outside tall windows!
 */
export const ModernChemLabScene3D: React.FC<{ localT: number }> = ({ localT }) => {
  const floorTex = useMemo(() => getCheckeredFloorTexture(8, 8), []);
  const plasterTex = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const boardTex = useMemo(() => getBlackboardTexture('modern_chem'), []);
  const brickTex = useMemo(() => getCurzonBrickTextures('fresh', 2, 2), []);

  return (
    <group>
      <color attach="background" args={['#b8d8ee']} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={['#e6f4ff', '#70695d', 0.82]} />
      <directionalLight castShadow position={[6, 11, -8]} intensity={1.9} color="#fff7e6" />

      {/* Clean Modern Tile Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floorTex} roughness={0.3} />
      </mesh>

      {/* Sunlit Back Wall with 3 Tall Arched Windows Looking Out to Red-Brick Curzon Hall Wing & Green Trees! */}
      {[-5.6, -1.9, 1.9, 5.6].map((px, i) => (
        <mesh key={`mw-${i}`} receiveShadow position={[px, 3.2, -4.6]}>
          <boxGeometry args={[1.4, 6.4, 0.45]} />
          <meshStandardMaterial map={plasterTex.map} color="#f5f1e8" roughness={0.78} />
        </mesh>
      ))}
      <mesh receiveShadow position={[0, 5.5, -4.6]}>
        <boxGeometry args={[14, 1.8, 0.45]} />
        <meshStandardMaterial map={plasterTex.map} color="#f5f1e8" roughness={0.78} />
      </mesh>
      <mesh receiveShadow position={[0, 0.65, -4.6]}>
        <boxGeometry args={[14, 1.3, 0.45]} />
        <meshStandardMaterial map={plasterTex.map} color="#ebe5d8" roughness={0.78} />
      </mesh>
      {/* Crimson-brick exterior Curzon Hall arcade visible directly outside the windows! */}
      <mesh position={[0, 3.0, -10.5]}>
        <boxGeometry args={[18, 6.4, 1.2]} />
        <meshStandardMaterial map={brickTex.map} roughness={0.85} />
      </mesh>
      <FacetedTree3D position={[-4.5, 0, -7.8]} scale={1.15} />
      <FacetedTree3D position={[4.5, 0, -8.2]} scale={1.2} />

      {/* Right Side Wall with Modern Chemistry Chalkboard */}
      <mesh receiveShadow position={[6.5, 3.2, 0]}>
        <boxGeometry args={[0.4, 6.4, 14]} />
        <meshStandardMaterial map={plasterTex.map} color="#f2ede2" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[6.22, 2.75, -0.8]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[5.2, 2.35, 0.1]} />
        <meshStandardMaterial map={boardTex} roughness={0.75} />
      </mesh>

      {/* Modern White-Top Chemistry Lab Bench with Conical Flasks & Burette Stand */}
      <group position={[-1.4, 0, -1.2]}>
        <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
          <boxGeometry args={[5.2, 1.12, 1.4]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.45} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 1.15, 0]}>
          <boxGeometry args={[5.35, 0.08, 1.52]} />
          <meshStandardMaterial color="#1f2937" roughness={0.3} />
        </mesh>
        {/* Glowing Colored Chemistry Flasks & Beakers */}
        {[
          [-1.8, '#38bdf8', 0.24],
          [-1.2, '#22c55e', 0.2],
          [-0.4, '#f59e0b', 0.25],
          [0.5, '#ec4899', 0.22],
          [1.3, '#6366f1', 0.26],
        ].map(([fx, col, rad], i) => (
          <group key={`flk-${i}`} position={[fx as number, 1.42, (i % 2) * 0.22 - 0.1]}>
            <mesh castShadow>
              <coneGeometry args={[rad as number, 0.45, 16]} />
              <meshStandardMaterial color={col as string} transparent opacity={0.82} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.055, 0.065, 0.22, 12]} />
              <meshStandardMaterial color="#e2f1ff" transparent opacity={0.55} roughness={0.1} />
            </mesh>
          </group>
        ))}
        {/* Titration Burette Stand */}
        <mesh castShadow position={[2.0, 1.72, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.15, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>

      {/* Modern DU Science Students in Lab Coats & Casual Wear Studying */}
      <StylizedPerson3D position={[-2.5, 0, 0.4]} shirtColor="#ffffff" pantsColor="#1e293b" rotationY={Math.PI + 0.15} scale={1.04} />
      <StylizedPerson3D position={[-0.6, 0, 0.35]} shirtColor="#ffffff" pantsColor="#334155" rotationY={Math.PI - 0.1} scale={1.02} />
      <StylizedPerson3D position={[1.8, 0, 1.4]} shirtColor="#2563eb" pantsColor="#1f2937" rotationY={Math.PI + 0.2} scale={1.03} />
      <StylizedPerson3D position={[3.3, 0, 1.1]} shirtColor="#db2777" pantsColor="#1e293b" rotationY={Math.PI - 0.3} scale={1.0} />
    </group>
  );
};
