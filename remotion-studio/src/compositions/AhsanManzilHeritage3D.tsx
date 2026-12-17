import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  AhsanManzil3D,
  SadarghatLaunch3D,
  Sailboat3D,
} from '../components/3d/heritage/AhsanManzil3D';
import {
  AhsanMuseumGalleryScene3D,
  Cyclone1888Scene3D,
  DeedSeal1830Scene3D,
  Electricity1901NightScene3D,
  FrenchFactoryScene3D,
  MughalRangmahalScene3D,
  MuslimLeague1906Scene3D,
  NawabDurbarHallScene3D,
  NawabEstateMapScene3D,
  NawabGrief1901Scene3D,
  PinkPalaceDetailScene3D,
  RevocationDebt1911Scene3D,
} from '../components/3d/heritage/AhsanSpecialScenes3D';
import {
  DhakaRickshaw3D,
  RoyalPalm3D,
  StylizedPerson3D,
} from '../components/3d/heritage/CurzonHall3D';
import {
  CirclingBirds3D,
  ConstructionProps3D,
  ERA_MOODS,
  FacetedTree3D,
  HeritageSkyAndLights,
  HorseCarriage3D,
} from '../components/3d/heritage/HeritageProps3D';
import { getBanglaPlacardTexture } from '../components/3d/heritage/curzonTextures';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface AhsanCueSpec {
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
}

const CUE_FRAMES = 300; // 10s @ 30fps -> 24 * 300 = 7,200 frames (240.000s)

