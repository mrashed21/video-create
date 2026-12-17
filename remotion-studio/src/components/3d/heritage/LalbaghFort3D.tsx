import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  BuildingCondition,
  HeritageEra,
  getBrickTextures,
  getCourtyardTexture,
  getFlagTexture,
  getPlasterTextures,
  getWaterBumpTexture,
} from './heritageTextures';

/**
 * Helper: Creates an extruded wall panel with a true recessed pointed Mughal arch cutout.
 */
function usePointedArchGeometry(
  width: number,
  height: number,
  archWidth: number,
  archHeight: number,
  depth: number
): THREE.ExtrudeGeometry {
  return useMemo(() => {
    const hw = width / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, height);
    shape.lineTo(-hw, height);
    shape.closePath();

    const ahw = Math.min(archWidth / 2, hw - 0.08);
    const springY = Math.min(archHeight * 0.56, height - 0.35);
    const apexY = Math.min(archHeight, height - 0.12);

    const hole = new THREE.Path();
    hole.moveTo(-ahw, 0);
    hole.lineTo(-ahw, springY);
    // Pointed Mughal ogee-inspired arch curve
    hole.bezierCurveTo(
      -ahw,
      springY + (apexY - springY) * 0.62,
      -ahw * 0.32,
      apexY - (apexY - springY) * 0.14,
      0,
      apexY
    );
    hole.bezierCurveTo(
      ahw * 0.32,
      apexY - (apexY - springY) * 0.14,
      ahw,
      springY + (apexY - springY) * 0.62,
      ahw,
      springY
    );
    hole.lineTo(ahw, 0);
    hole.closePath();
    shape.holes.push(hole);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 16,
    });
    // Center along Z and normalize UVs nicely for brick tiling
    geom.translate(0, 0, -depth / 2);
    const uv = geom.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.35, uv.getY(i) * 0.35);
    }
    geom.computeVertexNormals();
    return geom;
  }, [width, height, archWidth, archHeight, depth]);
}

/**
 * Helper: Authentic bulbous Mughal dome silhouette using LatheGeometry.
 */
function useMughalDomeGeometry(radius: number, height: number, segments = 24): THREE.LatheGeometry {
  return useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 = base, 1 = apex
      const angle = u * Math.PI * 0.5;
      // Subtle bulbous flare near base + graceful pointed Mughal crown
      const bulb = 1 + 0.075 * Math.sin(u * Math.PI * 1.15);
      const r = Math.max(0.001, radius * Math.cos(angle) * bulb * (1 - 0.12 * Math.pow(u, 3)));
      const y = height * Math.pow(Math.sin(angle), 0.88);
      pts.push(new THREE.Vector2(r, y));
    }
    pts.push(new THREE.Vector2(0.001, height * 1.04));
    const geom = new THREE.LatheGeometry(pts, segments);
    geom.computeVertexNormals();
    return geom;
  }, [radius, height, segments]);
}

const MughalDome: React.FC<{
  position: [number, number, number];
  radius: number;
  height?: number;
  drumHeight?: number;
  color?: string;
  roughness?: number;
  metalness?: number;
  finial?: boolean;
  scale?: number;
  map?: THREE.Texture;
  bumpMap?: THREE.Texture;
}> = ({
  position,
  radius,
  height,
  drumHeight = 0.25,
  color = '#ebe3d3',
  roughness = 0.72,
  metalness = 0.05,
  finial = true,
  scale = 1,
  map,
  bumpMap,
}) => {
  const domeH = height ?? radius * 1.08;
  const domeGeom = useMughalDomeGeometry(radius, domeH, 24);
  if (scale <= 0.02) return null;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Octagonal / cylindrical drum */}
      {drumHeight > 0 && (
        <mesh castShadow receiveShadow position={[0, drumHeight / 2, 0]}>
          <cylinderGeometry args={[radius * 0.99, radius * 1.03, drumHeight, 12]} />
          <meshStandardMaterial color={color} map={map} bumpMap={bumpMap} bumpScale={0.015} roughness={roughness} metalness={metalness} />
        </mesh>
      )}
      {/* Decorative collar ring */}
      <mesh castShadow position={[0, drumHeight, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.99, radius * 0.055, 8, 24]} />
        <meshStandardMaterial color="#d8c8ae" roughness={0.65} />
      </mesh>
      {/* Main Mughal Dome */}
      <mesh geometry={domeGeom} castShadow receiveShadow position={[0, drumHeight, 0]}>
        <meshStandardMaterial color={color} map={map} bumpMap={bumpMap} bumpScale={0.012} roughness={roughness} metalness={metalness} />
      </mesh>
      {/* Golden Kalasa Lotus Finial */}
      {finial && (
        <group position={[0, drumHeight + domeH * 1.02, 0]}>
          <mesh castShadow position={[0, radius * 0.14, 0]}>
            <cylinderGeometry args={[radius * 0.022, radius * 0.05, radius * 0.34, 8]} />
            <meshStandardMaterial color="#d9a638" roughness={0.32} metalness={0.78} />
          </mesh>
          <mesh castShadow position={[0, radius * 0.12, 0]}>
            <sphereGeometry args={[radius * 0.085, 10, 10]} />
            <meshStandardMaterial color="#e5b84b" roughness={0.28} metalness={0.82} />
          </mesh>
          <mesh castShadow position={[0, radius * 0.28, 0]}>
            <sphereGeometry args={[radius * 0.05, 10, 10]} />
            <meshStandardMaterial color="#f0c85c" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * Deterministic animated waving 3D flag mounted on a tall flagpole.
 */
export const WavingFlag3D: React.FC<{
  position: [number, number, number];
  era: HeritageEra;
  t: number;
  poleHeight?: number;
  flagWidth?: number;
  flagHeight?: number;
  rotationY?: number;
}> = ({
  position,
  era,
  t,
  poleHeight = 7.4,
  flagWidth = 2.35,
  flagHeight = 1.42,
  rotationY = 0,
}) => {
  const flagTex = useMemo(() => getFlagTexture(era), [era]);
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(flagWidth, flagHeight, 18, 8);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i); // -w/2 .. +w/2
      const y = pos.getY(i);
      const u = Math.max(0, Math.min(1, (x + flagWidth / 2) / flagWidth)); // 0 at pole .. 1 at tip
      const wave1 = Math.sin(u * 5.8 - t * 4.8) * 0.22 * Math.pow(u, 0.85);
      const wave2 = Math.cos(u * 3.1 + y * 1.4 - t * 3.2) * 0.06 * u;
      pos.setZ(i, wave1 + wave2);
      pos.setY(i, y - u * u * 0.08);
    }
    g.computeVertexNormals();
    return g;
  }, [flagWidth, flagHeight, t]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Stone base collar */}
      <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.24, 0.34, 0.44, 8]} />
        <meshStandardMaterial color="#8c7b6b" roughness={0.85} />
      </mesh>
      {/* Metallic pole */}
      <mesh castShadow position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[0.055, 0.08, poleHeight, 10]} />
        <meshStandardMaterial color="#6e747c" roughness={0.35} metalness={0.65} />
      </mesh>
      {/* Golden finial sphere */}
      <mesh castShadow position={[0, poleHeight + 0.1, 0]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color="#e5b84b" roughness={0.28} metalness={0.8} />
      </mesh>
      {/* Waving 3D Flag */}
      <mesh
        geometry={geom}
        castShadow
        position={[flagWidth / 2 + 0.05, poleHeight - flagHeight / 2 - 0.15, 0]}
      >
        <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} roughness={0.65} />
      </mesh>
    </group>
  );
};

