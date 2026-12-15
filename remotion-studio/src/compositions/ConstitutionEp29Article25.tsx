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
  line2?: string;
  size1: number;
  size2?: number;
  accentFirst?: boolean;
}> = ({ line1, line2, size1, size2 = 156, accentFirst = false }) => {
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
  const barW = interpolate(headSpring, [0, 1], [0, line2 ? 400 : 480]);

  const c1 = accentFirst ? '#FFE036' : '#FFFFFF';
  const c2 = accentFirst ? '#FFFFFF' : '#FFE036';

  return (
    <div
      style={{
        position: 'absolute',
        top: 80,
        left: 32,
        right: 32,
        minHeight: 344,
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
          lineHeight: 1.08,
          color: c1,
          WebkitTextStroke: line2 ? '11px #05160F' : '13px #05160F',
          paintOrder: 'stroke fill',
          textShadow: '0 10px 26px rgba(0, 0, 0, 0.86)',
        }}
      >
        {line1}
      </div>
      {line2 && (
        <div
          style={{
            fontSize: size2,
            fontWeight: 700,
            lineHeight: 1.08,
            color: c2,
            WebkitTextStroke: '12px #05160F',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 28px rgba(0, 0, 0, 0.88)',
            marginTop: 4,
          }}
        >
          {line2}
        </div>
      )}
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
    interpolate(sec, [activeSub.startSec, activeSub.startSec + 0.16], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(sec, [activeSub.endSec - 0.14, activeSub.endSec], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  if (subFade <= 0.02) return null;

  const subSlideY = interpolate(sec, [activeSub.startSec, activeSub.startSec + 0.16], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 36,
        right: 36,
        bottom: 108,
        display: 'flex',
        justifyContent: 'center',
        opacity: subFade,
        transform: `translateY(${subSlideY}px)`,
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      <div
        style={{
          background: 'linear-gradient(180deg, rgba(7, 36, 26, 0.92) 0%, rgba(4, 22, 16, 0.96) 100%)',
          border: '3px solid rgba(255, 226, 128, 0.85)',
          borderRadius: 28,
          padding: '22px 40px',
          maxWidth: 1000,
          textAlign: 'center',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.56)',
        }}
      >
        {activeSub.lines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontSize: 45,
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
  line2?: string;
  size1: number;
  size2?: number;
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

// Perspective-warped gold-foil Bangla Constitution book cover ("বাংলাদেশের সংবিধান · অনুচ্ছেদ ২৫")
export const ConstitutionEp29BookEmbossed: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610', fontFamily: "'Hind Siliguri', sans-serif" }}>
      <Img
        src={staticFile('ep29-article25/s1_book_base.jpg')}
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
            অনুচ্ছেদ ২৫
          </span>
        </div>
        <div style={{ fontSize: 28, color: '#F2D680', letterSpacing: 18, marginTop: 42 }}>★ ★ ★</div>
      </div>
    </AbsoluteFill>
  );
};

export const ConstitutionEp29Article25: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#051610' }}>
      <Audio src={staticFile('ep29-article25/audio_mix_60s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — World map with flags of many countries -> Constitution book at the end */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={1}
          shot1={{
            image: 'ep29-article25/s1_world_map_flags.jpg',
            startScale: 1.03,
            endScale: 1.11,
            startX: 0,
            endX: -8,
            startY: -12,
            endY: -28,
            objectPosition: 'center 52%',
          }}
          shot2={{
            image: 'ep29-article25/s1_book_embossed.jpg',
            startScale: 1.02,
            endScale: 1.11,
            startX: 0,
            endX: 8,
            startY: 0,
            endY: -8,
          }}
          dissolveStartSec={5.35}
          dissolveEndSec={6.2}
          line1="অন্য দেশে"
          line2="নাক গলালে?"
          size1={150}
          size2={160}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 2.4, lines: ['অন্য দেশের ব্যাপারে নাক গলালে কী হবে?'] },
            {
              startSec: 2.4,
              endSec: 7.1,
              lines: ['অনুচ্ছেদ চব্বিশের পর এবার অনুচ্ছেদ পঁচিশ,', 'আন্তর্জাতিক শান্তি।'],
            },
            { startSec: 7.1, endSec: 9.59, lines: ['আজকের পর্বে সহজ করে জেনে নিই।'] },
          ]}
        />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Two national flags side by side with equal dignity, a handshake */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={2}
          shot1={{
            image: 'ep29-article25/s2_equal_flags_handshake.jpg',
            startScale: 1.03,
            endScale: 1.12,
            startX: 0,
            endX: -6,
            startY: -16,
            endY: -34,
            objectPosition: 'center 48%',
          }}
          line1="সার্বভৌমত্বে"
          line2="শ্রদ্ধা"
          size1={146}
          size2={176}
          accentFirst
          subtitles={[
            {
              startSec: 0.0,
              endSec: 5.1,
              lines: ['অনুচ্ছেদ পঁচিশ বলছে, সব দেশের', 'সার্বভৌমত্ব আর সমতাকে শ্রদ্ধা,'],
            },
            { startSec: 5.1, endSec: 7.35, lines: ['অন্যের ভেতরের ব্যাপারে হস্তক্ষেপ নয়।'] },
            { startSec: 7.35, endSec: 9.59, lines: ['এটাই আমাদের পররাষ্ট্রনীতির ভিত্তি।'] },
          ]}
        />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — A negotiation table and a white dove of peace */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={3}
          shot1={{
            image: 'ep29-article25/s3_negotiation_table.jpg',
            startScale: 1.06,
            endScale: 1.13,
            startX: -6,
            endX: 8,
            startY: -38,
            endY: -56,
            objectPosition: 'center 62%',
          }}
          shot2={{
            image: 'ep29-article25/s3_white_dove_peace.jpg',
            startScale: 1.02,
            endScale: 1.12,
            startX: 8,
            endX: -8,
            startY: 6,
            endY: -14,
            objectPosition: 'center 48%',
          }}
          dissolveStartSec={4.5}
          dissolveEndSec={5.3}
          line1="যুদ্ধ নয়,"
          line2="শান্তি"
          size1={154}
          size2={178}
          accentFirst={false}
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['বিরোধ হলে যুদ্ধ নয়, শান্তিপূর্ণ সমাধান।'] },
            {
              startSec: 3.4,
              endSec: 7.0,
              lines: ['আর জাতিসংঘের সনদ আর', 'আন্তর্জাতিক আইন মেনে চলা।'],
            },
            { startSec: 7.0, endSec: 9.59, lines: ['এটা আমাদের সবার দায়িত্ব, মনে রেখো।'] },
          ]}
        />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Weapons being laid down under a calm sky */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={4}
          shot1={{
            image: 'ep29-article25/s4_disarmament_calm_sky.jpg',
            startScale: 1.11,
            endScale: 1.19,
            startX: 6,
            endX: -8,
            startY: -82,
            endY: -108,
            objectPosition: 'center 72%',
          }}
          line1="নিরস্ত্রীকরণ"
          size1={182}
          accentFirst
          subtitles={[
            { startSec: 0.0, endSec: 2.85, lines: ['রাষ্ট্র চেষ্টা করবে শক্তি প্রয়োগ বন্ধে,'] },
            { startSec: 2.85, endSec: 6.0, lines: ['আর সব দেশের অস্ত্র কমাতে, নিরস্ত্রীকরণে।'] },
            {
              startSec: 6.0,
              endSec: 9.59,
              lines: ['শান্তিই এখানে সবচেয়ে বড় কথা,', 'মনে রেখো সবাই।'],
            },
          ]}
        />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — People of many nations standing under an open sky */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={5}
          shot1={{
            image: 'ep29-article25/s5_people_many_nations.jpg',
            startScale: 1.04,
            endScale: 1.12,
            startX: -6,
            endX: 8,
            startY: -22,
            endY: -40,
            objectPosition: 'center 55%',
          }}
          line1="নিজের পথ"
          line2="নিজে"
          size1={154}
          size2={178}
          accentFirst={false}
          subtitles={[
            {
              startSec: 0.0,
              endSec: 3.4,
              lines: ['প্রতিটা জাতির অধিকার আছে', 'নিজের পথ নিজে বেছে নেওয়ার,'],
            },
            { startSec: 3.4, endSec: 5.15, lines: ['নিজের ভবিষ্যৎ নিজে গড়ার।'] },
            {
              startSec: 5.15,
              endSec: 9.6,
              lines: ['আর নিপীড়িত মানুষের ন্যায়ের লড়াইয়ে', 'পাশে থাকবে বাংলাদেশ, সবসময়।'],
            },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — The Constitution book beside the national flag and a world map */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <StandardScene
          sceneId={6}
          shot1={{
            image: 'ep29-article25/s6_book_flag_worldmap.jpg',
            startScale: 1.03,
            endScale: 1.12,
            startX: 0,
            endX: 0,
            startY: -12,
            endY: -30,
            objectPosition: 'center 52%',
          }}
          line1="পরের পর্ব:"
          line2="অনুচ্ছেদ ২৬"
          size1={138}
          size2={160}
          accentFirst={false}
          subtitles={[
            {
              startSec: 0.0,
              endSec: 4.45,
              lines: ['তাই অনুচ্ছেদ পঁচিশ, সবার সঙ্গে বন্ধুত্ব,', 'কারও সঙ্গে শত্রুতা নয়।'],
            },
            {
              startSec: 4.45,
              endSec: 7.85,
              lines: ['পরের পর্বে অনুচ্ছেদ ছাব্বিশ,', 'মৌলিক অধিকার।'],
            },
            { startSec: 7.85, endSec: 9.6, lines: ['সঙ্গে থাকো, দেখা হবে।'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail using ONLY visuals from this video
export const ConstitutionEp29Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#051811',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Visual 1 from this video (Scene 1): AI-generated world map with flags of many countries */}
      <Img
        src={staticFile('ep29-article25/s1_world_map_flags.jpg')}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 58%',
          transform: 'scale(1.06) translateY(36px)',
          filter: 'brightness(1.04) contrast(1.08) saturate(1.12)',
        }}
      />

      {/* Rich lower emerald wash & subtle top badge scrim for contrast */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 22, 15, 0.54) 0%, rgba(5, 22, 15, 0.14) 16%, rgba(5, 22, 15, 0.06) 58%, rgba(5, 22, 15, 0.84) 78%, rgba(4, 16, 11, 0.98) 92%, rgba(4, 16, 11, 1.0) 100%)',
        }}
      />

      {/* Soft warm golden halo behind the Constitution book and white dove */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 150,
          width: 1080,
          height: 760,
          background:
            'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(255, 238, 174, 0.52) 0%, rgba(255, 234, 158, 0.18) 52%, rgba(255, 232, 148, 0) 82%)',
        }}
      />

      {/* Visual 2 from this video (Scene 1): Extracted gold-embossed Constitution book ('অনুচ্ছেদ ২৫') */}
      <Img
        src={staticFile('ep29-article25/book_sprite.png')}
        style={{
          position: 'absolute',
          left: 62,
          top: 292,
          width: 465,
          height: 'auto',
          filter: 'drop-shadow(0 24px 34px rgba(0,0,0,0.72))',
        }}
      />

      {/* Visual 3 from this video (Scene 3): Extracted white dove of peace soaring beside the book */}
      <Img
        src={staticFile('ep29-article25/dove_sprite.png')}
        style={{
          position: 'absolute',
          right: 26,
          top: 232,
          width: 560,
          height: 'auto',
          filter:
            'brightness(1.04) contrast(1.04) drop-shadow(0 18px 26px rgba(0, 18, 12, 0.52)) drop-shadow(0 0 18px rgba(255, 250, 225, 0.55))',
        }}
      />

      {/* Top Small Badge: "৬০ সেকেন্ডে সংবিধান | অনুচ্ছেদ ২৫" */}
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
            ৬০ সেকেন্ডে সংবিধান  |  অনুচ্ছেদ ২৫
          </span>
        </div>
      </div>

      {/* Big Bold Bangla Headline at Bottom: "অন্য দেশে নাক গলালে?" */}
      <div
        style={{
          position: 'absolute',
          left: 32,
          right: 32,
          bottom: 104,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 136,
            fontWeight: 700,
            lineHeight: 1.06,
            color: '#FFFFFF',
            WebkitTextStroke: '14px #05120C',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 26px rgba(0,0,0,0.88)',
          }}
        >
          অন্য দেশে
        </div>
        <div
          style={{
            fontSize: 162,
            fontWeight: 700,
            lineHeight: 1.04,
            color: '#FFE034',
            WebkitTextStroke: '16px #05120C',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 30px rgba(0,0,0,0.92)',
            marginTop: 6,
          }}
        >
          নাক গলালে?
        </div>
        <div
          style={{
            width: 480,
            height: 10,
            borderRadius: 999,
            backgroundColor: '#FFDC4E',
            marginTop: 30,
            boxShadow: '0 6px 18px rgba(0,0,0,0.6)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