const AHSAN_CUES: AhsanCueSpec[] = [
  {
    year: 'আহসান মঞ্জিল',
    eraName: 'বুড়িগঙ্গার পাড়ে গোলাপি প্রাসাদ',
    headline: 'গোলাপি প্রাসাদ\nবস্তি হয়েছিল!',
    subtitle: 'গোলাপি এই প্রাসাদ থেকেই ঢাকায় প্রথম বিদ্যুতের আলো জ্বলেছিল, অথচ একসময় এই প্রাসাদই হয়ে গিয়েছিল বস্তি, ভাবা যায়!',
  },
  {
    year: 'কুমারটুলী, পুরান ঢাকা',
    eraName: 'সদরঘাট ও নবাবদের দরবার',
    subtitle: 'পুরান ঢাকার কুমারটুলীতে বুড়িগঙ্গার পাড়ে দাঁড়িয়ে আহসান মঞ্জিল। আজ এটা জাদুঘর, কিন্তু একদিন এখানেই বসত ঢাকার নবাবদের দরবার।',
  },
  {
    year: 'মোগল আমল',
    eraName: 'শেখ ইনায়েতউল্লাহর রংমহল',
    subtitle: 'গল্পের শুরু মোগল আমলে, বুড়িগঙ্গার পাড়ে। এই জায়গায় ছিল রংমহল, জালালপুর পরগনার জমিদার শেখ ইনায়েতউল্লাহর প্রমোদভবন, নদীর হাওয়ায় ভরা।',
  },
  {
    year: 'ফরাসি বাণিজ্য কুঠি',
    eraName: 'আঠারো শতকের মাঝামাঝি',
    subtitle: 'আঠারো শতকের মাঝামাঝি তার ছেলে জায়গাটা বিক্রি করে দেন ফরাসি বণিকদের কাছে। নদীর পাড়ের প্রমোদভবন হয়ে গেল বাণিজ্য কুঠি।',
  },
  {
    year: '১৮৩০',
    eraName: 'খাজা আলীমুল্লাহর দলিল ও বাসভবন',
    subtitle: 'আঠারোশো ত্রিশ সালে ফরাসিদের কাছ থেকে জায়গাটা কিনে নেন খাজা আলীমুল্লাহ। বাণিজ্য কুঠিকে তিনি বানালেন পরিবারের বাসভবন।',
  },
  {
    year: 'নবাব পরিবারের উত্থান',
    eraName: 'খাজা আবদুল গনির জমিদারি',
    subtitle: 'তার ছেলে খাজা আবদুল গনি গড়ে তুললেন পূর্ববঙ্গের সবচেয়ে বড় জমিদারি। ঢাকার নবাব পরিবারের উত্থান তখন চোখে পড়ার মতো।',
  },
  {
    year: '১৮৫৯, নির্মাণ শুরু',
    eraName: 'মার্টিন অ্যান্ড কোম্পানি',
    subtitle: 'আঠারোশো ঊনষাট সালে আবদুল গনি শুরু করলেন নতুন প্রাসাদের নির্মাণ। নকশা আর নির্মাণের দায়িত্ব পেল ইউরোপীয় প্রতিষ্ঠান মার্টিন অ্যান্ড কোম্পানি।',
  },
  {
    year: '১৮৭২, আহসান মঞ্জিল',
    eraName: 'রংমহল ও অন্দরমহল',
    subtitle: 'আঠারোশো বাহাত্তর সালে প্রাসাদ শেষ হলো। ছেলে খাজা আহসানুল্লাহর নামে নাম রাখা হলো আহসান মঞ্জিল, নতুন ভবন রংমহল, পুরনোটা অন্দরমহল।',
  },
  {
    year: 'গোলাপি প্রাসাদ',
    eraName: 'মোগল ও ইউরোপীয় স্থাপত্য',
    subtitle: 'গোলাপি রঙের দুই তলা প্রাসাদ, লম্বায় একশো পঁচিশ মিটারের বেশি। খিলান, বারান্দা আর মোগল ও ইউরোপীয় নকশার মিশেলে তৈরি এই ভবন।',
  },
  {
    year: 'নবাবের দরবার',
    eraName: 'দরবার হল ও অতিথিশালা',
    subtitle: 'ভেতরে দরবার হল, নাচঘর, পাঠাগার আর অতিথিশালা। বুড়িগঙ্গা দিয়ে আসা অতিথিদের স্বাগত জানাত এই প্রাসাদ, নবাবি শানশওকতে ভরপুর।',
  },
  {
    year: '৭ এপ্রিল ১৮৮৮',
    eraName: 'ভয়ংকর ঘূর্ণিঝড়ে বিপর্যয়',
    subtitle: 'কিন্তু আঠারোশো আটাশি সালের সাতই এপ্রিল ভয়ংকর ঘূর্ণিঝড়ে প্রাসাদের ব্যাপক ক্ষতি হলো। অন্দরমহল প্রায় ধ্বংস হয়ে গেল।',
  },
  {
    year: 'পুনর্নির্মাণ',
    eraName: 'যোগ হলো পদ্মকুঁড়ি গম্বুজ',
    subtitle: 'নবাব আহসানুল্লাহ আবার গড়ে তুললেন প্রাসাদ। তখনই যোগ হলো বিখ্যাত পদ্মকুঁড়ি আকৃতির গম্বুজ, যা আজও ঢাকার আকাশে চেনা যায়।',
  },
  {
    year: '৭ ডিসেম্বর ১৯০১',
    eraName: 'ঢাকায় প্রথম বিদ্যুতের আলো',
    subtitle: 'উনিশশো এক সালের সাতই ডিসেম্বর এই প্রাসাদ থেকেই সুইচ টিপে ঢাকার রাস্তায় প্রথম বিদ্যুতের আলো জ্বালানো হলো, নবাব আহসানুল্লাহর অর্থায়নে।',
  },
  {
    year: '১৬ ডিসেম্বর ১৯০১',
    eraName: 'নবাব আহসানুল্লাহর প্রয়াণ',
    subtitle: 'অথচ মাত্র নয় দিন পর, ষোলোই ডিসেম্বর, মারা গেলেন নবাব আহসানুল্লাহ। ঢাকাকে আলো দিয়ে নিজেই চলে গেলেন অন্ধকারে।',
  },
  {
    year: '১৯০৫, বঙ্গভঙ্গ',
    eraName: 'রাজধানী ঢাকা ও নবাব সলিমুল্লাহ',
    subtitle: 'তার ছেলে নবাব সলিমুল্লাহ বসলেন প্রাসাদে। উনিশশো পাঁচে বঙ্গভঙ্গ হলে ঢাকা হলো নতুন প্রদেশের রাজধানী, আহসান মঞ্জিল রাজনীতির কেন্দ্র।',
  },
  {
    year: '৩০ ডিসেম্বর ১৯০৬',
    eraName: 'মুসলিম লীগের আঁতুড়ঘর',
    subtitle: 'উনিশশো ছয় সালের ত্রিশে ডিসেম্বর ঢাকায় প্রতিষ্ঠিত হলো মুসলিম লীগ, নবাব সলিমুল্লাহর প্রস্তাবে। আহসান মঞ্জিলকে বলা হয় সেই দলের আঁতুড়ঘর।',
  },
  {
    year: '১৯১১, বঙ্গভঙ্গ রদ',
    eraName: 'রাজধানী বদল ও ঋণের ভার',
    subtitle: 'কিন্তু উনিশশো এগারো সালে বঙ্গভঙ্গ রদ হলো, রাজধানী ফিরে গেল কলকাতায়। ঋণের ভারে নবাব পরিবারের পতনও তখন শুরু হয়ে গেছে।',
  },
  {
    year: 'পতনের শুরু',
    eraName: '১৯১৫-এর পর ম্লান জৌলুস',
    subtitle: 'উনিশশো পনেরো সালে মারা গেলেন সলিমুল্লাহ। এরপর নবাব হাবিবুল্লাহ আর খাজা নাজিমউদ্দিনের আমলে প্রাসাদের জৌলুস কমতে থাকল।',
  },
  {
    year: '১৯৪৭, দেশভাগ',
    eraName: 'নতুন রাষ্ট্র ও রক্ষণাবেক্ষণ সংকট',
    subtitle: 'উনিশশো সাতচল্লিশে দেশভাগ হলো, জন্ম নিল পাকিস্তান। কিন্তু নবাবদের জমিদারির আয় তখন প্রায় শেষ, প্রাসাদ রক্ষণাবেক্ষণ কঠিন হয়ে পড়ল।',
  },
  {
    year: '১৯৫২, বস্তি হয়ে গেল',
    eraName: 'জমিদারি বিলুপ্ত ও দখলদার',
    subtitle: 'উনিশশো বায়ান্ন সালে জমিদারি প্রথা বিলুপ্ত হলো। শেষ নবাব হাবিবুল্লাহ প্রাসাদ ছেড়ে গেলেন, ঘরে ঘরে ভাড়াটে আর দখলদার, প্রাসাদ হয়ে গেল বস্তি।',
  },
  {
    year: 'ধ্বংসের মুখে',
    eraName: 'সত্তরের দশকের জরাজীর্ণ প্রাসাদ',
    subtitle: 'সত্তরের দশকে গোলাপি প্রাসাদ ছিল ধ্বংসের মুখে। ভাঙা দেয়াল, জরাজীর্ণ গম্বুজ, কেউ ভাবেনি এই ভবন আর বাঁচবে।',
  },
  {
    year: '১৯৮৫, সংস্কার শুরু',
    eraName: 'ধ্বংসস্তূপ থেকে নবাবি রূপ',
    subtitle: 'উনিশশো পঁচাশি সালে সরকার প্রাসাদ অধিগ্রহণ করল। শুরু হলো সংস্কার, ধ্বংসস্তূপ থেকে আবার ফিরিয়ে আনা হলো নবাবি রূপ।',
  },
  {
    year: '১৯৯২, জাদুঘর',
    eraName: 'চার হাজারের বেশি নিদর্শন',
    subtitle: 'উনিশশো বিরানব্বই সালের বিশে সেপ্টেম্বর আহসান মঞ্জিল খুলে দেওয়া হলো জাদুঘর হিসেবে। আজ এখানে চার হাজারের বেশি নিদর্শন সাজানো আছে।',
  },
  {
    year: 'একটা প্রাসাদ, অনেক জীবন',
    eraName: 'পাঁচ যুগের গল্প — আহসান মঞ্জিল',
    subtitle: 'একটা প্রাসাদ, কত জীবন, বাণিজ্য কুঠি, নবাবের দরবার, বস্তি, তারপর জাদুঘর। পরের ভিডিও কোনটা চান, শহীদ মিনার, নাকি কমলাপুর স্টেশন?',
  },
];