/**
 * Multi-tier bamboo/steel construction scaffolding (inspired by Demo 1 construction frame!).
 */
const ScaffoldingWing: React.FC<{
  position: [number, number, number];
  width: number;
  height: number;
  depth?: number;
  rotationY?: number;
}> = ({ position, width, height, depth = 0.85, rotationY = 0 }) => {
  const cols = Math.max(3, Math.round(width / 1.35));
  const levels = Math.max(2, Math.round(height / 1.15));
  const poleMat = <meshStandardMaterial color="#c9bfa9" roughness={0.78} metalness={0.18} />;
  const plankMat = <meshStandardMaterial color="#9c7a52" roughness={0.88} />;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Vertical poles (front and back rows) */}
      {Array.from({ length: cols + 1 }).map((_, c) => {
        const x = -width / 2 + (c / cols) * width;
        const poleH = height + 0.8 + (c % 2) * 0.4;
        return (
          <React.Fragment key={`v-${c}`}>
            <mesh castShadow position={[x, poleH / 2, depth / 2]}>
              <cylinderGeometry args={[0.032, 0.036, poleH, 6]} />
              {poleMat}
            </mesh>
            <mesh castShadow position={[x, poleH / 2, -depth / 2]}>
              <cylinderGeometry args={[0.032, 0.036, poleH, 6]} />
              {poleMat}
            </mesh>
          </React.Fragment>
        );
      })}
      {/* Horizontal ledger bars & wooden walkway planks */}
      {Array.from({ length: levels }).map((_, l) => {
        const y = 0.9 + l * (height / levels);
        return (
          <React.Fragment key={`h-${l}`}>
            <mesh castShadow position={[0, y, depth / 2]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, width + 0.2, 6]} />
              {poleMat}
            </mesh>
            <mesh castShadow position={[0, y, -depth / 2]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, width + 0.2, 6]} />
              {poleMat}
            </mesh>
            {/* Walkway planks */}
            <mesh castShadow receiveShadow position={[0, y + 0.04, 0]}>
              <boxGeometry args={[width, 0.055, depth * 0.85]} />
              {plankMat}
            </mesh>
            {/* Cross braces */}
            {Array.from({ length: cols }).map((_, c) => {
              if ((c + l) % 2 !== 0) return null;
              const cx = -width / 2 + ((c + 0.5) / cols) * width;
              const segW = width / cols;
              const diagLen = Math.hypot(segW, height / levels);
              const ang = Math.atan2(height / levels, segW);
              return (
                <mesh
                  key={`br-${l}-${c}`}
                  castShadow
                  position={[cx, y - (height / levels) * 0.45, depth / 2 + 0.02]}
                  rotation={[0, 0, ang]}
                >
                  <cylinderGeometry args={[0.02, 0.02, diagLen, 6]} />
                  {poleMat}
                </mesh>
              );
            })}
          </React.Fragment>
        );
      })}
    </group>
  );
};

/**
 * Iconic Lalbagh South Gate (দক্ষিণ তোরণ) — 3-story Mughal terracotta gateway.
 */
