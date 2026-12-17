import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DhakaBus3D,
  IntercityTrain3D,
  KamalapurStation3D,
  SteamTrain3D,
} from '../components/3d/heritage/KamalapurStation3D';
import {
  ArchitectOffice1960sScene3D,
  EidHomecomingScene3D,
  Fulbaria1885Scene3D,
  FulbariaCrowded1947Scene3D,
  FulbariaStationModel3D,
  ICDContainerYardScene3D,
  Protest2020Scene3D,
  PrototypeLoadTestScene3D,
  RailMap1886Scene3D,
  SteamTrain1885Scene3D,
  TicketConcourseScene3D,
  TrackLaying1958Scene3D,
  UmbrellaShellModelScene3D,
} from '../components/3d/heritage/KamalapurSpecialScenes3D';
import { DhakaRickshaw3D, StylizedPerson3D } from '../components/3d/heritage/CurzonHall3D';
import {
  CirclingBirds3D,
  ConstructionProps3D,
  ERA_MOODS,
  FacetedTree3D,
  HeritageSkyAndLights,
  ModernCar3D,
} from '../components/3d/heritage/HeritageProps3D';
import { getBanglaPlacardTexture } from '../components/3d/heritage/curzonTextures';
import { getDepartureBoardTexture } from '../components/3d/heritage/kamalapurTextures';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface KamalapurCueSpec {
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
}

const CUE_FRAMES = 300; // 10s @ 30fps -> 24 * 300 = 7,200 frames (240.000s)

