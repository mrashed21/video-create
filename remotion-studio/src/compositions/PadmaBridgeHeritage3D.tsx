import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PadmaBridgeComplex3D } from '../components/3d/heritage/PadmaBridge3D';
import {
  ConstructionStart2014Scene3D,
  CourtAndAccScene3D,
  DeepPilesCrossSectionScene3D,
  DesignTable2007Scene3D,
  DonorTable2011Scene3D,
  DoubleDeckCrossSectionScene3D,
  FerryGhatQueueScene3D,
  Foundation2001Scene3D,
  Isolated21DistrictsScene3D,
  LastSpanInstall2020Scene3D,
  LoanCancelled2012Scene3D,
  LoanRepayment2026Scene3D,
  PandemicDeck2022Scene3D,
  ParliamentSelfFund2013Scene3D,
  RailOpens2024Scene3D,
  RailSuspended2026Scene3D,
  RouteMap2022Scene3D,
  SouthernEconomyScene3D,
  TollPlaza2026Scene3D,
} from '../components/3d/heritage/PadmaSpecialScenes3D';
import {
  CirclingBirds3D,
  ERA_MOODS,
  HeritageSkyAndLights,
} from '../components/3d/heritage/HeritageProps3D';
import { getBanglaPlacardTexture } from '../components/3d/heritage/curzonTextures';
import { CinemaTransitionVeil, HeritageOverlays } from '../components/ui/HeritageOverlays';

interface PadmaCueSpec {
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
}

const CUE_FRAMES = 300; // 10s @ 30fps -> 24 * 300 = 7,200 frames (240.000s)