const SouthGate3D: React.FC<{
  position: [number, number, number];
  brickTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  plasterTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  build: number;
  condition: BuildingCondition;
}> = ({ position, brickTex, plasterTex, build, condition }) => {
  const wallProgress = Math.min(1, build / 0.65);
  const upperProgress = Math.max(0, Math.min(1, (build - 0.35) / 0.45));
  const domeProgress = Math.max(0, Math.min(1, (build - 0.58) / 0.42));

  const mainH = 4.5 * Math.max(0.18, wallProgress);
  const centralGeom = usePointedArchGeometry(3.2, 4.5, 2.05, 3.25, 0.72);
  const sideBayGeom = usePointedArchGeometry(1.75, 2.25, 1.05, 1.65, 0.48);
  const trimColor = condition === 'ruined' ? '#9e8975' : '#d6c1a5';

  return (
    <group position={position}>
      {/* Raised stone foundation threshold */}
      <mesh castShadow receiveShadow position={[0, 0.14, 0]}>
        <boxGeometry args={[7.4, 0.28, 3.8]} />
        <meshStandardMaterial color="#8f7863" roughness={0.9} />
      </mesh>

      {/* Main body scales vertically during early construction */}
      <group position={[0, 0.28, 0]} scale={[1, Math.max(0.2, wallProgress), 1]}>
        {/* Central grand pishtaq front wall with true pointed arch */}
        <mesh geometry={centralGeom} castShadow receiveShadow position={[0, 0, 1.25]}>
          <meshStandardMaterial
            map={brickTex.map}
            bumpMap={brickTex.bumpMap}
            bumpScale={0.045}
            roughness={0.86}
          />
        </mesh>
        {/* Central rear arched wall */}
        <mesh geometry={centralGeom} castShadow receiveShadow position={[0, 0, -1.25]}>
          <meshStandardMaterial
            map={brickTex.map}
            bumpMap={brickTex.bumpMap}
            bumpScale={0.045}
            roughness={0.86}
          />
        </mesh>
        {/* Vault ceiling & interior shadowed passageway side walls */}
        <mesh castShadow receiveShadow position={[-1.32, 2.25, 0]}>
          <boxGeometry args={[0.58, 4.5, 2.5]} />
          <meshStandardMaterial color="#593528" roughness={0.92} />
        </mesh>
        <mesh castShadow receiveShadow position={[1.32, 2.25, 0]}>
          <boxGeometry args={[0.58, 4.5, 2.5]} />
          <meshStandardMaterial color="#593528" roughness={0.92} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 4.2, 0]}>
          <boxGeometry args={[3.1, 0.6, 2.6]} />
          <meshStandardMaterial map={brickTex.map} roughness={0.88} />
        </mesh>
        {/* Dark vaulted interior shadow backing so gateway reads deep */}
        <mesh position={[0, 1.75, -0.1]}>
          <boxGeometry args={[2.1, 3.3, 0.18]} />
          <meshStandardMaterial color="#1d1411" roughness={0.98} />
        </mesh>

        {/* Left & Right flanking two-story wings with recessed balcony arches */}
        {[-2.48, 2.48].map((wx, idx) => (
          <group key={`wing-${idx}`} position={[wx, 0, 0]}>
            {/* Solid core behind alcoves */}
            <mesh castShadow receiveShadow position={[0, 2.15, -0.2]}>
              <boxGeometry args={[1.82, 4.3, 2.4]} />
              <meshStandardMaterial
                map={brickTex.map}
                bumpMap={brickTex.bumpMap}
                bumpScale={0.04}
                roughness={0.87}
              />
            </mesh>
            {/* Dark recessed shadows inside lower & upper balcony alcoves */}
            <mesh position={[0, 1.0, 0.98]}>
              <boxGeometry args={[1.15, 1.7, 0.14]} />
              <meshStandardMaterial color="#2a1914" roughness={0.96} />
            </mesh>
            <mesh position={[0, 3.05, 0.98]}>
              <boxGeometry args={[1.15, 1.6, 0.14]} />
              <meshStandardMaterial color="#2a1914" roughness={0.96} />
            </mesh>
            {/* Lower pointed arch frame */}
            <mesh geometry={sideBayGeom} castShadow receiveShadow position={[0, 0, 1.18]}>
              <meshStandardMaterial
                map={brickTex.map}
                bumpMap={brickTex.bumpMap}
                bumpScale={0.04}
                roughness={0.86}
              />
            </mesh>
            {/* Upper pointed arch balcony frame */}
            <mesh geometry={sideBayGeom} castShadow receiveShadow position={[0, 2.05, 1.18]}>
              <meshStandardMaterial
                map={brickTex.map}
                bumpMap={brickTex.bumpMap}
                bumpScale={0.04}
                roughness={0.86}
              />
            </mesh>
            {/* Balcony stone ledge */}
            <mesh castShadow receiveShadow position={[0, 2.08, 1.38]}>
              <boxGeometry args={[1.68, 0.12, 0.34]} />
              <meshStandardMaterial color={trimColor} roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Horizontal Mughal stringcourse & dentil cornice brackets */}
        <mesh castShadow receiveShadow position={[0, 4.46, 0.1]}>
          <boxGeometry args={[7.15, 0.18, 3.35]} />
          <meshStandardMaterial color={trimColor} roughness={0.78} />
        </mesh>
        {Array.from({ length: 24 }).map((_, i) => (
          <mesh
            key={`dent-${i}`}
            castShadow
            position={[-3.38 + (i / 23) * 6.76, 4.3, 1.72]}
          >
            <boxGeometry args={[0.14, 0.16, 0.16]} />
            <meshStandardMaterial color={trimColor} roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* Upper story parapet merlons + octagonal corner turrets + central pavilion */}
      {upperProgress > 0.05 && (
        <group position={[0, 0.28 + mainH, 0]} scale={[1, upperProgress, 1]}>
          {/* Parapet merlon battlements */}
          {Array.from({ length: 15 }).map((_, i) => (
            <mesh
              key={`merlon-${i}`}
              castShadow
              receiveShadow
              position={[-3.2 + (i / 14) * 6.4, 0.28, 1.56]}
            >
              <boxGeometry args={[0.28, 0.52, 0.22]} />
              <meshStandardMaterial map={brickTex.map} roughness={0.86} />
            </mesh>
          ))}

          {/* Four octagonal corner turrets rising cleanly from ground above the gateway */}
          {[
            [-3.45, 1.48],
            [3.45, 1.48],
            [-3.45, -1.48],
            [3.45, -1.48],
          ].map(([tx, tz], i) => (
            <group key={`turret-${i}`} position={[tx, -mainH, tz]}>
              <mesh castShadow receiveShadow position={[0, (mainH + 1.25) / 2, 0]}>
                <cylinderGeometry args={[0.38, 0.45, mainH + 1.25, 8]} />
                <meshStandardMaterial
                  map={brickTex.map}
                  bumpMap={brickTex.bumpMap}
                  bumpScale={0.035}
                  roughness={0.85}
                />
              </mesh>
              <mesh castShadow position={[0, mainH + 1.25, 0]}>
                <cylinderGeometry args={[0.48, 0.42, 0.16, 8]} />
                <meshStandardMaterial color={trimColor} roughness={0.78} />
              </mesh>
              <MughalDome
                position={[0, mainH + 1.33, 0]}
                radius={0.41}
                drumHeight={0.14}
                color="#e8dfd0"
                map={plasterTex.map}
                scale={domeProgress}
              />
            </group>
          ))}

          {/* Central Upper Octagonal Pavilion */}
          <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
            <cylinderGeometry args={[1.52, 1.62, 1.44, 8]} />
            <meshStandardMaterial
              map={brickTex.map}
              bumpMap={brickTex.bumpMap}
              bumpScale={0.035}
              roughness={0.85}
            />
          </mesh>
          <mesh castShadow position={[0, 1.48, 0]}>
            <cylinderGeometry args={[1.66, 1.56, 0.16, 8]} />
            <meshStandardMaterial color={trimColor} roughness={0.78} />
          </mesh>

          {/* Grand Central Dome + Flanking Side Kiosk Domes */}
          <MughalDome
            position={[0, 1.56, 0]}
            radius={1.28}
            height={1.48}
            drumHeight={0.28}
            color="#e7ded0"
            map={plasterTex.map}
            bumpMap={plasterTex.bumpMap}
            scale={domeProgress}
          />
          {[-2.25, 2.25].map((dx, i) => (
            <MughalDome
              key={`sd-${i}`}
              position={[dx, 0.3, 0]}
              radius={0.62}
              height={0.72}
              drumHeight={0.22}
              color="#e7ded0"
              map={plasterTex.map}
              scale={domeProgress}
            />
          ))}
        </group>
      )}
    </group>
  );
};

/**
 * Fortification Curtain Wall segment with blind pointed Mughal arches & merlons.
 */
const CurtainWallSegment: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  length: number;
  height: number;
  brickTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  build: number;
  condition: BuildingCondition;
}> = ({ position, rotationY = 0, length, height, brickTex, build, condition }) => {
  const h = height * Math.max(0.15, Math.min(1, build / 0.62));
  const merlonCount = Math.max(4, Math.floor(length / 0.65));
  const nicheCount = Math.max(2, Math.floor(length / 2.2));
  const trimColor = condition === 'ruined' ? '#8c7a69' : '#c9b399';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main thick brick wall */}
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
        <boxGeometry args={[length, h, 0.92]} />
        <meshStandardMaterial
          map={brickTex.map}
          bumpMap={brickTex.bumpMap}
          bumpScale={0.04}
          roughness={0.88}
        />
      </mesh>
      {/* Top brick cornice */}
      <mesh castShadow receiveShadow position={[0, h + 0.07, 0]}>
        <boxGeometry args={[length + 0.08, 0.14, 1.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.82} />
      </mesh>
      {/* Recessed blind Mughal arch panels on front face */}
      {h > 1.6 &&
        Array.from({ length: nicheCount }).map((_, i) => {
          const nx = -length / 2 + ((i + 0.5) / nicheCount) * length;
          return (
            <group key={`niche-${i}`} position={[nx, h * 0.44, 0.48]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.15, h * 0.58, 0.08]} />
                <meshStandardMaterial color={condition === 'ruined' ? '#4a2b20' : '#6c3424'} roughness={0.94} />
              </mesh>
              <mesh position={[0, h * 0.29, 0.02]}>
                <cylinderGeometry args={[0.57, 0.57, 0.08, 12, 1, false, 0, Math.PI]} />
                <meshStandardMaterial color={condition === 'ruined' ? '#4a2b20' : '#6c3424'} roughness={0.94} />
              </mesh>
            </group>
          );
        })}
      {/* Battlement merlons */}
      {build > 0.52 &&
        Array.from({ length: merlonCount }).map((_, i) => {
          const mx = -length / 2 + ((i + 0.5) / merlonCount) * length;
          // In ruined mode, leave occasional broken gaps
          if (condition === 'ruined' && (i === 2 || i === 5 || i === 9)) return null;
          return (
            <mesh key={`m-${i}`} castShadow receiveShadow position={[mx, h + 0.34, 0.32]}>
              <boxGeometry args={[0.34, 0.44, 0.24]} />
              <meshStandardMaterial map={brickTex.map} roughness={0.88} />
            </mesh>
          );
        })}
    </group>
  );
};

