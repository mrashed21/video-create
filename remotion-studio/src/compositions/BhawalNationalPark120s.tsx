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

// Scene 1 (0:00-0:10) — 3D Earth Zoom -> Bangladesh -> Gazipur -> Bhawal National Park Sal Forest
const Scene1BhawalHook: React.FC = () => {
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
          <OffthreadVideo src={staticFile('bhawal-ep07/scene1_earth_zoom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      {sec >= 2.82 && (
        <>
          {renderShot(
            {
              image: 'bhawal-ep07/bhawal_road.jpg',
              startScale: 1.03,
              endScale: 1.14,
              startX: 0,
              endX: -10,
              startY: 0,
              endY: -8,
              filter: 'brightness(1.06) contrast(1.10) saturate(1.18)',
            },
            p1,
            1,
          )}
          {blend > 0.005 &&
            renderShot(
              {
                image: 'bhawal-ep07/bhawal_sal.jpg',
                startScale: 1.05,
                endScale: 1.15,
                startX: -12,
                endX: 12,
                startY: 0,
                endY: -6,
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
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>গাজীপুর  •  ভাওয়াল জাতীয় উদ্যান</span>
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

      <HeadlineBlock line1="পাঁচ হাজার" line2="হেক্টর শালবন!" size1={146} size2={132} accentFirst instant />

      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['ঢাকার চল্লিশ কিলোমিটার উত্তরে', 'পাঁচ হাজার হেক্টর শালবন!'] },
          { startSec: 3.6, endSec: 7.0, lines: ['একসময় এখানে বাঘ, হাতি আর ময়ূর', 'ঘুরে বেড়াত!'] },
          { startSec: 7.0, endSec: 9.6, lines: ['চলুন, বনটা ঘুরে দেখি।'] },
        ]}
      />
      <ProgressStrip sceneId={1} />
    </AbsoluteFill>
  );
};

// Scene 2 (0:10-0:20) — অবস্থান (GeoJSON Dhaka-Gazipur Route -> Bhawal Forest Entrance Road)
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
      {renderShot({ image: 'bhawal-ep07/map_dhaka_gazipur_split.jpg', startScale: 1.0, endScale: 1.18, startX: 0, endX: 0, startY: 10, endY: -18 }, p1, 1)}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'bhawal-ep07/bhawal_road.jpg',
            startScale: 1.04,
            endScale: 1.16,
            startX: 0,
            endX: 0,
            startY: 8,
            endY: -12,
            filter: 'brightness(1.06) contrast(1.10) saturate(1.18)',
          },
          p2,
          blend,
        )}
      <DocScrim />

      {/* Pure Bangla Distance & Highway Callout over official GeoJSON map */}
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
            <span style={{ fontSize: 42, fontWeight: 700, color: '#FFFFFF' }}>★ ভাওয়াল জাতীয় উদ্যান</span>
          </div>
          <div style={{ width: 6, height: 42, backgroundColor: '#FFE07A', borderRadius: 999 }} />
          <div style={{ background: 'rgba(8, 22, 28, 0.92)', border: '3px solid #FFE036', borderRadius: 999, padding: '10px 34px', boxShadow: '0 10px 24px rgba(0,0,0,0.55)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFE036' }}>৪০ কিমি উত্তরে • ঢাকা-ময়মনসিংহ মহাসড়ক</span>
          </div>
          <div style={{ width: 6, height: 42, backgroundColor: '#FFE07A', borderRadius: 999 }} />
          <div style={{ background: 'linear-gradient(180deg, #1E7AD2, #124C8C)', border: '3px solid #E2F1FF', borderRadius: 999, padding: '12px 42px', boxShadow: '0 10px 24px rgba(0,0,0,0.55)' }}>
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>ঢাকা শহর</span>
          </div>
        </div>
      )}

      <HeadlineBlock line1="ভাওয়াল জাতীয় উদ্যান" line2="গাজীপুর" size1={104} size2={146} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['গাজীপুরে, ঢাকা-ময়মনসিংহ মহাসড়কের', 'পাশে ভাওয়াল জাতীয় উদ্যান।'] },
          { startSec: 3.8, endSec: 7.2, lines: ['ঢাকার সবচেয়ে কাছের বড় বন এটাই,', 'সকালেই ঘুরে আসা যায়।'] },
          { startSec: 7.2, endSec: 9.6, lines: ['খুব কাছেই এই বন।'] },
        ]}
      />
      <ProgressStrip sceneId={2} />
    </AbsoluteFill>
  );
};

