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
      <AbsoluteFill style={{ overflow: 'hidden', opacity, backgroundColor: '#120D08' }}>
        <Img
          src={staticFile(shot.image)}
          style={{
            position: 'absolute',
            inset: -40,
            width: 'calc(100% + 80px)',
            height: 'calc(100% + 80px)',
            objectFit: 'cover',
            filter: 'sepia(0.35) blur(30px) brightness(0.34)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 54,
            right: 54,
            top: 575,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              background: 'linear-gradient(180deg, rgba(28, 21, 13, 0.96), rgba(14, 10, 6, 0.98))',
              border: '5px solid #FFE07A',
              borderRadius: 28,
              padding: 18,
              boxShadow: '0 24px 54px rgba(0, 0, 0, 0.78)',
            }}
          >
            <div style={{ width: '100%', height: 610, overflow: 'hidden', borderRadius: 16, backgroundColor: '#1B140C' }}>
              <Img
                src={staticFile(shot.image)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: shot.objectPosition ?? 'center center',
                  transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
                  filter: shot.filter ?? 'sepia(0.24) brightness(1.02) contrast(1.12)',
                }}
              />
            </div>
            <div
              style={{
                marginTop: 14,
                textAlign: 'center',
                fontSize: 30,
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
      <AbsoluteFill style={{ overflow: 'hidden', opacity, backgroundColor: '#0A0907' }}>
        <Img
          src={staticFile(shot.image)}
          style={{
            position: 'absolute',
            inset: -40,
            width: 'calc(100% + 80px)',
            height: 'calc(100% + 80px)',
            objectFit: 'cover',
            filter: 'blur(32px) brightness(0.24)',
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
              filter: shot.filter ?? 'sepia(0.08) brightness(1.05) contrast(1.08)',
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
          filter: shot.filter ?? 'sepia(0.10) brightness(1.03) contrast(1.08) saturate(1.06)',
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
          background: 'linear-gradient(180deg, rgba(22, 16, 10, 0.92) 0%, rgba(12, 9, 5, 0.96) 100%)',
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
              WebkitTextStroke: '3px #0A0805',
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
        'linear-gradient(180deg, rgba(14, 10, 6, 0.78) 0%, rgba(14, 10, 6, 0.34) 24%, rgba(14, 10, 6, 0.0) 38%, rgba(14, 10, 6, 0.0) 66%, rgba(12, 9, 6, 0.72) 84%, rgba(10, 7, 5, 0.92) 100%)',
    }}
  />
);

// Scene 1 (0:00-0:10) — 3D Earth Zoom -> Bangladesh -> Gazipur -> Bhawal Rajbari + Ash-Smeared Sannyasi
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

  const p1 = interpolate(sec, [2.82, 7.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [6.2, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [6.2, 7.0], [0, 1], {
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
          <OffthreadVideo src={staticFile('bhawal-rajbari-ep09/scene1_earth_zoom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      {sec >= 2.82 && (
        <>
          {renderShot(
            {
              image: 'bhawal-rajbari-ep09/scene1_sannyasi_palace.jpg',
              startScale: 1.03,
              endScale: 1.14,
              startX: 0,
              endX: 0,
              startY: 12,
              endY: -10,
              objectPosition: '50% 48%',
              filter: 'sepia(0.08) brightness(1.04) contrast(1.08) saturate(1.08)',
            },
            p1,
            1,
          )}
          {blend > 0.005 &&
            renderShot(
              {
                image: 'bhawal-rajbari-ep09/bhawal_rajbari_real.jpg',
                startScale: 1.04,
                endScale: 1.15,
                startX: -10,
                endX: 10,
                startY: 0,
                endY: -6,
                objectPosition: '46% 42%',
                filter: 'sepia(0.10) brightness(1.04) contrast(1.08)',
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
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>গাজীপুর  •  জয়দেবপুর</span>
          </div>
        </div>
      )}
      {seriesOp > 0.02 && (
        <div style={{ position: 'absolute', top: 454, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: seriesOp }}>
          <div style={{ background: 'rgba(18, 12, 7, 0.90)', border: '3px solid rgba(255, 224, 118, 0.9)', borderRadius: 999, padding: '10px 36px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশের ৬৪ জেলা  •  গাজীপুর</span>
          </div>
        </div>
      )}

      {flashAlpha > 0.01 && <AbsoluteFill style={{ backgroundColor: '#FCFBF8', opacity: flashAlpha }} />}

      <HeadlineBlock line1="মৃত রাজকুমার" line2="ফিরে এলেন!" size1={134} size2={156} accentFirst instant />

      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.4, lines: ['এক রাজকুমার মারা গেলেন, দাহও হলো,'] },
          { startSec: 3.4, endSec: 6.8, lines: ['তারপর বারো বছর পর', 'তিনি ফিরে এলেন সন্ন্যাসী হয়ে!'] },
          { startSec: 6.8, endSec: 9.6, lines: ['এটা গাজীপুরের ভাওয়াল রাজবাড়ির গল্প!'] },
        ]}
      />
      <ProgressStrip sceneId={1} />
    </AbsoluteFill>
  );
};

// Scene 3 (0:20-0:30) — জমিদারির আকার (1907 East Bengal Map + 5 Lakh Tenants)
const Scene3EstateScale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.8, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.8, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 118 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#120D08', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'bhawal-rajbari-ep09/map_east_bengal_1907.jpg',
          startScale: 1.05,
          endScale: 1.38,
          startX: 60,
          endX: 110,
          startY: -20,
          endY: -65,
          objectPosition: '36% 62%',
          filter: 'sepia(0.18) brightness(0.92) contrast(1.12)',
        },
        p1,
        1,
      )}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'bhawal-rajbari-ep09/bhawal_investiture_1919.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: -10,
            endX: 10,
            startY: 0,
            endY: -6,
            filter: 'sepia(0.28) brightness(0.98) contrast(1.12)',
          },
          p2,
          blend,
        )}
      <DocScrim />

      <div
        style={{
          position: 'absolute',
          left: 56,
          right: 56,
          top: 635,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.86, 1])})`,
        }}
      >
        <div
          style={{
            width: 890,
            background: 'linear-gradient(180deg, rgba(24, 17, 10, 0.94) 0%, rgba(12, 9, 5, 0.97) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 32,
            padding: '28px 34px',
            boxShadow: '0 22px 52px rgba(0,0,0,0.72)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 700, color: '#FFE07A', letterSpacing: 0.5 }}>
            পূর্ববঙ্গের অন্যতম বৃহৎ জমিদারি
          </div>
          <div style={{ display: 'flex', gap: 18, marginTop: 18 }}>
            <div style={{ flex: 1, background: 'rgba(255, 224, 54, 0.12)', border: '2px solid rgba(255, 224, 54, 0.5)', borderRadius: 20, padding: '14px 12px' }}>
              <div style={{ fontSize: 54, fontWeight: 700, color: '#FFE036', lineHeight: 1.05 }}>১,৫০০</div>
              <div style={{ fontSize: 29, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>বর্গ কিলোমিটার</div>
            </div>
            <div style={{ flex: 1, background: 'rgba(0, 150, 100, 0.18)', border: '2px solid rgba(74, 222, 128, 0.5)', borderRadius: 20, padding: '14px 12px' }}>
              <div style={{ fontSize: 54, fontWeight: 700, color: '#4ADE80', lineHeight: 1.05 }}>৫ লাখ</div>
              <div style={{ fontSize: 29, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>প্রজা (২,২৭৪ গ্রাম)</div>
            </div>
          </div>
          <div style={{ marginTop: 18, fontSize: 33, fontWeight: 700, color: '#FDE68A' }}>
            ১৮৭৮ সালে কালীনারায়ণ পান ‘রাজা’ খেতাব
          </div>
        </div>
      </div>

      <HeadlineBlock line1="পাঁচ লাখ" line2="প্রজা!" size1={146} size2={164} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.2, lines: ['ভাওয়াল জমিদারি ছিল পূর্ববঙ্গের সবচেয়ে বড়গুলোর একটা,', 'প্রায় পনেরোশো বর্গ কিলোমিটার, পাঁচ লাখ প্রজা।'] },
          { startSec: 4.2, endSec: 9.6, lines: ['রাজারা পেয়েছিলেন রাজা খেতাব।'] },
        ]}
      />
      <ProgressStrip sceneId={3} />
    </AbsoluteFill>
  );
};

// Scene 8 (1:10-1:20) — তাঁর দাবি (Memory Flashback Badge + Poison/Storm/Naga Sannyasis)
const Scene8HisClaimFlashback: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p1 = interpolate(sec, [0, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const badgeSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0D12', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'bhawal-rajbari-ep09/scene8_storm_flashback.jpg',
          startScale: 1.03,
          endScale: 1.16,
          startX: 0,
          endX: 0,
          startY: 14,
          endY: -14,
          filter: 'sepia(0.18) brightness(1.02) contrast(1.12)',
        },
        p1,
        1,
      )}
      <DocScrim />

      {/* Explicit framing: Kumar's own claim (flashback) */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          top: 454,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(badgeSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(badgeSpring, [0, 1], [0.88, 1])})`,
        }}
      >
        <div
          style={{
            background: 'linear-gradient(180deg, rgba(168, 28, 42, 0.94), rgba(112, 14, 24, 0.96))',
            border: '3px solid #FFE07A',
            borderRadius: 999,
            padding: '12px 38px',
            boxShadow: '0 10px 28px rgba(0,0,0,0.65)',
          }}
        >
          <span style={{ fontSize: 35, fontWeight: 700, color: '#FFFFFF' }}>
            কুমারের নিজের দাবি (স্মৃতিচারণ)
          </span>
        </div>
      </div>

      <HeadlineBlock line1="বিষ, ঝড়," line2="সন্ন্যাসী!" size1={144} size2={160} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['তাঁর দাবি, দার্জিলিংয়ে তাঁকে বিষ দেওয়া হয়েছিল,', 'ঝড়ে দাহ থেমে যায়।'] },
          { startSec: 3.6, endSec: 7.0, lines: ['নাগা সন্ন্যাসীরা সেবা করে বাঁচিয়ে তোলেন।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['স্মৃতি হারিয়ে ঘুরলেন বহু বছর।'] },
        ]}
      />
      <ProgressStrip sceneId={8} />
    </AbsoluteFill>
  );
};

