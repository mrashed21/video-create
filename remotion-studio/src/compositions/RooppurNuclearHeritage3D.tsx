import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RooppurPlantComplex3D } from '../components/3d/heritage/RooppurPlant3D';
import {
  BalancedDebateScene3D,
  BlueprintVVER1200Scene3D,
  Contract2015Scene3D,
  CostEscalationScene3D,
  DecadesWaiting1980Scene3D,
  FirstConcrete2017Scene3D,
  FirstCriticality2026Scene3D,
  FirstUranium2023Scene3D,
  FuelLoading2026Scene3D,
  IshwardiBoomScene3D,
  KarachiVs1973Scene3D,
  NationalGrid10PctScene3D,
  PandemicDelays2020Scene3D,
  PassiveSafetyControlScene3D,
  Proposal1961Scene3D,
  RooppurSelected1963Scene3D,
  SafetyCutawayScene3D,
  SpentFuelReturnScene3D,
  Treaty2011Scene3D,
  Unit2Fuel2026Scene3D,
} from '../components/3d/heritage/RooppurSpecialScenes3D';
import {
  CirclingBirds3D,
  ERA_MOODS,
  EraMoodConfig,
  HeritageSkyAndLights,
} from '../components/3d/heritage/HeritageProps3D';
import { getBanglaPlacardTexture } from '../components/3d/heritage/curzonTextures';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface RooppurCueSpec {
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
}

const CUE_FRAMES = 300; // 10s @ 30fps -> Main: 24 * 300 = 7,200f (240s), Shorts: 17 * 300 = 5,100f (170s)

