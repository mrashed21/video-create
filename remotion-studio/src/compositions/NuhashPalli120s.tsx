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
  archivalCaption?: string;
  midStageTop?: number;
}

const SCENE_FRAMES = 300; // 10.0 seconds @ 30fps

const renderShot = (shot: ShotSpec, prog: number, opacity = 1) => {
  const scale = interpolate(prog, [0, 1], [shot.startScale, shot.endScale]);
  const tx = interpolate(prog, [0, 1], [shot.startX, shot.endX]);
  const ty = interpolate(prog, [0, 1], [shot.startY, shot.endY]);

  if (shot.archivalCaption) {
    return (
      <AbsoluteFill style={{ overflow: 'hidden', opacity, backgroundColor: '#09150E' }}>
        <Img
          src={staticFile(shot.image)}
          style={{
            position: 'absolute',
            inset: -40,
            width: 'calc(100% + 80px)',
            height: 'calc(100% + 80px)',
            objectFit: 'cover',
            filter: 'blur(30px) brightness(0.32) saturate(1.15)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 84,
            right: 84,
            top: 565,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              background: 'linear-gradient(180deg, rgba(10, 26, 17, 0.96), rgba(6, 15, 10, 0.98))',
              border: '5px solid #FFE07A',
              borderRadius: 28,
              padding: 18,
              boxShadow: '0 24px 54px rgba(0, 0, 0, 0.76)',
            }}
          >
            <div style={{ width: '100%', height: 690, overflow: 'hidden', borderRadius: 16, backgroundColor: '#0E1E14' }}>
              <Img
                src={staticFile(shot.image)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: shot.objectPosition ?? 'center 22%',
                  transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
                  filter: shot.filter ?? 'brightness(1.03) contrast(1.08) saturate(1.08)',
                }}
              />
            </div>
            <div
              style={{
                marginTop: 14,
                textAlign: 'center',
                fontSize: 31,
                fontWeight: 700,
                color: '#FFE07A',
                fontFamily: "'Hind Siliguri', sans-serif",
              }}
            >
              {shot.archivalCaption}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (shot.midStageTop !== undefined) {
    return (
      <AbsoluteFill style={{ overflow: 'hidden', opacity, backgroundColor: '#07140D' }}>
        <Img
          src={staticFile(shot.image)}
          style={{
            position: 'absolute',
            inset: -40,
            width: 'calc(100% + 80px)',
            height: 'calc(100% + 80px)',
            objectFit: 'cover',
            filter: 'blur(32px) brightness(0.26)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: shot.midStageTop,
            bottom: 180,
            overflow: 'hidden',
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 14%, #000 84%, transparent 100%)',
            maskImage: 'linear-gradient(180deg, transparent 0%, #000 14%, #000 84%, transparent 100%)',
          }}
        >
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
        </div>
      </AbsoluteFill>
    );
  }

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
          filter: shot.filter ?? 'brightness(1.04) contrast(1.08) saturate(1.12)',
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
          background: 'linear-gradient(180deg, rgba(6, 28, 17, 0.92) 0%, rgba(4, 16, 10, 0.96) 100%)',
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
              WebkitTextStroke: '3px #04100A',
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
        'linear-gradient(180deg, rgba(4, 18, 12, 0.78) 0%, rgba(4, 18, 12, 0.34) 24%, rgba(4, 18, 12, 0.0) 38%, rgba(4, 18, 12, 0.0) 66%, rgba(4, 16, 10, 0.70) 84%, rgba(4, 12, 8, 0.90) 100%)',
    }}
  />
);

