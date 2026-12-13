import { CameraMotionType } from '../components/3d/CinemaCameraRig';
import { FacialExpression } from '../components/3d/GLBCharacter3D';
import { CharacterId, MocapClip } from '../components/3d/mocapLibrary';
import { EnvironmentType } from '../components/3d/SceneEnvironments3D';
import { RobotMood3D } from '../components/3d/CuteRobot3D';

export interface DirectedActor {
  character: CharacterId;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  mocap?: MocapClip;
  /** Optional real mocap walk-in trajectory before transitioning to `mocap` */
  walkFrom?: [number, number, number];
  walkDurationSec?: number;
  walkMocap?: MocapClip;
  expression?: FacialExpression;
  robotMood?: RobotMood3D;
  robotAnim?: string;
  phase?: number;
}

export interface RawSceneInput {
  id?: string | number;
  durationSec?: number;
  startSec?: number;
  endSec?: number;
  title?: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  speechBubble?: string;
  environment?: EnvironmentType;
  cameraMotion?: CameraMotionType;
  actors?: DirectedActor[];
  showHeroProp?: boolean;
}

export interface DirectedScene {
  id: string;
  durationSec: number;
  title: string;
  subtitle?: string;
  badge?: string;
  speechBubble?: string;
  environment: EnvironmentType;
  cameraMotion: CameraMotionType;
  actors: DirectedActor[];
  showHeroProp: boolean;
}

export interface AutoVideoSpec {
  title?: string;
  fps?: number;
  width?: number;
  height?: number;
  transitionFrames?: number;
  /** Optional audio path inside public/, e.g. 'audio/fuchka_music.wav' */
  musicPath?: string;
  musicVolume?: number;
  /** Optional voiceover path inside public/ */
  voicePath?: string;
  voiceVolume?: number;
  showSubtitles?: boolean;
  scenes: RawSceneInput[];
}

const ENV_KEYWORDS: Record<EnvironmentType, string[]> = {
  voting_booth: [
    'ভোট', 'গণতন্ত্র', 'ব্যালট', 'নির্বাচন', 'মৌলিক অধিকার', 'ভোটকেন্দ্র',
    'vote', 'voting', 'ballot', 'democracy', 'election', 'polling', 'queue',
  ],
  justice_court: [
    'ন্যায়', 'শোষণ', 'সমতা', 'মর্যাদা', 'আইন', 'বিচার', 'আদালত', 'অধিকার', 'ধর্মনিরপেক্ষ',
    'justice', 'equality', 'scale', 'balance', 'dignity', 'court', 'law', 'exploitation', 'rights',
  ],
  policy_office: [
    'নীতি', 'প্রশাসন', 'নির্বাচিত প্রতিনিধি', 'সরকার', 'অফিস', 'টেবিল', 'পরিকল্পনা', 'আইনসভা',
    'policy', 'administration', 'representative', 'office', 'table', 'meeting', 'government', 'minister',
  ],
  economy_market: [
    'অর্থনীতি', 'অর্থনৈতিক', 'বাজার', 'কৃষক', 'শ্রমিক', 'কারখানা', 'সমাজতন্ত্র', 'মালিক', 'ব্যবসা',
    'economy', 'economic', 'market', 'factory', 'farmer', 'worker', 'employer', 'socialism', 'trade', 'shop',
  ],
  constitution_hall: [
    'সংবিধান', 'অনুচ্ছেদ', 'মূলনীতি', 'পরের পর্ব', 'স্তম্ভ', 'প্রজাতন্ত্র', 'জাতীয়তাবাদ', 'রাষ্ট্র',
    'constitution', 'article', 'pillar', 'parliament', 'republic', 'part ii', 'chapter', 'book',
  ],
  sunset_street: [
    'সূর্যাস্ত', 'ভালোবাসা', 'বন্ধুত্ব', 'মিষ্টি', 'সন্ধ্যা', 'শেয়ার', 'আবেগ', 'ছোট ছেলে',
    'sunset', 'warm', 'love', 'friend', 'share', 'shares', 'sweet', 'emotional', 'boy', 'heart', 'golden',
  ],
  dhaka_street: [
    'ঢাকা', 'ফুচকা', 'ঝাল', 'রাস্তা', 'হাসি', 'হাসাহাসি', 'মজার', 'কমেডি', 'কান্না',
    'dhaka', 'fuchka', 'street', 'spicy', 'funny', 'laugh', 'laughing', 'crowd', 'comedy', 'crying',
  ],
  tech_studio: [
    'রোবট', 'এআই', 'প্রযুক্তি', 'কম্পিউটার', 'কোডিং', 'স্টুডিও', 'টিউটোরিয়াল', 'বিজ্ঞান', 'ভবিষ্যৎ',
    'robot', 'ai', 'tech', 'studio', 'coding', 'tutorial', 'science', 'future', 'avatar', '3d',
  ],
};

const CAMERA_CYCLE: CameraMotionType[] = [
  'dolly_in',
  'pan_right',
  'orbit_slow',
  'hero_rise',
  'pan_left',
  'dolly_out',
];