/**
 * Heavy Semi-Octagonal Corner Bastion Tower.
 */
const CornerBastion3D: React.FC<{
  position: [number, number, number];
  brickTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  build: number;
  condition: BuildingCondition;
}> = ({ position, brickTex, build, condition }) => {
  const h = 4.4 * Math.max(0.2, Math.min(1, build / 0.65));
  const domeScale = Math.max(0, Math.min(1, (build - 0.6) / 0.4));
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
        <cylinderGeometry args={[1.42, 1.65, h, 8]} />
        <meshStandardMaterial
          map={brickTex.map}
          bumpMap={brickTex.bumpMap}
          bumpScale={0.045}
          roughness={0.88}
        />
      </mesh>
      <mesh castShadow receiveShadow position={[0, h + 0.1, 0]}>
        <cylinderGeometry args={[1.58, 1.48, 0.22, 8]} />
        <meshStandardMaterial color={condition === 'ruined' ? '#8c7a69' : '#c9b399'} roughness={0.82} />
      </mesh>
      <MughalDome
        position={[0, h + 0.22, 0]}
        radius={1.15}
        height={1.1}
        drumHeight={0.22}
        color={condition === 'ruined' ? '#8c4c38' : '#a85138'}
        map={brickTex.map}
        finial={false}
        scale={domeScale}
      />
    </group>
  );
};

