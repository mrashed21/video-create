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
          objectPosition: shot.objectPosition ?? 'center center',
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          filter: shot.filter ?? 'brightness(1.05) contrast(1.08) saturate(1.14)',
        }}
      />
    </AbsoluteFill>
  );
};

const HeadlineBlock: React.FC<{
  line1: string;
  line2?: string;
  size1: number;
  size2?: number;
  accentFirst?: boolean;
  instant?: boolean;
}> = ({ line1, line2, size1, size2 = 144, accentFirst = false, instant = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headSpring = instant
    ? 1
    : spring({ frame, fps, config: { damping: 18, stiffness: 135, mass: 0.8 } });
  const headY = instant ? 0 : interpolate(headSpring, [0, 1], [-30, 0]);
  const headOpacity = instant
    ? 1
    : interpolate(frame, [0, 9], [0.2, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const barW = instant ? 440 : interpolate(headSpring, [0, 1], [0, 410]);

  const c1 = accentFirst ? '#FFE036' : '#FFFFFF';
  const c2 = accentFirst ? '#FFFFFF' : '#FFE036';

  return (
    <div
      style={{
        position: 'absolute',
        top: 76,
        left: 34,
        right: 34,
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
          lineHeight: 1.08,
          color: c1,
          WebkitTextStroke: '11px #061012',
          paintOrder: 'stroke fill',
          textShadow: '0 10px 26px rgba(0, 0, 0, 0.88)',
        }}
      >
        {line1}
      </div>
      {line2 && (
        <div
          style={{
            fontSize: size2,
            fontWeight: 700,
            lineHeight: 1.07,
            color: c2,
            WebkitTextStroke: '11px #061012',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 28px rgba(0, 0, 0, 0.90)',
            marginTop: 6,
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
          background: instant
            ? 'linear-gradient(90deg, #E2263C, #FFE036, #009664)'
            : '#FFE036',
          border: '2px solid rgba(6, 16, 18, 0.9)',
          marginTop: 22,
          boxShadow: '0 6px 18px rgba(0,0,0,0.55)',
        }}
      />
    </div>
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
          background: 'linear-gradient(180deg, rgba(6, 30, 20, 0.91) 0%, rgba(4, 18, 12, 0.96) 100%)',
          border: '3px solid rgba(255, 224, 118, 0.86)',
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

const ProgressStrip: React.FC<{ sceneId: number }> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const pct = ((sceneId - 1 + frame / SCENE_FRAMES) / 12) * 100;
  return (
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
          width: `${pct}%`,
          background: 'linear-gradient(90deg, #009664, #FFE036, #E2263C)',
        }}
      />
    </div>
  );
};

const DocScrim: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'linear-gradient(180deg, rgba(4, 18, 14, 0.78) 0%, rgba(4, 18, 14, 0.34) 24%, rgba(4, 18, 14, 0.0) 38%, rgba(4, 18, 14, 0.0) 66%, rgba(4, 16, 12, 0.70) 84%, rgba(4, 14, 10, 0.90) 100%)',
    }}
  />
);

// Scene 1 (0:00-0:10) — 3D Earth Zoom -> Bangladesh -> Gazipur -> Tiger & Lion in Open Forest
const Scene1SafariHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const flashAlpha =
    sec >= 2.64 && sec <= 3.16
      ? sec < 2.84
        ? interpolate(sec, [2.64, 2.84], [0, 0.92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : interpolate(sec, [2.84, 3.16], [0.92, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;

  const p1 = interpolate(sec, [2.82, 6.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [6.0, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [6.0, 6.8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const bdPill = interpolate(sec, [0.35, 0.65, 1.35, 1.55], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const parkPill = interpolate(sec, [1.55, 1.85, 2.65, 2.82], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const seriesOp = interpolate(sec, [3.05, 3.45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endFade = interpolate(frame, [SCENE_FRAMES - 8, SCENE_FRAMES], [1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14', opacity: endFade, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {sec < 2.95 && (
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('safari-ep08/scene1_earth_zoom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      {sec >= 2.82 && (
        <>
          {renderShot(
            {
              image: 'safari-ep08/bengal_tiger.jpg',
              startScale: 1.03,
              endScale: 1.14,
              startX: -10,
              endX: 10,
              startY: 0,
              endY: -6,
              filter: 'brightness(1.06) contrast(1.10) saturate(1.16)',
            },
            p1,
            1,
          )}
          {blend > 0.005 &&
            renderShot(
              {
                image: 'safari-ep08/lion_gazipur.jpg',
                startScale: 1.05,
                endScale: 1.15,
                startX: 0,
                endX: -10,
                startY: 0,
                endY: -6,
                objectPosition: '42% 40%',
                filter: 'brightness(1.05) contrast(1.10) saturate(1.16)',
              },
              p2,
              blend,
            )}
        </>
      )}

      <DocScrim />

      {bdPill > 0.02 && (
        <div style={{ position: 'absolute', top: 1095, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: bdPill }}>
          <div style={{ background: 'linear-gradient(180deg, #E2263C, #A81226)', border: '3px solid #FFE07A', borderRadius: 999, padding: '10px 38px', boxShadow: '0 10px 26px rgba(0,0,0,0.65)' }}>
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশ</span>
          </div>
        </div>
      )}
      {parkPill > 0.02 && (
        <div style={{ position: 'absolute', top: 1050, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: parkPill }}>
          <div style={{ background: 'linear-gradient(180deg, #008A5A, #00583A)', border: '3px solid #FFE07A', borderRadius: 999, padding: '12px 42px', boxShadow: '0 12px 30px rgba(0,0,0,0.7)' }}>
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>গাজীপুর  •  সাফারি পার্ক</span>
          </div>
        </div>
      )}
      {seriesOp > 0.02 && (
        <div style={{ position: 'absolute', top: 454, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: seriesOp }}>
          <div style={{ background: 'rgba(6, 26, 18, 0.88)', border: '3px solid rgba(255, 224, 118, 0.9)', borderRadius: 999, padding: '10px 36px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশের ৬৪ জেলা  •  গাজীপুর</span>
          </div>
        </div>
      )}

      {flashAlpha > 0.01 && <AbsoluteFill style={{ backgroundColor: '#FCFBF8', opacity: flashAlpha }} />}

      <HeadlineBlock line1="বাসের জানালায়" line2="বাঘ!" size1={134} size2={166} accentFirst instant />

      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.0, lines: ['ঢাকার কাছে এমন এক বন আছে,', 'যেখানে বাসের জানালা দিয়ে বাঘ, সিংহ দেখা যায়!'] },
          { startSec: 4.0, endSec: 7.2, lines: ['খাঁচা নেই, প্রাণীরা ঘোরে খোলা বনে!'] },
          { startSec: 7.2, endSec: 9.6, lines: ['চলুন, ঘুরে দেখি।'] },
        ]}
      />
      <ProgressStrip sceneId={1} />
    </AbsoluteFill>
  );
};

// Scene 2 (0:10-0:20) — অবস্থান (GeoJSON Dhaka-Gazipur Route -> Sreepur Safari Park)
const Scene2Location: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.3, 5.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.3, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pinSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });
  const pinFadeOut = interpolate(sec, [4.1, 4.7], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A2648', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'safari-ep08/map_dhaka_gazipur_split.jpg', startScale: 1.0, endScale: 1.18, startX: 0, endX: 0, startY: 10, endY: -18 }, p1, 1)}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'safari-ep08/safari_cat_3.jpg',
            startScale: 1.04,
            endScale: 1.16,
            startX: -10,
            endX: 10,
            startY: 0,
            endY: -8,
            filter: 'brightness(1.06) contrast(1.10) saturate(1.16)',
          },
          p2,
          blend,
        )}
      <DocScrim />

      {pinFadeOut > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: 48,
            right: 48,
            top: 630,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            opacity: interpolate(pinSpring, [0, 1], [0, 1]) * pinFadeOut,
            transform: `scale(${interpolate(pinSpring, [0, 1], [0.85, 1])})`,
          }}
        >
          <div style={{ background: 'linear-gradient(180deg, #009664, #006442)', border: '4px solid #FFE07A', borderRadius: 999, padding: '14px 44px', boxShadow: '0 12px 30px rgba(0,0,0,0.62)' }}>
            <span style={{ fontSize: 42, fontWeight: 700, color: '#FFFFFF' }}>★ গাজীপুর সাফারি পার্ক (শ্রীপুর)</span>
          </div>
          <div style={{ width: 6, height: 42, backgroundColor: '#FFE07A', borderRadius: 999 }} />
          <div style={{ background: 'rgba(8, 22, 28, 0.92)', border: '3px solid #FFE036', borderRadius: 999, padding: '10px 34px', boxShadow: '0 10px 24px rgba(0,0,0,0.55)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFE036' }}>ঢাকা থেকে প্রায় ৪০ কিমি উত্তরে</span>
          </div>
          <div style={{ width: 6, height: 42, backgroundColor: '#FFE07A', borderRadius: 999 }} />
          <div style={{ background: 'linear-gradient(180deg, #1E7AD2, #124C8C)', border: '3px solid #E2F1FF', borderRadius: 999, padding: '12px 42px', boxShadow: '0 10px 24px rgba(0,0,0,0.55)' }}>
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>ঢাকা শহর</span>
          </div>
        </div>
      )}

      <HeadlineBlock line1="সাফারি পার্ক" line2="শ্রীপুর, গাজীপুর" size1={134} size2={122} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.0, lines: ['গাজীপুরের শ্রীপুরে, ঢাকা থেকে প্রায়', 'চল্লিশ কিলোমিটার উত্তরে এই সাফারি পার্ক।'] },
          { startSec: 4.0, endSec: 9.6, lines: ['শালবনের ভেতর গড়ে ওঠা', 'বিশাল এক প্রাণীর রাজ্য।'] },
        ]}
      />
      <ProgressStrip sceneId={2} />
    </AbsoluteFill>
  );
};