const AHSAN_FIVE_ERAS = [
  { yr: '১৭৪০', lbl: 'কুঠি' },
  { yr: '১৮৭২', lbl: 'দরবার' },
  { yr: '১৯০১', lbl: 'বিদ্যুৎ' },
  { yr: '১৯৫২', lbl: 'বস্তি' },
  { yr: 'আজ', lbl: 'জাদুঘর' },
];

/**
 * Deterministic per-frame 3D Camera Rig across all 24 cues (zero duplicate adjacent shots!).
 */
const AhsanCameraRig: React.FC<{ cueIndex: number; p: number; localT: number }> = ({
  cueIndex,
  p,
}) => {
  const { camera } = useThree();
  const e = Easing.inOut(Easing.sin)(Math.max(0, Math.min(1, p)));

  const lerp3 = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
    a[0] + (b[0] - a[0]) * e,
    a[1] + (b[1] - a[1]) * e,
    a[2] + (b[2] - a[2]) * e,
  ];

  let pos: [number, number, number] = [0, 7, 25];
  let tgt: [number, number, number] = [0, 5, -2];
  let fov = 44;

  switch (cueIndex) {
    case 0: // Hero Pink Palace from over Buriganga River — sweeping orbit push-in!
      pos = lerp3([-13.5, 6.8, 34.5], [6.2, 6.6, 25.0]);
      tgt = [0, 5.4, 1.5];
      fov = 44;
      break;
    case 1: // Aerial Establishing descending over Sadarghat launches & Old Dhaka toward Pink Palace
      pos = lerp3([24, 24, 42], [-6.5, 13.5, 29.5]);
      tgt = [0, 3.6, 6.0];
      fov = 46;
      break;
    case 2: // Mughal Era Rangmahal on Buriganga with golden sailboats
      pos = lerp3([-11, 5.2, 24.0], [8.5, 4.6, 21.5]);
      tgt = [0, 2.8, 3.0];
      fov = 45;
      break;
    case 3: // Mid-1700s French Trading Factory & river ghat crates/coolies
      pos = lerp3([10.5, 5.0, 23.0], [-7.5, 4.5, 20.5]);
      tgt = [0, 2.6, 2.5];
      fov = 45;
      break;
    case 4: // 1830 Land Purchase Deed & Red Wax Seal Macro Close-Up (uncropped full deed!)
      pos = lerp3([-0.5, 9.2, 6.6], [1.2, 7.0, 5.4]);
      tgt = lerp3([0, 0.1, 0.2], [0.8, 0.15, 0.6]);
      fov = 44;
      break;
    case 5: // Mid-1800s Dhaka Nawab Estate Map Table
      pos = lerp3([-1.8, 8.2, 5.4], [1.4, 5.4, 3.6]);
      tgt = [0.2, 0.15, 0.2];
      fov = 42;
      break;
    case 6: // 1859 Construction with Scaffolding, Martin & Co. Engineer & River Boats
      pos = lerp3([12.5, 5.8, 24.5], [-9.0, 7.2, 21.5]);
      tgt = [0, 4.6, -1.0];
      fov = 44;
      break;
    case 7: // 1872 Completed Pristine Pink Palace (Rangmahal + Andarmahal, pre-dome!)
      pos = lerp3([-14.0, 5.6, 25.5], [4.5, 5.8, 23.5]);
      tgt = [-4.0, 4.6, -1.5];
      fov = 45;
      break;
    case 8: // Architectural Detail Close-Up Pan across Pink Arches, Pilasters & Ceramic Tiles
      pos = lerp3([-5.8, 2.8, 5.6], [5.8, 3.0, 5.4]);
      tgt = lerp3([-3.2, 2.1, -1.8], [3.2, 2.1, -1.8]);
      fov = 44;
      break;
    case 9: // Opulent Nawab Durbar Hall Interior pushing down chandelier banquet table
      pos = lerp3([-2.6, 3.2, 7.6], [2.2, 2.8, 4.6]);
      tgt = [0, 2.1, -2.5];
      fov = 46;
      break;
    case 10: // 7 April 1888 Devastating Cyclone hitting Andarmahal
      pos = lerp3([-16.0, 6.4, 24.5], [-4.5, 7.2, 21.5]);
      tgt = [-9.5, 4.2, -1.5];
      fov = 46;
      break;
    case 11: // Post-1888 Reconstruction & Hero Rise into New Kumud-Koli Lotus-Bud Dome!
      pos = lerp3([9.5, 6.5, 22.0], [-4.2, 13.8, 13.5]);
      tgt = lerp3([0, 6.5, -1.5], [0, 12.2, -1.2]);
      fov = 44;
      break;
    case 12: // 7 Dec 1901 Electric Streetlights Cascading On Along Palace & Buriganga!
      pos = lerp3([-10.5, 6.2, 25.5], [8.5, 5.4, 23.0]);
      tgt = [0, 4.6, 3.0];
      fov = 45;
      break;
    case 13: // 16 Dec 1901 Nawab's Death — Slow Respectful Zoom-Out in Candlelit Chamber
      pos = lerp3([0.6, 2.1, 3.8], [-1.4, 2.4, 6.4]);
      tgt = [0, 1.85, -2.6];
      fov = 45;
      break;
    case 14: // 1905 Partition of Bengal Festive Street & Nawab Salimullah Carriage
      pos = lerp3([-9.5, 5.2, 24.5], [8.2, 5.6, 22.0]);
      tgt = [0, 4.2, 4.0];
      fov = 45;
      break;
    case 15: // 30 Dec 1906 Muslim League Conference Hall pushing down central aisle
      pos = lerp3([0, 3.6, 9.6], [0, 2.9, 4.8]);
      tgt = [0, 2.4, -3.5];
      fov = 48;
      break;
    case 16: // 1911 Revocation Map (Dhaka -> Kolkata) panning smoothly to uncropped Debt Ledger!
      pos = lerp3([-2.9, 8.2, 6.2], [2.8, 7.6, 5.6]);
      tgt = lerp3([-2.9, 0.1, 0.1], [2.8, 0.2, 0.2]);
      fov = 44;
      break;
    case 17: // Post-1915 Decline — Faded Pink Palace Melancholy Orbit
      pos = lerp3([11.5, 5.8, 24.5], [-8.5, 6.4, 22.5]);
      tgt = [0, 5.5, -1.8];
      fov = 44;
      break;
    case 18: // 1947 Partition Old Dhaka Street with Pakistani Flag & Rickshaws
      pos = lerp3([-9.5, 4.8, 24.5], [7.5, 5.2, 22.5]);
      tgt = [0, 4.2, 4.5];
      fov = 45;
      break;
    case 19: // 1952 Palace Turned Into Crowded Slum — Clotheslines & Shanties on Lawn!
      pos = lerp3([-8.5, 4.6, 21.8], [7.8, 5.4, 19.5]);
      tgt = [0, 4.4, 1.5];
      fov = 45;
      break;
    case 20: // 1970s Desolate Overgrown Ruin — Slow Somber Aerial with Circling Crows
      pos = lerp3([16.5, 13.5, 25.5], [-14.5, 15.5, 21.5]);
      tgt = [0, 5.2, -1.8];
      fov = 46;
      break;
    case 21: // 1985-1992 Government Restoration Scaffolding & Fresh Pink Paint Returning
      pos = lerp3([-10.5, 5.8, 23.5], [8.5, 7.2, 20.5]);
      tgt = [0, 5.5, -1.0];
      fov = 44;
      break;
    case 22: // 1992-Today Restored Ahsan Manzil National Museum Gallery Interior
      pos = lerp3([-3.6, 2.8, 5.8], [3.2, 2.6, 4.8]);
      tgt = [-0.6, 2.0, -2.5];
      fov = 46;
      break;
    case 23: // 5-Era Rapid Transformation + Soaring Aerial Pull-Back Over Buriganga!
    default:
      pos = lerp3([0, 6.6, 20.5], [14.5, 21.0, 38.0]);
      tgt = [0, 5.4, -1.5];
      fov = 46;
      break;
  }

  camera.position.set(pos[0], pos[1], pos[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(tgt[0], tgt[1], tgt[2]);
  return null;
};

const PalaceBanner3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  line1: string;
  line2?: string;
  bg?: string;
  fg?: string;
  border?: string;
  width?: number;
}> = ({ position, rotationY = 0, line1, line2 = '', bg = '#f7f1e3', fg = '#1e1b18', border = '#9a3412', width = 3.2 }) => {
  const tex = useMemo(
    () => getBanglaPlacardTexture(line1, line2, bg, fg, border),
    [line1, line2, bg, fg, border]
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[-width * 0.42, 1.1, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 2.2, 8]} />
        <meshStandardMaterial color="#523722" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[width * 0.42, 1.1, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 2.2, 8]} />
        <meshStandardMaterial color="#523722" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0, 1.85, 0]}>
        <boxGeometry args={[width, width * 0.47, 0.08]} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
    </group>
  );
};

