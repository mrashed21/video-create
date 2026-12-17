import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CurzonHall3D,
  DhakaRickshaw3D,
  RoyalPalm3D,
  StylizedPerson3D,
} from '../components/3d/heritage/CurzonHall3D';
import {
  ArchitectureCloseupScene3D,
  ConvocationNoNoScene3D,
  Dec16VictoryScene3D,
  Feb21MedicalRoadScene3D,
  FoundationStoneScene3D,
  KarachiAssemblyScene3D,
  March1971Scene3D,
  ModernChemLabScene3D,
  Partition1905MapScene3D,
  Partition1947MapScene3D,
  RacecourseRallyScene3D,
  ScienceLab1921Scene3D,
  Section144CampusScene3D,
} from '../components/3d/heritage/CurzonSpecialScenes3D';
import {
  CirclingBirds3D,
  ConstructionProps3D,
  DhakaCNG3D,
  ERA_MOODS,
  FacetedTree3D,
  HeritageSkyAndLights,
  HorseCarriage3D,
  ModernCar3D,
} from '../components/3d/heritage/HeritageProps3D';
import { getBanglaPlacardTexture } from '../components/3d/heritage/curzonTextures';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface CurzonCueSpec {
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
}

const CUE_FRAMES = 300; // 10 seconds per cue @ 30fps -> 24 * 300 = 7,200 frames (240.000s)