// Scene 4 (0:30-0:40) — উদ্বোধন (৩১ অক্টোবর ২০১৩ Milestone Card)
const Scene4Opening2013: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.6, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.6, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 115 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#071812', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'safari-ep08/safari_cat_9.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -8 }, p1, 1)}
      {blend > 0.005 &&
        renderShot({ image: 'safari-ep08/bhawal_sal.jpg', startScale: 1.04, endScale: 1.14, startX: 10, endX: -10, startY: 0, endY: -6 }, p2, blend)}
      <DocScrim />

      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 675,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.82, 1])})`,
        }}
      >
        <div
          style={{
            width: 880,
            background: 'linear-gradient(180deg, rgba(10, 30, 22, 0.94) 0%, rgba(6, 18, 14, 0.97) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 34,
            overflow: 'hidden',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.72)',
            textAlign: 'center',
          }}
        >
          <div style={{ background: 'linear-gradient(90deg, #007A50, #C81D34)', padding: '20px 32px', fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>
            আনুষ্ঠানিক উদ্বোধন
          </div>
          <div style={{ padding: '36px 34px 40px' }}>
            <div style={{ fontSize: 102, fontWeight: 700, color: '#FFE036', lineHeight: 1.08 }}>৩১ অক্টোবর ২০১৩</div>
            <div style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF', marginTop: 18 }}>
              থাইল্যান্ডের সাফারি ওয়ার্ল্ডের আদলে নির্মিত
            </div>
            <div style={{ display: 'inline-block', marginTop: 22, background: 'rgba(0, 150, 100, 0.28)', border: '2.5px solid #4ADE80', borderRadius: 999, padding: '9px 32px', fontSize: 34, fontWeight: 700, color: '#86EFAC' }}>
              পরিচালনায়: বাংলাদেশ বন বিভাগ
            </div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="২০১৩ সালে" line2="উদ্বোধন" size1={142} size2={152} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['দুই হাজার তেরো সালের একত্রিশে অক্টোবর', 'পার্কটি উদ্বোধন হয়।'] },
          { startSec: 3.8, endSec: 7.0, lines: ['থাইল্যান্ডের সাফারি ওয়ার্ল্ডের আদলে', 'বানানো এই পার্ক।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['বন বিভাগ এটি পরিচালনা করে।'] },
        ]}
      />
      <ProgressStrip sceneId={4} />
    </AbsoluteFill>
  );
};

// Scene 5 (0:40-0:50) — পাঁচটা অংশ (5-Zone Animated Breakdown over Real Aerial Safari View)
const Scene5FiveZones: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.6, 5.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.6, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const zones = [
    { num: '১', name: 'কোর সাফারি (১,৩৩৫ একর)', delay: 14, color: '#E2263C' },
    { num: '২', name: 'সাফারি কিংডম', delay: 34, color: '#009664' },
    { num: '৩', name: 'জীববৈচিত্র্য পার্ক', delay: 54, color: '#D97706' },
    { num: '৪', name: 'এশিয়ান সাফারি', delay: 74, color: '#2563EB' },
    { num: '৫', name: 'স্কয়ার ও শিশু পার্ক', delay: 94, color: '#9333EA' },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#061610', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'safari-ep08/aerial_safari.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -8 }, p1, 1)}
      {blend > 0.005 &&
        renderShot({ image: 'safari-ep08/safari_cat_1.jpg', startScale: 1.05, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -6 }, p2, blend)}
      <DocScrim />

      <div
        style={{
          position: 'absolute',
          left: 74,
          right: 74,
          top: 525,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {zones.map((z) => {
          const sp = spring({ frame: Math.max(0, frame - z.delay), fps, config: { damping: 14, stiffness: 135 } });
          const tx = interpolate(sp, [0, 1], [-45, 0]);
          const op = interpolate(sp, [0, 1], [0, 1]);
          return (
            <div
              key={z.num}
              style={{
                background: 'rgba(6, 22, 16, 0.91)',
                border: `3.5px solid ${z.color}`,
                borderRadius: 24,
                padding: '16px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.62)',
                opacity: op,
                transform: `translateX(${tx}px)`,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: '50%',
                  backgroundColor: z.color,
                  border: '3px solid #FFE07A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 34,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  flexShrink: 0,
                }}
              >
                {z.num}
              </div>
              <div style={{ fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>{z.name}</div>
            </div>
          );
        })}
      </div>

      <HeadlineBlock line1="পাঁচটা" line2="অংশ" size1={154} size2={162} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.4, lines: ['পার্কটা পাঁচটা অংশে ভাগ করা,'] },
          { startSec: 3.4, endSec: 7.2, lines: ['কোর সাফারি, সাফারি কিংডম,', 'জীববৈচিত্র্য পার্কসহ আরও অংশ।'] },
          { startSec: 7.2, endSec: 9.6, lines: ['প্রতিটা অংশের আলাদা মজা।'] },
        ]}
      />
      <ProgressStrip sceneId={5} />
    </AbsoluteFill>
  );
};

// Scene 8 (1:10-1:20) — অন্য প্রাণী (Elephant 105 acres -> Black Bear -> Hippo -> Gaur -> Spotted Deer)
const Scene8OtherAnimals: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const shots: Array<{ start: number; end: number; spec: ShotSpec; label: string }> = [
    {
      start: 0.0,
      end: 2.1,
      label: 'হাতির এলাকা: ১০৫ একর',
      spec: { image: 'safari-ep08/asian_elephant.jpg', startScale: 1.03, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -4 },
    },
    {
      start: 2.1,
      end: 4.0,
      label: 'কালো ভাল্লুক',
      spec: { image: 'safari-ep08/black_bear.jpg', startScale: 1.04, endScale: 1.14, startX: 0, endX: 0, startY: 0, endY: -8, objectPosition: 'center 25%' },
    },
    {
      start: 4.0,
      end: 6.0,
      label: 'জলহস্তী',
      spec: { image: 'safari-ep08/hippo.jpg', startScale: 1.03, endScale: 1.13, startX: 8, endX: -8, startY: 0, endY: -4 },
    },
    {
      start: 6.0,
      end: 8.0,
      label: 'গয়াল',
      spec: { image: 'safari-ep08/gaur.jpg', startScale: 1.04, endScale: 1.14, startX: -8, endX: 8, startY: 0, endY: -4 },
    },
    {
      start: 8.0,
      end: 10.0,
      label: 'নানা প্রজাতির হরিণ',
      spec: { image: 'safari-ep08/spotted_deer.jpg', startScale: 1.03, endScale: 1.13, startX: 0, endX: 0, startY: 4, endY: -8, objectPosition: 'center 30%' },
    },
  ];

  const activeLabel = shots.find((s) => sec >= s.start && sec < s.end)?.label ?? shots[shots.length - 1].label;

  return (
    <AbsoluteFill style={{ backgroundColor: '#071410', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {shots.map((sh, i) => {
        const blendIn =
          i === 0
            ? 1
            : interpolate(sec, [sh.start - 0.35, sh.start + 0.35], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.inOut(Easing.sin),
              });
        if (blendIn <= 0.005) return null;
        const prog = interpolate(sec, [Math.max(0, sh.start - 0.35), Math.min(10, sh.end + 0.35)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return <React.Fragment key={i}>{renderShot(sh.spec, prog, blendIn)}</React.Fragment>;
      })}
      <DocScrim />

      <div style={{ position: 'absolute', left: 48, right: 48, top: 458, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            background: 'rgba(6, 26, 18, 0.90)',
            border: '3px solid #FFE036',
            borderRadius: 999,
            padding: '12px 40px',
            boxShadow: '0 10px 26px rgba(0, 0, 0, 0.58)',
          }}
        >
          <span style={{ fontSize: 38, fontWeight: 700, color: '#FFE036' }}>{activeLabel}</span>
        </div>
      </div>

      <HeadlineBlock line1="হাতি, ভাল্লুক," line2="হরিণ" size1={132} size2={156} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.0, lines: ['হাতির জন্য একশো পাঁচ একর, আরও আছে', 'ভাল্লুক, জলহস্তী, গয়াল আর নানা প্রজাতির হরিণ।'] },
          { startSec: 4.0, endSec: 7.2, lines: ['প্রাণীরা থাকে প্রাকৃতিক পরিবেশে।'] },
          { startSec: 7.2, endSec: 9.6, lines: ['খোলা বনে তাদের রাজত্ব।'] },
        ]}
      />
      <ProgressStrip sceneId={8} />
    </AbsoluteFill>
  );
};

// Scene 10 (1:30-1:40) — চিড়িয়াখানা বনাম সাফারি (Contrast Card over Safari Bus & Tiger)
const Scene10ZooVsSafari: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.5, 5.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.5, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#061410', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'safari-ep08/safari_bus_2.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }, p1, 1)}
      {blend > 0.005 &&
        renderShot({ image: 'safari-ep08/bengal_tiger.jpg', startScale: 1.04, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -6 }, p2, blend)}
      <DocScrim />

      {/* Crisp Zoo vs Safari Contrast Card */}
      <div
        style={{
          position: 'absolute',
          left: 54,
          right: 54,
          top: 660,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.85, 1])})`,
        }}
      >
        <div
          style={{
            background: 'rgba(26, 16, 18, 0.92)',
            border: '3px solid rgba(252, 165, 165, 0.85)',
            borderRadius: 26,
            padding: '22px 34px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 14px 34px rgba(0,0,0,0.6)',
          }}
        >
          <span style={{ fontSize: 38, fontWeight: 700, color: '#FCA5A5' }}>চিড়িয়াখানা</span>
          <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>খাঁচায় থাকে প্রাণী</span>
        </div>
        <div
          style={{
            background: 'linear-gradient(90deg, rgba(0, 110, 72, 0.95), rgba(6, 36, 24, 0.96))',
            border: '4px solid #FFE036',
            borderRadius: 26,
            padding: '26px 34px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            textAlign: 'center',
            boxShadow: '0 18px 42px rgba(0,0,0,0.68)',
          }}
        >
          <span style={{ fontSize: 38, fontWeight: 700, color: '#FFE036' }}>সাফারি পার্ক (উল্টো অভিজ্ঞতা!)</span>
          <span style={{ fontSize: 44, fontWeight: 700, color: '#FFFFFF' }}>বাসের ভেতরে মানুষ, খোলা বনে বাঘ-সিংহ</span>
        </div>
      </div>

      <HeadlineBlock line1="খাঁচায় মানুষ," line2="বাইরে বাঘ!" size1={134} size2={148} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.2, lines: ['চিড়িয়াখানায় প্রাণী থাকে খাঁচায়, এখানে উল্টোটা,', 'মানুষ থাকে বাসের ভেতরে, প্রাণী ঘোরে বাইরে।'] },
          { startSec: 4.2, endSec: 7.4, lines: ['এই অভিজ্ঞতাই সাফারির আসল মজা।'] },
          { startSec: 7.4, endSec: 9.6, lines: ['একবার গেলে মনে থাকবে।'] },
        ]}
      />
      <ProgressStrip sceneId={10} />
    </AbsoluteFill>
  );
};