// Scene 4 (0:30-0:40) — জাতীয় উদ্যান ঘোষণা (১১ মে ১৯৮২ Official Milestone Card)
const Scene4Declaration1982: React.FC = () => {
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
      {renderShot({ image: 'bhawal-ep07/bhawal_sal.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -8 }, p1, 1)}
      {blend > 0.005 &&
        renderShot({ image: 'bhawal-ep07/madhupur_cat_2.jpg', startScale: 1.04, endScale: 1.14, startX: 10, endX: -10, startY: 0, endY: -6 }, p2, blend)}
      <DocScrim />

      {/* Historic 11 May 1982 National Park Gazette Milestone Card */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          top: 675,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.82, 1])})`,
        }}
      >
        <div
          style={{
            width: 860,
            background: 'linear-gradient(180deg, rgba(10, 30, 22, 0.94) 0%, rgba(6, 18, 14, 0.97) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 34,
            overflow: 'hidden',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.72)',
            textAlign: 'center',
          }}
        >
          <div style={{ background: 'linear-gradient(90deg, #007A50, #C81D34)', padding: '20px 32px', fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>
            জাতীয় উদ্যানের আনুষ্ঠানিক ঘোষণা
          </div>
          <div style={{ padding: '36px 34px 40px' }}>
            <div style={{ fontSize: 118, fontWeight: 700, color: '#FFE036', lineHeight: 1.06 }}>১১ মে ১৯৮২</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: '#FFFFFF', marginTop: 18 }}>
              বন্যপ্রাণী আইন ১৯৭৪-এর অধীনে সংরক্ষিত
            </div>
            <div style={{ display: 'inline-block', marginTop: 22, background: 'rgba(0, 150, 100, 0.28)', border: '2.5px solid #4ADE80', borderRadius: 999, padding: '9px 32px', fontSize: 34, fontWeight: 700, color: '#86EFAC' }}>
              ১৯৭৪ সাল থেকে রক্ষণাবেক্ষণ শুরু
            </div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="১৯৮২ সালে" line2="ঘোষণা" size1={142} size2={156} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['উনিশশো চুয়াত্তর সাল থেকে', 'জাতীয় উদ্যান হিসেবে রক্ষণাবেক্ষণ শুরু।'] },
          { startSec: 3.8, endSec: 7.2, lines: ['আনুষ্ঠানিক ঘোষণা এলো', 'উনিশশো বিরাশি সালের এগারোই মে।'] },
          { startSec: 7.2, endSec: 9.6, lines: ['সেই থেকে বনটা সংরক্ষিত।'] },
        ]}
      />
      <ProgressStrip sceneId={4} />
    </AbsoluteFill>
  );
};

// Scene 5 (0:40-0:50) — আয়তন (5,022 ha total / 940 ha core area over REAL aerial forest views)
const Scene5Area5022: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.6, 5.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.6, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const barProg = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#071814', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'bhawal-ep07/safari_park_wiki.jpg', startScale: 1.03, endScale: 1.15, startX: -12, endX: 12, startY: 0, endY: -8 }, p1, 1)}
      {blend > 0.005 &&
        renderShot({ image: 'bhawal-ep07/bhawal_cat_8.jpg', startScale: 1.05, endScale: 1.16, startX: 10, endX: -10, startY: 0, endY: -8 }, p2, blend)}
      <DocScrim />

      {/* Forest Area Breakdown Card (Pure Bangla) */}
      <div
        style={{
          position: 'absolute',
          left: 58,
          right: 58,
          top: 700,
          background: 'rgba(6, 24, 18, 0.89)',
          border: '3.5px solid rgba(255, 224, 102, 0.90)',
          borderRadius: 30,
          padding: '32px 38px',
          boxShadow: '0 20px 48px rgba(0, 0, 0, 0.68)',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div style={{ fontSize: 38, fontWeight: 700, color: '#FFE036', textAlign: 'center' }}>
          ভাওয়াল জাতীয় উদ্যানের আয়তন
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 38, fontWeight: 700, color: '#FFFFFF', marginBottom: 10 }}>
            <span>মোট আয়তন</span>
            <span style={{ color: '#4ADE80' }}>৫,০২২ হেক্টর</span>
          </div>
          <div style={{ height: 34, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${interpolate(barProg, [0, 1], [0, 96])}%`, background: 'linear-gradient(90deg, #009664, #4ADE80)', borderRadius: 999 }} />
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 36, fontWeight: 700, color: '#E2E8F0', marginBottom: 10 }}>
            <span>ভেতরের মূল এলাকা</span>
            <span style={{ color: '#FFE036' }}>৯৪০ হেক্টর</span>
          </div>
          <div style={{ height: 30, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${interpolate(barProg, [0, 1], [0, 24])}%`, background: 'linear-gradient(90deg, #D97706, #FFE036)', borderRadius: 999 }} />
          </div>
        </div>
      </div>

      <HeadlineBlock line1="৫,০২২" line2="হেক্টর" size1={164} size2={150} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['মোট আয়তন পাঁচ হাজার বাইশ হেক্টর,', 'ভেতরের মূল এলাকা নয়শো চল্লিশ হেক্টর।'] },
          { startSec: 3.8, endSec: 7.2, lines: ['চারদিকে শুধু শালবন আর শালবন!'] },
          { startSec: 7.2, endSec: 9.6, lines: ['বিশাল এক সবুজ এলাকা।'] },
        ]}
      />
      <ProgressStrip sceneId={5} />
    </AbsoluteFill>
  );
};

// Scene 7 (1:00-1:10) — ৩৪৫ প্রজাতির গাছ (Lush Forest + 4-Category Bangla Biodiversity Grid)
const Scene7PlantSpecies345: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.6, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.6, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const items = [
    { num: '১৫১', label: 'গাছ', delay: 16, color: '#4ADE80' },
    { num: '৫৩', label: 'ঝোপ', delay: 28, color: '#FFE036' },
    { num: '১০৬', label: 'ভেষজ', delay: 40, color: '#38BDF8' },
    { num: '৩৪', label: 'লতা', delay: 52, color: '#FB923C' },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#061610', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'bhawal-ep07/bhawal_cat_1.jpg', startScale: 1.03, endScale: 1.15, startX: -12, endX: 12, startY: 0, endY: -6, filter: 'brightness(1.06) contrast(1.10) saturate(1.18)' }, p1, 1)}
      {blend > 0.005 &&
        renderShot({ image: 'bhawal-ep07/sal_real_1.jpg', startScale: 1.04, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -8, filter: 'brightness(1.06) contrast(1.10) saturate(1.18)' }, p2, blend)}
      <DocScrim />

      {/* 2x2 Bangla Biodiversity Breakdown */}
      <div
        style={{
          position: 'absolute',
          left: 62,
          right: 62,
          top: 720,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
        }}
      >
        {items.map((it) => {
          const sp = spring({ frame: Math.max(0, frame - it.delay), fps, config: { damping: 14, stiffness: 130 } });
          const sc = interpolate(sp, [0, 1], [0.75, 1]);
          const op = interpolate(sp, [0, 1], [0, 1]);
          return (
            <div
              key={it.label}
              style={{
                background: 'rgba(6, 24, 18, 0.89)',
                border: `3.5px solid ${it.color}`,
                borderRadius: 26,
                padding: '22px 20px',
                textAlign: 'center',
                boxShadow: '0 14px 34px rgba(0,0,0,0.62)',
                opacity: op,
                transform: `scale(${sc})`,
              }}
            >
              <div style={{ fontSize: 78, fontWeight: 700, color: it.color, lineHeight: 1.0 }}>{it.num}</div>
              <div style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF', marginTop: 8 }}>{it.label}</div>
            </div>
          );
        })}
      </div>

      <HeadlineBlock line1="৩৪৫ প্রজাতির" line2="গাছ!" size1={130} size2={160} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.4, lines: ['এই বনে গাছের প্রজাতি', 'তিনশো পঁয়তাল্লিশ!'] },
          { startSec: 3.4, endSec: 7.0, lines: ['গাছ, ঝোপ, লতা আর ঘাস মিলিয়ে', 'এ যেন সবুজের ভান্ডার।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['প্রকৃতির অপূর্ব সাজ এখানে।'] },
        ]}
      />
      <ProgressStrip sceneId={7} />
    </AbsoluteFill>
  );
};

// Scene 8 (1:10-1:20) — একসময়ের বন্যপ্রাণী (Tiger -> Leopard -> Elephant -> Sambar -> Quiet Empty Forest)
const Scene8LostWildlife: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const shots: Array<{ start: number; end: number; spec: ShotSpec; label: string }> = [
    {
      start: 0.0,
      end: 1.9,
      label: 'একসময়ের বাঘ',
      spec: { image: 'bhawal-ep07/bengal_tiger.jpg', startScale: 1.03, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -4 },
    },
    {
      start: 1.9,
      end: 3.8,
      label: 'একসময়ের চিতা',
      spec: { image: 'bhawal-ep07/indian_leopard.jpg', startScale: 1.04, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -4 },
    },
    {
      start: 3.8,
      end: 5.6,
      label: 'একসময়ের হাতি',
      spec: { image: 'bhawal-ep07/asian_elephant.jpg', startScale: 1.03, endScale: 1.13, startX: -6, endX: 6, startY: 0, endY: -6 },
    },
    {
      start: 5.6,
      end: 7.4,
      label: 'সম্বর হরিণ',
      spec: { image: 'bhawal-ep07/sambar_deer.jpg', startScale: 1.04, endScale: 1.13, startX: 6, endX: -6, startY: 0, endY: -4 },
    },
    {
      start: 7.4,
      end: 10.0,
      label: 'আজ বেশিরভাগই হারিয়ে গেছে',
      spec: {
        image: 'bhawal-ep07/bhawal_road.jpg',
        startScale: 1.04,
        endScale: 1.12,
        startX: 0,
        endX: 0,
        startY: 0,
        endY: -6,
        filter: 'grayscale(0.55) contrast(1.06) brightness(0.90)',
      },
    },
  ];

  const activeLabel = shots.find((s) => sec >= s.start && sec < s.end)?.label ?? shots[shots.length - 1].label;
  const isMemoryBeat = sec >= 7.2;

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
            background: isMemoryBeat ? 'rgba(30, 14, 16, 0.90)' : 'rgba(6, 26, 18, 0.88)',
            border: `3px solid ${isMemoryBeat ? '#FCA5A5' : '#FFE036'}`,
            borderRadius: 999,
            padding: '12px 38px',
            boxShadow: '0 10px 26px rgba(0, 0, 0, 0.58)',
          }}
        >
          <span style={{ fontSize: 36, fontWeight: 700, color: isMemoryBeat ? '#FECACA' : '#FFE036' }}>
            {activeLabel}
          </span>
        </div>
      </div>

      <HeadlineBlock line1="বাঘ, হাতি, ময়ূর" line2="— একসময়" size1={116} size2={136} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['একসময় এখানে বাঘ, চিতা, হাতি,', 'সম্বর হরিণ আর ময়ূর ছিল।'] },
          { startSec: 3.8, endSec: 7.0, lines: ['আজ তাদের বেশিরভাগই আর নেই,', 'হারিয়ে গেছে।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['শুধু স্মৃতিই রয়ে গেছে।'] },
        ]}
      />
      <ProgressStrip sceneId={8} />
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
        <div style={{ position: 'absolute', left: 42, right: 42, top: 458, display: 'flex', justifyContent: 'center' }}>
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
                ১. সাফারি পার্ক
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
                ২. ভাওয়াল রাজবাড়ি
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

export const BhawalNationalPark120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14' }}>
      <Audio src={staticFile('bhawal-ep07/audio_mix_120s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — 3D Earth Zoom + Hook */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1BhawalHook />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Location */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <Scene2Location />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — Bhawal Raja's Hunting Forest */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={3}
          shot1={{
            image: 'bhawal-ep07/madhupur_cat_2.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: -10,
            endX: 10,
            startY: 0,
            endY: -6,
            filter: 'sepia(0.18) brightness(1.04) contrast(1.09) saturate(1.08)',
          }}
          shot2={{
            image: 'bhawal-ep07/bhawal_rajbari_wiki.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: 12,
            endX: -12,
            startY: 0,
            endY: -6,
            filter: 'sepia(0.15) brightness(1.05) contrast(1.08)',
          }}
          shot3={{
            image: 'bhawal-ep07/bhawal_cat_4.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: 0,
            endX: 0,
            startY: 8,
            endY: -8,
          }}
          line1="ভাওয়াল রাজার"
          line2="শিকারের বন"
          size1={134}
          size2={140}
          accentFirst
          statPill="মধুপুর বনের অংশ  •  ১৯৫০ সালে সরকারের হাতে"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['একসময় এটা ছিল মধুপুর বনের অংশ,', 'ভাওয়াল রাজার শিকারের জঙ্গল।'] },
            { startSec: 3.8, endSec: 7.2, lines: ['উনিশশো পঞ্চাশ সালে', 'বনটি সরকারের হাতে আসে।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['রাজারা এখানেই শিকার করতেন।'] },
          ]}
        />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — National Park Declaration (11 May 1982) */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <Scene4Declaration1982 />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — Total Area 5,022 ha */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <Scene5Area5022 />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — Sal Trees (Shorea robusta) & Coppice Regrowth */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={6}
          shot1={{
            image: 'bhawal-ep07/sal_real_1.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: -10,
            endX: 10,
            startY: 0,
            endY: -8,
            filter: 'brightness(1.06) contrast(1.10) saturate(1.18)',
          }}
          shot2={{
            image: 'bhawal-ep07/bhawal_sal.jpg',
            startScale: 1.13,
            endScale: 1.03,
            startX: 12,
            endX: -12,
            startY: 0,
            endY: -6,
            filter: 'brightness(1.06) contrast(1.10) saturate(1.18)',
          }}
          shot3={{
            image: 'bhawal-ep07/bhawal_cat_4.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: -8,
            endX: 8,
            startY: 0,
            endY: -6,
          }}
          line1="শাল গাছের"
          line2="বন"
          size1={144}
          size2={166}
          accentFirst={false}
          statPill="প্রধান গাছ: শাল (শোরিয়া রোবাস্টা)  •  কপিস পুনর্জন্ম"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['এখানকার প্রধান গাছ শাল,', 'বৈজ্ঞানিক নাম শোরিয়া রোবাস্টা।'] },
            { startSec: 3.6, endSec: 6.8, lines: ['কাটা গাছের গোড়া থেকে', 'আবার নতুন গাছ গজায়।'] },
            { startSec: 6.8, endSec: 9.6, lines: ['শালবন মানেই এই বন। সবুজ পাতায় ভরা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 7: 1:00-1:10 — 345 Plant Species */}
      <Sequence from={1800} durationInFrames={SCENE_FRAMES}>
        <Scene7PlantSpecies345 />
      </Sequence>

      {/* Scene 8: 1:10-1:20 — Wildlife That Once Roamed Here */}
      <Sequence from={2100} durationInFrames={SCENE_FRAMES}>
        <Scene8LostWildlife />
      </Sequence>

      {/* Scene 9: 1:20-1:30 — Wildlife Returning */}
      <Sequence from={2400} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={9}
          shot1={{
            image: 'bhawal-ep07/indian_peacock.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: 0,
            endX: 0,
            startY: 0,
            endY: -10,
            objectPosition: 'center 26%',
          }}
          shot2={{
            image: 'bhawal-ep07/spotted_deer.jpg',
            startScale: 1.04,
            endScale: 1.14,
            startX: -8,
            endX: 8,
            startY: 0,
            endY: -8,
            objectPosition: 'center 30%',
          }}
          shot3={{
            image: 'bhawal-ep07/python_wild_1.jpg',
            startScale: 1.04,
            endScale: 1.14,
            startX: 10,
            endX: -10,
            startY: 0,
            endY: -4,
          }}
          line1="ময়ূর, হরিণ"
          line2="ফিরছে"
          size1={140}
          size2={158}
          accentFirst
          statPill="বন বিভাগের উদ্যোগে বন্যপ্রাণী অবমুক্তি"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['তবু বন বিভাগ আবার ময়ূর, হরিণ,', 'অজগর আর ক্যাটফিশ ছেড়েছে।'] },
            { startSec: 3.8, endSec: 7.2, lines: ['বনটা ধীরে ধীরে আবার', 'প্রাণ ফিরে পাচ্ছে।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['আশার আলো দেখা যাচ্ছে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 10: 1:30-1:40 — Dhaka's Weekend Escape */}
      <Sequence from={2700} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={10}
          shot1={{
            image: 'bhawal-ep07/bhawal_sal.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: -10,
            endX: 10,
            startY: 0,
            endY: -6,
            filter: 'brightness(1.06) contrast(1.09) saturate(1.16)',
          }}
          shot2={{
            image: 'bhawal-ep07/bhawal_cat_5.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: 0,
            endX: 0,
            startY: 6,
            endY: -8,
          }}
          shot3={{
            image: 'bhawal-ep07/gazipur_cat_1.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: 10,
            endX: -10,
            startY: 0,
            endY: -6,
          }}
          line1="ঢাকার ছুটির"
          line2="ঠিকানা"
          size1={138}
          size2={156}
          accentFirst={false}
          statPill="পিকনিক  •  হাঁটা  •  লেকের ধারে প্রশান্তি"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['ঢাকার মানুষের ছুটির ঠিকানা এটা,', 'পিকনিক, হাঁটা, লেকের ধারে বসে থাকা।'] },
            { startSec: 3.8, endSec: 7.2, lines: ['শহরের কোলাহল থেকে একটু দূরে,', 'সবুজের মাঝে।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['মন ভালো হয়ে যায়।'] },
          ]}
        />
      </Sequence>

      {/* Scene 11: 1:40-1:50 — Chala, Baid & Last Fragment of Madhupur Sal Forest */}
      <Sequence from={3000} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={11}
          shot1={{
            image: 'bhawal-ep07/bhawal_cat_2.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: -12,
            endX: 12,
            startY: 0,
            endY: -6,
          }}
          shot2={{
            image: 'bhawal-ep07/madhupur_cat_1.jpg',
            startScale: 1.04,
            endScale: 1.14,
            startX: 12,
            endX: -12,
            startY: 0,
            endY: -6,
          }}
          shot3={{
            image: 'bhawal-ep07/madhupur_cat_4.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: 0,
            endX: 0,
            startY: 6,
            endY: -8,
          }}
          line1="মধুপুর শালবনের"
          line2="শেষ টুকরো"
          size1={116}
          size2={144}
          accentFirst
          statPill="উঁচু টিলা (চালা)  •  নিচু জলা (বাইদ)  •  ছোট লেক"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['উঁচু-নিচু টিলা, মাঝে নিচু জলা', 'আর ছোট লেক,'] },
            { startSec: 3.6, endSec: 7.2, lines: ['এই ভূমিই মধুপুর শালবনের', 'শেষ টুকরোগুলোর একটা ধরে রেখেছে।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['প্রকৃতির পুরনো রূপ এখানে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 12: 1:50-2:00 — Golden Forest Road + Animated Bangla Comment CTA */}
      <Sequence from={3300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={12}
          shot1={{
            image: 'bhawal-ep07/madhupur_cat_2.jpg',
            startScale: 1.03,
            endScale: 1.12,
            startX: -8,
            endX: 8,
            startY: 0,
            endY: -6,
            filter: 'brightness(1.06) contrast(1.09) saturate(1.18)',
          }}
          shot2={{
            image: 'bhawal-ep07/bhawal_road.jpg',
            startScale: 1.04,
            endScale: 1.13,
            startX: 0,
            endX: 0,
            startY: 6,
            endY: -8,
            filter: 'sepia(0.10) brightness(1.06) contrast(1.10) saturate(1.20)',
          }}
          shot3={{
            image: 'bhawal-ep07/bhawal_cat_12.jpg',
            startScale: 1.03,
            endScale: 1.12,
            startX: 8,
            endX: -8,
            startY: 0,
            endY: -6,
          }}
          line1="কমেন্টে লিখুন,"
          line2="গাজীপুরে কী দেখতে চান?"
          size1={112}
          size2={94}
          accentFirst={false}
          showCommentCard
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['ভাওয়ালের শালবন, গাজীপুরের সবুজ প্রাণ!', 'মতামত জানান।'] },
            { startSec: 3.6, endSec: 6.8, lines: ['কমেন্টে লিখুন, গাজীপুরের কোন জায়গা', 'আগে বিস্তারিত দেখতে চান,'] },
            { startSec: 6.8, endSec: 9.6, lines: ['সাফারি পার্ক নাকি রাজবাড়ি?'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact Bhawal National Park THUMBNAIL SPECS
export const BhawalThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#07140E',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark forest-emerald blurred backdrop derived from REAL Bhawal forest road */}
      <Img
        src={staticFile('bhawal-ep07/bhawal_road.jpg')}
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
          src={staticFile('bhawal-ep07/bhawal_road.jpg')}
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

      {/* Main Hook Text: পাঁচ হাজার (Yellow) / হেক্টর শালবন! (White) + ভাওয়াল জাতীয় উদ্যান + ১৯৮২ সালে ঘোষণা | ঢাকা থেকে ৪০ কিমি */}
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
            fontSize: 162,
            fontWeight: 700,
            lineHeight: 1.06,
            color: '#FFDA28',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 26px rgba(0, 0, 0, 0.84)',
          }}
        >
          পাঁচ হাজার
        </div>
        <div
          style={{
            fontSize: 152,
            fontWeight: 700,
            lineHeight: 1.05,
            color: '#FFFFFF',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 28px rgba(0, 0, 0, 0.88)',
            marginTop: 10,
          }}
        >
          হেক্টর শালবন!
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

        {/* White bold text: ভাওয়াল জাতীয় উদ্যান */}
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
          ভাওয়াল জাতীয় উদ্যান
        </div>

        {/* Smaller yellow text: ১৯৮২ সালে ঘোষণা | ঢাকা থেকে ৪০ কিমি */}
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
          ১৯৮২ সালে ঘোষণা  |  ঢাকা থেকে ৪০ কিমি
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
