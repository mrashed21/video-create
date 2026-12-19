import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { StickCharacter3D, StickPoseMode } from '../components/3d/motivation/StickCharacter3D';
import {
  AnimatedBook3D,
  BackWindowAndSunrise3D,
  CozyBed3D,
  DeskAndChair3D,
  DigitalTimer3D,
  GrowingPlantPot3D,
  NotebookStack3D,
  RainSystem3D,
  RainUmbrellaAndLamp3D,
  StudyDeskLamp3D,
  WallCalendar3D,
} from '../components/3d/motivation/MotivationProps3D';
import { getMoodyFloorTexture } from '../components/3d/motivation/motivationTextures';

const SCENE_FRAMES = 150; // 5.0s @ 30fps
const TOTAL_SCENES = 8; // 8 * 5s = 40.0s (1,200 frames)

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

interface SceneMeta {
  dayPill: string;
  bottomHeadline?: string;
  bottomAccent?: string;
}

const SCENE_META: SceneMeta[] = [
  // Scene 1 (0-5s)
  {
    dayPill: 'দিন ১',
    bottomHeadline: '৩০ দিন পর কে এগিয়ে?',
  },
  // Scene 2 (5-10s)
  {
    dayPill: 'দিন ১ – ৭',
  },
  // Scene 3 (10-15s)
  {
    dayPill: 'দিন ১৪',
  },
  // Scene 4 (15-20s)
  {
    dayPill: 'বৃষ্টির রাত',
  },
  // Scene 5 (20-25s)
  {
    dayPill: 'দিন ২১',
  },
  // Scene 6 (25-30s)
  {
    dayPill: 'দিন ৩০',
    bottomHeadline: 'একই ৩০ দিন। দুই রকম ফল।',
  },
  // Scene 7 (30-35s)
  {
    dayPill: 'নতুন শুরু',
    bottomHeadline: 'শুরুটা আজই।',
  },
  // Scene 8 (35-40s)
  {
    dayPill: 'প্রতিদিন ১০ মিনিট',
    bottomHeadline: 'তুমি কোন দলে?',
  },
];

/**
 * Smooth periodic 3D Camera Orbit & Subtle Cinematic Zoom
 * Mathematically periodic at globalT = 0 and globalT = 40s so Scene 8 loops seamlessly back to Scene 1!
 */
const MotivationCameraRig: React.FC<{
  sceneIdx: number;
  localT: number;
  globalT: number;
}> = ({ sceneIdx, localT, globalT }) => {
  const { camera } = useThree();

  // Periodic 40s gentle orbit (returns to exact same angle at t=0 and t=40)
  const loopPhase = (globalT / 40.0) * Math.PI * 2;
  let camX = Math.sin(loopPhase * 2) * 0.36;
  let camY = 2.10 + (1 - Math.cos(loopPhase)) * 0.16;
  let camZ = 12.15 - (1 - Math.cos(loopPhase * 2)) * 0.30;
  let lookX = 0;
  let lookY = 1.48;

  // Subtle per-scene dramatic push-in (smoothly eases in & out, returning to 0 at scene boundaries for Scene 8->1 loop)
  const sceneBell = Math.sin(clamp01(localT / 5.0) * Math.PI);
  if (sceneIdx === 2) {
    // Scene 3 Day 14: Slight push-in to feel tired phone glow vs growing notebooks
    camZ -= sceneBell * 0.35;
  } else if (sceneIdx === 4) {
    // Scene 5 Day 21: Slight push-in on golden certificate & tall plant
    camZ -= sceneBell * 0.32;
    lookX = sceneBell * 0.06;
  } else if (sceneIdx === 5) {
    // Scene 6 Day 30: Dramatic contrast dry pot vs blooming flowers & sunrise
    camZ -= sceneBell * 0.36;
  } else if (sceneIdx === 6) {
    // Scene 7: Focus gently shifts slightly toward Left character setting his timer & opening book
    camZ -= sceneBell * 0.32;
    lookX = -sceneBell * 0.08;
  } else if (sceneIdx === 7) {
    // Scene 8: Gentle triumphant pull back to exact Scene 1 framing at localT = 5.0s!
    const endEase = 1 - smoothstep(3.8, 4.95, localT);
    camZ -= endEase * 0.22;
  }

  camera.position.set(camX, camY, camZ);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 38;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(lookX, lookY, 0);
  return null;
};