/**
 * Pari Bibi's Mausoleum (পরী বিবির সমাধি) — iconic white marble / sandstone tomb with copper-toned central dome.
 */
export const PariBibiTomb3D: React.FC<{
  position: [number, number, number];
  build: number;
  condition: BuildingCondition;
  scale?: number;
}> = ({ position, build, condition, scale = 1 }) => {
  const plaster = useMemo(
    () => getPlasterTextures(condition === 'ruined' ? 'weathered' : 'sandstone', 2, 2),
    [condition]
  );
  const creamPlaster = useMemo(
    () => getPlasterTextures(condition === 'ruined' ? 'weathered' : 'cream', 2, 2),
    [condition]
  );
  const faceArch = usePointedArchGeometry(5.2, 3.1, 1.65, 2.35, 0.42);
  const sideArch = usePointedArchGeometry(1.5, 2.3, 0.85, 1.65, 0.28);

  const wallProg = Math.max(0.05, Math.min(1, (build - 0.15) / 0.55));
  const domeProg = Math.max(0, Math.min(1, (build - 0.52) / 0.48));
  if (build < 0.18) return null;

  const copperDomeColor = condition === 'ruined' ? '#7b634e' : '#b27b52';

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Two-stepped sandstone & black basalt plinth */}
      <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
        <boxGeometry args={[7.4, 0.44, 7.4]} />
        <meshStandardMaterial color="#b9a58c" roughness={0.82} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
        <boxGeometry args={[6.4, 0.28, 6.4]} />
        <meshStandardMaterial color="#d8ccb9" roughness={0.75} />
      </mesh>
      {/* Front entry steps */}
      <mesh castShadow receiveShadow position={[0, 0.15, 3.92]}>
        <boxGeometry args={[2.2, 0.3, 0.55]} />
        <meshStandardMaterial color="#c4b299" roughness={0.82} />
      </mesh>

      {/* Main Square Mausoleum Pavilion */}
      <group position={[0, 0.7, 0]} scale={[1, wallProg, 1]}>
        {/* Recessed shadowed inner sanctuary */}
        <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
          <boxGeometry args={[4.45, 3.0, 4.45]} />
          <meshStandardMaterial color="#3c3028" roughness={0.92} />
        </mesh>
        {/* White Marble Cenotaph visible inside central archway! */}
        <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[1.15, 0.55, 2.05]} />
          <meshStandardMaterial color="#f5f1e8" roughness={0.35} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
          <boxGeometry args={[0.75, 0.24, 1.55]} />
          <meshStandardMaterial color="#ffffff" roughness={0.28} />
        </mesh>

        {/* Four symmetric pointed-arch facades */}
        {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((rot, idx) => (
          <group key={`pb-face-${idx}`} rotation={[0, rot, 0]}>
            <mesh geometry={faceArch} castShadow receiveShadow position={[0, 0, 2.42]}>
              <meshStandardMaterial
                map={plaster.map}
                bumpMap={plaster.bumpMap}
                bumpScale={0.025}
                roughness={0.76}
              />
            </mesh>
            {/* Flanking recessed side arches on each facade */}
            {[-1.72, 1.72].map((sx, sIdx) => (
              <mesh
                key={`pb-sa-${sIdx}`}
                geometry={sideArch}
                castShadow
                receiveShadow
                position={[sx, 0, 2.52]}
              >
                <meshStandardMaterial
                  map={creamPlaster.map}
                  bumpMap={creamPlaster.bumpMap}
                  bumpScale={0.02}
                  roughness={0.74}
                />
              </mesh>
            ))}
            {/* Decorative parapet strip */}
            <mesh castShadow receiveShadow position={[0, 3.16, 2.52]}>
              <boxGeometry args={[5.35, 0.24, 0.34]} />
              <meshStandardMaterial color="#e8decb" roughness={0.72} />
            </mesh>
          </group>
        ))}

        {/* Roof slab */}
        <mesh castShadow receiveShadow position={[0, 3.12, 0]}>
          <boxGeometry args={[5.3, 0.28, 5.3]} />
          <meshStandardMaterial map={plaster.map} roughness={0.78} />
        </mesh>

        {/* Four projecting octagonal corner towers with white kiosk domes */}
        {[
          [-2.62, -2.62],
          [2.62, -2.62],
          [-2.62, 2.62],
          [2.62, 2.62],
        ].map(([cx, cz], i) => (
          <group key={`pb-t-${i}`} position={[cx, 0, cz]}>
            <mesh castShadow receiveShadow position={[0, 1.85, 0]}>
              <cylinderGeometry args={[0.38, 0.44, 3.7, 8]} />
              <meshStandardMaterial map={creamPlaster.map} roughness={0.74} />
            </mesh>
            <MughalDome
              position={[0, 3.7, 0]}
              radius={0.44}
              height={0.52}
              drumHeight={0.18}
              color="#efe7d8"
              map={creamPlaster.map}
              scale={domeProg}
            />
          </group>
        ))}

        {/* Iconic Central Octagonal Copper-Patinated Ribbed Dome! */}
        <MughalDome
          position={[0, 3.24, 0]}
          radius={1.72}
          height={2.05}
          drumHeight={0.46}
          color={copperDomeColor}
          roughness={0.42}
          metalness={0.34}
          scale={domeProg}
        />
      </group>
    </group>
  );
};