// Scene 11 (1:40-1:50) — নতুন নাম, মঙ্গলবার বন্ধ (Neutral Practical Visitor Advisory Card)
const Scene11TuesdayClosed: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.6, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.6, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A1412', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'safari-ep08/safari_cat_10.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }, p1, 1)}
      {blend > 0.005 &&
        renderShot({ image: 'safari-ep08/bhawal_road.jpg', startScale: 1.04, endScale: 1.14, startX: 10, endX: -10, startY: 0, endY: -6 }, p2, blend)}
      <DocScrim />

      <div
        style={{
          position: 'absolute',
          left: 58,
          right: 58,
          top: 665,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.84, 1])})`,
        }}
      >
        <div
          style={{
            width: 880,
            background: 'linear-gradient(180deg, rgba(16, 22, 26, 0.95) 0%, rgba(8, 12, 16, 0.97) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 34,
            overflow: 'hidden',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.72)',
            textAlign: 'center',
          }}
        >
          <div style={{ background: 'linear-gradient(90deg, #B91C1C, #E2263C)', padding: '20px 32px', fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>
            ভ্রমণের আগে জেনে নিন
          </div>
          <div style={{ padding: '36px 34px 40px' }}>
            <div style={{ fontSize: 96, fontWeight: 700, color: '#FFE036', lineHeight: 1.08 }}>প্রতি মঙ্গলবার বন্ধ</div>
            <div style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF', marginTop: 18 }}>
              ২০২৪ সালে নতুন নামে পুনরায় চালু: গাজীপুর সাফারি পার্ক
            </div>
            <div style={{ display: 'inline-block', marginTop: 22, background: 'rgba(226, 38, 60, 0.25)', border: '2.5px solid #FCA5A5', borderRadius: 999, padding: '9px 32px', fontSize: 34, fontWeight: 700, color: '#FECACA' }}>
              সাপ্তাহিক ছুটি: মঙ্গলবার
            </div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="মঙ্গলবার" line2="বন্ধ" size1={146} size2={166} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.0, lines: ['দুই হাজার চব্বিশ সালে নতুন নামে', 'আবার খুলেছে গাজীপুর সাফারি পার্ক।'] },
          { startSec: 4.0, endSec: 7.4, lines: ['মনে রাখবেন, প্রতি মঙ্গলবার', 'পার্ক বন্ধ থাকে।'] },
          { startSec: 7.4, endSec: 9.6, lines: ['সেদিন গেলে ফিরতে হবে।'] },
        ]}
      />
      <ProgressStrip sceneId={11} />
    </AbsoluteFill>
  );
};

// Reusable Documentary Photo Scene (1 to 4-shot smooth dissolve + optional stat pill + Scene 12 Bangla Comment CTA)
const PhotoDocScene: React.FC<{
  sceneId: number;
  shot1: ShotSpec;
  shot2?: ShotSpec;
  shot3?: ShotSpec;
  shot4?: ShotSpec;
  line1: string;
  line2?: string;
  size1: number;
  size2?: number;
  accentFirst?: boolean;
  subtitles: SubtitleBeat[];
  statPill?: string;
  showCommentCard?: boolean;
}> = ({
  sceneId,
  shot1,
  shot2,
  shot3,
  shot4,
  line1,
  line2,
  size1,
  size2,
  accentFirst,
  subtitles,
  statPill,
  showCommentCard,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(
    frame,
    [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES],
    [0, 1, 1, sceneId === 12 ? 1 : 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const shots = [shot1, shot2, shot3, shot4].filter((x): x is ShotSpec => Boolean(x));
  const segLen = 10.0 / shots.length;

  const commentSpring = showCommentCard
    ? spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 15, stiffness: 120 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#061410', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {shots.map((sh, i) => {
        const tStart = i * segLen;
        const tEnd = (i + 1) * segLen;
        const blendIn =
          i === 0
            ? 1
            : interpolate(sec, [tStart - 0.4, tStart + 0.4], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.inOut(Easing.sin),
              });
        if (blendIn <= 0.005) return null;
        const prog = interpolate(sec, [Math.max(0, tStart - 0.4), Math.min(10, tEnd + 0.4)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return <React.Fragment key={i}>{renderShot(sh, prog, blendIn)}</React.Fragment>;
      })}

      <DocScrim />

      {statPill && (
        <div style={{ position: 'absolute', left: 38, right: 38, top: 458, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              background: 'rgba(6, 26, 18, 0.89)',
              border: '3px solid #FFE036',
              borderRadius: 999,
              padding: '12px 34px',
              boxShadow: '0 10px 26px rgba(0, 0, 0, 0.55)',
              textAlign: 'center',
            }}
          >
            <span style={{ fontSize: 33, fontWeight: 700, color: '#FFE036' }}>{statPill}</span>
          </div>
        </div>
      )}

      {/* Scene 12 Animated Bangla Comment CTA Box */}
      {showCommentCard && frame >= 115 && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            right: 52,
            bottom: 344,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(commentSpring, [0, 1], [0, 1]),
            transform: `scale(${interpolate(commentSpring, [0, 1], [0.86, 1])}) translateY(${interpolate(commentSpring, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 940,
              background: 'linear-gradient(180deg, rgba(10, 24, 20, 0.95) 0%, rgba(6, 14, 12, 0.97) 100%)',
              border: '4px solid #FFE036',
              borderRadius: 32,
              padding: '28px 34px',
              boxShadow: '0 18px 46px rgba(0,0,0,0.70)',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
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
                বাংলাদেশের ৬৪ জেলা  •  গাজীপুর
              </div>
            </div>
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.10)',
                border: '2px solid rgba(255,255,255,0.28)',
                borderRadius: 20,
                padding: '18px 24px',
                fontSize: 36,
                fontWeight: 700,
                color: '#FFFFFF',
                lineHeight: 1.35,
              }}
            >
              কমেন্টে লিখুন, গাজীপুরের কোন জায়গা আগে বিস্তারিত দেখতে চান?
            </div>
            <div style={{ display: 'flex', gap: 18, justifyContent: 'center' }}>
              <div
                style={{
                  flex: 1,
                  background: 'linear-gradient(180deg, #008A5A, #005B3C)',
                  border: '3px solid #4ADE80',
                  borderRadius: 18,
                  padding: '14px 20px',
                  textAlign: 'center',
                  fontSize: 34,
                  fontWeight: 700,
                  color: '#FFFFFF',
                }}
              >
                ১. ভাওয়াল রাজবাড়ি
              </div>
              <div
                style={{
                  flex: 1,
                  background: 'linear-gradient(180deg, #C81D34, #8E1022)',
                  border: '3px solid #FFE07A',
                  borderRadius: 18,
                  padding: '14px 20px',
                  textAlign: 'center',
                  fontSize: 34,
                  fontWeight: 700,
                  color: '#FFFFFF',
                }}
              >
                ২. নুহাশ পল্লী
              </div>
            </div>
          </div>
        </div>
      )}

      <HeadlineBlock line1={line1} line2={line2} size1={size1} size2={size2} accentFirst={accentFirst} />
      <SubtitleOverlay beats={subtitles} sec={sec} />
      <ProgressStrip sceneId={sceneId} />
    </AbsoluteFill>
  );
};

