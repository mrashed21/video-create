import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BuildingCondition, HeritageEra } from '../components/3d/heritage/heritageTextures';
import { LalbaghFort3D } from '../components/3d/heritage/LalbaghFort3D';
import {
  CirclingBirds3D,
  ConstructionProps3D,
  DhakaCNG3D,
  ERA_MOODS,
  FacetedTree3D,
  HeritageGroundAndRiver3D,
  HeritagePerson3D,
  HeritageSkyAndLights,
  HorseCarriage3D,
  ModernCar3D,
  MughalBoat3D,
  PalmTree3D,
  RestorationSign3D,
} from '../components/3d/heritage/HeritageProps3D';
import {
  BarracksInteriorScene3D,
  MuseumInteriorScene3D,
  TableMapScene3D,
} from '../components/3d/heritage/HeritageSpecialScenes3D';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface LalbaghCue {
  era: HeritageEra;
  year: string;
  eraName: string;
  headline?: string;
  subtitle: string;
  shot:
    | 'hero_today'
    | 'riverfront_1678'
    | 'construction'
    | 'table_map'
    | 'tomb_closeup'
    | 'ruin_decay'
    | 'british_street'
    | 'restoration_1910'
    | 'barracks_interior'
    | 'museum_interior'
    | 'four_lives_morph'
    | 'aerial_finale';
}

const SCENE_FRAMES = 300; // 10s @ 30fps -> 12 cues = 3600 frames (120s)
const BADGE = 'একটা ভবন, একাধিক জীবন';

const LALBAGH_CUES: LalbaghCue[] = [
  {
    era: 'present',
    year: 'আজকের ঢাকা',
    eraName: 'লালবাগ কেল্লা',
    headline: 'এই কেল্লা আসলে\nশেষই হয়নি!',
    subtitle: 'ঢাকার লালবাগ কেল্লা দেখে মনে হয় সম্পূর্ণ একটা দুর্গ, কিন্তু সত্যি হলো, এটা কোনোদিন শেষই হয়নি।',
    shot: 'hero_today',
  },
  {
    era: 'mughal',
    year: '১৬৭৮',
    eraName: 'মোগল আমল',
    subtitle: 'ষোলোশো আটাত্তর সালে, সম্রাট আওরঙ্গজেবের ছেলে শাহজাদা মোহাম্মদ আজম শাহ বুড়িগঙ্গার পাড়ে কেল্লা বানানো শুরু করেন।',
    shot: 'riverfront_1678',
  },
  {
    era: 'mughal',
    year: 'কেল্লা-ই-আওরঙ্গাবাদ',
    eraName: 'স্বপ্নের রাজপ্রাসাদ',
    subtitle: 'নাম দেওয়া হলো কেল্লা ই আওরঙ্গাবাদ। পরিকল্পনায় ছিল মসজিদ, দরবার হল, হাম্মামখানা আর বিশাল প্রাচীর।',
    shot: 'construction',
  },
  {
    era: 'mughal',
    year: 'পনেরো মাস',
    eraName: 'শাহজাদা ফিরে গেলেন',
    subtitle: 'কিন্তু মাত্র পনেরো মাস পর বাবার ডাকে শাহজাদাকে ঢাকা ছাড়তে হলো, কাজ রয়ে গেল অর্ধেক পথে।',
    shot: 'table_map',
  },
  {
    era: 'mughal',
    year: '১৬৮৪',
    eraName: 'পরী বিবির মৃত্যু',
    subtitle: 'এরপর দায়িত্ব নিলেন শায়েস্তা খাঁ। কিন্তু ষোলোশো চুরাশি সালে তাঁর মেয়ে পরী বিবি মারা গেলেন এই কেল্লাতেই।',
    shot: 'tomb_closeup',
  },
  {
    era: 'mughal',
    year: 'অশুভ কেল্লা',
    eraName: 'কাজ বন্ধ হয়ে গেল',
    subtitle: 'কথিত আছে, শোকাহত শায়েস্তা খাঁ কেল্লাটাকে অশুভ ভাবতে শুরু করেন, আর নির্মাণকাজ চিরদিনের জন্য বন্ধ হয়ে যায়।',
    shot: 'ruin_decay',
  },
  {
    era: 'british',
    year: '১৮৪৪',
    eraName: 'ব্রিটিশ আমল',
    subtitle: 'রাজধানী মুর্শিদাবাদে সরে গেলে কেল্লা পরিত্যক্ত হয়ে পড়ে। আঠারোশো চুয়াল্লিশ সালে এলাকার নাম হয় লালবাগ।',
    shot: 'british_street',
  },
  {
    era: 'british',
    year: '১৯১০',
    eraName: 'প্রত্নতত্ত্ব বিভাগ',
    subtitle: 'উনিশশো দশ সালে প্রত্নতত্ত্ব বিভাগ কেল্লার দায়িত্ব নেয়, শুরু হয় সংরক্ষণের কাজ, ধীরে ধীরে ফিরতে থাকে প্রাণ।',
    shot: 'restoration_1910',
  },
  {
    era: 'pakistan',
    year: '১৯৪৭–১৯৭০',
    eraName: 'পাকিস্তান আমল',
    subtitle: 'পাকিস্তান আমলে কেল্লার ভেতরটা পুলিশ ব্যারাক হিসেবেও ব্যবহৃত হয়েছে, অনেক জায়গায় উঠে গিয়েছিল নতুন ঘরবাড়ি।',
    shot: 'barracks_interior',
  },
  {
    era: 'bangladesh',
    year: 'বাংলাদেশ',
    eraName: 'জাদুঘর আর পার্ক',
    subtitle: 'স্বাধীনতার পর কেল্লা হয় সংরক্ষিত ঐতিহ্য। দরবার হলে বসেছে জাদুঘর, মসজিদে আজও নামাজ হয় প্রতিদিন।',
    shot: 'museum_interior',
  },
  {
    era: 'present',
    year: 'একটা কেল্লা',
    eraName: 'চারটা জীবন',
    subtitle: 'একটা কেল্লা, চারটা জীবন, শাহজাদার স্বপ্ন, পরী বিবির সমাধি, পরিত্যক্ত ধ্বংসস্তূপ, আর আজকের জাদুঘর।',
    shot: 'four_lives_morph',
  },
  {
    era: 'present',
    year: 'আপনি কি জানতেন?',
    eraName: 'কমেন্টে লিখুন',
    subtitle: 'তিনশো বছরের বেশি সময় ধরে অসমাপ্ত এই কেল্লাই আজ ঢাকার গর্ব। আপনি কি জানতেন? কোন ভবনের গল্প শুনতে চান?',
    shot: 'aerial_finale',
  },
];

