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

// Exact coordinates on map_narayanganj_upazilas.jpg computed from official bd_districts.geojson
const UPAZILAS: Array<{ name: string; x: number; y: number; delaySec: number; color: string }> = [
  { name: '১. নারায়ণগঞ্জ সদর', x: 407, y: 1037, delaySec: 0.7, color: '#E2263C' },
  { name: '২. বন্দর', x: 462, y: 1125, delaySec: 1.9, color: '#009664' },
  { name: '৩. রূপগঞ্জ', x: 466, y: 724, delaySec: 3.1, color: '#1876CE' },
  { name: '৪. সোনারগাঁও', x: 644, y: 998, delaySec: 4.3, color: '#D97706' },
  { name: '৫. আড়াইহাজার', x: 705, y: 728, delaySec: 5.5, color: '#9333EA' },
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
          filter: shot.filter ?? 'brightness(1.05) contrast(1.08) saturate(1.12)',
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
          background: 'linear-gradient(180deg, rgba(6, 22, 34, 0.92) 0%, rgba(4, 14, 22, 0.96) 100%)',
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
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 1.32,
              color: '#FFFFFF',
              WebkitTextStroke: '3px #040D14',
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
        'linear-gradient(180deg, rgba(4, 14, 22, 0.78) 0%, rgba(4, 14, 22, 0.34) 24%, rgba(4, 14, 22, 0.0) 38%, rgba(4, 14, 22, 0.0) 66%, rgba(4, 12, 18, 0.72) 84%, rgba(4, 10, 14, 0.92) 100%)',
    }}
  />
);