const ROOPPUR_CUES: RooppurCueSpec[] = [
  {
    year: 'রূপপুর',
    eraName: 'পাবনা · পদ্মার পাড়ে পারমাণবিক বিদ্যুৎ',
    headline: '৬৫ বছরের অপেক্ষা,\nপরমাণুর বিদ্যুৎ!',
    subtitle: 'পঁয়ষট্টি বছর অপেক্ষার পর পদ্মার পাড়ে পরমাণুর আগুন জ্বলল, আর প্রথমবার জাতীয় গ্রিডে ঢুকল বাংলাদেশের পারমাণবিক বিদ্যুৎ, ভাবা যায়!',
  },
  {
    year: '১৭ নভেম্বর ২০২৬',
    eraName: 'প্রথম ইউনিট · ~৩৫০ মেগাওয়াট গ্রিডে',
    subtitle: 'সতেরোই নভেম্বর দুই হাজার ছাব্বিশ, বিকেল তিনটা ষোলো মিনিটে রূপপুরের প্রথম ইউনিট পরীক্ষামূলকভাবে গ্রিডে দিল প্রায় তিনশো পঞ্চাশ মেগাওয়াট।',
  },
  {
    year: '১৯৬১, প্রথম প্রস্তাব',
    eraName: 'পূর্ব পাকিস্তান · পরমাণু শক্তি কমিশন',
    subtitle: 'কিন্তু গল্পের শুরু উনিশশো একষট্টি সালে, তখন এই ভূখণ্ড পূর্ব পাকিস্তান। পাকিস্তান পরমাণু শক্তি কমিশন প্রথম পারমাণবিক কেন্দ্রের প্রস্তাব দিল।',
  },
  {
    year: '১৯৬৩, রূপপুর নির্বাচিত',
    eraName: 'পাবনার ঈশ্বরদী · ২৬০ একর জমি অধিগ্রহণ',
    subtitle: 'উনিশশো তেষট্টি সালে পাবনার ঈশ্বরদীর রূপপুর বেছে নেওয়া হলো, অধিগ্রহণ হলো প্রায় দুইশো ষাট একর জমি। পরিকল্পনা বাড়ল সত্তর থেকে দুইশো মেগাওয়াটে।',
  },
  {
    year: 'করাচি এগিয়ে, রূপপুর পিছিয়ে',
    eraName: '১৯৬৯–৭৩ · স্বাধীন বাংলাদেশে BAEC',
    subtitle: 'তবু কেন্দ্র হলো না, পাকিস্তান করাচিকে অগ্রাধিকার দিল। স্বাধীন বাংলাদেশে উনিশশো তিয়াত্তরে তৈরি হলো পরমাণু শক্তি কমিশন, স্বপ্ন আবার জাগল।',
  },
  {
    year: 'দশকের অপেক্ষা',
    eraName: '১৯৮০–২০০০-এর দশক · গবেষণা ও পরিকল্পনা',
    subtitle: 'উনিশশো আশি সালে একশো পঁচিশ মেগাওয়াটের প্রকল্প অনুমোদন পেলেও অর্থায়ন মিলল না। দশকের পর দশক গবেষণা, পরিকল্পনা, আর অপেক্ষাই চলল।',
  },
  {
    year: '২ নভেম্বর ২০১১, চুক্তি',
    eraName: 'বাংলাদেশ — রাশিয়া আন্তঃসরকার চুক্তি',
    subtitle: 'দুই হাজার নয় সালে রাশিয়ার রোসাটমের সঙ্গে সমঝোতা, তারপর দুই নভেম্বর দুই হাজার এগারো, দুই সরকারের মধ্যে হলো আন্তঃসরকার চুক্তি।',
  },
  {
    year: '২ × ১,২০০ = ২,৪০০ মেগাওয়াট',
    eraName: 'VVER-1200 · প্রজন্ম ৩+ · আয়ু ৬০ বছর',
    subtitle: 'নকশায় দুটি ভিভিইআর বারোশো রিঅ্যাক্টর, প্রতিটি বারোশো মেগাওয়াট, মোট দুই হাজার চারশো মেগাওয়াট। প্রজন্ম তিন প্লাস প্রযুক্তি, আয়ু ষাট বছর।',
  },
  {
    year: '১২.৬৫ বিলিয়ন ডলার',
    eraName: '২৫ ডিসেম্বর ২০১৫ · ৯০% রুশ ঋণ',
    subtitle: 'পঁচিশে ডিসেম্বর দুই হাজার পনেরো, রোসাটমের আতমস্ত্রয়এক্সপোর্টের সঙ্গে চুক্তি বারো দশমিক ছয় পাঁচ বিলিয়ন ডলার, যার নব্বই শতাংশ রুশ ঋণ।',
  },
  {
    year: 'খরচ বেড়ে প্রায় ১.৩৯ লাখ কোটি',
    eraName: 'অনুমোদিত ১.১৩ লাখ কোটি · ডলারের প্রভাব',
    subtitle: 'টাকায় অনুমোদিত খরচ ছিল প্রায় এক লাখ তেরো হাজার কোটি। ডলারের দাম বাড়ায় তা বেড়ে প্রায় এক লাখ ঊনচল্লিশ হাজার কোটির প্রস্তাব উঠেছে।',
  },
  {
    year: '৩০ নভেম্বর ২০১৭, প্রথম কংক্রিট',
    eraName: 'প্রথম ইউনিট ও জুলাই ২০১৮ দ্বিতীয় ইউনিট',
    subtitle: 'ত্রিশে নভেম্বর দুই হাজার সতেরো, প্রথম ইউনিটে পড়ল প্রথম কংক্রিট। পরের বছর চৌদ্দই জুলাই শুরু হলো দ্বিতীয় ইউনিটের মূল নির্মাণ।',
  },
  {
    year: 'ঈশ্বরদী বদলে গেল',
    eraName: 'হাজার হাজার শ্রমিক · বাজার ও কর্মসংস্থান',
    subtitle: 'নির্মাণের চূড়ায় হাজার হাজার শ্রমিক, বেশিরভাগই বাংলাদেশি। ঈশ্বরদী বদলে গেল, বাড়ি ভাড়া, বাজার, হোটেল, আর তরুণদের নতুন কাজের স্বপ্ন।',
  },
  {
    year: 'করোনা, যুদ্ধ, বিলম্ব',
    eraName: '২০২০–২২ · ২০২৩-এর লক্ষ্য ২০২৬-এ',
    subtitle: 'করোনা, ইউক্রেন যুদ্ধ, নিষেধাজ্ঞায় পেমেন্টের জট, একের পর এক পিছল সময়সীমা। দুই হাজার তেইশে চালুর লক্ষ্য গিয়ে ঠেকল ছাব্বিশে।',
  },
  {
    year: 'দ্বৈত কন্টেইনমেন্ট, কোর ক্যাচার',
    eraName: 'গলিত জ্বালানি আটকে রাখার শেষ ঢাল',
    subtitle: 'নিরাপত্তায় দ্বৈত কন্টেইনমেন্টের মোটা দেয়াল, আর রিঅ্যাক্টরের নিচে কোর ক্যাচার, গলিত জ্বালানি আটকে রাখার শেষ ঢাল হিসেবে।',
  },
  {
    year: 'প্যাসিভ নিরাপত্তা',
    eraName: 'নিয়ন্ত্রক সংস্থা বায়েরা · আইএইএ পর্যালোচনা',
    subtitle: 'বিদ্যুৎ বা মানুষ ছাড়াই চলতে পারে প্যাসিভ নিরাপত্তা ব্যবস্থা। প্রতিটি ধাপে অনুমতি দিয়েছে নিয়ন্ত্রক সংস্থা বায়েরা, পর্যালোচনা করেছে আইএইএ।',
  },
  {
    year: 'অক্টোবর ২০২৩, প্রথম ইউরেনিয়াম',
    eraName: '৫ অক্টোবর · পারমাণবিক স্থাপনার মর্যাদা',
    subtitle: 'আটাশে সেপ্টেম্বর দুই হাজার তেইশ প্রথম ইউরেনিয়াম এলো ঢাকায়, পরদিন রূপপুরে। পাঁচই অক্টোবর হস্তান্তরে বাংলাদেশ পেল পারমাণবিক স্থাপনার মর্যাদা।',
  },
  {
    year: '২৮ এপ্রিল ২০২৬, জ্বালানি লোডিং',
    eraName: 'কোরে বসল ১৬৩টি ফুয়েল অ্যাসেম্বলি',
    subtitle: 'ষোলোই এপ্রিল দুই হাজার ছাব্বিশ কমিশনিং লাইসেন্স, আটাশে এপ্রিল জ্বালানি লোডিং শুরু। মে মাসের মাঝামাঝি কোরে বসল একশো তেষট্টিটি অ্যাসেম্বলি।',
  },
  {
    year: '১১ অক্টোবর ২০২৬, প্রথম ক্রিটিক্যালিটি',
    eraName: 'বিকেল ৩:৩৪ · নিয়ন্ত্রিত শৃঙ্খল বিক্রিয়া',
    subtitle: 'ভালভের জটিলতায় দেরি হলেও এগারোই অক্টোবর বিকেল তিনটা চৌত্রিশে এলো প্রথম ক্রিটিক্যালিটি, নিয়ন্ত্রিত স্বয়ংসম্পূর্ণ শৃঙ্খল বিক্রিয়া শুরু।',
  },
  {
    year: '১৭ নভেম্বর ২০২৬, প্রথম গ্রিড বিদ্যুৎ',
    eraName: '২৩ নভেম্বর দ্বিতীয় পরীক্ষা ~৩১ ঘণ্টা',
    subtitle: 'ঊনত্রিশে অক্টোবর পাওয়ার স্টার্ট আপের অনুমতি, সতেরোই নভেম্বর প্রথম গ্রিড সংযোগ। তেইশে নভেম্বর দ্বিতীয় পরীক্ষা চলল প্রায় একত্রিশ ঘণ্টা।',
  },
  {
    year: 'দ্বিতীয় ইউনিট, লক্ষ্য ২০২৭',
    eraName: 'ডিসেম্বর ২০২৬ · দ্বিতীয় ইউনিটের জ্বালানি',
    subtitle: 'একই ডিসেম্বরে দ্বিতীয় ইউনিটের জ্বালানিও পৌঁছে গেছে, সঙ্গে প্রথম ইউনিটের রিফুয়েলিং মজুত। দ্বিতীয় ইউনিটের লক্ষ্য দুই হাজার সাতাশের শেষ।',
  },
  {
    year: 'ব্যবহৃত জ্বালানি রাশিয়ায় ফেরত',
    eraName: 'প্রথমে শীতলীকরণ পুল · চূড়ান্ত চুক্তি বাকি',
    subtitle: 'ব্যবহৃত জ্বালানি প্রথমে কেন্দ্রেই শীতল করে রাখা হবে, পরে রাশিয়ায় ফেরত পাঠানোর চুক্তি আছে। তবে চূড়ান্ত বাস্তবায়ন চুক্তি এখনো বাকি।',
  },
  {
    year: 'দেশের বিদ্যুতের প্রায় দশ ভাগ',
    eraName: 'প্রতি ইউনিট দাম নিয়ে বিতর্ক · ট্যারিফ অচূড়ান্ত',
    subtitle: 'দুই ইউনিট পুরো চালু হলে দেশের বিদ্যুতের প্রায় দশ ভাগ আসতে পারে এখান থেকে। কিন্তু প্রতি ইউনিট দাম নিয়ে বিতর্ক আছে, চূড়ান্ত ট্যারিফ হয়নি।',
  },
  {
    year: 'অভিযোগ বনাম অস্বীকার',
    eraName: 'তদন্ত চলছে · প্রমাণ ছাড়া দাবি সত্য নয়',
    subtitle: 'দুর্নীতির অভিযোগে তদন্ত চলছে বলে জানা গেছে, রোসাটম ও রুশ দূতাবাস অভিযোগ অস্বীকার করেছে। প্রমাণ ছাড়া কোনো দাবিই সত্য ধরা যাবে না।',
  },
  {
    year: 'একটা ভবন, একাধিক জীবন',
    eraName: '৬৫ বছরের অপেক্ষা · পদ্মার পাড় থেকে পরমাণু যুগ',
    subtitle: 'একটা কেন্দ্র, পঁয়ষট্টি বছরের অপেক্ষা, পদ্মার পাড়ের গ্রাম থেকে পরমাণু যুগে বাংলাদেশ। পরের ভিডিও কোনটা চান, মেট্রোরেল, নাকি শহীদ মিনার?',
  },
];

