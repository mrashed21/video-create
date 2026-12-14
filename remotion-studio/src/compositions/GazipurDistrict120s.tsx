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

// Exact coordinates on map_gazipur_upazilas.jpg computed from official bd_districts.geojson
const UPAZILAS: Array<{ name: string; x: number; y: number; delaySec: number; color: string }> = [
  { name: '১. গাজীপুর সদর', x: 519, y: 1121, delaySec: 0.7, color: '#E2263C' },
  { name: '২. কালিয়াকৈর', x: 291, y: 1023, delaySec: 1.9, color: '#009664' },
  { name: '৩. কালীগঞ্জ', x: 700, y: 1208, delaySec: 3.1, color: '#1876CE' },
  { name: '৪. কাপাসিয়া', x: 696, y: 969, delaySec: 4.3, color: '#D97706' },
  { name: '৫. শ্রীপুর', x: 584, y: 858, delaySec: 5.5, color: '#9333EA' },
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
        left: 36,
        right: 36,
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
          background: 'linear-gradient(180deg, rgba(7, 32, 24, 0.90) 0%, rgba(4, 18, 14, 0.95) 100%)',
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
        'linear-gradient(180deg, rgba(5, 18, 20, 0.78) 0%, rgba(5, 18, 20, 0.34) 24%, rgba(5, 18, 20, 0.0) 38%, rgba(5, 18, 20, 0.0) 66%, rgba(5, 16, 16, 0.70) 84%, rgba(4, 14, 14, 0.90) 100%)',
    }}
  />
);