export const SafariPark120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14' }}>
      <Audio src={staticFile('safari-ep08/audio_mix_120s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — 3D Earth Zoom + Hook */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1SafariHook />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Location (Sreepur, Gazipur) */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <Scene2Location />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — Area (~3,800 acres) */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={3}
          shot1={{ image: 'safari-ep08/aerial_safari.jpg', startScale: 1.03, endScale: 1.15, startX: -12, endX: 12, startY: 0, endY: -8 }}
          shot2={{ image: 'safari-ep08/safari_cat_1.jpg', startScale: 1.04, endScale: 1.16, startX: 10, endX: -10, startY: 0, endY: -8 }}
          shot3={{ image: 'safari-ep08/sal_canopy.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 6, endY: -8 }}
          line1="প্রায় ৩,৮০০"
          line2="একর!"
          size1={138}
          size2={164}
          accentFirst
          statPill="দেশের সবচেয়ে বড় • এশিয়ার অন্যতম বৃহৎ সাফারি পার্ক"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['প্রায় তিন হাজার আটশো একর শালবন জুড়ে এই পার্ক,', 'এশিয়ার সবচেয়ে বড় সাফারি পার্কগুলোর একটা।'] },
            { startSec: 4.0, endSec: 9.6, lines: ['দেশের সবচেয়ে বড় সাফারি পার্ক এটাই।'] },
          ]}
        />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Opening (31 October 2013) */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <Scene4Opening2013 />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — Five Zones */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <Scene5FiveZones />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — Core Safari (Bus Only, 1,335 Acres) */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={6}
          shot1={{ image: 'safari-ep08/safari_bus_2.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'safari-ep08/bhawal_road.jpg', startScale: 1.04, endScale: 1.15, startX: 0, endX: 0, startY: 8, endY: -10 }}
          shot3={{ image: 'safari-ep08/safari_cat_1.jpg', startScale: 1.04, endScale: 1.14, startX: 10, endX: -10, startY: 0, endY: -6 }}
          line1="কোর সাফারি"
          line2="শুধু বাসে"
          size1={136}
          size2={148}
          accentFirst={false}
          statPill="১,৩৩৫ একর  •  হেঁটে নয়, শুধু পার্কের বাসে ভ্রমণ"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['সবচেয়ে বড় আকর্ষণ কোর সাফারি,', 'এক হাজার তিনশো পঁয়ত্রিশ একর।'] },
            { startSec: 3.6, endSec: 7.2, lines: ['এখানে হেঁটে ঢোকা যায় না,', 'শুধু পার্কের বাসে ঘুরতে হয়।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['বাসের ভেতর থেকে বন দেখা যায়।'] },
          ]}
        />
      </Sequence>

      {/* Scene 7: 1:00-1:10 — Tiger (20 acres) & Lion (21 acres) */}
      <Sequence from={1800} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={7}
          shot1={{ image: 'safari-ep08/bengal_tiger.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'safari-ep08/lion_gazipur.jpg', startScale: 1.04, endScale: 1.14, startX: 0, endX: -10, startY: 0, endY: -6, objectPosition: '42% 40%' }}
          shot3={{ image: 'safari-ep08/roaring_lion.jpg', startScale: 1.04, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -6 }}
          line1="বাঘের ২০"
          line2="একর!"
          size1={146}
          size2={166}
          accentFirst
          statPill="বাঘের এলাকা: ২০ একর  •  সিংহের এলাকা: ২১ একর"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['বাঘের জন্য আলাদা বিশ একর,', 'সিংহের জন্য একুশ একর জায়গা।'] },
            { startSec: 3.6, endSec: 7.0, lines: ['বাসের জানালা দিয়ে দেখা যায়,', 'বাঘ ঘুরছে খোলা বনে।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['সিংহের গর্জনও শোনা যেতে পারে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 8: 1:10-1:20 — Other Animals (Elephant, Bear, Hippo, Gaur, Deer) */}
      <Sequence from={2100} durationInFrames={SCENE_FRAMES}>
        <Scene8OtherAnimals />
      </Sequence>

      {/* Scene 9: 1:20-1:30 — Safari Kingdom (Walking Zone) */}
      <Sequence from={2400} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={9}
          shot1={{ image: 'safari-ep08/butterfly.jpg', startScale: 1.04, endScale: 1.14, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot2={{ image: 'safari-ep08/macaw_bird.jpg', startScale: 1.03, endScale: 1.13, startX: 8, endX: -8, startY: 0, endY: -4 }}
          shot3={{ image: 'safari-ep08/crocodile.jpg', startScale: 1.04, endScale: 1.14, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot4={{ image: 'safari-ep08/safari_cat_5.jpg', startScale: 1.04, endScale: 1.14, startX: 0, endX: 0, startY: 6, endY: -8, objectPosition: 'center 35%' }}
          line1="সাফারি"
          line2="কিংডম"
          size1={152}
          size2={156}
          accentFirst
          statPill="প্রজাপতি পার্ক • পাখির খাঁচা • কুমির পার্ক • ঝুলন্ত সেতু"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['সাফারি কিংডমে হেঁটে ঘোরা যায়, আছে প্রজাপতি পার্ক,', 'পাখির খাঁচা, কুমির পার্ক আর ঝুলন্ত সেতু।'] },
            { startSec: 4.0, endSec: 7.2, lines: ['শিশুদের জন্য আলাদা পার্কও আছে।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['পরিবার নিয়ে ঘোরার জায়গা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 10: 1:30-1:40 — Zoo vs Safari */}
      <Sequence from={2700} durationInFrames={SCENE_FRAMES}>
        <Scene10ZooVsSafari />
      </Sequence>

      {/* Scene 11: 1:40-1:50 — Reopened 2024 & Closed on Tuesday */}
      <Sequence from={3000} durationInFrames={SCENE_FRAMES}>
        <Scene11TuesdayClosed />
      </Sequence>

      {/* Scene 12: 1:50-2:00 — Golden Forest Lion + Bangla Comment CTA */}
      <Sequence from={3300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={12}
          shot1={{ image: 'safari-ep08/lion_gazipur.jpg', startScale: 1.03, endScale: 1.12, startX: 0, endX: -8, startY: 0, endY: -6, objectPosition: '42% 40%', filter: 'sepia(0.08) brightness(1.06) contrast(1.10) saturate(1.18)' }}
          shot2={{ image: 'safari-ep08/roaring_lion.jpg', startScale: 1.04, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot3={{ image: 'safari-ep08/sal_canopy.jpg', startScale: 1.03, endScale: 1.12, startX: 8, endX: -8, startY: 0, endY: -6 }}
          line1="কমেন্টে লিখুন,"
          line2="গাজীপুরে কী দেখতে চান?"
          size1={112}
          size2={94}
          accentFirst={false}
          showCommentCard
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['গাজীপুরের সাফারি পার্ক,', 'বাঘ-সিংহের খোলা রাজ্য!'] },
            { startSec: 3.6, endSec: 6.8, lines: ['কমেন্টে লিখুন, গাজীপুরের কোন জায়গা', 'আগে বিস্তারিত দেখতে চান,'] },
            { startSec: 6.8, endSec: 9.6, lines: ['রাজবাড়ি নাকি নুহাশ পল্লী?'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact Gazipur Safari Park THUMBNAIL SPECS
export const SafariParkThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#07140E',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark forest-green blurred backdrop derived from REAL Gazipur Safari Park lion photo */}
      <Img
        src={staticFile('safari-ep08/lion_gazipur.jpg')}
        style={{
          position: 'absolute',
          inset: -40,
          width: 'calc(100% + 80px)',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          filter: 'blur(34px) brightness(0.28) saturate(1.15)',
        }}
      />

      {/* Upper half: REAL Wikimedia Commons photo of Lion in Gazipur Safari Park, sharp and bright */}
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
          src={staticFile('safari-ep08/lion_gazipur.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '42% 38%',
            filter: 'brightness(1.04) contrast(1.10) saturate(1.15)',
          }}
        />
      </div>

      {/* Top badge scrim + rich lower readability wash */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 18, 12, 0.56) 0%, rgba(6, 18, 12, 0.0) 15%, rgba(6, 18, 12, 0.0) 44%, rgba(6, 18, 12, 0.72) 60%, rgba(5, 14, 10, 0.90) 100%)',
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
          background: 'radial-gradient(circle, rgba(255, 214, 78, 0.22) 0%, rgba(255, 214, 78, 0) 70%)',
        }}
      />

      {/* Top Red Rounded Badge: বাংলাদেশের ৬৪ জেলা | গাজীপুর */}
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
            padding: '16px 50px',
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
            বাংলাদেশের ৬৪ জেলা  |  গাজীপুর
          </span>
        </div>
      </div>

      {/* Main Hook Text: বাসের জানালায় (Yellow) / বাঘ, সিংহ! (White) + গাজীপুর সাফারি পার্ক + প্রায় ৩,৮০০ একর | মঙ্গলবার বন্ধ */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          right: 34,
          top: 970,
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
            lineHeight: 1.08,
            color: '#FFDA28',
            WebkitTextStroke: '15px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 26px rgba(0, 0, 0, 0.84)',
          }}
        >
          বাসের জানালায়
        </div>
        <div
          style={{
            fontSize: 162,
            fontWeight: 700,
            lineHeight: 1.05,
            color: '#FFFFFF',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 28px rgba(0, 0, 0, 0.88)',
            marginTop: 8,
          }}
        >
          বাঘ, সিংহ!
        </div>

        {/* Gold divider */}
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

        {/* White bold text: গাজীপুর সাফারি পার্ক */}
        <div
          style={{
            fontSize: 88,
            fontWeight: 700,
            lineHeight: 1.12,
            color: '#FFFFFF',
            WebkitTextStroke: '9px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 20px rgba(0, 0, 0, 0.78)',
          }}
        >
          গাজীপুর সাফারি পার্ক
        </div>

        {/* Smaller yellow text: প্রায় ৩,৮০০ একর | মঙ্গলবার বন্ধ */}
        <div
          style={{
            fontSize: 47,
            fontWeight: 700,
            lineHeight: 1.25,
            color: '#FFDC38',
            WebkitTextStroke: '5px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 14px rgba(0, 0, 0, 0.72)',
            marginTop: 16,
          }}
        >
          প্রায় ৩,৮০০ একর  |  মঙ্গলবার বন্ধ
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