/**
 * Deterministic camera controller driven 100% by Remotion frame progress.
 */
const DeterministicCamera: React.FC<{
  pos: [number, number, number];
  target: [number, number, number];
  fov?: number;
}> = ({ pos, target, fov = 48 }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(target[0], target[1], target[2]);
  }, [camera, pos[0], pos[1], pos[2], target[0], target[1], target[2], fov]);
  return null;
};

/**
 * Shared 3D Foliage surrounding Lalbagh Fort exterior (Palm trees + Faceted courtyard trees).
 */
const ExteriorTrees: React.FC<{ t: number; ruined?: boolean }> = ({ t, ruined = false }) => (
  <group>
    <PalmTree3D position={[-10.5, 0, 10.6]} height={8.4} lean={0.65} rotationY={0.4} t={t} seed={1} />
    <PalmTree3D position={[10.8, 0, 10.4]} height={8.8} lean={-0.55} rotationY={2.1} t={t} seed={2} />
    <PalmTree3D position={[-14.2, 0, 4.2]} height={7.6} lean={0.5} rotationY={1.1} t={t} seed={3} />
    <PalmTree3D position={[14.5, 0, 3.8]} height={8.0} lean={-0.6} rotationY={4.0} t={t} seed={4} />
    <FacetedTree3D position={[-13.8, 0, 8.2]} scale={1.15} color={ruined ? '#3b4e2f' : '#3d7438'} />
    <FacetedTree3D position={[13.6, 0, 8.5]} scale={1.1} color={ruined ? '#36492c' : '#447d3e'} />
    <FacetedTree3D position={[-9.2, 0, -11.5]} scale={1.3} color={ruined ? '#384b2d' : '#3c7036'} />
    <FacetedTree3D position={[9.6, 0, -11.8]} scale={1.25} color={ruined ? '#3b4f2e' : '#468040'} />
    <FacetedTree3D position={[0.5, 0, -12.6]} scale={1.2} color={ruined ? '#3a4b2e' : '#3e7339'} />
  </group>
);

