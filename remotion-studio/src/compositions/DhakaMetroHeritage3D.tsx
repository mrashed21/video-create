import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DhakaCityCorridor3D,
  DhakaMetroTrain3D,
  MetroElevatedStation3D,
  MetroElevatedViaduct3D,
} from '../components/3d/heritage/DhakaMetro3D';
import {
  AcCoachInteriorScene3D,
  BusClockLossScene3D,
  BusWaitSunsetScene3D,
  CrowdedPlatformScene3D,
  DiabariDepot2016Scene3D,
  DmtclApproval2012Scene3D,
  EveningFamilySavingsScene3D,
  Inauguration2022Scene3D,
  JapaneseTrainsDepotScene3D,
  JicaPlan20YrScene3D,
  KamalapurExtensionScene3D,
  MetroCostRiseScene3D,
  MotijheelRushScene3D,
  Mrt5CrossMapScene3D,
  OutsideMetroJamScene3D,
  RouteMap16StationsScene3D,
  SixLineNetworkScene3D,
  TrafficSpeedDropScene3D,
  UndergroundMrt1Scene3D,
  ViaductConstructionScene3D,
} from '../components/3d/heritage/MetroSpecialScenes3D';
import { AhsanFlag3D } from '../components/3d/heritage/AhsanManzil3D';
import {
  CirclingBirds3D,
  ERA_MOODS,
  HeritagePerson3D,
  HeritageSkyAndLights,
} from '../components/3d/heritage/HeritageProps3D';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface MetroCueSpec {
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
}

const CUE_FRAMES = 300; // 10s @ 30fps -> Main: 7,200f (240s), Shorts: 5,100f (170s)