// Scene 1 (0:00-0:10) — 3D Earth Zoom -> Gazipur -> Sal Forest + Garment Factory
const Scene1GazipurHook: React.FC = () => {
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
  const gzPill = interpolate(sec, [1.55, 1.85, 2.65, 2.82], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const seriesOp = interpolate(sec, [3.05, 3.45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endFade = interpolate(frame, [SCENE_FRAMES - 8, SCENE_FRAMES], [1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14', opacity: endFade, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {sec < 2.95 && (
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('gazipur-ep06/scene1_earth_zoom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      {sec >= 2.82 && (
        <>
          {renderShot({ image: 'gazipur-ep06/bhawal_road.jpg', startScale: 1.03, endScale: 1.13, startX: 0, endX: -10, startY: 0, endY: -8 }, p1, 1)}
          {blend > 0.005 &&
            renderShot({ image: 'gazipur-ep06/garment_bd.jpg', startScale: 1.04, endScale: 1.13, startX: -12, endX: 12, startY: 0, endY: -6 }, p2, blend)}
        </>
      )}

      <DocScrim />

      {bdPill > 0.02 && (
        <div style={{ position: 'absolute', top: 1095, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: bdPill }}>
          <div style={{ background: 'linear-gradient(180deg, #E2263C, #A81226)', border: '3px solid #FFE07A', borderRadius: 999, padding: '10px 36px', boxShadow: '0 10px 26px rgba(0,0,0,0.65)' }}>
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশ</span>
          </div>
        </div>
      )}
      {gzPill > 0.02 && (
        <div style={{ position: 'absolute', top: 1050, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: gzPill }}>
          <div style={{ background: 'linear-gradient(180deg, #E2263C, #A81226)', border: '3px solid #FFE07A', borderRadius: 999, padding: '12px 42px', boxShadow: '0 12px 30px rgba(0,0,0,0.7)' }}>
            <span style={{ fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>গাজীপুর জেলা</span>
          </div>
        </div>
      )}
      {seriesOp > 0.02 && (
        <div style={{ position: 'absolute', top: 452, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: seriesOp }}>
          <div style={{ background: 'rgba(10, 26, 22, 0.88)', border: '3px solid rgba(255, 224, 118, 0.9)', borderRadius: 999, padding: '10px 36px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশের ৬৪ জেলা  •  গাজীপুর</span>
          </div>
        </div>
      )}

      {flashAlpha > 0.01 && <AbsoluteFill style={{ backgroundColor: '#FCFBF8', opacity: flashAlpha }} />}

      <HeadlineBlock line1="শালবন আর" line2="পোশাক কারখানা!" size1={134} size2={116} accentFirst instant />

      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['ঢাকার ঠিক পাশেই গাজীপুর,', 'একদিকে শালবন, আরেকদিকে দেশের পোশাক কারখানা!'] },
          { startSec: 3.6, endSec: 6.6, lines: ['এক জেলায় এত বৈচিত্র্য!'] },
          { startSec: 6.6, endSec: 9.6, lines: ['চলুন, জেলাটা ঘুরে দেখি।'] },
        ]}
      />
      <ProgressStrip sceneId={1} />
    </AbsoluteFill>
  );
};

// Scene 2 (0:10-0:20) — নাম ও অবস্থান (GeoJSON Map: Gazipur north of Dhaka)
const Scene2Location: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoomBlend = interpolate(sec, [4.0, 5.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.0, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pinSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A2648', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'gazipur-ep06/map_bd_gazipur.jpg', startScale: 1.0, endScale: 1.18, startX: 0, endX: -12, startY: 0, endY: 20 }, p1, 1)}
      {zoomBlend > 0.005 &&
        renderShot({ image: 'gazipur-ep06/map_dhaka_gazipur_split.jpg', startScale: 1.02, endScale: 1.14, startX: 0, endX: 0, startY: 0, endY: -10 }, p2, zoomBlend)}
      <DocScrim />

      {/* Pure Bangla district callouts */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 660,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          opacity: interpolate(pinSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(pinSpring, [0, 1], [0.85, 1])})`,
        }}
      >
        <div style={{ background: 'linear-gradient(180deg, #E2263C, #A61428)', border: '4px solid #FFE07A', borderRadius: 999, padding: '14px 44px', boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}>
          <span style={{ fontSize: 44, fontWeight: 700, color: '#FFFFFF' }}>★ গাজীপুর জেলা (উত্তরে)</span>
        </div>
        <div style={{ width: 6, height: 64, backgroundColor: '#FFE07A', borderRadius: 999 }} />
        <div style={{ background: 'linear-gradient(180deg, #1E7AD2, #124C8C)', border: '3px solid #E2F1FF', borderRadius: 999, padding: '12px 40px', boxShadow: '0 10px 24px rgba(0,0,0,0.55)' }}>
          <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>ঢাকা জেলা (দক্ষিণে)</span>
        </div>
      </div>

      <HeadlineBlock line1="গাজীপুর" line2="ঢাকার উত্তরে" size1={148} size2={128} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['ঢাকা বিভাগের এই জেলা', 'ঢাকা শহরের ঠিক উত্তরে,'] },
          { startSec: 3.6, endSec: 6.8, lines: ['ঢাকার সবচেয়ে কাছের জেলা।'] },
          { startSec: 6.8, endSec: 9.6, lines: ['ঢাকার ছায়ায় থাকা জেলা।'] },
        ]}
      />
      <ProgressStrip sceneId={2} />
    </AbsoluteFill>
  );
};

// Scene 3 (0:20-0:30) — প্রতিষ্ঠা (১ মার্চ ১৯৮৪ — District Separation)
const Scene3Established1984: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p = interpolate(frame, [0, SCENE_FRAMES], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 115 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B233C', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'gazipur-ep06/map_dhaka_gazipur_split.jpg', startScale: 1.04, endScale: 1.18, startX: 10, endX: -10, startY: 10, endY: -12 }, p, 1)}
      <DocScrim />

      {/* Historic March 1, 1984 Calendar Milestone Card */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 670,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.82, 1])})`,
        }}
      >
        <div
          style={{
            width: 820,
            background: 'linear-gradient(180deg, rgba(16, 28, 38, 0.94) 0%, rgba(10, 18, 26, 0.96) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 34,
            overflow: 'hidden',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.7)',
            textAlign: 'center',
          }}
        >
          <div style={{ background: 'linear-gradient(90deg, #C81D34, #E2263C)', padding: '20px 32px', fontSize: 44, fontWeight: 700, color: '#FFFFFF' }}>
            ঐতিহাসিক প্রতিষ্ঠা দিবস
          </div>
          <div style={{ padding: '38px 34px 42px' }}>
            <div style={{ fontSize: 116, fontWeight: 700, color: '#FFE036', lineHeight: 1.05 }}>১ মার্চ ১৯৮৪</div>
            <div style={{ fontSize: 42, fontWeight: 700, color: '#FFFFFF', marginTop: 18 }}>
              ঢাকা জেলা থেকে আলাদা হয়ে পূর্ণ জেলা
            </div>
            <div style={{ display: 'inline-block', marginTop: 22, background: 'rgba(0, 150, 100, 0.25)', border: '2px solid #4ADE80', borderRadius: 999, padding: '8px 30px', fontSize: 34, fontWeight: 700, color: '#86EFAC' }}>
              ৪২ বছরের পথচলা
            </div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="১৯৮৪ সালে" line2="জেলা" size1={134} size2={160} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['উনিশশো চুরাশি সালের পয়লা মার্চ,'] },
          { startSec: 3.6, endSec: 7.0, lines: ['ঢাকা জেলা থেকে আলাদা হয়ে পূর্ণ জেলা হলো গাজীপুর,', 'বিয়াল্লিশ বছর আগে।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['এভাবেই শুরু গাজীপুরের যাত্রা।'] },
        ]}
      />
      <ProgressStrip sceneId={3} />
    </AbsoluteFill>
  );
};

