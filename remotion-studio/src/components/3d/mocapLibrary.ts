export type MocapClip =
  | 'idle'
  | 'idle_relaxed'
  | 'talk_explain'
  | 'talk_discuss'
  | 'talk_passionate'
  | 'express_happy'
  | 'express_laugh'
  | 'express_wave'
  | 'walk'
  | 'walk_confident'
  | 'dance'
  | 'jog';

export const MOCAP_PATHS: Record<MocapClip, string> = {
  idle: 'animations/idle.glb',
  idle_relaxed: 'animations/idle_relaxed.glb',
  talk_explain: 'animations/talk_explain.glb',
  talk_discuss: 'animations/talk_discuss.glb',
  talk_passionate: 'animations/talk_passionate.glb',
  express_happy: 'animations/express_happy.glb',
  express_laugh: 'animations/express_laugh.glb',
  express_wave: 'animations/express_wave.glb',
  walk: 'animations/walk.glb',
  walk_confident: 'animations/walk_confident.glb',
  dance: 'animations/dance.glb',
  jog: 'animations/jog.glb',
};

export type CharacterId =
  | 'presenter_female'
  | 'presenter_male'
  | 'casual_woman'
  | 'sporty_woman'
  | 'official_male'
  | 'robot_cute'
  | 'robot_expressive';

export interface CharacterProfile {
  id: CharacterId;
  modelPath: string;
  gender: 'F' | 'M' | 'R';
  defaultScale: number;
  supportsMocap: boolean;
  supportsARKit: boolean;
  roles: string[];
}

export const CHARACTER_CATALOG: Record<CharacterId, CharacterProfile> = {
  presenter_male: {
    id: 'presenter_male',
    modelPath: 'models/avatarsdk.glb',
    gender: 'M',
    defaultScale: 1.05,
    supportsMocap: true,
    supportsARKit: true,
    roles: ['male', 'boy', 'citizen', 'worker', 'farmer', 'presenter', 'leader', 'employer', 'voter'],
  },
  presenter_female: {
    id: 'presenter_female',
    modelPath: 'models/avaturn.glb',
    gender: 'F',
    defaultScale: 1.06,
    supportsMocap: true,
    supportsARKit: true,
    roles: ['female', 'presenter', 'policy', 'lawyer', 'teacher', 'representative', 'office'],
  },
  casual_woman: {
    id: 'casual_woman',
    modelPath: 'models/brunette.glb',
    gender: 'F',
    defaultScale: 1.08,
    supportsMocap: true,
    supportsARKit: true,
    roles: ['female', 'student', 'citizen', 'crowd', 'friend', 'voter', 'tech'],
  },
  sporty_woman: {
    id: 'sporty_woman',
    modelPath: 'models/Michelle.glb',
    gender: 'F',
    defaultScale: 1.1,
    supportsMocap: true,
    supportsARKit: false,
    roles: ['crowd', 'funny', 'dance', 'street', 'youth'],
  },
  official_male: {
    id: 'official_male',
    modelPath: 'models/Xbot.glb',
    gender: 'M',
    defaultScale: 1.04,
    supportsMocap: true,
    supportsARKit: false,
    roles: ['tech', 'ai', 'futuristic', 'sci-fi'],
  },
  robot_cute: {
    id: 'robot_cute',
    modelPath: 'procedural:CuteRobot3D',
    gender: 'R',
    defaultScale: 0.96,
    supportsMocap: false,
    supportsARKit: false,
    roles: ['robot', 'cute', 'funny', 'emotional', 'ai'],
  },
  robot_expressive: {
    id: 'robot_expressive',
    modelPath: 'models/RobotExpressive.glb',
    gender: 'R',
    defaultScale: 0.36,
    supportsMocap: false,
    supportsARKit: false,
    roles: ['robot', 'sci-fi', 'tech', 'host'],
  },
};