const METRO_CUES: MetroCueSpec[] = [
  {
    year: 'মাথার ওপর ট্রেন!',
    eraName: 'ঢাকা মেট্রোরেল · উত্তরা থেকে মতিঝিল ৩৮ মিনিট',
    headline: 'হাঁটার গতির শহরে\nমাথার ওপর ট্রেন!',
    subtitle: 'যে শহরে গাড়ি চলে প্রায় হাঁটার গতিতে, সেখানে মাথার ওপর দিয়ে ছুটছে ট্রেন, উত্তরা থেকে মতিঝিল মাত্র আটত্রিশ মিনিটে, ভাবা যায়!',
  },
  {
    year: '২৮ ডিসেম্বর ২০২২',
    eraName: 'বাংলাদেশে প্রথম মেট্রোরেলের উদ্বোধন',
    subtitle: 'চার বছর আগে আজকের দিনেই, আটাশে ডিসেম্বর দুই হাজার বাইশ সালে, বাংলাদেশে প্রথম মেট্রোরেলের উদ্বোধন হয়েছিল ঢাকায়। সেদিনই বদলে গেল ঢাকার গল্প।',
  },
  {
    year: 'গতি ২১ থেকে ৫-এর নিচে',
    eraName: '২০০৭–২০২২ · যানজটে থমকে থাকা ঢাকা',
    subtitle: 'কিন্তু তার আগে ঢাকার গল্পটা ছিল যন্ত্রণার। দুই হাজার সাত সালে গাড়ির গতি ছিল ঘণ্টায় একুশ কিলোমিটার, পরে নেমে এলো পাঁচেরও নিচে।',
  },
  {
    year: 'প্রতিদিন ৫০ লাখ কর্মঘণ্টা নষ্ট',
    eraName: 'বুয়েট গবেষণা · বছরে ~৩৭,০০০ কোটি ক্ষতি',
    subtitle: 'বুয়েটের গবেষণা বলছে, যানজটে প্রতিদিন নষ্ট হতো প্রায় পঞ্চাশ লাখ কর্মঘণ্টা, বছরে ক্ষতি প্রায় সাঁইত্রিশ হাজার কোটি টাকা। শহরটা যেন থমকে ছিল।',
  },
  {
    year: 'উত্তরা–মতিঝিল ২–৩ ঘণ্টা',
    eraName: 'অফিস · ক্লাস · হাসপাতাল — শুধুই অপেক্ষা',
    subtitle: 'উত্তরা থেকে মতিঝিল বাসে যেতে লাগত দুই থেকে তিন ঘণ্টা, কখনো আরও বেশি। অফিস, ক্লাস, হাসপাতাল, সবখানেই শুধু অপেক্ষা আর অপেক্ষা।',
  },
  {
    year: 'বিশ বছরের পরিবহন পরিকল্পনা',
    eraName: 'জাইকার জরিপ · উড়াল ট্রেনই ঢাকার পথ',
    subtitle: 'সমাধান খুঁজতে এলো বিশ বছরের পরিবহন পরিকল্পনা। জাইকার জরিপ বলল, উড়াল ট্রেনই ঢাকার পথ, মাথার ওপরে ছুটবে ট্রেন প্রতিদিন।',
  },
  {
    year: '২০১২ অনুমোদন, ২০১৩ DMTCL',
    eraName: 'ঢাকা মাস ট্রানজিট কোম্পানি লিমিটেড',
    subtitle: 'দুই হাজার বারো সালে প্রকল্প অনুমোদন পেল, পরের বছর তৈরি হলো ঢাকা মাস ট্রানজিট কোম্পানি লিমিটেড, সংক্ষেপে ডিএমটিসিএল। দায়িত্ব পেল তারাই।',
  },
  {
    year: '২৬ জুন ২০১৬, নির্মাণ শুরু',
    eraName: 'জাইকা ঋণ · উত্তরা দিয়াবাড়ি ডিপো',
    subtitle: 'ঋণের বড় অংশ দিল জাইকা। দুই হাজার ষোলো সালের ছাব্বিশে জুন উত্তরা দিয়াবাড়িতে ডিপোর কাজ দিয়ে শুরু হলো নির্মাণ। উত্তরের আকাশে উঠল নতুন স্বপ্ন।',
  },
  {
    year: 'মাথার ওপরে উঠল পিলার',
    eraName: 'রোকেয়া সরণি · ফার্মগেট · শাহবাগ ভায়াডাক্ট',
    subtitle: 'তারপর বছরের পর বছর রোকেয়া সরণি, ফার্মগেট, শাহবাগের মাথার ওপরে উঠল বিশাল পিলার। নিচে যানজট, ওপরে ভবিষ্যতের রেলপথ।',
  },
  {
    year: 'খরচ ৩৩,৪৭২ কোটি টাকা',
    eraName: '২১,৯৮৫ কোটি থেকে বেড়ে · প্রতি কিমি >১,০০০ কোটি',
    subtitle: 'খরচও বাড়ল ধাপে ধাপে। একুশ হাজার নয়শো পঁচাশি কোটি থেকে বেড়ে দাঁড়াল তেত্রিশ হাজার চারশো বাহাত্তর কোটি টাকায়। প্রতি কিলোমিটারে হাজার কোটির বেশি!',
  },
  {
    year: 'কাওয়াসাকি–মিতসুবিশির ২৪ ট্রেন',
    eraName: '৬ কোচ · শীতাতপ · ২,০০০+ যাত্রী/ট্রেন',
    subtitle: 'জাপান থেকে এলো কাওয়াসাকি ও মিতসুবিশির তৈরি চব্বিশটি ট্রেন, প্রতিটিতে ছয়টি করে শীতাতপ নিয়ন্ত্রিত কোচ, একসঙ্গে দুই হাজারের বেশি যাত্রী।',
  },
  {
    year: '২৮ ডিসেম্বর ২০২২, প্রথম চলাচল',
    eraName: 'উত্তরা উত্তর — আগারগাঁও · ৯ স্টেশন',
    subtitle: 'অবশেষে আটাশে ডিসেম্বর দুই হাজার বাইশ, উত্তরা উত্তর থেকে আগারগাঁও পর্যন্ত নয়টি স্টেশনে উদ্বোধন হলো, পরদিন থেকে যাত্রী উঠল ট্রেনে।',
  },
  {
    year: '৪ নভেম্বর ২০২৩, মতিঝিল',
    eraName: 'বছরের শেষে সব ১৬ স্টেশন চালু',
    subtitle: 'চারে নভেম্বর দুই হাজার তেইশ, লাইন পৌঁছল মতিঝিলে। বছরের শেষে চালু হয়ে গেল সবকটি, মোট ষোলোটি স্টেশন। এক ট্রেনেই পুরো শহর পাড়ি।',
  },
  {
    year: 'উত্তরা উত্তর থেকে মতিঝিল',
    eraName: 'পল্লবী · মিরপুর ১০ · ফার্মগেট · শাহবাগ · ঢাবি',
    subtitle: 'আজ এমআরটি লাইন ছয় ছুটছে উত্তরার উত্তরা উত্তর থেকে পল্লবী, মিরপুর দশ, ফার্মগেট, শাহবাগ, ঢাকা বিশ্ববিদ্যালয় হয়ে মতিঝিল পর্যন্ত।',
  },
  {
    year: '৩৮ মিনিট, ভাড়া ২০–১০০ টাকা',
    eraName: 'পুরো পথ ২০.১ কিলোমিটার',
    subtitle: 'পুরো পথ বিশ দশমিক এক কিলোমিটার, সময় মাত্র আটত্রিশ মিনিট। ভাড়া সর্বনিম্ন বিশ টাকা, উত্তরা থেকে মতিঝিল পুরো পথ একশো টাকা।',
  },
  {
    year: 'প্রতিদিন সাড়ে ৪ লাখ যাত্রী',
    eraName: '১০ সেপ্টেম্বর ২০২৬ ~৫ লাখ · মোট ৩১ কোটি+',
    subtitle: 'এখন প্রতিদিন সাড়ে চার লাখের বেশি মানুষ চড়েন এই ট্রেনে। দুই হাজার ছাব্বিশের দশে সেপ্টেম্বর একদিনেই যাত্রী ছিল প্রায় পাঁচ লাখ। মোট যাত্রী ছাড়িয়েছে একত্রিশ কোটি।',
  },
  {
    year: 'মতিঝিলে প্রতিদিন প্রায় ১ লাখ',
    eraName: 'মিরপুর ১০ ও কারওয়ান বাজারেও উপচে পড়া ভিড়',
    subtitle: 'সবচেয়ে ব্যস্ত মতিঝিল স্টেশন, প্রতিদিন প্রায় এক লাখ মানুষের ওঠানামা সেখানে। মিরপুর দশ আর কারওয়ান বাজারেও উপচে পড়া ভিড়। প্ল্যাটফর্মে দাঁড়ানোর জায়গাও মেলে না।',
  },
  {
    year: 'বছরে সাশ্রয় প্রায় ৩,৫০০ কোটি',
    eraName: 'কর্তৃপক্ষের হিসাব · হারানো সময় ফিরছে',
    subtitle: 'কর্তৃপক্ষের হিসাব, এই এক লাইনেই বছরে সাশ্রয় হচ্ছে প্রায় সাড়ে তিন হাজার কোটি টাকার সময় আর যানবাহনের খরচ। মানুষ ফিরে পাচ্ছে হারানো সময়।',
  },
  {
    year: 'এক লাইনে যানজট শেষ নয়',
    eraName: 'মেট্রোর বাইরের ঢাকা এখনো ধীর · চাই পুরো জাল',
    subtitle: 'তবু সত্যি কথা হলো, একটা লাইন দিয়ে পুরো ঢাকার যানজট শেষ হয়নি। মেট্রোর বাইরের শহরটা এখনো আগের মতোই ধীর। চাই পুরো মেট্রোর জাল।',
  },
  {
    year: 'কমলাপুর, লক্ষ্য জুলাই ২০২৭',
    eraName: 'আরও ১.১৬ কিমি · কাজ প্রায় ৮৫% শেষ',
    subtitle: 'এবার লাইন যাচ্ছে কমলাপুরে, আরও এক দশমিক এক ছয় কিলোমিটার। কাজ প্রায় পঁচাশি শতাংশ শেষ, যাত্রী চলাচলের লক্ষ্য দুই হাজার সাতাশের জুলাই।',
  },
  {
    year: 'MRT-1, লক্ষ্য ২০৩৩',
    eraName: 'বিমানবন্দর — কমলাপুর দেশের প্রথম পাতাল মেট্রো',
    subtitle: 'এরপর আসছে এমআরটি লাইন এক, বিমানবন্দর থেকে কমলাপুর পর্যন্ত দেশের প্রথম পাতাল মেট্রো, পূর্বাচলের শাখাসহ লক্ষ্য দুই হাজার তেত্রিশ সাল।',
  },
  {
    year: 'MRT-5, লক্ষ্য ২০৩২–৩৩',
    eraName: 'উত্তর হেমায়েতপুর–ভাটারা · দক্ষিণ গাবতলী–দাশেরকান্দি',
    subtitle: 'এমআরটি লাইন পাঁচের উত্তর পথ যাবে হেমায়েতপুর থেকে ভাটারা, লক্ষ্য দুই হাজার বত্রিশ। দক্ষিণ পথ গাবতলী থেকে দাশেরকান্দি, অনুমোদন পেয়েছে এবারই।',
  },
  {
    year: 'ছয় লাইনের স্বপ্ন',
    eraName: 'প্রায় ১২৯ কিমি মেট্রো নেটওয়ার্ক',
    subtitle: 'একসময় পরিকল্পনা ছিল দুই হাজার ত্রিশ সালেই ছয়টি লাইনের জাল, প্রায় একশো ঊনত্রিশ কিলোমিটার পথ। সময় পিছিয়েছে, কিন্তু স্বপ্নটা এখনো বেঁচে আছে।',
  },
  {
    year: 'একটা শহর, অনেক জীবন',
    eraName: 'যানজটের ঢাকা থেকে মাথার ওপরের ট্রেনের ঢাকা',
    subtitle: 'একটা শহর, কত জীবন, যানজটের ঢাকা থেকে মাথার ওপরের ট্রেনের ঢাকা। পরের ভিডিও কোনটা চান, শহীদ মিনার, নাকি অপরাজেয় বাংলা?',
  },
];