/**
 * Main 3D Stage Router dispatching ALL 24 Distinct Ahsan Manzil Scenes!
 */
const AhsanStage3D: React.FC<{ cueIndex: number; p: number; localT: number; globalT: number }> = ({
  cueIndex,
  p,
  localT,
  globalT,
}) => {
  if (cueIndex === 2) return <MughalRangmahalScene3D localT={localT} />;
  if (cueIndex === 3) return <FrenchFactoryScene3D localT={localT} />;
  if (cueIndex === 4) return <DeedSeal1830Scene3D localT={localT} />;
  if (cueIndex === 5) return <NawabEstateMapScene3D localT={localT} />;
  if (cueIndex === 8) return <PinkPalaceDetailScene3D localT={localT} />;
  if (cueIndex === 9) return <NawabDurbarHallScene3D localT={localT} />;
  if (cueIndex === 10) return <Cyclone1888Scene3D localT={localT} />;
  if (cueIndex === 12) return <Electricity1901NightScene3D localT={localT} />;
  if (cueIndex === 13) return <NawabGrief1901Scene3D localT={localT} />;
  if (cueIndex === 15) return <MuslimLeague1906Scene3D localT={localT} />;
  if (cueIndex === 16) return <RevocationDebt1911Scene3D localT={localT} />;
  if (cueIndex === 22) return <AhsanMuseumGalleryScene3D localT={localT} />;

  // CUE 24 (index 23): 5-Era Transformation Montage cycling across কুঠি -> দরবার -> বিদ্যুৎ -> বস্তি -> জাদুঘর!
  if (cueIndex === 23) {
    const seg = Math.min(4, Math.floor(p * 5));
    const moods = [
      ERA_MOODS.british_street,
      ERA_MOODS.mughal_golden,
      ERA_MOODS.tomb_twilight,
      ERA_MOODS.ruin_overcast,
      ERA_MOODS.golden_aerial,
    ];
    const m = moods[seg];
    return (
      <group>
        <HeritageSkyAndLights mood={m} t={globalT} shadowRadius={34} />
        <AhsanManzil3D
          t={globalT}
          condition={seg === 3 ? 'slum_ruin' : seg === 0 ? 'faded' : 'pristine'}
          showLotusDome={seg >= 2}
          showSlumShanties={seg === 3}
          warmLights={seg === 2}
          flagEra={seg === 0 ? 'french' : seg === 1 || seg === 2 ? 'british' : seg === 3 ? 'pakistan' : 'bangladesh'}
          skylineDensity={seg === 4 ? 1.0 : seg === 3 ? 0.5 : 0.15}
          mood={m}
        />
        {seg === 4 && <SadarghatLaunch3D position={[-9 + localT * 1.4, 0.05, 19.5]} t={globalT} scale={0.95} />}
        {seg < 3 && <Sailboat3D position={[-6 + localT * 1.2, 0.05, 19.5]} t={globalT} />}
        <RoyalPalm3D position={[-13.5, 0, 8.5]} height={6.8} t={globalT} seed={1} />
        <RoyalPalm3D position={[13.5, 0, 8.5]} height={7.0} t={globalT} seed={2} />
        <CirclingBirds3D t={globalT} count={8} centerY={16} />
      </group>
    );
  }

  // Exterior Palace Scenes tailored cleanly to each remaining historical cue (0, 1, 6, 7, 11, 14, 17, 18, 19, 20, 21)
  const moodMap: Record<number, typeof ERA_MOODS.present_bright> = {
    0: ERA_MOODS.present_bright,
    1: ERA_MOODS.golden_aerial,
    6: ERA_MOODS.construction_day,
    7: ERA_MOODS.mughal_golden,
    11: ERA_MOODS.construction_day,
    14: ERA_MOODS.british_street,
    17: ERA_MOODS.tomb_twilight,
    18: ERA_MOODS.pakistan_era,
    19: ERA_MOODS.ruin_overcast,
    20: ERA_MOODS.ruin_overcast,
    21: ERA_MOODS.present_bright,
  };
  const mood = moodMap[cueIndex] ?? ERA_MOODS.present_bright;

  const condition =
    cueIndex === 19 || cueIndex === 20
      ? 'slum_ruin'
      : cueIndex === 17 || cueIndex === 18
      ? 'faded'
      : cueIndex === 6 || cueIndex === 11 || cueIndex === 21
      ? 'restoring'
      : 'pristine';

  const flagEra =
    cueIndex === 6 || cueIndex === 7 || cueIndex === 11 || cueIndex === 14 || cueIndex === 17
      ? 'british'
      : cueIndex === 18 || cueIndex === 19
      ? 'pakistan'
      : cueIndex === 20
      ? 'none'
      : 'bangladesh';

  return (
    <group>
      <HeritageSkyAndLights mood={mood} t={globalT} shadowRadius={cueIndex === 1 || cueIndex === 20 ? 36 : 26} />
      <AhsanManzil3D
        t={globalT}
        condition={condition}
        showLotusDome={cueIndex !== 6 && cueIndex !== 7}
        domeRiseFrac={cueIndex === 11 ? Math.max(0.2, Math.min(1, p * 1.15)) : 1.0}
        buildProgress={cueIndex === 6 ? 0.55 + p * 0.28 : 1.0}
        showScaffolding={cueIndex === 6 || cueIndex === 11 || cueIndex === 21}
        showAndarmahal
        showSlumShanties={cueIndex === 19}
        showVinesAndRubble={cueIndex === 20}
        flagEra={flagEra}
        skylineDensity={
          cueIndex === 0 || cueIndex === 1 || cueIndex === 21
            ? 1.0
            : cueIndex === 18 || cueIndex === 19 || cueIndex === 20
            ? 0.58
            : 0.14
        }
        mood={mood}
      />

      {/* Signature Palace Courtyard Royal Palms & Trees */}
      <RoyalPalm3D position={[-13.5, 0, 8.2]} height={6.8} t={globalT} seed={1} />
      <RoyalPalm3D position={[13.5, 0, 8.2]} height={7.0} t={globalT} seed={2} />
      <FacetedTree3D position={[-18.5, 0, 2.5]} scale={1.5} />
      <FacetedTree3D position={[16.5, 0, -2.5]} scale={1.55} />

      {/* CUE 1 (index 0): Today's Pink Palace from Buriganga — Visitors, Rickshaw, Boats */}
      {cueIndex === 0 && (
        <group>
          <DhakaRickshaw3D position={[-8.0 + localT * 1.35, 0, 12.6]} hoodColor="#c81e3a" scale={1.06} />
          <SadarghatLaunch3D position={[12 - localT * 1.4, 0.05, 20.2]} rotationY={Math.PI} t={globalT} scale={0.9} />
          <StylizedPerson3D position={[-3.2, 0, 9.2]} shirtColor="#2563eb" pantsColor="#1e293b" walkPhase={localT * 4.5} scale={1.02} />
          <StylizedPerson3D position={[-1.4, 0, 9.8]} shirtColor="#e11d48" pantsColor="#1e293b" walkPhase={localT * 4.2 + 1} scale={1.0} />
          <StylizedPerson3D position={[2.2, 0, 8.8]} shirtColor="#0f766e" pantsColor="#1e293b" walkPhase={localT * 4.4 + 2} scale={1.02} />
          <CirclingBirds3D t={globalT} count={6} centerY={16} />
        </group>
      )}

      {/* CUE 2 (index 1): Aerial Establishing — Sadarghat Double-Deck Launches & Old Dhaka */}
      {cueIndex === 1 && (
        <group>
          <SadarghatLaunch3D position={[-12 + localT * 1.8, 0.05, 19.8]} t={globalT} scale={1.15} stripeColor="#1d4ed8" />
          <SadarghatLaunch3D position={[10 - localT * 1.3, 0.05, 22.8]} rotationY={Math.PI} t={globalT} scale={1.05} stripeColor="#047857" />
          <DhakaRickshaw3D position={[-3 + localT * 1.1, 0, 12.6]} hoodColor="#0f766e" />
          <CirclingBirds3D t={globalT} count={8} centerY={18} />
        </group>
      )}

      {/* CUE 7 (index 6): 1859 Martin & Co. Construction — Brick Workers, Engineer, Cargo Sailboats */}
      {cueIndex === 6 && (
        <group>
          <ConstructionProps3D t={localT} />
          <StylizedPerson3D position={[-5.4 + localT * 0.45, 0, 8.8]} shirtColor="#e6dcc8" pantsColor="#6b5842" walkPhase={localT * 5.2} carryingBrick scale={1.04} />
          <StylizedPerson3D position={[2.8 - localT * 0.45, 0, 9.2]} shirtColor="#d9cbb0" pantsColor="#5a4936" walkPhase={localT * 5.0 + 1} carryingBrick scale={1.04} />
          {/* European Martin & Co. Engineer inspecting plans */}
          <StylizedPerson3D position={[-1.4, 0, 11.2]} shirtColor="#f2eee4" pantsColor="#2c3542" hat="colonial" scale={1.08} />
          <Sailboat3D position={[-5.5 + localT * 0.7, 0.05, 19.5]} t={globalT} />
        </group>
      )}

      {/* CUE 8 (index 7): 1872 Pristine Completed Pink Palace + Horse Carriage */}
      {cueIndex === 7 && (
        <group>
          <HorseCarriage3D position={[-9.5 + localT * 1.5, 0, 12.4]} t={localT} scale={1.15} />
          <StylizedPerson3D position={[2.6, 0, 9.6]} shirtColor="#9b1c31" pantsColor="#f4ead6" hat="turban" scale={1.06} />
          <StylizedPerson3D position={[4.2, 0, 10.0]} shirtColor="#f4efe2" pantsColor="#d9d0be" hat="turban" scale={1.04} />
          <Sailboat3D position={[6.5 - localT * 0.6, 0.05, 20.0]} rotationY={Math.PI} t={globalT} />
        </group>
      )}

      {/* CUE 12 (index 11): Post-1888 Reconstruction & New Lotus-Bud Dome Masons */}
      {cueIndex === 11 && (
        <group>
          <ConstructionProps3D t={localT} />
          <StylizedPerson3D position={[-2.6, 4.9, 3.1]} shirtColor="#e5d9c3" pantsColor="#544434" scale={0.96} />
          <StylizedPerson3D position={[2.8, 7.3, 3.1]} shirtColor="#d8c9ae" pantsColor="#544434" scale={0.96} />
        </group>
      )}

      {/* CUE 15 (index 14): 1905 Partition of Bengal Festive Street & Nawab Salimullah Carriage */}
      {cueIndex === 14 && (
        <group>
          <HorseCarriage3D position={[-8.5 + localT * 1.5, 0, 12.2]} t={localT} scale={1.15} />
          <PalaceBanner3D position={[0, 1.0, 8.6]} line1="রাজধানী ঢাকা · ১৯০৫" line2="নবাব সলিমুল্লাহ · আহসান মঞ্জিল" bg="#065f46" fg="#fef08a" border="#eab308" width={4.1} />
          {[-5.2, -3.4, -1.6, 1.8, 3.6, 5.4].map((cx, i) => (
            <StylizedPerson3D key={`f05-${i}`} position={[cx, 0, 10.6 + (i % 2) * 0.6]} shirtColor={i % 2 === 0 ? '#f5f1e6' : '#e0f2fe'} pantsColor="#262c38" rotationY={Math.PI} scale={1.04} />
          ))}
        </group>
      )}

      {/* CUE 18 (index 17): Post-1915 Melancholy Decline — Sparse Figures */}
      {cueIndex === 17 && (
        <group>
          <StylizedPerson3D position={[-2.2, 1.0, 2.2]} shirtColor="#d6cfc2" pantsColor="#3b3630" scale={1.0} />
          <StylizedPerson3D position={[3.4, 0, 10.2]} shirtColor="#c9c0b0" pantsColor="#3b3630" walkPhase={localT * 2.5} scale={1.0} />
        </group>
      )}

      {/* CUE 19 (index 18): 1947 Partition Street with Pakistani Flag, Rickshaws & Crowd */}
      {cueIndex === 18 && (
        <group>
          <DhakaRickshaw3D position={[-9.0 + localT * 1.4, 0, 12.6]} hoodColor="#065f46" scale={1.08} />
          <DhakaRickshaw3D position={[8.5 - localT * 1.2, 0, 13.4]} rotationY={Math.PI} hoodColor="#991b1b" scale={1.04} />
          {[-4.2, -1.8, 0.8, 3.2, 5.2].map((px, i) => (
            <StylizedPerson3D key={`p47-${i}`} position={[px, 0, 10.4 + (i % 2) * 0.7]} shirtColor={i % 2 === 0 ? '#f4f0e6' : '#d6d3cb'} pantsColor="#262c38" walkPhase={localT * 4 + i} scale={1.02} />
          ))}
        </group>
      )}

      {/* CUE 20 (index 19): 1952 Palace Turned Slum — Tenants Around Shanties & Veranda */}
      {cueIndex === 19 && (
        <group>
          {[-6.2, -3.5, -0.8, 2.4, 5.8, 7.6].map((px, i) => (
            <StylizedPerson3D key={`sl-${i}`} position={[px, 0, 10.8 + (i % 2) * 0.8]} shirtColor={['#cbd5e1', '#d6c7b2', '#94a3b8', '#e5e7eb', '#c7b8a1', '#b8b2a6'][i]} pantsColor="#334155" scale={1.0} />
          ))}
        </group>
      )}

      {/* CUE 21 (index 20): 1970s Abandoned Ruin — Dark Crows Circling Broken Dome */}
      {cueIndex === 20 && <CirclingBirds3D t={globalT} count={11} dark centerY={14} />}

      {/* CUE 22 (index 21): 1985 Government Restoration Project Signboard & Workers */}
      {cueIndex === 21 && (
        <group>
          <PalaceBanner3D position={[0, 2.25, 7.4]} line1="আহসান মঞ্জিল সংস্কার প্রকল্প" line2="১৯৮৫–১৯৯২ · বাংলাদেশ সরকার" bg="#f8f5ee" fg="#064e3b" border="#059669" width={4.0} />
          <ConstructionProps3D t={localT} />
          <StylizedPerson3D position={[-4.2 + localT * 0.4, 0, 10.8]} shirtColor="#fbbf24" pantsColor="#1e293b" walkPhase={localT * 4.5} hat="cap" scale={1.04} />
          <StylizedPerson3D position={[3.8 - localT * 0.35, 0, 10.6]} shirtColor="#38bdf8" pantsColor="#1e293b" walkPhase={localT * 4.5 + 1} hat="cap" scale={1.04} />
        </group>
      )}
    </group>
  );
};

