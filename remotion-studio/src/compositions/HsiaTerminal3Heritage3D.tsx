import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Aircraft3D, Terminal3Building3D } from '../components/3d/heritage/HsiaTerminal3D';
import {
  BlueprintT3Scene3D,
  ContractSigning2026Scene3D,
  CostCounterExteriorScene3D,
  DesignOfficeRohaniScene3D,
  EidBaggageWaitScene3D,
  EmptySilentHallScene3D,
  ExpatEmotionScene3D,
  FirstFlightTakeoffScene3D,
  Foundation2019Scene3D,
  GlobalRouteMap2028Scene3D,
  Kurmitola1980Scene3D,
  KurmitolaSurvey1960sScene3D,
  NameplateChangeScene3D,
  OldTerminalCrowdScene3D,
  PandemicConstructionScene3D,
  Tejgaon1941Scene3D,
  Tejgaon1947Scene3D,
  Terminal3ConcourseInterior3D,
} from '../components/3d/heritage/HsiaSpecialScenes3D';
import { DhakaBus3D } from '../components/3d/heritage/KamalapurStation3D';
import { StylizedPerson3D } from '../components/3d/heritage/CurzonHall3D';
import {
  CirclingBirds3D,
  ERA_MOODS,
  HeritageSkyAndLights,
  ModernCar3D,
} from '../components/3d/heritage/HeritageProps3D';
import { getBanglaPlacardTexture } from '../components/3d/heritage/curzonTextures';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface HsiaCueSpec {
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
}

const CUE_FRAMES = 300; // 10s @ 30fps -> 24 * 300 = 7,200 frames (240.000s)