const PADMA_CUES: PadmaCueSpec[] = [
  {
    year: 'পদ্মা সেতু',
    eraName: 'নিজের টাকায় দেশের সবচেয়ে লম্বা সেতু',
    headline: 'বিশ্বব্যাংক ফিরল,\nতবু সেতু হলো!',
    subtitle: 'বিশ্বব্যাংক ঋণ ফিরিয়ে নিল, সবাই বলল এই সেতু আর হবে না, অথচ নিজের টাকায় পদ্মার বুকে দাঁড়িয়ে গেল দেশের সবচেয়ে লম্বা সেতু, পদ্মা সেতু!',
  },
  {
    year: '৬.১৫ কিমি, ৭–৮ মিনিট',
    eraName: 'মাওয়া থেকে জাজিরা · টোল প্লাজা',
    subtitle: 'আজ ছয় দশমিক এক পাঁচ কিলোমিটার এই সেতু পেরোতে লাগে মাত্র সাত আট মিনিট। অথচ একসময় এই নদী পেরোনোই ছিল দক্ষিণের মানুষের সবচেয়ে বড় যুদ্ধ।',
  },
  {
    year: 'মাওয়া–কাওড়াকান্দি ফেরিঘাট',
    eraName: 'ঘণ্টার পর ঘণ্টা লাইন ও কুয়াশা',
    subtitle: 'মাওয়া কাওড়াকান্দি ফেরিঘাটে ঘণ্টার পর ঘণ্টা লাইন, ঈদে অপেক্ষা গড়াত দিনের পর দিন। কুয়াশা আর স্রোতে ফেরি বন্ধ হলেই থমকে যেত যাত্রা।',
  },
  {
    year: '২১ জেলা বিচ্ছিন্ন',
    eraName: 'ফেরিতে জরুরি রোগী ও পচনশীল পণ্য',
    subtitle: 'জরুরি রোগী ফেরির অপেক্ষায় পথেই মারা যেতেন, পচনশীল পণ্য নষ্ট হতো ট্রাকে। একুশটি দক্ষিণ পশ্চিমাঞ্চলীয় জেলা যেন রাজধানী থেকে আলাদা এক দ্বীপ ছিল।',
  },
  {
    year: '১৯৯৮ উদ্যোগ, ২০০১ ভিত্তিপ্রস্তর',
    eraName: 'মাওয়ার পাড়ে কাগজে থাকা স্বপ্ন',
    subtitle: 'স্বপ্নটা পুরনো। উনিশশো আটানব্বই সালে উদ্যোগ, পরের বছর প্রাক সম্ভাব্যতা যাচাই, আর দুই হাজার এক সালে মাওয়ায় বসল ভিত্তিপ্রস্তর, তবু সেতু তখনো কাগজেই।',
  },
  {
    year: '২০০৪ মাওয়া–জাজিরা, ২০০৭ অনুমোদন',
    eraName: 'জাইকা সমীক্ষা · ১০,১৬১ কোটি টাকা',
    subtitle: 'জাপানের জাইকার সমীক্ষায় দুই হাজার চার সালে ঠিক হলো মাওয়া জাজিরা পথ। দুই হাজার সাত সালে দশ হাজার একশো একষট্টি কোটি টাকায় প্রকল্পের অনুমোদন মিলল।',
  },
  {
    year: 'বিশ্বব্যাংক ১২০ কোটি ডলার',
    eraName: 'এডিবি · জাইকা · ২০১১ খরচ ২০,৫০৭ কোটি',
    subtitle: 'বিশ্বব্যাংক দেবে একশো বিশ কোটি ডলার, সঙ্গে এডিবি, জাইকা, ইসলামিক উন্নয়ন ব্যাংক। দুই হাজার এগারোতে খরচ বেড়ে দাঁড়াল বিশ হাজার পাঁচশো সাত কোটি।',
  },
  {
    year: '২৯ জুন ২০১২, ঋণ বাতিল',
    eraName: 'অন্য দাতারাও সরে গেল একে একে',
    subtitle: 'তারপর ধাক্কা। পরামর্শক নিয়োগে ঘুষের ষড়যন্ত্রের অভিযোগ তুলে ঊনত্রিশে জুন দুই হাজার বারো, বিশ্বব্যাংক বাতিল করল ঋণ, অন্য দাতারাও সরে গেল একে একে।',
  },
  {
    year: 'নিজের টাকায় সেতু হবে',
    eraName: '২০১২–১৩ · সংসদে ঘোষণা ও ঋণ আবেদন প্রত্যাহার',
    subtitle: 'সরকার তখন সংসদে ঘোষণা দিল, সেতু হবে নিজের টাকায়। দুই হাজার তেরো সালের জানুয়ারিতে বিশ্বব্যাংকের ঋণের আবেদনই প্রত্যাহার করে নিল বাংলাদেশ।',
  },
  {
    year: 'কানাডায় খালাস, দুদকে তদন্ত',
    eraName: '২০১৭ খালাস · ২০২৪–২৫ পুনঃতদন্ত',
    subtitle: 'কানাডার আদালতে দুই হাজার সতেরো সালে অভিযুক্তরা খালাস পেলেন, আড়িপাতার প্রমাণ বাতিল হওয়ায়। তবে দুদক আবার তদন্ত খুলেছে, চূড়ান্ত ফল এখনো আসেনি।',
  },
  {
    year: '২০১৪ নির্মাণ শুরু',
    eraName: 'চায়না মেজর ব্রিজ ও সিনোহাইড্রো',
    subtitle: 'দুই হাজার চৌদ্দর শেষে নির্মাণ শুরু হলো নিজস্ব অর্থায়নে। মূল সেতু বানাল চীনের চায়না মেজর ব্রিজ, চৌদ্দ কিলোমিটার নদী শাসনে সিনোহাইড্রো।',
  },
  {
    year: 'পাইল ১২৭ মিটার গভীরে',
    eraName: '৪১ স্প্যানের নিচে বিশ্বে গভীরতম পাইল',
    subtitle: 'পদ্মা বিশ্বের অন্যতম খরস্রোতা নদী, তলদেশ নরম। একচল্লিশ স্প্যানের নিচে পাইল গেল প্রায় একশো সাতাশ মিটার গভীরে, বিশ্বে গভীরতম।',
  },
  {
    year: '২০২০ শেষ স্প্যান',
    eraName: '১০ ডিসেম্বর ২০২০ · দুই পাড় জুড়ে গেল',
    subtitle: 'দুই হাজার সতেরো সালে বসল প্রথম স্প্যান, আর দশই ডিসেম্বর দুই হাজার বিশ, শেষ স্প্যান বসতেই দুই পাড় জুড়ে গেল, পুরো সেতু দেখা গেল প্রথমবার।',
  },
  {
    year: 'খরচ ৩০,৭৭০ কোটি',
    eraName: 'মহামারিতে বিলম্ব · চূড়ান্ত হিসাব',
    subtitle: 'করোনা মহামারিতে কাজ পিছিয়ে গেল, খরচও বাড়ল। উদ্বোধনের সময় হিসাব দাঁড়াল ত্রিশ হাজার একশো তিরানব্বই কোটি, চূড়ান্ত হিসাবে ত্রিশ হাজার সাতশো সত্তর কোটি টাকা।',
  },
  {
    year: '২৫ জুন ২০২২ উদ্বোধন',
    eraName: 'প্রথম ৮ ঘণ্টায় ১৫,০০০+ যান',
    subtitle: 'পঁচিশে জুন দুই হাজার বাইশ, উদ্বোধন হলো স্বপ্নের সেতু। পরদিন ভোর ছয়টায় খুলল যান চলাচল, প্রথম আট ঘণ্টায় পেরোল পনেরো হাজারের বেশি যান।',
  },
  {
    year: 'ওপরে সড়ক, নিচে রেল',
    eraName: 'ভায়াডাক্টসহ দৈর্ঘ্য ৯.৮৩ কিলোমিটার',
    subtitle: 'সেতু দোতলা, ওপরে চার লেনের সড়ক, নিচে রেললাইন। ভায়াডাক্টসহ দৈর্ঘ্য নয় দশমিক আট তিন কিলোমিটার, মাওয়া থেকে জাজিরা পর্যন্ত।',
  },
  {
    year: 'ঢাকা–বরিশাল আড়াই ঘণ্টা',
    eraName: 'খুলনা ৪ ঘণ্টা · মোংলা ১০০+ কিমি কাছে',
    subtitle: 'ঢাকা থেকে বরিশাল এখন আড়াই ঘণ্টার পথ, খুলনা প্রায় চার ঘণ্টা। মোংলা বন্দরের দূরত্ব কমে গেল একশো কিলোমিটারের বেশি, দক্ষিণ যেন ঢাকার পাশের বাড়ি।',
  },
  {
    year: 'দক্ষিণের অর্থনীতি বদলাচ্ছে',
    eraName: 'প্রবৃদ্ধিতে +১.২৩% অবদানের হিসাব',
    subtitle: 'গবেষণার হিসাবে সেতু জাতীয় প্রবৃদ্ধিতে যোগ করবে প্রায় এক দশমিক দুই তিন শতাংশ। কৃষি, মাছ, পর্যটন আর শিল্পে বদলাচ্ছে দক্ষিণের অর্থনীতি।',
  },
  {
    year: '২০২৪ পুরো রেললাইন চালু',
    eraName: 'জাহানাবাদ এক্সপ্রেসে ঢাকা–খুলনা পৌনে ৪ ঘণ্টা',
    subtitle: 'রেলও এলো সেতু ধরে। দুই হাজার তেইশে ঢাকা ভাঙ্গা, চব্বিশে ডিসেম্বর দুই হাজার চব্বিশ পুরো লাইন খুলল, জাহানাবাদ এক্সপ্রেসে ঢাকা খুলনা পৌনে চার ঘণ্টা।',
  },
  {
    year: '২০২৬ গোপালগঞ্জে ট্রেন বন্ধ',
    eraName: 'জাহানাবাদ বিকল্প পথে · রূপসী বাংলা বন্ধ',
    subtitle: 'তবে দুই হাজার ছাব্বিশের নভেম্বর থেকে নিরাপত্তার কারণে গোপালগঞ্জ হয়ে ট্রেন বন্ধ। জাহানাবাদ চলছে বিকল্প পথে, রূপসী বাংলা এখনো বন্ধ আছে।',
  },
  {
    year: 'টোল ৩,৪২৯ কোটি',
    eraName: 'জুন ২০২৬ পর্যন্ত ২.৬৮ কোটি+ যান',
    subtitle: 'টোল আদায়েও সেতু সফল। দুই হাজার ছাব্বিশের জুন পর্যন্ত পেরিয়েছে প্রায় দুই কোটি আটষট্টি লাখ যান, টোল উঠেছে তিন হাজার চারশো ঊনত্রিশ কোটি টাকার বেশি।',
  },
  {
    year: '৩৫ বছরে ঋণ শোধ',
    eraName: '১৬ কিস্তিতে ২,৫০০+ কোটি পরিশোধ',
    subtitle: 'অর্থ মন্ত্রণালয়ের ঋণ শোধ হবে পঁয়ত্রিশ বছরে, সুদসহ ছত্রিশ হাজার কোটি টাকা। ষোলো কিস্তিতে আড়াই হাজার কোটির বেশি শোধ হয়েছে।',
  },
  {
    year: 'ঈদে সোজা বাড়ি',
    eraName: 'ফেরিঘাটের রাত জাগা অতীত',
    subtitle: 'আজ ঈদে বাড়ি ফেরা মানে ফেরিঘাটের সেই রাত জাগা নয়, সেতু পেরিয়ে সোজা বাড়ি। দক্ষিণের মানুষের কাছে এই সেতু শুধু কংক্রিট নয়, মর্যাদার নাম।',
  },
  {
    year: 'একটা সেতু, অনেক জীবন',
    eraName: 'ফেরির অপেক্ষা থেকে নিজের টাকার গর্ব',
    subtitle: 'একটা সেতু, কত জীবন, ফেরির অপেক্ষা থেকে নিজের টাকার গর্ব। পরের ভিডিও কোনটা চান, রূপপুর পারমাণবিক, নাকি মেট্রোরেল?',
  },
];

