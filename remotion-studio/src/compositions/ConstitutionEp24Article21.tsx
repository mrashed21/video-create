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
}

interface Ep24Scene {
  id: number;
  shot1: ShotSpec;
  shot2?: ShotSpec;
  dissolveStartSec?: number;
  dissolveEndSec?: number;
  headlineLine1: string;
  headlineLine2: string;
  headlineSize1?: number;
  headlineSize2?: number;
  accentFirst?: boolean;
  subtitles: SubtitleChunk[];
}

const BOOK_COVER_MATRIX =
  'matrix3d(0.6290214748,-0.1414065084,0.0000000000,0.0000380794,0.2571528918,0.5048787071,0.0000000000,-0.0001139645,0.0000000000,0.0000000000,1.0000000000,0.0000000000,210.0000000000,742.0000000000,0.0000000000,1.0000000000)';

const SCENES: Ep24Scene[] = [
  {
    id: 1,
    shot1: {
      image: 'ep24-article21/s1_citizens.jpg',
      startScale: 1.02,
      endScale: 1.1,
      startX: 0,
      endX: -10,
      startY: 0,
      endY: -8,
    },
    shot2: {
      image: 'ep24-article21/s1_book_embossed.jpg',
      startScale: 1.02,
      endScale: 1.11,
      startX: 0,
      endX: 8,
      startY: 0,
      endY: -6,
    },
    dissolveStartSec: 5.2,
    dissolveEndSec: 6.1,
    headlineLine1: 'শুধু অধিকার,',
    headlineLine2: 'কর্তব্য নয়?',
    headlineSize1: 128,
    headlineSize2: 146,
    accentFirst: false,
    subtitles: [
      { startSec: 0.0, endSec: 2.5, lines: ['শুধু অধিকার চাই, কর্তব্য নয়?'] },
      {
        startSec: 2.5,
        endSec: 6.4,
        lines: ['অনুচ্ছেদ বিশের পর এবার অনুচ্ছেদ একুশ,', 'নাগরিকের কর্তব্য।'],
      },
      { startSec: 6.4, endSec: 9.59, lines: ['চলো, আজকের পর্বে', 'সহজ করে জেনে নিই।'] },
    ],
  },
  {
    id: 2,
    shot1: {
      image: 'ep24-article21/s2_orderly_walk.jpg',
      startScale: 1.02,
      endScale: 1.1,
      startX: -8,
      endX: 8,
      startY: 0,
      endY: -8,
    },
    shot2: {
      image: 'ep24-article21/s2_community_road.jpg',
      startScale: 1.09,
      endScale: 1.02,
      startX: 10,
      endX: -10,
      startY: 4,
      endY: -6,
    },
    dissolveStartSec: 4.5,
    dissolveEndSec: 5.35,
    headlineLine1: 'সংবিধান ও আইন',
    headlineLine2: 'মেনে চলা',
    headlineSize1: 120,
    headlineSize2: 148,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.4,
        lines: ['অনুচ্ছেদ একুশ বলছে, প্রত্যেক নাগরিকের', 'কর্তব্য হলো সংবিধান আর আইন মেনে চলা,'],
      },
      { startSec: 3.4, endSec: 6.6, lines: ['আর শৃঙ্খলা রক্ষা করা।'] },
      { startSec: 6.6, endSec: 9.61, lines: ['এটাই সবচেয়ে বড় কথা,', 'মনে রেখো।'] },
    ],
  },
  {
    id: 3,
    shot1: {
      image: 'ep24-article21/scene_03.jpg',
      startScale: 1.03,
      endScale: 1.13,
      startX: 10,
      endX: -10,
      startY: 6,
      endY: -10,
    },
    headlineLine1: 'সরকারি সম্পত্তি',
    headlineLine2: 'রক্ষা',
    headlineSize1: 122,
    headlineSize2: 150,
    accentFirst: false,
    subtitles: [
      { startSec: 0.0, endSec: 3.2, lines: ['আর প্রত্যেকের কর্তব্য,', 'জনগণের কাজে এগিয়ে আসা,'] },
      {
        startSec: 3.2,
        endSec: 6.8,
        lines: ['আর রাস্তা, স্কুল, হাসপাতালের মতো', 'সরকারি সম্পত্তি রক্ষা করা।'],
      },
      { startSec: 6.8, endSec: 9.59, lines: ['এগুলো আমাদের সবার সম্পত্তি।'] },
    ],
  },
  {
    id: 4,
    shot1: {
      image: 'ep24-article21/scene_04.jpg',
      startScale: 1.09,
      endScale: 1.02,
      startX: 14,
      endX: -12,
      startY: -6,
      endY: 6,
    },
    headlineLine1: 'জনগণের',
    headlineLine2: 'সেবা',
    headlineSize1: 132,
    headlineSize2: 154,
    accentFirst: true,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.3,
        lines: ['তারপর, যারা সরকারি চাকরি করেন,', 'তাঁদের কর্তব্য,'],
      },
      {
        startSec: 3.3,
        endSec: 6.6,
        lines: ['সবসময় মানুষের সেবায় চেষ্টা করা,', 'নিজের স্বার্থে নয়।'],
      },
      { startSec: 6.6, endSec: 9.61, lines: ['এটাই এই অনুচ্ছেদের মূল কথা,', 'মনে রেখো।'] },
    ],
  },
  {
    id: 5,
    shot1: {
      image: 'ep24-article21/scene_05.jpg',
      startScale: 1.02,
      endScale: 1.12,
      startX: -10,
      endX: 12,
      startY: 6,
      endY: -10,
    },
    headlineLine1: 'অধিকার আর',
    headlineLine2: 'কর্তব্য',
    headlineSize1: 128,
    headlineSize2: 150,
    accentFirst: false,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.4,
        lines: ['তাই নাগরিক মানে শুধু অধিকার নয়,', 'কর্তব্যও আছে,'],
      },
      {
        startSec: 3.4,
        endSec: 7.0,
        lines: ['আর সরকারি কর্মচারী মানেই', 'সবসময় জনগণের সেবক।'],
      },
      { startSec: 7.0, endSec: 9.61, lines: ['দুই দিকই সমান জরুরি।'] },
    ],
  },
  {
    id: 6,
    shot1: {
      image: 'ep24-article21/scene_06.jpg',
      startScale: 1.04,
      endScale: 1.12,
      startX: 0,
      endX: 0,
      startY: 10,
      endY: -10,
    },
    headlineLine1: 'পরের পর্ব:',
    headlineLine2: 'অনুচ্ছেদ ২২',
    headlineSize1: 126,
    headlineSize2: 148,
    accentFirst: false,
    subtitles: [
      {
        startSec: 0.0,
        endSec: 3.4,
        lines: ['তাই অনুচ্ছেদ একুশ,', 'কর্তব্য মানেই দেশের প্রতি দায়িত্ব।'],
      },
      {
        startSec: 3.4,
        endSec: 7.0,
        lines: ['পরের পর্বে অনুচ্ছেদ বাইশ,', 'বিচার বিভাগের স্বাধীনতা।'],
      },
      { startSec: 7.0, endSec: 9.6, lines: ['সঙ্গে থাকো, দেখা হবে।'] },
    ],
  },
];