// Scene 1 (0:00-0:10) — 3D Earth Zoom -> Bangladesh -> Gazipur -> Nuhash Palli Cottages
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

  const p1 = interpolate(sec, [2.82, 6.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [6.1, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [6.1, 6.9], [0, 1], {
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
          <OffthreadVideo src={staticFile('nuhash-palli-ep10/scene1_earth_zoom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      {sec >= 2.82 && (
        <>
          {renderShot(
            {
              image: 'nuhash-palli-ep10/nuhash_2.jpg',
              startScale: 1.03,
              endScale: 1.14,
              startX: -12,
              endX: 12,
              startY: 0,
              endY: -6,
              objectPosition: '38% 48%',
              filter: 'brightness(1.06) contrast(1.08) saturate(1.16)',
            },
            p1,
            1,
          )}
          {blend > 0.005 &&
            renderShot(
              {
                image: 'nuhash-palli-ep10/brishti_bilash_real.jpg',
                startScale: 1.02,
                endScale: 1.12,
                startX: 8,
                endX: -8,
                startY: 0,
                endY: -4,
                objectPosition: '50% 42%',
                midStageTop: 420,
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
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>গাজীপুর  •  পিরুজালী  •  নুহাশ পল্লী</span>
          </div>
        </div>
      )}
      {seriesOp > 0.02 && (
        <div style={{ position: 'absolute', top: 454, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: seriesOp }}>
          <div style={{ background: 'rgba(6, 26, 16, 0.88)', border: '3px solid rgba(255, 224, 118, 0.9)', borderRadius: 999, padding: '10px 36px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশের ৬৪ জেলা  •  গাজীপুর</span>
          </div>
        </div>
      )}

      {flashAlpha > 0.01 && <AbsoluteFill style={{ backgroundColor: '#FCFBF8', opacity: flashAlpha }} />}

      <HeadlineBlock line1="ভূত বিলাস," line2="বৃষ্টি বিলাস!" size1={142} size2={156} accentFirst instant />

      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['গাজীপুরের এক গ্রামে আছে', 'ভূত বিলাস আর বৃষ্টি বিলাস!'] },
          { startSec: 3.6, endSec: 6.8, lines: ['এটা হুমায়ূন আহমেদের নুহাশ পল্লী,'] },
          { startSec: 6.8, endSec: 9.6, lines: ['তাঁর নিজের হাতে গড়া স্বপ্নের বাড়ি!'] },
        ]}
      />
      <ProgressStrip sceneId={1} />
    </AbsoluteFill>
  );
};

// Scene 2 (0:10-0:20) — অবস্থান (Pirujali ~25 km from Gazipur Sadar -> Sal forest path -> Gate)
const Scene2Location: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b1 = interpolate(sec, [4.2, 5.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const b2 = interpolate(sec, [7.2, 8.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.2, 8.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p3 = interpolate(sec, [7.2, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pinSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });
  const pinFadeOut = interpolate(sec, [4.0, 4.6], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A2418', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'nuhash-palli-ep10/map_dhaka_gazipur_split.jpg', startScale: 1.0, endScale: 1.18, startX: 0, endX: 0, startY: 10, endY: -18 }, p1, 1)}
      {b1 > 0.005 && renderShot({ image: 'nuhash-palli-ep10/nuhash_road.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 8, endY: -8 }, p2, b1)}
      {b2 > 0.005 && renderShot({ image: 'nuhash-palli-ep10/nuhash_gate.jpg', startScale: 1.03, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -6 }, p3, b2)}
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
            <span style={{ fontSize: 42, fontWeight: 700, color: '#FFFFFF' }}>★ নুহাশ পল্লী (পিরুজালী গ্রাম)</span>
          </div>
          <div style={{ width: 6, height: 42, backgroundColor: '#FFE07A', borderRadius: 999 }} />
          <div style={{ background: 'rgba(8, 22, 16, 0.92)', border: '3px solid #FFE036', borderRadius: 999, padding: '10px 34px', boxShadow: '0 10px 24px rgba(0,0,0,0.55)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFE036' }}>গাজীপুর সদর থেকে প্রায় ২৫ কিমি</span>
          </div>
          <div style={{ width: 6, height: 42, backgroundColor: '#FFE07A', borderRadius: 999 }} />
          <div style={{ background: 'linear-gradient(180deg, #1E7AD2, #124C8C)', border: '3px solid #E2F1FF', borderRadius: 999, padding: '12px 42px', boxShadow: '0 10px 24px rgba(0,0,0,0.55)' }}>
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>গাজীপুর সদর</span>
          </div>
        </div>
      )}

      <HeadlineBlock line1="নুহাশ পল্লী" line2="পিরুজালী" size1={136} size2={146} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.2, lines: ['গাজীপুর সদর থেকে প্রায় পঁচিশ কিলোমিটার দূরে', 'পিরুজালী গ্রামে এই নুহাশ পল্লী।'] },
          { startSec: 4.2, endSec: 9.6, lines: ['শালবনের পথ পেরিয়ে', 'সবুজের ভেতর লুকানো এক জগৎ।'] },
        ]}
      />
      <ProgressStrip sceneId={2} />
    </AbsoluteFill>
  );
};

// Scene 3 (0:20-0:30) — নাম ও আয়তন (22 bigha -> ~40 bigha, named after son Nuhash)
const Scene3NameAndSize: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.8, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.8, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#07170E', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'nuhash-palli-ep10/wiki_nuhash_2.jpg', startScale: 1.03, endScale: 1.14, startX: -12, endX: 10, startY: 0, endY: -6, objectPosition: '28% 40%' }, p1, 1)}
      {blend > 0.005 && renderShot({ image: 'nuhash-palli-ep10/nuhash_1.jpg', startScale: 1.04, endScale: 1.15, startX: 10, endX: -10, startY: 0, endY: -6 }, p2, blend)}
      <DocScrim />

      <div
        style={{
          position: 'absolute',
          left: 58,
          right: 58,
          top: 462,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.86, 1])})`,
        }}
      >
        <div
          style={{
            width: 890,
            background: 'linear-gradient(180deg, rgba(6, 26, 16, 0.93) 0%, rgba(4, 15, 10, 0.96) 100%)',
            border: '3.5px solid #FFE036',
            borderRadius: 28,
            padding: '22px 30px',
            boxShadow: '0 18px 42px rgba(0,0,0,0.65)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 33, fontWeight: 700, color: '#FFE07A' }}>
            পুত্র নুহাশের নামে নামকরণ
          </div>
          <div style={{ display: 'flex', gap: 18, marginTop: 14 }}>
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,224,122,0.45)', borderRadius: 18, padding: '12px 14px' }}>
              <div style={{ fontSize: 48, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.05 }}>২২ বিঘা</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#D1FAE5', marginTop: 4 }}>শুরুর আয়তন</div>
            </div>
            <div style={{ flex: 1, background: 'rgba(0,150,100,0.22)', border: '2px solid #4ADE80', borderRadius: 18, padding: '12px 14px' }}>
              <div style={{ fontSize: 48, fontWeight: 700, color: '#FFE036', lineHeight: 1.05 }}>~৪০ বিঘা</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginTop: 4 }}>পরবর্তী বিস্তৃতি</div>
            </div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="ছেলের নামে" line2="বাগানবাড়ি" size1={132} size2={144} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.8, lines: ['ছেলে নুহাশের নামে এই বাগানবাড়ির', 'নাম রেখেছিলেন হুমায়ূন আহমেদ।'] },
          { startSec: 3.8, endSec: 6.8, lines: ['শুরুতে বাইশ বিঘা, পরে বেড়ে প্রায় চল্লিশ বিঘা।'] },
          { startSec: 6.8, endSec: 9.6, lines: ['নিজের মনের মতো করে সাজিয়েছিলেন প্রতিটা কোণ।'] },
        ]}
      />
      <ProgressStrip sceneId={3} />
    </AbsoluteFill>
  );
};

// Scene 7 (1:00-1:10) — বৃষ্টি বিলাস (Real Brishti Bilash sign + Real Rainy Day + Gentle Rain Streaks)
const Scene7BrishtiBilash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.6, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.6, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const drops = Array.from({ length: 18 }, (_, i) => {
    const x = ((i * 61 + 29) % 1040) + 20;
    const speed = 1.6 + (i % 4) * 0.35;
    const y = (((sec * 950 * speed) + i * 170) % 2100) - 180;
    return { x, y, len: 54 + (i % 3) * 22 };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#071412', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot({ image: 'nuhash-palli-ep10/brishti_bilash_real.jpg', startScale: 1.02, endScale: 1.12, startX: -8, endX: 8, startY: 0, endY: -4, objectPosition: '50% 42%', midStageTop: 420 }, p1, 1)}
      {blend > 0.005 && renderShot({ image: 'nuhash-palli-ep10/nuhash_rainy_day.jpg', startScale: 1.03, endScale: 1.14, startX: 10, endX: -10, startY: 0, endY: -6, filter: 'brightness(0.96) contrast(1.10) saturate(1.06)' }, p2, blend)}
      <DocScrim />

      {/* Gentle monsoon rain overlay */}
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.34 }}>
        {drops.map((d, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: d.x,
              top: d.y,
              width: 2.5,
              height: d.len,
              borderRadius: 999,
              background: 'linear-gradient(180deg, rgba(220,245,255,0), rgba(220,245,255,0.85))',
              transform: 'rotate(8deg)',
            }}
          />
        ))}
      </AbsoluteFill>

      <div style={{ position: 'absolute', left: 38, right: 38, top: 458, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(6, 26, 18, 0.89)', border: '3px solid #FFE036', borderRadius: 999, padding: '12px 34px', boxShadow: '0 10px 26px rgba(0,0,0,0.55)', textAlign: 'center' }}>
          <span style={{ fontSize: 33, fontWeight: 700, color: '#FFE036' }}>বৃষ্টি আর জোছনা দেখার কাঠের ঘর</span>
        </div>
      </div>

      <HeadlineBlock line1="বৃষ্টি" line2="বিলাস" size1={148} size2={162} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['বৃষ্টি বিলাস বানানো হয়েছিল', 'বৃষ্টি দেখার জন্য।'] },
          { startSec: 3.6, endSec: 7.0, lines: ['বারান্দায় বসে বৃষ্টি আর জোছনা দেখতেন লেখক,', 'মুগ্ধ হয়ে।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['বৃষ্টি আর চাঁদ, দুটোই ছিল তাঁর প্রিয়।'] },
        ]}
      />
      <ProgressStrip sceneId={7} />
    </AbsoluteFill>
  );
};

// Scene 8 (1:10-1:20) — ভূত বিলাস (Moonlit Midnight Pondside Cottage Mood)
const Scene8BhutBilash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p1 = interpolate(sec, [0, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const moonPulse = 0.82 + 0.18 * Math.sin(sec * 2.1);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050B16', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'nuhash-palli-ep10/nuhash_2.jpg',
          startScale: 1.04,
          endScale: 1.18,
          startX: -10,
          endX: 16,
          startY: 0,
          endY: -10,
          objectPosition: '36% 48%',
          filter: 'brightness(0.62) contrast(1.22) saturate(0.72) sepia(0.18) hue-rotate(175deg)',
        },
        p1,
        1,
      )}
      {/* Silvery moonlight wash */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 72% 38%, rgba(186, 224, 255, 0.24) 0%, rgba(16, 32, 62, 0.22) 48%, rgba(4, 10, 20, 0.55) 100%)',
          opacity: moonPulse,
        }}
      />
      <DocScrim />

      <div style={{ position: 'absolute', left: 38, right: 38, top: 458, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(10, 18, 36, 0.90)', border: '3px solid #FFE036', borderRadius: 999, padding: '12px 34px', boxShadow: '0 10px 26px rgba(0,0,0,0.60)', textAlign: 'center' }}>
          <span style={{ fontSize: 33, fontWeight: 700, color: '#FFE036' }}>দিঘির পাশের কটেজ  •  মাঝরাতে ভূত দেখার গল্প</span>
        </div>
      </div>

      <HeadlineBlock line1="ভূত" line2="বিলাস!" size1={154} size2={166} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.4, lines: ['দিঘির পাশেই ভূত বিলাস,', 'নাম শুনেই হাসি পায়।'] },
          { startSec: 3.4, endSec: 7.0, lines: ['মাঝরাতে বারান্দায় বসে ভূত দেখার আশা করতেন', 'হুমায়ূন আহমেদ!'] },
          { startSec: 7.0, endSec: 9.6, lines: ['এমন মজার নাম আর কোথায় পাবেন?'] },
        ]}
      />
      <ProgressStrip sceneId={8} />
    </AbsoluteFill>
  );
};

// Scene 11 (1:40-1:50) — শেষ ঠিকানা (Quiet Respectful Memorial Under Litchi Trees)
const Scene11FinalRestingPlace: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.8, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.8, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A140D', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'nuhash-palli-ep10/nuhash_sculpture_real.jpg',
          startScale: 1.01,
          endScale: 1.07,
          startX: 0,
          endX: 0,
          startY: 0,
          endY: -6,
          objectPosition: '50% 28%',
          filter: 'sepia(0.14) brightness(0.95) contrast(1.06)',
          archivalCaption: 'বৃক্ষপ্রেমী হুমায়ূন আহমেদ (১৯৪৮ – ২০১২)',
        },
        p1,
        1,
      )}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'nuhash-palli-ep10/bhawal_sal.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: -8,
            endX: 8,
            startY: 0,
            endY: -6,
            filter: 'sepia(0.10) brightness(0.88) contrast(1.06)',
          },
          p2,
          blend,
        )}
      <DocScrim />

      {sec >= 4.6 && (
        <div
          style={{
            position: 'absolute',
            left: 58,
            right: 58,
            top: 675,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(sec, [4.6, 5.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * interpolate(cardSpring, [0, 1], [0, 1]),
          }}
        >
          <div
            style={{
              width: 880,
              background: 'linear-gradient(180deg, rgba(14, 24, 17, 0.94) 0%, rgba(7, 14, 10, 0.97) 100%)',
              border: '3.5px solid #FFE07A',
              borderRadius: 32,
              padding: '32px 36px',
              textAlign: 'center',
              boxShadow: '0 22px 52px rgba(0,0,0,0.72)',
            }}
          >
            <div style={{ fontSize: 38, fontWeight: 700, color: '#FFE07A' }}>১৯ জুলাই ২০১২</div>
            <div style={{ fontSize: 56, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.18, marginTop: 10 }}>
              লিচু গাছের নিচে চিরনিদ্রা
            </div>
            <div style={{ fontSize: 34, fontWeight: 700, color: '#D1FAE5', marginTop: 14 }}>
              শেষ ইচ্ছায় নিজের প্রিয় নুহাশ পল্লীতেই সমাহিত
            </div>
          </div>
        </div>
      )}

      <HeadlineBlock line1="লিচু গাছের" line2="নিচে সমাধি" size1={134} size2={140} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.4, lines: ['দুই হাজার বারো সালে মারা যান হুমায়ূন আহমেদ।'] },
          { startSec: 3.4, endSec: 7.0, lines: ['শেষ ইচ্ছায় তাঁকে সমাহিত করা হয়', 'এই পল্লীর লিচু গাছের নিচে।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['ভক্তরা আজও আসেন ফুল নিয়ে।'] },
        ]}
      />
      <ProgressStrip sceneId={11} />
    </AbsoluteFill>
  );
};

// Reusable Documentary Photo Scene (1 to 3-shot smooth dissolve + optional stat pill + Scene 12 Bangla Comment CTA)
const PhotoDocScene: React.FC<{
  sceneId: number;
  shot1: ShotSpec;
  shot2?: ShotSpec;
  shot3?: ShotSpec;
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

  const shots = [shot1, shot2, shot3].filter((x): x is ShotSpec => Boolean(x));
  const segLen = 10.0 / shots.length;

  const commentSpring = showCommentCard
    ? spring({ frame: Math.max(0, frame - 108), fps, config: { damping: 15, stiffness: 120 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#07140D', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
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
              background: 'rgba(6, 26, 16, 0.89)',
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
              background: 'linear-gradient(180deg, rgba(8, 24, 16, 0.95) 0%, rgba(4, 14, 10, 0.97) 100%)',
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
                বাংলাদেশের ৬৪ জেলা  •  গাজীপুর সমাপ্ত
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
              কমেন্টে লিখুন, এরপর বাংলাদেশের কোন জেলা বিস্তারিত দেখতে চান?
            </div>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
              {['সিলেট', 'রাজশাহী', 'চট্টগ্রাম', 'খুলনা'].map((dist, idx) => (
                <div
                  key={dist}
                  style={{
                    flex: 1,
                    background: idx % 2 === 0
                      ? 'linear-gradient(180deg, #008A5A, #005B3C)'
                      : 'linear-gradient(180deg, #C81D34, #8E1022)',
                    border: '2.5px solid #FFE07A',
                    borderRadius: 16,
                    padding: '12px 10px',
                    textAlign: 'center',
                    fontSize: 30,
                    fontWeight: 700,
                    color: '#FFFFFF',
                  }}
                >
                  {dist}
                </div>
              ))}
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

export const NuhashPalli120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14' }}>
      <Audio src={staticFile('nuhash-palli-ep10/audio_mix_120s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — 3D Earth Zoom + Hook */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1Hook />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Location (Pirujali, 25 km from Gazipur Sadar) */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <Scene2Location />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — Name & Area (Son Nuhash, 22 -> 40 bigha) */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <Scene3NameAndSize />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Writer's Quiet Escape */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={4}
          shot1={{ image: 'nuhash-palli-ep10/humayun_ahmed_portrait.jpg', startScale: 1.01, endScale: 1.07, startX: 0, endX: 0, startY: 0, endY: -4, objectPosition: '50% 20%', archivalCaption: 'কথাসাহিত্যিক হুমায়ূন আহমেদ' }}
          shot2={{ image: 'nuhash-palli-ep10/wiki_nuhash_2.jpg', startScale: 1.04, endScale: 1.15, startX: -12, endX: 12, startY: 0, endY: -6, objectPosition: '28% 40%' }}
          shot3={{ image: 'nuhash-palli-ep10/bhawal_sal.jpg', startScale: 1.03, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -6 }}
          line1="লেখকের"
          line2="স্বপ্নের বাড়ি"
          size1={142}
          size2={138}
          accentFirst
          statPill="কোলাহল থেকে দূরে  •  প্রকৃতি, নীরবতা আর লেখার আশ্রয়"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['ঢাকার কোলাহল থেকে দূরে', 'এখানেই বসে লিখতেন তিনি।'] },
            { startSec: 3.6, endSec: 7.0, lines: ['প্রকৃতি, নীরবতা আর গল্প,', 'এই ছিল তাঁর পালানোর জায়গা।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['জীবনের বড় অংশ কেটেছে এখানেই।'] },
          ]}
        />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — Film/Drama Shooting Spot & Boishakhi Fair */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={5}
          shot1={{ image: 'nuhash-palli-ep10/scene5_filming.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 10, endY: -10 }}
          shot2={{ image: 'nuhash-palli-ep10/nuhash_gate.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }}
          line1="শুটিং স্পট"
          line2="নুহাশ পল্লী"
          size1={134}
          size2={146}
          accentFirst={false}
          statPill="নাটক ও চলচ্চিত্রের শুটিং  •  পহেলা বৈশাখে বৈশাখী মেলা"
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['তাঁর প্রায় সব নাটক আর চলচ্চিত্রের', 'শুটিং হয়েছে এখানেই।'] },
            { startSec: 3.6, endSec: 7.2, lines: ['পহেলা বৈশাখে বসত বৈশাখী মেলা,', 'জমত মানুষের ভিড়।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['উৎসবে মুখর হতো পুরো পল্লী।'] },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — Lilabati Dighi */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={6}
          shot1={{ image: 'nuhash-palli-ep10/nuhash_1.jpg', startScale: 1.03, endScale: 1.15, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'nuhash-palli-ep10/lilabati_dighi_real.jpg', startScale: 1.03, endScale: 1.13, startX: 8, endX: -8, startY: 0, endY: -4, objectPosition: '50% 60%' }}
          shot3={{ image: 'nuhash-palli-ep10/wiki_nuhash_1.jpg', startScale: 1.04, endScale: 1.14, startX: 0, endX: 0, startY: 6, endY: -8 }}
          line1="লীলাবতী"
          line2="দিঘি"
          size1={144}
          size2={164}
          accentFirst
          statPill="কাঠের সেতু ও কৃত্রিম দ্বীপ  •  হারানো কন্যা লীলাবতীর নামে"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['পল্লীর উত্তরে লীলাবতী দিঘি,', 'ওপরে কাঠের সেতু, মাঝখানে কৃত্রিম দ্বীপ।'] },
            { startSec: 4.0, endSec: 9.6, lines: ['নামটা জন্মের আগেই হারানো', 'কন্যা লীলাবতীর নামে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 7: 1:00-1:10 — Brishti Bilash */}
      <Sequence from={1800} durationInFrames={SCENE_FRAMES}>
        <Scene7BrishtiBilash />
      </Sequence>

      {/* Scene 8: 1:10-1:20 — Bhut Bilash */}
      <Sequence from={2100} durationInFrames={SCENE_FRAMES}>
        <Scene8BhutBilash />
      </Sequence>

      {/* Scene 9: 1:20-1:30 — Sculptures & Tree House */}
      <Sequence from={2400} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={9}
          shot1={{ image: 'nuhash-palli-ep10/nuhash_dinosaur.jpg', startScale: 1.03, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot2={{ image: 'nuhash-palli-ep10/nuhash_mermaid.jpg', startScale: 1.03, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -6 }}
          shot3={{ image: 'nuhash-palli-ep10/scene9_treehouse.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 10, endY: -10 }}
          line1="ভাস্কর্য আর"
          line2="ট্রি হাউস"
          size1={134}
          size2={148}
          accentFirst
          statPill="মা ও শিশু  •  ভূত-ব্যাঙ ও ডাইনোসর মূর্তি  •  ট্রি হাউস"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['চারদিকে ছড়ানো ভাস্কর্য, প্রবেশপথে মা ও শিশু,', 'আছে ভূত আর ব্যাঙের মূর্তি।'] },
            { startSec: 4.0, endSec: 7.2, lines: ['গাছের ওপরে শিশুদের প্রিয় ট্রি হাউস।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['প্রতিটা মোড়ে নতুন চমক।'] },
          ]}
        />
      </Sequence>

      {/* Scene 10: 1:30-1:40 — 300 Species of Medicinal & Fruit Trees + Tea Garden */}
      <Sequence from={2700} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={10}
          shot1={{ image: 'nuhash-palli-ep10/wiki_nuhash_3.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 8, endY: -8 }}
          shot2={{ image: 'nuhash-palli-ep10/sal_real_1.jpg', startScale: 1.03, endScale: 1.15, startX: -10, endX: 10, startY: 0, endY: -6 }}
          shot3={{ image: 'nuhash-palli-ep10/nuhash_padma_pukur.jpg', startScale: 1.04, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -6 }}
          line1="৩০০ প্রজাতির"
          line2="গাছ!"
          size1={130}
          size2={166}
          accentFirst
          statPill="ঔষধি ও ফলজ বৃক্ষ  •  ছোট্ট চা বাগান  •  সবুজ উদ্যান"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['প্রায় তিনশো প্রজাতির ঔষধি আর ফলজ গাছ', 'লাগিয়েছিলেন তিনি।'] },
            { startSec: 4.0, endSec: 7.2, lines: ['আছে ছোট্ট চা বাগানও,', 'সবুজে ঘেরা পুরো পল্লী।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['গাছপালা ছিল তাঁর বড় ভালোবাসা।'] },
          ]}
        />
      </Sequence>

      {/* Scene 11: 1:40-1:50 — Grave under Litchi Trees (Quiet Respect) */}
      <Sequence from={3000} durationInFrames={SCENE_FRAMES}>
        <Scene11FinalRestingPlace />
      </Sequence>

      {/* Scene 12: 1:50-2:00 — Golden Light over Nuhash Palli + Bangla Comment CTA */}
      <Sequence from={3300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={12}
          shot1={{ image: 'nuhash-palli-ep10/nuhash_2.jpg', startScale: 1.03, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -6, objectPosition: '36% 48%', filter: 'sepia(0.10) brightness(1.06) contrast(1.08) saturate(1.18)' }}
          shot2={{ image: 'nuhash-palli-ep10/brishti_bilash_real.jpg', startScale: 1.02, endScale: 1.10, startX: 8, endX: -8, startY: 0, endY: -4, objectPosition: '50% 42%', filter: 'sepia(0.08) brightness(1.06) contrast(1.08)', midStageTop: 420 }}
          line1="কমেন্টে লিখুন,"
          line2="এরপর কোন জেলা?"
          size1={116}
          size2={122}
          accentFirst={false}
          showCommentCard
          subtitles={[
            { startSec: 0.0, endSec: 3.6, lines: ['নুহাশ পল্লী,', 'হুমায়ূন আহমেদের স্বপ্ন আর শেষ ঠিকানা!'] },
            { startSec: 3.6, endSec: 6.4, lines: ['গাজীপুরের গল্প এখানেই শেষ।'] },
            { startSec: 6.4, endSec: 9.6, lines: ['কমেন্টে লিখুন,', 'এরপর কোন জেলা বিস্তারিত দেখতে চান?'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact THUMBNAIL SPECS
export const NuhashPalliThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#07140E',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark blurred backdrop derived from REAL Brishti Bilash photo */}
      <Img
        src={staticFile('nuhash-palli-ep10/brishti_bilash_real.jpg')}
        style={{
          position: 'absolute',
          inset: -40,
          width: 'calc(100% + 80px)',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          filter: 'blur(34px) brightness(0.28) saturate(1.15)',
        }}
      />

      {/* Upper half: REAL Wikimedia Commons photo of Brishti Bilash at Nuhash Palli, sharp and bright */}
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
          src={staticFile('nuhash-palli-ep10/brishti_bilash_real.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 42%',
            filter: 'brightness(1.06) contrast(1.10) saturate(1.14)',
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

      {/* Main Hook Text: ভূত বিলাস, (Yellow) / বৃষ্টি বিলাস! (White) + নুহাশ পল্লী + হুমায়ূন আহমেদের বাড়ি | পিরুজালী */}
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
            fontSize: 142,
            fontWeight: 700,
            lineHeight: 1.08,
            color: '#FFDA28',
            WebkitTextStroke: '15px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 26px rgba(0, 0, 0, 0.84)',
          }}
        >
          ভূত বিলাস,
        </div>
        <div
          style={{
            fontSize: 158,
            fontWeight: 700,
            lineHeight: 1.05,
            color: '#FFFFFF',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 28px rgba(0, 0, 0, 0.88)',
            marginTop: 8,
          }}
        >
          বৃষ্টি বিলাস!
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

        {/* White bold text: নুহাশ পল্লী */}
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
          নুহাশ পল্লী
        </div>

        {/* Smaller yellow text: হুমায়ূন আহমেদের বাড়ি | পিরুজালী */}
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
          হুমায়ূন আহমেদের বাড়ি  |  পিরুজালী
        </div>
      </div>

      {/* Bottom Black Rounded Strip with White Text: কমেন্টে লিখুন, এরপর কোন জেলা? */}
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
              fontSize: 44,
              fontWeight: 700,
              color: '#FFFFFF',
              textShadow: '0 3px 6px rgba(0, 0, 0, 0.5)',
            }}
          >
            কমেন্টে লিখুন, এরপর কোন জেলা?
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
