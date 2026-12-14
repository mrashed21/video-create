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

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#051610',
        opacity: sceneOpacity,
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {renderShot(shot1, shot1Prog, 1)}
      {shot2 && shot2Blend > 0.005 && renderShot(shot2, shot2Prog, shot2Blend)}

      <DocScrim />
      <HeadlineBlock line1={line1} line2={line2} size1={size1} size2={size2} accentFirst={accentFirst} />
      <SubtitleOverlay beats={subtitles} sec={sec} />
      <ProgressStrip sceneId={sceneId} />
    </AbsoluteFill>
  );
};

// Perspective-warped gold-foil Bangla Constitution book cover ("বাংলাদেশের সংবিধান · অনুচ্ছেদ ১৮")
export const ConstitutionEp20BookEmbossed: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610', fontFamily: "'Hind Siliguri', sans-serif" }}>
      <Img
        src={staticFile('ep20-article18/s1_book_base.jpg')}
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
        <div style={{ width: 350, height: 4, backgroundColor: '#F0D27C', marginBottom: 42, borderRadius: 4 }} />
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
          <span
            style={{
              fontSize: 66,
              fontWeight: 700,
              color: '#FFF2B8',
              textShadow: '2px 3px 5px rgba(4, 22, 15, 0.75)',
            }}
          >
            অনুচ্ছেদ ১৮
          </span>
        </div>
        <div style={{ fontSize: 28, color: '#F2D680', letterSpacing: 18, marginTop: 42 }}>★ ★ ★</div>
      </div>
    </AbsoluteFill>
  );
};