// Scene 9 (1:20-1:30) — স্ত্রীর অস্বীকৃতি, মামলা (Identity Dispute Card + Dhaka Courtroom)
const Scene9DisputeAndTrial: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.6, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const p1 = interpolate(sec, [0, 5.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.6, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#120D08', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'bhawal-rajbari-ep09/scene9_dhaka_courtroom.jpg',
          startScale: 1.03,
          endScale: 1.14,
          startX: -10,
          endX: 10,
          startY: 0,
          endY: -8,
          filter: 'sepia(0.14) brightness(1.02) contrast(1.10)',
        },
        p1,
        1,
      )}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'bhawal-rajbari-ep09/bhawal_sannyasi_investiture.jpg',
            startScale: 1.04,
            endScale: 1.14,
            startX: 10,
            endX: -10,
            startY: 0,
            endY: -6,
            filter: 'sepia(0.24) brightness(0.98) contrast(1.12)',
          },
          p2,
          blend,
        )}
      <DocScrim />

      <div
        style={{
          position: 'absolute',
          left: 52,
          right: 52,
          top: 462,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.86, 1])})`,
        }}
      >
        <div
          style={{
            width: 900,
            background: 'linear-gradient(180deg, rgba(20, 15, 10, 0.93) 0%, rgba(10, 8, 5, 0.96) 100%)',
            border: '3.5px solid #FFE036',
            borderRadius: 28,
            padding: '20px 28px',
            boxShadow: '0 18px 42px rgba(0,0,0,0.68)',
          }}
        >
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1, background: 'rgba(226, 38, 60, 0.22)', border: '2px solid #FCA5A5', borderRadius: 18, padding: '12px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: 33, fontWeight: 700, color: '#FECACA' }}>স্ত্রী বিভাবতী দেবী</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginTop: 4 }}>“এ ভণ্ড, স্বামী নয়!”</div>
            </div>
            <div style={{ flex: 1, background: 'rgba(0, 150, 100, 0.22)', border: '2px solid #86EFAC', borderRadius: 18, padding: '12px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: 33, fontWeight: 700, color: '#BBF7D0' }}>সন্ন্যাসীর দাবি</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginTop: 4 }}>“আমিই মেজো কুমার!”</div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 12, fontSize: 31, fontWeight: 700, color: '#FFE036' }}>
            পরিচয় যাচাইয়ে ঐতিহাসিক মামলা শুরু (১৯৩০)
          </div>
        </div>
      </div>

      <HeadlineBlock line1="স্ত্রী" line2="মানলেন না!" size1={146} size2={156} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.6, lines: ['কিন্তু স্ত্রী বিভাবতী মানলেন না,', 'বললেন এ ভণ্ড।'] },
          { startSec: 3.6, endSec: 7.0, lines: ['শেষে পরিচয়ের প্রশ্ন গড়াল আদালত পর্যন্ত,', 'শুরু হলো বিখ্যাত মামলা।'] },
          { startSec: 7.0, endSec: 9.6, lines: ['সারা দেশ তাকিয়ে রইল।'] },
        ]}
      />
      <ProgressStrip sceneId={9} />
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
    <AbsoluteFill style={{ backgroundColor: '#120D08', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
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
              background: 'rgba(18, 12, 7, 0.90)',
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
              background: 'linear-gradient(180deg, rgba(22, 16, 10, 0.95) 0%, rgba(12, 9, 5, 0.97) 100%)',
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
                fontSize: 35,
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
                ১. নুহাশ পল্লী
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
                ২. পরের জেলা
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

export const BhawalRajbari120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0C0906' }}>
      <Audio src={staticFile('bhawal-rajbari-ep09/audio_mix_120s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — 3D Earth Zoom + Hook */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1Hook />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Real Bhawal Rajbari Today (DC Office, Joydebpur) */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={2}
          shot1={{ image: 'bhawal-rajbari-ep09/bhawal_estate_real.jpg', startScale: 1.04, endScale: 1.16, startX: -12, endX: 12, startY: 0, endY: -6, objectPosition: '50% 45%' }}
          shot2={{ image: 'bhawal-rajbari-ep09/bhawal_estate_wide.jpg', startScale: 1.02, endScale: 1.10, startX: 8, endX: -8, startY: 0, endY: -4, objectPosition: '50% 42%', midStageTop: 430 }}
          shot3={{ image: 'bhawal-rajbari-ep09/bhawal_estate_vertical.png', startScale: 1.02, endScale: 1.12, startX: 0, endX: 0, startY: 10, endY: -10 }}
          line1="ভাওয়াল রাজবাড়ি"
          line2="জয়দেবপুর"
          size1={124}
          size2={138}
          accentFirst={false}
          statPill="উনিশ শতকের প্রাসাদ  •  আজ গাজীপুর জেলা প্রশাসকের কার্যালয়"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['জয়দেবপুরে এই ভাওয়াল রাজবাড়ি,', 'উনিশ শতকের প্রাসাদ।'] },
            { startSec: 3.8, endSec: 7.2, lines: ['আজ এখানে গাজীপুরের জেলা প্রশাসকের কার্যালয় বসে।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['ইতিহাসের সাক্ষী এই প্রাসাদ।'] },
          ]}
        />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — Estate Scale (~1,500 sq km, 500,000 tenants) */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <Scene3EstateScale />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Second Prince Kumar Ramendra Narayan Roy */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={4}
          shot1={{ image: 'bhawal-rajbari-ep09/bhawal_rani_investiture_1919.jpg', startScale: 1.04, endScale: 1.15, startX: -10, endX: 10, startY: 0, endY: -6, filter: 'sepia(0.24) brightness(0.98) contrast(1.12)' }}
          shot2={{ image: 'bhawal-rajbari-ep09/kumar_ramendra_portrait.jpg', startScale: 1.01, endScale: 1.07, startX: 4, endX: -4, startY: 0, endY: -4, objectPosition: '50% 30%', filter: 'sepia(0.24) brightness(1.04) contrast(1.12)', archivalCaption: 'ঐতিহাসিক ছবি: কুমার রমেন্দ্রনারায়ণ রায়' }}
          shot3={{ image: 'bhawal-rajbari-ep09/bhawal_sal.jpg', startScale: 1.03, endScale: 1.14, startX: -8, endX: 8, startY: 0, endY: -6 }}
          line1="মেজো কুমার"
          line2="রমেন্দ্রনারায়ণ"
          size1={134}
          size2={118}
          accentFirst
          statPill="রাজা রাজেন্দ্রনারায়ণের মেজো ছেলে  •  ভাওয়ালের শালবনে শিকার"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['রাজা রাজেন্দ্রনারায়ণের তিন ছেলে,', 'মেজো ছেলে কুমার রমেন্দ্রনারায়ণ রায়।'] },
            { startSec: 3.8, endSec: 7.0, lines: ['শিকার আর আনন্দেই কাটত তাঁর দিন।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['রাজবাড়ির সবচেয়ে আলোচিত নাম তিনিই।'] },
          ]}
        />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — 1909 Darjeeling Trip & Death News */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={5}
          shot1={{ image: 'bhawal-rajbari-ep09/scene5_darjeeling_1909.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 12, endY: -10, filter: 'sepia(0.22) brightness(0.96) contrast(1.10)' }}
          shot2={{ image: 'bhawal-rajbari-ep09/bhawal_rajbari_real.jpg', startScale: 1.04, endScale: 1.14, startX: -10, endX: 10, startY: 0, endY: -6, filter: 'sepia(0.32) brightness(0.86) contrast(1.14)' }}
          line1="১৯০৯,"
          line2="দার্জিলিং"
          size1={150}
          size2={148}
          accentFirst
          statPill="১৯০৯: দার্জিলিংয়ে মৃত্যুর খবর ও দাহ  •  বয়স মাত্র ২৫ বছর"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['উনিশশো নয় সালে স্ত্রী বিভাবতীকে নিয়ে', 'দার্জিলিং গেলেন কুমার।'] },
            { startSec: 3.8, endSec: 7.2, lines: ['সেখানেই মৃত্যুর খবর এলো, দাহও হয়ে গেল।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['বয়স তখন মাত্র পঁচিশ বছর।'] },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — 1921 Sannyasi Arrives at Buckland Bund, Dhaka */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={6}
          shot1={{ image: 'bhawal-rajbari-ep09/scene6_buckland_sannyasi.jpg', startScale: 1.03, endScale: 1.14, startX: 0, endX: 0, startY: 12, endY: -10, filter: 'sepia(0.14) brightness(1.02) contrast(1.10)' }}
          shot2={{ image: 'bhawal-rajbari-ep09/buriganga_boats_1.jpg', startScale: 1.04, endScale: 1.15, startX: -10, endX: 10, startY: 0, endY: -6, filter: 'sepia(0.26) brightness(0.96) contrast(1.12)' }}
          line1="সন্ন্যাসী"
          line2="ফিরে এলেন!"
          size1={144}
          size2={152}
          accentFirst
          statPill="১২ বছর পর  •  ঢাকার বাকল্যান্ড বাঁধে ছাই মাখা সন্ন্যাসী"
          subtitles={[
            { startSec: 0.0, endSec: 4.0, lines: ['বারো বছর পর, উনিশশো একুশ সালে', 'ঢাকার বাকল্যান্ড বাঁধে এলেন ছাই মাখা এক সন্ন্যাসী।'] },
            { startSec: 4.0, endSec: 7.2, lines: ['সবাই বলল, এ তো মেজো কুমার!'] },
            { startSec: 7.2, endSec: 9.6, lines: ['খবর ছড়াল সবখানে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 7: 1:00-1:10 — Return to Joydebpur on an Elephant */}
      <Sequence from={1800} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={7}
          shot1={{ image: 'bhawal-rajbari-ep09/scene7_elephant_procession.jpg', startScale: 1.03, endScale: 1.15, startX: 0, endX: 0, startY: 12, endY: -10, filter: 'sepia(0.16) brightness(1.02) contrast(1.10)' }}
          shot2={{ image: 'bhawal-rajbari-ep09/bhawal_sannyasi_investiture.jpg', startScale: 1.04, endScale: 1.14, startX: -8, endX: 8, startY: 0, endY: -6, filter: 'sepia(0.24) brightness(0.98) contrast(1.12)' }}
          line1="হাতিতে চড়ে"
          line2="রাজবাড়িতে"
          size1={134}
          size2={146}
          accentFirst={false}
          statPill="১২ এপ্রিল ১৯২১  •  জয়দেবপুরে হাজারো প্রজার স্বাগতম"
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['হাতিতে চড়ে জয়দেবপুরে আনা হলো সন্ন্যাসীকে।'] },
            { startSec: 3.4, endSec: 7.0, lines: ['তিনি বললেন, আমিই রমেন্দ্রনারায়ণ,', 'ভাওয়ালের মেজো কুমার।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['প্রজারা তাঁকে মেনে নিলেন রাজকুমার বলে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 8: 1:10-1:20 — His Claim (Flashback) */}
      <Sequence from={2100} durationInFrames={SCENE_FRAMES}>
        <Scene8HisClaimFlashback />
      </Sequence>

      {/* Scene 9: 1:20-1:30 — Wife Bibhabati Refuses, Famous Lawsuit Begins */}
      <Sequence from={2400} durationInFrames={SCENE_FRAMES}>
        <Scene9DisputeAndTrial />
      </Sequence>

      {/* Scene 10: 1:30-1:40 — 608-Day Trial & Calcutta High Court Verdict */}
      <Sequence from={2700} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={10}
          shot1={{ image: 'bhawal-rajbari-ep09/scene9_dhaka_courtroom.jpg', startScale: 1.03, endScale: 1.14, startX: 8, endX: -8, startY: 0, endY: -6, filter: 'sepia(0.14) brightness(1.02) contrast(1.10)' }}
          shot2={{ image: 'bhawal-rajbari-ep09/calcutta_high_court_2.jpg', startScale: 1.04, endScale: 1.15, startX: -10, endX: 10, startY: 0, endY: -8, filter: 'sepia(0.12) brightness(1.04) contrast(1.10)' }}
          shot3={{ image: 'bhawal-rajbari-ep09/calcutta_high_court.jpg', startScale: 1.03, endScale: 1.13, startX: 0, endX: 0, startY: 8, endY: -8, filter: 'sepia(0.12) brightness(1.04) contrast(1.10)' }}
          line1="৬০৮ দিনের"
          line2="বিচার!"
          size1={138}
          size2={164}
          accentFirst
          statPill="ঢাকার আদালত ও কলকাতা হাইকোর্ট: সন্ন্যাসীই আসল কুমার"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['ছয়শো আট দিনের বিচারের পর ঢাকার আদালত রায় দিল,', 'সন্ন্যাসীই আসল কুমার।'] },
            { startSec: 3.8, endSec: 7.2, lines: ['কলকাতা হাইকোর্টও সেই রায় বহাল রাখল।'] },
            { startSec: 7.2, endSec: 9.6, lines: ['জয় হলো সন্ন্যাসীর।'] },
          ]}
        />
      </Sequence>

      {/* Scene 11: 1:40-1:50 — 1946 Privy Council London & Kumar's Death */}
      <Sequence from={3000} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={11}
          shot1={{ image: 'bhawal-rajbari-ep09/scene11_privy_council.jpg', startScale: 1.03, endScale: 1.15, startX: 0, endX: 0, startY: 12, endY: -10, filter: 'sepia(0.16) brightness(1.00) contrast(1.10)' }}
          shot2={{ image: 'bhawal-rajbari-ep09/kumar_ramendra_portrait.jpg', startScale: 1.01, endScale: 1.07, startX: -4, endX: 4, startY: 0, endY: -4, objectPosition: '50% 30%', filter: 'sepia(0.26) brightness(1.02) contrast(1.12)', archivalCaption: 'ঐতিহাসিক ছবি: কুমার রমেন্দ্রনারায়ণ রায়' }}
          line1="লন্ডন পর্যন্ত"
          line2="মামলা!"
          size1={130}
          size2={160}
          accentFirst
          statPill="৩০ জুলাই ১৯৪৬: প্রিভি কাউন্সিলে জয়  •  আগস্ট ১৯৪৬: মৃত্যু"
          subtitles={[
            { startSec: 0.0, endSec: 3.8, lines: ['উনিশশো ছেচল্লিশ সালে লন্ডনের প্রিভি কাউন্সিলও', 'শেষ আপিল খারিজ করল।'] },
            { startSec: 3.8, endSec: 7.0, lines: ['জয়ের কয়েক দিনের মধ্যেই মারা গেলেন কুমার।'] },
            { startSec: 7.0, endSec: 9.6, lines: ['গল্পটা আজও সিনেমা আর গানে বেঁচে আছে।'] },
          ]}
        />
      </Sequence>

      {/* Scene 12: 1:50-2:00 — Golden Light over Bhawal Rajbari + Bangla Comment CTA */}
      <Sequence from={3300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={12}
          shot1={{ image: 'bhawal-rajbari-ep09/bhawal_estate_real.jpg', startScale: 1.03, endScale: 1.13, startX: -8, endX: 8, startY: 0, endY: -6, objectPosition: '50% 45%', filter: 'sepia(0.16) brightness(1.06) contrast(1.08) saturate(1.15)' }}
          shot2={{ image: 'bhawal-rajbari-ep09/bhawal_estate_wide.jpg', startScale: 1.02, endScale: 1.10, startX: 8, endX: -8, startY: 0, endY: -4, objectPosition: '50% 42%', filter: 'sepia(0.12) brightness(1.06) contrast(1.10) saturate(1.14)', midStageTop: 430 }}
          line1="কমেন্টে লিখুন,"
          line2="গাজীপুরে কী দেখতে চান?"
          size1={112}
          size2={94}
          accentFirst={false}
          showCommentCard
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['ভাওয়াল রাজবাড়ি,', 'মৃত রাজকুমারের ফিরে আসার গল্প!'] },
            { startSec: 3.4, endSec: 6.8, lines: ['কমেন্টে লিখুন, গাজীপুরের কোন জায়গা', 'আগে বিস্তারিত দেখতে চান,'] },
            { startSec: 6.8, endSec: 9.6, lines: ['নুহাশ পল্লী নাকি পরের জেলা?'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact THUMBNAIL SPECS
export const BhawalRajbariThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0E0B07',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark blurred backdrop derived from REAL Bhawal Rajbari photo */}
      <Img
        src={staticFile('bhawal-rajbari-ep09/bhawal_estate_real.jpg')}
        style={{
          position: 'absolute',
          inset: -40,
          width: 'calc(100% + 80px)',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          filter: 'blur(34px) brightness(0.28) saturate(1.15)',
        }}
      />

      {/* Upper half: REAL Wikimedia Commons photo of Bhawal Rajbari at Joydebpur, sharp and bright */}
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
          src={staticFile('bhawal-rajbari-ep09/bhawal_estate_real.jpg')}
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
            'linear-gradient(180deg, rgba(10, 12, 10, 0.56) 0%, rgba(10, 12, 10, 0.0) 15%, rgba(10, 12, 10, 0.0) 44%, rgba(10, 10, 8, 0.72) 60%, rgba(7, 6, 5, 0.90) 100%)',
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

      {/* Main Hook Text: মৃত রাজকুমার (Yellow) / ফিরে এলেন! (White) + ভাওয়াল রাজবাড়ি + ১২ বছর পর প্রত্যাবর্তন | জয়দেবপুর */}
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
          মৃত রাজকুমার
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
          ফিরে এলেন!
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

        {/* White bold text: ভাওয়াল রাজবাড়ি */}
        <div
          style={{
            fontSize: 94,
            fontWeight: 700,
            lineHeight: 1.12,
            color: '#FFFFFF',
            WebkitTextStroke: '9px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 20px rgba(0, 0, 0, 0.78)',
          }}
        >
          ভাওয়াল রাজবাড়ি
        </div>

        {/* Smaller yellow text: ১২ বছর পর প্রত্যাবর্তন | জয়দেবপুর */}
        <div
          style={{
            fontSize: 46,
            fontWeight: 700,
            lineHeight: 1.25,
            color: '#FFDC38',
            WebkitTextStroke: '5px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 14px rgba(0, 0, 0, 0.72)',
            marginTop: 16,
          }}
        >
          ১২ বছর পর প্রত্যাবর্তন  |  জয়দেবপুর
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