/**
 * Resting Smartphone lying on desk (used when character is sleeping or has set phone aside)
 */
const RestingPhoneOnDesk3D: React.FC<{
  position: [number, number, number];
  faceDown?: boolean;
}> = ({ position, faceDown = false }) => (
  <group position={position} rotation={[0, -0.28, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.12, 0.016, 0.22]} />
      <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
    </mesh>
    {!faceDown && (
      <mesh position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.104, 0.196]} />
        <meshBasicMaterial color="#1e3a8a" />
      </mesh>
    )}
  </group>
);

/**
 * Shared 3D Dual Split-Screen Stage for all 8 Scenes + Thumbnail
 */
const DualComparisonStage3D: React.FC<{
  sceneIdx: number;
  localT: number;
  globalT: number;
  isThumbnail?: boolean;
}> = ({ sceneIdx, localT, globalT, isThumbnail = false }) => {
  const floorTex = useMemo(() => getMoodyFloorTexture(), []);

  // Determine Left & Right character poses and prop parameters per scene
  let leftPose: StickPoseMode = 'scrolling_phone';
  let rightPose: StickPoseMode = 'reading_book';

  let leftWarm = 0;
  let leftBookOpen = 0;
  let leftBookPageVariant: 'rich' | 'page1' = 'rich';
  let leftShowTimer = false;
  let leftTimerActive = false;
  let leftTimerText = '10:00';
  let leftTimerPressed = 0;
  let leftCalendarDay = 1;
  let leftCalendarFlip: number | undefined = undefined;
  let leftPlantGrowth = 0;
  let leftPotDry = false;
  let leftSunrise = 0;
  let leftInBed = false;
  let leftRestingPhone: 'none' | 'up' | 'facedown' = 'none';

  let rightBookOpen = 1;
  let rightTimerText = '10:00';
  let rightCalendarDay = 1;
  let rightCalendarFlip: number | undefined = undefined;
  let rightNotebookCount = 0;
  let rightPlantGrowth = 0;
  let rightFlowerBloom = 0;
  let rightSunrise = 0;
  let isRainyNight = false;

  if (isThumbnail) {
    // High-impact thumbnail state: Left scrolling phone + Day 30 empty dry pot vs Right reading + 10:00 timer + blooming plant + notebooks!
    leftPose = 'scrolling_phone';
    leftBookOpen = 0;
    leftCalendarDay = 30;
    leftPotDry = true;
    leftSunrise = 0;

    rightPose = 'reading_book';
    rightBookOpen = 1;
    rightTimerText = '10:00';
    rightCalendarDay = 30;
    rightNotebookCount = 4;
    rightPlantGrowth = 1.0;
    rightFlowerBloom = 1.0;
    rightSunrise = 0.75;
  } else {
    switch (sceneIdx) {
      case 0: {
        // Scene 1: Two desks. Left scrolling phone, calendar behind. Right opens book, timer 10:00.
        leftPose = 'scrolling_phone';
        leftBookOpen = 0;
        leftCalendarDay = 1;
        leftPotDry = false;

        rightPose = 'reading_book';
        rightBookOpen = smoothstep(0.25, 1.55, localT);
        const secTick = localT < 2.2 ? 0 : Math.min(3, Math.floor(localT - 1.2));
        rightTimerText = secTick === 0 ? '10:00' : `09:${59 - (secTick - 1)}`;
        rightCalendarDay = 1;
        rightNotebookCount = 0;
        rightPlantGrowth = 0.0;
        break;
      }

      case 1: {
        // Scene 2: Days 1-7. Left calendar pages flip, character sleeps. Right: small plant sprouts beside desk, character reading.
        leftPose = 'sleeping_desk';
        leftBookOpen = 0;
        leftCalendarDay = 7;
        leftCalendarFlip = 1 + clamp01(localT / 4.6) * 6.0; // flips smoothly 1 -> 7
        leftRestingPhone = 'up';

        rightPose = 'reading_book';
        rightBookOpen = 1;
        const mins = Math.max(4, 9 - Math.floor(localT));
        rightTimerText = `0${mins}:${45 - Math.floor(localT * 6)}`;
        rightCalendarDay = 7;
        rightCalendarFlip = 1 + clamp01(localT / 4.6) * 6.0;
        rightNotebookCount = smoothstep(2.0, 4.2, localT) * 1.0;
        rightPlantGrowth = smoothstep(0.3, 4.2, localT) * 0.24; // Cute green sprout emerges!
        break;
      }

      case 2: {
        // Scene 3: Day 14. Left tired, phone glow on face. Right: stack of notebooks growing, plant bigger.
        leftPose = 'tired_phone_night';
        leftBookOpen = 0;
        leftCalendarDay = 14;
        leftPotDry = true;

        rightPose = 'reading_book';
        rightBookOpen = 1;
        rightTimerText = '06:30';
        rightCalendarDay = 14;
        // Stack of notebooks growing from 1 to 3!
        rightNotebookCount = 1.0 + smoothstep(0.3, 4.0, localT) * 2.0;
        // Plant grows bigger!
        rightPlantGrowth = 0.26 + smoothstep(0.2, 4.2, localT) * 0.28;
        break;
      }

      case 3: {
        // Scene 4: Rainy night. Left asleep in bed. Right reading under umbrella/lamp in rain.
        isRainyNight = true;
        leftInBed = true;
        leftPose = 'sleeping_bed';
        leftCalendarDay = 17;

        rightPose = 'reading_book';
        rightBookOpen = 1;
        rightTimerText = '05:15';
        rightCalendarDay = 17;
        rightNotebookCount = 3;
        rightPlantGrowth = 0.58 + localT * 0.012;
        break;
      }

      case 4: {
        // Scene 5: Day 21. Right gets a certificate, tall plant. Left still on first page.
        leftPose = 'frustrated_page1';
        leftBookOpen = 1;
        leftBookPageVariant = 'page1';
        leftCalendarDay = 21;
        leftPotDry = true;
        leftRestingPhone = 'up';

        rightPose = 'holding_certificate';
        rightBookOpen = 1;
        rightTimerText = '10:00';
        rightCalendarDay = 21;
        rightNotebookCount = 4;
        rightPlantGrowth = 0.68 + smoothstep(0.0, 3.5, localT) * 0.18; // Tall shoulder-height plant!
        break;
      }

      case 5: {
        // Scene 6: Day 30. Left: dry empty pot. Right: plant with flowers, sunrise light.
        leftPose = 'sad_realization';
        leftBookOpen = 0;
        leftCalendarDay = 30;
        leftPotDry = true;
        leftRestingPhone = 'facedown';
        leftSunrise = 0.06;

        rightPose = 'reading_book';
        rightBookOpen = 1;
        rightTimerText = '10:00';
        rightCalendarDay = 30;
        rightNotebookCount = 5;
        rightPlantGrowth = 1.0;
        rightFlowerBloom = 0.18 + smoothstep(0.15, 3.2, localT) * 0.82; // Flowers bloom radiantly!
        rightSunrise = 0.25 + smoothstep(0.0, 3.4, localT) * 0.75; // Golden sunrise streams in!
        break;
      }

      case 6: {
        // Scene 7: Left character sets his own timer and opens the book!
        leftPose = 'setting_timer_and_opening';
        leftCalendarDay = 30;
        leftShowTimer = true;
        leftTimerPressed = smoothstep(0.45, 0.85, localT) * (1 - smoothstep(1.05, 1.45, localT));
        leftTimerActive = localT >= 0.78;
        leftTimerText = leftTimerActive ? (localT > 3.6 ? '09:59' : '10:00') : '00:00';
        leftBookOpen = smoothstep(1.65, 2.85, localT);
        leftWarm = smoothstep(0.8, 4.4, localT) * 0.62;
        leftPotDry = false;
        leftPlantGrowth = 0;
        leftRestingPhone = 'facedown';
        leftSunrise = 0.12 + smoothstep(0.8, 4.6, localT) * 0.56;

        rightPose = 'reading_book';
        rightBookOpen = 1;
        rightTimerText = '09:58';
        rightCalendarDay = 30;
        rightNotebookCount = 5;
        rightPlantGrowth = 1.0;
        rightFlowerBloom = 1.0;
        rightSunrise = 1.0;
        break;
      }

      case 7:
      default: {
        // Scene 8: Both reading, sunrise! Clean cinematic loop dissolve at end of Scene 8 back into Scene 1 frame 0.
        leftPose = 'reading_book';
        leftCalendarDay = 30;
        leftShowTimer = true;
        leftTimerActive = true;
        leftTimerText = localT < 2.2 ? '09:58' : '09:57';
        leftBookOpen = 1;
        leftWarm = 0.70 + smoothstep(0.0, 2.5, localT) * 0.22;
        // Hopeful green sprout emerges in Left character's pot during Scene 8!
        leftPlantGrowth = 0.05 + smoothstep(0.2, 3.4, localT) * 0.19;
        leftRestingPhone = 'facedown';
        leftSunrise = 0.75 + smoothstep(0.0, 2.2, localT) * 0.25;

        rightPose = 'reading_book';
        rightBookOpen = 1;
        rightTimerText = '08:40';
        rightCalendarDay = 30;
        rightNotebookCount = 5;
        rightPlantGrowth = 1.0;
        rightFlowerBloom = 1.0;
        rightSunrise = 1.0;
        break;
      }
    }
  }

  // Overall sunrise ambiance across room
  const totalSunrise = (leftSunrise + rightSunrise) * 0.5;
  const bgFogColor = useMemo(() => {
    if (isRainyNight) return '#070d18';
    const moody = new THREE.Color('#090d16');
    const dawn = new THREE.Color('#1c1613');
    return '#' + moody.lerp(dawn, totalSunrise * 0.75).getHexString();
  }, [isRainyNight, totalSunrise]);

  return (
    <>
      <color attach="background" args={[bgFogColor]} />
      <fog attach="fog" args={[bgFogColor, 13.5, 24.5]} />

      {/* Base Moody Cinematic Lighting */}
      <ambientLight intensity={0.26 + totalSunrise * 0.22} color={totalSunrise > 0.3 ? '#fde68a' : '#94a3b8'} />
      <hemisphereLight
        args={[totalSunrise > 0.3 ? '#fef08a' : '#64748b', '#0f172a', 0.42 + totalSunrise * 0.35]}
      />

      {/* Cool Moody Key Light on Left Side (dims as warm sunrise takes over in Scenes 7-8) */}
      <directionalLight
        position={[-4.2, 6.2, 4.8]}
        intensity={Math.max(0.25, 1.05 - leftSunrise * 0.65)}
        color={isRainyNight ? '#60a5fa' : '#94a3b8'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={5}
        shadow-camera-bottom={-2}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
      />

      {/* Warm Golden Cinematic Key Light on Right Side (expands to bathe both sides at sunrise!) */}
      <directionalLight
        position={[4.5, 6.5, 4.5]}
        intensity={1.55 + rightSunrise * 1.15}
        color={rightSunrise > 0.3 ? '#fde047' : '#fbbf24'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={5}
        shadow-camera-bottom={-2}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
      />

      {/* Floor Plane with Dark Moody Wood Planks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.4]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={isRainyNight ? 0.24 : 0.58}
          metalness={isRainyNight ? 0.35 : 0.08}
        />
      </mesh>

      {/* Left Room Back Wall (Cool Dark Slate) */}
      <mesh position={[-2.2, 2.4, -1.08]} receiveShadow>
        <boxGeometry args={[4.4, 5.4, 0.12]} />
        <meshStandardMaterial
          color={leftSunrise > 0.3 ? '#231f20' : '#111827'}
          roughness={0.85}
        />
      </mesh>

      {/* Right Room Back Wall (Warm Dark Charcoal-Umber) */}
      <mesh position={[2.2, 2.4, -1.08]} receiveShadow>
        <boxGeometry args={[4.4, 5.4, 0.12]} />
        <meshStandardMaterial
          color={rightSunrise > 0.3 ? '#292018' : '#17161b'}
          roughness={0.82}
        />
      </mesh>

      {/* Center Split-Screen 3D Architectural Partition Fin (keeps left cool light & right warm light crisp!) */}
      <group position={[0, 1.85, -0.15]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.045, 4.3, 1.95]} />
          <meshStandardMaterial color="#0b0f17" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Subtle glowing vertical split trim on front edge */}
        <mesh position={[0, 0, 0.98]}>
          <boxGeometry args={[0.022, 4.3, 0.02]} />
          <meshBasicMaterial color={totalSunrise > 0.5 ? '#fbbf24' : '#334155'} />
        </mesh>
      </group>

      {/* ==================== LEFT SIDE: "কাল থেকে" ==================== */}
      <group position={[-0.94, 0, 0]}>
        {/* Back Wall Calendar */}
        <WallCalendar3D
          position={[-0.44, 2.36, -0.96]}
          dayNumber={leftCalendarDay}
          flipDayContinuous={leftCalendarFlip}
          warmAccent={leftWarm > 0.45}
        />

        {/* Back Window (dark moody night until Scenes 7-8 sunrise!) */}
        <BackWindowAndSunrise3D
          position={[0.34, 2.40, -0.99]}
          sunriseAmount={leftSunrise}
          isRainy={isRainyNight}
        />

        {leftInBed ? (
          /* Scene 4 Rainy Night: Left Character Asleep in Bed */
          <group position={[-0.06, 0, 0.06]}>
            <CozyBed3D breathTime={globalT} />
            <StickCharacter3D
              variant="grey"
              pose="sleeping_bed"
              localT={localT}
              globalT={globalT}
              position={[-0.05, 0.55, 0.36]}
              rotationY={0.18}
            />
            <RestingPhoneOnDesk3D position={[0.36, 0.70, -0.18]} />
          </group>
        ) : (
          /* Desk Setup for Left Character */
          <>
            <group rotation={[0, 0.07, 0]}>
              <DeskAndChair3D warmSide={false} warmBoost={leftWarm} />

              <StickCharacter3D
                variant="grey"
                pose={leftPose}
                localT={localT}
                globalT={globalT}
                warmProgress={leftWarm}
              />

              {/* Book on Left Desk (closed untouched at side in Scenes 1-3 & 6, centered when opened in Scene 5, 7, 8) */}
              <AnimatedBook3D
                position={
                  leftBookOpen > 0.05 || sceneIdx >= 6
                    ? [-0.04, 0.865, 0.24]
                    : [-0.32, 0.865, 0.18]
                }
                openAmount={leftBookOpen}
                coverColor={leftWarm > 0.3 ? '#b45309' : '#475569'}
                pageVariant={leftBookPageVariant}
                pageGlow={leftWarm}
                pageTurnCycle={leftWarm > 0.5 ? globalT : 0}
              />

              {/* Left Character's Own 10:00 Timer in Scenes 7 & 8! */}
              {leftShowTimer && (
                <DigitalTimer3D
                  position={[0.34, 0.865, 0.34]}
                  rotationY={-0.22}
                  timeText={leftTimerText}
                  active={leftTimerActive}
                  buttonPressed={leftTimerPressed}
                />
              )}

              {/* Resting Phone when not held in hand */}
              {leftRestingPhone !== 'none' && (
                <RestingPhoneOnDesk3D
                  position={[-0.40, 0.865, 0.32]}
                  faceDown={leftRestingPhone === 'facedown'}
                />
              )}
            </group>

            {/* Left Plant Pot beside desk (dry & empty on Day 30, tiny sprout in Scene 8!) */}
            <GrowingPlantPot3D
              position={[-0.75, 0, 0.22]}
              growth={leftPlantGrowth}
              dryEmpty={leftPotDry}
              swayTime={globalT}
            />
          </>
        )}
      </group>

      {/* ==================== RIGHT SIDE: "আজ ১০ মিনিট" ==================== */}
      <group position={[0.94, 0, 0]}>
        {/* Warm Wall Calendar */}
        <WallCalendar3D
          position={[-0.38, 2.36, -0.96]}
          dayNumber={rightCalendarDay}
          flipDayContinuous={rightCalendarFlip}
          warmAccent
        />

        {/* Back Window with Golden Sunrise on Day 30 / Scenes 6-8 */}
        <BackWindowAndSunrise3D
          position={[0.36, 2.40, -0.99]}
          sunriseAmount={rightSunrise}
          isRainy={isRainyNight}
        />

        <group rotation={[0, -0.07, 0]}>
          <DeskAndChair3D warmSide />

          <StickCharacter3D
            variant="yellow"
            pose={rightPose}
            localT={localT}
            globalT={globalT}
          />

          {/* Open Glowing Study Book */}
          <AnimatedBook3D
            position={[0.0, 0.865, 0.25]}
            openAmount={rightBookOpen}
            coverColor="#d97706"
            pageVariant="rich"
            pageGlow={1.0}
            pageTurnCycle={globalT}
          />

          {/* 10:00 Digital Focus Timer */}
          <DigitalTimer3D
            position={[-0.35, 0.865, 0.34]}
            rotationY={0.22}
            timeText={rightTimerText}
            active
          />

          {/* Growing Stack of Completed Notebooks (Scenes 2..8) */}
          {rightNotebookCount > 0.05 && (
            <NotebookStack3D
              position={[0.36, 0.865, 0.20]}
              count={rightNotebookCount}
            />
          )}

          {/* Study Desk Lamp (replaced by tall rain lamp + umbrella in Scene 4) */}
          {!isRainyNight && <StudyDeskLamp3D position={[0.44, 0.865, -0.05]} on />}
        </group>

        {/* Scene 4 Rainy Night: Umbrella & Tall Glowing Reading Lamp */}
        {isRainyNight && <RainUmbrellaAndLamp3D swayTime={globalT} />}

        {/* Right Side Growing Plant Pot -> Tall Lush Plant -> Blooming Flowers on Day 30! */}
        <GrowingPlantPot3D
          position={[0.75, 0, 0.22]}
          growth={rightPlantGrowth}
          flowerBloom={rightFlowerBloom}
          dryEmpty={false}
          swayTime={globalT}
        />
      </group>

      {/* Scene 4: 3D Falling Rain Streaks & Wet Floor Ripples */}
      {isRainyNight && <RainSystem3D time={globalT} />}
    </>
  );
};

