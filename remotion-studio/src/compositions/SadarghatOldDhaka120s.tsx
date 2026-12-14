import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

interface SubtitleBeat {
  startSec: number;
  endSec: number;
  lines: string[];
}

interface ShotSpec {
  image: string;
  startScale: number;
  endScale: number;
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  objectPosition?: string;
  filter?: string;
}

interface DocSceneSpec {
  id: number;
  shot1: ShotSpec;
  shot2?: ShotSpec;
  dissolveStartSec?: number;
  dissolveEndSec?: number;
  headlineLine1: string;
  headlineLine2?: string;
  headlineSize1: number;
  headlineSize2?: number;
  accentFirst?: boolean;
  subtitles: SubtitleBeat[];
  showCommentCard?: boolean;
}

const SCENE_FRAMES = 300; // 10.0 seconds @ 30fps

// Exact 12 scenes synced 1-to-1 with sadarghat-old-dhaka.srt (0:00 to 2:00)
const SCENE_1_SUBS: SubtitleBeat[] = [
  {
    startSec: 0.0,
    endSec: 3.4,
    lines: ['ঢাকার যে ঘাটে প্রতিদিন', 'হাজার হাজার মানুষ ওঠে-নামে,'],
  },
  {
    startSec: 3.4,
    endSec: 7.4,
    lines: ['সেই ঘাটের পাশেই লুকিয়ে আছে', 'চারশো বছরের পুরান ঢাকা!'],
  },
  {
    startSec: 7.4,
    endSec: 9.6,
    lines: ['চলুন, ঘুরে দেখি।'],
  },
];