// Exact 17-part YouTube Shorts mapping from script-shorts.md:
// Parts 1, 2, 3, 4, 5, 7, 8, 9, 11, 13, 14, 16, 18, 19, 22, 23, 24 (0-indexed below)
const SHORTS_TO_MAIN_INDEX = [0, 1, 2, 3, 4, 6, 7, 8, 10, 12, 13, 15, 17, 18, 21, 22, 23];

const ROOPPUR_SIX_ERAS = [
  { yr: '১৯৬১', lbl: 'প্রস্তাব' },
  { yr: '১৯৬৩', lbl: 'মাঠ' },
  { yr: '২০১১', lbl: 'চুক্তি' },
  { yr: '২০১৭', lbl: 'নির্মাণ' },
  { yr: '২০২৩', lbl: 'জ্বালানি' },
  { yr: '২০২৬', lbl: 'বিদ্যুৎ' },
];

const NIGHT_GRID_MOOD: EraMoodConfig = {
  skyTop: '#060c1a',
  skyMid: '#0d1b33',
  skyHorizon: '#1c2f4f',
  fogColor: '#122138',
  sunColor: '#93c5fd',
  sunIntensity: 0.95,
  sunPos: [-18, 22, 18],
  hemiSky: '#3b82f6',
  hemiGround: '#0f172a',
  hemiIntensity: 0.65,
  ambientIntensity: 0.34,
  cloudTint: '#334155',
  waterColor: '#0b2239',
  skylineDensity: 0,
  mutedGrass: true,
};