/**
 * Full 240-Second (7,200-Frame @ 30fps, 1080×1920) Episode 03: Ahsan Manzil True 3D Composition.
 */
export const AhsanManzilHeritage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const cueIndex = Math.min(AHSAN_CUES.length - 1, Math.floor(frame / CUE_FRAMES));
  const cueFrame = frame - cueIndex * CUE_FRAMES;
  const p = cueFrame / Math.max(1, CUE_FRAMES - 1);
  const localT = cueFrame / fps;
  const globalT = frame / fps;
  const spec = AHSAN_CUES[cueIndex];

  const montageActiveEra = cueIndex === 23 ? Math.min(4, Math.floor(p * 5)) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#12151a' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: 44, near: 0.1, far: 260, position: [0, 7, 25] }}
      >
        <AhsanCameraRig cueIndex={cueIndex} p={p} localT={localT} />
        <AhsanStage3D cueIndex={cueIndex} p={p} localT={localT} globalT={globalT} />
      </ThreeCanvas>

      <HeritageOverlays
        cueIndex={cueIndex}
        totalCues={AHSAN_CUES.length}
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        year={spec.year}
        eraName={spec.eraName}
        subtitle={spec.subtitle}
        headline={spec.headline}
        badge="একটা ভবন, একাধিক জীবন"
        montageActiveEra={montageActiveEra}
        montageEras={AHSAN_FIVE_ERAS}
      />

      <CinemaTransitionVeil
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        isFirst={cueIndex === 0}
        isLast={cueIndex === AHSAN_CUES.length - 1}
      />
    </AbsoluteFill>
  );
};