/**
 * Core 3D Director: renders the active shot for the current cue with custom camera,
 * lighting mood, era props, and architectural build state inside ONE persistent ThreeCanvas!
 */
const Lalbagh3DStage: React.FC<{
  cueIndex: number;
  localSec: number;
  prog: number;
}> = ({ cueIndex, localSec, prog }) => {
  const cue = LALBAGH_CUES[cueIndex];
  const eProg = Easing.inOut(Easing.sin)(prog);
  const t = cueIndex * 10 + localSec;

  // --- CUE 1: Hero Present-Day Dhaka Opening (Low-angle cinematic push-in toward South Gate!) ---
  if (cue.shot === 'hero_today') {
    const camX = interpolate(eProg, [0, 1], [-3.4, 2.0]);
    const camY = interpolate(eProg, [0, 1], [4.2, 5.8]);
    const camZ = interpolate(eProg, [0, 1], [27.0, 21.2]);
    const cngX = -6 + localSec * 1.4;
    const carX = 8 - localSec * 1.8;
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 3.8, 3.8]} fov={52} />
        <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={t} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.present_bright} t={t} showRoad={true} />
        <LalbaghFort3D era="present" condition="restored" build={1.0} t={t} showFlag={true} />
        <ExteriorTrees t={t} />
        <CirclingBirds3D t={t} count={6} centerY={12.5} />
        {/* Modern Dhaka street life in foreground (Demo 1 opening!) */}
        <DhakaCNG3D position={[cngX, 0.05, 13.0]} rotationY={0} scale={0.98} />
        <ModernCar3D position={[carX, 0.05, 14.5]} rotationY={Math.PI} color="#f1f5f9" scale={0.94} />
        {/* Colorful modern visitors walking toward South Gate */}
        {[
          [-3.4, 9.6, '#0e845e', '#1e293b', 0.2, 1],
          [-1.5, 10.4, '#e11d48', '#f3e9d2', 1.4, -1],
          [1.6, 9.8, '#2563eb', '#1f2937', 2.3, 1],
          [4.2, 10.8, '#d97706', '#334155', 3.1, -1],
          [-5.2, 11.2, '#7c3aed', '#1e293b', 0.8, 1],
        ].map(([px, pz, sc, lc, ph, dir], i) => (
          <HeritagePerson3D
            key={`p1-${i}`}
            position={[(px as number) + (dir as number) * localSec * 0.35, 0, pz as number]}
            rotationY={(dir as number) > 0 ? Math.PI / 2 : -Math.PI / 2}
            shirtColor={sc as string}
            lowerColor={lc as string}
            t={t}
            phase={ph as number}
            scale={0.95}
          />
        ))}
      </>
    );
  }

  // --- CUE 2: 1678 Buriganga Riverfront Founding (Boats + Ghat + Half-Built Mughal Fort!) ---
  if (cue.shot === 'riverfront_1678') {
    const camX = interpolate(eProg, [0, 1], [-6.8, 5.8]);
    const camY = interpolate(eProg, [0, 1], [5.4, 6.2]);
    const camZ = interpolate(eProg, [0, 1], [31.5, 28.0]);
    const build = interpolate(eProg, [0, 1], [0.42, 0.68]);
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 1.4, 8.0]} fov={54} />
        <HeritageSkyAndLights mood={ERA_MOODS.mughal_golden} t={t} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.mughal_golden} t={t} showRoad={false} showGhat={true} riverZ={21.5} />
        <LalbaghFort3D era="mughal" condition="fresh" build={build} t={t} showScaffolding={true} showFlag={true} />
        <ExteriorTrees t={t} />
        <CirclingBirds3D t={t} count={7} centerY={10.5} />
        {/* Wooden Mughal Country Boats gliding prominently across Buriganga water foreground */}
        <MughalBoat3D position={[-6.5 + localSec * 1.15, -0.32, 18.8]} rotationY={0.05} t={t} scale={1.15} />
        <MughalBoat3D position={[7.5 - localSec * 0.95, -0.32, 16.0]} rotationY={Math.PI - 0.06} t={t} scale={0.98} />
        <MughalBoat3D position={[-2.0 + localSec * 0.65, -0.32, 14.2]} rotationY={0.08} t={t} scale={0.85} />
        {/* Mughal builders & guards along riverbank ghat */}
        {[-3.2, -1.0, 2.2, 4.8].map((px, i) => (
          <HeritagePerson3D
            key={`p2-${i}`}
            position={[px + Math.sin(localSec * 0.4 + i) * 0.9, 0, 9.6 + (i % 2) * 1.0]}
            rotationY={i % 2 === 0 ? 0.3 : -0.4}
            shirtColor={i % 2 === 0 ? '#f0e6d2' : '#d6c19e'}
            lowerColor="#b59e7d"
            hat="turban"
            carryingBricks={i % 2 === 1}
            t={t}
            phase={i * 1.2}
          />
        ))}
      </>
    );
  }

  // --- CUE 3: Qila-i-Aurangabad Construction (Dense Scaffolding + Brick-Carrying Workers + Crane!) ---
  if (cue.shot === 'construction') {
    const ang = interpolate(eProg, [0, 1], [-0.42, 0.38]);
    const dist = 21.8;
    const camX = Math.sin(ang) * dist;
    const camZ = 5.2 + Math.cos(ang) * dist;
    const camY = interpolate(eProg, [0, 1], [6.6, 5.2]);
    const build = interpolate(eProg, [0, 1], [0.62, 0.88]);
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 3.6, 4.5]} fov={50} />
        <HeritageSkyAndLights mood={ERA_MOODS.construction_day} t={t} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.construction_day} t={t} showRoad={false} />
        <LalbaghFort3D era="mughal" condition="fresh" build={build} t={t} showScaffolding={true} showFlag={true} />
        <ConstructionProps3D t={t} />
        <ExteriorTrees t={t} />
        {/* Workers carrying red bricks on head walking across dusty plaza (Demo 1 hi_1.jpg style!) */}
        {[
          [-5.5, 9.8, 0.42, 0],
          [-2.8, 11.4, 0.38, 1.1],
          [-0.6, 10.2, -0.35, 2.2],
          [2.0, 11.6, -0.4, 3.4],
          [4.8, 10.4, -0.32, 0.7],
          [-4.0, 12.6, 0.36, 4.1],
          [1.2, 13.0, 0.3, 1.9],
        ].map(([wx, wz, spd, ph], i) => (
          <HeritagePerson3D
            key={`wk-${i}`}
            position={[(wx as number) + localSec * (spd as number), 0, (wz as number) - Math.sin(localSec * 0.4 + i) * 1.1]}
            rotationY={(spd as number) > 0 ? Math.PI / 2 - 0.3 : -Math.PI / 2 + 0.3}
            shirtColor={i % 3 === 0 ? '#ebe4d5' : '#dcd3c2'}
            lowerColor="#8b7d6b"
            hat="turban"
            carryingBricks={i % 4 !== 3}
            t={t}
            phase={ph as number}
            scale={0.96}
          />
        ))}
      </>
    );
  }

  // --- CUE 4: 15 Months — Prince Azam Shah leaves for Delhi (3D Parchment Map on Teak Table!) ---
  if (cue.shot === 'table_map') {
    const camX = interpolate(eProg, [0, 1], [1.8, -1.6]);
    const camY = interpolate(eProg, [0, 1], [15.4, 13.0]);
    const camZ = interpolate(eProg, [0, 1], [7.8, 5.2]);
    const tgtX = interpolate(eProg, [0, 1], [0.9, -1.1]);
    const tgtZ = interpolate(eProg, [0, 1], [0.9, -0.5]);
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[tgtX, 0.1, tgtZ]} fov={50} />
        <TableMapScene3D t={t} prog={eProg} />
      </>
    );
  }

  // --- CUE 5: 1684 Death of Pari Bibi (Reverent Golden-Twilight Closeup on Pari Bibi's Mausoleum!) ---
  if (cue.shot === 'tomb_closeup') {
    const ang = interpolate(eProg, [0, 1], [-0.36, 0.32]);
    const dist = interpolate(eProg, [0, 1], [14.6, 12.0]);
    const camX = Math.sin(ang) * dist;
    const camZ = -2.6 + Math.cos(ang) * dist;
    const camY = interpolate(eProg, [0, 1], [4.2, 4.8]);
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 3.0, -2.6]} fov={50} />
        <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={t} shadowRadius={18} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.tomb_twilight} t={t} showRoad={false} />
        {/* Hide South Wall behind camera so Pari Bibi's Mausoleum + Mosque + Diwan-i-Aam shine unobstructed! */}
        <LalbaghFort3D
          era="mughal"
          condition="fresh"
          build={0.96}
          t={t}
          showScaffolding={false}
          showFlag={false}
          hideSouthWall={true}
        />
        {/* Warm candle/lantern sanctuary glow inside Pari Bibi's tomb arch */}
        <pointLight position={[0, 2.2, -2.4]} intensity={2.2} color="#ffbf70" distance={10} />
        {/* Respectful Mughal mourners standing near the stepped plinth */}
        {[
          [-2.6, 2.2, 0.3],
          [-1.5, 2.6, 0.15],
          [1.6, 2.5, -0.2],
          [2.8, 2.1, -0.35],
        ].map(([mx, mz, rot], i) => (
          <HeritagePerson3D
            key={`mn-${i}`}
            position={[mx, 0, mz]}
            rotationY={Math.PI + rot}
            shirtColor="#ede6d8"
            lowerColor="#d2c6b2"
            hat="turban"
            t={t}
            walking={false}
            scale={0.92}
          />
        ))}
      </>
    );
  }

  // --- CUE 6: Unfinished & Deemed Ominous — Work Halted Forever (Overcast Decay + Vines + Rubble + Crows) ---
  if (cue.shot === 'ruin_decay') {
    const camX = interpolate(eProg, [0, 1], [2.4, -3.6]);
    const camY = interpolate(eProg, [0, 1], [3.8, 6.2]);
    const camZ = interpolate(eProg, [0, 1], [21.5, 26.8]);
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 3.2, 4.6]} fov={51} />
        <HeritageSkyAndLights mood={ERA_MOODS.ruin_overcast} t={t} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.ruin_overcast} t={t} showRoad={false} />
        <LalbaghFort3D
          era="mughal"
          condition="ruined"
          build={0.86}
          t={t}
          showScaffolding={false}
          showFlag={false}
          showVinesAndRubble={true}
        />
        <ExteriorTrees t={t} ruined={true} />
        <CirclingBirds3D t={t} count={11} dark={true} centerY={9.8} />
      </>
    );
  }

  // --- CUE 7: 1844 British Era — Area Named "Lalbagh" (Colonial Street + Horse Carriage + Union Jack!) ---
  if (cue.shot === 'british_street') {
    const camX = interpolate(eProg, [0, 1], [-5.2, 4.8]);
    const camY = interpolate(eProg, [0, 1], [4.2, 4.8]);
    const camZ = interpolate(eProg, [0, 1], [26.8, 24.8]);
    const carriageX = -8.5 + localSec * 1.75;
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0.2, 3.2, 5.2]} fov={53} />
        <HeritageSkyAndLights mood={ERA_MOODS.british_street} t={t} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.british_street} t={t} showRoad={true} />
        <LalbaghFort3D
          era="british"
          condition="weathered"
          build={0.92}
          t={t}
          showScaffolding={false}
          showFlag={true}
          showVinesAndRubble={true}
        />
        <ExteriorTrees t={t} ruined={true} />
        {/* Colonial Iron Street Lampposts along 1844 Lalbagh road */}
        {[-10, -4, 4, 10].map((lx, i) => (
          <group key={`lamp-${i}`} position={[lx, 0, 11.2]}>
            <mesh castShadow position={[0, 1.9, 0]}>
              <cylinderGeometry args={[0.055, 0.09, 3.8, 8]} />
              <meshStandardMaterial color="#272c30" roughness={0.5} metalness={0.6} />
            </mesh>
            <mesh position={[0, 3.92, 0]}>
              <boxGeometry args={[0.26, 0.34, 0.26]} />
              <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.45} />
            </mesh>
          </group>
        ))}
        {/* Iconic 3D British Horse Carriage rolling past Lalbagh Fort (Demo 2 style!) */}
        <HorseCarriage3D position={[carriageX, 0.04, 13.6]} rotationY={0} t={t} scale={1.04} />
        {/* 1844 Old Dhaka townspeople & colonial officers */}
        {[
          [-5.5, 10.2, '#ebe4d4', '#cfc4b2', 'turban', 1],
          [-2.0, 10.8, '#404552', '#323640', 'colonial', -1],
          [3.2, 10.4, '#e6decb', '#a89a84', 'none', 1],
          [6.8, 10.6, '#d9d0be', '#4a5568', 'turban', -1],
        ].map(([px, pz, sc, lc, hat, dir], i) => (
          <HeritagePerson3D
            key={`p7-${i}`}
            position={[(px as number) + (dir as number) * localSec * 0.32, 0, pz as number]}
            rotationY={(dir as number) > 0 ? Math.PI / 2 : -Math.PI / 2}
            shirtColor={sc as string}
            lowerColor={lc as string}
            hat={hat as 'none' | 'turban' | 'colonial'}
            t={t}
            phase={i * 1.4}
          />
        ))}
      </>
    );
  }

  // --- CUE 8: 1910 Archaeology Department Takes Charge (Half-Weathered / Half-Restored Wall + Sign!) ---
  if (cue.shot === 'restoration_1910') {
    const ang = interpolate(eProg, [0, 1], [-0.34, 0.32]);
    const dist = 23.5;
    const camX = Math.sin(ang) * dist;
    const camZ = 5.2 + Math.cos(ang) * dist;
    return (
      <>
        <DeterministicCamera pos={[camX, 4.8, camZ]} target={[0, 3.2, 5.2]} fov={52} />
        <HeritageSkyAndLights mood={ERA_MOODS.british_street} t={t} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.british_street} t={t} showRoad={true} />
        <LalbaghFort3D
          era="british"
          condition="restored"
          build={0.96}
          t={t}
          showScaffolding={true}
          restorationSplit={true}
          showFlag={true}
        />
        <RestorationSign3D position={[2.2, 0, 12.2]} />
        <ConstructionProps3D t={t} />
        <ExteriorTrees t={t} />
        {/* Conservation workers & archaeologist inspecting the restored gate */}
        {[
          [-3.2, 9.6, '#e6dec8', '#6b5e4c', 'colonial', false],
          [-1.1, 8.8, '#dcd4c4', '#7a6c5a', 'turban', true],
          [2.0, 9.2, '#ebe4d6', '#7a6c5a', 'turban', true],
          [5.2, 10.8, '#484e57', '#353a42', 'colonial', false],
        ].map(([px, pz, sc, lc, hat, carry], i) => (
          <HeritagePerson3D
            key={`p8-${i}`}
            position={[(px as number) + Math.sin(localSec * 0.4 + i) * 0.7, 0, pz as number]}
            rotationY={i % 2 === 0 ? Math.PI : 0.4}
            shirtColor={sc as string}
            lowerColor={lc as string}
            hat={hat as 'turban' | 'colonial'}
            carryingBricks={carry as boolean}
            t={t}
            phase={i * 1.1}
          />
        ))}
      </>
    );
  }

  // --- CUE 9: 1947–1970 Pakistan Era — Police Barracks 3D Hall Interior (Demo 2 hi_2.jpg inspired!) ---
  if (cue.shot === 'barracks_interior') {
    const camX = interpolate(eProg, [0, 1], [-1.0, 1.0]);
    const camY = interpolate(eProg, [0, 1], [3.5, 2.8]);
    const camZ = interpolate(eProg, [0, 1], [9.2, 5.2]);
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 2.2, -5.5]} fov={58} />
        <BarracksInteriorScene3D t={t} />
      </>
    );
  }

  // --- CUE 10: Independent Bangladesh — Diwan-i-Aam Museum 3D Gallery Interior! ---
  if (cue.shot === 'museum_interior') {
    const camX = interpolate(eProg, [0, 1], [-1.5, 1.5]);
    const camY = interpolate(eProg, [0, 1], [3.1, 2.5]);
    const camZ = interpolate(eProg, [0, 1], [7.8, 4.8]);
    return (
      <>
        <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 1.9, -2.6]} fov={58} />
        <MuseumInteriorScene3D t={t} />
      </>
    );
  }

  // --- CUE 11: "One Fort, Four Lives" — Live 3D Time-Lapse Orbit morphing across all 4 Eras! ---
  if (cue.shot === 'four_lives_morph') {
    const phaseIdx = Math.min(3, Math.floor(prog * 4));
    const eraCycle: Array<{
      era: HeritageEra;
      cond: BuildingCondition;
      mood: typeof ERA_MOODS.mughal_golden;
      build: number;
      vines: boolean;
      scaf: boolean;
    }> = [
      { era: 'mughal', cond: 'fresh', mood: ERA_MOODS.mughal_golden, build: 0.85, vines: false, scaf: true },
      { era: 'british', cond: 'ruined', mood: ERA_MOODS.ruin_overcast, build: 0.9, vines: true, scaf: false },
      { era: 'pakistan', cond: 'weathered', mood: ERA_MOODS.pakistan_era, build: 0.95, vines: false, scaf: false },
      { era: 'present', cond: 'restored', mood: ERA_MOODS.present_bright, build: 1.0, vines: false, scaf: false },
    ];
    const active = eraCycle[phaseIdx];
    const ang = interpolate(eProg, [0, 1], [-0.46, 0.46]);
    const dist = 26.0;
    const camX = Math.sin(ang) * dist;
    const camZ = 4.2 + Math.cos(ang) * dist;
    return (
      <>
        <DeterministicCamera pos={[camX, 8.2, camZ]} target={[0, 3.0, 2.5]} fov={52} />
        <HeritageSkyAndLights mood={active.mood} t={t} />
        <HeritageGroundAndRiver3D mood={active.mood} t={t} showRoad={phaseIdx >= 1} />
        <LalbaghFort3D
          era={active.era}
          condition={active.cond}
          build={active.build}
          t={t}
          showScaffolding={active.scaf}
          showFlag={true}
          showVinesAndRubble={active.vines}
        />
        <ExteriorTrees t={t} ruined={active.vines} />
        {phaseIdx === 0 && <MughalBoat3D position={[-4 + localSec, -0.35, 20]} t={t} />}
        {phaseIdx === 1 && <HorseCarriage3D position={[-6 + localSec * 1.6, 0.04, 13.6]} t={t} />}
        {phaseIdx === 3 && <DhakaCNG3D position={[-8 + localSec * 1.4, 0.05, 13.2]} />}
      </>
    );
  }

  // --- CUE 12: Grand Golden-Hour Aerial Drone Pull-Back & Rise over Entire Lalbagh Complex! ---
  const camX = interpolate(eProg, [0, 1], [-6.5, 8.5]);
  const camY = interpolate(eProg, [0, 1], [15.5, 25.5]);
  const camZ = interpolate(eProg, [0, 1], [23.0, 35.0]);
  return (
    <>
      <DeterministicCamera pos={[camX, camY, camZ]} target={[0, 1.2, -0.5]} fov={52} />
      <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={t} shadowRadius={32} />
      <HeritageGroundAndRiver3D mood={ERA_MOODS.golden_aerial} t={t} showRoad={true} showGhat={true} />
      <LalbaghFort3D era="present" condition="restored" build={1.0} t={t} showFlag={true} />
      <ExteriorTrees t={t} />
      <CirclingBirds3D t={t} count={9} centerY={15} />
      <MughalBoat3D position={[-8 + localSec * 0.9, -0.35, 21.5]} t={t} />
      <DhakaCNG3D position={[-6 + localSec * 1.8, 0.05, 13.2]} />
      <ModernCar3D position={[10 - localSec * 2.0, 0.05, 14.4]} rotationY={Math.PI} color="#f8fafc" />
    </>
  );
};

