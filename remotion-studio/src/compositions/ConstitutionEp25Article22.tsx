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
  objectPosition?: string;
  filter?: string;
}

const SCENE_FRAMES = 300; // 10.0 seconds @ 30fps
const TOTAL_SCENES = 6;

const BOOK_COVER_MATRIX =
  'matrix3d(0.6290214748,-0.1414065084,0.0000000000,0.0000380794,0.2571528918,0.5048787071,0.0000000000,-0.0001139645,0.0000000000,0.0000000000,1.0000000000,0.0000000000,210.0000000000,742.0000000000,0.0000000000,1.0000000000)';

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
          filter: shot.filter ?? 'brightness(1.04) contrast(1.06) saturate(1.08)',
        }}
      />
    </AbsoluteFill>
  );
};

const DocScrim: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'linear-gradient(180deg, rgba(5, 24, 17, 0.78) 0%, rgba(5, 24, 17, 0.36) 24%, rgba(5, 24, 17, 0.0) 38%, rgba(5, 24, 17, 0.0) 68%, rgba(5, 20, 15, 0.68) 84%, rgba(4, 16, 12, 0.88) 100%)',
    }}
  />
);

const HeadlineBlock: React.FC<{
  line1: string;
  line2: string;
  size1: number;
  size2: number;
  accentFirst?: boolean;
}> = ({ line1, line2, size1, size2, accentFirst = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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
  const barW = interpolate(headSpring, [0, 1], [0, 390]);

  const c1 = accentFirst ? '#FFE036' : '#FFFFFF';
  const c2 = accentFirst ? '#FFFFFF' : '#FFE036';

  return (
    <div
      style={{
        position: 'absolute',
        top: 84,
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
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      <div
        style={{
          fontSize: size1,
          fontWeight: 700,
          lineHeight: 1.1,
          color: c1,
          WebkitTextStroke: '10px #05160F',
          paintOrder: 'stroke fill',
          textShadow: '0 10px 26px rgba(0, 0, 0, 0.84)',
        }}
      >
        {line1}
      </div>
      <div
        style={{
          fontSize: size2,
          fontWeight: 700,
          lineHeight: 1.08,
          color: c2,
          WebkitTextStroke: '11px #05160F',
          paintOrder: 'stroke fill',
          textShadow: '0 12px 28px rgba(0, 0, 0, 0.88)',
          marginTop: 4,
        }}
      >
        {line2}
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
  );
};

const SubtitleOverlay: React.FC<{ beats: SubtitleChunk[]; sec: number }> = ({ beats, sec }) => {
  const activeSub = beats.find((s) => sec >= s.startSec && sec < s.endSec) || null;
  if (!activeSub) return null;

  const subFade = Math.min(
    interpolate(sec, [activeSub.startSec, activeSub.startSec + 0.18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(sec, [activeSub.endSec - 0.16, activeSub.endSec], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  if (subFade <= 0.02) return null;

  const subSlideY = interpolate(sec, [activeSub.startSec, activeSub.startSec + 0.18], [16, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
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
          background: 'linear-gradient(180deg, rgba(7, 36, 26, 0.91) 0%, rgba(4, 22, 16, 0.95) 100%)',
          border: '3px solid rgba(255, 226, 128, 0.84)',
          borderRadius: 28,
          padding: '22px 42px',
          maxWidth: 996,
          textAlign: 'center',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.56)',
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
              textShadow: '0 3px 8px rgba(0,0,0,0.62)',
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </div>
  );
};

const ProgressStrip: React.FC<{ sceneId: number }> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const pct = ((sceneId - 1 + frame / SCENE_FRAMES) / TOTAL_SCENES) * 100;
  return (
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
          width: `${pct}%`,
          background: 'linear-gradient(90deg, #008B66, #FFE036, #F42A41)',
        }}
      />
    </div>
  );
};

// Reusable 1-or-2-shot AI documentary scene (Scenes 1, 4, 5, 6)
const StandardScene: React.FC<{
  sceneId: number;
  shot1: ShotSpec;
  shot2?: ShotSpec;
  dissolveStartSec?: number;
  dissolveEndSec?: number;
  line1: string;
  line2: string;
  size1: number;
  size2: number;
  accentFirst?: boolean;
  pillText?: string;
  subtitles: SubtitleChunk[];
}> = ({
  sceneId,
  shot1,
  shot2,
  dissolveStartSec,
  dissolveEndSec,
  line1,
  line2,
  size1,
  size2,
  accentFirst,
  pillText,
  subtitles,
}) => {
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
    [0.0, 1, 1, sceneId === TOTAL_SCENES ? 1 : 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  let shot2Blend = 0;
  let shot1Prog = progress;
  let shot2Prog = 0;
  if (shot2 && dissolveStartSec !== undefined && dissolveEndSec !== undefined) {
    shot1Prog = interpolate(sec, [0, dissolveEndSec], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    shot2Prog = interpolate(sec, [dissolveStartSec, 10], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    shot2Blend = interpolate(sec, [dissolveStartSec, dissolveEndSec], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.sin),
    });
  }

  const pillSpring = pillText
    ? spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 125 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#051610', opacity: sceneOpacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(shot1, shot1Prog, 1)}
      {shot2 && shot2Blend > 0.005 && renderShot(shot2, shot2Prog, shot2Blend)}

      <DocScrim />

      {pillText && (
        <div
          style={{
            position: 'absolute',
            left: 44,
            right: 44,
            top: 462,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(pillSpring, [0, 1], [0, 1]),
            transform: `scale(${interpolate(pillSpring, [0, 1], [0.88, 1])})`,
          }}
        >
          <div
            style={{
              background: 'rgba(6, 28, 20, 0.90)',
              border: '3px solid #FFE036',
              borderRadius: 999,
              padding: '12px 38px',
              boxShadow: '0 10px 26px rgba(0, 0, 0, 0.56)',
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFE036' }}>{pillText}</span>
          </div>
        </div>
      )}

      <HeadlineBlock line1={line1} line2={line2} size1={size1} size2={size2} accentFirst={accentFirst} />
      <SubtitleOverlay beats={subtitles} sec={sec} />
      <ProgressStrip sceneId={sceneId} />
    </AbsoluteFill>
  );
};

// Reusable Side-by-Side Split Architectural / Institutional Scene (Scenes 2 & 3)
const SplitSeparationScene: React.FC<{
  sceneId: number;
  leftShot: ShotSpec;
  rightShot: ShotSpec;
  leftLabel: string;
  rightLabel: string;
  line1: string;
  line2: string;
  size1: number;
  size2: number;
  accentFirst?: boolean;
  subtitles: SubtitleChunk[];
}> = ({
  sceneId,
  leftShot,
  rightShot,
  leftLabel,
  rightLabel,
  line1,
  line2,
  size1,
  size2,
  accentFirst,
  subtitles,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const progress = interpolate(frame, [0, SCENE_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const sceneOpacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0.0, 1, 1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Animated separation gap widening cleanly in the first 1.2s
  const sepSpring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 110 } });
  const gapPx = interpolate(sepSpring, [0, 1], [6, 26]);
  const labelOp = interpolate(sepSpring, [0, 1], [0, 1]);

  const lScale = interpolate(progress, [0, 1], [leftShot.startScale, leftShot.endScale]);
  const rScale = interpolate(progress, [0, 1], [rightShot.startScale, rightShot.endScale]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#051610', opacity: sceneOpacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {/* Left Half: Judiciary / Court */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `calc(50% - ${gapPx / 2}px)`,
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile(leftShot.image)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: leftShot.objectPosition ?? 'center center',
            transform: `scale(${lScale})`,
            filter: leftShot.filter ?? 'brightness(1.05) contrast(1.07) saturate(1.08)',
          }}
        />
      </div>

      {/* Right Half: Executive / Government Office */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: `calc(50% - ${gapPx / 2}px)`,
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile(rightShot.image)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: rightShot.objectPosition ?? 'center center',
            transform: `scale(${rScale})`,
            filter: rightShot.filter ?? 'brightness(1.05) contrast(1.07) saturate(1.08)',
          }}
        />
      </div>

      {/* Glowing Golden-Emerald Separation Pillar down the center */}
      <div
        style={{
          position: 'absolute',
          left: `calc(50% - ${gapPx / 2}px)`,
          top: 0,
          bottom: 0,
          width: gapPx,
          background: 'linear-gradient(180deg, #061A12 0%, #FFE036 32%, #FFE036 68%, #061A12 100%)',
          boxShadow: '0 0 28px rgba(255, 224, 54, 0.72)',
        }}
      />

      <DocScrim />

      {/* Clean Left & Right Pure Bangla Branch Pills */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          top: 472,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 28,
          opacity: labelOp,
        }}
      >
        <div
          style={{
            flex: 1,
            background: 'linear-gradient(180deg, rgba(8, 92, 62, 0.94), rgba(5, 56, 38, 0.96))',
            border: '3px solid #FFE036',
            borderRadius: 999,
            padding: '12px 18px',
            textAlign: 'center',
            boxShadow: '0 10px 24px rgba(0,0,0,0.6)',
          }}
        >
          <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>{leftLabel}</span>
        </div>
        <div
          style={{
            flex: 1,
            background: 'linear-gradient(180deg, rgba(24, 62, 108, 0.94), rgba(14, 38, 72, 0.96))',
            border: '3px solid #FFE07A',
            borderRadius: 999,
            padding: '12px 18px',
            textAlign: 'center',
            boxShadow: '0 10px 24px rgba(0,0,0,0.6)',
          }}
        >
          <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>{rightLabel}</span>
        </div>
      </div>

      <HeadlineBlock line1={line1} line2={line2} size1={size1} size2={size2} accentFirst={accentFirst} />
      <SubtitleOverlay beats={subtitles} sec={sec} />
      <ProgressStrip sceneId={sceneId} />
    </AbsoluteFill>
  );
};

// Perspective-warped gold-foil Bangla Constitution book cover ("বাংলাদেশের সংবিধান · অনুচ্ছেদ ২২")
export const ConstitutionEp25BookEmbossed: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610', fontFamily: "'Hind Siliguri', sans-serif" }}>
      <Img
        src={staticFile('ep25-article22/s1_book_base.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'brightness(1.05) contrast(1.06) saturate(1.07)',
        }}
      />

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
        <div style={{ fontSize: 40, color: '#F6DA84', letterSpacing: 24, marginBottom: 16, textShadow: '0 3px 6px rgba(4, 24, 16, 0.7)' }}>
          ★ ★ ★
        </div>
        <div style={{ width: 350, height: 4, backgroundColor: '#F0D27C', marginBottom: 42, borderRadius: 4 }} />
        <div style={{ fontSize: 68, fontWeight: 700, color: '#F6DC8A', lineHeight: 1.15, textShadow: '3px 4px 6px rgba(4, 24, 16, 0.78)' }}>
          বাংলাদেশের
        </div>
        <div style={{ fontSize: 118, fontWeight: 700, color: '#FAE08C', lineHeight: 1.05, textShadow: '4px 5px 8px rgba(4, 24, 16, 0.82)', marginBottom: 24 }}>
          সংবিধান
        </div>
        <div style={{ width: 320, height: 4, backgroundColor: '#F2D47E', marginBottom: 38, borderRadius: 4 }} />
        <div
          style={{
            backgroundColor: 'rgba(10, 74, 50, 0.84)',
            border: '5px solid #FCE492',
            borderRadius: 52,
            padding: '18px 54px',
            boxShadow: '0 6px 18px rgba(4, 22, 15, 0.65)',
          }}
        >
          <span style={{ fontSize: 66, fontWeight: 700, color: '#FFF2B8', textShadow: '2px 3px 5px rgba(4, 22, 15, 0.75)' }}>
            অনুচ্ছেদ ২২
          </span>
        </div>
        <div style={{ fontSize: 28, color: '#F2D680', letterSpacing: 18, marginTop: 42 }}>★ ★ ★</div>
      </div>
    </AbsoluteFill>
  );
};