const KAMALAPUR_CUES: KamalapurCueSpec[] = [
  {
    year: 'কমলাপুর রেলস্টেশন',
    eraName: '৩৬টি ছাতা-খোলস · আধুনিক ঢাকা',
    headline: 'বাংলাদেশের চেয়েও\nবুড়ো স্টেশন!',
    subtitle: 'এই স্টেশনের ছাদ দেখলে মনে হয় সারি সারি ছাতা, অথচ এই ভবন বাংলাদেশের চেয়েও বয়সে বড়, আর নকশা করেছিলেন দুই আমেরিকান!',
  },
  {
    year: 'দেশের ব্যস্ততম স্টেশন',
    eraName: 'মতিঝিল ও কেন্দ্রীয় রেলপথ',
    subtitle: 'আজ কমলাপুর দেশের সবচেয়ে বড় আর ব্যস্ত রেলস্টেশন। প্রতিদিন লাখের বেশি মানুষ এখান থেকে যাত্রা শুরু করে, সারা দেশে ছড়িয়ে পড়ে।',
  },
  {
    year: '১৮৮৫, ফুলবাড়িয়া',
    eraName: 'ঢাকার প্রথম রেলস্টেশন',
    subtitle: 'কিন্তু ঢাকার প্রথম স্টেশন এটা নয়। গল্পের শুরু আঠারোশো পঁচাশি সালে, ফুলবাড়িয়ায়, তখনকার শহরের একেবারে কিনারায়।',
  },
  {
    year: 'ঢাকা-নারায়ণগঞ্জ প্রথম লাইন',
    eraName: 'বাষ্পচালিত ইঞ্জিন ও পাটের যুগ',
    subtitle: 'সে বছর ঢাকা থেকে নারায়ণগঞ্জ পর্যন্ত প্রথম রেললাইন চালু হলো। বাষ্পচালিত ইঞ্জিন, মিটারগেজ লাইন, পাট আর যাত্রী বহনের নতুন যুগ।',
  },
  {
    year: '১৮৮৬, ময়মনসিংহ পর্যন্ত',
    eraName: 'ঢাকা স্টেট রেলওয়ে',
    subtitle: 'পরের বছর লাইন গেল ময়মনসিংহ পর্যন্ত। ফুলবাড়িয়া হয়ে উঠল ঢাকার দরজা, স্টেশনের সামনে মাত্র তিনটি লাইন, তবু ভিড় বাড়ছিল প্রতিদিন।',
  },
  {
    year: '১৯৪৭, দেশভাগ',
    eraName: 'ঘনবসতির চাপে ফুলবাড়িয়া',
    subtitle: 'উনিশশো সাতচল্লিশে দেশভাগের পর ঢাকা হলো পূর্ববঙ্গের রাজধানী। ফুলবাড়িয়ার চারপাশে জনবসতি ঘন হয়ে গেল, ট্রেন চলাচলেই বাধা পড়তে লাগল।',
  },
  {
    year: '১৯৫৮, লাইন সরানো শুরু',
    eraName: 'তেজগাঁও · খিলগাঁও · কমলাপুর',
    subtitle: 'তাই নতুন কেন্দ্রীয় স্টেশনের পরিকল্পনা হলো কমলাপুরে। উনিশশো আটান্ন সাল থেকে লাইন সরানো শুরু হলো তেজগাঁও থেকে খিলগাঁও হয়ে কমলাপুরের দিকে।',
  },
  {
    year: 'দুই আমেরিকান স্থপতি',
    eraName: 'ড্যানিয়েল ডানহাম ও রবার্ট বুঘি',
    subtitle: 'নকশার দায়িত্ব পেল মার্কিন প্রতিষ্ঠান লুই বার্জার। এলেন দুই তরুণ আমেরিকান স্থপতি, ড্যানিয়েল ডানহাম আর রবার্ট বুঘি।',
  },
  {
    year: 'ছাতার আকৃতির ছাদ',
    eraName: 'বর্ষা ও গরমের সমাধান',
    subtitle: 'তাদের চ্যালেঞ্জ ছিল গরম আর বর্ষার দেশে বিশাল ছাদ, যাতে আলো বাতাস ঢোকে, বৃষ্টি ঠেকায়। সমাধান এলো ছাতার আকৃতির কংক্রিটের খোলসে।',
  },
  {
    year: '৩৬টি খোলস, ৪৯টি স্তম্ভ',
    eraName: '১৮ মিটার উঁচু ইসলামি খিলান বক্ররেখা',
    subtitle: 'ছত্রিশটি খোলস, ঊনপঞ্চাশটি স্তম্ভের ওপর দাঁড়িয়ে, উচ্চতা প্রায় আঠারো মিটার। দেখতে যেন সারি সারি ছাতা, আবার ইসলামি খিলানের ছোঁয়াও আছে।',
  },
  {
    year: 'আগে নমুনা পরীক্ষা',
    eraName: 'পাতলা কংক্রিটের শক্তি যাচাই',
    subtitle: 'সন্দেহ ছিল, এত পাতলা কংক্রিটের ছাদ টিকবে তো? তাই আগে ছোট আকারের নমুনা বানিয়ে পরীক্ষা করা হলো, তারপর শুরু হলো আসল নির্মাণ।',
  },
  {
    year: 'ধানখেতের মাঝে স্টেশন',
    eraName: 'খরচ প্রায় ৫ কোটি ৩০ লাখ টাকা',
    subtitle: 'ধানখেতের মাঝে গড়ে উঠল বিশাল স্টেশন। খরচ হয়েছিল প্রায় পাঁচ কোটি ত্রিশ লাখ টাকা, তখনকার দিনে সে এক বিশাল অঙ্ক।',
  },
  {
    year: '২৭ এপ্রিল ১৯৬৮',
    eraName: 'কমলাপুর স্টেশনের উদ্বোধন',
    subtitle: 'উনিশশো আটষট্টি সালের সাতাশে এপ্রিল উদ্বোধন হলো কমলাপুর স্টেশন। উপস্থিত ছিলেন পাকিস্তানের প্রেসিডেন্ট আইয়ুব খান, উদ্বোধন করেন গভর্নর আবদুল মোনেম খান।',
  },
  {
    year: '১ মে ১৯৬৮',
    eraName: 'ফুলবাড়িয়া বন্ধ · কমলাপুরে প্রথম ট্রেন',
    subtitle: 'পয়লা মে থেকে ট্রেন চলাচল শুরু, আর সেদিনই বন্ধ হয়ে গেল ফুলবাড়িয়া স্টেশন। তিরাশি বছরের পুরনো দরজা বন্ধ, নতুন দরজা খুলল কমলাপুরে।',
  },
  {
    year: '১৯৭১, মুক্তিযুদ্ধ',
    eraName: 'নীরব সাক্ষী ও মানুষের যাত্রা',
    subtitle: 'কিন্তু এই স্টেশনের বয়স তখন মাত্র তিন বছর, এলো উনিশশো একাত্তর। মুক্তিযুদ্ধের সময় এই স্টেশন সাক্ষী হয়েছে হত্যাযজ্ঞ আর মানুষের পালিয়ে যাওয়ার।',
  },
  {
    year: 'বিজয়ের পর',
    eraName: 'স্বাধীন বাংলা ও প্রথম আইসিডি',
    subtitle: 'বিজয়ের পর স্বাধীন বাংলাদেশে কমলাপুর হয়ে উঠল দেশের প্রধান রেল দরজা। এখানেই গড়ে উঠল দেশের প্রথম ইনল্যান্ড কনটেইনার ডিপো।',
  },
  {
    year: 'আন্তঃনগর যুগ',
    eraName: 'চট্টগ্রাম · সিলেট · রাজশাহী · খুলনা',
    subtitle: 'ধীরে ধীরে বাষ্পের ইঞ্জিন বিদায় নিল, এলো ডিজেল, তারপর আধুনিক আন্তঃনগর ট্রেন। চট্টগ্রাম, সিলেট, রাজশাহী, খুলনা, সব পথের শুরু এখান থেকে।',
  },
  {
    year: 'ঈদে বাড়ি ফেরা',
    eraName: 'হাজারো মানুষের আবেগের নাম',
    subtitle: 'ঈদের সময় এই স্টেশনে মানুষের ঢল নামে। ব্যাগ হাতে হাজারো মানুষ, বাড়ি ফেরার টান, কমলাপুর তখন শুধু স্টেশন নয়, আবেগের নাম।',
  },
  {
    year: '২০২০, ভাঙার খবর',
    eraName: 'ঐতিহ্য বাঁচাতে স্থপতিদের প্রতিবাদ',
    subtitle: 'দুই হাজার বিশ সালে হঠাৎ খবর এলো, মেট্রোরেলের জন্য এই ভবন ভেঙে ফেলা হবে। স্থপতিরা প্রতিবাদ করলেন, এটা ঢাকার ইতিহাস, ভাঙা যাবে না।',
  },
  {
    year: 'ছাদ বাঁচল',
    eraName: 'পাশেই উঠছে মেট্রোরেল স্টেশন',
    subtitle: 'প্রতিবাদের মুখে ভাঙার সিদ্ধান্ত পিছিয়ে গেল। ছাতার ছাদ বাঁচল, আর স্টেশনের পাশেই উঠতে শুরু করল মেট্রোরেলের নতুন স্টেশন।',
  },
  {
    year: 'মাল্টিমোডাল হাব',
    eraName: 'ট্রেন · মেট্রোরেল · বাস একসঙ্গে',
    subtitle: 'এখন মতিঝিল থেকে মেট্রোরেল সম্প্রসারিত হচ্ছে কমলাপুর পর্যন্ত। ট্রেন, মেট্রো আর বাস মিলে এখানে গড়ে উঠছে বিশাল মাল্টিমোডাল হাব।',
  },
  {
    year: 'প্রতিদিন লাখো যাত্রী',
    eraName: 'টিকিট কাউন্টার ও ৬৮ সালের ছাদ',
    subtitle: 'আজ কমলাপুরে প্রতিদিন গড়ে এক লাখের বেশি যাত্রী যাতায়াত করে। দেশের সবচেয়ে ব্যস্ত পরিবহন কেন্দ্র, তবু ছাদটা সেই আটষট্টি সালেরই।',
  },
  {
    year: 'বিদায় আর ফিরে আসা',
    eraName: 'অর্ধশতাব্দীর আলো-ছায়া',
    subtitle: 'অর্ধশতাব্দীর বেশি সময় ধরে এই ছাতার নিচে কত বিদায়, কত ফিরে আসা। ঢাকায় ঢোকার প্রথম ছবি অনেকের কাছেই এই স্টেশনের ছাদ।',
  },
  {
    year: 'একটা স্টেশন, অনেক জীবন',
    eraName: 'পাঁচ যুগের গল্প — কমলাপুর',
    subtitle: 'একটা স্টেশন, কত জীবন, ধানখেতের মাঝে জন্ম, যুদ্ধের সাক্ষী, তারপর দেশের দরজা। পরের ভিডিও কোনটা চান, শহীদ মিনার, নাকি অপরাজেয় বাংলা?',
  },
];