const hasAny = (text: string, words: string[]): boolean =>
  words.some((w) => text.includes(w.toLowerCase()));

/**
 * Automatically selects the best 3D environment from Bangla/English scene text.
 */
export function selectEnvironment(text: string, sceneIndex: number): EnvironmentType {
  const norm = text.toLowerCase();
  let bestEnv: EnvironmentType | null = null;
  let bestScore = 0;

  for (const [env, words] of Object.entries(ENV_KEYWORDS) as [EnvironmentType, string[]][]) {
    let score = 0;
    for (const w of words) {
      if (norm.includes(w.toLowerCase())) {
        score += w.length >= 6 ? 2.5 : 1.5;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEnv = env;
    }
  }

  if (bestEnv && bestScore > 0) return bestEnv;

  const fallbackPool: EnvironmentType[] = [
    'constitution_hall',
    'policy_office',
    'economy_market',
    'tech_studio',
  ];
  return fallbackPool[sceneIndex % fallbackPool.length];
}

/**
 * Automatically selects realistic 3D characters, REAL mocap animations,
 * walking paths & ARKit facial expressions to match the scene!
 */
export function selectActorsForScene(
  env: EnvironmentType,
  text: string,
  sceneIndex: number
): DirectedActor[] {
  const norm = text.toLowerCase();
  const wantsRobot = hasAny(norm, ['রোবট', 'robot', 'ai', 'এআই']);
  const wantsLaugh = hasAny(norm, ['হাস', 'মজা', 'ঝাল', 'কমেডি', 'laugh', 'funny', 'spicy', 'cry']);
  const wantsWalk = hasAny(norm, ['হাঁট', 'আস', 'লাইন', 'ভোট', 'walk', 'queue', 'enter', 'come', 'share']);
  const wantsDance = hasAny(norm, ['নাচ', 'উৎসব', 'আনন্দ', 'dance', 'party', 'celebrate']);

  if (env === 'dhaka_street') {
    const actors: DirectedActor[] = [
      {
        character: 'sporty_woman',
        position: [-1.42, 0, -0.25],
        rotation: [0, 0.48, 0],
        scale: 1.1,
        mocap: wantsDance ? 'dance' : 'express_laugh',
        expression: 'laugh',
        phase: 0.2,
      },
      {
        character: 'casual_woman',
        position: [-0.72, 0, -1.15],
        rotation: [0, 0.28, 0],
        scale: 1.08,
        mocap: wantsLaugh ? 'express_laugh' : 'talk_discuss',
        expression: wantsLaugh ? 'laugh' : 'smile',
        phase: 0.7,
      },
      {
        character: 'presenter_male',
        position: [1.28, 0, -0.22],
        rotation: [0, -0.45, 0],
        scale: 1.06,
        mocap: wantsLaugh ? 'express_happy' : 'talk_explain',
        expression: wantsLaugh ? 'laugh' : 'smile',
        phase: 1.1,
      },
    ];
    if (wantsRobot) {
      actors.push({
        character: 'robot_cute',
        position: [0, 0, 0.48],
        rotation: [0, 0, 0],
        scale: 0.94,
        robotMood: wantsLaugh ? 'spicy_cry' : 'eating',
      });
    }
    return actors;
  }

  if (env === 'sunset_street') {
    const actors: DirectedActor[] = [];
    if (wantsRobot) {
      actors.push({
        character: 'robot_cute',
        position: [-0.82, 0, 0.25],
        rotation: [0, 0.28, 0],
        scale: 0.96,
        robotMood: 'smile_love',
      });
      actors.push({
        character: 'presenter_male',
        position: [0.95, 0, 0.2],
        walkFrom: [2.35, 0, 0.2],
        walkDurationSec: 2.0,
        walkMocap: 'walk',
        rotation: [0, -0.46, 0],
        scale: 0.96,
        mocap: 'express_happy',
        expression: 'warm',
        phase: 0.3,
      });
    } else {
      actors.push({
        character: 'presenter_male',
        position: [-0.75, 0, 0.15],
        walkFrom: [-2.1, 0, 0.15],
        walkDurationSec: 1.8,
        walkMocap: 'walk',
        rotation: [0, 0.35, 0],
        scale: 1.04,
        mocap: 'talk_discuss',
        expression: 'warm',
      });
      actors.push({
        character: 'presenter_female',
        position: [0.78, 0, 0.15],
        rotation: [0, -0.35, 0],
        scale: 1.04,
        mocap: 'express_happy',
        expression: 'warm',
        phase: 0.8,
      });
    }
    return actors;
  }

  if (env === 'voting_booth') {
    return [
      {
        character: 'presenter_male',
        position: [-0.92, 0, 0.15],
        walkFrom: wantsWalk ? [-2.25, 0, 0.25] : undefined,
        walkDurationSec: 2.1,
        walkMocap: 'walk_confident',
        rotation: [0, 0.42, 0],
        scale: 1.06,
        mocap: 'express_wave',
        expression: 'smile',
      },
      {
        character: 'casual_woman',
        position: [1.02, 0, -0.15],
        rotation: [0, -0.38, 0],
        scale: 1.06,
        mocap: 'idle_relaxed',
        expression: 'warm',
        phase: 0.9,
      },
    ];
  }

  if (env === 'justice_court') {
    return [
      {
        character: 'presenter_male',
        position: [-1.12, 0, 0.1],
        rotation: [0, 0.32, 0],
        scale: 1.04,
        mocap: 'talk_explain',
        expression: 'talk',
        phase: 0.2,
      },
      {
        character: 'casual_woman',
        position: [1.12, 0, 0.1],
        rotation: [0, -0.32, 0],
        scale: 1.06,
        mocap: 'idle',
        expression: 'warm',
        phase: 1.1,
      },
    ];
  }

  if (env === 'policy_office') {
    return [
      {
        character: 'presenter_female',
        position: [-1.18, 0, 0.14],
        rotation: [0, 0.3, 0],
        scale: 1.05,
        mocap: 'talk_explain',
        expression: 'talk',
        phase: 0.1,
      },
      {
        character: 'presenter_male',
        position: [1.18, 0, 0.14],
        rotation: [0, -0.32, 0],
        scale: 1.05,
        mocap: 'talk_discuss',
        expression: 'smile',
        phase: 1.4,
      },
    ];
  }

  if (env === 'economy_market') {
    return [
      {
        character: 'presenter_male',
        position: [-0.88, 0, 0.22],
        walkFrom: [-2.0, 0, 0.22],
        walkDurationSec: 1.8,
        walkMocap: 'walk_confident',
        rotation: [0, 0.38, 0],
        scale: 1.06,
        mocap: 'talk_discuss',
        expression: 'warm',
      },
      {
        character: 'casual_woman',
        position: [0.92, 0, 0.18],
        rotation: [0, -0.38, 0],
        scale: 1.08,
        mocap: 'express_happy',
        expression: 'smile',
        phase: 0.7,
      },
    ];
  }

  if (env === 'constitution_hall') {
    const mainChar: CharacterId = sceneIndex % 2 === 0 ? 'presenter_male' : 'presenter_female';
    const sidePos: [number, number, number] = sceneIndex % 2 === 0 ? [-0.98, 0, 0.28] : [0.98, 0, 0.28];
    const sideRot: [number, number, number] = sceneIndex % 2 === 0 ? [0, 0.28, 0] : [0, -0.28, 0];
    return [
      {
        character: mainChar,
        position: sidePos,
        rotation: sideRot,
        scale: 1.08,
        mocap: sceneIndex % 2 === 0 ? 'talk_explain' : 'talk_passionate',
        expression: 'talk',
        phase: sceneIndex * 0.6,
      },
    ];
  }

  // Default: tech_studio
  return [
    {
      character: sceneIndex % 2 === 0 ? 'presenter_male' : 'presenter_female',
      position: [-0.72, 0, 0.18],
      rotation: [0, 0.25, 0],
      scale: 1.08,
      mocap: 'talk_explain',
      expression: 'talk',
    },
    {
      character: wantsRobot ? 'robot_cute' : 'robot_expressive',
      position: [0.85, 0, 0.1],
      rotation: [0, -0.32, 0],
      scale: wantsRobot ? 0.94 : 0.35,
      robotMood: 'smile_love',
      robotAnim: 'Wave',
    },
  ];
}

/**
 * Auto-directs a raw scene description/SRT cue into a complete 3D cinema shot!
 */
export function directScene(raw: RawSceneInput, index: number): DirectedScene {
  const combined = `${raw.title ?? ''} ${raw.subtitle ?? ''} ${raw.description ?? ''} ${raw.badge ?? ''}`.trim();
  const environment = raw.environment ?? selectEnvironment(combined, index);

  const durationSec =
    raw.durationSec ??
    (raw.startSec !== undefined && raw.endSec !== undefined
      ? Math.max(1.5, raw.endSec - raw.startSec)
      : 6.0);

  const isComedyPunch =
    environment === 'dhaka_street' &&
    hasAny(combined.toLowerCase(), ['ঝাল', 'spicy', 'উফ', 'cry', 'funny']);

  const cameraMotion: CameraMotionType =
    raw.cameraMotion ??
    (isComedyPunch ? 'comedy_shake' : CAMERA_CYCLE[index % CAMERA_CYCLE.length]);

  const actors =
    raw.actors && raw.actors.length > 0
      ? raw.actors
      : selectActorsForScene(environment, combined, index);

  const defaultTitle =
    raw.title && raw.title.trim().length > 0
      ? raw.title.trim()
      : (raw.subtitle ?? '৩ডি সিনেমা স্টুডিও').split(/[।!?,—-]/)[0].trim().slice(0, 32);

  return {
    id: String(raw.id ?? index + 1),
    durationSec,
    title: defaultTitle,
    subtitle: raw.subtitle,
    badge: raw.badge,
    speechBubble: raw.speechBubble,
    environment,
    cameraMotion,
    actors,
    showHeroProp: raw.showHeroProp ?? true,
  };
}

/**
 * Directs an entire multi-scene video spec automatically.
 */
export function directVideoSpec(spec: AutoVideoSpec): DirectedScene[] {
  return spec.scenes.map((scene, idx) => directScene(scene, idx));
}