/**
 * Deterministic 3D Camera Rig across ALL 24 Distinct Rooppur Nuclear Scenes!
 * Smooth orbit, aerial pull-back, dolly, zoom & multi-beat cuts — never static!
 */
const RooppurCameraRig: React.FC<{ sceneIndex: number; p: number; localT: number }> = ({
  sceneIndex,
  p,
  localT,
}) => {
  const { camera } = useThree();
  const e = Easing.inOut(Easing.sin)(Math.max(0, Math.min(1, p)));

  const lerp3 = (
    a: [number, number, number],
    b: [number, number, number]
  ): [number, number, number] => [
    a[0] + (b[0] - a[0]) * e,
    a[1] + (b[1] - a[1]) * e,
    a[2] + (b[2] - a[2]) * e,
  ];

  let pos: [number, number, number] = [0, 14, 34];
  let tgt: [number, number, number] = [0, 7, -6];
  let fov = 46;

  switch (sceneIndex) {
    case 0: // Cue 1: Evening glide over Padma River orbiting twin domes, 4 cooling towers & transmission lines!
      pos = lerp3([-15, 12.8, 52.0], [11.5, 12.2, 43.0]);
      tgt = [1.5, 5.8, -5.5];
      fov = 48;
      break;
    case 1: // Cue 2: High aerial pull-back across plant, Padma & transmission tower corridor!
      pos = lerp3([-8, 20.5, 42.0], [32, 31.0, 54.0]);
      tgt = lerp3([4, 6.2, -5.0], [16, 5.8, -7.5]);
      fov = 48;
      break;
    case 2: // Cue 3: 1961 East Pakistan office desk leaning over map -> revealing 60s street outside
      pos = lerp3([-3.0, 4.1, 8.6], [3.4, 3.7, 8.0]);
      tgt = lerp3([-0.2, 1.5, 1.2], [-0.4, 2.2, -5.5]);
      fov = 47;
      break;
    case 3: // Cue 4: 1963 Map Pin -> Cut to Pabna green field survey & bullock cart
      if (localT < 4.4) {
        pos = lerp3([0, 14.5, 10.2], [-1.2, 9.2, 5.8]);
        tgt = [-0.6, 0.4, -0.3];
      } else {
        const ep = Math.min(1, (localT - 4.4) / 5.6);
        pos = [-7.2 + ep * 14.2, 5.4, 15.8];
        tgt = [0.4, 1.6, 0.2];
      }
      fov = 47;
      break;
    case 4: // Cue 5: 1969 Karachi vs Empty Field -> Cut to 1973 BAEC Office + BD Flag
      if (localT < 5.0) {
        pos = lerp3([-7.5, 6.8, 17.5], [8.5, 5.6, 15.5]);
        tgt = [-1.2, 3.2, -3.5];
      } else {
        const ep = Math.min(1, (localT - 5.0) / 5.0);
        pos = [-6.2 + ep * 11.4, 4.6, 16.5];
        tgt = [-0.4, 3.2, -1.8];
      }
      fov = 47;
      break;
    case 5: // Cue 6: 1980s–2000s Archive files close-up slow dolly + growing trees through window
      pos = lerp3([-3.8, 3.6, 10.6], [3.6, 3.4, 10.2]);
      tgt = [0.2, 2.0, 0.6];
      fov = 46;
      break;
    case 6: // Cue 7: 2011 Treaty Hall pushing forward past handshaking officials toward 3D reactor model
      pos = lerp3([-5.6, 4.0, 12.2], [3.8, 3.6, 9.6]);
      tgt = [0, 2.5, -2.5];
      fov = 47;
      break;
    case 7: // Cue 8: VVER-1200 Blueprint Studio sleek orbit around illuminated 3D twin-unit model
      pos = lerp3([-13.5, 10.8, 17.0], [13.5, 10.2, 16.4]);
      tgt = [0, 1.8, -1.0];
      fov = 47;
      break;
    case 8: // Cue 9: 2015 $12.65B Contract close-up panning from signed page to rising loan bars
      pos = lerp3([-4.2, 4.6, 12.6], [4.4, 4.9, 12.2]);
      tgt = [0.3, 2.6, 1.4];
      fov = 47;
      break;
    case 9: // Cue 10: Cost rise 1.13 -> 1.39 lakh crore + USD graph overlooking domes
      pos = lerp3([-7.2, 7.2, 19.8], [7.4, 7.5, 18.8]);
      tgt = [0.6, 3.8, -0.8];
      fov = 47;
      break;
    case 10: // Cue 11: 30 Nov 2017 First Concrete deep pit aerial orbit revealing Unit 1 & Unit 2
      pos = lerp3([-19.5, 15.2, 24.5], [17.5, 16.5, 22.5]);
      tgt = [0, 2.2, -2.2];
      fov = 48;
      break;
    case 11: // Cue 12: Ishwardi bustling bazaar street dolly forward toward rising domes on skyline
      pos = lerp3([-1.4, 4.3, 18.8], [1.0, 4.9, 9.2]);
      tgt = [0, 3.8, -14.0];
      fov = 48;
      break;
    case 12: // Cue 13: 2020–22 Pandemic & war delays slow somber pan from half-dome to stalled ship
      pos = lerp3([-12.5, 7.4, 22.5], [11.5, 6.8, 20.5]);
      tgt = [0.2, 3.5, -4.5];
      fov = 47;
      break;
    case 13: // Cue 14: Safety Cutaway descending smoothly from double dome down to glowing Core Catcher!
      pos = lerp3([-6.2, 11.4, 22.0], [4.8, 2.8, 19.6]);
      tgt = [0.8, 5.2 - e * 4.0, 0.2];
      fov = 47;
      break;
    case 14: // Cue 15: Beat 1 Control Room -> Beat 2 Passive Gravity Cooling Tanks Animation
      if (localT < 5.0) {
        pos = lerp3([-5.8, 4.2, 12.6], [5.8, 4.0, 12.2]);
        tgt = [0, 2.8, -3.2];
      } else {
        const ep = Math.min(1, (localT - 5.0) / 5.0);
        pos = [-8.0 + ep * 16.0, 10.8, 21.5];
        tgt = [0, 7.0, 0];
      }
      fov = 47;
      break;
    case 15: // Cue 16: Oct 2023 Beat 1 Airport Cargo Plane -> Beat 2 Armed Convoy Entering Rooppur Gate
      if (localT < 4.6) {
        pos = lerp3([-10.5, 6.2, 18.0], [10.5, 5.8, 16.5]);
        tgt = [0, 2.2, -1.5];
      } else {
        const ep = Math.min(1, (localT - 4.6) / 5.4);
        pos = [-3.5 + ep * 11.5, 6.2, 23.5];
        tgt = [4.2 + ep * 3.8, 3.0, 1.0];
      }
      fov = 47;
      break;
    case 16: // Cue 17: Apr 2026 Fuel Loading slow overhead zoom toward sapphire reactor pool & fuel rod
      pos = lerp3([-8.2, 12.0, 15.8], [5.6, 8.2, 11.4]);
      tgt = [0, 2.4, -0.8];
      fov = 46;
      break;
    case 17: // Cue 18: Oct 2026 First Criticality Cherenkov glow close-up pulling back to reveal gauge!
      pos = lerp3([-2.4, 3.2, 9.4], [4.2, 5.2, 14.0]);
      tgt = [0, 2.2 + e * 1.1, -1.2];
      fov = 47;
      break;
    case 18: // Cue 19: Nov 2026 Night Illuminated Rooppur Plant & Electric Grid Pulses Aerial Follow!
      pos = lerp3([-16, 15.8, 46.0], [26, 20.5, 42.0]);
      tgt = lerp3([2, 6.4, -5.0], [20, 6.0, -7.5]);
      fov = 48;
      break;
    case 19: // Cue 20: Unit 2 Dome & Delivered Fuel Casks Orbit Shot
      pos = lerp3([-16.5, 9.6, 24.5], [16.5, 10.6, 23.5]);
      tgt = [0, 4.2, -1.5];
      fov = 47;
      break;
    case 20: // Cue 21: Beat 1 Spent Fuel Pool -> Beat 2 Shielded Casks Loading on Return Ship
      if (localT < 5.0) {
        pos = lerp3([-5.8, 6.4, 9.5], [5.8, 5.6, 8.8]);
        tgt = [0, 0.6, 0];
      } else {
        const ep = Math.min(1, (localT - 5.0) / 5.0);
        pos = [-12.5 + ep * 24.0, 8.8, 22.8];
        tgt = [0, 2.6, -3.5];
      }
      fov = 47;
      break;
    case 21: // Cue 22: ~10% Bangladesh Grid Map + Lit Village Houses + Price Tag `?`
      pos = lerp3([-7.2, 16.5, 18.8], [7.2, 14.4, 17.4]);
      tgt = [0.2, 1.2, -0.2];
      fov = 47;
      break;
    case 22: // Cue 23: Strictly Neutral Debate — Newspapers & Balanced Brass Scales Close-Up
      pos = lerp3([-4.0, 4.8, 14.4], [4.0, 4.6, 13.8]);
      tgt = [0, 2.5, 1.0];
      fov = 46;
      break;
    case 23: // Cue 24: 6-Era Rapid Journey -> Majestic Golden Aerial Finale over Rooppur on Padma!
    default:
      {
        if (p < 0.14) {
          pos = [-2.5, 3.8, 8.2];
          tgt = [0, 1.5, 1.2];
        } else if (p < 0.28) {
          pos = [4.5, 5.2, 15.2];
          tgt = [0, 1.5, 0];
        } else if (p < 0.42) {
          pos = [-4.5, 3.8, 11.5];
          tgt = [0, 2.4, -2.5];
        } else if (p < 0.56) {
          pos = [-16, 15.0, 23.0];
          tgt = [0, 2.2, -2.0];
        } else if (p < 0.70) {
          pos = [2.0, 6.0, 21.0];
          tgt = [5.5, 3.0, 0.5];
        } else {
          const sp = (p - 0.7) / 0.3;
          pos = [-10 + sp * 22, 15.5 + sp * 16.5, 48.0 + sp * 24.0];
          tgt = [1.5, 6.2, -6.5];
        }
        fov = 48;
      }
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
 * Main 3D Stage Router dispatching ALL 24 Distinct Rooppur Nuclear Power Plant Scenes!
 */
const RooppurStage3D: React.FC<{
  sceneIndex: number;
  p: number;
  localT: number;
  globalT: number;
}> = ({ sceneIndex, p, localT, globalT }) => {
  const gridBannerTex = useMemo(
    () =>
      getBanglaPlacardTexture(
        '১৭ নভেম্বর ২০২৬ · ~৩৫০ মেগাওয়াট',
        'প্রথমবার জাতীয় গ্রিডে পারমাণবিক বিদ্যুৎ',
        '#064e3b',
        '#fde047',
        '#38bdf8'
      ),
    []
  );

  if (sceneIndex === 2) return <Proposal1961Scene3D localT={localT} />;
  if (sceneIndex === 3) return <RooppurSelected1963Scene3D localT={localT} />;
  if (sceneIndex === 4) return <KarachiVs1973Scene3D localT={localT} />;
  if (sceneIndex === 5) return <DecadesWaiting1980Scene3D localT={localT} />;
  if (sceneIndex === 6) return <Treaty2011Scene3D localT={localT} />;
  if (sceneIndex === 7) return <BlueprintVVER1200Scene3D localT={localT} />;
  if (sceneIndex === 8) return <Contract2015Scene3D localT={localT} />;
  if (sceneIndex === 9) return <CostEscalationScene3D localT={localT} />;
  if (sceneIndex === 10) return <FirstConcrete2017Scene3D localT={localT} />;
  if (sceneIndex === 11) return <IshwardiBoomScene3D localT={localT} />;
  if (sceneIndex === 12) return <PandemicDelays2020Scene3D localT={localT} />;
  if (sceneIndex === 13) return <SafetyCutawayScene3D localT={localT} />;
  if (sceneIndex === 14) return <PassiveSafetyControlScene3D localT={localT} />;
  if (sceneIndex === 15) return <FirstUranium2023Scene3D localT={localT} />;
  if (sceneIndex === 16) return <FuelLoading2026Scene3D localT={localT} />;
  if (sceneIndex === 17) return <FirstCriticality2026Scene3D localT={localT} />;
  if (sceneIndex === 19) return <Unit2Fuel2026Scene3D localT={localT} />;
  if (sceneIndex === 20) return <SpentFuelReturnScene3D localT={localT} />;
  if (sceneIndex === 21) return <NationalGrid10PctScene3D localT={localT} />;
  if (sceneIndex === 22) return <BalancedDebateScene3D localT={localT} />;

  // CUE 24 (index 23): 6-Era Rapid Summary Montage -> Golden Aerial Finale!
  if (sceneIndex === 23) {
    if (p < 0.14) return <Proposal1961Scene3D localT={3.5} />;
    if (p < 0.28) return <RooppurSelected1963Scene3D localT={6.8} />;
    if (p < 0.42) return <Treaty2011Scene3D localT={4.2} />;
    if (p < 0.56) return <FirstConcrete2017Scene3D localT={5.0} />;
    if (p < 0.70) return <FirstUranium2023Scene3D localT={7.2} />;
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={globalT} shadowRadius={48} />
        <RooppurPlantComplex3D
          t={globalT}
          mood={ERA_MOODS.golden_aerial}
          steamIntensity={1.0}
          lightsOn={false}
          gridPulse
          showBoats
          showBDFlag
        />
        <CirclingBirds3D t={globalT} count={8} centerY={22} />
      </group>
    );
  }

  // CUE 19 (index 18): Night Illuminated Plant, Spinning Turbine Glow & Grid Pulses Racing Toward Distant Lit City!
  if (sceneIndex === 18) {
    return (
      <group>
        <HeritageSkyAndLights mood={NIGHT_GRID_MOOD} t={globalT} shadowRadius={46} />
        <RooppurPlantComplex3D
          t={globalT}
          mood={NIGHT_GRID_MOOD}
          steamIntensity={1.0}
          lightsOn
          gridPulse
          showBoats
          showBDFlag
        />
        {/* Distant Illuminated City Skyline Receiving Power on Far Right Horizon */}
        <group position={[62, 0.5, -24]}>
          {[0, 1, 2, 3, 4, 5, 6].map((ci) => {
            const h = 4.5 + ((ci * 7) % 5) * 1.9;
            return (
              <mesh key={`cty-${ci}`} position={[ci * 2.8 - 8, h / 2, (ci % 2) * 2.4]}>
                <boxGeometry args={[2.1, h, 2.1]} />
                <meshStandardMaterial
                  color="#1e293b"
                  emissive="#fde047"
                  emissiveIntensity={0.42}
                  roughness={0.5}
                />
              </mesh>
            );
          })}
        </group>
      </group>
    );
  }

  // Remaining Hero Exterior Cues:
  // Cue 1 (index 0): Evening Sunset Hero over Padma River
  // Cue 2 (index 1): Golden Aerial Establishing + Grid Transmission Corridor + 350 MW Banner
  const mood = sceneIndex === 0 ? ERA_MOODS.tomb_twilight : ERA_MOODS.golden_aerial;
  return (
    <group>
      <HeritageSkyAndLights mood={mood} t={globalT} shadowRadius={sceneIndex === 1 ? 48 : 38} />
      <RooppurPlantComplex3D
        t={globalT}
        mood={mood}
        steamIntensity={1.0}
        lightsOn={sceneIndex === 0}
        gridPulse
        showBoats
        showBDFlag
      />
      {sceneIndex === 1 && (
        <mesh position={[12.5, 12.2, -2.5]} rotation={[0, -0.3, 0]}>
          <boxGeometry args={[6.8, 1.95, 0.2]} />
          <meshStandardMaterial map={gridBannerTex} roughness={0.36} />
        </mesh>
      )}
      <CirclingBirds3D t={globalT} count={7} centerY={20} />
    </group>
  );
};

/**
 * Shared Engine Renderer supporting BOTH:
 * - Main 24-Part 240s Heritage Video (Facebook / Instagram / TikTok)
 * - 17-Part 170s YouTube Shorts Video (exact mapped parts from script-shorts.md)
 */
const RooppurSequenceRenderer: React.FC<{ sceneIndexMap: number[] }> = ({ sceneIndexMap }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const totalCues = sceneIndexMap.length;
  const localCueIdx = Math.min(totalCues - 1, Math.floor(frame / CUE_FRAMES));
  const sceneIndex = sceneIndexMap[localCueIdx];
  const cueFrame = frame - localCueIdx * CUE_FRAMES;
  const p = cueFrame / Math.max(1, CUE_FRAMES - 1);
  const localT = cueFrame / fps;
  const globalT = frame / fps;
  const spec = ROOPPUR_CUES[sceneIndex];

  const montageActiveEra =
    sceneIndex === 23 ? Math.min(5, Math.floor(p * 6)) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b1320' }}>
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
        camera={{ fov: 46, near: 0.1, far: 360, position: [0, 14, 34] }}
      >
        <RooppurCameraRig sceneIndex={sceneIndex} p={p} localT={localT} />
        <RooppurStage3D sceneIndex={sceneIndex} p={p} localT={localT} globalT={globalT} />
      </ThreeCanvas>

      <HeritageOverlays
        cueIndex={localCueIdx}
        totalCues={totalCues}
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        year={spec.year}
        eraName={spec.eraName}
        subtitle={spec.subtitle}
        headline={spec.headline}
        badge="একটা ভবন, একাধিক জীবন"
        montageActiveEra={montageActiveEra}
        montageEras={ROOPPUR_SIX_ERAS}
      />

      <CinemaTransitionVeil
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        isFirst={localCueIdx === 0}
        isLast={localCueIdx === totalCues - 1}
      />
    </AbsoluteFill>
  );
};

