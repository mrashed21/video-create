import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

interface SubtitleChunk {
  startSec: number;
  endSec: number;
  text: string;
}

interface VictoryScene {
  id: number;
  image: string;
  headlineLine1: string;
  headlineLine2: string;
  accentColor: string;
  kenBurns: {
    startScale: number;
    endScale: number;
    startX: number;
    endX: number;
    startY: number;
    endY: number;
  };
  subtitles: SubtitleChunk[];
}

const SCENES: VictoryScene[] = [
  {
    id: 1,
    image: 'victory-day/scene_01.jpg',
    headlineLine1: '১৬ ডিসেম্বরের',
    headlineLine2: 'দুই বিজয়',
    accentColor: '#F5C451',
    kenBurns: { startScale: 1.02, endScale: 1.12, startX: 0, endX: -12, startY: 0, endY: -10 },
    subtitles: [
      {
        startSec: 0.0,
        endSec: 5.4,
        text: 'ষোলো ডিসেম্বর শুধু বিজয়ের দিন নয়, জানো কি, এই দিনেই আমাদের সংবিধানও কার্যকর হয়েছিল?',
      },
      {
        startSec: 5.4,
        endSec: 9.6,
        text: 'একই তারিখ, দুইটা ইতিহাস, একটা দেশের, আরেকটা সংবিধানের।',
      },
    ],
  },
  {
    id: 2,
    image: 'victory-day/scene_02.jpg',
    headlineLine1: '১৬ ডিসেম্বর',
    headlineLine2: '১৯৭১',
    accentColor: '#FF6B6B',
    kenBurns: { startScale: 1.1, endScale: 1.02, startX: -16, endX: 16, startY: 0, endY: -8 },
    subtitles: [
      {
        startSec: 0.0,
        endSec: 6.4,
        text: 'উনিশশো একাত্তরের ষোলো ডিসেম্বর, ঢাকার রেসকোর্স ময়দানে পাকিস্তানি বাহিনী আত্মসমর্পণ করে, নয় মাসের মুক্তিযুদ্ধ শেষ হয়।',
      },
      {
        startSec: 6.4,
        endSec: 9.6,
        text: 'বিজয় দিবসের শুরু সেখান থেকেই।',
      },
    ],
  },
  {
    id: 3,
    image: 'victory-day/scene_03.jpg',
    headlineLine1: 'দেশ চলবে',
    headlineLine2: 'কোন নিয়মে?',
    accentColor: '#F5C451',
    kenBurns: { startScale: 1.03, endScale: 1.13, startX: 10, endX: -10, startY: 8, endY: -10 },
    subtitles: [
      {
        startSec: 0.0,
        endSec: 5.6,
        text: 'স্বাধীন দেশ পেলাম, কিন্তু দেশ চলবে কোন নিয়মে, সেই নিয়মের বইটাই হলো আমাদের সংবিধান।',
      },
      {
        startSec: 5.6,
        endSec: 9.6,
        text: 'নাগরিকের অধিকার আর রাষ্ট্রের দায়িত্ব, সব সেখানেই লেখা।',
      },
    ],
  },
  {
    id: 4,
    image: 'victory-day/scene_04.jpg',
    headlineLine1: '৪ নভেম্বর',
    headlineLine2: '১৯৭২',
    accentColor: '#6EE7B7',
    kenBurns: { startScale: 1.09, endScale: 1.02, startX: 14, endX: -14, startY: -6, endY: 6 },
    subtitles: [
      {
        startSec: 0.0,
        endSec: 6.0,
        text: 'উনিশশো বাহাত্তরের চার নভেম্বর, গণপরিষদ সংবিধান গ্রহণ করে, দেশের সর্বোচ্চ আইন হিসেবে।',
      },
      {
        startSec: 6.0,
        endSec: 9.6,
        text: 'তারপর অপেক্ষা ছিল কার্যকর হওয়ার দিনের।',
      },
    ],
  },
  {
    id: 5,
    image: 'victory-day/scene_05.jpg',
    headlineLine1: '১৬ ডিসেম্বর',
    headlineLine2: '১৯৭২',
    accentColor: '#F5C451',
    kenBurns: { startScale: 1.02, endScale: 1.12, startX: -10, endX: 12, startY: 6, endY: -12 },
    subtitles: [
      {
        startSec: 0.0,
        endSec: 6.0,
        text: 'আর ঠিক বিজয়ের এক বছর পর, উনিশশো বাহাত্তরের ষোলো ডিসেম্বর থেকে সংবিধান কার্যকর হয়।',
      },
      {
        startSec: 6.0,
        endSec: 9.6,
        text: 'সেদিন থেকেই সংবিধান দেশের পথ দেখাচ্ছে।',
      },
    ],
  },
  {
    id: 6,
    image: 'victory-day/scene_06.jpg',
    headlineLine1: 'দুই বিজয়ের',
    headlineLine2: 'দিন',
    accentColor: '#F5C451',
    kenBurns: { startScale: 1.04, endScale: 1.12, startX: 0, endX: 0, startY: 10, endY: -10 },
    subtitles: [
      {
        startSec: 0.0,
        endSec: 5.5,
        text: 'তাই ষোলো ডিসেম্বর মানে দুই বিজয়, দেশের বিজয়, আর সংবিধানের যাত্রা শুরু।',
      },
      {
        startSec: 5.5,
        endSec: 9.6,
        text: 'তুমি কি এটা জানতে? এই গল্পটা সবাইকে জানানো দরকার।',
      },
    ],
  },
];