const SCENES_2_TO_12: DocSceneSpec[] = [
  // Scene 2 — 0:10-0:20 — ১৬১০ সালে রাজধানী
  {
    id: 2,
    shot1: {
      image: 'sadarghat-ep05/mughal_river_1.jpg',
      startScale: 1.06,
      endScale: 1.16,
      startX: -12,
      endX: 12,
      startY: 0,
      endY: -8,
      filter: 'brightness(1.04) contrast(1.08) saturate(1.10)',
    },
    shot2: {
      image: 'sadarghat-ep05/mughal_dhaka.jpg',
      startScale: 1.03,
      endScale: 1.12,
      startX: 0,
      endX: -8,
      startY: 6,
      endY: -8,
      filter: 'brightness(1.06) contrast(1.08) saturate(1.12)',
    },
    dissolveStartSec: 4.6,
    dissolveEndSec: 5.4,
    headlineLine1: '১৬১০ সালে',
    headlineLine2: 'রাজধানী',
    headlineSize1: 126,
    headlineSize2: 152,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.8,
        lines: ['ষোলোশো দশ সালে মুঘলরা ঢাকাকে', 'বাংলার রাজধানী বানাল, নাম দিল জাহাঙ্গীরনগর।'],
      },
      {
        startSec: 3.8,
        endSec: 7.0,
        lines: ['বুড়িগঙ্গার পাড়েই গড়ে উঠল শহর।'],
      },
      {
        startSec: 7.0,
        endSec: 9.6,
        lines: ['শহরটা নদী দিয়েই বেঁচে ছিল।'],
      },
    ],
  },
  // Scene 3 — 0:20-0:30 — সদরঘাটের শুরু
  {
    id: 3,
    shot1: {
      image: 'sadarghat-ep05/sadarghat_boats_local.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -14,
      endX: 14,
      startY: 0,
      endY: -6,
      filter: 'brightness(1.06) contrast(1.08) saturate(1.10)',
    },
    shot2: {
      image: 'sadarghat-ep05/buriganga_boats_1.jpg',
      startScale: 1.12,
      endScale: 1.03,
      startX: 14,
      endX: -14,
      startY: 0,
      endY: -6,
      filter: 'brightness(1.06) contrast(1.08) saturate(1.12)',
    },
    dissolveStartSec: 4.6,
    dissolveEndSec: 5.4,
    headlineLine1: 'সদরঘাট',
    headlineLine2: 'শহরের ঘাট',
    headlineSize1: 146,
    headlineSize2: 132,
    accentFirst: false,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 4.0,
        lines: ['সতেরো শতকে মুঘল আমলেই গড়ে উঠল সদরঘাট,', 'নৌকা আর জাহাজ ভেড়ানোর ঘাট।'],
      },
      {
        startSec: 4.0,
        endSec: 6.9,
        lines: ['সদরঘাট মানেই শহরের ঘাট।'],
      },
      {
        startSec: 6.9,
        endSec: 9.6,
        lines: ['নদীই ছিল শহরের প্রাণ।'],
      },
    ],
  },
  // Scene 4 — 0:30-0:40 — আজকের লঞ্চঘাট
  {
    id: 4,
    shot1: {
      image: 'sadarghat-ep05/sadarghat_02.jpg',
      startScale: 1.02,
      endScale: 1.12,
      startX: 0,
      endX: -8,
      startY: 0,
      endY: -10,
      filter: 'brightness(1.04) contrast(1.09) saturate(1.10)',
    },
    shot2: {
      image: 'sadarghat-ep05/buriganga_boats_2.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -12,
      endX: 12,
      startY: 0,
      endY: -6,
      filter: 'brightness(1.05) contrast(1.08) saturate(1.10)',
    },
    dissolveStartSec: 4.6,
    dissolveEndSec: 5.4,
    headlineLine1: 'দেশের ব্যস্ততম',
    headlineLine2: 'নদীবন্দর',
    headlineSize1: 120,
    headlineSize2: 148,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.4,
        lines: ['আজও সদরঘাট দেশের', 'ব্যস্ততম নদীবন্দরগুলোর একটা।'],
      },
      {
        startSec: 3.4,
        endSec: 6.8,
        lines: ['বড় বড় লঞ্চ ছাড়ে বরিশাল,', 'পটুয়াখালী, ভোলার দিকে,'],
      },
      {
        startSec: 6.8,
        endSec: 9.6,
        lines: ['প্রতিদিন হাজারো যাত্রী নিয়ে।'],
      },
    ],
  },
  // Scene 5 — 0:40-0:50 — আহসান মঞ্জিল
  {
    id: 5,
    shot1: {
      image: 'sadarghat-ep05/ahsan_hi_1.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -12,
      endX: 12,
      startY: 4,
      endY: -8,
      filter: 'brightness(1.06) contrast(1.08) saturate(1.14)',
    },
    shot2: {
      image: 'sadarghat-ep05/ahsan_manzil_1.jpg',
      startScale: 1.12,
      endScale: 1.03,
      startX: 14,
      endX: -14,
      startY: 0,
      endY: -6,
      filter: 'brightness(1.05) contrast(1.08) saturate(1.14)',
    },
    dissolveStartSec: 4.6,
    dissolveEndSec: 5.4,
    headlineLine1: 'গোলাপি',
    headlineLine2: 'প্রাসাদ!',
    headlineSize1: 144,
    headlineSize2: 156,
    accentFirst: false,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.6,
        lines: ['ঘাটের ঠিক পাশেই গোলাপি প্রাসাদ', 'আহসান মঞ্জিল, নবাবদের বাড়ি।'],
      },
      {
        startSec: 3.6,
        endSec: 6.8,
        lines: ['নদীর পাড়ের এই প্রাসাদ', 'আগের পর্বে দেখেছি।'],
      },
      {
        startSec: 6.8,
        endSec: 9.6,
        lines: ['বুড়িগঙ্গার দিকে মুখ করে দাঁড়িয়ে আছে।'],
      },
    ],
  },
  // Scene 6 — 0:50-1:00 — তারা মসজিদ
  {
    id: 6,
    shot1: {
      image: 'sadarghat-ep05/star_ext_3.jpg',
      startScale: 1.02,
      endScale: 1.12,
      startX: 0,
      endX: 8,
      startY: 8,
      endY: -10,
      filter: 'brightness(1.08) contrast(1.08) saturate(1.14)',
    },
    shot2: {
      image: 'sadarghat-ep05/star_mosque_1.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -12,
      endX: 12,
      startY: 0,
      endY: -6,
      filter: 'brightness(1.10) contrast(1.10) saturate(1.16)',
    },
    dissolveStartSec: 4.8,
    dissolveEndSec: 5.6,
    headlineLine1: 'তারা মসজিদ',
    headlineLine2: '১৯২৬ সালের টাইলস',
    headlineSize1: 140,
    headlineSize2: 96,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 4.0,
        lines: ['আরমানিটোলায় তারা মসজিদ, উনিশ শতকের', 'শুরুতে তৈরি, দেয়ালে চিনামাটির তারার নকশা।'],
      },
      {
        startSec: 4.0,
        endSec: 7.2,
        lines: ['টাইলস বসল উনিশশো ছাব্বিশ সালে।'],
      },
      {
        startSec: 7.2,
        endSec: 9.6,
        lines: ['দেয়ালে নীল তারা।'],
      },
    ],
  },
  // Scene 7 — 1:00-1:10 — আর্মেনিয়ান চার্চ
  {
    id: 7,
    shot1: {
      image: 'sadarghat-ep05/armenian_ext_3.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -12,
      endX: 12,
      startY: 0,
      endY: -8,
      filter: 'brightness(1.08) contrast(1.08) saturate(1.08)',
    },
    shot2: {
      image: 'sadarghat-ep05/armenian_ext_2.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: 10,
      endX: -10,
      startY: 0,
      endY: -8,
      filter: 'brightness(1.08) contrast(1.08) saturate(1.08)',
    },
    dissolveStartSec: 4.7,
    dissolveEndSec: 5.5,
    headlineLine1: 'আর্মেনিয়ান চার্চ',
    headlineLine2: '১৭৮১',
    headlineSize1: 118,
    headlineSize2: 158,
    accentFirst: false,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.3,
        lines: ['কাছেই আর্মেনিয়ান চার্চ,', 'সতেরোশো একাশি সালের।'],
      },
      {
        startSec: 3.3,
        endSec: 6.9,
        lines: ['আর্মেনিয়ান ব্যবসায়ীরা একসময়', 'ঢাকার বাণিজ্যের বড় অংশ ছিলেন।'],
      },
      {
        startSec: 6.9,
        endSec: 9.6,
        lines: ['এই গির্জা তাঁদেরই স্মৃতি।'],
      },
    ],
  },
  // Scene 8 — 1:10-1:20 — ঢাকেশ্বরী মন্দির
  {
    id: 8,
    shot1: {
      image: 'sadarghat-ep05/dhakeshwari_temple_2.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -14,
      endX: 14,
      startY: 4,
      endY: -6,
      objectPosition: 'center center',
      filter: 'brightness(1.08) contrast(1.09) saturate(1.12)',
    },
    shot2: {
      image: 'sadarghat-ep05/dhakeshwari_temple_2.jpg',
      startScale: 1.24,
      endScale: 1.10,
      startX: 28,
      endX: -10,
      startY: 10,
      endY: -8,
      objectPosition: '42% 45%',
      filter: 'brightness(1.09) contrast(1.10) saturate(1.14)',
    },
    dissolveStartSec: 4.8,
    dissolveEndSec: 5.6,
    headlineLine1: 'ঢাকেশ্বরী',
    headlineLine2: 'মন্দির',
    headlineSize1: 142,
    headlineSize2: 152,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.4,
        lines: ['লালবাগের কাছে ঢাকেশ্বরী মন্দির,', 'দেশের জাতীয় মন্দির।'],
      },
      {
        startSec: 3.4,
        endSec: 6.9,
        lines: ['কেউ কেউ বলেন, ঢাকা শহরের নামই', 'এসেছে এই দেবী থেকে।'],
      },
      {
        startSec: 6.9,
        endSec: 9.6,
        lines: ['ভক্তদের ভিড় লেগেই থাকে।'],
      },
    ],
  },
  // Scene 9 — 1:20-1:30 — শাঁখারীবাজার
  {
    id: 9,
    shot1: {
      image: 'sadarghat-ep05/shankhari_lane_3.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -12,
      endX: 12,
      startY: 4,
      endY: -6,
      filter: 'brightness(1.08) contrast(1.09) saturate(1.12)',
    },
    shot2: {
      image: 'sadarghat-ep05/shankhari_lane_1.jpg',
      startScale: 1.03,
      endScale: 1.12,
      startX: 0,
      endX: -8,
      startY: 8,
      endY: -10,
      filter: 'brightness(1.06) contrast(1.09) saturate(1.12)',
    },
    dissolveStartSec: 4.7,
    dissolveEndSec: 5.5,
    headlineLine1: 'শাঁখারীবাজার',
    headlineSize1: 154,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.8,
        lines: ['শাঁখারীবাজারে আজও শাঁখা বানান', 'শিল্পীরা, মুঘল আমল থেকে।'],
      },
      {
        startSec: 3.8,
        endSec: 7.0,
        lines: ['সরু গলি, উঁচু বাড়ি, ছোট ছোট মন্দির,'],
      },
      {
        startSec: 7.0,
        endSec: 9.6,
        lines: ['পুরান ঢাকার আসল ছবি।'],
      },
    ],
  },
  // Scene 10 — 1:30-1:40 — চকবাজার ও বড় কাটরা
  {
    id: 10,
    shot1: {
      image: 'sadarghat-ep05/bara_katra_2.jpg',
      startScale: 1.02,
      endScale: 1.12,
      startX: 0,
      endX: 8,
      startY: 8,
      endY: -10,
      filter: 'brightness(1.07) contrast(1.09) saturate(1.12)',
    },
    shot2: {
      image: 'sadarghat-ep05/bara_katra_1.jpg',
      startScale: 1.11,
      endScale: 1.02,
      startX: 10,
      endX: -10,
      startY: -8,
      endY: 8,
      filter: 'brightness(1.07) contrast(1.09) saturate(1.12)',
    },
    dissolveStartSec: 4.7,
    dissolveEndSec: 5.5,
    headlineLine1: 'চকবাজার',
    headlineLine2: 'বড় কাটরা',
    headlineSize1: 142,
    headlineSize2: 146,
    accentFirst: false,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.8,
        lines: ['চকবাজারে ছিল রাজার বাজার, পাশে', 'বড় কাটরা, সতেরো শতকের সরাইখানা।'],
      },
      {
        startSec: 3.8,
        endSec: 6.8,
        lines: ['ব্যবসায়ীরা এখানেই রাত কাটাতেন।'],
      },
      {
        startSec: 6.8,
        endSec: 9.6,
        lines: ['আজও সেখানে ভিড় জমে কেনাকাটায়।'],
      },
    ],
  },
  // Scene 11 — 1:40-1:50 — পুরান ঢাকার খাবার
  {
    id: 11,
    shot1: {
      image: 'sadarghat-ep05/haji_biryani_1.jpg',
      startScale: 1.03,
      endScale: 1.13,
      startX: 0,
      endX: -8,
      startY: 8,
      endY: -10,
      filter: 'brightness(1.07) contrast(1.09) saturate(1.14)',
    },
    shot2: {
      image: 'sadarghat-ep05/bakarkhani_1.jpg',
      startScale: 1.05,
      endScale: 1.15,
      startX: -12,
      endX: 12,
      startY: 4,
      endY: -6,
      filter: 'brightness(1.08) contrast(1.09) saturate(1.15)',
    },
    dissolveStartSec: 4.7,
    dissolveEndSec: 5.5,
    headlineLine1: 'হাজি',
    headlineLine2: 'বিরিয়ানি!',
    headlineSize1: 150,
    headlineSize2: 156,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.6,
        lines: ['আর পুরান ঢাকা মানেই খাবার,', 'হাজি বিরিয়ানি, বাকরখানি।'],
      },
      {
        startSec: 3.6,
        endSec: 7.0,
        lines: ['ভিড় দেখলেই বুঝবেন,', 'স্বাদটা কতটা বিখ্যাত।'],
      },
      {
        startSec: 7.0,
        endSec: 9.6,
        lines: ['দোকানে লাইন লেগেই থাকে।'],
      },
    ],
  },
  // Scene 12 — 1:50-2:00 — শেষে কমেন্ট
  {
    id: 12,
    shot1: {
      image: 'sadarghat-ep05/buriganga_sunset_1.jpg',
      startScale: 1.04,
      endScale: 1.14,
      startX: -12,
      endX: 12,
      startY: 0,
      endY: -8,
      filter: 'brightness(1.08) contrast(1.10) saturate(1.18)',
    },
    shot2: {
      image: 'sadarghat-ep05/buriganga_sunset_2.jpg',
      startScale: 1.03,
      endScale: 1.12,
      startX: 0,
      endX: 8,
      startY: 6,
      endY: -8,
      filter: 'brightness(1.10) contrast(1.10) saturate(1.18)',
    },
    dissolveStartSec: 4.4,
    dissolveEndSec: 5.3,
    headlineLine1: 'কমেন্টে লিখুন,',
    headlineLine2: 'গাজীপুরে কী দেখতে চান?',
    headlineSize1: 112,
    headlineSize2: 94,
    accentFirst: false,
    showCommentCard: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.6,
        lines: ['সদরঘাট থেকে পুরান ঢাকা,', 'চারশো বছরের গল্প এক ঘাটে।'],
      },
      {
        startSec: 3.6,
        endSec: 6.2,
        lines: ['ঢাকার গল্প এখানেই শেষ।'],
      },
      {
        startSec: 6.2,
        endSec: 9.6,
        lines: ['কমেন্টে লিখুন, গাজীপুরে কোন জায়গা', 'আগে দেখতে চান?'],
      },
    ],
  },
];