export const ConstitutionEp25Article22: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610' }}>
      <Audio src={staticFile('ep25-article22/audio_mix_60s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — Photorealistic courtroom with judge at bench -> Constitution book */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={1}
          shot1={{
            image: 'ep25-article22/s1_judge_courtroom.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: 0,
            endX: -8,
            startY: 0,
            endY: -8,
            objectPosition: 'center 35%',
          }}
          shot2={{
            image: 'ep25-article22/s1_book_embossed.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: 0,
            endX: 8,
            startY: 0,
            endY: -6,
          }}
          dissolveStartSec={5.3}
          dissolveEndSec={6.15}
          line1="বিচারক কার"
          line2="কথায় চলবে?"
          size1={134}
          size2={146}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 2.6, lines: ['বিচারক কি সরকারের কথায় চলবে?'] },
            { startSec: 2.6, endSec: 6.4, lines: ['অনুচ্ছেদ একুশের পর এবার অনুচ্ছেদ বাইশ,', 'বিচার বিভাগের স্বাধীনতা।'] },
            { startSec: 6.4, endSec: 9.6, lines: ['চলো, আজকের পর্বে', 'সহজ করে জেনে নিই।'] },
          ]}
        />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Court building and government office building shown separately */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <SplitSeparationScene
          sceneId={2}
          leftShot={{
            image: 'ep25-article22/s5_court_scales.jpg',
            startScale: 1.08,
            endScale: 1.18,
            startX: 0,
            endX: 0,
            startY: 0,
            endY: 0,
            objectPosition: '50% 44%',
          }}
          rightShot={{
            image: 'ep25-article22/s2_govt_building.jpg',
            startScale: 1.38,
            endScale: 1.50,
            startX: 0,
            endX: 0,
            startY: 0,
            endY: 0,
            objectPosition: '14% 34%',
          }}
          leftLabel="আদালত ভবন"
          rightLabel="সরকারি দপ্তর"
          line1="বিচার বিভাগ"
          line2="আলাদা"
          size1={136}
          size2={162}
          accentFirst
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['অনুচ্ছেদ বাইশ বলছে, রাষ্ট্র নিশ্চিত করবে,', 'বিচার বিভাগ নির্বাহী বিভাগ থেকে আলাদা থাকবে,'] },
            { startSec: 3.8, endSec: 7.0, lines: ['যাতে বিচার হয় স্বাধীনভাবে।'] },
            { startSec: 7.0, endSec: 9.59, lines: ['এটাই মূল কথা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — Courtroom trial on one side, administration work on the other */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <SplitSeparationScene
          sceneId={3}
          leftShot={{
            image: 'ep25-article22/s1_judge_courtroom.jpg',
            startScale: 1.08,
            endScale: 1.18,
            startX: 0,
            endX: 0,
            startY: 0,
            endY: 0,
            objectPosition: '52% 45%',
          }}
          rightShot={{
            image: 'ep25-article22/s3_govt_office.jpg',
            startScale: 1.06,
            endScale: 1.16,
            startX: 0,
            endX: 0,
            startY: 0,
            endY: 0,
            objectPosition: '46% 48%',
          }}
          leftLabel="আদালত (বিচার)"
          rightLabel="প্রশাসন (নির্বাহী)"
          line1="আদালত আর"
          line2="প্রশাসন"
          size1={134}
          size2={156}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['বিচার বিভাগ মানে আদালত,', 'আর নির্বাহী বিভাগ মানে সরকারের প্রশাসন,'] },
            { startSec: 3.8, endSec: 7.2, lines: ['দুটোর কাজ আলাদা, তাই আলাদা থাকতে হবে।'] },
            { startSec: 7.2, endSec: 9.59, lines: ['এই কথাটা মনে রেখো।'] },
          ]}
        />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Judge giving an independent verdict */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={4}
          shot1={{
            image: 'ep25-article22/s1_judge_courtroom.jpg',
            startScale: 1.18,
            endScale: 1.32,
            startX: -18,
            endX: -36,
            startY: 14,
            endY: -12,
            objectPosition: '52% 46%',
            filter: 'brightness(1.06) contrast(1.10) saturate(1.10)',
          }}
          shot2={{
            image: 'ep25-article22/s5_court_scales.jpg',
            startScale: 1.24,
            endScale: 1.38,
            startX: 0,
            endX: 0,
            startY: -40,
            endY: -65,
            objectPosition: '50% 72%',
            filter: 'brightness(1.06) contrast(1.09) saturate(1.12)',
          }}
          dissolveStartSec={5.4}
          dissolveEndSec={6.25}
          line1="স্বাধীন"
          line2="বিচার"
          size1={152}
          size2={166}
          accentFirst
          pillText="কারো চাপে নয়  •  সম্পূর্ণ স্বাধীন সিদ্ধান্ত"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['আদালত যদি সরকারের কথায় চলে,', 'তাহলে ন্যায়বিচার হয় না,'] },
            { startSec: 3.6, endSec: 7.0, lines: ['তাই বিচারকের সিদ্ধান্ত হবে স্বাধীন,', 'কারো চাপে নয়।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['এটাই ন্যায়বিচারের আসল ভিত্তি।'] },
          ]}
        />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — Court building with the scales of justice beside it (Masdar Hossain Case 2007) */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={5}
          shot1={{
            image: 'ep25-article22/s5_court_scales.jpg',
            startScale: 1.02,
            endScale: 1.13,
            startX: 0,
            endX: 0,
            startY: 12,
            endY: -10,
            objectPosition: 'center center',
            filter: 'brightness(1.05) contrast(1.08) saturate(1.12)',
          }}
          line1="মাসদার হোসেন"
          line2="মামলা"
          size1={122}
          size2={162}
          accentFirst={false}
          pillText="২০০৭ সাল  •  বিচার বিভাগ পৃথকীকরণ"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['এই আলাদা করার কাজটা বাস্তবে হয়েছিল', 'দুই হাজার সাত সালে,'] },
            { startSec: 3.8, endSec: 7.0, lines: ['মাসদার হোসেন মামলার রায়ের পর।'] },
            { startSec: 7.0, endSec: 9.59, lines: ['তারপর থেকে বিচার বিভাগ আলাদা পথে চললো।'] },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — Constitution book beside the national flag */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={6}
          shot1={{
            image: 'ep25-article22/scene_06.jpg',
            startScale: 1.04,
            endScale: 1.12,
            startX: 0,
            endX: 0,
            startY: 10,
            endY: -10,
          }}
          line1="পরের পর্ব:"
          line2="অনুচ্ছেদ ২৩"
          size1={128}
          size2={150}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['তাই অনুচ্ছেদ বাইশ, স্বাধীন বিচার', 'মানেই সবার জন্য ন্যায়বিচার।'] },
            { startSec: 3.4, endSec: 7.0, lines: ['পরের পর্বে অনুচ্ছেদ তেইশ,', 'জাতীয় সংস্কৃতি।'] },
            { startSec: 7.0, endSec: 9.58, lines: ['সঙ্গে থাকো, দেখা হবে।'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail using ONLY visuals from this video
export const ConstitutionEp25Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#051811',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Visual from this video: Judge in courtroom with scales of justice & gavel */}
      <Img
        src={staticFile('ep25-article22/s1_judge_courtroom.jpg')}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 34%',
          transform: 'scale(1.04) translateY(-38px)',
          filter: 'brightness(1.05) contrast(1.08) saturate(1.10)',
        }}
      />

      {/* Rich lower emerald wash & subtle top badge scrim */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 22, 15, 0.50) 0%, rgba(5, 22, 15, 0.0) 15%, rgba(5, 22, 15, 0.0) 56%, rgba(5, 22, 15, 0.86) 76%, rgba(4, 16, 11, 0.98) 92%, rgba(4, 16, 11, 1.0) 100%)',
        }}
      />

      {/* Top Small Badge: "৬০ সেকেন্ডে সংবিধান | অনুচ্ছেদ ২২" */}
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
            ৬০ সেকেন্ডে সংবিধান  |  অনুচ্ছেদ ২২
          </span>
        </div>
      </div>

      {/* Big Bold Bangla Headline at Bottom: "বিচারক কার কথায় চলবে?" */}
      <div
        style={{
          position: 'absolute',
          left: 36,
          right: 36,
          bottom: 108,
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
            lineHeight: 1.08,
            color: '#FFFFFF',
            WebkitTextStroke: '14px #05120C',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 26px rgba(0,0,0,0.88)',
          }}
        >
          বিচারক কার
        </div>
        <div
          style={{
            fontSize: 162,
            fontWeight: 700,
            lineHeight: 1.06,
            color: '#FFE034',
            WebkitTextStroke: '15px #05120C',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 30px rgba(0,0,0,0.92)',
            marginTop: 8,
          }}
        >
          কথায় চলবে?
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