const CURZON_CUES: CurzonCueSpec[] = [
  {
    year: 'কার্জন হল',
    eraName: 'আজকের ঢাকা বিশ্ববিদ্যালয়',
    headline: 'ভাইসরয়ের হলে\nনো, নো!',
    subtitle: 'ব্রিটিশ ভাইসরয়ের নামে এই লাল ভবন, অথচ বাংলার জন্য প্রথম প্রতিবাদের চিৎকার উঠেছিল এই হলের ভেতরেই, নো, নো বলে!',
  },
  {
    year: 'ঢাকা বিশ্ববিদ্যালয়',
    eraName: 'শাহবাগ ও দোয়েল চত্বর',
    subtitle: 'ঢাকা বিশ্ববিদ্যালয়ের কথা উঠলেই চোখে ভাসে কার্জন হল। শাহবাগের পাশে লাল ইটের এই ভবন, আজ বিজ্ঞান অনুষদের প্রাণকেন্দ্র।',
  },
  {
    year: '১৯০৪',
    eraName: 'ব্রিটিশ আমলের রমনা',
    subtitle: 'গল্পের শুরু উনিশশো চার সালে। ভারতের ভাইসরয় লর্ড কার্জন তখন বাংলাকে ভাগ করার পরিকল্পনা নিয়ে পূর্ববঙ্গে এসেছেন।',
  },
  {
    year: '১৯ ফেব্রুয়ারি ১৯০৪',
    eraName: 'ভিত্তিপ্রস্তর স্থাপন',
    subtitle: 'উনিশশো চার সালের ঊনিশে ফেব্রুয়ারি, কার্জন নিজে এসে এই ভবনের ভিত্তিপ্রস্তর বসান। সেই পাথর আজও মূল দরজার পাশে আছে।',
  },
  {
    year: 'নির্মাণ শুরু',
    eraName: '১৯০৪–১৯০৮ · ভাওয়াল রাজাদের অনুদান',
    subtitle: 'খরচ হয়েছিল প্রায় তিন লাখ টাকা। তার অর্ধেক, দেড় লাখ টাকা দিয়েছিলেন ভাওয়ালের রাজকুমারেরা, কার্জনের নামেই হলের নাম রাখা হয়।',
  },
  {
    year: 'মোগল + ইউরোপীয়',
    eraName: 'ইন্দো-সারাসেনিক স্থাপত্য',
    subtitle: 'লাল ইটের গায়ে মোগল খিলান, গম্বুজ আর ইউরোপীয় নকশা একসঙ্গে মিশেছে। দেখলে মনে পড়ে ফতেহপুর সিক্রির রাজপ্রাসাদের কথা।',
  },
  {
    year: 'বঙ্গভঙ্গ ১৯০৫',
    eraName: '১৬ অক্টোবর · ঢাকার রাজধানী যাত্রা',
    subtitle: 'উনিশশো পাঁচ সালের ষোলোই অক্টোবর বঙ্গভঙ্গ কার্যকর হলো। ঢাকা হলো নতুন প্রদেশ পূর্ববঙ্গ ও আসামের রাজধানী, রমনা জুড়ে উঠতে লাগল নতুন ভবন।',
  },
  {
    year: '১৯০৮, নির্মাণ শেষ',
    eraName: 'টাউন হল নাকি পাঠাগার?',
    subtitle: 'উনিশশো আট সালে নির্মাণ শেষ হয়। ভবনটা টাউন হল হবে, নাকি ঢাকা কলেজের পাঠাগার, এই নিয়ে ইতিহাসবিদদের মধ্যে আজও মতভেদ আছে।',
  },
  {
    year: '১৯১১, বঙ্গভঙ্গ রদ',
    eraName: 'ঢাকা কলেজের ক্লাস শুরু',
    subtitle: 'কিন্তু উনিশশো এগারো সালে বঙ্গভঙ্গ রদ হয়ে গেল। রাজধানীর স্বপ্ন ভাঙল, আর কার্জন হলে শুরু হলো ঢাকা কলেজের ক্লাস।',
  },
  {
    year: '১৯২১, ঢাকা বিশ্ববিদ্যালয়',
    eraName: 'বিজ্ঞান অনুষদের নতুন জীবন',
    subtitle: 'উনিশশো একুশ সালের পয়লা জুলাই ঢাকা বিশ্ববিদ্যালয় চালু হলো। কার্জন হল পেল নতুন জীবন, গণিত, পদার্থ আর রসায়ন নিয়ে বিজ্ঞান অনুষদ।',
  },
  {
    year: 'উদ্ভিদ উদ্যান',
    eraName: 'পুকুর ও বারান্দার আড্ডা',
    subtitle: 'চারপাশে বাগান, পুকুর আর উদ্ভিদ উদ্যান। লাল ভবনের বারান্দায় তখন নতুন বিশ্ববিদ্যালয়ের ছাত্রদের আড্ডা আর পড়াশোনা।',
  },
  {
    year: '১৯৪৭, দেশভাগ',
    eraName: 'নতুন রাষ্ট্র ও ভাষার সংকট',
    subtitle: 'উনিশশো সাতচল্লিশে দেশভাগ হলো, জন্ম নিল পাকিস্তান। কিন্তু রাষ্ট্রভাষা নিয়ে শুরু হলো নতুন সংকট, উর্দু চাপিয়ে দেওয়ার চেষ্টা চলল।',
  },
  {
    year: 'ফেব্রুয়ারি ১৯৪৮, করাচি',
    eraName: 'গণপরিষদে ধীরেন্দ্রনাথ দত্ত',
    subtitle: 'উনিশশো আটচল্লিশের ফেব্রুয়ারিতে করাচির গণপরিষদে ধীরেন্দ্রনাথ দত্ত বাংলার পক্ষে কথা বললেন। ঢাকার ছাত্রদের মধ্যে ক্ষোভ ছড়িয়ে পড়ল।',
  },
  {
    year: '২১ মার্চ ১৯৪৮',
    eraName: 'রেসকোর্স ময়দানের জনসভা',
    subtitle: 'একুশে মার্চ রেসকোর্স ময়দানে জিন্নাহ ঘোষণা দিলেন, উর্দুই হবে একমাত্র রাষ্ট্রভাষা। ছাত্ররা মেনে নিতে পারল না সেই কথা।',
  },
  {
    year: '২৪ মার্চ ১৯৪৮',
    eraName: 'কার্জন হল সমাবর্তন · নো, নো!',
    subtitle: 'চব্বিশে মার্চ কার্জন হলে বিশেষ সমাবর্তনে জিন্নাহ আবার একই কথা বললেন। সঙ্গে সঙ্গে ছাত্ররা চিৎকার করে উঠল, নো, নো!',
  },
  {
    year: '১৯৫২, ১৪৪ ধারা',
    eraName: 'ছাত্রদের প্রতিবাদ ও ব্যারিকেড',
    subtitle: 'সেই প্রতিবাদ থেকেই ভাষা আন্দোলন আরও বড় হলো। বছর গড়িয়ে এলো উনিশশো বায়ান্ন, সরকার জারি করল একশো চুয়াল্লিশ ধারা।',
  },
  {
    year: '২১ ফেব্রুয়ারি ১৯৫২',
    eraName: 'অমর একুশে · ভাষা শহীদ',
    subtitle: 'একুশে ফেব্রুয়ারি ছাত্ররা মিছিল নিয়ে বের হলো। ঢাকা মেডিকেলের কাছে পুলিশের গুলিতে শহীদ হলেন সালাম, বরকত, রফিক, জব্বারসহ অনেকে।',
  },
  {
    year: '১৯৫৬, বাংলার স্বীকৃতি',
    eraName: 'সংবিধানে রাষ্ট্রভাষা বাংলা',
    subtitle: 'অবশেষে উনিশশো ছাপ্পান্ন সালে পাকিস্তানের সংবিধানে বাংলা পেল রাষ্ট্রভাষার মর্যাদা। কার্জন হলের সেই নো, নো বৃথা যায়নি।',
  },
  {
    year: 'ঊনসত্তরের গণঅভ্যুত্থান',
    eraName: 'ছাত্র-জনতার উত্তাল মিছিল',
    subtitle: 'এরপর ঊনসত্তরের গণঅভ্যুত্থানেও ঢাকা বিশ্ববিদ্যালয় ছিল আন্দোলনের কেন্দ্র। কার্জন হল নীরবে দেখেছে প্রতিটা সংগ্রামের দিন।',
  },
  {
    year: 'মার্চ ১৯৭১',
    eraName: '২ মার্চ পতাকা · ২৫ মার্চ কালরাত',
    subtitle: 'দুই মার্চ একাত্তরে বিশ্ববিদ্যালয়ে প্রথম উড়ল স্বাধীন বাংলার পতাকা। কিন্তু পঁচিশে মার্চ রাতে পাকিস্তানি বাহিনী ঝাঁপিয়ে পড়ল ক্যাম্পাসে।',
  },
  {
    year: '১৬ ডিসেম্বর ১৯৭১',
    eraName: 'শোক পেরিয়ে বিজয়ের সকাল',
    subtitle: 'সেই রাতে আর মুক্তিযুদ্ধ জুড়ে প্রাণ হারালেন বিশ্ববিদ্যালয়ের অনেক শিক্ষক, ছাত্র আর কর্মচারী। ষোলোই ডিসেম্বর এলো বিজয়, এলো বাংলাদেশ।',
  },
  {
    year: 'আজকের কার্জন হল',
    eraName: 'বিজ্ঞান ও রসায়ন অনুষদ',
    subtitle: 'আজও কার্জন হলে বিজ্ঞান ও জীববিজ্ঞান অনুষদের ক্লাস আর পরীক্ষা হয়। রসায়ন বিভাগের একাংশ এখনো এই লাল ভবনেই আছে।',
  },
  {
    year: 'সংরক্ষিত ঐতিহ্য',
    eraName: 'বাগান, পুকুর ও আধুনিক ঢাকা',
    subtitle: 'ভবনটা এখন সংরক্ষিত ঐতিহ্য, ইচ্ছেমতো ভাঙা বা বদলানো যায় না। বাগান আর পুকুর ঘেরা প্রাঙ্গণে প্রতিদিন আসে হাজারো শিক্ষার্থী।',
  },
  {
    year: 'একটা ভবন, অনেক জীবন',
    eraName: '১৯০৪ থেকে আজ — কার্জন হল',
    subtitle: 'একটা ভবন, কত জীবন, টাউন হলের স্বপ্ন, কলেজ, বিশ্ববিদ্যালয়, ভাষা সংগ্রাম। পরের ভিডিও কোনটা চান, আহসান মঞ্জিল, নাকি শহীদ মিনার?',
  },
];