const KAMALAPUR_FIVE_ERAS = [
  { yr: '১৮৮৫', lbl: 'ফুলবাড়িয়া' },
  { yr: '১৯৬৪', lbl: 'নির্মাণ' },
  { yr: '১৯৬৮', lbl: 'উদ্বোধন' },
  { yr: 'ঈদ', lbl: 'বাড়ি ফেরা' },
  { yr: 'আজ', lbl: 'মেট্রো হাব' },
];

/**
 * Deterministic per-frame 3D Camera Rig across all 24 cues!
 */
const KamalapurCameraRig: React.FC<{ cueIndex: number; p: number; localT: number }> = ({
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

  let pos: [number, number, number] = [0, 8, 28];
  let tgt: [number, number, number] = [0, 5, -2];
  let fov = 45;

  switch (cueIndex) {
    case 0: // Hero Front Orbit Pushing Under Soaring 36-Umbrella Concrete Canopy!
      pos = lerp3([-14, 7.2, 32.0], [4.5, 5.2, 20.5]);
      tgt = [0, 6.2, -1.5];
      fov = 45;
      break;
    case 1: // Aerial Establishing descending over Trains, Motijheel Skyline & Busy Station Road
      pos = lerp3([30, 32, 46], [-10, 18, 26]);
      tgt = [0, 4.2, -4.0];
      fov = 46;
      break;
    case 2: // 1885 Fulbaria Colonial Station Street Life
      pos = lerp3([-11, 5.0, 23.5], [8.5, 4.6, 21.0]);
      tgt = [0, 2.8, 1.5];
      fov = 45;
      break;
    case 3: // 1885 Steam Locomotive Tracking Shot on Dhaka-Narayanganj Line
      pos = lerp3([-8.8, 4.5, 16.8], [8.8, 4.8, 15.8]);
      tgt = lerp3([-4.0, 2.4, 0], [4.5, 2.4, 0]);
      fov = 45;
      break;
    case 4: // 1886 Dhaka State Railway Parchment Map
      pos = lerp3([0, 15.2, 7.6], [0.5, 13.6, 6.6]);
      tgt = [0, 0.1, -0.35];
      fov = 46;
      break;
    case 5: // 1947 Congested Fulbaria Level Crossing
      pos = lerp3([11.5, 6.2, 27.0], [-10.5, 5.8, 25.5]);
      tgt = [0, 2.8, 4.0];
      fov = 46;
      break;
    case 6: // 1958 Track Laying Through Green Paddy Fields
      pos = lerp3([-8.5, 5.2, 22.0], [7.2, 6.8, 12.0]);
      tgt = [0, 1.2, -3.5];
      fov = 46;
      break;
    case 7: // 1960s Daniel Dunham & Robert Boughey Architectural Studio
      pos = lerp3([-2.4, 3.2, 7.5], [2.4, 3.0, 6.8]);
      tgt = [0, 2.35, -1.6];
      fov = 48;
      break;
    case 8: // Macro Rotating Single Parabolic Umbrella Shell with Rain & Airflow!
      pos = lerp3([-6.8, 5.2, 12.4], [6.8, 5.8, 11.8]);
      tgt = [0, 4.3, 0];
      fov = 46;
      break;
    case 9: // Dramatic Looking-Up Shot Beneath 36 Shells & 49 Branching Columns!
      pos = lerp3([-6.8, 2.4, 11.2], [6.8, 2.6, 10.6]);
      tgt = [0, 11.2, -2.5];
      fov = 56;
      break;
    case 10: // 1960s Prototype Concrete Shell Structural Load Test
      pos = lerp3([-6.2, 4.2, 13.0], [5.8, 4.8, 12.4]);
      tgt = [0, 2.7, 0.2];
      fov = 46;
      break;
    case 11: // Construction Rising in Green Paddy Fields (Aerial Orbit!)
      pos = lerp3([27, 21, 35], [-25, 23, 31]);
      tgt = [0, 4.6, -2.0];
      fov = 47;
      break;
    case 12: // 27 April 1968 Grand Inauguration Day!
      pos = lerp3([-11.5, 5.6, 31.5], [9.5, 6.2, 29.0]);
      tgt = [0, 5.0, 2.5];
      fov = 46;
      break;
    case 13: // 1 May 1968 Handover: Fulbaria Last Train -> Kamalapur First Train!
      if (localT < 4.8) {
        const ep = Math.min(1, localT / 4.8);
        pos = [-7.5 + ep * 12.0, 4.2, 19.5 - ep * 2.0];
        tgt = [0, 2.5, 1.5];
      } else {
        const ep = Math.min(1, (localT - 4.8) / 5.2);
        pos = [10.5 - ep * 19.0, 5.2, -27.2];
        tgt = [0, 4.6, -15.0];
      }
      fov = 46;
      break;
    case 14: // 1971 Somber Dignified Platform Departure (Zero Violence)
      pos = lerp3([-11.0, 4.8, -27.2], [9.5, 5.4, -27.2]);
      tgt = [0, 4.6, -14.8];
      fov = 46;
      break;
    case 15: // Post-1971 Victory — Bangladesh Flag & Inland Container Depot Gantry Crane!
      pos = lerp3([-15.5, 9.2, 36.5], [14.0, 10.2, 35.0]);
      tgt = [0, 5.6, 10.0];
      fov = 46;
      break;
    case 16: // Intercity Train Era Panning Alongside Red-and-Green Express & Destination Board!
      pos = lerp3([-11.0, 4.8, -27.2], [11.0, 5.2, -27.2]);
      tgt = lerp3([-2.5, 4.4, -16.0], [2.5, 4.4, -16.0]);
      fov = 46;
      break;
    case 17: // Eid Homecoming Crowd Under Vaulted Umbrella Roof!
      pos = lerp3([-5.8, 4.4, 11.4], [5.2, 3.8, 8.2]);
      tgt = [0, 2.7, -5.5];
      fov = 48;
      break;
    case 18: // 2020 Demolition News & Architects' Heritage Protest Outside Kamalapur!
      pos = lerp3([-4.8, 4.2, 28.8], [4.5, 4.6, 27.8]);
      tgt = [0, 4.2, 11.0];
      fov = 46;
      break;
    case 19: // Roof Saved! Elevated Metro Rail Viaduct Rising Right Next to Intact 1968 Umbrella Canopy!
      pos = lerp3([-18, 9.8, 41.5], [16, 11.8, 38.5]);
      tgt = [0, 6.8, 6.5];
      fov = 47;
      break;
    case 20: // Aerial Multimodal Hub: Train + Gliding MRT-6 Metro Rail + Buses + Motijheel!
      pos = lerp3([28, 22, 48], [-24, 24, 42]);
      tgt = [0, 6.2, 6.0];
      fov = 47;
      break;
    case 21: // Bustling Modern Ticket Counter Concourse & Glowing Digital Schedule Board!
      pos = lerp3([-4.6, 3.6, 12.2], [4.4, 3.8, 10.6]);
      tgt = [0, 3.5, -4.8];
      fov = 48;
      break;
    case 22: // Cinematic Night Lights Departure — Glowing Umbrella Vaults & Leaving Train!
      pos = lerp3([-11.5, 5.2, -27.2], [10.5, 5.8, -27.2]);
      tgt = [0, 4.8, -14.5];
      fov = 47;
      break;
    case 23: // 5-Era Transformation Montage + Soaring Aerial Pull-Back Finale!
    default:
      pos = lerp3([0, 7.6, 25.0], [18.0, 24.0, 44.0]);
      tgt = [0, 5.8, -2.0];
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

const StationBanner3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  line1: string;
  line2?: string;
  bg?: string;
  fg?: string;
  border?: string;
  width?: number;
}> = ({ position, rotationY = 0, line1, line2 = '', bg = '#f7f1e3', fg = '#1e1b18', border = '#065f46', width = 3.8 }) => {
  const tex = useMemo(() => getBanglaPlacardTexture(line1, line2, bg, fg, border), [line1, line2, bg, fg, border]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[-width * 0.42, 1.1, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 2.2, 8]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[width * 0.42, 1.1, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 2.2, 8]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 1.85, 0]}>
        <boxGeometry args={[width, width * 0.47, 0.08]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
    </group>
  );
};

/**
 * Main 3D Stage Router dispatching ALL 24 Distinct Kamalapur Station Scenes!
 */
const KamalapurStage3D: React.FC<{ cueIndex: number; p: number; localT: number; globalT: number }> = ({
  cueIndex,
  p,
  localT,
  globalT,
}) => {
  const intercityBoardTex = useMemo(() => getDepartureBoardTexture('intercity'), []);

  // Dedicated special scenes
  if (cueIndex === 2) return <Fulbaria1885Scene3D localT={localT} />;
  if (cueIndex === 3) return <SteamTrain1885Scene3D localT={localT} />;
  if (cueIndex === 4) return <RailMap1886Scene3D localT={localT} />;
  if (cueIndex === 5) return <FulbariaCrowded1947Scene3D localT={localT} />;
  if (cueIndex === 6) return <TrackLaying1958Scene3D localT={localT} />;
  if (cueIndex === 7) return <ArchitectOffice1960sScene3D localT={localT} />;
  if (cueIndex === 8) return <UmbrellaShellModelScene3D localT={localT} />;
  if (cueIndex === 10) return <PrototypeLoadTestScene3D localT={localT} />;
  if (cueIndex === 15) return <ICDContainerYardScene3D localT={localT} />;
  if (cueIndex === 17) return <EidHomecomingScene3D localT={localT} />;
  if (cueIndex === 18) return <Protest2020Scene3D localT={localT} />;
  if (cueIndex === 21) return <TicketConcourseScene3D localT={localT} />;

  // CUE 14 (index 13): Two-Beat 1 May 1968 Handover — Fulbaria Closes -> Kamalapur First Train Arrives!
  if (cueIndex === 13) {
    if (localT < 4.8) {
      return (
        <group>
          <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={localT} shadowRadius={26} />
          <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[150, 150]} />
            <meshStandardMaterial color="#76736c" roughness={0.94} />
          </mesh>
          <FulbariaStationModel3D t={localT} flagEra="pakistan" crowdedShops />
          <SteamTrain3D position={[4 + localT * 2.8, 0.1, 2.4]} t={localT} withJuteWagons={false} />
        </group>
      );
    }
    const kt = localT - 4.8;
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={localT} shadowRadius={30} />
        <KamalapurStation3D
          t={localT}
          variant="fresh"
          flagEra="pakistan"
          showTrains
          showFacadeBoard={false}
          trainOffsetX={-7 + kt * 2.2}
          trainLivery="diesel_blue"
          skylineDensity={0.2}
          mood={ERA_MOODS.present_bright}
        />
        {[-6, -3, 0, 3, 6].map((px, i) => (
          <StylizedPerson3D key={`w68-${i}`} position={[px, 0.9, -17.2]} shirtColor={i % 2 === 0 ? '#f8fafc' : '#dbeafe'} pantsColor="#1e293b" rotationY={Math.PI} scale={1.04} />
        ))}
      </group>
    );
  }

  // CUE 23 (index 22): Night Lights Platform Farewell & Departing Illuminated Intercity Train!
  if (cueIndex === 22) {
    return (
      <group>
        <color attach="background" args={['#091020']} />
        <fog attach="fog" args={['#0c1426', 20, 88]} />
        <ambientLight intensity={0.28} color="#7c96c8" />
        <directionalLight position={[12, 18, 12]} intensity={0.45} color="#ffd896" />
        <pointLight position={[0, 6.2, -16.5]} intensity={28} distance={28} color="#ffcf75" />
        <pointLight position={[0, 6.8, -22.5]} intensity={24} distance={26} color="#ffd890" />
        <KamalapurStation3D
          t={globalT}
          variant="night"
          flagEra="bangladesh"
          showTrains
          trainOffsetX={-2 + localT * 1.65}
          trainLivery="intercity"
          skylineDensity={1.0}
          mood={{ ...ERA_MOODS.tomb_twilight, mutedGrass: true }}
        />
        {/* Platform farewell figures waving goodbye as illuminated train departs */}
        {[-4.2, -2.4, -0.5, 1.8, 3.6].map((px, i) => (
          <StylizedPerson3D key={`nf-${i}`} position={[px, 0.9, -17.3]} shirtColor={['#f8fafc', '#e11d48', '#2563eb', '#fde047', '#0f766e'][i]} pantsColor="#1e293b" rotationY={Math.PI} scale={1.04} />
        ))}
      </group>
    );
  }

  // CUE 24 (index 23): 5-Era Rapid Transformation + Aerial Pull-Back Finale!
  if (cueIndex === 23) {
    const seg = Math.min(4, Math.floor(p * 5));
    const moods = [
      ERA_MOODS.british_street,
      ERA_MOODS.construction_day,
      ERA_MOODS.pakistan_era,
      ERA_MOODS.golden_aerial,
      ERA_MOODS.present_bright,
    ];
    const m = moods[seg];
    return (
      <group>
        <HeritageSkyAndLights mood={m} t={globalT} shadowRadius={38} />
        <KamalapurStation3D
          t={globalT}
          variant={seg === 2 ? 'fresh' : 'aged'}
          buildProgress={seg === 1 ? 0.65 : 1.0}
          showScaffolding={seg === 1}
          paddyFields={seg === 1}
          flagEra={seg === 0 ? 'british' : seg === 1 || seg === 2 ? 'pakistan' : 'bangladesh'}
          showTrains
          trainOffsetX={-4 + localT * 1.4}
          trainLivery={seg < 3 ? 'diesel_blue' : 'intercity'}
          showMetroViaduct={seg === 4}
          metroTrainX={-14 + localT * 2.8}
          skylineDensity={seg === 4 ? 1.0 : seg === 3 ? 0.8 : 0.15}
          mood={m}
        />
        <CirclingBirds3D t={globalT} count={8} centerY={18} />
      </group>
    );
  }

  // Main Kamalapur Station Exterior Cues (0, 1, 9, 11, 12, 14, 16, 19, 20)
  const moodMap: Record<number, typeof ERA_MOODS.present_bright> = {
    0: ERA_MOODS.present_bright,
    1: ERA_MOODS.golden_aerial,
    9: ERA_MOODS.mughal_golden,
    11: ERA_MOODS.construction_day,
    12: ERA_MOODS.present_bright,
    14: ERA_MOODS.ruin_overcast,
    16: ERA_MOODS.golden_aerial,
    19: ERA_MOODS.present_bright,
    20: ERA_MOODS.golden_aerial,
  };
  const mood = moodMap[cueIndex] ?? ERA_MOODS.present_bright;

  const flagEra = cueIndex === 11 || cueIndex === 12 ? 'pakistan' : cueIndex === 14 ? 'none' : 'bangladesh';

  return (
    <group>
      <HeritageSkyAndLights mood={mood} t={globalT} shadowRadius={cueIndex === 1 || cueIndex === 11 || cueIndex === 20 ? 38 : 28} />
      <KamalapurStation3D
        t={globalT}
        variant={cueIndex === 11 || cueIndex === 12 ? 'fresh' : 'aged'}
        buildProgress={cueIndex === 11 ? 0.52 + p * 0.38 : 1.0}
        showScaffolding={cueIndex === 11}
        paddyFields={cueIndex === 11}
        flagEra={flagEra}
        showTrains={cueIndex !== 11}
        showFacadeBoard={cueIndex !== 9 && cueIndex !== 11 && cueIndex !== 12 && cueIndex !== 14}
        trainOffsetX={cueIndex === 16 ? -6 + localT * 1.4 : cueIndex === 14 ? -4 + localT * 0.5 : -2 + localT * 0.6}
        trainLivery={cueIndex === 12 || cueIndex === 14 ? 'diesel_blue' : 'intercity'}
        showMetroViaduct={cueIndex === 19 || cueIndex === 20}
        metroUnderConstruction={cueIndex === 19}
        metroTrainX={-18 + localT * 3.8}
        skylineDensity={
          cueIndex === 11 || cueIndex === 12 || cueIndex === 14
            ? 0.14
            : cueIndex === 16
            ? 0.65
            : 1.0
        }
        mood={mood}
      />

      {/* CUE 1 (index 0): Today's Kamalapur Front Plaza — Passengers, Rickshaws, Bus */}
      {cueIndex === 0 && (
        <group>
          <DhakaRickshaw3D position={[-9.5 + localT * 1.4, 0, 15.8]} hoodColor="#c81e3a" scale={1.08} />
          <DhakaBus3D position={[12.5 - localT * 1.6, 0, 18.8]} rotationY={Math.PI} color="#dc2626" />
          {[
            [-4.2, 11.8, '#2563eb'],
            [-2.1, 12.6, '#e11d48'],
            [0.8, 12.2, '#0f766e'],
            [3.4, 11.9, '#f59e0b'],
            [5.8, 12.8, '#7c3aed'],
          ].map(([px, pz, col], i) => (
            <StylizedPerson3D key={`h0-${i}`} position={[px as number, 0, pz as number]} shirtColor={col as string} pantsColor="#1e293b" walkPhase={localT * 4.5 + i} scale={1.04} />
          ))}
          <CirclingBirds3D t={globalT} count={6} centerY={18} />
        </group>
      )}

      {/* CUE 2 (index 1): Aerial Establishing — Buses, Cars, Motijheel Hustle */}
      {cueIndex === 1 && (
        <group>
          <DhakaBus3D position={[-16 + localT * 2.8, 0, 16.5]} color="#16a34a" />
          <ModernCar3D position={[14 - localT * 3.2, 0, 18.5]} rotationY={Math.PI} color="#f1f5f9" />
          <CirclingBirds3D t={globalT} count={8} centerY={20} />
        </group>
      )}

      {/* CUE 12 (index 11): 1960s Paddy-Field Construction — Crane & Workers */}
      {cueIndex === 11 && (
        <group>
          <ConstructionProps3D t={localT} />
          <FacetedTree3D position={[-19, 0, 10]} scale={1.6} />
          <FacetedTree3D position={[19, 0, 8]} scale={1.55} />
        </group>
      )}

      {/* CUE 13 (index 12): 27 April 1968 Grand Inauguration Day Ribbon Stage & Crowd! */}
      {cueIndex === 12 && (
        <group>
          <StationBanner3D position={[0, 1.8, 12.4]} line1="শুভ উদ্বোধন · ২৭ এপ্রিল ১৯৬৮" line2="কমলাপুর কেন্দ্রীয় রেলস্টেশন, ঢাকা" bg="#064e3b" fg="#fef08a" border="#facc15" width={4.6} />
          {/* Red Ceremonial Ribbon & Inauguration Stage */}
          <mesh castShadow receiveShadow position={[0, 0.45, 14.8]}>
            <boxGeometry args={[6.4, 0.9, 2.6]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.75} />
          </mesh>
          <StylizedPerson3D position={[-0.9, 0.9, 14.6]} shirtColor="#1e293b" pantsColor="#f1ece0" hat="cap" scale={1.08} />
          <StylizedPerson3D position={[0.9, 0.9, 14.6]} shirtColor="#334155" pantsColor="#f1ece0" hat="cap" scale={1.06} />
          {[-5.2, -3.4, -1.6, 1.6, 3.4, 5.2].map((cx, i) => (
            <StylizedPerson3D key={`in68-${i}`} position={[cx, 0, 17.5 + (i % 2) * 0.7]} shirtColor={i % 2 === 0 ? '#f8fafc' : '#e2e8f0'} pantsColor="#1f2937" rotationY={Math.PI} scale={1.04} />
          ))}
        </group>
      )}

      {/* CUE 15 (index 14): 1971 Liberation War — Dignified, Respectful People Boarding Train with Bags (Zero Violence) */}
      {cueIndex === 14 && (
        <group>
          {[-6.5, -4.8, -3.0, -1.2, 0.6, 2.4, 4.2, 5.8].map((px, i) => (
            <group key={`w71-${i}`} position={[px, 0.9, -17.2 + (i % 2) * 0.45]}>
              <StylizedPerson3D position={[0, 0, 0]} shirtColor={['#d6d3cb', '#cbd5e1', '#e5dfd2', '#b8b2a6'][i % 4]} pantsColor="#262c36" rotationY={Math.PI} walkPhase={localT * 3.0 + i} scale={1.02} />
              <mesh castShadow position={[0.3, 0.34, 0]}>
                <boxGeometry args={[0.24, 0.42, 0.44]} />
                <meshStandardMaterial color="#594028" roughness={0.85} />
              </mesh>
            </group>
          ))}
          {/* Subtle distant atmospheric gray smoke plume far on the horizon */}
          <mesh position={[-18, 12, -46]}>
            <sphereGeometry args={[5.5, 12, 10]} />
            <meshBasicMaterial color="#475569" transparent opacity={0.35} />
          </mesh>
        </group>
      )}

      {/* CUE 17 (index 16): Intercity Train Era — Crisp Destination Board Facing Platform 2 Camera! */}
      {cueIndex === 16 && (
        <group position={[0, 5.3, -16.6]} rotation={[0, Math.PI, 0]}>
          <mesh castShadow>
            <boxGeometry args={[5.2, 2.1, 0.14]} />
            <meshStandardMaterial map={intercityBoardTex} roughness={0.45} />
          </mesh>
        </group>
      )}

      {/* CUE 20 (index 19): Roof Saved! Construction Cranes & "ছাদ বাঁচল" Banner */}
      {cueIndex === 19 && (
        <group>
          <StationBanner3D position={[-2.2, 2.2, 14.2]} rotationY={0.1} line1="ঐতিহ্যের ছাদ বাঁচল!" line2="পাশেই মেট্রোরেল স্টেশন" bg="#065f46" fg="#fef08a" border="#facc15" width={3.8} />
          <ConstructionProps3D t={localT} />
        </group>
      )}

      {/* CUE 21 (index 20): Multimodal Hub — Buses, Cars, Metro Train & Rail Together! */}
      {cueIndex === 20 && (
        <group>
          <DhakaBus3D position={[-14 + localT * 2.4, 0, 16.5]} color="#dc2626" />
          <DhakaBus3D position={[12 - localT * 2.0, 0, 18.8]} rotationY={Math.PI} color="#1d4ed8" />
          <ModernCar3D position={[-4 + localT * 2.6, 0, 17.5]} color="#f8fafc" />
          <CirclingBirds3D t={globalT} count={7} centerY={22} />
        </group>
      )}
    </group>
  );
};