const HSIA_CUES: HsiaCueSpec[] = [
  {
    year: 'টার্মিনাল ৩',
    eraName: 'বাইশ হাজার কোটি টাকার স্থাপনা',
    headline: 'বাইশ হাজার কোটির টার্মিনাল,\nতিন বছর খালি!',
    subtitle: 'বাইশ হাজার কোটি টাকার এই টার্মিনাল তৈরি শেষেও প্রায় তিন বছর খালি পড়ে ছিল, অবশেষে বিজয়ের দিনে প্রথম বিমান উড়ল এখান থেকে!',
  },
  {
    year: '১৬ ডিসেম্বর ২০২৬',
    eraName: 'বিজয় দিবসের সন্ধ্যায় নতুন অধ্যায়',
    subtitle: 'ষোলোই ডিসেম্বর দুই হাজার ছাব্বিশ, বিজয় দিবসের সন্ধ্যায় ঢাকার আকাশে নতুন অধ্যায়। হজরত শাহজালাল বিমানবন্দরের তৃতীয় টার্মিনাল অবশেষে যাত্রী পেল।',
  },
  {
    year: '১৯৪১, তেজগাঁও',
    eraName: 'দ্বিতীয় বিশ্বযুদ্ধের সামরিক ঘাঁটি',
    subtitle: 'কিন্তু গল্পের শুরু অনেক আগে, উনিশশো একচল্লিশ সালে তেজগাঁওয়ে। দ্বিতীয় বিশ্বযুদ্ধের সময় ব্রিটিশরা বানিয়েছিল ছোট্ট এক সামরিক বিমানঘাঁটি।',
  },
  {
    year: '১৯৪৭, প্রথম বেসামরিক বিমানবন্দর',
    eraName: 'দেশভাগ · পূর্ববঙ্গের আকাশের দরজা',
    subtitle: 'উনিশশো সাতচল্লিশে দেশভাগের পর তেজগাঁও হলো পূর্ববঙ্গের প্রথম বেসামরিক বিমানবন্দর। ছোট রানওয়ে, ছোট ভবন, তবু সেটাই ছিল ঢাকার আকাশের দরজা।',
  },
  {
    year: 'কুর্মিটোলায় নতুন বিমানবন্দর',
    eraName: 'ফরাসি বিশেষজ্ঞদের সহায়তায় জরিপ',
    subtitle: 'শহর বাড়ল, বিমান বড় হলো, তেজগাঁও আর কুলিয়ে উঠল না। ফরাসি বিশেষজ্ঞদের সহায়তায় কুর্মিটোলায় নতুন আন্তর্জাতিক বিমানবন্দরের কাজ শুরু হলো।',
  },
  {
    year: '১৯৮০, কুর্মিটোলা চালু',
    eraName: 'ঢাকা আন্তর্জাতিক বিমানবন্দর',
    subtitle: 'উনিশশো আশি সালে কুর্মিটোলায় চালু হলো ঢাকা আন্তর্জাতিক বিমানবন্দর। তেজগাঁও থেকে সব ফ্লাইট সরে এলো উত্তরের এই বিশাল মাঠে।',
  },
  {
    year: 'নাম বদলের গল্প',
    eraName: '১৯৮৩ জিয়া · ২০১০ হজরত শাহজালাল',
    subtitle: 'উনিশশো তিরাশি সালে নাম হলো জিয়া আন্তর্জাতিক বিমানবন্দর। দুই হাজার দশ সালে আবার নাম বদলে হলো হজরত শাহজালাল আন্তর্জাতিক বিমানবন্দর।',
  },
  {
    year: 'ধারণক্ষমতার বেশি যাত্রী',
    eraName: 'আশি লাখের জায়গায় ১ কোটি ২৭ লাখ',
    subtitle: 'প্রথম আর দ্বিতীয় টার্মিনালের ধারণক্ষমতা ছিল বছরে মাত্র আশি লাখ যাত্রী। অথচ দুই হাজার পঁচিশ সালে যাত্রী এলো এক কোটি সাতাশ লাখের বেশি।',
  },
  {
    year: 'প্রবাসীদের ভোগান্তি',
    eraName: 'লম্বা লাইন · ঘণ্টার পর ঘণ্টা অপেক্ষা',
    subtitle: 'ফলাফল, লম্বা লাইন, ব্যাগের জন্য ঘণ্টার পর ঘণ্টা অপেক্ষা, প্রবাসীদের ভোগান্তি। ঈদের সময় বিমানবন্দর যেন যুদ্ধক্ষেত্র, সবাই বলল, নতুন টার্মিনাল চাই।',
  },
  {
    year: 'নতুন টার্মিনালের স্বপ্ন',
    eraName: '২০১৬-১৭ · ১৩,৬১০ কোটি অনুমোদন',
    subtitle: 'দুই হাজার ষোলো সালে প্রকল্প হাতে নেওয়া হলো, পরের বছর অনুমোদন পেল তেরো হাজার ছয়শো দশ কোটি টাকায়। স্বপ্ন দেখল দেশ, বিশ্বমানের টার্মিনাল।',
  },
  {
    year: 'জাইকার ঋণ, রোহানি বাহারিনের নকশা',
    eraName: 'চাঙ্গি ধাঁচের স্থাপত্য',
    subtitle: 'টাকার বড় অংশ ঋণ দিল জাপানের জাইকা। নকশা করলেন সিঙ্গাপুরের স্থপতি রোহানি বাহারিন, যিনি চাঙ্গি বিমানবন্দরের টার্মিনালের নকশাতেও ছিলেন।',
  },
  {
    year: '২৮ ডিসেম্বর ২০১৯',
    eraName: 'ভিত্তিপ্রস্তর · মিতসুবিশি, ফুজিতা ও স্যামসাং',
    subtitle: 'আটাশে ডিসেম্বর দুই হাজার উনিশ, ভিত্তিপ্রস্তর বসল। নির্মাণে এলো জাপানের মিতসুবিশি ও ফুজিতা, সঙ্গে দক্ষিণ কোরিয়ার স্যামসাং।',
  },
  {
    year: 'করোনার মধ্যেও নির্মাণ',
    eraName: 'থেমে থাকেনি কুর্মিটোলার ক্রেন',
    subtitle: 'এরপর এলো করোনা মহামারি, সারা বিশ্ব থমকে গেল। তবু কুর্মিটোলায় ক্রেন থামেনি, হাজারো শ্রমিকের হাতে ধীরে ধীরে উঠল কাচ আর ইস্পাতের প্রাসাদ।',
  },
  {
    year: '২ লাখ ৩০ হাজার বর্গমিটার',
    eraName: 'বিশাল কাচের দেয়াল ও উঁচু ছাদ',
    subtitle: 'টার্মিনাল ভবনের আয়তন প্রায় দুই লাখ ত্রিশ হাজার বর্গমিটার। বিশাল কাচের দেয়াল, উঁচু ছাদ, ভেতরে ঢুকলেই মনে হয় বিদেশের কোনো বিমানবন্দর।',
  },
  {
    year: '১২৭ চেক-ইন কাউন্টার',
    eraName: '১২৯ পাসপোর্ট · ১৬ বেল্ট · ১২ বোর্ডিং ব্রিজ',
    subtitle: 'ভেতরে একশো সাতাশটি চেক ইন কাউন্টার, একশো ঊনত্রিশটি পাসপোর্ট কাউন্টার, ষোলোটি ব্যাগেজ বেল্ট আর বারোটি বোর্ডিং ব্রিজ।',
  },
  {
    year: '৭ অক্টোবর ২০২৩',
    eraName: 'আংশিক উদ্বোধন · তারপর নীরবতা',
    subtitle: 'সাতে অক্টোবর দুই হাজার তেইশ, ঘটা করে আংশিক উদ্বোধন হলো। সবাই ভাবল, এবার বুঝি যাত্রী আসবে। কিন্তু তারপর, নীরবতা।',
  },
  {
    year: 'প্রায় তিন বছর খালি',
    eraName: 'পরিচালকের সিদ্ধান্তেই আটকে স্বপ্ন',
    subtitle: 'ভবন প্রায় তৈরি, তবু প্রায় তিন বছর কোনো নিয়মিত ফ্লাইট নয়। কে চালাবে টার্মিনাল, সেই সিদ্ধান্তেই আটকে রইল বাইশ হাজার কোটির স্বপ্ন।',
  },
  {
    year: 'খরচ বেড়ে ২২,২১৩ কোটি',
    eraName: 'তেরো হাজার থেকে বাইশ হাজার কোটি টাকা',
    subtitle: 'এর মধ্যে খরচও বাড়ল, তেরো হাজার কোটি থেকে বাইশ হাজার দুইশো তেরো কোটি টাকা। মানুষ প্রশ্ন তুলল, এত টাকার ভবন খালি থাকবে কতদিন?',
  },
  {
    year: '৩০ নভেম্বর ২০২৬, চুক্তি',
    eraName: 'জাপানি কনসোর্টিয়ামের সঙ্গে ১৫ বছর',
    subtitle: 'অবশেষে ত্রিশে নভেম্বর দুই হাজার ছাব্বিশ, জাপানি কনসোর্টিয়ামের সঙ্গে পনেরো বছরের পরিচালনা চুক্তি হলো। জট খুলল, দরজা খোলার দিন ঠিক হলো।',
  },
  {
    year: '১৬ ডিসেম্বর ২০২৬',
    eraName: 'বিজয় দিবসের সন্ধ্যায় যাত্রীদের হাসি',
    subtitle: 'ষোলোই ডিসেম্বর বিজয় দিবসের সন্ধ্যায় আংশিক কার্যক্রমের উদ্বোধন হলো। প্রথম দিন মাত্র কয়েকটি ফ্লাইট, তবু যাত্রীদের মুখে ছিল বিস্ময় আর হাসি।',
  },
  {
    year: 'প্রথম ফ্লাইট, কুয়ালালামপুর',
    eraName: 'বিমান বাংলাদেশ · সন্ধ্যা ৭:৫৫',
    subtitle: 'প্রথম বিমানটি ছিল বিমান বাংলাদেশ এয়ারলাইন্সের, ঢাকা থেকে কুয়ালালামপুর, সন্ধ্যা সাতটা পঞ্চান্ন মিনিটে। ইতিহাসের পাতায় লেখা হয়ে গেল সেই উড্ডয়ন।',
  },
  {
    year: 'পুরোপুরি চালু ২০২৮-এর লক্ষ্য',
    eraName: 'বছরে আরও ১ কোটি ২০ লাখ যাত্রী',
    subtitle: 'তবে পুরোপুরি চালু হতে এখনো সময় লাগবে, লক্ষ্য দুই হাজার আটাশ সালের ফেব্রুয়ারি মার্চ। তখন বছরে আরও এক কোটি বিশ লাখ যাত্রী সামলাতে পারবে এই টার্মিনাল।',
  },
  {
    year: 'বিদায় আর ফিরে আসা',
    eraName: 'প্রবাসীর কান্না আর হাসির নতুন দরজা',
    subtitle: 'প্রবাসীর কাছে বিমানবন্দর মানে শুধু ভবন নয়, বিদায়ের কান্না আর ফিরে আসার হাসি। এই নতুন দরজা দিয়ে সেই গল্পই চলবে আরও বড় পরিসরে।',
  },
  {
    year: 'একটা বিমানবন্দর, অনেক জীবন',
    eraName: 'তেজগাঁও থেকে কাচের প্রাসাদ',
    subtitle: 'একটা বিমানবন্দর, কত জীবন, তেজগাঁওয়ের ছোট্ট ঘাঁটি থেকে কাচের প্রাসাদ। পরের ভিডিও কোনটা চান, শহীদ মিনার, নাকি পদ্মা সেতু?',
  },
];