const SCENE_FRAMES = 300; // 10.0 seconds @ 30fps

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
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Ep24SceneView: React.FC<{ scene: Ep24Scene }> = ({ scene }) => {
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
    [0.0, 1, 1, 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Two-shot smooth dissolve support (matching Ep23 style)
  let shot2Blend = 0;
  let shot1Prog = progress;
  let shot2Prog = 0;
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
    config: { damping: 18, stiffness: 130, mass: 0.8 },
  });
  const headY = interpolate(headSpring, [0, 1], [-32, 0]);
  const headOpacity = interpolate(frame, [0, 10], [0.15, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const barW = interpolate(headSpring, [0, 1], [0, 380]);

  const activeSub = scene.subtitles.find((s) => sec >= s.startSec && sec < s.endSec) || null;
  const subFade = activeSub
    ? Math.min(
        interpolate(sec, [activeSub.startSec, activeSub.startSec + 0.18], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        interpolate(sec, [activeSub.endSec - 0.16, activeSub.endSec], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      )
    : 0;
  const subSlideY = activeSub
    ? interpolate(sec, [activeSub.startSec, activeSub.startSec + 0.18], [16, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const c1 = scene.accentFirst ? '#FFE036' : '#FFFFFF';
  const c2 = scene.accentFirst ? '#FFFFFF' : '#FFE036';

  return (
    <AbsoluteFill style={{ backgroundColor: '#051610', opacity: sceneOpacity }}>
      {/* Photorealistic AI-generated background shot 1 (+ smooth dissolve into shot 2 if defined) */}
      {renderShot(scene.shot1, shot1Prog, 1)}
      {scene.shot2 && shot2Blend > 0.005 && renderShot(scene.shot2, shot2Prog, shot2Blend)}

      {/* Bright daylight-preserving top & bottom documentary scrims */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 24, 17, 0.78) 0%, rgba(5, 24, 17, 0.36) 24%, rgba(5, 24, 17, 0.0) 38%, rgba(5, 24, 17, 0.0) 68%, rgba(5, 20, 15, 0.68) 84%, rgba(4, 16, 12, 0.88) 100%)',
        }}
      />

      {/* Giant Bold Bangla Headline (>= 1/6 of 1920px frame height = 330px+ block) */}
      <div
        style={{
          position: 'absolute',
          top: 86,
          left: 44,
          right: 44,
          minHeight: 336,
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
            fontSize: scene.headlineSize1 ?? 126,
            fontWeight: 700,
            lineHeight: 1.1,
            color: c1,
            WebkitTextStroke: '10px #05160F',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 26px rgba(0, 0, 0, 0.82)',
          }}
        >
          {scene.headlineLine1}
        </div>
        <div
          style={{
            fontSize: scene.headlineSize2 ?? 148,
            fontWeight: 700,
            lineHeight: 1.08,
            color: c2,
            WebkitTextStroke: '11px #05160F',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 28px rgba(0, 0, 0, 0.86)',
            marginTop: 4,
          }}
        >
          {scene.headlineLine2}
        </div>
        <div
          style={{
            width: barW,
            height: 10,
            borderRadius: 999,
            backgroundColor: '#FFDE42',
            border: '2px solid rgba(5, 22, 15, 0.9)',
            marginTop: 22,
            boxShadow: '0 6px 18px rgba(0,0,0,0.55)',
          }}
        />
      </div>

      {/* Frosted Dark-Emerald Bottom Bangla Subtitle Card (Ep23 signature style) */}
      {activeSub && subFade > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            bottom: 112,
            display: 'flex',
            justifyContent: 'center',
            opacity: subFade,
            transform: `translateY(${subSlideY}px)`,
            fontFamily: "'Hind Siliguri', sans-serif",
          }}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, rgba(7, 36, 26, 0.90) 0%, rgba(4, 22, 16, 0.94) 100%)',
              border: '3px solid rgba(255, 226, 128, 0.82)',
              borderRadius: 28,
              padding: '22px 42px',
              maxWidth: 996,
              textAlign: 'center',
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
            }}
          >
            {activeSub.lines.map((ln, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: 46,
                  fontWeight: 700,
                  lineHeight: 1.32,
                  color: '#FFFFFF',
                  WebkitTextStroke: '3px #04120C',
                  paintOrder: 'stroke fill',
                  textShadow: '0 3px 8px rgba(0,0,0,0.6)',
                }}
              >
                {ln}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtle progress bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: 'rgba(255,255,255,0.16)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${((scene.id - 1 + progress) / SCENES.length) * 100}%`,
            background: 'linear-gradient(90deg, #008B66, #FFE036, #F42A41)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const ConstitutionEp24BookEmbossed: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610', fontFamily: "'Hind Siliguri', sans-serif" }}>
      <Img
        src={staticFile('ep24-article21/s1_book_base.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'brightness(1.05) contrast(1.06) saturate(1.07)',
        }}
      />

      {/* Exact perspective-warped gold-foil Bangla cover embossing ("বাংলাদেশের সংবিধান · অনুচ্ছেদ ২১") */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 640,
          height: 860,
          transformOrigin: '0 0',
          transform: BOOK_COVER_MATRIX,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        {/* Top ornamental stars & gold divider */}
        <div
          style={{
            fontSize: 40,
            color: '#F6DA84',
            letterSpacing: 24,
            marginBottom: 16,
            textShadow: '0 3px 6px rgba(4, 24, 16, 0.7)',
          }}
        >
          ★ ★ ★
        </div>
        <div
          style={{
            width: 350,
            height: 4,
            backgroundColor: '#F0D27C',
            marginBottom: 42,
            borderRadius: 4,
          }}
        />

        {/* Embossed Bangla title */}
        <div
          style={{
            fontSize: 68,
            fontWeight: 700,
            color: '#F6DC8A',
            lineHeight: 1.15,
            textShadow: '3px 4px 6px rgba(4, 24, 16, 0.78)',
          }}
        >
          বাংলাদেশের
        </div>
        <div
          style={{
            fontSize: 118,
            fontWeight: 700,
            color: '#FAE08C',
            lineHeight: 1.05,
            textShadow: '4px 5px 8px rgba(4, 24, 16, 0.82)',
            marginBottom: 24,
          }}
        >
          সংবিধান
        </div>

        <div
          style={{
            width: 320,
            height: 4,
            backgroundColor: '#F2D47E',
            marginBottom: 38,
            borderRadius: 4,
          }}
        />

        {/* Luminous Article 21 plaque */}
        <div
          style={{
            backgroundColor: 'rgba(10, 74, 50, 0.84)',
            border: '5px solid #FCE492',
            borderRadius: 52,
            padding: '18px 54px',
            boxShadow: '0 6px 18px rgba(4, 22, 15, 0.65)',
          }}
        >
          <span
            style={{
              fontSize: 66,
              fontWeight: 700,
              color: '#FFF2B8',
              textShadow: '2px 3px 5px rgba(4, 22, 15, 0.75)',
            }}
          >
            অনুচ্ছেদ ২১
          </span>
        </div>

        <div
          style={{
            fontSize: 28,
            color: '#F2D680',
            letterSpacing: 18,
            marginTop: 42,
          }}
        >
          ★ ★ ★
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ConstitutionEp24Article21: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610' }}>
      <Audio src={staticFile('ep24-article21/audio_mix_60s.wav')} volume={1} />
      {SCENES.map((scene, idx) => (
        <Sequence key={scene.id} from={idx * SCENE_FRAMES} durationInFrames={SCENE_FRAMES}>
          <Ep24SceneView scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const ConstitutionEp24Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#051811',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Visual 1 from this video: Disciplined citizens walking neatly (seamless full-height frame) */}
      <Img
        src={staticFile('ep24-article21/s1_citizens.jpg')}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 30%',
          transform: 'scale(1.06) translateY(-48px)',
          filter: 'brightness(1.05) contrast(1.07) saturate(1.08)',
        }}
      />

      {/* Rich lower emerald wash & subtle top badge scrim (zero seam) */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 22, 15, 0.45) 0%, rgba(5, 22, 15, 0.0) 15%, rgba(5, 22, 15, 0.0) 54%, rgba(5, 22, 15, 0.85) 75%, rgba(4, 16, 11, 0.98) 92%, rgba(4, 16, 11, 1.0) 100%)',
        }}
      />

      {/* Visual 2 from this video: Extracted gold-embossed Constitution book ('অনুচ্ছেদ ২১') glowing cleanly on lower-left */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          top: 850,
          width: 390,
          height: 390,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 232, 148, 0.52) 0%, rgba(255, 232, 148, 0) 70%)',
        }}
      />
      <Img
        src={staticFile('ep24-article21/book_sprite.png')}
        style={{
          position: 'absolute',
          left: 28,
          top: 848,
          width: 380,
          height: 'auto',
          filter: 'drop-shadow(0 18px 28px rgba(0,0,0,0.65))',
        }}
      />

      {/* Top Small Badge: "৬০ সেকেন্ডে সংবিধান | অনুচ্ছেদ ২১" */}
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
            background: 'linear-gradient(180deg, rgba(12, 146, 96, 0.96) 0%, rgba(5, 84, 56, 0.98) 100%)',
            border: '4px solid rgba(255, 226, 134, 0.95)',
            borderRadius: 999,
            padding: '18px 46px',
            boxShadow: '0 12px 28px rgba(0,0,0,0.52)',
          }}
        >
          <span
            style={{
              fontSize: 42,
              fontWeight: 700,
              color: '#FFFFFF',
              WebkitTextStroke: '2px #042A1C',
              paintOrder: 'stroke fill',
              textShadow: '0 3px 6px rgba(0,0,0,0.45)',
            }}
          >
            ৬০ সেকেন্ডে সংবিধান  |  অনুচ্ছেদ ২১
          </span>
        </div>
      </div>

      {/* Big Bold Bangla Headline at Bottom: "শুধু অধিকার, কর্তব্য নয়?" */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          bottom: 112,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 150,
            fontWeight: 700,
            lineHeight: 1.08,
            color: '#FFFFFF',
            WebkitTextStroke: '14px #05120C',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 26px rgba(0,0,0,0.88)',
          }}
        >
          শুধু অধিকার,
        </div>
        <div
          style={{
            fontSize: 178,
            fontWeight: 700,
            lineHeight: 1.05,
            color: '#FFE034',
            WebkitTextStroke: '15px #05120C',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 30px rgba(0,0,0,0.92)',
            marginTop: 8,
          }}
        >
          কর্তব্য নয়?
        </div>
        <div
          style={{
            width: 480,
            height: 10,
            borderRadius: 999,
            backgroundColor: '#FFDC4E',
            marginTop: 32,
            boxShadow: '0 6px 18px rgba(0,0,0,0.6)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
