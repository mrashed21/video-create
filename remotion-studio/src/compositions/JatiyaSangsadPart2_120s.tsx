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

const SCENE_FRAMES = 300; // Exact 10.0s per scene @ 30fps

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
          filter: shot.filter ?? 'brightness(1.04) contrast(1.08) saturate(1.10)',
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
  const headY = instant ? 0 : interpolate(headSpring, [0, 1], [-28, 0]);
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
    interpolate(sec, [active.startSec, active.startSec + 0.09], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(sec, [active.endSec - 0.09, active.endSec], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  if (fade <= 0.02) return null;
  const slideY = interpolate(sec, [active.startSec, active.startSec + 0.14], [14, 0], {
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

// Scene 1 (0:00-0:10) — 3D Earth Zoom -> Bangladesh -> Dhaka -> Sher-e-Bangla Nagar -> Jatiya Sangsad Bhaban + Hook
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const p1 = interpolate(sec, [2.85, 6.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [6.0, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const aerialFadeIn = interpolate(sec, [2.75, 3.05], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const lakeBlend = interpolate(sec, [6.0, 6.8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const bdPill = interpolate(sec, [0.30, 0.58, 1.25, 1.45], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const placePill = interpolate(sec, [1.45, 1.72, 2.52, 2.75], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const seriesOp = interpolate(sec, [2.95, 3.35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const endFade = interpolate(frame, [SCENE_FRAMES - 8, SCENE_FRAMES], [1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14', opacity: endFade, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {sec < 3.12 && (
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile('jsb-part2/scene1_earth_zoom.mp4')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      )}
      {aerialFadeIn > 0.005 && (
        <>
          {renderShot(
            {
              image: 'jsb-part2/parliament_aerial.jpg',
              startScale: 1.32,
              endScale: 1.46,
              startX: 0,
              endX: 0,
              startY: 72,
              endY: 42,
              objectPosition: '50% 34%',
              filter: 'brightness(1.04) contrast(1.08) saturate(1.12)',
            },
            p1,
            aerialFadeIn,
          )}
          {lakeBlend > 0.005 &&
            renderShot(
              {
                image: 'jsb-part2/lake_reflection.jpg',
                startScale: 1.03,
                endScale: 1.14,
                startX: -12,
                endX: 12,
                startY: 0,
                endY: -6,
                objectPosition: '46% 50%',
                filter: 'brightness(1.05) contrast(1.09) saturate(1.12)',
              },
              p2,
              lakeBlend,
            )}
        </>
      )}

      <DocScrim />

      {bdPill > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 1110,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: bdPill,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, #E2263C, #A81226)',
              border: '3px solid #FFE07A',
              borderRadius: 999,
              padding: '10px 40px',
              boxShadow: '0 10px 26px rgba(0,0,0,0.65)',
            }}
          >
            <span style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF' }}>বাংলাদেশ</span>
          </div>
        </div>
      )}
      {placePill > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 1095,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: placePill,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, #008A5A, #00583A)',
              border: '3px solid #FFE07A',
              borderRadius: 999,
              padding: '12px 42px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.70)',
            }}
          >
            <span style={{ fontSize: 37, fontWeight: 700, color: '#FFFFFF' }}>ঢাকা  •  শেরে বাংলা নগর</span>
          </div>
        </div>
      )}
      {seriesOp > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 454,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: seriesOp,
          }}
        >
          <div
            style={{
              background: 'rgba(6, 22, 34, 0.89)',
              border: '3px solid rgba(255, 224, 118, 0.90)',
              borderRadius: 999,
              padding: '10px 36px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.52)',
            }}
          >
            <span style={{ fontSize: 33, fontWeight: 700, color: '#FFFFFF' }}>
              বাংলাদেশের ৬৪ জেলা  •  ঢাকা  •  পার্ট ২
            </span>
          </div>
        </div>
      )}

      <HeadlineBlock line1="সংসদ ভবনের" line2="লুকানো রহস্য!" size1={134} size2={138} accentFirst instant />

      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 2.25, lines: ['সংসদ ভবনের লুকানো রহস্য!'] },
          {
            startSec: 2.25,
            endSec: 6.9,
            lines: ['পার্ট টুতে দেখুন এই ভবনের ভেতরের গল্প,', 'যা অনেকেই জানেন না।'],
          },
          { startSec: 6.9, endSec: 9.65, lines: ['লেক, আলো আর জ্যামিতির খেলা!'] },
        ]}
      />
      <ProgressStrip sceneId={1} />
    </AbsoluteFill>
  );
};