const HSIA_FIVE_ERAS = [
  { yr: '১৯৪১', lbl: 'তেজগাঁও' },
  { yr: '১৯৮০', lbl: 'কুর্মিটোলা' },
  { yr: '২০২০', lbl: 'নির্মাণ' },
  { yr: '২০২৪', lbl: '৩ বছর খালি' },
  { yr: '১৬ ডিসে ২৬', lbl: 'প্রথম ফ্লাইট' },
];

/**
 * Deterministic Per-Frame 3D Camera Rig across all 24 distinct HSIA Terminal 3 cues!
 */
const HsiaCameraRig: React.FC<{ cueIndex: number; p: number; localT: number }> = ({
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
  let tgt: [number, number, number] = [0, 4, 0];
  let fov = 45;

  switch (cueIndex) {
    case 0: // Evening illuminated glass Terminal 3 front orbit -> pushing toward glass wall!
      pos = lerp3([-15.5, 8.4, 41.0], [4.5, 6.0, 26.0]);
      tgt = [0, 5.4, 2.0];
      fov = 46;
      break;
    case 1: // Aerial pull-back over T1-2-3, runway & ATC tower -> descending toward T3!
      pos = lerp3([-32, 34, 58], [16, 17, 36]);
      tgt = [-12, 4.0, -8.0];
      fov = 46;
      break;
    case 2: // 1941 Tejgaon dirt runway & WWII prop aircraft
      pos = lerp3([-13.5, 6.0, 19.5], [10.5, 5.8, 17.5]);
      tgt = [-0.5, 2.0, -1.5];
      fov = 46;
      break;
    case 3: // 1947 Tejgaon civil airport + DC-3 + rickshaw & horse carriage
      pos = lerp3([12.5, 5.6, 24.5], [-10.5, 4.8, 21.5]);
      tgt = [0, 2.4, 1.5];
      fov = 46;
      break;
    case 4: // 1960s map pin slide -> cut to green field survey
      if (localT < 4.5) {
        pos = lerp3([0, 12.6, 6.2], [0.4, 10.6, 5.2]);
        tgt = [0, 0.2, -0.4];
      } else {
        const ep = Math.min(1, (localT - 4.5) / 5.5);
        pos = [-6.5 + ep * 12.0, 4.2, 10.8 - ep * 1.4];
        tgt = [0, 1.0, 0.0];
      }
      fov = 46;
      break;
    case 5: // 1980 Kurmitola opening + Boeing 707 + Bangladesh flag
      pos = lerp3([-14.5, 6.4, -29.0], [13.5, 7.2, -28.0]);
      tgt = [0, 3.6, -5.0];
      fov = 46;
      break;
    case 6: // 1983-2010 Nameplate morph close-up + jet climbing behind
      pos = lerp3([-4.2, 4.8, 18.2], [4.2, 5.2, 17.5]);
      tgt = [0, 4.8, 0];
      fov = 46;
      break;
    case 7: // Overcrowded old terminal interior
      pos = lerp3([-4.6, 4.6, 13.5], [3.8, 3.8, 8.2]);
      tgt = [0, 1.9, -5.5];
      fov = 48;
      break;
    case 8: // Eid baggage wait by carousel & ticking clock
      pos = lerp3([-5.5, 4.4, 11.8], [4.8, 4.0, 10.2]);
      tgt = [0, 2.0, -2.5];
      fov = 46;
      break;
    case 9: // 2016-17 Blueprint table & rotating 3D T3 scale model
      pos = lerp3([-5.2, 5.8, 7.2], [4.8, 4.6, 6.2]);
      tgt = [0, 0.7, 0];
      fov = 46;
      break;
    case 10: // Rohani Baharin design office + Japan flag + Changi roof sketch
      pos = lerp3([-4.8, 3.2, 8.8], [4.6, 3.0, 8.2]);
      tgt = [0, 1.9, -1.2];
      fov = 48;
      break;
    case 11: // 28 Dec 2019 foundation stone & cranes behind
      pos = lerp3([-7.5, 4.4, 16.5], [7.5, 6.2, 18.0]);
      tgt = [0, 3.4, -2.0];
      fov = 46;
      break;
    case 12: // 2020-21 Pandemic construction aerial orbit
      pos = lerp3([26, 17, 36], [-24, 19, 34]);
      tgt = [0, 5.2, 2.0];
      fov = 47;
      break;
    case 13: // 230,000 sqm gleaming daylight glass facade — low-angle upward tilt!
      pos = lerp3([-13, 3.4, 31.0], [12, 10.2, 32.0]);
      tgt = [0, 6.2, 2.0];
      fov = 46;
      break;
    case 14: // Sweeping fly-through inside Terminal 3 concourse
      pos = lerp3([-5.6, 4.4, 14.5], [4.4, 4.2, 1.0]);
      tgt = [0, 3.4, -14.0];
      fov = 50;
      break;
    case 15: // 7 Oct 2023 soft opening — empty ribbon stage
      pos = lerp3([-11.0, 5.4, 33.5], [10.5, 6.0, 31.5]);
      tgt = [0, 3.8, 8.0];
      fov = 46;
      break;
    case 16: // 2024-26 silent empty hall + lone security guard
      pos = lerp3([-6.5, 4.2, 14.5], [4.0, 3.6, 10.5]);
      tgt = [0, 2.4, -4.0];
      fov = 48;
      break;
    case 17: // Cost escalation 13k -> 22,213 crore plinth outside silent T3
      pos = lerp3([-8.5, 5.6, 34.0], [8.5, 6.2, 33.0]);
      tgt = [0, 4.4, 6.0];
      fov = 46;
      break;
    case 18: // 30 Nov 2026 Japan consortium contract signing
      pos = lerp3([-5.0, 3.4, 9.2], [4.8, 3.4, 8.8]);
      tgt = [0, 1.9, -1.5];
      fov = 46;
      break;
    case 19: // 16 Dec 2026 Victory Day evening joyful opening
      pos = lerp3([-14.5, 6.2, 34.5], [13.0, 6.8, 31.5]);
      tgt = [0, 5.0, 4.0];
      fov = 46;
      break;
    case 20: // First Flight Biman 787 takeoff at 7:55 PM — tracking plane lift-off!
      {
        const planeX = -22 + localT * 5.6;
        const liftT = Math.max(0, localT - 4.5);
        const planeY = Math.pow(liftT, 1.65) * 1.15;
        pos = [planeX * 0.52 - 5, 5.8 + planeY * 0.65, -36.5];
        tgt = [planeX * 0.78, 2.2 + planeY * 0.85, 4.0];
        fov = 47;
      }
      break;
    case 21: // Global route map 2028 target
      pos = lerp3([-3.2, 14.8, 13.5], [3.2, 12.8, 11.5]);
      tgt = [0, 0.2, 0];
      fov = 46;
      break;
    case 22: // Expat homecoming & farewell warm arrivals hall
      pos = lerp3([-5.8, 3.4, 9.8], [5.4, 3.2, 9.2]);
      tgt = [0, 2.0, -3.5];
      fov = 46;
      break;
    case 23: // 5-Era rapid montage + soaring aerial finale!
    default:
      {
        const seg = Math.min(4, Math.floor(p * 5));
        if (seg === 0) {
          pos = [-10, 5.0, 16];
          tgt = [0, 2.2, -1];
        } else if (seg === 1) {
          pos = [12, 6.8, -28];
          tgt = [0, 3.6, -5];
        } else if (seg === 2) {
          pos = [-22, 16, 32];
          tgt = [0, 5, 2];
        } else if (seg === 3) {
          pos = [0, 3.4, 10];
          tgt = [0, 2.5, -4];
        } else {
          const sp = (p - 0.8) / 0.2;
          pos = [14 + sp * 16, 16 + sp * 18, 34 + sp * 24];
          tgt = [-8, 4.0, -6.0];
        }
        fov = 47;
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

const AirportBanner3D: React.FC<{
  position: [number, number, number];
  line1: string;
  line2?: string;
  bg?: string;
  fg?: string;
  border?: string;
  width?: number;
}> = ({ position, line1, line2 = '', bg = '#0f172a', fg = '#fef08a', border = '#facc15', width = 4.6 }) => {
  const tex = useMemo(() => getBanglaPlacardTexture(line1, line2, bg, fg, border), [line1, line2, bg, fg, border]);
  return (
    <group position={position}>
      <mesh castShadow position={[-width * 0.42, 1.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 2.2, 8]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh castShadow position={[width * 0.42, 1.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 2.2, 8]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh castShadow position={[0, 1.85, 0]}>
        <boxGeometry args={[width, width * 0.45, 0.1]} />
        <meshStandardMaterial map={tex} roughness={0.45} />
      </mesh>
    </group>
  );
};

/**
 * Main 3D Stage Router dispatching ALL 24 Distinct HSIA Terminal 3 Scenes!
 */
const HsiaStage3D: React.FC<{ cueIndex: number; p: number; localT: number; globalT: number }> = ({
  cueIndex,
  p,
  localT,
  globalT,
}) => {
  if (cueIndex === 2) return <Tejgaon1941Scene3D localT={localT} />;
  if (cueIndex === 3) return <Tejgaon1947Scene3D localT={localT} />;
  if (cueIndex === 4) return <KurmitolaSurvey1960sScene3D localT={localT} />;
  if (cueIndex === 5) return <Kurmitola1980Scene3D localT={localT} />;
  if (cueIndex === 6) return <NameplateChangeScene3D localT={localT} />;
  if (cueIndex === 7) return <OldTerminalCrowdScene3D localT={localT} />;
  if (cueIndex === 8) return <EidBaggageWaitScene3D localT={localT} />;
  if (cueIndex === 9) return <BlueprintT3Scene3D localT={localT} />;
  if (cueIndex === 10) return <DesignOfficeRohaniScene3D localT={localT} />;
  if (cueIndex === 11) return <Foundation2019Scene3D localT={localT} />;
  if (cueIndex === 12) return <PandemicConstructionScene3D localT={localT} p={p} />;
  if (cueIndex === 14) return <Terminal3ConcourseInterior3D localT={localT} />;
  if (cueIndex === 16) return <EmptySilentHallScene3D localT={localT} />;
  if (cueIndex === 17) return <CostCounterExteriorScene3D localT={localT} />;
  if (cueIndex === 18) return <ContractSigning2026Scene3D localT={localT} />;
  if (cueIndex === 20) return <FirstFlightTakeoffScene3D localT={localT} />;
  if (cueIndex === 21) return <GlobalRouteMap2028Scene3D localT={localT} />;
  if (cueIndex === 22) return <ExpatEmotionScene3D localT={localT} />;

  // CUE 24 (index 23): 5-Era Rapid Summary Montage + Aerial Pull-Back Finale!
  if (cueIndex === 23) {
    const seg = Math.min(4, Math.floor(p * 5));
    if (seg === 0) return <Tejgaon1941Scene3D localT={localT} />;
    if (seg === 1) return <Kurmitola1980Scene3D localT={localT} />;
    if (seg === 2) return <PandemicConstructionScene3D localT={localT} p={0.75} />;
    if (seg === 3) return <EmptySilentHallScene3D localT={localT} />;
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={globalT} shadowRadius={40} />
        <Terminal3Building3D
          t={globalT}
          glassMode="evening"
          flagEra="bangladesh"
          festiveLights
          showBridges
          aircraftCount={3}
          showRunway
          showT12
          skylineDensity={1.0}
          mood={ERA_MOODS.golden_aerial}
        />
        <CirclingBirds3D t={globalT} count={8} centerY={22} />
      </group>
    );
  }

  // Remaining Exterior Terminal 3 Cues: 0 (Hero Evening), 1 (Aerial T1-2-3), 13 (Daylight Glass), 15 (Oct 2023 Empty Ribbon), 19 (Dec 2026 Festive)
  const moodMap: Record<number, typeof ERA_MOODS.present_bright> = {
    0: ERA_MOODS.tomb_twilight,
    1: ERA_MOODS.golden_aerial,
    13: ERA_MOODS.present_bright,
    15: ERA_MOODS.present_bright,
    19: ERA_MOODS.tomb_twilight,
  };
  const mood = moodMap[cueIndex] ?? ERA_MOODS.present_bright;
  const isEvening = cueIndex === 0 || cueIndex === 1 || cueIndex === 19;

  return (
    <group>
      <HeritageSkyAndLights mood={mood} t={globalT} shadowRadius={cueIndex === 1 ? 42 : 30} />
      <Terminal3Building3D
        t={globalT}
        glassMode={cueIndex === 15 ? 'dim_empty' : isEvening ? 'evening' : 'day'}
        flagEra="bangladesh"
        festiveLights={cueIndex === 1 || cueIndex === 19}
        showBridges
        aircraftCount={cueIndex === 15 ? 0 : 3}
        showRunway
        showT12={cueIndex === 1}
        skylineDensity={0.9}
        mood={mood}
      />

      {/* CUE 1 (index 0): Evening Hero Glass Facade + Passengers & Aircraft Visible */}
      {cueIndex === 0 && (
        <group>
          <Aircraft3D type="b787" position={[-6.5, 0, 17.5]} rotation={[0, 0.34, 0]} t={globalT} scale={0.48} lightsOn />
          <ModernCar3D position={[11 - localT * 1.4, 0, 15.5]} rotationY={Math.PI} color="#f8fafc" />
          {[-4.2, -1.8, 1.4, 3.8].map((px, i) => (
            <StylizedPerson3D
              key={`p0-${i}`}
              position={[px, 0, 13.0 + (i % 2) * 0.6]}
              shirtColor={['#2563eb', '#e11d48', '#f8fafc', '#16a34a'][i]}
              pantsColor="#1e293b"
              walkPhase={localT * 3.8 + i}
            />
          ))}
        </group>
      )}

      {/* CUE 14 (index 13): 230,000 sqm Daylight Gleaming Glass Facade + Viaduct Traffic */}
      {cueIndex === 13 && (
        <group>
          <DhakaBus3D position={[-16 + localT * 2.4, 0, 15.8]} color="#dc2626" />
          <ModernCar3D position={[14 - localT * 2.2, 3.45, 10.6]} rotationY={Math.PI} color="#e2e8f0" />
          <ModernCar3D position={[-10 + localT * 2.5, 3.45, 10.6]} color="#0284c7" />
          <CirclingBirds3D t={globalT} count={6} centerY={18} />
        </group>
      )}

      {/* CUE 16 (index 15): 7 Oct 2023 Soft Opening Stage — Ribbon Cut, Yet No Passengers */}
      {cueIndex === 15 && (
        <group>
          <AirportBanner3D
            position={[0, 0.9, 14.5]}
            line1="আংশিক উদ্বোধন · ৭ অক্টোবর ২০২৩"
            line2="নতুন টার্মিনাল · কিন্তু যাত্রী নেই"
            bg="#7f1d1d"
            fg="#fef08a"
            border="#facc15"
            width={4.2}
          />
          <mesh castShadow receiveShadow position={[0, 0.45, 17.2]}>
            <boxGeometry args={[6.4, 0.9, 2.6]} />
            <meshStandardMaterial color="#991b1b" roughness={0.75} />
          </mesh>
          <StylizedPerson3D position={[-0.9, 0.9, 17.0]} shirtColor="#0f172a" pantsColor="#0f172a" scale={1.06} />
          <StylizedPerson3D position={[0.9, 0.9, 17.0]} shirtColor="#334155" pantsColor="#1e293b" scale={1.05} />
        </group>
      )}

      {/* CUE 20 (index 19): 16 Dec 2026 Victory Day Evening — Happy Passengers Streaming In! */}
      {cueIndex === 19 && (
        <group>
          <DhakaBus3D position={[-15 + localT * 2.2, 0, 16.5]} color="#16a34a" />
          <ModernCar3D position={[14 - localT * 2.0, 0, 15.5]} rotationY={Math.PI} color="#f1f5f9" />
          {[-6.2, -3.8, -1.6, 0.8, 3.2, 5.4].map((px, i) => (
            <StylizedPerson3D
              key={`v20-${i}`}
              position={[px, 0, 13.8 - localT * 0.45 + (i % 2) * 0.7]}
              rotationY={Math.PI}
              shirtColor={['#16a34a', '#dc2626', '#f8fafc', '#2563eb', '#facc15', '#0f766e'][i]}
              pantsColor="#1e293b"
              walkPhase={localT * 4.2 + i}
            />
          ))}
        </group>
      )}
    </group>
  );
};

/**
 * Full 240-Second (7,200-Frame @ 30fps, 1080×1920) Episode 05: HSIA Terminal 3 True 3D Composition.
 */
export const HsiaTerminal3Heritage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const cueIndex = Math.min(HSIA_CUES.length - 1, Math.floor(frame / CUE_FRAMES));
  const cueFrame = frame - cueIndex * CUE_FRAMES;
  const p = cueFrame / Math.max(1, CUE_FRAMES - 1);
  const localT = cueFrame / fps;
  const globalT = frame / fps;
  const spec = HSIA_CUES[cueIndex];

  const montageActiveEra = cueIndex === 23 ? Math.min(4, Math.floor(p * 5)) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0c121c' }}>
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
        camera={{ fov: 45, near: 0.1, far: 300, position: [0, 8, 28] }}
      >
        <HsiaCameraRig cueIndex={cueIndex} p={p} localT={localT} />
        <HsiaStage3D cueIndex={cueIndex} p={p} localT={localT} globalT={globalT} />
      </ThreeCanvas>

      <HeritageOverlays
        cueIndex={cueIndex}
        totalCues={HSIA_CUES.length}
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        year={spec.year}
        eraName={spec.eraName}
        subtitle={spec.subtitle}
        headline={spec.headline}
        badge="একটা ভবন, একাধিক জীবন"
        montageActiveEra={montageActiveEra}
        montageEras={HSIA_FIVE_ERAS}
      />

      <CinemaTransitionVeil
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        isFirst={cueIndex === 0}
        isLast={cueIndex === HSIA_CUES.length - 1}
      />
    </AbsoluteFill>
  );
};

/**
 * Dedicated 1080×1920 HSIA Terminal 3 Thumbnail:
 * - Illuminated evening glass Terminal 3 facade + Biman Bangladesh 787 aircraft in foreground
 * - Big bold Bangla hook: "বাইশ হাজার কোটির টার্মিনাল, তিন বছর খালি!"
 * - Top badge: "একটা ভবন, একাধিক জীবন | টার্মিনাল ৩"
 */
const HsiaThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-14.5, 9.8, 40.0);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 46;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(0.0, 3.2, 4.0);
  return null;
};

export const HsiaTerminal3DThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const mood = ERA_MOODS.tomb_twilight;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0e1420' }}>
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
        camera={{ fov: 46, near: 0.1, far: 280, position: [-14.5, 9.8, 40.0] }}
      >
        <HsiaThumbCam />
        <HeritageSkyAndLights mood={mood} t={2.4} shadowRadius={34} />
        <Terminal3Building3D
          t={2.4}
          glassMode="evening"
          flagEra="bangladesh"
          festiveLights
          showBridges
          aircraftCount={2}
          showRunway
          skylineDensity={0.9}
          mood={mood}
        />
        {/* Prominent Biman 787 Jet in Foreground Right in Front of Evening Glass Terminal 3 */}
        <Aircraft3D
          type="b787"
          position={[-3.2, 0, 17.5]}
          rotation={[0, -0.28, 0]}
          t={2.4}
          scale={0.48}
          lightsOn
        />
        <CirclingBirds3D t={2.4} count={6} centerY={17.5} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(10,14,22,0.72) 0%, rgba(10,14,22,0.08) 32%, rgba(10,14,22,0.08) 56%, rgba(8,12,18,0.92) 100%)',
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        {/* Top Badge: একটা ভবন, একাধিক জীবন | টার্মিনাল ৩ */}
        <div style={{ position: 'absolute', top: 74, left: 36, right: 36, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(12, 20, 30, 0.84)',
              border: '2px solid rgba(255, 216, 74, 0.86)',
              borderRadius: 999,
              padding: '12px 28px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.58)',
            }}
          >
            <div style={{ width: 6, height: 30, borderRadius: 3, background: '#FFD84A' }} />
            <span style={{ color: '#FFF7E4', fontSize: 28, fontWeight: 700, letterSpacing: 0.3 }}>
              একটা ভবন, একাধিক জীবন | টার্মিনাল ৩
            </span>
          </div>
        </div>

        {/* Big Bold Bangla Hook Headline: বাইশ হাজার কোটির টার্মিনাল, তিন বছর খালি! */}
        <div style={{ position: 'absolute', bottom: 126, left: 36, right: 36, textAlign: 'center' }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              color: '#FFD84A',
              lineHeight: 1.08,
              textShadow:
                '-4px -4px 0 #101418, 4px -4px 0 #101418, -4px 4px 0 #101418, 4px 4px 0 #101418, 0 12px 32px rgba(0,0,0,0.9)',
            }}
          >
            বাইশ হাজার কোটির টার্মিনাল,
          </div>
          <div
            style={{
              fontSize: 108,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.08,
              marginTop: 6,
              textShadow:
                '-4px -4px 0 #7f1d1d, 4px -4px 0 #7f1d1d, -4px 4px 0 #7f1d1d, 4px 4px 0 #7f1d1d, 0 14px 36px rgba(0,0,0,0.92)',
            }}
          >
            তিন বছর খালি!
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
              fontSize: 28,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            হজরত শাহজালাল বিমানবন্দর · ১৯৪১ থেকে ২০২৬
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