/**
 * Full 240-Second (7,200-Frame @ 30fps, 1080×1920) Episode 04: Kamalapur Station True 3D Composition.
 */
export const KamalapurStationHeritage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const cueIndex = Math.min(KAMALAPUR_CUES.length - 1, Math.floor(frame / CUE_FRAMES));
  const cueFrame = frame - cueIndex * CUE_FRAMES;
  const p = cueFrame / Math.max(1, CUE_FRAMES - 1);
  const localT = cueFrame / fps;
  const globalT = frame / fps;
  const spec = KAMALAPUR_CUES[cueIndex];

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
        camera={{ fov: 45, near: 0.1, far: 280, position: [0, 8, 28] }}
      >
        <KamalapurCameraRig cueIndex={cueIndex} p={p} localT={localT} />
        <KamalapurStage3D cueIndex={cueIndex} p={p} localT={localT} globalT={globalT} />
      </ThreeCanvas>

      <HeritageOverlays
        cueIndex={cueIndex}
        totalCues={KAMALAPUR_CUES.length}
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        year={spec.year}
        eraName={spec.eraName}
        subtitle={spec.subtitle}
        headline={spec.headline}
        badge="একটা ভবন, একাধিক জীবন"
        montageActiveEra={montageActiveEra}
        montageEras={KAMALAPUR_FIVE_ERAS}
      />

      <CinemaTransitionVeil
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        isFirst={cueIndex === 0}
        isLast={cueIndex === KAMALAPUR_CUES.length - 1}
      />
    </AbsoluteFill>
  );
};