/**
 * Full 120-Second Real 3D Lalbagh Fort Heritage Composition (1080x1920 @ 30fps, 3600 frames).
 */
export const LalbaghHeritage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const cueIndex = Math.min(LALBAGH_CUES.length - 1, Math.floor(frame / SCENE_FRAMES));
  const cueFrame = frame - cueIndex * SCENE_FRAMES;
  const localSec = cueFrame / fps;
  const prog = Math.max(0, Math.min(1, cueFrame / Math.max(1, SCENE_FRAMES - 1)));
  const cue = LALBAGH_CUES[cueIndex];

  const montageActiveEra =
    cue.shot === 'four_lives_morph' ? Math.min(3, Math.floor(prog * 4)) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#12161a' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={1}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [-3.2, 3.6, 23.8], fov: 49, near: 0.2, far: 260 }}
      >
        <Lalbagh3DStage cueIndex={cueIndex} localSec={localSec} prog={prog} />
      </ThreeCanvas>

      <HeritageOverlays
        cueIndex={cueIndex}
        totalCues={LALBAGH_CUES.length}
        cueFrame={cueFrame}
        cueDurationFrames={SCENE_FRAMES}
        year={cue.year}
        eraName={cue.eraName}
        subtitle={cue.subtitle}
        headline={cue.headline}
        badge={BADGE}
        montageActiveEra={montageActiveEra}
      />

      <CinemaTransitionVeil
        cueFrame={cueFrame}
        cueDurationFrames={SCENE_FRAMES}
        isFirst={cueIndex === 0}
        isLast={cueIndex === LALBAGH_CUES.length - 1}
      />
    </AbsoluteFill>
  );
};