const CURZON_MONTAGE_ERAS = [
  { yr: '১৯০৪', lbl: 'নির্মাণ' },
  { yr: '১৯২১', lbl: 'বিশ্ববিদ্যালয়' },
  { yr: '১৯৪৮', lbl: 'নো, নো' },
  { yr: 'আজ', lbl: 'ঐতিহ্য' },
];

/**
 * Deterministic per-frame 3D Camera Rig across all 24 cues (distinct cinematic motion on every cue!).
 */
const CurzonCameraRig: React.FC<{ cueIndex: number; p: number; localT: number }> = ({
  cueIndex,
  p,
  localT,
}) => {
  const { camera } = useThree();
  const e = Easing.inOut(Easing.sin)(Math.max(0, Math.min(1, p)));

  const lerp3 = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
    a[0] + (b[0] - a[0]) * e,
    a[1] + (b[1] - a[1]) * e,
    a[2] + (b[2] - a[2]) * e,
  ];

  let pos: [number, number, number] = [0, 7, 24];
  let tgt: [number, number, number] = [0, 4, -2];
  let fov = 44;

  switch (cueIndex) {
    case 0: // Hero Exterior Orbit & Push-In on Today's Curzon Hall
      pos = lerp3([-9.5, 6.2, 24.5], [4.2, 5.2, 16.5]);
      tgt = lerp3([0, 4.8, -1.5], [0, 4.6, -1.5]);
      fov = 44;
      break;
    case 1: // Aerial Establishing descending over Doel Chattar & Green Campus toward Curzon Hall
      pos = lerp3([-24, 24, 34], [-4.5, 11.5, 22]);
      tgt = lerp3([-4, 2.5, 2], [0, 4.5, -2.5]);
      fov = 46;
      break;
    case 2: // 1904 British Ramna Dirt Street — Tracking Lord Curzon's Horse Carriage
      pos = lerp3([-11, 4.2, 23.5], [6.5, 4.8, 22.0]);
      tgt = lerp3([-2.5, 2.2, 14.0], [1.5, 3.2, 4.0]);
      fov = 44;
      break;
    case 3: // 19 Feb 1904 Foundation Stone Macro Close-up (uncropped plaque + Curzon & Bhawal Princes)
      pos = lerp3([-3.2, 2.55, 7.6], [2.2, 2.25, 6.2]);
      tgt = [0, 1.85, -0.35];
      fov = 44;
      break;
    case 4: // 1904-1908 Construction with Scaffolding, Masons & Pulley Hoist
      pos = lerp3([11.5, 5.8, 21.5], [-8.5, 7.6, 18.8]);
      tgt = [0, 4.6, -1.5];
      fov = 44;
      break;
    case 5: // Mughal + European Architectural Detail Close-Up & Fatehpur Sikri Side-by-Side
      pos = lerp3([-2.6, 4.6, 14.4], [2.8, 4.2, 13.6]);
      tgt = [0.65, 3.3, 0.2];
      fov = 44;
      break;
    case 6: // 1905 Partition of Bengal Parchment Map Table
      pos = lerp3([-1.4, 8.2, 5.4], [1.5, 5.2, 3.2]);
      tgt = lerp3([0, 0.1, 0.2], [1.3, 0.2, 0.4]);
      fov = 42;
      break;
    case 7: // 1908 Completed Curzon Hall — Town Hall vs Library Signboard Debate
      pos = lerp3([6.8, 5.0, 26.2], [-6.2, 5.2, 24.5]);
      tgt = [0, 4.2, 0.5];
      fov = 44;
      break;
    case 8: // 1911 Partition Annulled — Flag Lowering & Dhaka College Students Entering
      pos = lerp3([9.5, 5.2, 19.5], [-3.2, 3.4, 14.8]);
      tgt = lerp3([3.8, 4.6, 3.5], [0, 2.8, 1.5]);
      fov = 44;
      break;
    case 9: // 1921 DU Science Faculty Lab Interior
      pos = lerp3([-3.4, 2.8, 5.2], [2.8, 2.5, 3.8]);
      tgt = [0, 1.85, -2.2];
      fov = 46;
      break;
    case 10: // Post-1921 Rear Botanical Garden & Curzon Hall Pond (Elevated lakeside 3/4 view showing teal pond, lilies, ghat & rear arches!)
      pos = lerp3([-13.5, 8.2, -26.5], [12.5, 7.8, -25.5]);
      tgt = [0, 0.8, -13.5];
      fov = 48;
      break;
    case 11: // 1947 Partition of India Map Table + Rising Pakistani Flag
      pos = lerp3([-2.0, 8.6, 5.2], [1.9, 4.8, 3.8]);
      tgt = lerp3([0, 0.1, 0.1], [1.9, 0.6, 0.2]);
      fov = 42;
      break;
    case 12: // Feb 1948 Karachi Constituent Assembly — Dhirendranath Datta Speaking
      pos = lerp3([3.4, 3.0, 7.6], [-2.0, 2.5, 5.8]);
      tgt = [0, 1.95, -1.2];
      fov = 46;
      break;
    case 13: // 21 March 1948 Racecourse Maidan Massive Rally
      pos = lerp3([-9.5, 6.2, 13.5], [6.2, 4.2, 8.2]);
      tgt = [0, 2.4, -3.6];
      fov = 46;
      break;
    case 14: // 24 March 1948 Curzon Hall Convocation Climax — Camera Pushes Down Aisle!
      pos = lerp3([0, 4.0, 11.4], [0, 3.2, 5.8]);
      tgt = lerp3([0, 2.5, -4.5], [0, 2.6, -1.2]);
      fov = 52;
      break;
    case 15: // 1952 Section 144 Campus Protest & Police Barricade
      pos = lerp3([-5.2, 3.8, 11.4], [4.2, 3.4, 9.8]);
      tgt = [0, 2.0, -0.5];
      fov = 46;
      break;
    case 16: // 21 Feb 1952 Dhaka Medical Road Solemn Tribute
      pos = lerp3([2.4, 3.6, 6.2], [-0.9, 1.75, 3.9]);
      tgt = lerp3([0, 1.2, -1.5], [0, 0.25, 1.1]);
      fov = 42;
      break;
    case 17: // 1956 Bengali State Language Recognition Celebration Outside Curzon Hall
      pos = lerp3([-7.8, 5.2, 24.5], [6.4, 5.8, 22.0]);
      tgt = [0, 4.2, 1.2];
      fov = 44;
      break;
    case 18: // 1969 Mass Uprising March Past Curzon Hall
      pos = lerp3([10.5, 5.4, 27.5], [-8.8, 6.0, 25.5]);
      tgt = [0, 4.2, 3.5];
      fov = 45;
      break;
    case 19: // March 1971: 2 March Bottala Flag -> 25 March Night Tank
      if (localT < 4.7) {
        const ep = Math.min(1, localT / 4.7);
        pos = [-5.8 + ep * 8.2, 3.6 + ep * 0.8, 13.8 - ep * 2.2];
        tgt = [0.4, 3.8, -0.6];
      } else {
        const ep = Math.min(1, (localT - 4.7) / 5.3);
        pos = [5.5 - ep * 4.5, 3.2 + ep * 1.2, 14.5 - ep * 2.0];
        tgt = [-3.0 + ep * 5.0, 1.6, 3.5];
      }
      fov = 45;
      break;
    case 20: // 16 Dec 1971: Pre-Dawn Memorial Candles -> Golden Victory Sunrise!
      if (localT < 4.2) {
        const ep = Math.min(1, localT / 4.2);
        pos = [-2.8 + ep * 5.2, 2.2 + ep * 0.5, 5.8 - ep * 1.0];
        tgt = [0, 1.5, -0.6];
      } else {
        const ep = Math.min(1, (localT - 4.2) / 5.8);
        pos = [-7.5 + ep * 11.5, 4.8 + ep * 2.4, 21.5 - ep * 3.0];
        tgt = [0, 4.6, -1.0];
      }
      fov = 45;
      break;
    case 21: // Present-Day Curzon Hall Chemistry Lab & Exam Hall Interior
      pos = lerp3([-3.8, 2.9, 5.8], [3.2, 2.7, 4.6]);
      tgt = lerp3([-0.6, 2.1, -3.2], [1.6, 2.2, -2.5]);
      fov = 46;
      break;
    case 22: // Aerial Protected Heritage Full Estate (Sweeping Front-High Arc showing Curzon Hall, Garden, Doel & Dhaka Skyline)
      pos = lerp3([22, 17, 28], [-20, 19, 22]);
      tgt = [0, 3.5, -2.5];
      fov = 46;
      break;
    case 23: // Four Lives Montage + Soaring Aerial Pull-Back Finale
    default:
      pos = lerp3([0, 6.2, 18.5], [14.5, 22.0, 36.0]);
      tgt = [0, 4.8, -2.5];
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

/**
 * Reusable 3D Signboard / Protest Banner Pole Prop for Exterior Cues (8, 9, 18, 19, 23).
 */
const ExteriorBanner3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  line1: string;
  line2?: string;
  bg?: string;
  fg?: string;
  border?: string;
  width?: number;
}> = ({ position, rotationY = 0, line1, line2 = '', bg = '#f7f1e3', fg = '#1e1b18', border = '#9a3412', width = 2.8 }) => {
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
 * Main 3D Stage Router dispatching ALL 24 Distinct Curzon Hall Scenes!
 */
const CurzonStage3D: React.FC<{ cueIndex: number; p: number; localT: number; globalT: number }> = ({
  cueIndex,
  p,
  localT,
  globalT,
}) => {
  // Specialized dedicated non-exterior / historical 3D scenes
  if (cueIndex === 3) return <FoundationStoneScene3D localT={localT} />;
  if (cueIndex === 5) return <ArchitectureCloseupScene3D localT={localT} />;
  if (cueIndex === 6) return <Partition1905MapScene3D localT={localT} />;
  if (cueIndex === 9) return <ScienceLab1921Scene3D localT={localT} />;
  if (cueIndex === 11) return <Partition1947MapScene3D localT={localT} />;
  if (cueIndex === 12) return <KarachiAssemblyScene3D localT={localT} />;
  if (cueIndex === 13) return <RacecourseRallyScene3D localT={localT} />;
  if (cueIndex === 14) return <ConvocationNoNoScene3D localT={localT} />;
  if (cueIndex === 15) return <Section144CampusScene3D localT={localT} />;
  if (cueIndex === 16) return <Feb21MedicalRoadScene3D localT={localT} />;
  if (cueIndex === 19) return <March1971Scene3D localT={localT} />;
  if (cueIndex === 20) return <Dec16VictoryScene3D localT={localT} />;
  if (cueIndex === 21) return <ModernChemLabScene3D localT={localT} />;

  // Cue 24 (index 23): 4-Era Montage cycling smoothly across 1904 -> 1921 -> 1948 -> Today!
  if (cueIndex === 23) {
    const seg = Math.min(3, Math.floor(p * 4));
    const moods = [ERA_MOODS.construction_day, ERA_MOODS.british_street, ERA_MOODS.pakistan_era, ERA_MOODS.golden_aerial];
    const flags: Array<'british' | 'pakistan' | 'bangladesh'> = ['british', 'british', 'pakistan', 'bangladesh'];
    const m = moods[seg];
    return (
      <group>
        <HeritageSkyAndLights mood={m} t={globalT} shadowRadius={34} />
        <CurzonHall3D
          t={globalT}
          variant={seg === 0 ? 'construction' : seg === 2 ? 'aged' : 'fresh'}
          buildProgress={seg === 0 ? 0.68 : 1.0}
          showScaffolding={seg === 0}
          flagEra={flags[seg]}
          showFrontGarden={seg > 0}
          showRearPond={seg === 3}
          showCampusContext={seg === 3}
          skylineDensity={seg === 3 ? 1.0 : seg === 2 ? 0.35 : 0.0}
          mood={m}
        />
        <RoyalPalm3D position={[-13.5, 0, 9.5]} height={6.8} />
        <RoyalPalm3D position={[13.5, 0, 9.5]} height={7.0} />
        <CirclingBirds3D t={globalT} count={8} centerY={14} />
      </group>
    );
  }

  // Exterior Curzon Hall scenes tailored to each exact historical cue (0, 1, 2, 4, 7, 8, 10, 17, 18, 22)
  const moodMap: Record<number, typeof ERA_MOODS.present_bright> = {
    0: ERA_MOODS.present_bright,
    1: ERA_MOODS.golden_aerial,
    2: ERA_MOODS.british_street,
    4: ERA_MOODS.construction_day,
    7: ERA_MOODS.mughal_golden,
    8: ERA_MOODS.british_street,
    10: ERA_MOODS.tomb_twilight,
    17: ERA_MOODS.mughal_golden,
    18: ERA_MOODS.pakistan_era,
    22: ERA_MOODS.golden_aerial,
  };
  const mood = moodMap[cueIndex] ?? ERA_MOODS.present_bright;

  const isBritish = cueIndex === 2 || cueIndex === 4 || cueIndex === 7 || cueIndex === 8 || cueIndex === 10;
  const isPakistan = cueIndex === 17 || cueIndex === 18;
  const flagEra = isBritish ? 'british' : isPakistan ? 'pakistan' : 'bangladesh';
  const flagHeightFrac = cueIndex === 8 ? Math.max(0.28, 1.0 - p * 0.72) : 1.0;

  return (
    <group>
      <HeritageSkyAndLights mood={mood} t={globalT} shadowRadius={cueIndex === 1 || cueIndex === 22 ? 36 : 26} />
      <CurzonHall3D
        t={globalT}
        variant={cueIndex === 4 ? 'construction' : isPakistan ? 'aged' : 'fresh'}
        buildProgress={cueIndex === 2 ? 0.2 : cueIndex === 4 ? 0.56 + p * 0.24 : 1.0}
        showScaffolding={cueIndex === 4}
        flagEra={cueIndex === 2 ? 'british' : flagEra}
        flagHeightFrac={flagHeightFrac}
        warmInteriorGlow={cueIndex === 0 || cueIndex === 10}
        showFrontGarden={cueIndex !== 2 && cueIndex !== 4}
        showRearPond={cueIndex === 10 || cueIndex === 22}
        showCampusContext={cueIndex === 1 || cueIndex === 22}
        skylineDensity={
          cueIndex === 0 || cueIndex === 1 || cueIndex === 22
            ? 1.0
            : cueIndex === 17 || cueIndex === 18
            ? 0.42
            : 0.0
        }
        mood={mood}
      />

      {/* Lush Signature Curzon Hall Campus Trees & Palms */}
      <RoyalPalm3D position={[-13.8, 0, 8.2]} height={6.6} />
      <RoyalPalm3D position={[13.8, 0, 8.2]} height={6.8} />
      <FacetedTree3D position={[-16.2, 0, -4.5]} scale={1.45} />
      <FacetedTree3D position={[16.2, 0, -4.5]} scale={1.5} />
      <FacetedTree3D position={[-14.5, 0, -14.5]} scale={1.6} />
      <FacetedTree3D position={[14.5, 0, -14.5]} scale={1.55} />

      {/* CUE 1 (index 0): Today's Curzon Hall — Modern Students, Rickshaw, CNG & Subtle Echo Rings */}
      {cueIndex === 0 && (
        <group>
          <DhakaRickshaw3D position={[-8.5 + localT * 1.4, 0, 15.2]} hoodColor="#c81e3a" scale={1.08} />
          <DhakaCNG3D position={[11.5 - localT * 1.6, 0, 17.2]} rotationY={Math.PI} scale={1.05} />
          <StylizedPerson3D position={[-3.4, 0, 8.8]} shirtColor="#2563eb" pantsColor="#1e293b" walkPhase={localT * 4.5} scale={1.04} />
          <StylizedPerson3D position={[-1.9, 0, 9.5]} shirtColor="#e11d48" pantsColor="#1f2937" walkPhase={localT * 4.2 + 1} scale={1.0} />
          <StylizedPerson3D position={[2.2, 0, 8.2]} shirtColor="#0f766e" pantsColor="#1e293b" walkPhase={localT * 4.6 + 2} scale={1.02} />
          <StylizedPerson3D position={[4.1, 0, 10.2]} shirtColor="#f59e0b" pantsColor="#1e293b" walkPhase={localT * 4.0 + 3} scale={1.0} />
          {/* Subtle golden sound-wave ripple pulsing softly out from central archway hinting at "No, No!" */}
          <mesh position={[0, 3.0, 2.6]} scale={[1 + (localT % 2.2) * 0.7, 1 + (localT % 2.2) * 0.7, 1]}>
            <ringGeometry args={[1.4, 1.52, 32]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.48 * (1 - (localT % 2.2) / 2.2)} side={THREE.DoubleSide} />
          </mesh>
          <CirclingBirds3D t={globalT} count={6} centerY={14} />
        </group>
      )}

      {/* CUE 2 (index 1): Aerial Establishing over Doel Chattar, Shahbagh & Green DU Campus */}
      {cueIndex === 1 && (
        <group>
          <ModernCar3D position={[-22 + localT * 3.8, 0, 15.4]} color="#e2e8f0" />
          <ModernCar3D position={[18 - localT * 3.4, 0, 17.2]} rotationY={Math.PI} color="#1e3a8a" />
          <DhakaRickshaw3D position={[-4 + localT * 1.1, 0, 15.4]} hoodColor="#0f766e" />
          <FacetedTree3D position={[-22, 0, 4]} scale={1.8} />
          <FacetedTree3D position={[-20, 0, -6]} scale={1.7} />
          <FacetedTree3D position={[22, 0, 6]} scale={1.75} />
          <FacetedTree3D position={[21, 0, -8]} scale={1.8} />
          <CirclingBirds3D t={globalT} count={8} centerY={17} />
        </group>
      )}

      {/* CUE 3 (index 2): 1904 British Ramna Dirt Road — Lord Curzon Arriving by Horse Carriage */}
      {cueIndex === 2 && (
        <group>
          <HorseCarriage3D position={[-9.5 + localT * 1.65, 0, 15.4]} t={localT} scale={1.2} />
          {/* British officials & local Bengali gentry in dhoti-panjabi watching on cleared field */}
          <StylizedPerson3D position={[-4.2, 0, 11.2]} shirtColor="#f4efe4" pantsColor="#ede6d5" scale={1.06} />
          <StylizedPerson3D position={[-2.6, 0, 11.6]} shirtColor="#e5dbc5" pantsColor="#efe8d8" scale={1.04} />
          <StylizedPerson3D position={[2.8, 0, 11.0]} shirtColor="#d9c6a3" pantsColor="#3b3328" scale={1.08} hat />
          <StylizedPerson3D position={[4.5, 0, 11.5]} shirtColor="#f1ece2" pantsColor="#262c38" scale={1.06} hat />
          {/* Early cleared-ground brick piles & timber stakes marking foundation footprint */}
          <ConstructionProps3D t={localT} />
        </group>
      )}

      {/* CUE 5 (index 4): 1904-1908 Active Construction — Scaffolding, Brick Carriers, Pulley Hoist */}
      {cueIndex === 4 && (
        <group>
          <ConstructionProps3D t={localT} />
          <StylizedPerson3D position={[-5.2 + localT * 0.5, 0, 8.6]} shirtColor="#e6dcc8" pantsColor="#6b5842" walkPhase={localT * 5.2} carryingBrick scale={1.04} />
          <StylizedPerson3D position={[-1.4 + localT * 0.4, 0, 9.4]} shirtColor="#d9cbb0" pantsColor="#5a4936" walkPhase={localT * 5.5 + 1} carryingBrick scale={1.04} />
          <StylizedPerson3D position={[2.4 - localT * 0.45, 0, 8.9]} shirtColor="#ebe2cf" pantsColor="#6e5a44" walkPhase={localT * 5.0 + 2} carryingBrick scale={1.04} />
          {/* Masons working up on scaffolding planks */}
          <StylizedPerson3D position={[-3.2, 2.35, 2.35]} shirtColor="#d8c9ae" pantsColor="#544434" scale={0.95} />
          <StylizedPerson3D position={[3.4, 4.65, 2.35]} shirtColor="#e5d9c3" pantsColor="#544434" scale={0.95} />
        </group>
      )}

      {/* CUE 8 (index 7): 1908 Completed Curzon Hall — Town Hall vs Library Signboard Debate! */}
      {cueIndex === 7 && (
        <group>
          <HorseCarriage3D position={[-10.5 + localT * 1.4, 0, 15.8]} t={localT} scale={1.12} />
          <ExteriorBanner3D position={[-2.6, 0.9, 8.8]} rotationY={0.14} line1="টাউন হল?" line2="আহমদ হাসান দানী" bg="#fef3c7" fg="#78350f" border="#b45309" width={2.45} />
          <ExteriorBanner3D position={[2.6, 0.9, 8.8]} rotationY={-0.14} line1="ঢাকা কলেজ পাঠাগার?" line2="শরীফ উদ্দিন আহমেদ" bg="#e0f2fe" fg="#0c4a6e" border="#0369a1" width={2.45} />
          <StylizedPerson3D position={[-1.4, 0, 11.4]} shirtColor="#f1eae0" pantsColor="#3b3630" scale={1.05} hat />
          <StylizedPerson3D position={[1.4, 0, 11.4]} shirtColor="#ebe3d2" pantsColor="#d9d0be" scale={1.05} />
        </group>
      )}

      {/* CUE 9 (index 8): 1911 Partition Annulled — Flag Lowering, Dhaka College Students Carrying Books */}
      {cueIndex === 8 && (
        <group>
          <ExteriorBanner3D position={[-5.2, 0, 9.6]} rotationY={0.18} line1="ঢাকা কলেজ · ১৯১১" line2="বঙ্গভঙ্গ রদ" bg="#f5efe0" fg="#1f2937" border="#475569" width={2.9} />
          {[
            [-2.4, 10.8 - localT * 0.45, '#f6f2e8'],
            [-0.8, 11.6 - localT * 0.42, '#e8e2d4'],
            [0.9, 10.4 - localT * 0.48, '#f4efe2'],
            [2.4, 11.8 - localT * 0.4, '#dde4ec'],
            [-1.5, 13.0 - localT * 0.44, '#efe9da'],
          ].map(([sx, sz, col], i) => (
            <StylizedPerson3D
              key={`dc-${i}`}
              position={[sx as number, 0, sz as number]}
              shirtColor={col as string}
              pantsColor="#dfd7c6"
              rotationY={Math.PI}
              walkPhase={localT * 4.5 + i}
              scale={1.04}
            />
          ))}
        </group>
      )}

      {/* CUE 11 (index 10): Post-1921 Rear Botanical Garden, Pond & Students Chatting on Veranda */}
      {cueIndex === 10 && (
        <group>
          {/* Extra lush botanical garden trees surrounding the rear pond */}
          <FacetedTree3D position={[-11.5, 0, -18.5]} scale={1.55} />
          <FacetedTree3D position={[11.5, 0, -19.0]} scale={1.65} />
          <RoyalPalm3D position={[-9.5, 0, -11.0]} height={6.8} />
          <RoyalPalm3D position={[9.5, 0, -11.0]} height={7.1} />
          {/* Students strolling & chatting near pond ghat & veranda in golden afternoon light */}
          <StylizedPerson3D position={[-3.2, 0, -9.8]} shirtColor="#f4efe2" pantsColor="#d9d1c0" rotationY={0.4} scale={1.05} />
          <StylizedPerson3D position={[-1.9, 0, -9.5]} shirtColor="#dce6f2" pantsColor="#2d3748" rotationY={-0.6} scale={1.04} />
          <StylizedPerson3D position={[2.8, 0, -10.2]} shirtColor="#efe5d1" pantsColor="#dfd7c4" rotationY={0.8} scale={1.05} />
          <StylizedPerson3D position={[4.1, 0, -10.0]} shirtColor="#e5f0e5" pantsColor="#374151" rotationY={-0.5} scale={1.03} />
          <CirclingBirds3D t={globalT} count={5} centerY={12} />
        </group>
      )}

      {/* CUE 18 (index 17): 1956 State Language Recognition Celebration Outside Curzon Hall */}
      {cueIndex === 17 && (
        <group>
          <ExteriorBanner3D position={[0, 1.0, 8.2]} line1="রাষ্ট্রভাষা বাংলা — ১৯৫৬" line2="সংবিধানে বাংলার স্বীকৃতি" bg="#065f46" fg="#fef08a" border="#facc15" width={4.0} />
          {[
            [-4.6, 11.4, '#f8fafc'],
            [-3.1, 12.2, '#e0f2fe'],
            [-1.6, 11.8, '#fef3c7'],
            [0.1, 12.6, '#f1f5f9'],
            [1.7, 11.6, '#dcfce7'],
            [3.2, 12.3, '#f8fafc'],
            [4.7, 11.5, '#fde68a'],
          ].map(([sx, sz, col], i) => (
            <group key={`c56-${i}`} position={[sx as number, Math.abs(Math.sin(localT * 5.8 + i)) * 0.14, sz as number]}>
              <StylizedPerson3D position={[0, 0, 0]} shirtColor={col as string} pantsColor="#1f2937" rotationY={Math.PI} scale={1.05} />
            </group>
          ))}
        </group>
      )}

      {/* CUE 19 (index 18): 1969 Mass Uprising March Sweeping Past Curzon Hall */}
      {cueIndex === 18 && (
        <group position={[-4.5 + localT * 0.9, 0, 0]}>
          <ExteriorBanner3D position={[0, 1.35, 11.8]} line1="গণঅভ্যুত্থান ১৯৬৯" line2="ছাত্র-জনতার সংগ্রাম" bg="#991b1b" fg="#ffffff" border="#facc15" width={3.6} />
          {Array.from({ length: 14 }).map((_, i) => {
            const row = Math.floor(i / 7);
            const col = (i % 7) - 3;
            const shirts = ['#f8fafc', '#e2e8f0', '#fef3c7', '#fee2e2', '#dcfce7', '#dbeafe', '#f3e8ff'];
            return (
              <StylizedPerson3D
                key={`m69-${i}`}
                position={[col * 1.55, 0, 15.8 + row * 1.65]}
                shirtColor={shirts[i % shirts.length]}
                pantsColor="#1e293b"
                rotationY={Math.PI / 2}
                walkPhase={localT * 5.5 + i}
                scale={1.05}
              />
            );
          })}
        </group>
      )}

      {/* CUE 23 (index 22): Aerial Protected Heritage — Garden, Pond, Modern Dhaka & Students */}
      {cueIndex === 22 && (
        <group>
          <ExteriorBanner3D position={[-6.4, 0, 11.2]} rotationY={0.25} line1="সংরক্ষিত ঐতিহ্য" line2="কার্জন হল · ঢাকা বিশ্ববিদ্যালয়" bg="#14532d" fg="#fef08a" border="#facc15" width={3.4} />
          <ModernCar3D position={[-14 + localT * 3.2, 0, 15.6]} color="#f1f5f9" />
          <DhakaRickshaw3D position={[9 - localT * 1.2, 0, 17.0]} rotationY={Math.PI} hoodColor="#be123c" />
          {[
            [-3.5, 9.2, '#2563eb'],
            [-1.2, 8.6, '#e11d48'],
            [1.6, 9.5, '#16a34a'],
            [3.8, 8.8, '#f59e0b'],
            [-2.4, -10.2, '#7c3aed'],
            [2.2, -10.5, '#0284c7'],
          ].map(([px, pz, col], i) => (
            <StylizedPerson3D
              key={`st23-${i}`}
              position={[px as number, 0, pz as number]}
              shirtColor={col as string}
              pantsColor="#1e293b"
              walkPhase={localT * 4.2 + i}
              scale={1.02}
            />
          ))}
          <CirclingBirds3D t={globalT} count={7} centerY={16} />
        </group>
      )}
    </group>
  );
};

/**
 * Full 240-Second (4-Minute, 7,200-Frame @ 30fps, 1080×1920) Episode 02: Curzon Hall True 3D Composition.
 */
export const CurzonHallHeritage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const cueIndex = Math.min(CURZON_CUES.length - 1, Math.floor(frame / CUE_FRAMES));
  const cueFrame = frame - cueIndex * CUE_FRAMES;
  const p = cueFrame / Math.max(1, CUE_FRAMES - 1);
  const localT = cueFrame / fps;
  const globalT = frame / fps;
  const spec = CURZON_CUES[cueIndex];

  const montageActiveEra = cueIndex === 23 ? Math.min(3, Math.floor(p * 4)) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#11161b' }}>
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
        camera={{ fov: 44, near: 0.1, far: 260, position: [0, 7, 24] }}
      >
        <CurzonCameraRig cueIndex={cueIndex} p={p} localT={localT} />
        <CurzonStage3D cueIndex={cueIndex} p={p} localT={localT} globalT={globalT} />
      </ThreeCanvas>

      <HeritageOverlays
        cueIndex={cueIndex}
        totalCues={CURZON_CUES.length}
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        year={spec.year}
        eraName={spec.eraName}
        subtitle={spec.subtitle}
        headline={spec.headline}
        badge="একটা ভবন, একাধিক জীবন"
        montageActiveEra={montageActiveEra}
        montageEras={CURZON_MONTAGE_ERAS}
      />

      <CinemaTransitionVeil
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        isFirst={cueIndex === 0}
        isLast={cueIndex === CURZON_CUES.length - 1}
      />
    </AbsoluteFill>
  );
};