// Exact 17-part YouTube Shorts mapping from script-shorts.md:
// Parts 1, 2, 3, 4, 8, 9, 10, 11, 12, 13, 15, 16, 18, 19, 20, 21, 24 (0-indexed below)
const SHORTS_TO_MAIN_INDEX = [0, 1, 2, 3, 7, 8, 9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 23];

const METRO_SIX_ERAS = [
  { yr: 'যানজট', lbl: '২–৩ ঘণ্টা' },
  { yr: '২০১৬', lbl: 'নির্মাণ' },
  { yr: '২০২২', lbl: 'উদ্বোধন' },
  { yr: 'আজ', lbl: '৪.৫ লাখ+' },
  { yr: '২০২৭', lbl: 'কমলাপুর' },
  { yr: 'ভবিষ্যৎ', lbl: '৬ লাইন' },
];

/**
 * Deterministic 9:16 Portrait-Tuned 3D Camera Rig across ALL 24 Distinct Dhaka Metro Rail Scenes!
 */
const MetroCameraRig: React.FC<{ sceneIndex: number; p: number; localT: number }> = ({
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

  let pos: [number, number, number] = [0, 12, 32];
  let tgt: [number, number, number] = [0, 6, 0];
  let fov = 48;

  switch (sceneIndex) {
    case 0: // Cue 1: Evening Farmgate — orbiting smoothly alongside speeding elevated green-white train above jam!
      pos = lerp3([-16, 11.2, 27.5], [14, 10.6, 23.5]);
      tgt = lerp3([-4, 6.2, 0], [8, 6.4, 0]);
      fov = 48;
      break;
    case 1: // Cue 2: Aerial pull-back descending toward Uttara North decorated station & cheering crowd!
      pos = lerp3([-14, 21.0, 38.0], [10, 11.5, 22.5]);
      tgt = [0, 6.8, 0];
      fov = 48;
      break;
    case 2: // Cue 3: Rokeya Sarani traffic gridlock gliding past bumper-to-bumper buses & dropping speedometer
      pos = lerp3([-10, 5.2, 20.5], [10, 5.0, 18.5]);
      tgt = [0, 3.6, 0.5];
      fov = 47;
      break;
    case 3: // Cue 4: Inside jammed bus with seated commuters, spinning wall clock & frozen traffic outside
      pos = lerp3([-3.2, 3.2, 11.4], [3.2, 3.0, 10.8]);
      tgt = [0, 2.2, 0.0];
      fov = 46;
      break;
    case 4: // Cue 5: Bus interior waiting crowd & slow route bar into deepening sunset
      pos = lerp3([-3.4, 2.6, 11.2], [3.4, 2.7, 10.6]);
      tgt = [0, 2.0, -0.5];
      fov = 46;
      break;
    case 5: // Cue 6: Beat 1 Dhaka STP 3D Map -> Beat 2 JICA & BD engineers talking around table
      if (localT < 4.6) {
        pos = lerp3([-2.5, 15.8, 12.2], [2.5, 13.5, 10.6]);
        tgt = [0, 0.2, 0];
      } else {
        const ep = Math.min(1, (localT - 4.6) / 5.4);
        pos = [-5.2 + ep * 10.4, 3.8, 11.2];
        tgt = [0, 1.8, -0.5];
      }
      fov = 47;
      break;
    case 6: // Cue 7: 2012 Approval file + DMTCL Metro Rail Bhaban plaque & mini viaduct model
      pos = lerp3([-4.2, 3.8, 13.8], [4.0, 3.6, 13.0]);
      tgt = [0, 2.2, -0.8];
      fov = 46;
      break;
    case 7: // Cue 8: 26 June 2016 Uttara Diabari Depot aerial orbit over cranes & hard-hat workers
      pos = lerp3([-17, 13.5, 25.0], [16, 14.5, 22.5]);
      tgt = [0, 3.2, -2.5];
      fov = 48;
      break;
    case 8: // Cue 9: Farmgate viaduct piers rising from traffic level up along launching gantry!
      pos = lerp3([-14, 5.4, 24.0], [13, 13.5, 21.0]);
      tgt = lerp3([0, 4.8, 0], [4, 8.8, 0]);
      fov = 48;
      break;
    case 9: // Cue 10: Cost rise 21,985 -> 33,472 crore over viaduct & station
      pos = lerp3([-6.5, 6.8, 22.0], [6.5, 7.2, 21.0]);
      tgt = [0, 3.8, -0.5];
      fov = 47;
      break;
    case 10: // Cue 11: Diabari Depot parallel 6-coach Kawasaki-Mitsubishi trains smooth tracking shot
      pos = lerp3([-14, 6.2, 19.5], [14, 6.8, 18.0]);
      tgt = [0, 2.4, -1.0];
      fov = 47;
      break;
    case 11: // Cue 12: 28 Dec 2022 Uttara North ribbon cutting & cheering crowd as first train departs
      pos = lerp3([-5.8, 3.4, 11.8], [5.8, 3.6, 11.0]);
      tgt = [0, 1.9, -1.2];
      fov = 47;
      break;
    case 12: // Cue 13: 4 Nov 2023 Aerial follow tracking train entering Motijheel tall towers!
      pos = lerp3([-18, 15.5, 28.0], [18, 17.5, 26.0]);
      tgt = lerp3([-6, 8.2, -2.0], [10, 9.2, -4.0]);
      fov = 48;
      break;
    case 13: // Cue 14: 16-station MRT Line 6 glowing route map following miniature train south
      pos = lerp3([-4.2, 16.5, 13.5], [4.2, 14.5, 12.2]);
      tgt = [0, 0.2, 0.2];
      fov = 47;
      break;
    case 14: // Cue 15: Inside cool AC Metro coach gliding down aisle past seated/standing commuters
      pos = lerp3([0.35, 1.95, 7.6], [-0.35, 1.88, 2.8]);
      tgt = [0, 1.68, -5.8];
      fov = 47;
      break;
    case 15: // Cue 16: High angled shot over crowded Mirpur-10 platform & opening Platform Screen Doors
      pos = lerp3([-7.2, 6.8, 14.8], [7.2, 6.4, 14.0]);
      tgt = [0, 1.6, -1.5];
      fov = 47;
      break;
    case 16: // Cue 17: Motijheel Station commuter rush with bank-district skyscrapers towering behind
      pos = lerp3([-7.5, 5.2, 22.5], [7.5, 5.4, 21.5]);
      tgt = [0, 3.6, -4.5];
      fov = 48;
      break;
    case 17: // Cue 18: Warm evening family reunion outside station (3,500 cr savings)
      pos = lerp3([-4.5, 3.0, 10.6], [4.2, 2.9, 9.8]);
      tgt = [0, 1.8, -0.5];
      fov = 46;
      break;
    case 18: // Cue 19: Contrast shot — foreground jammed street with distant gliding elevated Metro
      pos = lerp3([-11, 5.8, 22.0], [11, 6.2, 20.5]);
      tgt = [0, 4.4, -6.0];
      fov = 48;
      break;
    case 19: // Cue 20: Kamalapur 1.16 km extension aerial orbit showing Kamalapur umbrella roof + Metro site
      pos = lerp3([-21, 15.5, 34.0], [20, 16.5, 32.0]);
      tgt = [0, 5.0, -3.5];
      fov = 48;
      break;
    case 20: // Cue 21: Underground MRT-1 cutaway following sleek cyan subterranean train through tunnel!
      pos = lerp3([-10, 1.6, 27.0], [12, 1.0, 25.5]);
      tgt = [0, -1.2, -1.5];
      fov = 47;
      break;
    case 21: // Cue 22: MRT-5 North & South intersecting Line 6 at Mirpur-10 Interchange
      pos = lerp3([-4.8, 20.5, 16.5], [4.8, 18.8, 15.2]);
      tgt = [0, 0.2, 0];
      fov = 48;
      break;
    case 22: // Cue 23: Aerial pull-back over futuristic glowing 6-line Dhaka Metro network (~129 km)
      pos = lerp3([-5.5, 19.5, 19.5], [7.5, 25.5, 26.0]);
      tgt = [0, 0.6, 0];
      fov = 48;
      break;
    case 23: // Cue 24: 6-Era Rapid Summary Montage -> Sunset Aerial Pull-Back Finale over Dhaka Metro!
    default:
      {
        if (p < 0.14) {
          pos = [-8, 5.0, 19.0];
          tgt = [0, 3.2, 0.5];
        } else if (p < 0.28) {
          pos = [-12, 10.5, 22.5];
          tgt = [2, 7.2, 0];
        } else if (p < 0.42) {
          pos = [-4.5, 3.4, 11.2];
          tgt = [0, 1.9, -1.2];
        } else if (p < 0.56) {
          pos = [-5.8, 6.4, 11.8];
          tgt = [0, 1.6, -1.5];
        } else if (p < 0.70) {
          pos = [-16, 14.5, 27.5];
          tgt = [0, 5.2, -3.5];
        } else {
          const sp = (p - 0.7) / 0.3;
          pos = [-12 + sp * 26, 11.5 + sp * 14.5, 26.0 + sp * 22.0];
          tgt = [2, 6.2, 0];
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
 * Main 3D Stage Router dispatching ALL 24 Distinct Dhaka Metro Rail Scenes!
 */
const MetroStage3D: React.FC<{
  sceneIndex: number;
  p: number;
  localT: number;
  globalT: number;
}> = ({ sceneIndex, p, localT, globalT }) => {
  if (sceneIndex === 2) return <TrafficSpeedDropScene3D localT={localT} />;
  if (sceneIndex === 3) return <BusClockLossScene3D localT={localT} />;
  if (sceneIndex === 4) return <BusWaitSunsetScene3D localT={localT} />;
  if (sceneIndex === 5) return <JicaPlan20YrScene3D localT={localT} />;
  if (sceneIndex === 6) return <DmtclApproval2012Scene3D localT={localT} />;
  if (sceneIndex === 7) return <DiabariDepot2016Scene3D localT={localT} />;
  if (sceneIndex === 8) return <ViaductConstructionScene3D localT={localT} />;
  if (sceneIndex === 9) return <MetroCostRiseScene3D localT={localT} />;
  if (sceneIndex === 10) return <JapaneseTrainsDepotScene3D localT={localT} />;
  if (sceneIndex === 11) return <Inauguration2022Scene3D localT={localT} />;
  if (sceneIndex === 13) return <RouteMap16StationsScene3D localT={localT} />;
  if (sceneIndex === 14) return <AcCoachInteriorScene3D localT={localT} />;
  if (sceneIndex === 15) return <CrowdedPlatformScene3D localT={localT} />;
  if (sceneIndex === 16) return <MotijheelRushScene3D localT={localT} />;
  if (sceneIndex === 17) return <EveningFamilySavingsScene3D localT={localT} />;
  if (sceneIndex === 18) return <OutsideMetroJamScene3D localT={localT} />;
  if (sceneIndex === 19) return <KamalapurExtensionScene3D localT={localT} />;
  if (sceneIndex === 20) return <UndergroundMrt1Scene3D localT={localT} />;
  if (sceneIndex === 21) return <Mrt5CrossMapScene3D localT={localT} />;
  if (sceneIndex === 22) return <SixLineNetworkScene3D localT={localT} />;

  // CUE 24 (index 23): 6-Era Rapid Summary Montage -> Sunset Aerial Finale!
  if (sceneIndex === 23) {
    if (p < 0.14) return <TrafficSpeedDropScene3D localT={6.5} />;
    if (p < 0.28) return <ViaductConstructionScene3D localT={4.5} />;
    if (p < 0.42) return <Inauguration2022Scene3D localT={4.0} />;
    if (p < 0.56) return <CrowdedPlatformScene3D localT={5.0} />;
    if (p < 0.70) return <KamalapurExtensionScene3D localT={4.5} />;
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={globalT} shadowRadius={44} />
        <DhakaCityCorridor3D t={globalT} lightsOn denseTraffic />
        <MetroElevatedViaduct3D length={130} height={7.4} />
        <DhakaMetroTrain3D position={[-12 + (p - 0.7) * 85, 8.08, 1.15]} coaches={6} lightsOn />
        <CirclingBirds3D t={globalT} count={7} centerY={19} />
      </group>
    );
  }

  // CUE 2 (index 1): 28 Dec 2022 Uttara North Aerial Inauguration Crowd & Decorated Train!
  if (sceneIndex === 1) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={globalT} shadowRadius={42} />
        <DhakaCityCorridor3D t={globalT} denseTraffic={false} showPedestrians={false} />
        <MetroElevatedViaduct3D length={120} height={7.4} />
        <MetroElevatedStation3D position={[0, 0, 0]} nameBn="উত্তরা উত্তর" nameEn="UTTARA NORTH · 28 DEC 2022" />
        <DhakaMetroTrain3D position={[-4 + localT * 1.4, 8.08, 1.15]} coaches={6} lightsOn />
        <AhsanFlag3D era="bangladesh" position={[-9.5, 0, 9.5]} t={globalT} poleHeight={8.5} scale={1.1} />
        <AhsanFlag3D era="bangladesh" position={[9.5, 0, 9.5]} t={globalT} poleHeight={8.5} scale={1.1} />
        {/* Cheering Bangladeshi Commuters Waving Outside Uttara North */}
        <HeritagePerson3D position={[-4.5, 0.05, 9.8]} rotationY={0.2} outfit="sari" gender="female" shirtColor="#be123c" lowerColor="#006a4e" action="wave" t={globalT} phase={0.1} />
        <HeritagePerson3D position={[-1.8, 0.05, 10.2]} rotationY={0.1} outfit="panjabi" shirtColor="#f5efe2" lowerColor="#334155" hat="tupi" action="wave" t={globalT} phase={0.7} />
        <HeritagePerson3D position={[1.8, 0.05, 10.2]} rotationY={-0.1} outfit="suit" shirtColor="#1e293b" lowerColor="#0f172a" action="wave" t={globalT} phase={1.4} />
        <HeritagePerson3D position={[4.5, 0.05, 9.8]} rotationY={-0.2} outfit="sari" gender="female" shirtColor="#7c3aed" lowerColor="#0f766e" action="wave" t={globalT} phase={2.1} />
        <CirclingBirds3D t={globalT} count={6} centerY={18} />
      </group>
    );
  }

  // CUE 13 (index 12): 4 Nov 2023 Aerial Follow — Train Entering Motijheel Tall Commercial Skyline!
  if (sceneIndex === 12) {
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={globalT} shadowRadius={44} />
        <DhakaCityCorridor3D t={globalT} tallSkyline denseTraffic={false} />
        <MetroElevatedViaduct3D length={130} height={7.4} />
        <MetroElevatedStation3D position={[16, 0, 0]} nameBn="মতিঝিল" nameEn="MOTIJHEEL · 4 NOV 2023" />
        <DhakaMetroTrain3D position={[-22 + localT * 4.2, 8.08, 1.15]} coaches={6} lightsOn />
        <CirclingBirds3D t={globalT} count={7} centerY={20} />
      </group>
    );
  }

  // CUE 1 (index 0): Evening Farmgate Hero — Green-White Metro Train Gliding Swiftly Above Gridlocked Dhaka Traffic!
  return (
    <group>
      <HeritageSkyAndLights mood={ERA_MOODS.tomb_twilight} t={globalT} shadowRadius={40} />
      <DhakaCityCorridor3D t={globalT} lightsOn denseTraffic />
      <MetroElevatedViaduct3D length={130} height={7.4} />
      <DhakaMetroTrain3D position={[-18 + localT * 4.4, 8.08, 1.15]} coaches={6} lightsOn />
      <DhakaMetroTrain3D position={[28 - localT * 3.8, 8.08, -1.15]} rotationY={Math.PI} coaches={6} lightsOn />
      <CirclingBirds3D t={globalT} count={6} centerY={18} />
    </group>
  );
};

/**
 * Shared Engine Renderer supporting BOTH:
 * - Main 24-Part 240s Heritage Video (FB / IG / TikTok)
 * - 17-Part 170s YouTube Shorts Video (exact mapped parts from script-shorts.md)
 */
const MetroSequenceRenderer: React.FC<{ sceneIndexMap: number[] }> = ({ sceneIndexMap }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const totalCues = sceneIndexMap.length;
  const localCueIdx = Math.min(totalCues - 1, Math.floor(frame / CUE_FRAMES));
  const sceneIndex = sceneIndexMap[localCueIdx];
  const cueFrame = frame - localCueIdx * CUE_FRAMES;
  const p = cueFrame / Math.max(1, CUE_FRAMES - 1);
  const localT = cueFrame / fps;
  const globalT = frame / fps;
  const spec = METRO_CUES[sceneIndex];

  const montageActiveEra = sceneIndex === 23 ? Math.min(5, Math.floor(p * 6)) : undefined;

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
        camera={{ fov: 48, near: 0.1, far: 360, position: [0, 12, 30] }}
      >
        <MetroCameraRig sceneIndex={sceneIndex} p={p} localT={localT} />
        <MetroStage3D sceneIndex={sceneIndex} p={p} localT={localT} globalT={globalT} />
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
        montageEras={METRO_SIX_ERAS}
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

const MAIN_ALL_24 = Array.from({ length: 24 }, (_, i) => i);
export const DhakaMetroHeritage3D: React.FC = () => (
  <MetroSequenceRenderer sceneIndexMap={MAIN_ALL_24} />
);

export const DhakaMetroShorts3D: React.FC = () => (
  <MetroSequenceRenderer sceneIndexMap={SHORTS_TO_MAIN_INDEX} />
);

/**
 * Dedicated 1080×1920 Dhaka Metro Rail Thumbnail from our 3D scene:
 * - Evening Farmgate: green-white 6-coach Metro train speeding along elevated concrete viaduct
 * - Gridlocked buses, CNGs & cars with glowing brake lights stuck below
 * - Big bold Bangla hook: "হাঁটার গতির শহরে মাথার ওপর ট্রেন!"
 * - Top badge: "একটা ভবন, একাধিক জীবন | ঢাকার মেট্রোরেল"
 */
const MetroThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-13.5, 9.8, 27.5);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 48;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(1.5, 5.4, 0);
  return null;
};