/**
 * Crisp 1080x1920 Real 3D Thumbnail for Lalbagh Fort Heritage Video!
 */
export const LalbaghHeritage3DThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: '#0e1714' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={1}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        camera={{ position: [-3.2, 5.2, 25.0], fov: 52, near: 0.2, far: 260 }}
      >
        <DeterministicCamera pos={[-3.2, 5.2, 25.0]} target={[0, 3.8, 4.2]} fov={52} />
        <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={4.2} />
        <HeritageGroundAndRiver3D mood={ERA_MOODS.golden_aerial} t={4.2} showRoad={true} />
        <LalbaghFort3D era="present" condition="restored" build={1.0} t={4.2} showFlag={true} />
        <ExteriorTrees t={4.2} />
        <CirclingBirds3D t={4.2} count={6} centerY={12.5} />
        <DhakaCNG3D position={[-3.0, 0.05, 13.0]} />
      </ThreeCanvas>

      {/* Dark bottom vignette + Bold Thumbnail Typography */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(10,18,15,0.42) 0%, rgba(10,18,15,0) 28%, rgba(10,18,15,0) 56%, rgba(6,18,14,0.92) 86%, rgba(4,12,10,0.98) 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontFamily: "'Hind Siliguri', sans-serif",
            fontWeight: 700,
            fontSize: 44,
            color: '#FFFFFF',
            background: 'linear-gradient(180deg, #0c6e46 0%, #06472c 100%)',
            border: '3px solid rgba(255, 224, 120, 0.8)',
            borderRadius: 999,
            padding: '14px 44px',
            boxShadow: '0 16px 36px rgba(0,0,0,0.5)',
          }}
        >
          {BADGE}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 135,
          left: 48,
          right: 48,
          textAlign: 'center',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            color: '#FFD84A',
            textShadow: '0 6px 20px rgba(0,0,0,0.9)',
            marginBottom: 8,
          }}
        >
          লালবাগ কেল্লা · ৩ডি ইতিহাস
        </div>
        <div
          style={{
            fontSize: 102,
            fontWeight: 700,
            color: '#FFFFFF',
            lineHeight: 1.12,
            textShadow:
              '-4px -4px 0 #09241a, 4px -4px 0 #09241a, -4px 4px 0 #09241a, 4px 4px 0 #09241a, 0 12px 30px rgba(0,0,0,0.92)',
          }}
        >
          এই কেল্লা আসলে
          <br />
          শেষই হয়নি!
        </div>
      </div>
    </AbsoluteFill>
  );
};