// Scene 3 (0:20-0:30) — Nine Interlocking Blocks (8 x 110ft + Central Octagonal 155ft)
const Scene3NineBlocks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p1 = interpolate(sec, [0, 6.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [5.9, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [5.9, 6.7], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const cardIn = spring({ frame: Math.max(0, frame - 66), fps, config: { damping: 16, stiffness: 130 } });
  const cardOut = interpolate(sec, [6.4, 7.0], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardAlpha = interpolate(cardIn, [0, 1], [0, 1]) * cardOut;

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141C', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'jsb-part2/parliament_aerial.jpg',
          startScale: 1.24,
          endScale: 1.48,
          startX: 0,
          endX: 0,
          startY: 88,
          endY: 54,
          objectPosition: '50% 32%',
          filter: 'brightness(1.04) contrast(1.09) saturate(1.12)',
        },
        p1,
        1,
      )}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'jsb-part2/parliament_front_vivid.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: -10,
            endX: 10,
            startY: 0,
            endY: -6,
            objectPosition: '50% 48%',
            filter: 'brightness(1.04) contrast(1.08) saturate(1.10)',
          },
          p2,
          blend,
        )}
      <DocScrim />

      <div style={{ position: 'absolute', left: 38, right: 38, top: 458, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            background: 'rgba(6, 22, 34, 0.89)',
            border: '3px solid #FFE036',
            borderRadius: 999,
            padding: '11px 34px',
            boxShadow: '0 10px 26px rgba(0,0,0,0.55)',
          }}
        >
          <span style={{ fontSize: 33, fontWeight: 700, color: '#FFE036' }}>
            ৮টি পার্শ্ব ব্লক  +  ১টি কেন্দ্রীয় অষ্টভুজ ব্লক
          </span>
        </div>
      </div>

      {cardAlpha > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            right: 52,
            bottom: 350,
            display: 'flex',
            justifyContent: 'center',
            opacity: cardAlpha,
            transform: `scale(${interpolate(cardIn, [0, 1], [0.88, 1])})`,
          }}
        >
          <div
            style={{
              width: 920,
              background: 'linear-gradient(180deg, rgba(6, 22, 34, 0.94) 0%, rgba(4, 14, 22, 0.97) 100%)',
              border: '3.5px solid #FFE036',
              borderRadius: 30,
              padding: '22px 28px',
              boxShadow: '0 18px 46px rgba(0,0,0,0.68)',
              display: 'flex',
              gap: 18,
            }}
          >
            <div
              style={{
                flex: 1,
                background: 'rgba(0, 150, 100, 0.22)',
                border: '2px solid #4ADE80',
                borderRadius: 20,
                padding: '14px 12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 52, fontWeight: 700, color: '#4ADE80', lineHeight: 1.05 }}>১১০ ফুট</div>
              <div style={{ fontSize: 30, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>চারপাশের ৮টি ব্লক</div>
            </div>
            <div
              style={{
                flex: 1,
                background: 'rgba(226, 38, 60, 0.24)',
                border: '2px solid #FFE07A',
                borderRadius: 20,
                padding: '14px 12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 52, fontWeight: 700, color: '#FFE036', lineHeight: 1.05 }}>১৫৫ ফুট</div>
              <div style={{ fontSize: 30, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>মাঝের অষ্টভুজ ব্লক</div>
            </div>
          </div>
        </div>
      )}

      <HeadlineBlock line1="নয়টা" line2="ব্লক" size1={146} size2={166} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 2.3, lines: ['ভবনটা আসলে নয়টা ব্লকের সমষ্টি।'] },
          {
            startSec: 2.3,
            endSec: 6.85,
            lines: ['চারপাশের আটটা একশো দশ ফুট,', 'মাঝখানেরটা একশো পঞ্চান্ন ফুট উঁচু।'],
          },
          { startSec: 6.85, endSec: 9.65, lines: ['বাইরে থেকে মনে হয় একটাই বিশাল ভবন।'] },
        ]}
      />
      <ProgressStrip sceneId={3} />
    </AbsoluteFill>
  );
};

// Scene 4 (0:30-0:40) — Octagonal Assembly Chamber Architecture (354 seats, 117ft roof, daylight from above; zero politicians)
const Scene4ChamberArch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p1 = interpolate(sec, [0, 5.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.8, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.8, 5.6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const cardSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 125 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141C', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'jsb-part2/chamber_interior_2.jpg',
          startScale: 1.03,
          endScale: 1.15,
          startX: -10,
          endX: 10,
          startY: 6,
          endY: -8,
          objectPosition: '50% 48%',
          filter: 'brightness(1.08) contrast(1.10) saturate(1.08)',
        },
        p1,
        1,
      )}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'jsb-part2/geom_window.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: 0,
            endX: 0,
            startY: 14,
            endY: -12,
            objectPosition: '50% 35%',
            filter: 'brightness(1.10) contrast(1.10) saturate(1.08)',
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
          bottom: 348,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(cardSpring, [0, 1], [0.88, 1])})`,
        }}
      >
        <div
          style={{
            width: 920,
            background: 'linear-gradient(180deg, rgba(6, 22, 34, 0.93) 0%, rgba(4, 14, 22, 0.97) 100%)',
            border: '3.5px solid #FFE036',
            borderRadius: 30,
            padding: '20px 26px',
            boxShadow: '0 18px 44px rgba(0,0,0,0.68)',
            display: 'flex',
            gap: 16,
          }}
        >
          <div
            style={{
              flex: 1,
              background: 'rgba(255, 224, 54, 0.14)',
              border: '2px solid #FFE07A',
              borderRadius: 20,
              padding: '12px 10px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 50, fontWeight: 700, color: '#FFE036', lineHeight: 1.05 }}>৩৫৪টি</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>অধিবেশন আসন</div>
          </div>
          <div
            style={{
              flex: 1,
              background: 'rgba(0, 150, 100, 0.22)',
              border: '2px solid #4ADE80',
              borderRadius: 20,
              padding: '12px 10px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 50, fontWeight: 700, color: '#4ADE80', lineHeight: 1.05 }}>১১৭ ফুট</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>কক্ষের ছাদ উঁচু</div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="৩৫৪ আসনের" line2="কক্ষ" size1={130} size2={162} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          {
            startSec: 0.0,
            endSec: 4.4,
            lines: ['মাঝখানের অষ্টভুজ ব্লকেই অধিবেশন কক্ষ,', 'তিনশো চুয়ান্নটা আসন।'],
          },
          { startSec: 4.4, endSec: 6.8, lines: ['ছাদ থেকে নেমে আসে দিনের আলো।'] },
          { startSec: 6.8, endSec: 9.65, lines: ['কক্ষের ছাদ একশো সতেরো ফুট উঁচু।'] },
        ]}
      />
      <ProgressStrip sceneId={4} />
    </AbsoluteFill>
  );
};

// Scene 9 (1:20-1:30) — Muzharul Islam & Louis I. Kahn (Guru-Shishya Documentary Showcase)
const Scene9GuruShishya: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p1 = interpolate(sec, [0, 5.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(sec, [4.8, 10.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blend = interpolate(sec, [4.8, 5.6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const leftSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 120 } });
  const rightSpring = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A1218', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {renderShot(
        {
          image: 'jsb-part2/parliament_south_plaza.jpg',
          startScale: 1.04,
          endScale: 1.14,
          startX: 0,
          endX: 0,
          startY: 0,
          endY: -8,
          filter: 'brightness(0.42) contrast(1.08) blur(3px)',
        },
        p1,
        1,
      )}
      {blend > 0.005 &&
        renderShot(
          {
            image: 'jsb-part2/louis_kahn_1960s_warm.jpg',
            startScale: 1.04,
            endScale: 1.14,
            startX: 0,
            endX: 0,
            startY: 0,
            endY: -8,
            filter: 'brightness(0.44) contrast(1.10) blur(2px)',
          },
          p2,
          blend,
        )}
      <DocScrim />

      {/* Top era badge */}
      <div style={{ position: 'absolute', left: 38, right: 38, top: 454, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            background: 'rgba(6, 22, 34, 0.90)',
            border: '3px solid #FFE036',
            borderRadius: 999,
            padding: '10px 36px',
            boxShadow: '0 10px 26px rgba(0,0,0,0.55)',
          }}
        >
          <span style={{ fontSize: 33, fontWeight: 700, color: '#FFE036' }}>
            ১৯৬০-এর দশক  •  স্থাপত্যে গুরু-শিষ্যের যুগলবন্দি
          </span>
        </div>
      </div>

      {/* Side-by-side archival portraits */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          right: 44,
          top: 560,
          display: 'flex',
          gap: 24,
          justifyContent: 'center',
          alignItems: 'stretch',
        }}
      >
        {/* Muzharul Islam */}
        <div
          style={{
            flex: 1,
            background: 'linear-gradient(180deg, rgba(10, 26, 38, 0.95) 0%, rgba(6, 16, 24, 0.98) 100%)',
            border: '4px solid #4ADE80',
            borderRadius: 28,
            padding: 18,
            boxShadow: '0 20px 44px rgba(0,0,0,0.68)',
            opacity: interpolate(leftSpring, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(leftSpring, [0, 1], [32, 0])}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              height: 490,
              borderRadius: 20,
              overflow: 'hidden',
              backgroundColor: '#E5E7EB',
              border: '2px solid rgba(255,255,255,0.22)',
            }}
          >
            <Img
              src={staticFile('jsb-part2/muzharul_islam.jpg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '50% 25%',
                filter: 'sepia(0.14) contrast(1.08)',
              }}
            />
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF', marginTop: 16, textAlign: 'center' }}>
            মাযহারুল ইসলাম
          </div>
          <div
            style={{
              marginTop: 8,
              background: 'rgba(0, 150, 100, 0.28)',
              border: '2px solid #4ADE80',
              borderRadius: 999,
              padding: '6px 22px',
              fontSize: 28,
              fontWeight: 700,
              color: '#4ADE80',
            }}
          >
            শিষ্য ও সহ-স্থপতি
          </div>
        </div>

        {/* Louis Kahn */}
        <div
          style={{
            flex: 1,
            background: 'linear-gradient(180deg, rgba(10, 26, 38, 0.95) 0%, rgba(6, 16, 24, 0.98) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 28,
            padding: 18,
            boxShadow: '0 20px 44px rgba(0,0,0,0.68)',
            opacity: interpolate(rightSpring, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(rightSpring, [0, 1], [32, 0])}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              height: 490,
              borderRadius: 20,
              overflow: 'hidden',
              backgroundColor: '#1E242B',
              border: '2px solid rgba(255,255,255,0.22)',
            }}
          >
            <Img
              src={staticFile('jsb-part2/louis_kahn_portrait.jpg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '55% 18%',
                filter: 'sepia(0.18) brightness(1.06) contrast(1.10)',
              }}
            />
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, color: '#FFFFFF', marginTop: 16, textAlign: 'center' }}>
            লুই আই. কান
          </div>
          <div
            style={{
              marginTop: 8,
              background: 'rgba(255, 224, 54, 0.18)',
              border: '2px solid #FFE036',
              borderRadius: 999,
              padding: '6px 22px',
              fontSize: 28,
              fontWeight: 700,
              color: '#FFE036',
            }}
          >
            গুরু ও মূল স্থপতি
          </div>
        </div>
      </div>

      <HeadlineBlock line1="গুরু-শিষ্যের" line2="ভবন" size1={132} size2={162} accentFirst />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 3.35, lines: ['লুই কানকে ঢাকায় এনেছিলেন', 'স্থপতি মাযহারুল ইসলাম,'] },
          { startSec: 3.35, endSec: 5.25, lines: ['তিনি ছিলেন কানেরই ছাত্র।'] },
          { startSec: 5.25, endSec: 7.65, lines: ['গুরু-শিষ্যের যুগলবন্দি এই ভবন।'] },
          { startSec: 7.65, endSec: 9.65, lines: ['দুজনের নামই জড়িয়ে আছে এতে।'] },
        ]}
      />
      <ProgressStrip sceneId={9} />
    </AbsoluteFill>
  );
};

// Scene 10 (1:30-1:40) — Aga Khan Award for Architecture 1989
const Scene10AgaKhanAward: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const opacity = interpolate(frame, [0, 10, SCENE_FRAMES - 8, SCENE_FRAMES], [0, 1, 1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shots: ShotSpec[] = [
    {
      image: 'jsb-part2/parliament_front_vivid.jpg',
      startScale: 1.03,
      endScale: 1.14,
      startX: -10,
      endX: 10,
      startY: 0,
      endY: -6,
    },
    {
      image: 'jsb-part2/geom_window.jpg',
      startScale: 1.03,
      endScale: 1.14,
      startX: 0,
      endX: 0,
      startY: 12,
      endY: -10,
      objectPosition: '50% 38%',
    },
    {
      image: 'jsb-part2/louis_kahn_1960s_warm.jpg',
      startScale: 1.04,
      endScale: 1.15,
      startX: 10,
      endX: -10,
      startY: 0,
      endY: -6,
      objectPosition: '46% 45%',
    },
  ];
  const segLen = 10.0 / shots.length;
  const awardSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141C', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {shots.map((sh, i) => {
        const tStart = i * segLen;
        const tEnd = (i + 1) * segLen;
        const blendIn =
          i === 0
            ? 1
            : interpolate(sec, [tStart - 0.26, tStart + 0.26], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.inOut(Easing.sin),
              });
        if (blendIn <= 0.005) return null;
        const prog = interpolate(sec, [Math.max(0, tStart - 0.26), Math.min(10, tEnd + 0.26)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return <React.Fragment key={i}>{renderShot(sh, prog, blendIn)}</React.Fragment>;
      })}
      <DocScrim />

      {/* Regal Gold Award Plaque */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          right: 52,
          bottom: 348,
          display: 'flex',
          justifyContent: 'center',
          opacity: interpolate(awardSpring, [0, 1], [0, 1]),
          transform: `scale(${interpolate(awardSpring, [0, 1], [0.86, 1])})`,
        }}
      >
        <div
          style={{
            width: 920,
            background: 'linear-gradient(180deg, rgba(16, 22, 28, 0.94) 0%, rgba(8, 12, 16, 0.98) 100%)',
            border: '4px solid #FFE036',
            borderRadius: 30,
            padding: '22px 30px',
            boxShadow: '0 18px 46px rgba(0,0,0,0.72)',
            display: 'flex',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              flexShrink: 0,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #FFE866, #C98A00)',
              border: '4px solid #FFF7CC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 34,
              fontWeight: 700,
              color: '#141006',
              boxShadow: '0 8px 22px rgba(255, 214, 68, 0.45)',
            }}
          >
            ১৯৮৯
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 38, fontWeight: 700, color: '#FFE036', lineHeight: 1.2 }}>
              আগা খান স্থাপত্য পুরস্কার
            </div>
            <div style={{ fontSize: 29, fontWeight: 700, color: '#FFFFFF', marginTop: 6, lineHeight: 1.28 }}>
              বিশ্বজুড়ে স্বীকৃত আধুনিক স্থাপত্যের মাস্টারপিস
            </div>
          </div>
        </div>
      </div>

      <HeadlineBlock line1="আগা খান পুরস্কার" line2="১৯৮৯" size1={114} size2={166} accentFirst={false} />
      <SubtitleOverlay
        sec={sec}
        beats={[
          { startSec: 0.0, endSec: 4.15, lines: ['উনিশশো ঊননব্বই সালে ভবনটা পায়', 'আগা খান স্থাপত্য পুরস্কার।'] },
          { startSec: 4.15, endSec: 7.2, lines: ['বিশ্বজুড়ে স্বীকৃত স্থাপত্যের মাস্টারপিস।'] },
          { startSec: 7.2, endSec: 9.65, lines: ['স্থাপত্যের ছাত্ররা আজও এটা পড়ে।'] },
        ]}
      />
      <ProgressStrip sceneId={10} />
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
    ? spring({ frame: Math.max(0, frame - 76), fps, config: { damping: 15, stiffness: 120 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141C', opacity, fontFamily: "'Hind Siliguri', sans-serif" }}>
      {shots.map((sh, i) => {
        const tStart = i * segLen;
        const tEnd = (i + 1) * segLen;
        const blendIn =
          i === 0
            ? 1
            : interpolate(sec, [tStart - 0.26, tStart + 0.26], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.inOut(Easing.sin),
              });
        if (blendIn <= 0.005) return null;
        const prog = interpolate(sec, [Math.max(0, tStart - 0.26), Math.min(10, tEnd + 0.26)], [0, 1], {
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
      {showCommentCard && frame >= 76 && (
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
                বাংলাদেশের ৬৪ জেলা  •  ঢাকা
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
              কমেন্টে লিখুন, কোন রহস্যটা সবচেয়ে অবাক করলো আপনাকে?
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
                  fontSize: 33,
                  fontWeight: 700,
                  color: '#FFFFFF',
                }}
              >
                ১. তিন পাশে লেক
              </div>
              <div
                style={{
                  flex: 1,
                  background: 'linear-gradient(180deg, #C81D34, #8E1022)',
                  border: '3px solid #FFE07A',
                  borderRadius: 18,
                  padding: '14px 20px',
                  textAlign: 'center',
                  fontSize: 33,
                  fontWeight: 700,
                  color: '#FFFFFF',
                }}
              >
                ২. কলাম ছাড়া ভবন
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

export const JatiyaSangsadPart2_120s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050C14' }}>
      <Audio src={staticFile('jsb-part2/audio_mix_120s.wav')} volume={1} />

      {/* Scene 1: 0:00-0:10 — 3D Earth Zoom + Hook */}
      <Sequence from={0} durationInFrames={SCENE_FRAMES}>
        <Scene1Hook />
      </Sequence>

      {/* Scene 2: 0:10-0:20 — Artificial Lake on Three Sides + Dusk Reflection */}
      <Sequence from={300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={2}
          shot1={{
            image: 'jsb-part2/lake_reflection.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: -12,
            endX: 12,
            startY: 0,
            endY: -6,
            objectPosition: '46% 52%',
          }}
          shot2={{
            image: 'jsb-part2/sunset_flickr_1.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: 0,
            endX: 0,
            startY: 8,
            endY: -8,
            objectPosition: '50% 56%',
          }}
          shot3={{
            image: 'jsb-part2/lake_dusk_golden.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: 12,
            endX: -12,
            startY: 0,
            endY: -6,
            objectPosition: '48% 54%',
            filter: 'brightness(1.04) contrast(1.08) saturate(1.14)',
          }}
          line1="তিন পাশে"
          line2="লেক"
          size1={144}
          size2={166}
          accentFirst
          statPill="পানি ছুঁয়ে আছে দেয়াল  •  প্রতিবিম্বে দ্বিগুণ বিশালতা"
          subtitles={[
            {
              startSec: 0.0,
              endSec: 4.35,
              lines: ['ভবনের তিন পাশ ঘিরে আছে কৃত্রিম লেক,', 'পানি ছুঁয়ে আছে দেয়াল।'],
            },
            { startSec: 4.35, endSec: 7.0, lines: ['প্রতিবিম্বে ভবনটা দেখায় দ্বিগুণ বড়!'] },
            { startSec: 7.0, endSec: 9.65, lines: ['সন্ধ্যায় এই দৃশ্য সবচেয়ে সুন্দর।'] },
          ]}
        />
      </Sequence>

      {/* Scene 3: 0:20-0:30 — Nine Interlocking Concrete Blocks */}
      <Sequence from={600} durationInFrames={SCENE_FRAMES}>
        <Scene3NineBlocks />
      </Sequence>

      {/* Scene 4: 0:30-0:40 — Octagonal Assembly Chamber (354 Seats, 117ft Roof) */}
      <Sequence from={900} durationInFrames={SCENE_FRAMES}>
        <Scene4ChamberArch />
      </Sequence>

      {/* Scene 5: 0:40-0:50 — No Columns at All (Hollow Structural Concrete Walls) */}
      <Sequence from={1200} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={5}
          shot1={{
            image: 'jsb-part2/assembly_geom.jpg',
            startScale: 1.06,
            endScale: 1.18,
            startX: 0,
            endX: 0,
            startY: 16,
            endY: -10,
            objectPosition: '50% 24%',
            filter: 'brightness(1.06) contrast(1.10) saturate(1.06)',
          }}
          shot2={{
            image: 'jsb-part2/parliament_close.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: -12,
            endX: 12,
            startY: 0,
            endY: -6,
            objectPosition: '42% 48%',
          }}
          shot3={{
            image: 'jsb-part2/parliament_night_geom.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: 10,
            endX: -10,
            startY: 0,
            endY: -6,
            objectPosition: '46% 48%',
            filter: 'brightness(1.10) contrast(1.08) saturate(1.10)',
          }}
          line1="একটাও"
          line2="কলাম নেই!"
          size1={142}
          size2={150}
          accentFirst
          statPill="ফাঁপা কংক্রিট দেয়ালই ধরে রেখেছে পুরো কাঠামো"
          subtitles={[
            { startSec: 0.0, endSec: 4.25, lines: ['অবাক করা তথ্য, পুরো ভবনে', 'একটাও আলাদা কলাম নেই!'] },
            { startSec: 4.25, endSec: 6.9, lines: ['ফাঁপা দেয়ালই ধরে রেখেছে পুরো কাঠামো।'] },
            { startSec: 6.9, endSec: 9.65, lines: ['স্থাপত্যে এটা বিরল এক কৌশল।'] },
          ]}
        />
      </Sequence>

      {/* Scene 6: 0:50-1:00 — Geometric Cutouts (Circles, Triangles & Rectangles) */}
      <Sequence from={1500} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={6}
          shot1={{
            image: 'jsb-part2/parliament_close.jpg',
            startScale: 1.04,
            endScale: 1.16,
            startX: 10,
            endX: -12,
            startY: 0,
            endY: -6,
            objectPosition: '40% 44%',
          }}
          shot2={{
            image: 'jsb-part2/parliament_vert_2.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: 0,
            endX: 0,
            startY: 10,
            endY: -10,
            objectPosition: '50% 48%',
            filter: 'sepia(0.12) brightness(1.06) contrast(1.12)',
          }}
          shot3={{
            image: 'jsb-part2/geom_window.jpg',
            startScale: 1.03,
            endScale: 1.15,
            startX: -8,
            endX: 8,
            startY: 8,
            endY: -8,
            objectPosition: '50% 42%',
          }}
          line1="বৃত্ত, ত্রিভুজের"
          line2="দেয়াল"
          size1={124}
          size2={158}
          accentFirst={false}
          statPill="রোদ-বৃষ্টি ঠেকিয়ে ভেতরে ঢোকায় প্রাকৃতিক আলো ও বাতাস"
          subtitles={[
            { startSec: 0.0, endSec: 3.15, lines: ['দেয়ালে বড় বড় বৃত্ত,', 'ত্রিভুজ আর আয়তক্ষেত্র।'] },
            {
              startSec: 3.15,
              endSec: 6.75,
              lines: ['এগুলোই রোদ-বৃষ্টি ঠেকিয়ে', 'ভেতরে ঢোকায় আলো আর বাতাস।'],
            },
            { startSec: 6.75, endSec: 9.65, lines: ['সাজ নয়, এটাই এয়ার কন্ডিশনের বিকল্প।'] },
          ]}
        />
      </Sequence>

      {/* Scene 7: 1:00-1:10 — Seven-Storey Ambulatory Walkway & Light from Above */}
      <Sequence from={1800} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={7}
          shot1={{
            image: 'jsb-part2/ambulatory_light.jpg',
            startScale: 1.02,
            endScale: 1.14,
            startX: 0,
            endX: 0,
            startY: 12,
            endY: -10,
            objectPosition: '50% 52%',
            filter: 'brightness(1.06) contrast(1.09) saturate(1.12)',
          }}
          shot2={{
            image: 'jsb-part2/parliament_vert_1.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: -8,
            endX: 8,
            startY: 8,
            endY: -8,
            objectPosition: '50% 45%',
            filter: 'sepia(0.14) brightness(1.06) contrast(1.12)',
          }}
          shot3={{
            image: 'jsb-part2/chamber_interior_2.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: 8,
            endX: -8,
            startY: 0,
            endY: -6,
            filter: 'brightness(1.08) contrast(1.10)',
          }}
          line1="সাত তলার"
          line2="আলোর পথ"
          size1={136}
          size2={150}
          accentFirst
          statPill="অধিবেশন কক্ষ ঘিরে ৭ তলা পথ  •  কানের নকশার প্রাণ"
          subtitles={[
            { startSec: 0.0, endSec: 3.4, lines: ['অধিবেশন কক্ষ ঘিরে', 'সাত তলা উঁচু ঘোরানো পথ।'] },
            { startSec: 3.4, endSec: 6.9, lines: ['ছাদ থেকে আলো নেমে আসে', 'যেন আকাশ থেকে ঝরছে।'] },
            { startSec: 6.9, endSec: 9.65, lines: ['এই আলোই কানের নকশার প্রাণ।'] },
          ]}
        />
      </Sequence>

      {/* Scene 8: 1:10-1:20 — White Marble Strips Banding the Grey Concrete */}
      <Sequence from={2100} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={8}
          shot1={{
            image: 'jsb-part2/parliament_night_geom.jpg',
            startScale: 1.08,
            endScale: 1.20,
            startX: 14,
            endX: -12,
            startY: 0,
            endY: -8,
            objectPosition: '36% 46%',
            filter: 'brightness(1.10) contrast(1.10) saturate(1.08)',
          }}
          shot2={{
            image: 'jsb-part2/parliament_pano.jpg',
            startScale: 1.04,
            endScale: 1.15,
            startX: -12,
            endX: 12,
            startY: 0,
            endY: -6,
            objectPosition: '50% 56%',
          }}
          shot3={{
            image: 'jsb-part2/parliament_south_plaza.jpg',
            startScale: 1.04,
            endScale: 1.16,
            startX: 0,
            endX: 0,
            startY: 10,
            endY: -10,
            objectPosition: '50% 54%',
          }}
          line1="মার্বেলের"
          line2="ফিতা"
          size1={144}
          size2={166}
          accentFirst={false}
          statPill="কংক্রিটের গায়ে মাপে মাপে বসানো সাদা মার্বেলের ফিতা"
          subtitles={[
            {
              startSec: 0.0,
              endSec: 4.0,
              lines: ['কংক্রিটের গায়ে সাদা মার্বেলের ফিতা', 'টানা সারা ভবন জুড়ে।'],
            },
            { startSec: 4.0, endSec: 7.1, lines: ['দূর থেকে এটাই ভবনের পরিচিত চেহারা।'] },
            { startSec: 7.1, endSec: 9.65, lines: ['প্রতিটা ফিতা মাপে মাপে বসানো।'] },
          ]}
        />
      </Sequence>

      {/* Scene 9: 1:20-1:30 — Muzharul Islam & Louis I. Kahn */}
      <Sequence from={2400} durationInFrames={SCENE_FRAMES}>
        <Scene9GuruShishya />
      </Sequence>

      {/* Scene 10: 1:30-1:40 — Aga Khan Award for Architecture 1989 */}
      <Sequence from={2700} durationInFrames={SCENE_FRAMES}>
        <Scene10AgaKhanAward />
      </Sequence>

      {/* Scene 11: 1:40-1:50 — Riverine Bengal in Concrete, Water & Light */}
      <Sequence from={3000} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={11}
          shot1={{
            image: 'jsb-part2/lake_dusk_golden.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: -12,
            endX: 12,
            startY: 0,
            endY: -6,
            objectPosition: '46% 52%',
            filter: 'brightness(1.04) contrast(1.09) saturate(1.16)',
          }}
          shot2={{
            image: 'jsb-part2/parliament_front_vivid.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: 10,
            endX: -10,
            startY: 0,
            endY: -6,
            objectPosition: '50% 48%',
            filter: 'sepia(0.18) brightness(1.04) contrast(1.09) saturate(1.18)',
          }}
          shot3={{
            image: 'jsb-part2/parliament_sherebangla.jpg',
            startScale: 1.03,
            endScale: 1.14,
            startX: -8,
            endX: 8,
            startY: 0,
            endY: -6,
            filter: 'brightness(1.06) contrast(1.08) saturate(1.16)',
          }}
          line1="নদীমাতৃক"
          line2="বাংলার রূপ"
          size1={136}
          size2={144}
          accentFirst
          statPill="লেক  •  আলো  •  জ্যামিতি — পৃথিবীতে অনন্য স্থাপত্য"
          subtitles={[
            {
              startSec: 0.0,
              endSec: 4.75,
              lines: ['লেক, আলো আর জ্যামিতি মিলিয়ে', 'কান বানিয়েছিলেন নদীমাতৃক বাংলার রূপ।'],
            },
            { startSec: 4.75, endSec: 6.75, lines: ['তাই এই ভবন এত আলাদা।'] },
            { startSec: 6.75, endSec: 9.65, lines: ['পৃথিবীর আর কোথাও এমন সংসদ ভবন নেই।'] },
          ]}
        />
      </Sequence>

      {/* Scene 12: 1:50-2:00 — Golden Light Reflection + Bangla Comment CTA */}
      <Sequence from={3300} durationInFrames={SCENE_FRAMES}>
        <PhotoDocScene
          sceneId={12}
          shot1={{
            image: 'jsb-part2/lake_dusk_golden.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: -10,
            endX: 10,
            startY: 0,
            endY: -6,
            objectPosition: '46% 52%',
            filter: 'brightness(1.04) contrast(1.09) saturate(1.16)',
          }}
          shot2={{
            image: 'jsb-part2/parliament_front_vivid.jpg',
            startScale: 1.03,
            endScale: 1.13,
            startX: 10,
            endX: -10,
            startY: 0,
            endY: -6,
            objectPosition: '50% 48%',
            filter: 'sepia(0.20) brightness(1.04) contrast(1.09) saturate(1.18)',
          }}
          line1="কমেন্টে লিখুন,"
          line2="কোনটা অবাক করলো?"
          size1={118}
          size2={96}
          accentFirst={false}
          showCommentCard
          subtitles={[
            { startSec: 0.0, endSec: 2.55, lines: ['জাতীয় সংসদ ভবন, পার্ট টু শেষ!'] },
            {
              startSec: 2.55,
              endSec: 6.4,
              lines: ['কমেন্টে লিখুন, কোন রহস্যটা', 'সবচেয়ে অবাক করলো আপনাকে?'],
            },
            { startSec: 6.4, endSec: 9.65, lines: ['লেক, নাকি কলাম ছাড়া দাঁড়িয়ে থাকা ভবন?'] },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Mandatory 1080x1920 Vertical JPG Thumbnail matching exact THUMBNAIL SPECS (Aerial Jatiya Sangsad & Lake)
export const JatiyaSangsadPart2Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#071014',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Lower dark blurred backdrop derived from REAL aerial Jatiya Sangsad Bhaban photo */}
      <Img
        src={staticFile('jsb-part2/parliament_aerial.jpg')}
        style={{
          position: 'absolute',
          inset: -40,
          width: 'calc(100% + 80px)',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          objectPosition: '50% 45%',
          filter: 'blur(34px) brightness(0.24) saturate(1.18)',
        }}
      />

      {/* Upper half: REAL Wikimedia Commons aerial photo of Jatiya Sangsad Bhaban & lake, cropped close, sharp & bright */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 1080,
          overflow: 'hidden',
          WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 76%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, #000 0%, #000 76%, transparent 100%)',
        }}
      >
        <Img
          src={staticFile('jsb-part2/parliament_aerial.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 36%',
            transform: 'scale(1.92) translateY(108px)',
            filter: 'brightness(1.06) contrast(1.11) saturate(1.16)',
          }}
        />
      </div>

      {/* Top badge scrim + rich lower readability wash */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 14, 18, 0.56) 0%, rgba(6, 14, 18, 0.0) 16%, rgba(6, 14, 18, 0.0) 45%, rgba(6, 10, 14, 0.74) 60%, rgba(5, 7, 10, 0.93) 100%)',
        }}
      />

      {/* Subtle golden glow behind main hook text */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          top: 940,
          height: 450,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 214, 78, 0.24) 0%, rgba(255, 214, 78, 0) 70%)',
        }}
      />

      {/* Top Red Rounded Badge: বাংলাদেশের ৬৪ জেলা | ঢাকা */}
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(180deg, rgba(234, 38, 60, 0.98) 0%, rgba(186, 18, 40, 0.99) 100%)',
            border: '4px solid rgba(255, 224, 140, 0.94)',
            borderRadius: 999,
            padding: '16px 54px',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
          }}
        >
          <span
            style={{
              fontSize: 45,
              fontWeight: 700,
              color: '#FFFFFF',
              WebkitTextStroke: '2px #5A0812',
              paintOrder: 'stroke fill',
              textShadow: '0 3px 6px rgba(0,0,0,0.45)',
            }}
          >
            বাংলাদেশের ৬৪ জেলা  |  ঢাকা
          </span>
        </div>
      </div>

      {/* Main Hook Text + Subtitle + Highlight */}
      <div
        style={{
          position: 'absolute',
          left: 30,
          right: 30,
          top: 960,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {/* First line: সংসদ ভবনের (Yellow, black outline) */}
        <div
          style={{
            fontSize: 146,
            fontWeight: 700,
            lineHeight: 1.08,
            color: '#FFDA28',
            WebkitTextStroke: '15px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 26px rgba(0, 0, 0, 0.86)',
          }}
        >
          সংসদ ভবনের
        </div>

        {/* Second line: লুকানো রহস্য! (White, black outline) */}
        <div
          style={{
            fontSize: 150,
            fontWeight: 700,
            lineHeight: 1.06,
            color: '#FFFFFF',
            WebkitTextStroke: '16px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 28px rgba(0, 0, 0, 0.90)',
            marginTop: 8,
          }}
        >
          লুকানো রহস্য!
        </div>

        {/* Gold divider */}
        <div
          style={{
            width: 460,
            height: 8,
            borderRadius: 999,
            backgroundColor: '#FFD644',
            marginTop: 26,
            marginBottom: 24,
            boxShadow: '0 4px 14px rgba(0,0,0,0.55)',
          }}
        />

        {/* White bold text: জাতীয় সংসদ ভবন, পার্ট ২ */}
        <div
          style={{
            fontSize: 80,
            fontWeight: 700,
            lineHeight: 1.15,
            color: '#FFFFFF',
            WebkitTextStroke: '8px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 20px rgba(0, 0, 0, 0.78)',
          }}
        >
          জাতীয় সংসদ ভবন, পার্ট ২
        </div>

        {/* Smaller yellow text: একটাও কলাম নেই! */}
        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            lineHeight: 1.22,
            color: '#FFDC38',
            WebkitTextStroke: '5px #080A0E',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 14px rgba(0, 0, 0, 0.74)',
            marginTop: 18,
          }}
        >
          একটাও কলাম নেই!
        </div>
      </div>

      {/* Bottom Black Rounded Strip with White Text: কমেন্টে লিখুন, কোনটা অবাক করলো? */}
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
            border: '3.5px solid rgba(255, 218, 68, 0.88)',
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
              textShadow: '0 3px 6px rgba(0, 0, 0, 0.50)',
            }}
          >
            কমেন্টে লিখুন, কোনটা অবাক করলো?
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