const TEXT_OUTLINE = [
  '-3px -3px 0 #090d16',
  '3px -3px 0 #090d16',
  '-3px 3px 0 #090d16',
  '3px 3px 0 #090d16',
  '0 10px 28px rgba(0,0,0,0.88)',
].join(', ');

/**
 * Main 40-Second (1,200 frames @ 30fps) Vertical 1080x1920 Three.js Video Composition
 */
export const TomorrowVsToday3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const sceneIdx = Math.min(TOTAL_SCENES - 1, Math.floor(frame / SCENE_FRAMES));
  const sceneFrame = frame - sceneIdx * SCENE_FRAMES;
  const localT = sceneFrame / fps;
  const globalT = frame / fps;

  const meta = SCENE_META[sceneIdx];

  // Smooth spring entrance for bottom Bangla headline text when present
  const headlinePop = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 14, stiffness: 135 },
  });
  const headlineFadeOut = interpolate(sceneFrame, [SCENE_FRAMES - 14, SCENE_FRAMES - 2], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const headlineOp =
    interpolate(sceneFrame, [0, 12], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) * headlineFadeOut;

  // Subtle scene transition veil + seamless loop fade at frame 1186..1199 -> frame 0..12
  const cutVeil =
    sceneIdx === 0 && sceneFrame < 12
      ? interpolate(sceneFrame, [0, 12], [0.85, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : sceneIdx === TOTAL_SCENES - 1 && sceneFrame > SCENE_FRAMES - 15
      ? interpolate(sceneFrame, [SCENE_FRAMES - 15, SCENE_FRAMES - 1], [0, 0.85], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(
          sceneFrame,
          [0, 8, SCENE_FRAMES - 8, SCENE_FRAMES - 1],
          [0.24, 0, 0, 0.24],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );

  const leftAwakened = sceneIdx >= 6;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090d16' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: 38, near: 0.1, far: 120, position: [0, 2.08, 11.75] }}
      >
        <MotivationCameraRig sceneIdx={sceneIdx} localT={localT} globalT={globalT} />
        <DualComparisonStage3D sceneIdx={sceneIdx} localT={localT} globalT={globalT} />
      </ThreeCanvas>

      {/* Subtle Top & Bottom Cinematic Vignette Gradients for Mobile Text Readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(6,9,16,0.82) 0%, rgba(6,9,16,0.22) 19%, rgba(6,9,16,0.0) 35%, rgba(6,9,16,0.0) 70%, rgba(6,9,16,0.88) 100%)',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        {/* Subtle vertical split guide line */}
        <div
          style={{
            position: 'absolute',
            top: 64,
            bottom: meta.bottomHeadline ? 360 : 120,
            left: '50%',
            width: 2,
            transform: 'translateX(-50%)',
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.0) 100%)',
          }}
        />

        {/* BIG BANGLA SIDE LABELS ON TOP OF EACH SIDE (Mobile-Readable) */}
        <div
          style={{
            position: 'absolute',
            top: 76,
            left: 24,
            right: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 20,
          }}
        >
          {/* LEFT LABEL: "কাল থেকে" */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                width: '100%',
                maxWidth: 470,
                padding: '16px 20px',
                borderRadius: 24,
                textAlign: 'center',
                background: leftAwakened
                  ? 'linear-gradient(135deg, rgba(45, 38, 26, 0.90), rgba(28, 34, 48, 0.90))'
                  : 'rgba(18, 24, 36, 0.88)',
                border: leftAwakened
                  ? '2.5px solid rgba(251, 191, 36, 0.72)'
                  : '2.5px solid rgba(148, 163, 184, 0.48)',
                boxShadow: '0 12px 28px rgba(0,0,0,0.55)',
              }}
            >
              <div
                style={{
                  fontSize: 54,
                  fontWeight: 700,
                  color: leftAwakened ? '#FEF3C7' : '#E2E8F0',
                  lineHeight: 1.15,
                  textShadow: TEXT_OUTLINE,
                }}
              >
                কাল থেকে
              </div>
            </div>
          </div>

          {/* RIGHT LABEL: "আজ ১০ মিনিট" */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                width: '100%',
                maxWidth: 470,
                padding: '16px 20px',
                borderRadius: 24,
                textAlign: 'center',
                background: 'linear-gradient(135deg, rgba(69, 39, 10, 0.92), rgba(38, 23, 8, 0.92))',
                border: '2.5px solid rgba(250, 204, 21, 0.92)',
                boxShadow: '0 12px 32px rgba(245, 158, 11, 0.28), 0 10px 26px rgba(0,0,0,0.6)',
              }}
            >
              <div
                style={{
                  fontSize: 54,
                  fontWeight: 700,
                  color: '#FDE047',
                  lineHeight: 1.15,
                  textShadow: TEXT_OUTLINE,
                }}
              >
                আজ ১০ মিনিট
              </div>
            </div>
          </div>
        </div>

        {/* Center Day / Timeline Pill right under the side labels */}
        <div
          style={{
            position: 'absolute',
            top: 204,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '8px 28px',
              borderRadius: 999,
              background: 'rgba(13, 18, 28, 0.88)',
              border: '1.8px solid rgba(253, 224, 71, 0.55)',
              color: '#FEF9C3',
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: 0.4,
              boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
            }}
          >
            {sceneIdx === 1
              ? `দিন ${['১', '২', '৩', '৪', '৫', '৬', '৭'][Math.min(6, Math.floor((localT / 4.6) * 7))]}`
              : meta.dayPill}
          </div>
        </div>

        {/* Bottom Story Bangla Text Overlay (Scenes 1, 6, 7, 8) */}
        {meta.bottomHeadline && (
          <div
            style={{
              position: 'absolute',
              bottom: 138,
              left: 36,
              right: 36,
              display: 'flex',
              justifyContent: 'center',
              opacity: headlineOp,
              transform: `translateY(${interpolate(headlinePop, [0, 1], [28, 0])}px) scale(${interpolate(
                headlinePop,
                [0, 1],
                [0.94, 1]
              )})`,
            }}
          >
            <div
              style={{
                padding: '22px 42px',
                borderRadius: 28,
                background: 'rgba(10, 14, 23, 0.84)',
                border: '2.5px solid rgba(250, 204, 21, 0.78)',
                boxShadow: '0 18px 44px rgba(0,0,0,0.78)',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: meta.bottomHeadline.length > 18 ? 60 : 72,
                  fontWeight: 700,
                  color: '#FEF08A',
                  lineHeight: 1.22,
                  textShadow: TEXT_OUTLINE,
                }}
              >
                {meta.bottomHeadline}
              </div>
            </div>
          </div>
        )}

        {/* Subtle 8-Scene Progress Dots at Very Bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: 58,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          {Array.from({ length: TOTAL_SCENES }).map((_, i) => (
            <div
              key={`dot-${i}`}
              style={{
                width: i === sceneIdx ? 34 : 10,
                height: 10,
                borderRadius: 999,
                background:
                  i === sceneIdx
                    ? '#FACC15'
                    : i < sceneIdx
                    ? 'rgba(250, 204, 21, 0.45)'
                    : 'rgba(148, 163, 184, 0.25)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Subtle Cinema Scene Cut Veil */}
      {cutVeil > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#060910',
            opacity: cutVeil,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Dedicated 1080x1920 Thumbnail Composition:
 * Both characters at desks, big Bangla text "৩০ দিন পর?" and badge "তুমি কোন দলে?"
 */
const ThumbnailCameraRig: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0.08, 2.02, 11.15);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 38;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(0, 1.46, 0.05);
  return null;
};