const SCENE_FRAMES = 300; // 10.0 seconds @ 30fps

const VictorySceneView: React.FC<{ scene: VictoryScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Smooth cinematic Ken Burns motion
  const progress = interpolate(frame, [0, SCENE_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const scale = interpolate(progress, [0, 1], [scene.kenBurns.startScale, scene.kenBurns.endScale]);
  const tx = interpolate(progress, [0, 1], [scene.kenBurns.startX, scene.kenBurns.endX]);
  const ty = interpolate(progress, [0, 1], [scene.kenBurns.startY, scene.kenBurns.endY]);

  // Smooth scene fade-in & subtle fade-out right at cue boundary
  const sceneOpacity = interpolate(
    frame,
    [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES],
    [0.0, 1, 1, 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Crisp editorial headline entrance
  const headSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 130, mass: 0.8 },
  });
  const headY = interpolate(headSpring, [0, 1], [-36, 0]);
  const headOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const accentWidth = interpolate(headSpring, [0, 1], [0, 170]);

  // Active SRT subtitle chunk (strictly within 0.0s - 9.6s cue window)
  const activeSub = scene.subtitles.find((s) => sec >= s.startSec && sec < s.endSec) || null;
  const subLocalFrame = activeSub ? Math.max(0, Math.round((sec - activeSub.startSec) * fps)) : 0;
  const subOpacity = activeSub
    ? interpolate(subLocalFrame, [0, 7], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const subY = activeSub
    ? interpolate(subLocalFrame, [0, 7], [14, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#071410', opacity: sceneOpacity }}>
      {/* Photorealistic AI-generated background with cinematic Ken Burns */}
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <Img
          src={staticFile(scene.image)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          }}
        />
      </AbsoluteFill>

      {/* Clean documentary top & bottom readability gradients (bright middle stays clear!) */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 22, 16, 0.80) 0%, rgba(5, 22, 16, 0.42) 24%, rgba(5, 22, 16, 0.0) 40%, rgba(5, 22, 16, 0.0) 64%, rgba(4, 16, 12, 0.72) 82%, rgba(4, 14, 10, 0.90) 100%)',
        }}
      />

      {/* Very Large, Bold Bangla Headline (>= 1/6 of frame height = 320px+ zone) */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 54,
          right: 54,
          minHeight: 340,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          opacity: headOpacity,
          transform: `translateY(${headY}px)`,
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        <div
          style={{
            width: accentWidth,
            height: 8,
            borderRadius: 999,
            background: `linear-gradient(90deg, #006A4E, ${scene.accentColor}, #F42A41)`,
            marginBottom: 22,
            boxShadow: '0 4px 18px rgba(0,0,0,0.45)',
          }}
        />
        <div
          style={{
            fontSize: 126,
            fontWeight: 700,
            lineHeight: 1.12,
            color: '#FFFFFF',
            textShadow:
              '0 6px 28px rgba(0, 0, 0, 0.78), 0 2px 6px rgba(0, 0, 0, 0.92)',
            letterSpacing: '-0.01em',
          }}
        >
          {scene.headlineLine1}
        </div>
        <div
          style={{
            fontSize: 144,
            fontWeight: 700,
            lineHeight: 1.08,
            color: scene.accentColor,
            textShadow:
              '0 8px 30px rgba(0, 0, 0, 0.85), 0 2px 6px rgba(0, 0, 0, 0.95)',
            marginTop: 6,
          }}
        >
          {scene.headlineLine2}
        </div>
      </div>

      {/* Bottom Bangla SRT Subtitle (high contrast, readable with sound off) */}
      {activeSub && (
        <div
          style={{
            position: 'absolute',
            left: 48,
            right: 48,
            bottom: 120,
            display: 'flex',
            justifyContent: 'center',
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
            fontFamily: "'Hind Siliguri', sans-serif",
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(6, 20, 15, 0.82)',
              border: '2px solid rgba(245, 196, 81, 0.45)',
              borderRadius: 24,
              padding: '24px 34px',
              maxWidth: 984,
              textAlign: 'center',
              boxShadow: '0 14px 40px rgba(0, 0, 0, 0.55)',
            }}
          >
            <span
              style={{
                fontSize: 45,
                fontWeight: 700,
                lineHeight: 1.38,
                color: '#FFFFFF',
                textShadow: '0 2px 8px rgba(0,0,0,0.65)',
              }}
            >
              {activeSub.text}
            </span>
          </div>
        </div>
      )}

      {/* Clean subtle progress bar along the very bottom */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 10,
          backgroundColor: 'rgba(255,255,255,0.16)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${((scene.id - 1 + progress) / SCENES.length) * 100}%`,
            background: 'linear-gradient(90deg, #008B66, #F5C451, #F42A41)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const VictoryDayConstitution60s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#071410' }}>
      <Audio src={staticFile('victory-day/audio_mix_60s.wav')} volume={1} />
      {SCENES.map((scene, idx) => (
        <Sequence key={scene.id} from={idx * SCENE_FRAMES} durationInFrames={SCENE_FRAMES}>
          <VictorySceneView scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const VictoryDayThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#071410',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Visual from this video: Bangladesh flag & Constitution book together */}
      <Img
        src={staticFile('victory-day/scene_01.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: 'scale(1.04)',
        }}
      />

      {/* Crisp vignette for unmistakable mobile thumbnail readability */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(4, 22, 15, 0.78) 0%, rgba(4, 22, 15, 0.20) 24%, rgba(4, 22, 15, 0.04) 48%, rgba(4, 18, 13, 0.78) 76%, rgba(4, 14, 10, 0.94) 100%)',
        }}
      />

      {/* Top small badge */}
      <div
        style={{
          position: 'absolute',
          top: 86,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            background: 'rgba(0, 106, 78, 0.92)',
            border: '3px solid #F5C451',
            borderRadius: 999,
            padding: '16px 40px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          <span
            style={{
              fontSize: 40,
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: '0.01em',
            }}
          >
            ৬০ সেকেন্ডে সংবিধান | বিজয় দিবস বিশেষ
          </span>
        </div>
      </div>

      {/* Big bold Bangla headline at bottom */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          bottom: 120,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 220,
            height: 10,
            borderRadius: 999,
            background: 'linear-gradient(90deg, #008B66, #F5C451, #F42A41)',
            marginBottom: 26,
            boxShadow: '0 4px 18px rgba(0,0,0,0.5)',
          }}
        />
        <div
          style={{
            fontSize: 142,
            fontWeight: 700,
            lineHeight: 1.08,
            color: '#FFFFFF',
            textShadow: '0 8px 30px rgba(0,0,0,0.9), 0 3px 8px rgba(0,0,0,0.95)',
          }}
        >
          ১৬ ডিসেম্বরের
        </div>
        <div
          style={{
            fontSize: 172,
            fontWeight: 700,
            lineHeight: 1.05,
            color: '#F5C451',
            textShadow: '0 10px 34px rgba(0,0,0,0.92), 0 3px 8px rgba(0,0,0,0.98)',
            marginTop: 6,
          }}
        >
          দুই বিজয়
        </div>
      </div>
    </AbsoluteFill>
  );
};