/**
 * Lalbagh Fort Three-Domed Mosque (কেল্লা মসজিদ) — cream plastered west courtyard landmark.
 */
const FortMosque3D: React.FC<{
  position: [number, number, number];
  build: number;
  condition: BuildingCondition;
}> = ({ position, build, condition }) => {
  const plaster = useMemo(
    () => getPlasterTextures(condition === 'ruined' ? 'weathered' : 'cream', 2, 2),
    [condition]
  );
  const wallProg = Math.max(0.05, Math.min(1, (build - 0.15) / 0.55));
  const domeProg = Math.max(0, Math.min(1, (build - 0.5) / 0.5));
  if (build < 0.2) return null;

  return (
    <group position={position}>
      {/* Raised plinth */}
      <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[4.2, 0.4, 7.2]} />
        <meshStandardMaterial color="#cbbda8" roughness={0.82} />
      </mesh>
      <group position={[0, 0.4, 0]} scale={[1, wallProg, 1]}>
        {/* Main prayer hall */}
        <mesh castShadow receiveShadow position={[0, 1.55, 0]}>
          <boxGeometry args={[3.4, 3.1, 6.4]} />
          <meshStandardMaterial
            map={plaster.map}
            bumpMap={plaster.bumpMap}
            bumpScale={0.025}
            roughness={0.78}
          />
        </mesh>
        {/* Three dark arched eastern entrances */}
        {[-1.9, 0, 1.9].map((zOff, i) => (
          <mesh key={`ma-${i}`} position={[1.72, 1.05, zOff]}>
            <boxGeometry args={[0.14, 1.85, 1.15]} />
            <meshStandardMaterial color="#2c221d" roughness={0.95} />
          </mesh>
        ))}
        {/* Parapet cornice */}
        <mesh castShadow position={[0, 3.18, 0]}>
          <boxGeometry args={[3.62, 0.2, 6.62]} />
          <meshStandardMaterial color="#e0d4be" roughness={0.75} />
        </mesh>
        {/* Four corner minarets */}
        {[
          [-1.65, -3.15],
          [1.65, -3.15],
          [-1.65, 3.15],
          [1.65, 3.15],
        ].map(([mx, mz], i) => (
          <group key={`mm-${i}`} position={[mx, 0, mz]}>
            <mesh castShadow receiveShadow position={[0, 2.0, 0]}>
              <cylinderGeometry args={[0.22, 0.27, 4.0, 8]} />
              <meshStandardMaterial map={plaster.map} roughness={0.75} />
            </mesh>
            <MughalDome
              position={[0, 4.0, 0]}
              radius={0.28}
              height={0.34}
              drumHeight={0.1}
              color="#f0e8da"
              scale={domeProg}
            />
          </group>
        ))}
        {/* Three Iconic Fluted White Mughal Domes */}
        <MughalDome
          position={[0, 3.24, 0]}
          radius={1.25}
          height={1.45}
          drumHeight={0.34}
          color="#f0e9dc"
          map={plaster.map}
          scale={domeProg}
        />
        {[-2.1, 2.1].map((dz, i) => (
          <MughalDome
            key={`md-${i}`}
            position={[0, 3.24, dz]}
            radius={0.86}
            height={1.0}
            drumHeight={0.26}
            color="#ece4d6"
            map={plaster.map}
            scale={domeProg}
          />
        ))}
      </group>
    </group>
  );
};

/**
 * Diwan-i-Aam & Hammamkhana (দরবার হল ও হাম্মামখানা) — east courtyard two-story hall + curved Bangla roof.
 */