// Scene 4 (0:30-0:40) — আয়তন (1806.36 sq km > Dhaka 1463.6 sq km)
const Scene4Area: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p = interpolate(frame, [0, SCENE_FRAMES], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const barProg = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#071814', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'gazipur-ep06/gazipur_cat_1.jpg', startScale: 1.03, endScale: 1.15, startX: -14, endX: 14, startY: 0, endY: -8 }, p, 1)}
      <DocScrim />

      {/* Clean Area Comparison Graphic Card (Gazipur vs Dhaka) */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 690,
          background: 'rgba(7, 24, 20, 0.88)',
          border: '3.5px solid rgba(255, 224, 102, 0.9)',
          borderRadius: 30,
          padding: '34px 40px',
          boxShadow: '0 20px 48px rgba(0, 0, 0, 0.65)',
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
        }}
      >
        <div style={{ fontSize: 38, fontWeight: 700, color: '#FFE036', textAlign: 'center' }}>
          আয়তনের তুলনা (বর্গ কিলোমিটার)
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 38, fontWeight: 700, color: '#FFFFFF', marginBottom: 10 }}>
            <span>গাজীপুর জেলা</span>
            <span style={{ color: '#FFE036' }}>১৮০৬.৩৬ বর্গ কিমি</span>
          </div>
          <div style={{ height: 34, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${interpolate(barProg, [0, 1], [0, 96])}%`, background: 'linear-gradient(90deg, #009664, #34D399)', borderRadius: 999 }} />
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 700, color: '#CBD5E1', marginBottom: 10 }}>
            <span>ঢাকা জেলা</span>
            <span>১৪৬৩.৬০ বর্গ কিমি</span>
          </div>
          <div style={{ height: 30, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${interpolate(barProg, [0, 1], [0, 77])}%`, background: 'linear-gradient(90deg, #2563EB, #60A5FA)', borderRadius: 999 }} />
          </div>
        </div>
      </div>

      <HeadlineBlock line1="১৮০৬ বর্গ" line2="কিলোমিটার" size1={138} size2={138} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['আয়তন আঠারোশো ছয় দশমিক', 'তিন ছয় বর্গ কিলোমিটার,'] },
          { startSec: 3.8, endSec: 7.0, lines: ['ঢাকা জেলার চেয়েও বড় এই জেলা।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['আকারে জেলাটা সত্যিই অনেক বড়।'] },
        ]}
      />
      <ProgressStrip sceneId={4} />
    </AbsoluteFill>
  );
};