export const ConstitutionEp20Article18: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610' }}>
      <Audio src={staticFile('ep20-article18/audio_mix_60s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — Healthy Bangladeshi families in a bright morning park -> Constitution book */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={1}
          shot1={{
            image: 'ep20-article18/s1_healthy_family_park.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: 0,
            endX: -8,
            startY: 0,
            endY: -8,
            objectPosition: 'center 35%',
          }}
          shot2={{
            image: 'ep20-article18/s1_book_embossed.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: 0,
            endX: 8,
            startY: 0,
            endY: -6,
          }}
          dissolveStartSec={5.3}
          dissolveEndSec={6.15}
          line1="সুস্থ সমাজের"
          line2="কথা"
          size1={142}
          size2={166}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 3.0, lines: ['অনুচ্ছেদ সতেরোতে সবার শিক্ষা জানলাম।'] },
            { startSec: 3.0, endSec: 6.5, lines: ['এবার অনুচ্ছেদ আঠারো,', 'জনস্বাস্থ্য ও নৈতিকতা,'] },
            { startSec: 6.5, endSec: 9.59, lines: ['সুস্থ সমাজের কথা,', 'চলো জেনে নিই।'] },
          ]}
        />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Doctor checking a child's health in a clean clinic, nutritious food nearby */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={2}
          shot1={{
            image: 'ep20-article18/s2_doctor_clinic.jpg',
            startScale: 1.02,
            endScale: 1.12,
            startX: 0,
            endX: -10,
            startY: 6,
            endY: -10,
            objectPosition: 'center 42%',
          }}
          line1="জনস্বাস্থ্য"
          line2="রাষ্ট্রের কাজ"
          size1={150}
          size2={146}
          accentFirst
          subtitles={[
            { startSec: 0.0, endSec: 3.5, lines: ['অনুচ্ছেদ আঠারো বলছে, পুষ্টি বাড়ানো', 'আর জনস্বাস্থ্য ভালো করা'] },
            { startSec: 3.5, endSec: 7.2, lines: ['রাষ্ট্রের অন্যতম প্রধান কাজ,', 'সবার সুস্থতার জন্য।'] },
            { startSec: 7.2, endSec: 9.59, lines: ['এই কথাটা মনে রেখো।'] },
          ]}
        />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — Fresh vegetables, rice & fish on family table -> Health worker visiting village home */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={3}
          shot1={{
            image: 'ep20-article18/s3_nutritious_table.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: 0,
            endX: 10,
            startY: 4,
            endY: -8,
            objectPosition: 'center 45%',
          }}
          shot2={{
            image: 'ep20-article18/s3_village_health_worker.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: 6,
            endX: -8,
            startY: 4,
            endY: -6,
            objectPosition: 'center 40%',
          }}
          dissolveStartSec={4.5}
          dissolveEndSec={5.35}
          line1="পুষ্টি আর"
          line2="স্বাস্থ্যসেবা"
          size1={146}
          size2={152}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['প্রথমে, ভালো খাবার আর পুষ্টি,', 'যাতে সবাই সুস্থ থাকে,'] },
            { startSec: 3.4, endSec: 6.9, lines: ['আর স্বাস্থ্যসেবা পৌঁছে যায়', 'প্রতিটি মানুষের কাছে।'] },
            { startSec: 6.9, endSec: 9.58, lines: ['সুস্থ থাকাই সবচেয়ে বড় কথা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Alcohol bottles & harmful drugs locked away -> Clean healthy street */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={4}
          shot1={{
            image: 'ep20-article18/s4_harmful_locked_away.jpg',
            startScale: 1.02,
            endScale: 1.12,
            startX: 0,
            endX: -8,
            startY: 6,
            endY: -6,
            objectPosition: 'center 48%',
          }}
          shot2={{
            image: 'ep20-article18/s4_clean_healthy_street.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: -6,
            endX: 10,
            startY: 4,
            endY: -8,
            objectPosition: 'center 45%',
          }}
          dissolveStartSec={5.0}
          dissolveEndSec={5.85}
          line1="ক্ষতিকর নেশা"
          line2="বন্ধ"
          size1={134}
          size2={166}
          accentFirst
          subtitles={[
            { startSec: 0.0, endSec: 3.7, lines: ['তারপর, চিকিৎসার কাজ ছাড়া মদ', 'আর স্বাস্থ্যের জন্য ক্ষতিকর'] },
            { startSec: 3.7, endSec: 7.3, lines: ['নেশাজাতীয় জিনিস খাওয়া বন্ধে', 'রাষ্ট্র কার্যকর ব্যবস্থা নেবে।'] },
            { startSec: 7.3, endSec: 9.62, lines: ['এটাই সুস্থ জীবনের কথা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — Safe, clean neighbourhood at dusk, families walking peacefully */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={5}
          shot1={{
            image: 'ep20-article18/s5_safe_neighbourhood_dusk.jpg',
            startScale: 1.02,
            endScale: 1.13,
            startX: -6,
            endX: 10,
            startY: 8,
            endY: -8,
            objectPosition: 'center 44%',
          }}
          line1="নিরাপদ"
          line2="সমাজ"
          size1={154}
          size2={168}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['আর পতিতাবৃত্তি ও জুয়া বন্ধেও', 'রাষ্ট্র কার্যকর ব্যবস্থা নেবে,'] },
            { startSec: 3.6, endSec: 7.0, lines: ['যাতে সমাজ সুস্থ, নিরাপদ', 'আর ভালো থাকে।'] },
            { startSec: 7.0, endSec: 9.59, lines: ['সুস্থ সমাজ মানেই নিরাপদ সমাজ।'] },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — Constitution book beside national flag, green nature behind */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={6}
          shot1={{
            image: 'ep20-article18/s6_book_flag_nature.jpg',
            startScale: 1.03,
            endScale: 1.12,
            startX: 0,
            endX: 0,
            startY: 8,
            endY: -10,
            objectPosition: 'center 46%',
          }}
          line1="পরের পর্ব:"
          line2="অনুচ্ছেদ ১৮ক"
          size1={128}
          size2={146}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 4.1, lines: ['তাই অনুচ্ছেদ আঠারো, সুস্থ শরীর', 'আর সুস্থ সমাজ, এটাই রাষ্ট্রের দায়িত্ব।'] },
            { startSec: 4.1, endSec: 9.58, lines: ['পরের পর্বে অনুচ্ছেদ আঠারো-ক,', 'পরিবেশ রক্ষা।'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail using ONLY visuals from this video
export const ConstitutionEp20Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#051811',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Visual 1 from this video: Healthy Bangladeshi family in a bright morning park */}
      <Img
        src={staticFile('ep20-article18/s1_healthy_family_park.jpg')}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 58%',
          transform: 'scale(1.06) translateY(-96px)',
          filter: 'brightness(1.06) contrast(1.07) saturate(1.09)',
        }}
      />

      {/* Rich lower emerald wash & subtle top badge scrim */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 22, 15, 0.50) 0%, rgba(5, 22, 15, 0.0) 15%, rgba(5, 22, 15, 0.0) 64%, rgba(5, 22, 15, 0.84) 80%, rgba(4, 16, 11, 0.98) 93%, rgba(4, 16, 11, 1.0) 100%)',
        }}
      />

      {/* Visual 2 from this video: Extracted gold-embossed Constitution book ('অনুচ্ছেদ ১৮') glowing in sunlit upper canopy above the family */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 235,
          transform: 'translateX(-50%)',
          width: 540,
          height: 540,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 232, 148, 0.62) 0%, rgba(255, 232, 148, 0) 68%)',
        }}
      />
      <Img
        src={staticFile('ep20-article18/book_sprite.png')}
        style={{
          position: 'absolute',
          left: '50%',
          top: 258,
          transform: 'translateX(-50%)',
          width: 470,
          height: 'auto',
          filter: 'drop-shadow(0 22px 34px rgba(0,0,0,0.68))',
        }}
      />

      {/* Top Small Badge: "৬০ সেকেন্ডে সংবিধান | অনুচ্ছেদ ১৮" */}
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
            ৬০ সেকেন্ডে সংবিধান  |  অনুচ্ছেদ ১৮
          </span>
        </div>
      </div>

      {/* Big Bold Bangla Headline at Bottom: "সুস্থ সমাজের কথা" */}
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
          সুস্থ সমাজের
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
          কথা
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