export const DhakaMetro3DThumbnail: React.FC = () => {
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
        camera={{ fov: 48, near: 0.1, far: 340, position: [-13.5, 9.8, 27.5] }}
      >
        <MetroThumbCam />
        <HeritageSkyAndLights mood={mood} t={3.0} shadowRadius={42} />
        <DhakaCityCorridor3D t={3.0} lightsOn denseTraffic />
        <MetroElevatedViaduct3D length={130} height={7.4} />
        <DhakaMetroTrain3D position={[-12.8, 8.08, 1.15]} coaches={6} lightsOn />
        <CirclingBirds3D t={3.0} count={6} centerY={18.5} />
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
        {/* Top Badge: একটা ভবন, একাধিক জীবন | ঢাকার মেট্রোরেল */}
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
              background: 'rgba(10, 22, 20, 0.86)',
              border: '2px solid rgba(255, 216, 74, 0.88)',
              borderRadius: 999,
              padding: '12px 28px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.58)',
            }}
          >
            <div style={{ width: 6, height: 30, borderRadius: 3, background: '#FFD84A' }} />
            <span style={{ color: '#FFF7E4', fontSize: 27, fontWeight: 700, letterSpacing: 0.3 }}>
              একটা ভবন, একাধিক জীবন | ঢাকার মেট্রোরেল
            </span>
          </div>
        </div>

        {/* Big Bold Bangla Hook Headline: হাঁটার গতির শহরে মাথার ওপর ট্রেন! */}
        <div style={{ position: 'absolute', bottom: 118, left: 32, right: 32, textAlign: 'center' }}>
          <div
            style={{
              fontSize: 90,
              fontWeight: 700,
              color: '#FFD84A',
              lineHeight: 1.08,
              textShadow:
                '-4px -4px 0 #101418, 4px -4px 0 #101418, -4px 4px 0 #101418, 4px 4px 0 #101418, 0 12px 32px rgba(0,0,0,0.92)',
            }}
          >
            হাঁটার গতির শহরে
          </div>
          <div
            style={{
              fontSize: 98,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.08,
              marginTop: 6,
              textShadow:
                '-4px -4px 0 #064e3b, 4px -4px 0 #064e3b, -4px 4px 0 #064e3b, 4px 4px 0 #064e3b, 0 14px 36px rgba(0,0,0,0.94)',
            }}
          >
            মাথার ওপর ট্রেন!
          </div>
          <div
            style={{
              marginTop: 22,
              display: 'inline-block',
              padding: '10px 28px',
              borderRadius: 999,
              background: 'rgba(0, 106, 78, 0.94)',
              border: '2px solid rgba(255, 216, 74, 0.85)',
              color: '#FFFBEB',
              fontSize: 28,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            MRT Line 6 · উত্তরা থেকে মতিঝিল মাত্র ৩৮ মিনিট
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