/**
 * Dedicated 1080×1920 Curzon Hall 3D Close-Up Thumbnail Composition:
 * - Dramatic golden-hour 3D close-up of Curzon Hall crimson arches, domes, chhatris & Bangladesh flag
 * - Big bold Bangla hook: "ভাইসরয়ের হলে নো, নো!"
 * - Top series badge: "একটা ভবন, একাধিক জীবন | কার্জন হল"
 */
const ThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-7.8, 6.6, 25.2);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 44;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(0.4, 5.4, -1.6);
  return null;
};

export const CurzonHall3DThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const mood = ERA_MOODS.golden_aerial;

  return (
    <AbsoluteFill style={{ backgroundColor: '#181410' }}>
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
        camera={{ fov: 43, near: 0.1, far: 250, position: [-5.8, 5.4, 15.2] }}
      >
        <ThumbCam />
        <HeritageSkyAndLights mood={mood} t={2.4} shadowRadius={26} />
        <CurzonHall3D
          t={2.4}
          variant="fresh"
          flagEra="bangladesh"
          warmInteriorGlow
          showFrontGarden
          skylineDensity={0.75}
          mood={mood}
        />
        <RoyalPalm3D position={[-12.5, 0, 7.6]} height={6.8} />
        <RoyalPalm3D position={[12.5, 0, 7.6]} height={7.0} />
        <StylizedPerson3D position={[-3.2, 0, 8.2]} shirtColor="#2563eb" pantsColor="#1e293b" scale={1.04} />
        <StylizedPerson3D position={[2.6, 0, 8.5]} shirtColor="#e11d48" pantsColor="#1e293b" scale={1.02} />
        <CirclingBirds3D t={2.4} count={7} centerY={13} />
      </ThreeCanvas>

      {/* Rich cinematic top & bottom vignettes */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(12,10,8,0.68) 0%, rgba(12,10,8,0.12) 34%, rgba(12,10,8,0.08) 60%, rgba(12,10,8,0.86) 100%)',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        {/* Top Series Badge: একটা ভবন, একাধিক জীবন | কার্জন হল */}
        <div style={{ position: 'absolute', top: 76, left: 48, right: 48, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(14, 24, 20, 0.78)',
              border: '2px solid rgba(255, 216, 74, 0.78)',
              borderRadius: 999,
              padding: '12px 30px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
            }}
          >
            <div style={{ width: 6, height: 30, borderRadius: 3, background: '#FFD84A' }} />
            <span style={{ color: '#FFF7E0', fontSize: 30, fontWeight: 700, letterSpacing: 0.3 }}>
              একটা ভবন, একাধিক জীবন | কার্জন হল
            </span>
          </div>
        </div>

        {/* Big Dramatic Bangla Hook Headline */}
        <div
          style={{
            position: 'absolute',
            bottom: 140,
            left: 48,
            right: 48,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 108,
              fontWeight: 700,
              color: '#FFD84A',
              lineHeight: 1.08,
              textShadow:
                '-4px -4px 0 #160d0a, 4px -4px 0 #160d0a, -4px 4px 0 #160d0a, 4px 4px 0 #160d0a, 0 12px 32px rgba(0,0,0,0.88)',
            }}
          >
            ভাইসরয়ের হলে
          </div>
          <div
            style={{
              fontSize: 122,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.08,
              marginTop: 4,
              textShadow:
                '-4px -4px 0 #7f1d1d, 4px -4px 0 #7f1d1d, -4px 4px 0 #7f1d1d, 4px 4px 0 #7f1d1d, 0 14px 36px rgba(0,0,0,0.9)',
            }}
          >
            নো, নো!
          </div>
          <div
            style={{
              marginTop: 22,
              display: 'inline-block',
              padding: '10px 30px',
              borderRadius: 999,
              background: 'rgba(153, 27, 27, 0.88)',
              border: '2px solid rgba(255, 216, 74, 0.85)',
              color: '#FFFBEB',
              fontSize: 32,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            ১৯০৪ থেকে আজ · ৪ মিনিটে পুরো ইতিহাস
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