/**
 * Dedicated 1080×1920 Ahsan Manzil 3D Close-Up Thumbnail from the Buriganga River Side:
 * - Luminous Pink Palace, monumental stairs, lotus-bud dome, Bangladesh flag, shimmering Buriganga foreground
 * - Big bold Bangla hook: "গোলাপি প্রাসাদ বস্তি হয়েছিল!"
 * - Top series badge: "একটা ভবন, একাধিক জীবন | আহসান মঞ্জিল"
 */
const AhsanThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-10.8, 6.6, 35.5);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 44;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(0.6, 5.4, 2.2);
  return null;
};

export const AhsanManzil3DThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const mood = ERA_MOODS.golden_aerial;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a1216' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: 44, near: 0.1, far: 260, position: [-8.2, 6.2, 26.8] }}
      >
        <AhsanThumbCam />
        <HeritageSkyAndLights mood={mood} t={2.2} shadowRadius={28} />
        <AhsanManzil3D
          t={2.2}
          condition="pristine"
          showLotusDome
          flagEra="bangladesh"
          skylineDensity={0.75}
          mood={mood}
        />
        <RoyalPalm3D position={[-13.0, 0, 8.2]} height={6.8} t={2.2} seed={1} />
        <RoyalPalm3D position={[13.0, 0, 8.2]} height={7.0} t={2.2} seed={2} />
        <Sailboat3D position={[-4.5, 0.05, 19.0]} t={2.2} scale={0.9} />
        <CirclingBirds3D t={2.2} count={7} centerY={16} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(16,10,14,0.66) 0%, rgba(16,10,14,0.10) 32%, rgba(16,10,14,0.08) 58%, rgba(14,10,14,0.88) 100%)',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        {/* Top Badge: একটা ভবন, একাধিক জীবন | আহসান মঞ্জিল */}
        <div style={{ position: 'absolute', top: 76, left: 44, right: 44, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(24, 12, 18, 0.78)',
              border: '2px solid rgba(255, 216, 74, 0.8)',
              borderRadius: 999,
              padding: '12px 28px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
            }}
          >
            <div style={{ width: 6, height: 30, borderRadius: 3, background: '#FFD84A' }} />
            <span style={{ color: '#FFF7E4', fontSize: 29, fontWeight: 700, letterSpacing: 0.3 }}>
              একটা ভবন, একাধিক জীবন | আহসান মঞ্জিল
            </span>
          </div>
        </div>

        {/* Big Bold Bangla Hook Headline: গোলাপি প্রাসাদ বস্তি হয়েছিল! */}
        <div style={{ position: 'absolute', bottom: 138, left: 44, right: 44, textAlign: 'center' }}>
          <div
            style={{
              fontSize: 102,
              fontWeight: 700,
              color: '#FFD84A',
              lineHeight: 1.08,
              textShadow:
                '-4px -4px 0 #1b0c12, 4px -4px 0 #1b0c12, -4px 4px 0 #1b0c12, 4px 4px 0 #1b0c12, 0 12px 32px rgba(0,0,0,0.88)',
            }}
          >
            গোলাপি প্রাসাদ
          </div>
          <div
            style={{
              fontSize: 112,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.08,
              marginTop: 4,
              textShadow:
                '-4px -4px 0 #881337, 4px -4px 0 #881337, -4px 4px 0 #881337, 4px 4px 0 #881337, 0 14px 36px rgba(0,0,0,0.9)',
            }}
          >
            বস্তি হয়েছিল!
          </div>
          <div
            style={{
              marginTop: 22,
              display: 'inline-block',
              padding: '10px 30px',
              borderRadius: 999,
              background: 'rgba(157, 23, 77, 0.9)',
              border: '2px solid rgba(255, 216, 74, 0.85)',
              color: '#FFFBEB',
              fontSize: 31,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            রংমহল → দরবার → বস্তি → জাদুঘর
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