const renderShot = (shot: ShotSpec, prog: number, opacity = 1) => {
  const scale = interpolate(prog, [0, 1], [shot.startScale, shot.endScale]);
  const tx = interpolate(prog, [0, 1], [shot.startX, shot.endX]);
  const ty = interpolate(prog, [0, 1], [shot.startY, shot.endY]);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', opacity }}>
      <Img
        src={staticFile(shot.image)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: shot.objectPosition ?? 'center center',
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          filter: shot.filter ?? 'brightness(1.05) contrast(1.07) saturate(1.10)',
        }}
      />
    </AbsoluteFill>
  );
};

const SubtitleOverlay: React.FC<{ beats: SubtitleBeat[]; sec: number }> = ({ beats, sec }) => {
  const active = beats.find((b) => sec >= b.startSec && sec < b.endSec) || null;
  if (!active) return null;
  const fade = Math.min(
    interpolate(sec, [active.startSec, active.startSec + 0.16], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(sec, [active.endSec - 0.15, active.endSec], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  if (fade <= 0.02) return null;
  const slideY = interpolate(sec, [active.startSec, active.startSec + 0.16], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 34,
        right: 34,
        bottom: 108,
        display: 'flex',
        justifyContent: 'center',
        opacity: fade,
        transform: `translateY(${slideY}px)`,
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      <div
        style={{
          background: 'linear-gradient(180deg, rgba(8, 30, 24, 0.90) 0%, rgba(5, 18, 15, 0.94) 100%)',
          border: '3px solid rgba(255, 224, 118, 0.85)',
          borderRadius: 26,
          padding: '20px 38px',
          maxWidth: 1004,
          textAlign: 'center',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.58)',
        }}
      >
        {active.lines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontSize: 45,
              fontWeight: 700,
              lineHeight: 1.32,
              color: '#FFFFFF',
              WebkitTextStroke: '3px #04100C',
              paintOrder: 'stroke fill',
              textShadow: '0 3px 8px rgba(0,0,0,0.65)',
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </div>
  );
};

// Scene 1: Mandatory 3D NASA Blue Marble Earth -> 64-District Bangladesh Map -> Sadarghat Reveal + Instant Hook on Frame 0!
const Scene1EarthZoomSadarghat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // White dramatic flash bridging Earth/Map zoom (0..2.82s) into REAL Sadarghat launch terminal (2.82..10s)
  const flashAlpha =
    sec >= 2.64 && sec <= 3.16
      ? sec < 2.84
        ? interpolate(sec, [2.64, 2.84], [0, 0.92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : interpolate(sec, [2.84, 3.16], [0.92, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;

  const photoProg1 = interpolate(sec, [2.82, 6.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const photoProg2 = interpolate(sec, [6.2, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const photoBlend = interpolate(sec, [6.2, 7.0], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  // Floating map callout badges during Earth & BD zoom (pure Bangla!)
  const bdPillOpacity = interpolate(sec, [0.35, 0.65, 1.35, 1.55], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dhakaPillOpacity = interpolate(sec, [1.55, 1.85, 2.65, 2.82], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const seriesBadgeOpacity = interpolate(sec, [3.05, 3.45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const endFade = interpolate(frame, [SCENE_FRAMES - 8, SCENE_FRAMES], [1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14', opacity: endFade, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {/* Phase 1 (0.00-2.88s): Pre-rendered 3D NASA Blue Marble Earth -> 64-district Bangladesh GeoJSON zoom */}
      {sec < 2.95 && (
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile('sadarghat-ep05/scene1_earth_zoom.mp4')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      )}

      {/* Phase 2 (2.82-10.0s): REAL Sadarghat launches & wooden boats on Buriganga */}
      {sec >= 2.82 && (
        <>
          {renderShot(
            {
              image: 'sadarghat-ep05/sadarghat_02.jpg',
              startScale: 1.03,
              endScale: 1.13,
              startX: 0,
              endX: -8,
              startY: 0,
              endY: -8,
              filter: 'brightness(1.04) contrast(1.08) saturate(1.10)',
            },
            photoProg1,
            1,
          )}
          {photoBlend > 0.005 &&
            renderShot(
              {
                image: 'sadarghat-ep05/sadarghat_boats_local.jpg',
                startScale: 1.04,
                endScale: 1.14,
                startX: -12,
                endX: 12,
                startY: 0,
                endY: -6,
                filter: 'brightness(1.06) contrast(1.08) saturate(1.10)',
              },
              photoProg2,
              photoBlend,
            )}
        </>
      )}

      {/* Crisp top & bottom readability scrims */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 16, 22, 0.78) 0%, rgba(6, 16, 22, 0.34) 24%, rgba(6, 16, 22, 0.0) 38%, rgba(6, 16, 22, 0.0) 68%, rgba(6, 16, 20, 0.68) 84%, rgba(5, 14, 18, 0.88) 100%)',
        }}
      />

      {/* Pulsing Bangla label during Earth zoom: বাংলাদেশ */}
      {bdPillOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 1095,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: bdPillOpacity,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, #E2263C 0%, #A81226 100%)',
              border: '3px solid #FFE07A',
              borderRadius: 999,
              padding: '10px 36px',
              boxShadow: '0 10px 26px rgba(0,0,0,0.65)',
            }}
          >
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশ</span>
          </div>
        </div>
      )}

      {/* Pulsing Bangla label during GeoJSON map zoom: ঢাকা • সদরঘাট */}
      {dhakaPillOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 1060,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: dhakaPillOpacity,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, #E2263C 0%, #A81226 100%)',
              border: '3px solid #FFE07A',
              borderRadius: 999,
              padding: '12px 42px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.7)',
            }}
          >
            <span style={{ fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>ঢাকা • সদরঘাট</span>
          </div>
        </div>
      )}

      {/* Series pill appearing cleanly after Sadarghat reveal */}
      {seriesBadgeOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 446,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: seriesBadgeOpacity,
          }}
        >
          <div
            style={{
              background: 'rgba(12, 24, 30, 0.88)',
              border: '3px solid rgba(255, 224, 118, 0.9)',
              borderRadius: 999,
              padding: '10px 36px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>
              বাংলাদেশের ৬৪ জেলা  •  ঢাকা
            </span>
          </div>
        </div>
      )}

      {/* Dramatic bright zoom flash */}
      {flashAlpha > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: '#FCFBF8', opacity: flashAlpha }} />
      )}

      {/* FRAME 0 MANDATORY GIANT HOOK HEADLINE (>= 1/6 of frame height = 340px+ block, 100% sharp from frame 0!) */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 40,
          right: 40,
          minHeight: 340,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 132,
            fontWeight: 700,
            lineHeight: 1.08,
            color: '#FFE036',
            WebkitTextStroke: '12px #080E12',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 28px rgba(0, 0, 0, 0.90)',
          }}
        >
          চারশো বছরের
        </div>
        <div
          style={{
            fontSize: 152,
            fontWeight: 700,
            lineHeight: 1.06,
            color: '#FFFFFF',
            WebkitTextStroke: '13px #080E12',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 30px rgba(0, 0, 0, 0.92)',
            marginTop: 4,
          }}
        >
          পুরান ঢাকা!
        </div>
        <div
          style={{
            width: 440,
            height: 10,
            borderRadius: 999,
            background: 'linear-gradient(90deg, #E2263C, #FFE036, #009664)',
            border: '2px solid rgba(6, 14, 18, 0.9)',
            marginTop: 20,
            boxShadow: '0 6px 18px rgba(0,0,0,0.6)',
          }}
        />
      </div>

      {/* Synced Bottom Bangla Subtitles */}
      <SubtitleOverlay beats={SCENE_1_SUBS} sec={sec} />

      {/* Bottom documentary progress bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: 'rgba(255,255,255,0.18)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${((frame / SCENE_FRAMES) / 12) * 100}%`,
            background: 'linear-gradient(90deg, #009664, #FFE036, #E2263C)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const DocSceneView: React.FC<{ scene: DocSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const progress = interpolate(frame, [0, SCENE_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const sceneOpacity = interpolate(
    frame,
    [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES],
    [0.0, 1, 1, scene.id === 12 ? 1 : 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  let shot1Prog = progress;
  let shot2Prog = 0;
  let shot2Blend = 0;
  if (scene.shot2 && scene.dissolveStartSec !== undefined && scene.dissolveEndSec !== undefined) {
    shot1Prog = interpolate(sec, [0, scene.dissolveEndSec], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    shot2Prog = interpolate(sec, [scene.dissolveStartSec, 10], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    shot2Blend = interpolate(sec, [scene.dissolveStartSec, scene.dissolveEndSec], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.sin),
    });
  }

  const headSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 135, mass: 0.8 },
  });
  const headY = interpolate(headSpring, [0, 1], [-30, 0]);
  const headOpacity = interpolate(frame, [0, 9], [0.2, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const barW = interpolate(headSpring, [0, 1], [0, 400]);

  const c1 = scene.accentFirst ? '#FFE036' : '#FFFFFF';
  const c2 = scene.accentFirst ? '#FFFFFF' : '#FFE036';

  // Scene 12 animated Bangla comment box
  const commentSpring = scene.showCommentCard
    ? spring({ frame: Math.max(0, frame - 150), fps, config: { damping: 15, stiffness: 120 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#071412', opacity: sceneOpacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(scene.shot1, shot1Prog, 1)}
      {scene.shot2 && shot2Blend > 0.005 && renderShot(scene.shot2, shot2Prog, shot2Blend)}

      {/* Bright daylight-preserving documentary scrims */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 18, 22, 0.78) 0%, rgba(6, 18, 22, 0.34) 24%, rgba(6, 18, 22, 0.0) 38%, rgba(6, 18, 22, 0.0) 66%, rgba(6, 16, 18, 0.70) 84%, rgba(5, 14, 16, 0.90) 100%)',
        }}
      />

      {/* Giant Bold Bangla Headline (>= 1/6 of frame height = 336px+ visual block) */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 40,
          right: 40,
          minHeight: 336,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          opacity: headOpacity,
          transform: `translateY(${headY}px)`,
        }}
      >
        <div
          style={{
            fontSize: scene.headlineSize1,
            fontWeight: 700,
            lineHeight: 1.08,
            color: c1,
            WebkitTextStroke: '11px #061012',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 26px rgba(0, 0, 0, 0.86)',
          }}
        >
          {scene.headlineLine1}
        </div>
        {scene.headlineLine2 && (
          <div
            style={{
              fontSize: scene.headlineSize2 ?? 138,
              fontWeight: 700,
              lineHeight: 1.08,
              color: c2,
              WebkitTextStroke: '11px #061012',
              paintOrder: 'stroke fill',
              textShadow: '0 12px 28px rgba(0, 0, 0, 0.88)',
              marginTop: 6,
            }}
          >
            {scene.headlineLine2}
          </div>
        )}
        <div
          style={{
            width: barW,
            height: 10,
            borderRadius: 999,
            backgroundColor: '#FFE036',
            border: '2px solid rgba(6, 16, 18, 0.9)',
            marginTop: 22,
            boxShadow: '0 6px 18px rgba(0,0,0,0.55)',
          }}
        />
      </div>

      {/* Scene 12 Animated Bangla Comment CTA Box (appears at t=5.0s cleanly above subtitle) */}
      {scene.showCommentCard && frame >= 150 && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            bottom: 336,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(commentSpring, [0, 1], [0, 1]),
            transform: `scale(${interpolate(commentSpring, [0, 1], [0.86, 1])}) translateY(${interpolate(commentSpring, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 920,
              background: 'linear-gradient(180deg, rgba(16, 22, 28, 0.94) 0%, rgba(8, 12, 16, 0.96) 100%)',
              border: '4px solid #FFE036',
              borderRadius: 32,
              padding: '28px 36px',
              boxShadow: '0 18px 46px rgba(0,0,0,0.68)',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E2263C, #009664)',
                  border: '3px solid #FFE036',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  color: '#FFFFFF',
                  fontWeight: 700,
                }}
              >
                ৬৪
              </div>
              <div style={{ fontSize: 36, fontWeight: 700, color: '#FFE036' }}>
                বাংলাদেশের ৬৪ জেলা • পরবর্তী গন্তব্য গাজীপুর
              </div>
            </div>
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.10)',
                border: '2px solid rgba(255,255,255,0.28)',
                borderRadius: 20,
                padding: '18px 26px',
                fontSize: 38,
                fontWeight: 700,
                color: '#FFFFFF',
              }}
            >
              কমেন্টে লিখুন, গাজীপুরে কোন জায়গা আগে দেখতে চান?
            </div>
          </div>
        </div>
      )}

      {/* Synced Bottom Bangla Subtitles */}
      <SubtitleOverlay beats={scene.subtitles} sec={sec} />

      {/* Bottom documentary progress bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: 'rgba(255,255,255,0.18)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${((scene.id - 1 + progress) / 12) * 100}%`,
            background: 'linear-gradient(90deg, #009664, #FFE036, #E2263C)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const SadarghatOldDhaka120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14' }}>
      <Audio src={staticFile('sadarghat-ep05/audio_mix_120s.wav')} volume={1} />
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1EarthZoomSadarghat />
      </Sequence>
      {SCENES_2_TO_12.map((scene) => (
        <Sequence key={scene.id} from={(scene.id - 1) * SCENE_FRAMES} durationInFrames={SCENE_FRAMES}>
          <DocSceneView scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact THUMBNAIL SPECS & jatiya_sangsad_ep04 style!
export const SadarghatThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0B1014',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark blurred backdrop derived from the REAL Sadarghat photo */}
      <Img
        src={staticFile('sadarghat-ep05/sadarghat_02.jpg')}
        style={{
          position: 'absolute',
          inset: -40,
          width: 'calc(100% + 80px)',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          filter: 'blur(32px) brightness(0.26) saturate(0.85)',
        }}
      />

      {/* Upper half: REAL Wikimedia Commons Sadarghat launch photo, sharp and bright */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 1050,
          overflow: 'hidden',
          WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 78%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, #000 0%, #000 78%, transparent 100%)',
        }}
      >
        <Img
          src={staticFile('sadarghat-ep05/sadarghat_02.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 42%',
            filter: 'brightness(1.05) contrast(1.10) saturate(1.12)',
          }}
        />
      </div>

      {/* Top badge scrim + rich lower readability wash */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8, 12, 16, 0.56) 0%, rgba(8, 12, 16, 0.0) 15%, rgba(8, 12, 16, 0.0) 44%, rgba(8, 12, 16, 0.72) 60%, rgba(6, 10, 14, 0.88) 100%)',
        }}
      />

      {/* Subtle golden glow behind main hook text */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 960,
          height: 440,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 206, 78, 0.22) 0%, rgba(255, 206, 78, 0) 70%)',
        }}
      />

      {/* Top Red Rounded Badge: বাংলাদেশের ৬৪ জেলা | ঢাকা */}
      <div
        style={{
          position: 'absolute',
          top: 62,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(180deg, rgba(234, 38, 60, 0.98) 0%, rgba(186, 18, 40, 0.99) 100%)',
            border: '4px solid rgba(255, 224, 140, 0.92)',
            borderRadius: 999,
            padding: '16px 52px',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
          }}
        >
          <span
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: '#FFFFFF',
              WebkitTextStroke: '2px #5A0812',
              paintOrder: 'stroke fill',
              textShadow: '0 3px 6px rgba(0,0,0,0.45)',
            }}
          >
            বাংলাদেশের ৬৪ জেলা  |  ঢাকা
          </span>
        </div>
      </div>

      {/* Main Hook Text (Yellow line 1 + White line 2 + black outline) + সদরঘাট + বুড়িগঙ্গার পাড়ে | ১৬১০ সালের শহর */}
      <div
        style={{
          position: 'absolute',
          left: 36,
          right: 36,
          top: 970,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 152,
            fontWeight: 700,
            lineHeight: 1.06,
            color: '#FFDA28',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 26px rgba(0, 0, 0, 0.82)',
          }}
        >
          চারশো বছরের
        </div>
        <div
          style={{
            fontSize: 168,
            fontWeight: 700,
            lineHeight: 1.05,
            color: '#FFFFFF',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 28px rgba(0, 0, 0, 0.86)',
            marginTop: 10,
          }}
        >
          পুরান ঢাকা!
        </div>

        {/* Gold architectural divider */}
        <div
          style={{
            width: 440,
            height: 8,
            borderRadius: 999,
            backgroundColor: '#FFD644',
            marginTop: 28,
            marginBottom: 24,
            boxShadow: '0 4px 14px rgba(0,0,0,0.55)',
          }}
        />

        {/* White bold text: সদরঘাট */}
        <div
          style={{
            fontSize: 98,
            fontWeight: 700,
            lineHeight: 1.1,
            color: '#FFFFFF',
            WebkitTextStroke: '9px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 20px rgba(0, 0, 0, 0.78)',
          }}
        >
          সদরঘাট
        </div>

        {/* Smaller yellow text: বুড়িগঙ্গার পাড়ে | ১৬১০ সালের শহর */}
        <div
          style={{
            fontSize: 48,
            fontWeight: 700,
            lineHeight: 1.25,
            color: '#FFDC38',
            WebkitTextStroke: '5px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 14px rgba(0, 0, 0, 0.72)',
            marginTop: 16,
          }}
        >
          বুড়িগঙ্গার পাড়ে  |  ১৬১০ সালের শহর
        </div>
      </div>

      {/* Bottom Black Rounded Strip with White Text: কমেন্টে লিখুন, গাজীপুরে কী দেখতে চান? */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          right: 52,
          bottom: 92,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 976,
            background: 'linear-gradient(180deg, rgba(14, 18, 24, 0.96) 0%, rgba(6, 8, 12, 0.99) 100%)',
            border: '3.5px solid rgba(255, 218, 68, 0.86)',
            borderRadius: 999,
            padding: '22px 42px',
            textAlign: 'center',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.65)',
          }}
        >
          <span
            style={{
              fontSize: 43,
              fontWeight: 700,
              color: '#FFFFFF',
              textShadow: '0 3px 6px rgba(0, 0, 0, 0.5)',
            }}
          >
            কমেন্টে লিখুন, গাজীপুরে কী দেখতে চান?
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