const DiwanIAam3D: React.FC<{
  position: [number, number, number];
  brickTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  plasterTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  build: number;
}> = ({ position, brickTex, plasterTex, build }) => {
  const wallProg = Math.max(0.05, Math.min(1, (build - 0.18) / 0.58));
  if (build < 0.22) return null;

  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
        <boxGeometry args={[4.4, 0.36, 6.8]} />
        <meshStandardMaterial color="#b39c82" roughness={0.85} />
      </mesh>
      <group position={[0, 0.36, 0]} scale={[1, wallProg, 1]}>
        {/* Two-story audience pavilion */}
        <mesh castShadow receiveShadow position={[0, 2.15, 0]}>
          <boxGeometry args={[3.6, 4.3, 5.8]} />
          <meshStandardMaterial
            map={brickTex.map}
            bumpMap={brickTex.bumpMap}
            bumpScale={0.035}
            roughness={0.85}
          />
        </mesh>
        {/* Ground & upper arched gallery openings facing west */}
        {[-1.75, 0, 1.75].map((zOff, i) => (
          <React.Fragment key={`da-${i}`}>
            <mesh position={[-1.82, 1.0, zOff]}>
              <boxGeometry args={[0.14, 1.75, 1.08]} />
              <meshStandardMaterial color="#271915" roughness={0.95} />
            </mesh>
            <mesh position={[-1.82, 3.05, zOff]}>
              <boxGeometry args={[0.14, 1.35, 0.96]} />
              <meshStandardMaterial color="#2f221e" roughness={0.95} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Mid cornice + top parapet */}
        <mesh castShadow position={[0, 2.15, 0]}>
          <boxGeometry args={[3.8, 0.16, 6.0]} />
          <meshStandardMaterial color="#d8c6ac" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0, 4.38, 0]}>
          <boxGeometry args={[3.86, 0.24, 6.06]} />
          <meshStandardMaterial color="#dfd0b9" roughness={0.76} />
        </mesh>
        {/* Curved Bangla do-chala Hammam roof annex (south wing) */}
        <group position={[0, 0, 3.55]}>
          <mesh castShadow receiveShadow position={[0, 1.15, 0]}>
            <boxGeometry args={[3.2, 2.3, 2.1]} />
            <meshStandardMaterial map={plasterTex.map} roughness={0.78} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 2.55, 0]} scale={[1.15, 0.52, 0.8]}>
            <cylinderGeometry args={[1.55, 1.65, 1.6, 12, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#c48a64" roughness={0.72} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export interface LalbaghFort3DProps {
  era: HeritageEra;
  condition: BuildingCondition;
  build: number; // 0..1
  t: number;
  showScaffolding?: boolean;
  restorationSplit?: boolean;
  showFlag?: boolean;
  showVinesAndRubble?: boolean;
  hideSouthWall?: boolean;
}

/**
 * Full 3D Lalbagh Fort Complex — authentic Mughal courtyard composition with
 * South Gate, Curtain Walls, Corner Bastions, Pari Bibi Tomb, 3-Domed Mosque,
 * Diwan-i-Aam, Charbagh Reflecting Pool, Scaffolding, and Animated 3D Era Flag.
 */
export const LalbaghFort3D: React.FC<LalbaghFort3DProps> = ({
  era,
  condition,
  build,
  t,
  showScaffolding = false,
  restorationSplit = false,
  showFlag = true,
  showVinesAndRubble = false,
  hideSouthWall = false,
}) => {
  const brickTex = useMemo(() => getBrickTextures(condition, 2.5, 1.8), [condition]);
  const ruinedBrickTex = useMemo(() => getBrickTextures('ruined', 2.5, 1.8), []);
  const restoredBrickTex = useMemo(() => getBrickTextures('restored', 2.5, 1.8), []);
  const plasterTex = useMemo(
    () => getPlasterTextures(condition === 'ruined' ? 'weathered' : 'cream', 2, 2),
    [condition]
  );
  const courtyardTex = useMemo(() => getCourtyardTexture(8, 8), []);
  const waterBump = useMemo(() => getWaterBumpTexture(6, 6), []);

  const leftWallTex = restorationSplit ? ruinedBrickTex : brickTex;
  const rightWallTex = restorationSplit ? restoredBrickTex : brickTex;
  const wallConditionLeft: BuildingCondition = restorationSplit ? 'ruined' : condition;
  const wallConditionRight: BuildingCondition = restorationSplit ? 'restored' : condition;

  const autoScaffold = showScaffolding;

  return (
    <group>
      {/* Inner Mughal Charbagh Courtyard Pathways & Reflecting Pool */}
      <mesh receiveShadow position={[0, 0.02, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[22.5, 14.5]} />
        <meshStandardMaterial map={courtyardTex} roughness={0.92} color={condition === 'ruined' ? '#9c927d' : '#d6c8b0'} />
      </mesh>
      {/* Symmetrical green Mughal garden lawns inside courtyard */}
      {[
        [-4.2, 1.6],
        [4.2, 1.6],
        [-4.2, -6.2],
        [4.2, -6.2],
      ].map(([gx, gz], idx) => (
        <mesh key={`lawn-${idx}`} receiveShadow position={[gx, 0.04, gz]}>
          <boxGeometry args={[5.4, 0.06, 4.2]} />
          <meshStandardMaterial color={condition === 'ruined' ? '#495939' : '#4a7b42'} roughness={0.95} />
        </mesh>
      ))}
      {/* Central Reflecting Fountain Pool between South Gate & Pari Bibi Tomb */}
      <group position={[0, 0.08, 1.6]}>
        <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
          <boxGeometry args={[3.4, 0.24, 2.2]} />
          <meshStandardMaterial color="#b3654a" roughness={0.84} />
        </mesh>
        <mesh receiveShadow position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.0, 1.8]} />
          <meshStandardMaterial
            color="#357d99"
            roughness={0.14}
            metalness={0.38}
            bumpMap={waterBump}
            bumpScale={0.015}
          />
        </mesh>
        {/* Central Lotus Fountain Pedestal */}
        <mesh castShadow position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.18, 0.28, 0.42, 10]} />
          <meshStandardMaterial color="#dfd4c0" roughness={0.68} />
        </mesh>
      </group>

      {/* HERO LANDMARK 1: South Gate (দক্ষিণ তোরণ) & Front Curtain Walls */}
      {!hideSouthWall && (
        <>
          <SouthGate3D
            position={[0, 0, 5.2]}
            brickTex={restorationSplit ? restoredBrickTex : brickTex}
            plasterTex={plasterTex}
            build={build}
            condition={condition}
          />

          {/* Front Left & Right Curtain Fortification Walls */}
          <CurtainWallSegment
            position={[-7.6, 0, 5.2]}
            length={8.4}
            height={3.6}
            brickTex={leftWallTex}
            build={build}
            condition={wallConditionLeft}
          />
          <CurtainWallSegment
            position={[7.6, 0, 5.2]}
            length={8.4}
            height={3.6}
            brickTex={rightWallTex}
            build={build}
            condition={wallConditionRight}
          />
        </>
      )}

      {/* West, East & North Perimeter Walls */}
      <CurtainWallSegment
        position={[-11.8, 0, -2.0]}
        rotationY={Math.PI / 2}
        length={14.4}
        height={3.4}
        brickTex={leftWallTex}
        build={build}
        condition={wallConditionLeft}
      />
      <CurtainWallSegment
        position={[11.8, 0, -2.0]}
        rotationY={-Math.PI / 2}
        length={14.4}
        height={3.4}
        brickTex={rightWallTex}
        build={build}
        condition={wallConditionRight}
      />
      <CurtainWallSegment
        position={[0, 0, -9.2]}
        rotationY={Math.PI}
        length={23.6}
        height={3.2}
        brickTex={brickTex}
        build={build * 0.92}
        condition={condition}
      />

      {/* Four Semi-Octagonal Corner Bastions */}
      <CornerBastion3D position={[-11.8, 0, 5.2]} brickTex={leftWallTex} build={build} condition={wallConditionLeft} />
      <CornerBastion3D position={[11.8, 0, 5.2]} brickTex={rightWallTex} build={build} condition={wallConditionRight} />
      <CornerBastion3D position={[-11.8, 0, -9.2]} brickTex={brickTex} build={build * 0.9} condition={condition} />
      <CornerBastion3D position={[11.8, 0, -9.2]} brickTex={brickTex} build={build * 0.9} condition={condition} />

      {/* HERO LANDMARK 2: Pari Bibi's Mausoleum (পরী বিবির সমাধি) */}
      <PariBibiTomb3D position={[0, 0, -2.6]} build={build} condition={condition} />

      {/* HERO LANDMARK 3: Three-Domed Mughal Mosque (কেল্লা মসজিদ) */}
      <FortMosque3D position={[-7.2, 0, -2.8]} build={build} condition={condition} />

      {/* HERO LANDMARK 4: Diwan-i-Aam & Hammamkhana (দরবার হল) */}
      <DiwanIAam3D position={[7.2, 0, -2.5]} brickTex={brickTex} plasterTex={plasterTex} build={build} />

      {/* Multi-tier 3D Construction / Restoration Scaffolding */}
      {autoScaffold && (
        <group>
          <ScaffoldingWing position={[-6.4, 0, 6.25]} width={6.2} height={3.9} />
          <ScaffoldingWing position={[6.4, 0, 6.25]} width={6.2} height={3.9} />
          {!restorationSplit && (
            <ScaffoldingWing position={[0, 0, 7.15]} width={5.6} height={5.2} />
          )}
        </group>
      )}

      {/* Creeping 3D Vines & Brick Rubble for Decay / Ruin Era */}
      {showVinesAndRubble && (
        <group>
          {[
            [-5.2, 2.2, 5.75],
            [-8.4, 1.8, 5.75],
            [-2.2, 3.4, 6.6],
            [2.6, 2.9, 6.6],
            [6.1, 2.1, 5.75],
            [9.4, 1.7, 5.75],
            [-10.8, 3.0, 5.9],
          ].map(([vx, vy, vz], i) => (
            <group key={`vine-${i}`} position={[vx, vy, vz]}>
              <mesh castShadow>
                <dodecahedronGeometry args={[0.52 + (i % 3) * 0.16, 0]} />
                <meshStandardMaterial color="#344e2b" flatShading roughness={0.92} />
              </mesh>
              <mesh castShadow position={[0.28, -0.58, 0.05]}>
                <dodecahedronGeometry args={[0.38, 0]} />
                <meshStandardMaterial color="#2a4122" flatShading roughness={0.94} />
              </mesh>
              <mesh castShadow position={[-0.22, -1.15, 0.02]}>
                <dodecahedronGeometry args={[0.3, 0]} />
                <meshStandardMaterial color="#3b5630" flatShading roughness={0.94} />
              </mesh>
            </group>
          ))}
          {/* Scattered brick rubble piles in front of walls */}
          {[
            [-5.8, 0.25, 6.6],
            [-3.9, 0.2, 7.2],
            [4.5, 0.26, 6.8],
            [7.9, 0.22, 6.5],
          ].map(([rx, ry, rz], i) => (
            <group key={`rub-${i}`} position={[rx, ry, rz]}>
              <mesh castShadow receiveShadow rotation={[0.3, i * 0.8, 0.2]}>
                <boxGeometry args={[0.68, 0.42, 0.55]} />
                <meshStandardMaterial color="#874837" roughness={0.94} />
              </mesh>
              <mesh castShadow receiveShadow position={[0.42, -0.06, 0.25]} rotation={[0.1, i * 1.3, 0.4]}>
                <boxGeometry args={[0.45, 0.28, 0.42]} />
                <meshStandardMaterial color="#6e3c2d" roughness={0.95} />
              </mesh>
              <mesh castShadow receiveShadow position={[-0.36, -0.08, 0.28]} rotation={[0.5, 0.4, 0.1]}>
                <dodecahedronGeometry args={[0.26, 0]} />
                <meshStandardMaterial color="#7b5848" flatShading roughness={0.95} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Animated Waving 3D Era Flag flying proudly atop South Gate rooftop (Demo 1 & 2 style!) */}
      {showFlag && !hideSouthWall && build > 0.42 && (
        <WavingFlag3D
          position={[2.5, 4.95 * Math.min(1, build / 0.65), 5.3]}
          era={era}
          t={t}
          poleHeight={4.2}
          flagWidth={2.55}
          flagHeight={1.55}
        />
      )}
    </group>
  );
};