// Scene 1 (0:00-0:10) — 3D Earth Zoom -> Bangladesh -> Narayanganj -> Panam City & Shitalakshya Port
const Scene1Hook: React.FC = () => {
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
  const placePill = interpolate(sec, [1.55, 1.85, 2.65, 2.82], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const seriesOp = interpolate(sec, [3.05, 3.45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endFade = interpolate(frame, [SCENE_FRAMES - 8, SCENE_FRAMES], [1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14', opacity: endFade, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {sec < 2.95 && (
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('narayanganj-ep11/scene1_earth_zoom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      {sec >= 2.82 && (
        <>
          {renderShot(
            {
              image: 'narayanganj-ep11/panam_01.jpg',
              startScale: 1.03,
              endScale: 1.15,
              startX: -12,
              endX: 10,
              startY: 0,
              endY: -6,
            },
            p1,
            1,
          )}
          {blend > 0.005 &&
            renderShot(
              {
                image: 'narayanganj-ep11/shitalakshya_port_03.jpg',
                startScale: 1.04,
                endScale: 1.15,
                startX: 10,
                endX: -10,
                startY: 0,
                endY: -6,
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
      {placePill > 0.02 && (
        <div style={{ position: 'absolute', top: 1050, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: placePill }}>
          <div style={{ background: 'linear-gradient(180deg, #008A5A, #00583A)', border: '3px solid #FFE07A', borderRadius: 999, padding: '12px 42px', boxShadow: '0 12px 30px rgba(0,0,0,0.7)' }}>
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>নারায়ণগঞ্জ  •  শীতলক্ষ্যার পাড়</span>
          </div>
        </div>
      )}
      {seriesOp > 0.02 && (
        <div style={{ position: 'absolute', top: 454, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: seriesOp }}>
          <div style={{ background: 'rgba(6, 22, 34, 0.88)', border: '3px solid rgba(255, 224, 118, 0.9)', borderRadius: 999, padding: '10px 36px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশের ৬৪ জেলা  •  পর্ব ৩</span>
          </div>
        </div>
      )}

      {flashAlpha > 0.01 && <AbsoluteFill style={{ backgroundColor: '#FCFBF8', opacity: flashAlpha }} />}

      <HeadlineBlock line1="সবচেয়ে ছোট" line2="জেলা!" size1={134} size2={164} accentFirst instant />

      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['দেশের সবচেয়ে ছোট জেলা,', 'অথচ এখানেই ছিল বাংলার রাজধানী!'] },
          { startSec: 3.8, endSec: 7.2, lines: ['এটা নারায়ণগঞ্জ, শীতলক্ষ্যার পাড়ের বন্দরনগর!'] },
          { startSec: 7.2, endSec: 9.6, lines: ['চলুন, ঘুরে দেখি এই জেলা।'] },
        ]}
      />
      <ProgressStrip sceneId={1} />
    </AbsoluteFill>
  );
};

// Scene 2 (0:10-0:20) — আয়তন ও জনসংখ্যা (684 sq km, ~3.9M people)
const Scene2AreaPop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.8, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.8, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A2648', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'narayanganj-ep11/map_bd_narayanganj.jpg', startScale: 1.0, endScale: 1.24, startX: 0, endX: -12, startY: 0, endY: 10 }, p1, 1)}
      {blend > 0.005 && renderShot({ image: 'narayanganj-ep11/map_dhaka_narayanganj_split.jpg', startScale: 1.02, endScale: 1.15, startX: 0, endX: 0, startY: 8, endY: -10 }, p2, blend)}
      <DocScrim />

      <div
        style={{
          position: 'absolute',
          left: 54,
          right: 54,
          top: 520,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.86, 1])})`,
        }}
      >
        <div
          style={{
            width: 900,
            background: 'linear-gradient(180deg, rgba(6, 22, 34, 0.94) 0%, rgba(4, 14, 22, 0.97) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 32,
            padding: '28px 34px',
            boxShadow: '0 22px 52px rgba(0,0,0,0.70)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 700, color: '#FFE07A' }}>আয়তনে ক্ষুদ্রতম, জনসংখ্যায় ঘনতম</div>
          <div style={{ display: 'flex', gap: 18, marginTop: 18 }}>
            <div style={{ flex: 1, background: 'rgba(226, 38, 60, 0.22)', border: '2px solid #FCA5A5', borderRadius: 20, padding: '16px 12px' }}>
              <div style={{ fontSize: 54, fontWeight: 700, color: '#FFE036', lineHeight: 1.05 }}>৬৮৪</div>
              <div style={{ fontSize: 29, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>বর্গ কিমি (সবচেয়ে ছোট)</div>
            </div>
            <div style={{ flex: 1, background: 'rgba(0, 150, 100, 0.22)', border: '2px solid #4ADE80', borderRadius: 20, padding: '16px 12px' }}>
              <div style={{ fontSize: 54, fontWeight: 700, color: '#4ADE80', lineHeight: 1.05 }}>~৩৯ লাখ</div>
              <div style={{ fontSize: 29, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>মানুষ (শীর্ষ ঘনবসতি)</div>
            </div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="৬৮৪ বর্গ কিমি," line2="৩৯ লাখ মানুষ" size1={118} size2={116} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.0, lines: ['মাত্র ছয়শো চুরাশি বর্গ কিলোমিটার আয়তন,', 'দেশের সবচেয়ে ছোট জেলা।'] },
          { startSec: 4.0, endSec: 7.2, lines: ['অথচ মানুষ থাকে প্রায় ঊনচল্লিশ লাখ!'] },
          { startSec: 7.2, endSec: 9.6, lines: ['ঘনবসতির দিকেও সবার ওপরে।'] },
        ]}
      />
      <ProgressStrip sceneId={2} />
    </AbsoluteFill>
  );
};

// Scene 3 (0:20-0:30) — জেলা গঠন (১৫ ফেব্রুয়ারি ১৯৮৪) ও ৫ উপজেলা
const Scene3Upazilas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const prog = interpolate(sec, [0, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A2648', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'narayanganj-ep11/map_narayanganj_upazilas.jpg', startScale: 1.0, endScale: 1.08, startX: 0, endX: 0, startY: 0, endY: 0 }, prog, 1)}
      <DocScrim />

      <div style={{ position: 'absolute', left: 38, right: 38, top: 454, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(6, 22, 34, 0.90)', border: '3px solid #FFE036', borderRadius: 999, padding: '12px 34px', boxShadow: '0 10px 26px rgba(0,0,0,0.55)', textAlign: 'center' }}>
          <span style={{ fontSize: 33, fontWeight: 700, color: '#FFE036' }}>১৫ ফেব্রুয়ারি ১৯৮৪: জেলা গঠন  •  ৫টি উপজেলা</span>
        </div>
      </div>

      {UPAZILAS.map((u) => {
        const s = spring({ frame: Math.max(0, frame - Math.round(u.delaySec * fps)), fps, config: { damping: 14, stiffness: 135 } });
        if (s <= 0.02) return null;
        return (
          <div
            key={u.name}
            style={{
              position: 'absolute',
              left: u.x,
              top: u.y,
              transform: `translate(-50%, -50%) scale(${interpolate(s, [0, 1], [0.55, 1])})`,
              opacity: interpolate(s, [0, 1], [0, 1]),
            }}
          >
            <div
              style={{
                background: u.color,
                border: '3px solid #FFF3B0',
                borderRadius: 999,
                padding: '9px 24px',
                boxShadow: '0 10px 24px rgba(0,0,0,0.65)',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ fontSize: 31, fontWeight: 700, color: '#FFFFFF' }}>{u.name}</span>
            </div>
          </div>
        );
      })}

      <HeadlineBlock line1="পাঁচ" line2="উপজেলা" size1={146} size2={156} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.0, lines: ['উনিশশো চুরাশি সালের পনেরোই ফেব্রুয়ারি', 'জেলা হয় নারায়ণগঞ্জ।'] },
          { startSec: 4.0, endSec: 9.6, lines: ['উপজেলা পাঁচটা— সদর, বন্দর, রূপগঞ্জ,', 'সোনারগাঁও আর আড়াইহাজার।'] },
        ]}
      />
      <ProgressStrip sceneId={3} />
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
    ? spring({ frame: Math.max(0, frame - 108), fps, config: { damping: 15, stiffness: 120 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141C', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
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
              background: 'rgba(6, 22, 34, 0.89)',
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
      {showCommentCard && frame >= 108 && (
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
              background: 'linear-gradient(180deg, rgba(6, 22, 34, 0.95) 0%, rgba(4, 14, 22, 0.97) 100%)',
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
                বাংলাদেশের ৬৪ জেলা  •  নারায়ণগঞ্জ
              </div>
            </div>
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.10)',
                border: '2px solid rgba(255,255,255,0.28)',
                borderRadius: 20,
                padding: '18px 24px',
                fontSize: 35,
                fontWeight: 700,
                color: '#FFFFFF',
                lineHeight: 1.35,
              }}
            >
              কমেন্টে লিখুন, নারায়ণগঞ্জের কোন জায়গা আগে বিস্তারিত দেখতে চান?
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
                ১. পানাম নগর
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
                ২. সোনারগাঁও জাদুঘর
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

export const NarayanganjDistrict120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14' }}>
      <Audio src={staticFile('narayanganj-ep11/audio_mix_120s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — 3D Earth Zoom + Hook */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1Hook />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Area (684 sq km) & Population (~3.9M) */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <Scene2AreaPop />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — District Formation (15 Feb 1984) & 5 Upazilas */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <Scene3Upazilas />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Shitalakshya River Port */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={4}
          shot1={{ image: 'narayanganj-ep11/shitalakshya_port_03.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'narayanganj-ep11/shitalakshya_port_01.jpg', startScale: 1.04, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -6 }}
          shot3={{ image: 'narayanganj-ep11/shitalakshya_river.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 6, endY: -8 }}
          line1="শীতলক্ষ্যার"
          line2="বন্দরনগর"
          size1={134}
          size2={146}
          accentFirst={false}
          statPill="দেশের প্রাচীন নদীবন্দর  •  বাণিজ্য ও নৌযানের প্রাণ"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['শীতলক্ষ্যা নদীর পাড়ে', 'দেশের প্রাচীন নদীবন্দরগুলোর একটা।'] },
            { startSec: 3.6, endSec: 7.0, lines: ['নদীই এই শহরের প্রাণ, বাণিজ্যের ধমনী।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['জাহাজ আর নৌকায় মুখর থাকে ঘাট।'] },
          ]}
        />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — Dundee of the East (Jute Mills -> Knitwear) */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={5}
          shot1={{ image: 'narayanganj-ep11/jute_mill_1906.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6, filter: 'sepia(0.18) brightness(1.00) contrast(1.10)' }}
          shot2={{ image: 'narayanganj-ep11/jute_processing.jpg', startScale: 1.03, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -6 }}
          shot3={{ image: 'narayanganj-ep11/garment_1.jpg', startScale: 1.04, endScale: 1.14, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot4={{ image: 'narayanganj-ep11/garment_bd.jpg', startScale: 1.04, endScale: 1.15, startX: 0, endX: 0, startY: 6, endY: -8 }}
          line1="প্রাচ্যের"
          line2="ডান্ডি"
          size1={144}
          size2={164}
          accentFirst
          statPill="পাটকল থেকে বিশ্বমানের নিটওয়্যার পোশাক রপ্তানি"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['পাটকলের জন্য নারায়ণগঞ্জকে', 'বলা হতো প্রাচ্যের ডান্ডি।'] },
            { startSec: 3.6, endSec: 7.0, lines: ['আজ এখানকার নিটওয়্যার পোশাক', 'যায় সারা বিশ্বে।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['শিল্পই এই জেলার পরিচয়।'] },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — Sonargaon Old Capital (Isa Khan) */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={6}
          shot1={{ image: 'narayanganj-ep11/sardar_bari.jpg', startScale: 1.03, endScale: 1.15, startX: -12, endX: 12, startY: 0, endY: -6 }}
          shot2={{ image: 'narayanganj-ep11/goaldi_mosque_front.jpg', startScale: 1.04, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -6 }}
          shot3={{ image: 'narayanganj-ep11/sonakanda_fort.jpg', startScale: 1.03, endScale: 1.14, startX: -8, endX: 8, startY: 0, endY: -6 }}
          line1="সোনারগাঁও,"
          line2="পুরনো রাজধানী"
          size1={134}
          size2={122}
          accentFirst
          statPill="ঈসা খাঁর আমলে বাংলার রাজধানী  •  বারো ভূঁইয়ার কেন্দ্র"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['এই জেলার সোনারগাঁও ছিল', 'ঈসা খাঁর আমলে বাংলার রাজধানী।'] },
            { startSec: 3.6, endSec: 7.0, lines: ['বারো ভূঁইয়ার নেতা শাসন করতেন এখান থেকে।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['মুঘলদের রুখে দিয়েছিলেন তিনি।'] },
          ]}
        />
      </Sequence>

      {/* Scene 7: 1:00-1:10 — Panam City (52 Merchant Houses) */}
      <Sequence from={1800} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={7}
          shot1={{ image: 'narayanganj-ep11/panam_01.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'narayanganj-ep11/panam_02.jpg', startScale: 1.04, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -6 }}
          shot3={{ image: 'narayanganj-ep11/panam_03.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 6, endY: -8 }}
          line1="পানাম"
          line2="নগর"
          size1={150}
          size2={164}
          accentFirst={false}
          statPill="উনিশ শতকের বণিকদের প্রায় ৫২টি ঐতিহাসিক বাড়ি"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['পানাম নগরে এক রাস্তার দুই পাশে দাঁড়িয়ে', 'উনিশ শতকের বণিকদের প্রায় বাহান্নটা বাড়ি।'] },
            { startSec: 4.0, endSec: 7.0, lines: ['যেন থেমে যাওয়া এক শহর!'] },
            { startSec: 7.0, endSec: 9.6, lines: ['হাঁটলেই মনে হয় পুরনো দিনে ফিরে গেছেন।'] },
          ]}
        />
      </Sequence>

      {/* Scene 8: 1:10-1:20 — Bangladesh Folk Art & Crafts Museum, Sonargaon */}
      <Sequence from={2100} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={8}
          shot1={{ image: 'narayanganj-ep11/sardar_bari.jpg', startScale: 1.04, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -6, objectPosition: '58% 46%' }}
          shot2={{ image: 'narayanganj-ep11/sonargaon_museum.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 8, endY: -8, objectPosition: '50% 42%' }}
          line1="লোক ও কারুশিল্প"
          line2="জাদুঘর"
          size1={116}
          size2={148}
          accentFirst
          statPill="সোনারগাঁও  •  লেক, বাগান ও লোকসংস্কৃতির ভান্ডার"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['সোনারগাঁওয়েই বাংলাদেশ লোক ও কারুশিল্প জাদুঘর,', 'জমিদার বাড়ি ঘিরে লেক আর বাগান।'] },
            { startSec: 4.0, endSec: 7.0, lines: ['লোকসংস্কৃতির ভান্ডার এটা।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['সারা দেশের কারুশিল্প মেলে এখানে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 9: 1:20-1:30 — Goaldi Mosque (1519) & Mughal River Forts */}
      <Sequence from={2400} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={9}
          shot1={{ image: 'narayanganj-ep11/goaldi_mosque_side.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'narayanganj-ep11/hajiganj_fort.jpg', startScale: 1.03, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -6 }}
          shot3={{ image: 'narayanganj-ep11/sonakanda_fort.jpg', startScale: 1.04, endScale: 1.14, startX: 0, endX: 0, startY: 6, endY: -8 }}
          line1="গোয়ালদি মসজিদ,"
          line2="১৫১৯"
          size1={116}
          size2={164}
          accentFirst
          statPill="১৫১৯: গোয়ালদি মসজিদ  •  হাজীগঞ্জ ও সোনাকান্দা মুঘল দুর্গ"
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['পনেরোশো ঊনিশ সালের গোয়ালদি মসজিদ আজও দাঁড়িয়ে।'] },
            { startSec: 3.4, endSec: 7.0, lines: ['নদী পাহারায় হাজীগঞ্জ আর সোনাকান্দার মুঘল দুর্গ।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['জলদস্যু ঠেকাতেই বানানো হয়েছিল এগুলো।'] },
          ]}
        />
      </Sequence>

      {/* Scene 10: 1:30-1:40 — Jamdani Weaving in Rupganj (UNESCO Craft) */}
      <Sequence from={2700} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={10}
          shot1={{ image: 'narayanganj-ep11/jamdani_weaving.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 8, endY: -8, objectPosition: '50% 45%' }}
          shot2={{ image: 'narayanganj-ep11/jamdani_sari.jpg', startScale: 1.04, endScale: 1.15, startX: -10, endX: 10, startY: 0, endY: -6 }}
          line1="জামদানির"
          line2="গ্রাম"
          size1={142}
          size2={164}
          accentFirst={false}
          statPill="রূপগঞ্জের হাতে বোনা জামদানি  •  ইউনেস্কো স্বীকৃত কারুশিল্প"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['রূপগঞ্জে তাঁতিরা হাতে বোনেন', 'বিশ্ববিখ্যাত জামদানি শাড়ি।'] },
            { startSec: 3.8, endSec: 7.0, lines: ['এই কারুশিল্প পেয়েছে ইউনেস্কোর স্বীকৃতি।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['একটা শাড়িতেই লুকিয়ে থাকে শত শত নকশা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 11: 1:40-1:50 — Small District, Big Story Montage */}
      <Sequence from={3000} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={11}
          shot1={{ image: 'narayanganj-ep11/panam_02.jpg', startScale: 1.03, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot2={{ image: 'narayanganj-ep11/shitalakshya_port_03.jpg', startScale: 1.03, endScale: 1.13, startX: 8, endX: -8, startY: 0, endY: -6 }}
          shot3={{ image: 'narayanganj-ep11/jute_processing.jpg', startScale: 1.03, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -6 }}
          shot4={{ image: 'narayanganj-ep11/jamdani_weaving.jpg', startScale: 1.03, endScale: 1.13, startX: 0, endX: 0, startY: 6, endY: -6, objectPosition: '50% 45%' }}
          line1="ছোট জেলা,"
          line2="বড় গল্প"
          size1={138}
          size2={156}
          accentFirst
          statPill="রাজধানী  •  বন্দর  •  পাটকল  •  জামদানি — ইতিহাস ও শিল্প"
          subtitles={[
            { startSec: 0.0, endSec: 4.8, lines: ['ছোট্ট জেলা, অথচ রাজধানী, বন্দর,', 'পাটকল আর জামদানি, সব গল্প একসাথে।'] },
            { startSec: 4.8, endSec: 9.6, lines: ['নারায়ণগঞ্জ মানেই ইতিহাস আর শিল্প।'] },
          ]}
        />
      </Sequence>

      {/* Scene 12: 1:50-2:00 — Golden Light over Shitalakshya & Panam City + Comment CTA */}
      <Sequence from={3300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={12}
          shot1={{ image: 'narayanganj-ep11/shitalakshya_port_03.jpg', startScale: 1.03, endScale: 1.12, startX: -8, endX: 8, startY: 0, endY: -6, filter: 'sepia(0.10) brightness(1.06) contrast(1.08) saturate(1.18)' }}
          shot2={{ image: 'narayanganj-ep11/panam_01.jpg', startScale: 1.04, endScale: 1.13, startX: 8, endX: -8, startY: 0, endY: -6, filter: 'sepia(0.08) brightness(1.06) contrast(1.08) saturate(1.16)' }}
          line1="কমেন্টে লিখুন,"
          line2="নারায়ণগঞ্জে কী দেখতে চান?"
          size1={112}
          size2={88}
          accentFirst={false}
          showCommentCard
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['নারায়ণগঞ্জ,', 'সবচেয়ে ছোট জেলার সবচেয়ে বড় গল্প!'] },
            { startSec: 3.4, endSec: 6.8, lines: ['কমেন্টে লিখুন, কোন জায়গা', 'আগে বিস্তারিত দেখতে চান,'] },
            { startSec: 6.8, endSec: 9.6, lines: ['পানাম নগর নাকি সোনারগাঁও জাদুঘর?'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact THUMBNAIL SPECS
export const NarayanganjThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0A1016',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark blurred backdrop derived from REAL Panam City house photo */}
      <Img
        src={staticFile('narayanganj-ep11/panam_01.jpg')}
        style={{
          position: 'absolute',
          inset: -40,
          width: 'calc(100% + 80px)',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          filter: 'blur(34px) brightness(0.28) saturate(1.15)',
        }}
      />

      {/* Upper half: REAL Wikimedia Commons photo of Panam City merchant house, sharp and bright */}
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
          src={staticFile('narayanganj-ep11/panam_01.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 42%',
            filter: 'brightness(1.08) contrast(1.10) saturate(1.14)',
          }}
        />
      </div>

      {/* Top badge scrim + rich lower readability wash */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8, 12, 16, 0.56) 0%, rgba(8, 12, 16, 0.0) 15%, rgba(8, 12, 16, 0.0) 44%, rgba(8, 10, 12, 0.72) 60%, rgba(5, 7, 10, 0.90) 100%)',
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

      {/* Top Red Rounded Badge: বাংলাদেশের ৬৪ জেলা | নারায়ণগঞ্জ */}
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
            বাংলাদেশের ৬৪ জেলা  |  নারায়ণগঞ্জ
          </span>
        </div>
      </div>

      {/* Main Hook Text: সবচেয়ে ছোট (Yellow) / জেলা! (White) + নারায়ণগঞ্জ + এখানেই ছিল বাংলার রাজধানী */}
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
            fontSize: 138,
            fontWeight: 700,
            lineHeight: 1.08,
            color: '#FFDA28',
            WebkitTextStroke: '15px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 26px rgba(0, 0, 0, 0.84)',
          }}
        >
          সবচেয়ে ছোট
        </div>
        <div
          style={{
            fontSize: 168,
            fontWeight: 700,
            lineHeight: 1.05,
            color: '#FFFFFF',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 28px rgba(0, 0, 0, 0.88)',
            marginTop: 8,
          }}
        >
          জেলা!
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

        {/* White bold text: নারায়ণগঞ্জ */}
        <div
          style={{
            fontSize: 102,
            fontWeight: 700,
            lineHeight: 1.12,
            color: '#FFFFFF',
            WebkitTextStroke: '9px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 20px rgba(0, 0, 0, 0.78)',
          }}
        >
          নারায়ণগঞ্জ
        </div>

        {/* Smaller yellow text: এখানেই ছিল বাংলার রাজধানী */}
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
          এখানেই ছিল বাংলার রাজধানী
        </div>
      </div>

      {/* Bottom Black Rounded Strip with White Text: কমেন্টে লিখুন, নারায়ণগঞ্জে কী দেখতে চান? */}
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
            কমেন্টে লিখুন, নারায়ণগঞ্জে কী দেখতে চান?
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