/**
 * Dedicated 1080×1920 Kamalapur Railway Station 3D Front Close-Up Thumbnail:
 * - Iconic row of parabolic concrete umbrella shells & branching columns in dramatic golden sunlight
 * - Big bold Bangla hook: "বাংলাদেশের চেয়েও বুড়ো স্টেশন!"
 * - Top series badge: "একটা ভবন, একাধিক জীবন | কমলাপুর স্টেশন"
 */
const KamaThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-12.5, 7.6, 33.5);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 45;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(0.6, 6.8, -1.0);
  return null;
};

export const KamalapurStation3DThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const mood = ERA_MOODS.present_bright;

  return (
    <AbsoluteFill style={{ backgroundColor: '#16181c' }}>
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
        camera={{ fov: 45, near: 0.1, far: 260, position: [-12.5, 7.6, 33.5] }}
      >
        <KamaThumbCam />
        <HeritageSkyAndLights mood={mood} t={2.2} shadowRadius={32} />
        <KamalapurStation3D
          t={2.2}
          variant="fresh"
          flagEra="bangladesh"
          showTrains
          showFacadeBoard={false}
          trainOffsetX={-2}
          skylineDensity={0.85}
          mood={mood}
        />
        <DhakaRickshaw3D position={[-5.2, 0, 15.2]} hoodColor="#c81e3a" scale={1.08} />
        <StylizedPerson3D position={[-1.8, 0, 12.6]} shirtColor="#2563eb" pantsColor="#1e293b" scale={1.05} />
        <StylizedPerson3D position={[2.4, 0, 12.8]} shirtColor="#e11d48" pantsColor="#1e293b" scale={1.04} />
        <CirclingBirds3D t={2.2} count={7} centerY={17} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(12,14,18,0.68) 0%, rgba(12,14,18,0.10) 32%, rgba(12,14,18,0.08) 58%, rgba(10,12,16,0.90) 100%)',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        {/* Top Badge: একটা ভবন, একাধিক জীবন | কমলাপুর স্টেশন */}
        <div style={{ position: 'absolute', top: 76, left: 40, right: 40, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(12, 20, 26, 0.80)',
              border: '2px solid rgba(255, 216, 74, 0.82)',
              borderRadius: 999,
              padding: '12px 26px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
            }}
          >
            <div style={{ width: 6, height: 30, borderRadius: 3, background: '#FFD84A' }} />
            <span style={{ color: '#FFF7E4', fontSize: 28, fontWeight: 700, letterSpacing: 0.3 }}>
              একটা ভবন, একাধিক জীবন | কমলাপুর স্টেশন
            </span>
          </div>
        </div>

        {/* Big Bold Bangla Hook Headline: বাংলাদেশের চেয়েও বুড়ো স্টেশন! */}
        <div style={{ position: 'absolute', bottom: 136, left: 40, right: 40, textAlign: 'center' }}>
          <div
            style={{
              fontSize: 96,
              fontWeight: 700,
              color: '#FFD84A',
              lineHeight: 1.08,
              textShadow:
                '-4px -4px 0 #101418, 4px -4px 0 #101418, -4px 4px 0 #101418, 4px 4px 0 #101418, 0 12px 32px rgba(0,0,0,0.88)',
            }}
          >
            বাংলাদেশের চেয়েও
          </div>
          <div
            style={{
              fontSize: 108,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.08,
              marginTop: 4,
              textShadow:
                '-4px -4px 0 #064e3b, 4px -4px 0 #064e3b, -4px 4px 0 #064e3b, 4px 4px 0 #064e3b, 0 14px 36px rgba(0,0,0,0.9)',
            }}
          >
            বুড়ো স্টেশন!
          </div>
          <div
            style={{
              marginTop: 22,
              display: 'inline-block',
              padding: '10px 28px',
              borderRadius: 999,
              background: 'rgba(6, 95, 70, 0.92)',
              border: '2px solid rgba(255, 216, 74, 0.85)',
              color: '#FFFBEB',
              fontSize: 30,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            ৩৬টি ছাতা-খোলস · ১৯৬৮ থেকে মেট্রো হাব
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
