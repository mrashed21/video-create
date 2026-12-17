import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBengalMapTexture,
  getCheckeredFloorTexture,
  getMuseumPaintingTexture,
  getPlasterTextures,
  getWoodTextures,
} from './heritageTextures';
import { HeritagePerson3D } from './HeritageProps3D';
import { WavingFlag3D } from './LalbaghFort3D';

/**
 * CUE 4 SPECIAL 3D SCENE:
 * Antique 1678 Bengal-to-Delhi Parchment Map lying on a dark teak wooden desk,
 * with glowing 3D location pins and an animated crimson 3D route ribbon
 * (directly inspired by Demo 1's iconic 3D table map!).
 */
export const TableMapScene3D: React.FC<{ t: number; prog: number }> = ({ t, prog }) => {
  const wood = useMemo(() => getWoodTextures(3, 3), []);
  const mapTex = useMemo(() => getBengalMapTexture(), []);

  // Route curve from Dhaka (Lalbagh) -> Murshidabad -> Patna -> Agra -> Delhi in map coords
  // Map plane is 10 x 10 on XZ plane (-5..+5). Texture UV: x=(u-0.5)*10, z=(v-0.5)*10
  const routePoints = useMemo(
    () => [
      new THREE.Vector3(2.2, 0.14, 1.35), // Dhaka (Lalbagh)
      new THREE.Vector3(0.45, 0.16, 0.65), // Murshidabad
      new THREE.Vector3(-0.65, 0.17, -0.35), // Patna
      new THREE.Vector3(-2.1, 0.16, -0.95), // Agra
      new THREE.Vector3(-2.9, 0.14, -1.65), // Delhi
    ],
    []
  );

  const routeGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(routePoints);
    const drawFrac = Math.max(0.03, Math.min(1, prog * 1.18));
    const sampled = curve.getPoints(64);
    const count = Math.max(2, Math.floor(sampled.length * drawFrac));
    const subCurve = new THREE.CatmullRomCurve3(sampled.slice(0, count));
    return new THREE.TubeGeometry(subCurve, Math.max(8, count * 2), 0.068, 10, false);
  }, [routePoints, prog]);

  const pinPulse = 1 + Math.sin(t * 5) * 0.12;
  const delhiVisible = prog > 0.72;

  return (
    <group>
      <color attach="background" args={['#24160d']} />
      <ambientLight intensity={0.42} />
      <hemisphereLight args={['#ffecd0', '#3a2414', 0.65]} />
      <directionalLight
        castShadow
        position={[8, 14, 7]}
        intensity={2.1}
        color="#fff0d4"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
      />

      {/* Dark Varnished Teakwood Desk Surface */}
      <mesh receiveShadow position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.04}
          roughness={0.58}
          metalness={0.08}
        />
      </mesh>

      {/* Thick Antique Parchment Map Sheet resting slightly raised on wooden desk */}
      <mesh castShadow receiveShadow position={[0, 0.04, 0]}>
        <boxGeometry args={[10.4, 0.09, 10.4]} />
        <meshStandardMaterial map={mapTex} roughness={0.86} />
      </mesh>

      {/* Subtle brass paperweights / map scroll rollers on top & bottom edges */}
      {[-5.25, 5.25].map((rz, idx) => (
        <mesh key={`roll-${idx}`} castShadow receiveShadow position={[0, 0.16, rz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 10.8, 14]} />
          <meshStandardMaterial color="#59351e" roughness={0.62} />
        </mesh>
      ))}

      {/* 3D Embossed Brass Compass sitting on corner of desk */}
      <group position={[-4.0, 0.14, 3.8]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.62, 0.68, 0.14, 24]} />
          <meshStandardMaterial color="#c89b3c" roughness={0.32} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.04, 24]} />
          <meshStandardMaterial color="#f2e6ca" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.13, 0]} rotation={[0, Math.sin(t * 0.8) * 0.25, 0]}>
          <boxGeometry args={[0.08, 0.03, 0.82]} />
          <meshStandardMaterial color="#a31d1d" roughness={0.35} metalness={0.4} />
        </mesh>
      </group>

      {/* Animated 3D Crimson Route Ribbon from Dhaka -> Delhi */}
      <mesh geometry={routeGeom} castShadow>
        <meshStandardMaterial color="#c4221d" emissive="#5c0d0a" emissiveIntensity={0.45} roughness={0.38} />
      </mesh>

      {/* 3D Pin 1: Dhaka (Lalbagh) */}
      <group position={[2.2, 0.1, 1.35]}>
        <mesh castShadow position={[0, 0.36, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.18, 0.45, 14]} />
          <meshStandardMaterial color="#dc2626" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[0, 0.62, 0]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color="#ef4444" roughness={0.25} metalness={0.22} />
        </mesh>
        {/* Expanding golden pulse ring */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[pinPulse, pinPulse, 1]}>
          <ringGeometry args={[0.32, 0.44, 28]} />
          <meshBasicMaterial color="#b91c1c" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 3D Pin 2: Delhi (Imperial Capital — pops in as route arrives) */}
      {delhiVisible && (
        <group position={[-2.9, 0.1, -1.65]}>
          <mesh castShadow position={[0, 0.36, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.18, 0.45, 14]} />
            <meshStandardMaterial color="#d97706" roughness={0.3} metalness={0.35} />
          </mesh>
          <mesh castShadow position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.25} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[pinPulse, pinPulse, 1]}>
            <ringGeometry args={[0.32, 0.44, 28]} />
            <meshBasicMaterial color="#d97706" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * CUE 9 SPECIAL 3D SCENE:
 * 1947–1970 Pakistan-era Police Barracks 3D Hall Interior
 * (directly inspired by Demo 2's glossy checkered-floor interior with spinning ceiling fans!).
 */
export const BarracksInteriorScene3D: React.FC<{ t: number }> = ({ t }) => {
  const plaster = useMemo(() => getPlasterTextures('interior', 3, 2), []);
  const wood = useMemo(() => getWoodTextures(3, 2), []);
  const checker = useMemo(() => getCheckeredFloorTexture(7, 9), []);

  const fanRot = t * 7.5;

  return (
    <group>
      <color attach="background" args={['#b8c7d4']} />
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#fff5e2', '#696256', 0.78]} />
      <directionalLight
        castShadow
        position={[7, 9, 8]}
        intensity={1.9}
        color="#fff2d6"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
      />
      <pointLight position={[0, 6.2, -1]} intensity={1.1} color="#ffe9c4" distance={22} />

      {/* Glossy Checkered Stone Tile Floor (Demo 2 hi_2.jpg signature!) */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 18]} />
        <meshStandardMaterial map={checker} roughness={0.22} metalness={0.14} />
      </mesh>

      {/* Vaulted Plastered Ceiling with Ribs */}
      <mesh receiveShadow position={[0, 7.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 18]} />
        <meshStandardMaterial map={plaster.map} roughness={0.9} />
      </mesh>
      {[-5.5, -2.5, 0.5, 3.5].map((cz, i) => (
        <mesh key={`beam-${i}`} castShadow position={[0, 6.98, cz]}>
          <boxGeometry args={[13.8, 0.42, 0.36]} />
          <meshStandardMaterial map={plaster.map} roughness={0.86} />
        </mesh>
      ))}

      {/* Back Hall Wall with Dark Wood Paneling Wainscoting */}
      <mesh receiveShadow position={[0, 3.6, -7.8]}>
        <boxGeometry args={[14, 7.2, 0.5]} />
        <meshStandardMaterial map={plaster.map} bumpMap={plaster.bumpMap} bumpScale={0.03} roughness={0.88} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.45, -7.45]}>
        <boxGeometry args={[13.6, 2.9, 0.25]} />
        <meshStandardMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.025} roughness={0.55} />
      </mesh>
      {/* Central Back Wooden Arch Backdrop + Duty Board */}
      <mesh castShadow receiveShadow position={[0, 3.1, -7.25]}>
        <boxGeometry args={[4.4, 3.6, 0.3]} />
        <meshStandardMaterial map={wood.map} roughness={0.48} />
      </mesh>
      <mesh position={[0, 3.65, -7.08]}>
        <boxGeometry args={[2.4, 1.25, 0.06]} />
        <meshStandardMaterial color="#23382c" roughness={0.85} />
      </mesh>

      {/* Left & Right Arched Corridor Walls with Bright Daylight Windows */}
      {[-6.8, 6.8].map((wx, sideIdx) => (
        <group key={`wall-${sideIdx}`} position={[wx, 0, 0]}>
          <mesh receiveShadow position={[0, 3.6, 0]}>
            <boxGeometry args={[0.5, 7.2, 18]} />
            <meshStandardMaterial map={plaster.map} roughness={0.88} />
          </mesh>
          <mesh receiveShadow position={[sideIdx === 0 ? 0.3 : -0.3, 1.15, 0]}>
            <boxGeometry args={[0.16, 2.3, 17.5]} />
            <meshStandardMaterial map={wood.map} roughness={0.58} />
          </mesh>
          {/* Bright arched daylight windows */}
          {[-4.2, -0.6, 3.0].map((wz, wIdx) => (
            <mesh key={`win-${wIdx}`} position={[sideIdx === 0 ? 0.29 : -0.29, 4.1, wz]}>
              <boxGeometry args={[0.08, 2.6, 1.55]} />
              <meshBasicMaterial color="#e6f2fa" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Spinning 3D Ceiling Fans hanging on long rods (Demo 2 hi_2.jpg signature!) */}
      {[
        [-3.0, 5.1, -3.2],
        [3.0, 5.1, -3.2],
        [-3.0, 5.1, 1.4],
        [3.0, 5.1, 1.4],
      ].map(([fx, fy, fz], i) => (
        <group key={`fan-${i}`} position={[fx, fy, fz]}>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 2.1, 8]} />
            <meshStandardMaterial color="#3c3a37" roughness={0.5} metalness={0.6} />
          </mesh>
          <group rotation={[0, fanRot + i * 0.9, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.24, 0.24, 0.16, 14]} />
              <meshStandardMaterial color="#453e38" roughness={0.45} metalness={0.5} />
            </mesh>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, bIdx) => (
              <group key={`bl-${bIdx}`} rotation={[0, ang, 0]}>
                <mesh castShadow position={[0.72, 0, 0]}>
                  <boxGeometry args={[1.15, 0.03, 0.2]} />
                  <meshStandardMaterial color="#36322e" roughness={0.55} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ))}

      {/* Two Neat Rows of Iron Police Barracks Cots & Footlockers */}
      {[-4.3, 4.3].map((bx, colIdx) =>
        [-4.5, -1.8, 0.9, 3.6].map((bz, rIdx) => (
          <group key={`cot-${colIdx}-${rIdx}`} position={[bx, 0, bz]}>
            {/* Iron frame & legs */}
            <mesh castShadow receiveShadow position={[0, 0.44, 0]}>
              <boxGeometry args={[2.35, 0.12, 1.18]} />
              <meshStandardMaterial color="#3c434a" roughness={0.5} metalness={0.6} />
            </mesh>
            {/* Headboard & footboard */}
            <mesh castShadow position={[colIdx === 0 ? -1.16 : 1.16, 0.65, 0]}>
              <boxGeometry args={[0.08, 1.25, 1.18]} />
              <meshStandardMaterial color="#3c434a" roughness={0.5} metalness={0.6} />
            </mesh>
            {/* Olive military/police blanket & white pillow */}
            <mesh castShadow receiveShadow position={[0, 0.58, 0]}>
              <boxGeometry args={[2.22, 0.22, 1.08]} />
              <meshStandardMaterial color="#58634a" roughness={0.9} />
            </mesh>
            <mesh castShadow position={[colIdx === 0 ? -0.82 : 0.82, 0.74, 0]}>
              <boxGeometry args={[0.42, 0.14, 0.76]} />
              <meshStandardMaterial color="#ebe7dc" roughness={0.85} />
            </mesh>
            {/* Wooden footlocker trunk */}
            <mesh castShadow receiveShadow position={[colIdx === 0 ? 1.55 : -1.55, 0.24, 0]}>
              <boxGeometry args={[0.52, 0.48, 0.84]} />
              <meshStandardMaterial color="#4f3624" roughness={0.78} />
            </mesh>
          </group>
        ))
      )}

      {/* Pakistan Flag Stand in Front Corner of Barracks */}
      <WavingFlag3D
        position={[3.6, 0, -6.2]}
        era="pakistan"
        t={t}
        poleHeight={3.4}
        flagWidth={1.35}
        flagHeight={0.85}
        rotationY={-0.35}
      />

      {/* Uniformed 1947–70 Police Officers patrolling & standing inspection */}
      <HeritagePerson3D
        position={[-0.75, 0, -2.5 + Math.sin(t * 0.45) * 2.2]}
        rotationY={0}
        shirtColor="#7d7252"
        lowerColor="#595039"
        hat="cap"
        t={t}
        phase={0.5}
        walking={true}
        scale={1.08}
      />
      <HeritagePerson3D
        position={[1.05, 0, -4.6]}
        rotationY={-0.4}
        shirtColor="#7d7252"
        lowerColor="#595039"
        hat="cap"
        t={t}
        walking={false}
        scale={1.08}
      />
      <HeritagePerson3D
        position={[-1.4, 0, -5.8]}
        rotationY={0.35}
        shirtColor="#7d7252"
        lowerColor="#595039"
        hat="cap"
        t={t}
        walking={false}
        scale={1.06}
      />
      <HeritagePerson3D
        position={[0.8, 0, 1.4 - Math.sin(t * 0.4) * 1.6]}
        rotationY={Math.PI}
        shirtColor="#7d7252"
        lowerColor="#595039"
        hat="cap"
        t={t}
        phase={2.1}
        walking={true}
        scale={1.08}
      />
    </group>
  );
};

/**
 * CUE 10 SPECIAL 3D SCENE:
 * Present-day Bangladesh Diwan-i-Aam Museum Gallery Interior
 * Illuminated Mughal artifacts in glass display cases, framed heritage paintings, visitors.
 */
export const MuseumInteriorScene3D: React.FC<{ t: number }> = ({ t }) => {
  const plaster = useMemo(() => getPlasterTextures('cream', 3, 2), []);
  const checker = useMemo(() => getCheckeredFloorTexture(8, 8), []);
  const paint0 = useMemo(() => getMuseumPaintingTexture(0), []);
  const paint1 = useMemo(() => getMuseumPaintingTexture(1), []);
  const paint2 = useMemo(() => getMuseumPaintingTexture(2), []);

  return (
    <group>
      <color attach="background" args={['#e8dfd0']} />
      <ambientLight intensity={0.52} />
      <hemisphereLight args={['#fff8ea', '#8a7a64', 0.85]} />
      <directionalLight
        castShadow
        position={[5, 10, 7]}
        intensity={1.75}
        color="#fff6e2"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      {/* Warm museum gallery spotlights over display cases */}
      <pointLight position={[-2.6, 4.6, -2.5]} intensity={1.3} color="#ffe7b5" distance={10} />
      <pointLight position={[2.6, 4.6, -2.5]} intensity={1.3} color="#ffe7b5" distance={10} />
      <pointLight position={[0, 4.8, 0.8]} intensity={1.1} color="#fff1d0" distance={10} />

      {/* Polished Stone Gallery Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 16]} />
        <meshStandardMaterial map={checker} roughness={0.18} metalness={0.12} color="#f5eedf" />
      </mesh>
      {/* Warm Museum Ceiling */}
      <mesh position={[0, 6.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 16]} />
        <meshStandardMaterial color="#e8dfd0" roughness={0.9} />
      </mesh>

      {/* Cream Plastered Back & Side Gallery Walls */}
      <mesh receiveShadow position={[0, 3.4, -6.5]}>
        <boxGeometry args={[14, 6.8, 0.5]} />
        <meshStandardMaterial map={plaster.map} bumpMap={plaster.bumpMap} bumpScale={0.02} roughness={0.82} />
      </mesh>
      {[-6.8, 6.8].map((wx, idx) => (
        <mesh key={`mw-${idx}`} receiveShadow position={[wx, 3.4, 0]}>
          <boxGeometry args={[0.5, 6.8, 16]} />
          <meshStandardMaterial map={plaster.map} roughness={0.82} />
        </mesh>
      ))}

      {/* Three Framed Heritage Paintings on Back Wall */}
      {[
        [-3.4, 3.85, -6.2, paint0],
        [0, 3.85, -6.2, paint1],
        [3.4, 3.85, -6.2, paint2],
      ].map(([px, py, pz, tex], i) => (
        <group key={`fr-${i}`} position={[px as number, py as number, pz as number]}>
          <mesh castShadow>
            <boxGeometry args={[2.45, 1.75, 0.14]} />
            <meshStandardMaterial color="#6e4624" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[2.18, 1.48]} />
            <meshStandardMaterial map={tex as THREE.CanvasTexture} roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Display Case 1 (Left): Antique Bronze Mughal Cannon */}
      <group position={[-2.9, 0, -2.5]}>
        <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
          <boxGeometry args={[2.3, 1.1, 1.4]} />
          <meshStandardMaterial color="#d8cbb6" roughness={0.65} />
        </mesh>
        {/* Cannon barrel & wooden carriage */}
        <mesh castShadow position={[0, 1.38, 0]} rotation={[0, 0.2, Math.PI / 2 - 0.12]}>
          <cylinderGeometry args={[0.14, 0.22, 1.65, 14]} />
          <meshStandardMaterial color="#424a46" roughness={0.35} metalness={0.78} />
        </mesh>
        <mesh castShadow position={[0, 1.2, 0]}>
          <boxGeometry args={[0.85, 0.22, 0.52]} />
          <meshStandardMaterial color="#5c3922" roughness={0.78} />
        </mesh>
        {/* Glass vitrine */}
        <mesh position={[0, 1.75, 0]}>
          <boxGeometry args={[2.18, 1.3, 1.28]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.08} metalness={0.18} />
        </mesh>
      </group>

      {/* Display Case 2 (Right): Mughal Sword, Shield & Pottery */}
      <group position={[2.9, 0, -2.5]}>
        <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
          <boxGeometry args={[2.3, 1.1, 1.4]} />
          <meshStandardMaterial color="#d8cbb6" roughness={0.65} />
        </mesh>
        {/* Velvet display mount */}
        <mesh castShadow position={[-0.35, 1.34, 0]} rotation={[-0.35, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.08, 18]} />
          <meshStandardMaterial color="#8c6d32" roughness={0.35} metalness={0.75} />
        </mesh>
        {/* Curved Mughal sword blade */}
        <mesh castShadow position={[0.42, 1.45, 0]} rotation={[0, 0, 0.52]}>
          <boxGeometry args={[0.07, 1.15, 0.03]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.18} metalness={0.9} />
        </mesh>
        {/* Terracotta & brass vases */}
        <mesh castShadow position={[0.55, 1.26, 0.28]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color="#b35c3e" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <boxGeometry args={[2.18, 1.3, 1.28]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.08} metalness={0.18} />
        </mesh>
      </group>

      {/* Center Display Pedestal: Golden Mughal Coins & Heritage Manuscript */}
      <group position={[0, 0, -0.4]}>
        <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
          <boxGeometry args={[1.65, 1.1, 1.25]} />
          <meshStandardMaterial color="#d4c6b0" roughness={0.62} />
        </mesh>
        {/* Open heritage book/manuscript */}
        <mesh castShadow position={[0, 1.2, 0]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.92, 0.08, 0.62]} />
          <meshStandardMaterial color="#f5ebd4" roughness={0.8} />
        </mesh>
        {/* Glass top */}
        <mesh position={[0, 1.56, 0]}>
          <boxGeometry args={[1.55, 0.92, 1.15]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.08} metalness={0.18} />
        </mesh>
      </group>

      {/* Brass Stanchions & Red Velvet Museum Barrier Ropes */}
      {[-3.8, -1.6, 1.6, 3.8].map((sx, i) => (
        <mesh key={`st-${i}`} castShadow position={[sx, 0.48, -1.15]}>
          <cylinderGeometry args={[0.04, 0.09, 0.96, 10]} />
          <meshStandardMaterial color="#d4a63e" roughness={0.28} metalness={0.82} />
        </mesh>
      ))}
      <mesh position={[-2.7, 0.78, -1.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.028, 0.028, 2.2, 8]} />
        <meshStandardMaterial color="#991b1b" roughness={0.85} />
      </mesh>
      <mesh position={[2.7, 0.78, -1.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.028, 0.028, 2.2, 8]} />
        <meshStandardMaterial color="#991b1b" roughness={0.85} />
      </mesh>

      {/* Bangladesh Flag Stand in Gallery */}
      <WavingFlag3D
        position={[-5.1, 0, -5.2]}
        era="bangladesh"
        t={t}
        poleHeight={3.5}
        flagWidth={1.3}
        flagHeight={0.82}
        rotationY={0.45}
      />

      {/* Colorful Modern Bangladeshi Visitors admiring Museum Artifacts */}
      <HeritagePerson3D
        position={[-2.4 + Math.sin(t * 0.35) * 0.5, 0, 0.35]}
        rotationY={Math.PI - 0.15}
        shirtColor="#0e845e"
        lowerColor="#273240"
        t={t}
        walking={false}
        scale={1.06}
      />
      <HeritagePerson3D
        position={[2.5, 0, 0.45]}
        rotationY={Math.PI + 0.2}
        shirtColor="#d9534f"
        lowerColor="#f3e9d2"
        t={t}
        walking={false}
        scale={1.0}
      />
      <HeritagePerson3D
        position={[0.6 + Math.sin(t * 0.4) * 0.7, 0, 1.85]}
        rotationY={Math.PI - 0.3}
        shirtColor="#e59a32"
        lowerColor="#334155"
        t={t}
        phase={1.3}
        walking={true}
        scale={1.05}
      />
      <HeritagePerson3D
        position={[-1.1, 0, 2.2]}
        rotationY={Math.PI + 0.35}
        shirtColor="#2563eb"
        lowerColor="#1e293b"
        t={t}
        phase={2.5}
        walking={false}
        scale={1.02}
      />
    </group>
  );
};