/**
 * Full 240-Second (7,200-Frame @ 30fps, 1080×1920) Episode 07: Rooppur Nuclear Power Plant 3D Composition.
 */
const MAIN_ALL_24 = Array.from({ length: 24 }, (_, i) => i);
export const RooppurNuclearHeritage3D: React.FC = () => (
  <RooppurSequenceRenderer sceneIndexMap={MAIN_ALL_24} />
);

/**
 * YouTube Shorts 170-Second (5,100-Frame @ 30fps, 1080×1920) Episode 07 Composition.
 * Exact 17-part selection matching voice-shorts/ and rooppur-nuclear-shorts.srt.
 */
export const RooppurNuclearShorts3D: React.FC = () => (
  <RooppurSequenceRenderer sceneIndexMap={SHORTS_TO_MAIN_INDEX} />
);

/**
 * Dedicated 1080×1920 Rooppur Nuclear Power Plant Thumbnail directly from our 3D scene:
 * - Evening Padma River bank with twin white containment domes, 4 hyperbolic cooling towers venting steam,
 *   turbine halls, transmission towers with glowing lines & riverboat
 * - Big bold Bangla hook: "৬৫ বছরের অপেক্ষা, পরমাণুর বিদ্যুৎ!"
 * - Top badge: "একটা ভবন, একাধিক জীবন | রূপপুর"
 */
const RooppurThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-12.5, 13.8, 52.0);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 49;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(2.8, 5.4, -5.5);
  return null;
};

export const RooppurNuclear3DThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const mood = ERA_MOODS.tomb_twilight;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b1320' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: 46, near: 0.1, far: 340, position: [-10.5, 11.2, 31.5] }}
      >
        <RooppurThumbCam />
        <HeritageSkyAndLights mood={mood} t={3.2} shadowRadius={40} />
        <RooppurPlantComplex3D
          t={3.2}
          mood={mood}
          steamIntensity={1.0}
          lightsOn
          gridPulse
          showBoats
          showBDFlag
        />
        <CirclingBirds3D t={3.2} count={6} centerY={20.5} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(10,14,24,0.74) 0%, rgba(10,14,24,0.08) 30%, rgba(10,14,24,0.08) 56%, rgba(8,12,20,0.94) 100%)',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        {/* Top Badge: একটা ভবন, একাধিক জীবন | রূপপুর */}
        <div
          style={{
            position: 'absolute',
            top: 74,
            left: 36,
            right: 36,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(10, 18, 32, 0.86)',
              border: '2px solid rgba(255, 216, 74, 0.88)',
              borderRadius: 999,
              padding: '12px 30px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.58)',
            }}
          >
            <div style={{ width: 6, height: 30, borderRadius: 3, background: '#FFD84A' }} />
            <span style={{ color: '#FFF7E4', fontSize: 28, fontWeight: 700, letterSpacing: 0.3 }}>
              একটা ভবন, একাধিক জীবন | রূপপুর
            </span>
          </div>
        </div>

        {/* Big Bold Bangla Hook Headline: ৬৫ বছরের অপেক্ষা, পরমাণুর বিদ্যুৎ! */}
        <div style={{ position: 'absolute', bottom: 122, left: 32, right: 32, textAlign: 'center' }}>
          <div
            style={{
              fontSize: 94,
              fontWeight: 700,
              color: '#FFD84A',
              lineHeight: 1.08,
              textShadow:
                '-4px -4px 0 #101418, 4px -4px 0 #101418, -4px 4px 0 #101418, 4px 4px 0 #101418, 0 12px 32px rgba(0,0,0,0.92)',
            }}
          >
            ৬৫ বছরের অপেক্ষা,
          </div>
          <div
            style={{
              fontSize: 102,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.08,
              marginTop: 6,
              textShadow:
                '-4px -4px 0 #0c4a6e, 4px -4px 0 #0c4a6e, -4px 4px 0 #0c4a6e, 4px 4px 0 #0c4a6e, 0 14px 36px rgba(0,0,0,0.94)',
            }}
          >
            পরমাণুর বিদ্যুৎ!
          </div>
          <div
            style={{
              marginTop: 22,
              display: 'inline-block',
              padding: '10px 28px',
              borderRadius: 999,
              background: 'rgba(12, 74, 110, 0.92)',
              border: '2px solid rgba(255, 216, 74, 0.85)',
              color: '#FFFBEB',
              fontSize: 28,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            রূপপুর পারমাণবিক বিদ্যুৎকেন্দ্র · ২,৪০০ মেগাওয়াট
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