const PADMA_FIVE_ERAS = [
  { yr: 'ফেরিঘাট', lbl: '২১ জেলা বিচ্ছিন্ন' },
  { yr: '২০১২', lbl: 'ঋণ বাতিল' },
  { yr: '২০২০', lbl: 'শেষ স্প্যান' },
  { yr: '২০২২', lbl: 'উদ্বোধন' },
  { yr: 'আজ', lbl: 'সড়ক+রেল' },
];

/**
 * Deterministic 3D Camera Rig across all 24 distinct Padma Bridge cues!
 */
const PadmaCameraRig: React.FC<{ cueIndex: number; p: number; localT: number }> = ({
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

  let pos: [number, number, number] = [0, 12, 26];
  let tgt: [number, number, number] = [0, 7, 0];
  let fov = 46;

  switch (cueIndex) {
    case 0: // Evening steel truss orbit along bridge side!
      pos = lerp3([-14, 11.5, 25.0], [10, 9.8, 17.5]);
      tgt = [0, 7.2, 0];
      fov = 46;
      break;
    case 1: // Aerial pull-back over whole bridge -> stops above Toll Plaza
      pos = lerp3([22, 34, 48], [-44, 16, 26]);
      tgt = lerp3([0, 7, 0], [-60, 4, 0]);
      fov = 47;
      break;
    case 2: // Night/foggy Mawa ferry ghat queue
      pos = lerp3([-7.5, 5.2, 21.0], [7.5, 4.8, 8.0]);
      tgt = [0, 2.0, -4.0];
      fov = 47;
      break;
    case 3: // Ferry deck ambulance + 21 isolated districts map board
      pos = lerp3([-7.5, 5.5, 16.5], [7.5, 6.0, 15.0]);
      tgt = [0, 3.2, -1.5];
      fov = 46;
      break;
    case 4: // 1998-2001 map pins -> cut to 2001 Mawa foundation stone
      if (localT < 4.5) {
        pos = lerp3([0, 11.2, 6.8], [0.5, 9.6, 5.8]);
        tgt = [0, 0.2, 0];
      } else {
        const ep = Math.min(1, (localT - 4.5) / 5.5);
        pos = [-6.5 + ep * 12.0, 4.2, 11.5];
        tgt = [0, 2.0, 1.0];
      }
      fov = 46;
      break;
    case 5: // 2004-2007 Blueprint table & rotating 3D truss model
      pos = lerp3([-5.2, 5.8, 7.2], [4.8, 4.8, 6.2]);
      tgt = [0, 0.7, 0];
      fov = 46;
      break;
    case 6: // 2011 Donors table & cost escalating to 20,507 cr
      pos = lerp3([-5.8, 4.5, 11.2], [5.4, 4.2, 10.6]);
      tgt = [0, 1.6, -1.0];
      fov = 46;
      break;
    case 7: // 29 June 2012 stormy empty shore pulling back
      pos = lerp3([-4.5, 3.4, 9.5], [6.5, 5.6, 17.5]);
      tgt = [0, 2.2, 0];
      fov = 46;
      break;
    case 8: // 2012-13 Parliament declaration -> BD flag & budget
      if (localT < 4.8) {
        const ep = Math.min(1, localT / 4.8);
        pos = [-5.5 + ep * 11.0, 4.2, 9.2];
        tgt = [0, 1.8, -1.5];
      } else {
        const ep = Math.min(1, (localT - 4.8) / 5.2);
        pos = [5.5 - ep * 10.5, 3.8, 13.5];
        tgt = [0, 2.4, 0];
      }
      fov = 46;
      break;
    case 9: // 2017-25 Courtroom & ACC scales
      pos = lerp3([-5.4, 3.8, 11.0], [5.4, 4.2, 10.4]);
      tgt = [0, 2.6, -1.5];
      fov = 46;
      break;
    case 10: // Late 2014 floating cranes & river training blocks aerial orbit
      pos = lerp3([-24, 18, 32], [22, 16, 28]);
      tgt = [0, 3.5, 0];
      fov = 47;
      break;
    case 11: // 127m deepest piles underwater cross-section
      pos = lerp3([-8.5, 3.2, 18.5], [8.5, 2.4, 17.5]);
      tgt = [0, 1.8, 0];
      fov = 47;
      break;
    case 12: // 10 Dec 2020 crane lifting final 41st span into place
      pos = lerp3([-12, 10.5, 25.0], [10, 12.5, 23.5]);
      tgt = [0, 7.6, 0];
      fov = 46;
      break;
    case 13: // 2020-22 pandemic deck slabs & cost 30,770 cr
      pos = lerp3([-11.5, 13.5, 15.5], [9.5, 13.0, 14.5]);
      tgt = [0, 10.5, 0];
      fov = 46;
      break;
    case 14: // 25 June 2022 Grand Inauguration + flags + fireworks aerial pull-back
      pos = lerp3([-10, 11.5, 19.0], [20, 24, 42]);
      tgt = [0, 8.0, 0];
      fov = 47;
      break;
    case 15: // Double-deck cross-section tracking: upper cars + lower train inside truss!
      {
        const tx = -12 + localT * 3.0;
        pos = [tx - 4, 11.2, 21.5];
        tgt = [tx + 1.5, 8.2, 0];
      }
      fov = 46;
      break;
    case 16: // Southern route map Dhaka-Barishal 2.5h
      pos = lerp3([-3.2, 16.5, 14.5], [3.2, 14.5, 12.2]);
      tgt = [0, 0.2, 0];
      fov = 46;
      break;
    case 17: // Southern economy market & cargo trucks
      pos = lerp3([-8.5, 4.2, 15.5], [8.5, 4.6, 14.5]);
      tgt = [0, 2.2, 1.0];
      fov = 46;
      break;
    case 18: // 2023-24 Rail line opens: train exits bridge -> Khulna station crowd
      if (localT < 4.8) {
        const ep = Math.min(1, localT / 4.8);
        pos = [-10 + ep * 16.0, 8.6, 18.0];
        tgt = [-4 + ep * 14.0, 6.8, 0];
      } else {
        const ep = Math.min(1, (localT - 4.8) / 5.2);
        pos = [-7 + ep * 13.0, 3.6, 11.0];
        tgt = [0, 2.0, -2.0];
      }
      fov = 46;
      break;
    case 19: // Nov 2026 Gopalganj rail suspended — quiet station
      pos = lerp3([-7.5, 4.0, 12.0], [6.5, 3.8, 10.5]);
      tgt = [0, 2.2, -4.0];
      fov = 46;
      break;
    case 20: // Toll plaza success + counter 3,429 cr
      pos = lerp3([-85.0, 7.6, 15.5], [-83.0, 7.2, -14.5]);
      tgt = [-62.0, 4.6, 0];
      fov = 46;
      break;
    case 21: // 35-year loan repayment 16-installment grid over bridge
      pos = lerp3([-6.5, 15.5, 22.0], [6.5, 15.0, 21.0]);
      tgt = [0, 12.8, 2.0];
      fov = 46;
      break;
    case 22: // Eid homecoming warm morning over Padma Bridge
      pos = lerp3([-15, 12.0, 21.5], [14, 11.5, 19.5]);
      tgt = [0, 8.2, 0];
      fov = 46;
      break;
    case 23: // 5-Era rapid montage + aerial finale!
    default:
      {
        const seg = Math.min(4, Math.floor(p * 5));
        if (seg === 0) {
          pos = [-6, 5.0, 16];
          tgt = [0, 2, -4];
        } else if (seg === 1) {
          pos = [4, 4.2, 12];
          tgt = [0, 2.2, 0];
        } else if (seg === 2) {
          pos = [-11, 11, 24];
          tgt = [0, 7.5, 0];
        } else if (seg === 3) {
          pos = [12, 13, 24];
          tgt = [0, 8, 0];
        } else {
          const sp = (p - 0.8) / 0.2;
          pos = [16 + sp * 18, 16 + sp * 20, 34 + sp * 28];
          tgt = [0, 6.5, 0];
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

/**
 * Main 3D Stage Router dispatching ALL 24 Distinct Padma Bridge Scenes!
 */
const PadmaStage3D: React.FC<{ cueIndex: number; p: number; localT: number; globalT: number }> = ({
  cueIndex,
  p,
  localT,
  globalT,
}) => {
  const inaugTex = useMemo(
    () => getBanglaPlacardTexture('শুভ উদ্বোধন · ২৫ জুন ২০২২', 'স্বপ্নের পদ্মা সেতু', '#064e3b', '#fef08a', '#facc15'),
    []
  );

  if (cueIndex === 2) return <FerryGhatQueueScene3D localT={localT} />;
  if (cueIndex === 3) return <Isolated21DistrictsScene3D localT={localT} />;
  if (cueIndex === 4) return <Foundation2001Scene3D localT={localT} />;
  if (cueIndex === 5) return <DesignTable2007Scene3D localT={localT} />;
  if (cueIndex === 6) return <DonorTable2011Scene3D localT={localT} />;
  if (cueIndex === 7) return <LoanCancelled2012Scene3D localT={localT} />;
  if (cueIndex === 8) return <ParliamentSelfFund2013Scene3D localT={localT} />;
  if (cueIndex === 9) return <CourtAndAccScene3D localT={localT} />;
  if (cueIndex === 10) return <ConstructionStart2014Scene3D localT={localT} />;
  if (cueIndex === 11) return <DeepPilesCrossSectionScene3D localT={localT} />;
  if (cueIndex === 12) return <LastSpanInstall2020Scene3D localT={localT} />;
  if (cueIndex === 13) return <PandemicDeck2022Scene3D localT={localT} />;
  if (cueIndex === 15) return <DoubleDeckCrossSectionScene3D localT={localT} />;
  if (cueIndex === 16) return <RouteMap2022Scene3D localT={localT} />;
  if (cueIndex === 17) return <SouthernEconomyScene3D localT={localT} />;
  if (cueIndex === 18) return <RailOpens2024Scene3D localT={localT} />;
  if (cueIndex === 19) return <RailSuspended2026Scene3D localT={localT} />;
  if (cueIndex === 20) return <TollPlaza2026Scene3D localT={localT} />;
  if (cueIndex === 21) return <LoanRepayment2026Scene3D localT={localT} />;

  // CUE 24 (index 23): 5-Era Montage + Aerial Pull-Back Finale!
  if (cueIndex === 23) {
    const seg = Math.min(4, Math.floor(p * 5));
    if (seg === 0) return <FerryGhatQueueScene3D localT={localT} />;
    if (seg === 1) return <LoanCancelled2012Scene3D localT={localT} />;
    if (seg === 2) return <LastSpanInstall2020Scene3D localT={6.2} />;
    if (seg === 3) {
      return (
        <group>
          <HeritageSkyAndLights mood={ERA_MOODS.present_bright} t={globalT} shadowRadius={34} />
          <PadmaBridgeComplex3D t={globalT} mood={ERA_MOODS.present_bright} withFlags showTrain={false} />
        </group>
      );
    }
    return (
      <group>
        <HeritageSkyAndLights mood={ERA_MOODS.golden_aerial} t={globalT} shadowRadius={42} />
        <PadmaBridgeComplex3D t={globalT} mood={ERA_MOODS.golden_aerial} lightsOn showTollPlaza />
        <CirclingBirds3D t={globalT} count={8} centerY={20} />
      </group>
    );
  }

  // Remaining Main Bridge Exterior Cues: 0 (Evening Hero), 1 (Aerial + Toll Plaza), 14 (25 June 2022 Inauguration), 22 (Eid Morning)
  const moodMap: Record<number, typeof ERA_MOODS.present_bright> = {
    0: ERA_MOODS.tomb_twilight,
    1: ERA_MOODS.golden_aerial,
    14: ERA_MOODS.present_bright,
    22: ERA_MOODS.mughal_golden,
  };
  const mood = moodMap[cueIndex] ?? ERA_MOODS.present_bright;

  return (
    <group>
      <HeritageSkyAndLights mood={mood} t={globalT} shadowRadius={cueIndex === 1 || cueIndex === 14 ? 40 : 30} />
      <PadmaBridgeComplex3D
        t={globalT}
        mood={mood}
        spanRange={[-4, 4]}
        showUpperDeck
        showTraffic
        showTrain={cueIndex !== 14}
        lightsOn={cueIndex === 0}
        withFlags={cueIndex === 14}
        showTollPlaza={cueIndex === 1}
      />
      {/* CUE 15 (index 14): 25 June 2022 Inauguration Banner & Sky Fireworks */}
      {cueIndex === 14 && (
        <group>
          <mesh castShadow position={[0, 14.5, 0]}>
            <boxGeometry args={[5.2, 1.85, 0.2]} />
            <meshStandardMaterial map={inaugTex} roughness={0.35} />
          </mesh>
          {[
            [-14, 18, -10, '#facc15'],
            [12, 20, -14, '#ef4444'],
            [-4, 22, -16, '#4ade80'],
            [18, 17, -8, '#38bdf8'],
          ].map(([fx, fy, fz, col], i) => (
            <group key={`fw-${i}`} position={[fx as number, fy as number, fz as number]}>
              {Array.from({ length: 8 }).map((_, ri) => {
                const a = (ri / 8) * Math.PI * 2;
                const rad = 1.2 + ((localT * 1.4 + i * 0.4) % 1.8);
                return (
                  <mesh key={`fr-${ri}`} position={[Math.cos(a) * rad, Math.sin(a) * rad, 0]}>
                    <sphereGeometry args={[0.18, 6, 6]} />
                    <meshBasicMaterial color={col as string} />
                  </mesh>
                );
              })}
            </group>
          ))}
        </group>
      )}
      <CirclingBirds3D t={globalT} count={6} centerY={18} />
    </group>
  );
};

/**
 * Full 240-Second (7,200-Frame @ 30fps, 1080×1920) Episode 06: Padma Bridge True 3D Composition.
 */
export const PadmaBridgeHeritage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const cueIndex = Math.min(PADMA_CUES.length - 1, Math.floor(frame / CUE_FRAMES));
  const cueFrame = frame - cueIndex * CUE_FRAMES;
  const p = cueFrame / Math.max(1, CUE_FRAMES - 1);
  const localT = cueFrame / fps;
  const globalT = frame / fps;
  const spec = PADMA_CUES[cueIndex];

  const montageActiveEra = cueIndex === 23 ? Math.min(4, Math.floor(p * 5)) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0e1622' }}>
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
        camera={{ fov: 46, near: 0.1, far: 340, position: [0, 12, 26] }}
      >
        <PadmaCameraRig cueIndex={cueIndex} p={p} localT={localT} />
        <PadmaStage3D cueIndex={cueIndex} p={p} localT={localT} globalT={globalT} />
      </ThreeCanvas>

      <HeritageOverlays
        cueIndex={cueIndex}
        totalCues={PADMA_CUES.length}
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        year={spec.year}
        eraName={spec.eraName}
        subtitle={spec.subtitle}
        headline={spec.headline}
        badge="একটা ভবন, একাধিক জীবন"
        montageActiveEra={montageActiveEra}
        montageEras={PADMA_FIVE_ERAS}
      />

      <CinemaTransitionVeil
        cueFrame={cueFrame}
        cueDurationFrames={CUE_FRAMES}
        isFirst={cueIndex === 0}
        isLast={cueIndex === PADMA_CUES.length - 1}
      />
    </AbsoluteFill>
  );
};

/**
 * Dedicated 1080×1920 Padma Bridge Thumbnail:
 * - Evening Padma River + Steel Warren Truss Bridge with vehicles on top deck & train on lower deck
 * - Big bold Bangla hook: "বিশ্বব্যাংক ফিরল, তবু সেতু হলো!"
 * - Top badge: "একটা ভবন, একাধিক জীবন | পদ্মা সেতু"
 */
const PadmaThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-12.5, 10.4, 24.5);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 46;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(0.2, 7.2, 0);
  return null;
};

export const PadmaBridge3DThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const mood = ERA_MOODS.tomb_twilight;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0e1622' }}>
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
        camera={{ fov: 46, near: 0.1, far: 300, position: [-10.5, 9.8, 22.5] }}
      >
        <PadmaThumbCam />
        <HeritageSkyAndLights mood={mood} t={2.4} shadowRadius={34} />
        <PadmaBridgeComplex3D
          t={2.4}
          mood={mood}
          spanRange={[-3, 3]}
          showUpperDeck
          showTraffic
          showTrain
          trainX={-1.5}
          lightsOn
          withFlags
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
        {/* Top Badge: একটা ভবন, একাধিক জীবন | পদ্মা সেতু */}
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
              একটা ভবন, একাধিক জীবন | পদ্মা সেতু
            </span>
          </div>
        </div>

        {/* Big Bold Bangla Hook Headline: বিশ্বব্যাংক ফিরল, তবু সেতু হলো! */}
        <div style={{ position: 'absolute', bottom: 126, left: 36, right: 36, textAlign: 'center' }}>
          <div
            style={{
              fontSize: 96,
              fontWeight: 700,
              color: '#FFD84A',
              lineHeight: 1.08,
              textShadow:
                '-4px -4px 0 #101418, 4px -4px 0 #101418, -4px 4px 0 #101418, 4px 4px 0 #101418, 0 12px 32px rgba(0,0,0,0.9)',
            }}
          >
            বিশ্বব্যাংক ফিরল,
          </div>
          <div
            style={{
              fontSize: 108,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.08,
              marginTop: 6,
              textShadow:
                '-4px -4px 0 #064e3b, 4px -4px 0 #064e3b, -4px 4px 0 #064e3b, 4px 4px 0 #064e3b, 0 14px 36px rgba(0,0,0,0.92)',
            }}
          >
            তবু সেতু হলো!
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
            ৬.১৫ কিমি দোতলা সেতু · নিজের টাকায় নির্মাণ
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