// Scene 6 (0:50-1:00) — ৫টি উপজেলা (Interactive GeoJSON Gazipur Map lighting up all 5 Upazilas one by one!)
const Scene6Upazilas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A2648', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      <Img
        src={staticFile('gazipur-ep06/map_gazipur_upazilas.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <DocScrim />

      {/* Light up each of the 5 Upazilas sequentially on its exact GeoJSON coordinates */}
      {UPAZILAS.map((u) => {
        const localF = Math.max(0, frame - Math.round(u.delaySec * fps));
        if (frame < Math.round(u.delaySec * fps)) return null;
        const sp = spring({ frame: localF, fps, config: { damping: 14, stiffness: 140 } });
        const sc = interpolate(sp, [0, 1], [0.5, 1]);
        const op = interpolate(sp, [0, 1], [0, 1]);
        return (
          <div
            key={u.name}
            style={{
              position: 'absolute',
              left: u.x,
              top: u.y,
              transform: `translate(-50%, -50%) scale(${sc})`,
              opacity: op,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: '#FFE036',
                border: `5px solid ${u.color}`,
                boxShadow: '0 0 22px rgba(255, 224, 54, 0.95)',
              }}
            />
            <div
              style={{
                backgroundColor: 'rgba(7, 20, 28, 0.93)',
                border: `3px solid ${u.color}`,
                borderRadius: 999,
                padding: '7px 22px',
                whiteSpace: 'nowrap',
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.65)',
              }}
            >
              <span style={{ fontSize: 32, fontWeight: 700, color: '#FFFFFF' }}>{u.name}</span>
            </div>
          </div>
        );
      })}

      <HeadlineBlock line1="৫টি" line2="উপজেলা" size1={154} size2={152} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.4, lines: ['পাঁচটা উপজেলা নিয়ে গাজীপুর,'] },
          { startSec: 3.4, endSec: 6.8, lines: ['গাজীপুর সদর, কালিয়াকৈর, কালীগঞ্জ,', 'কাপাসিয়া আর শ্রীপুর।'] },
          { startSec: 6.8, endSec: 9.6, lines: ['প্রতিটা উপজেলারই আলাদা আলাদা গল্প আছে।'] },
        ]}
      />
      <ProgressStrip sceneId={6} />
    </AbsoluteFill>
  );
};