export const TomorrowVsTodayThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#090d16' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: 38, near: 0.1, far: 120, position: [0.08, 2.02, 11.15] }}
      >
        <ThumbnailCameraRig />
        <DualComparisonStage3D sceneIdx={5} localT={2.5} globalT={2.5} isThumbnail />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(6,9,16,0.84) 0%, rgba(6,9,16,0.18) 22%, rgba(6,9,16,0.0) 40%, rgba(6,9,16,0.05) 62%, rgba(6,9,16,0.94) 100%)',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        {/* Top Side Labels */}
        <div
          style={{
            position: 'absolute',
            top: 84,
            left: 24,
            right: 24,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div
            style={{
              flex: 1,
              padding: '16px 18px',
              borderRadius: 24,
              textAlign: 'center',
              background: 'rgba(18, 24, 36, 0.90)',
              border: '2.5px solid rgba(148, 163, 184, 0.55)',
              boxShadow: '0 12px 28px rgba(0,0,0,0.6)',
            }}
          >
            <span
              style={{
                fontSize: 54,
                fontWeight: 700,
                color: '#E2E8F0',
                textShadow: TEXT_OUTLINE,
              }}
            >
              কাল থেকে
            </span>
          </div>

          <div
            style={{
              flex: 1,
              padding: '16px 18px',
              borderRadius: 24,
              textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(69, 39, 10, 0.94), rgba(38, 23, 8, 0.94))',
              border: '2.5px solid rgba(250, 204, 21, 0.95)',
              boxShadow: '0 12px 32px rgba(245, 158, 11, 0.35), 0 10px 26px rgba(0,0,0,0.65)',
            }}
          >
            <span
              style={{
                fontSize: 54,
                fontWeight: 700,
                color: '#FDE047',
                textShadow: TEXT_OUTLINE,
              }}
            >
              আজ ১০ মিনিট
            </span>
          </div>
        </div>

        {/* VS Circle Pill between labels */}
        <div
          style={{
            position: 'absolute',
            top: 98,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 68,
            height: 68,
            borderRadius: '50%',
            background: '#0f172a',
            border: '3px solid #facc15',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fef08a',
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 700,
            fontSize: 26,
            boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
          }}
        >
          VS
        </div>

        {/* Bottom Big Hook Bangla Headline "৩০ দিন পর?" + Badge "তুমি কোন দলে?" */}
        <div
          style={{
            position: 'absolute',
            bottom: 118,
            left: 32,
            right: 32,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 132,
              fontWeight: 700,
              color: '#FDE047',
              lineHeight: 1.06,
              textShadow:
                '-5px -5px 0 #090d16, 5px -5px 0 #090d16, -5px 5px 0 #090d16, 5px 5px 0 #090d16, 0 16px 40px rgba(0,0,0,0.95)',
            }}
          >
            ৩০ দিন পর?
          </div>

          {/* Badge: "তুমি কোন দলে?" */}
          <div
            style={{
              marginTop: 22,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '14px 44px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
              border: '3px solid #fef08a',
              boxShadow: '0 14px 34px rgba(0,0,0,0.75), 0 0 28px rgba(250, 204, 21, 0.35)',
            }}
          >
            <span
              style={{
                fontSize: 52,
                fontWeight: 700,
                color: '#FFFFFF',
                lineHeight: 1.15,
                textShadow: '-2px -2px 0 #451a03, 2px -2px 0 #451a03, -2px 2px 0 #451a03, 2px 2px 0 #451a03',
              }}
            >
              তুমি কোন দলে?
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