// Reusable Documentary Photo Scene (1 or 2-shot smooth dissolve + optional framed archival portrait + optional stat pill)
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
  portrait?: { image: string; caption: string };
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
  portrait,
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

  const portraitSpring = portrait
    ? spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 16, stiffness: 120 } })
    : 0;
  const commentSpring = showCommentCard
    ? spring({ frame: Math.max(0, frame - 140), fps, config: { damping: 15, stiffness: 120 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#071412', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {shots.map((sh, i) => {
        const tStart = i * segLen;
        const tEnd = (i + 1) * segLen;
        const blendIn = i === 0 ? 1 : interpolate(sec, [tStart - 0.4, tStart + 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
        if (blendIn <= 0.005) return null;
        const prog = interpolate(sec, [Math.max(0, tStart - 0.4), Math.min(10, tEnd + 0.4)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return <React.Fragment key={i}>{renderShot(sh, prog, blendIn)}</React.Fragment>;
      })}

      <DocScrim />

      {/* Optional archival museum portrait frame (Humayun Ahmed in Scene 10, Tajuddin Ahmad in Scene 11) */}
      {portrait && (
        <div
          style={{
            position: 'absolute',
            right: 54,
            top: 520,
            opacity: interpolate(portraitSpring, [0, 1], [0, 1]),
            transform: `scale(${interpolate(portraitSpring, [0, 1], [0.85, 1])})`,
          }}
        >
          <div
            style={{
              width: 390,
              background: 'linear-gradient(180deg, rgba(254, 250, 242, 0.96), rgba(238, 234, 222, 0.96))',
              border: '5px solid #E5B94C',
              borderRadius: 24,
              padding: 14,
              boxShadow: '0 18px 44px rgba(0, 0, 0, 0.65)',
              textAlign: 'center',
            }}
          >
            <Img
              src={staticFile(portrait.image)}
              style={{ width: '100%', height: 430, objectFit: 'cover', objectPosition: 'center top', borderRadius: 14 }}
            />
            <div style={{ marginTop: 10, fontSize: 30, fontWeight: 700, color: '#142B24' }}>{portrait.caption}</div>
          </div>
        </div>
      )}

      {/* Optional documentary data pill */}
      {statPill && (
        <div style={{ position: 'absolute', left: 48, right: 48, top: 458, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              background: 'rgba(7, 26, 20, 0.88)',
              border: '3px solid #FFE036',
              borderRadius: 999,
              padding: '12px 36px',
              boxShadow: '0 10px 26px rgba(0, 0, 0, 0.55)',
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFE036' }}>{statPill}</span>
          </div>
        </div>
      )}

      {/* Scene 12 Animated Bangla Comment CTA Box */}
      {showCommentCard && frame >= 140 && (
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
                বাংলাদেশের ৬৪ জেলা • গাজীপুর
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
              কমেন্টে লিখুন, গাজীপুরে কোন জায়গা আগে বিস্তারিত দেখতে চান?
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

export const GazipurDistrict120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14' }}>
      <Audio src={staticFile('gazipur-ep06/audio_mix_120s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1GazipurHook />
      </Sequence>

      {/* Scene 2: 0:10-0:20 */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <Scene2Location />
      </Sequence>

      {/* Scene 3: 0:20-0:30 */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <Scene3Established1984 />
      </Sequence>

      {/* Scene 4: 0:30-0:40 */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <Scene4Area />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — জনসংখ্যা */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={5}
          shot1={{ image: 'gazipur-ep06/gazipur_wiki.jpg', startScale: 1.03, endScale: 1.13, startX: -12, endX: 12, startY: 0, endY: -8 }}
          shot2={{ image: 'gazipur-ep06/garment_1.jpg', startScale: 1.04, endScale: 1.14, startX: 12, endX: -12, startY: 0, endY: -6 }}
          line1="৫২ লাখের বেশি"
          line2="মানুষ!"
          size1={122}
          size2={156}
          accentFirst
          statPill="৫২,৬৩,৪৫০+ মানুষ • দেশের ৫ম জনবহুল জেলা"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['দুই হাজার বাইশ সালের আদমশুমারিতে', 'এখানে মানুষ বায়ান্ন লাখ তেষট্টি হাজারের বেশি,'] },
            { startSec: 3.6, endSec: 6.8, lines: ['দেশের পঞ্চম জনবহুল জেলা।'] },
            { startSec: 6.8, endSec: 9.6, lines: ['মানুষের ভিড় এখানে চোখে পড়ে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — ৫টি উপজেলা */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <Scene6Upazilas />
      </Sequence>

      {/* Scene 7: 1:00-1:10 — ভাওয়াল জাতীয় উদ্যান */}
      <Sequence from={1800} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={7}
          shot1={{ image: 'gazipur-ep06/bhawal_road.jpg', startScale: 1.03, endScale: 1.13, startX: 0, endX: -10, startY: 0, endY: -8, filter: 'brightness(1.06) contrast(1.10) saturate(1.18)' }}
          shot2={{ image: 'gazipur-ep06/bhawal_sal.jpg', startScale: 1.12, endScale: 1.03, startX: -12, endX: 12, startY: 0, endY: -6, filter: 'brightness(1.06) contrast(1.10) saturate(1.18)' }}
          line1="ভাওয়াল"
          line2="জাতীয় উদ্যান"
          size1={144}
          size2={132}
          accentFirst={false}
          statPill="৫,০২২ হেক্টর শালবন • ১৯৮২ সালে ঘোষণা"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['ভাওয়াল জাতীয় উদ্যান,', 'পাঁচ হাজার বাইশ হেক্টর শালবন,'] },
            { startSec: 3.6, endSec: 6.8, lines: ['উনিশশো বিরাশি সালে জাতীয় উদ্যান', 'ঘোষণা করা হয়।'] },
            { startSec: 6.8, endSec: 9.6, lines: ['শহরের পাশে এমন বন সত্যিই বিরল।'] },
          ]}
        />
      </Sequence>

      {/* Scene 8: 1:10-1:20 — সাফারি পার্ক */}
      <Sequence from={2100} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={8}
          shot1={{ image: 'gazipur-ep06/safari_park_wiki.jpg', startScale: 1.03, endScale: 1.12, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'gazipur-ep06/bengal_tiger.jpg', startScale: 1.04, endScale: 1.13, startX: 0, endX: -8, startY: 0, endY: -6 }}
          shot3={{ image: 'gazipur-ep06/safari_wildlife_2.jpg', startScale: 1.04, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot4={{ image: 'gazipur-ep06/spotted_deer.jpg', startScale: 1.03, endScale: 1.12, startX: 0, endX: 0, startY: 8, endY: -8 }}
          line1="সাফারি"
          line2="পার্ক!"
          size1={150}
          size2={160}
          accentFirst
          statPill="শ্রীপুর • প্রায় ৩,৮০০ একর জুড়ে"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['শ্রীপুরের সাফারি পার্কে গাড়িতে ঘুরে', 'বাঘ, সিংহ, হরিণ দেখা যায়,'] },
            { startSec: 3.8, endSec: 6.8, lines: ['প্রায় তিন হাজার আটশো একর জায়গা জুড়ে।'] },
            { startSec: 6.8, endSec: 9.6, lines: ['বনের রাজাদের কাছ থেকে দেখা যায়।'] },
          ]}
        />
      </Sequence>

      {/* Scene 9: 1:20-1:30 — ভাওয়াল রাজবাড়ি */}
      <Sequence from={2400} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={9}
          shot1={{ image: 'gazipur-ep06/bhawal_rajbari_wiki.jpg', startScale: 1.04, endScale: 1.16, startX: -14, endX: 14, startY: 0, endY: -8 }}
          shot2={{ image: 'gazipur-ep06/bhawal_rajbari_wiki.jpg', startScale: 1.24, endScale: 1.08, startX: 22, endX: -10, startY: -10, endY: 6 }}
          line1="ভাওয়াল"
          line2="রাজবাড়ি"
          size1={144}
          size2={152}
          accentFirst={false}
          statPill="জয়দেবপুর • উনিশ শতকের ঐতিহাসিক প্রাসাদ"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['জয়দেবপুরে ভাওয়াল রাজবাড়ি,', 'উনিশ শতকের প্রাসাদ, আজ জেলা প্রশাসকের কার্যালয়,'] },
            { startSec: 3.6, endSec: 6.8, lines: ['বিখ্যাত সন্ন্যাসী মামলার গল্প জড়িয়ে আছে।'] },
            { startSec: 6.8, endSec: 9.6, lines: ['রাজবাড়িটা আজও দাঁড়িয়ে আছে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 10: 1:30-1:40 — নুহাশ পল্লী */}
      <Sequence from={2700} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={10}
          shot1={{ image: 'gazipur-ep06/nuhash_1.jpg', startScale: 1.04, endScale: 1.14, startX: -12, endX: 12, startY: 0, endY: -6 }}
          shot2={{ image: 'gazipur-ep06/nuhash_2.jpg', startScale: 1.12, endScale: 1.03, startX: 12, endX: -12, startY: 0, endY: -6 }}
          line1="নুহাশ"
          line2="পল্লী"
          size1={150}
          size2={156}
          accentFirst
          portrait={{ image: 'gazipur-ep06/nuhash_palli_wiki.jpg', caption: 'হুমায়ূন আহমেদ' }}
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['পিরুজালিতে নুহাশ পল্লী,', 'লেখক হুমায়ূন আহমেদের বাগানবাড়ি,'] },
            { startSec: 3.6, endSec: 6.8, lines: ['পুকুর আর ভাস্কর্যে ভরা,', 'তিনি এখানেই শায়িত আছেন।'] },
            { startSec: 6.8, endSec: 9.6, lines: ['গাছগাছালিতে ঘেরা শান্ত এক জায়গা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 11: 1:40-1:50 — তাজউদ্দীন আহমদ */}
      <Sequence from={3000} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={11}
          shot1={{ image: 'gazipur-ep06/tajuddin_1971_2.jpg', startScale: 1.03, endScale: 1.14, startX: -12, endX: 12, startY: 0, endY: -6, filter: 'grayscale(0.7) sepia(0.22) contrast(1.12) brightness(0.95)' }}
          line1="তাজউদ্দীন"
          line2="আহমদ"
          size1={138}
          size2={152}
          accentFirst={false}
          portrait={{ image: 'gazipur-ep06/tajuddin_wiki.jpg', caption: 'প্রথম প্রধানমন্ত্রী' }}
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['কাপাসিয়ার দরদরিয়ায় জন্ম', 'তাজউদ্দীন আহমদ, বাংলাদেশের প্রথম প্রধানমন্ত্রী,'] },
            { startSec: 3.6, endSec: 6.8, lines: ['মুক্তিযুদ্ধের সময় তিনিই প্রধানমন্ত্রী ছিলেন।'] },
            { startSec: 6.8, endSec: 9.6, lines: ['অসাধারণ তাঁর ভূমিকা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 12: 1:50-2:00 — 4-shot Gazipur Montage + Bangla Comment CTA */}
      <Sequence from={3300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={12}
          shot1={{ image: 'gazipur-ep06/bhawal_road.jpg', startScale: 1.03, endScale: 1.11, startX: 0, endX: -8, startY: 0, endY: -6 }}
          shot2={{ image: 'gazipur-ep06/bengal_tiger.jpg', startScale: 1.04, endScale: 1.12, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot3={{ image: 'gazipur-ep06/bhawal_rajbari_wiki.jpg', startScale: 1.04, endScale: 1.12, startX: 8, endX: -8, startY: 0, endY: -6 }}
          shot4={{ image: 'gazipur-ep06/nuhash_2.jpg', startScale: 1.03, endScale: 1.11, startX: 0, endX: 0, startY: 6, endY: -6 }}
          line1="কমেন্টে লিখুন,"
          line2="গাজীপুরে কী দেখতে চান?"
          size1={112}
          size2={94}
          accentFirst={false}
          showCommentCard
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['গাজীপুর, শালবন, সাফারি,', 'রাজবাড়ি আর নুহাশ পল্লী!'] },
            { startSec: 3.6, endSec: 6.0, lines: ['আপনাদের মতামত জানতে চাই।'] },
            { startSec: 6.0, endSec: 9.6, lines: ['কমেন্টে লিখুন, গাজীপুরে কোন জায়গা', 'আগে বিস্তারিত দেখতে চান?'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact Gazipur THUMBNAIL SPECS & jatiya_sangsad_ep04 polish!
export const GazipurThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#07140E',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark forest-emerald blurred backdrop derived from REAL Bhawal forest road */}
      <Img
        src={staticFile('gazipur-ep06/bhawal_road.jpg')}
        style={{
          position: 'absolute',
          inset: -40,
          width: 'calc(100% + 80px)',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          filter: 'blur(32px) brightness(0.28) saturate(1.15)',
        }}
      />

      {/* Upper half: REAL Wikimedia Commons Bhawal National Park forest road, sharp and bright */}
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
          src={staticFile('gazipur-ep06/bhawal_road.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            filter: 'brightness(1.06) contrast(1.10) saturate(1.18)',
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

      {/* Subtle golden forest glow behind main hook text */}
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

      {/* Main Hook Text: শালবন আর (Yellow) / সাফারি পার্ক! (White) + গাজীপুর জেলা + ১৯৮৪ সালের জেলা | ৫২ লাখের বেশি মানুষ */}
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
            fontSize: 164,
            fontWeight: 700,
            lineHeight: 1.06,
            color: '#FFDA28',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 26px rgba(0, 0, 0, 0.84)',
          }}
        >
          শালবন আর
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
            marginTop: 10,
          }}
        >
          সাফারি পার্ক!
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

        {/* White bold text: গাজীপুর জেলা */}
        <div
          style={{
            fontSize: 96,
            fontWeight: 700,
            lineHeight: 1.1,
            color: '#FFFFFF',
            WebkitTextStroke: '9px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 20px rgba(0, 0, 0, 0.78)',
          }}
        >
          গাজীপুর জেলা
        </div>

        {/* Smaller yellow text: ১৯৮৪ সালের জেলা | ৫২ লাখের বেশি মানুষ */}
        <div
          style={{
            fontSize: 45,
            fontWeight: 700,
            lineHeight: 1.25,
            color: '#FFDC38',
            WebkitTextStroke: '5px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 14px rgba(0, 0, 0, 0.72)',
            marginTop: 16,
          }}
        >
          ১৯৮৪ সালের জেলা  |  ৫২ লাখের বেশি মানুষ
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
