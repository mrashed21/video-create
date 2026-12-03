import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import audioData from '../data/daduNatiAudioData.json';
import { BanglaTownRoomBg2D } from '../components/2d/BanglaTownRoomBg2D';
import { Dadu2DAction, DaduCartoon2D } from '../components/2d/DaduCartoon2D';
import { Chotu2DAction, ChotuCartoon2D } from '../components/2d/ChotuCartoon2D';
import { Katty2DAction, KattyCartoon2D } from '../components/2d/KattyCartoon2D';

const CLIP_TITLES: Record<number, { text: string; grad: [string, string] }> = {
  1: { text: 'পড়তে মন চাচ্ছে না!', grad: ['#ea580c', '#c2410c'] },
  2: { text: 'আমরা সাতজন!', grad: ['#0d9488', '#0f766e'] },
  3: { text: 'আটজন থেকে আবার সাতজন!', grad: ['#d97706', '#b45309'] },
  4: { text: 'বিয়ে করলে আটজন!', grad: ['#e11d48', '#be123c'] },
  5: { text: 'আবার সাতজন!', grad: ['#dc2626', '#991b1b'] },
  6: { text: 'যা, টিভি দেখ!', grad: ['#16a34a', '#15803d'] },
};

function lerp(a: number, b: number, u: number): number {
  const k = Math.max(0, Math.min(1, u));
  return a + (b - a) * k;
}

/**
 * Classic Bangla TV Cartoon (Gopal Bhar / Nat Boltu) Thought Bubble with a funny cartoon dog!
 * Rendered in Scene 3 when Chotu worries about the dog chasing Katty.
 */
const CartoonDogThoughtBubble: React.FC<{ scale: number; t: number }> = ({ scale, t }) => {
  if (scale <= 0.02) return null;
  const barkJaw = Math.abs(Math.sin(t * 10)) * 8;
  return (
    <g transform={`translate(760, 745) scale(${scale})`}>
      {/* Trailing cloud thought dots leading down toward Chotu */}
      <circle cx="-18" cy="175" r="14" fill="#fffdf5" stroke="#2d190d" strokeWidth="4" />
      <circle cx="-6" cy="134" r="22" fill="#fffdf5" stroke="#2d190d" strokeWidth="4.2" />
      {/* Fluffy comic thought cloud */}
      <path
        d="M-120,25 C-152,20 -162,-32 -126,-52 C-128,-96 -74,-120 -36,-96 C-8,-128 58,-126 82,-90 C128,-100 162,-56 142,-16 C168,18 140,74 96,68 C74,98 16,102 -12,78 C-52,102 -118,80 -120,25 Z"
        fill="#fffdf5"
        stroke="#2d190d"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* Goofy Scruffy Cartoon Barking Dog inside thought bubble */}
      <g transform="translate(0, -10)">
        {/* Dog body */}
        <ellipse cx="-26" cy="24" rx="48" ry="28" fill="#a8683a" stroke="#2d190d" strokeWidth="4.2" />
        {/* Wagging tail */}
        <path
          d={`M-72,16 Q${-96},${-6 + Math.sin(t * 14) * 10} -86,-22`}
          fill="none"
          stroke="#a8683a"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Dog head & big snout */}
        <g transform="translate(30, -8)">
          {/* Floppy ears */}
          <ellipse cx="-24" cy="4" rx="13" ry="26" transform="rotate(18 -24 4)" fill="#6e3e1e" stroke="#2d190d" strokeWidth="4" />
          <ellipse cx="0" cy="-2" rx="34" ry="30" fill="#a8683a" stroke="#2d190d" strokeWidth="4.2" />
          <ellipse cx="32" cy="4" rx="24" ry="18" fill="#c78856" stroke="#2d190d" strokeWidth="4" />
          {/* Big dark dog nose */}
          <ellipse cx="50" cy="-4" rx="10" ry="8" fill="#1e1612" />
          {/* Goofy intense cartoon eyes */}
          <circle cx="8" cy="-12" r="9" fill="#ffffff" stroke="#2d190d" strokeWidth="3.2" />
          <circle cx="11" cy="-12" r="4.5" fill="#111" />
          <path d="M-4,-24 L20,-18" stroke="#2d190d" strokeWidth="4" strokeLinecap="round" />
          {/* Open barking mouth with pointy cartoon teeth! */}
          <path
            d={`M14,14 L46,14 Q40,${28 + barkJaw} 24,${28 + barkJaw} Z`}
            fill="#8c1828"
            stroke="#2d190d"
            strokeWidth="3.5"
          />
          <polygon points="20,14 25,22 30,14" fill="#ffffff" />
          <polygon points="34,14 39,22 44,14" fill="#ffffff" />
          {/* Bark sound wave arcs */}
          <path d="M64,-12 Q78,-2 64,10" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          <path d="M76,-20 Q94,-2 76,18" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        </g>
        {/* Red collar */}
        <path d="M-2,2 Q14,14 24,2" fill="none" stroke="#dc2626" strokeWidth="8" strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * Crisp 100% Bengali Top Headline Ribbon (Hind Siliguri Bold, zero English).
 */
const SceneHeadlineBangla: React.FC<{ text: string; grad: [string, string]; localFrame: number }> = ({
  text,
  grad,
  localFrame,
}) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: localFrame - 3, fps, config: { damping: 14, stiffness: 150 } });
  const opacity = interpolate(localFrame, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ty = interpolate(pop, [0, 1], [-36, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 108,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        transform: `translateY(${ty}px) scale(${0.86 + 0.14 * pop})`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: "'Hind Siliguri', sans-serif",
          fontWeight: 700,
          fontSize: text.length > 18 ? 56 : 64,
          color: '#fffdf7',
          padding: '16px 50px',
          borderRadius: 999,
          background: `linear-gradient(180deg, ${grad[0]} 0%, ${grad[1]} 100%)`,
          border: '4px solid rgba(255, 240, 182, 0.92)',
          boxShadow: '0 20px 44px rgba(45, 22, 6, 0.36), inset 0 2px 6px rgba(255,255,255,0.35)',
          textShadow: '0 4px 10px rgba(0,0,0,0.34)',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/**
 * Clean 100% Bengali Bottom Dialogue Subtitle Capsule synced to active speaker.
 */
const BengaliSubtitleBar: React.FC<{ clipNum: number; localSec: number }> = ({ clipNum, localSec }) => {
  const active = audioData.lines.find(
    (l) => l.clip === clipNum && localSec >= l.clipStart - 0.06 && localSec <= l.clipEnd + 0.16
  );
  if (!active) return null;

  const isChotu = active.speaker === 'chotu';
  const speakerLabel = isChotu ? 'ছোটু' : 'দাদু';
  const badgeBg = isChotu
    ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
    : 'linear-gradient(135deg, #0d9488, #115e59)';

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 92,
        left: 46,
        right: 46,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(26, 16, 8, 0.88)',
          border: '3.5px solid rgba(255, 228, 160, 0.78)',
          borderRadius: 34,
          padding: '18px 36px 22px 36px',
          boxShadow: '0 18px 40px rgba(0, 0, 0, 0.42)',
          maxWidth: 960,
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <span
            style={{
              fontFamily: "'Hind Siliguri', sans-serif",
              fontWeight: 700,
              fontSize: 32,
              color: '#ffffff',
              background: badgeBg,
              padding: '3px 26px',
              borderRadius: 999,
              border: '2px solid rgba(255,255,255,0.7)',
            }}
          >
            {speakerLabel}
          </span>
        </div>
        <div
          style={{
            fontFamily: "'Hind Siliguri', sans-serif",
            fontWeight: 700,
            fontSize: active.text.length > 75 ? 36 : 42,
            lineHeight: 1.32,
            color: '#fff9ec',
            textShadow: '0 3px 8px rgba(0,0,0,0.55)',
          }}
        >
          {active.text}
        </div>
      </div>
    </div>
  );
};

const FamilyCountChip: React.FC<{ label: string; accent: string }> = ({ label, accent }) => (
  <div
    style={{
      position: 'absolute',
      top: 242,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      pointerEvents: 'none',
    }}
  >
    <div
      style={{
        fontFamily: "'Hind Siliguri', sans-serif",
        fontWeight: 700,
        fontSize: 42,
        color: '#2c1808',
        background: 'linear-gradient(180deg, #fef3c7 0%, #fde68a 100%)',
        border: `4px solid ${accent}`,
        borderRadius: 999,
        padding: '9px 38px',
        boxShadow: '0 14px 30px rgba(45, 22, 6, 0.28)',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  </div>
);

const ComicPuffBangla: React.FC<{ text: string; left: number; top: number; scale: number; rotate?: number }> = ({
  text,
  left,
  top,
  scale,
  rotate = -5,
}) => {
  if (scale <= 0.02) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`,
        fontFamily: "'Hind Siliguri', sans-serif",
        fontWeight: 700,
        fontSize: 46,
        color: '#9a3412',
        background: 'radial-gradient(circle, #fffbeb 30%, #fde68a 100%)',
        border: '5px solid #2d190d',
        borderRadius: 34,
        padding: '12px 30px',
        boxShadow: '0 14px 28px rgba(0,0,0,0.28)',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/**
 * Classic Bangla TV Cartoon Radial Shock Speedlines (Scene 5 Dadu Freeze!)
 */
const ShockLines2D: React.FC<{ intensity: number }> = ({ intensity }) => {
  if (intensity <= 0.02) return null;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, opacity: intensity * 0.62, pointerEvents: 'none' }}
    >
      {Array.from({ length: 28 }).map((_, i) => {
        const ang = (i / 28) * Math.PI * 2;
        const r1 = 380 + (i % 3) * 52;
        const r2 = 1120;
        const cx = 540;
        const cy = 920;
        return (
          <line
            key={i}
            x1={cx + Math.cos(ang) * r1}
            y1={cy + Math.sin(ang) * r1}
            x2={cx + Math.cos(ang) * r2}
            y2={cy + Math.sin(ang) * r2}
            stroke={i % 3 === 0 ? '#fef08a' : '#ffffff'}
            strokeWidth={i % 2 === 0 ? 11 : 5}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/**
 * Core 2D Gopal Bhar / Nat Boltu / Gulte Mama Style Bangla TV Cartoon Scene Renderer (Scenes 1..6).
 */
export const DaduNatiScene2D: React.FC<{ fixedClipNum?: number }> = ({ fixedClipNum }) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clipNum = fixedClipNum ?? Math.min(6, Math.floor(rawFrame / 300) + 1);
  const frame = fixedClipNum ? rawFrame : rawFrame - (clipNum - 1) * 300; // 0..299
  const t = frame / fps;
  const globalFrame = Math.min(1799, Math.max(0, (clipNum - 1) * 300 + frame));

  // Real 30fps audio-driven lip-sync envelopes from v2 voice files!
  const daduMouth = audioData.daduEnv[globalFrame] ?? 0;
  const chotuMouth = audioData.chotuEnv[globalFrame] ?? 0;

  // Character-locked default positions seated comfortably on the TOWN DALAN GHOR SOFA!
  let daduX = 345;
  let daduY = 1388;
  let daduScale = 1.0;
  let daduAction: Dadu2DAction = 'warm_smile';
  let shockAmount = 0;

  let chotuX = 735;
  let chotuY = 1396;
  let chotuScale = 0.96;
  let chotuAction: Chotu2DAction = 'ask_tv';
  let chotuHoldingBook = true;
  let fingerCount = 5;

  // Katty curled peacefully sleeping on the drawing-room rug right near Dadu's feet!
  let kattyX = 486;
  let kattyY = 1592;
  let kattyScale = 1.04;
  let kattyFlipX = false;
  let kattyAction: Katty2DAction = 'sleep';

  // Whether Chotu/Katty are sitting on floor in front of TV cabinet (behind foreground sofa in Scene 6!)
  let chotuAtTv = false;
  let droppedBook: { x: number; y: number } | null = null;

  // Dynamic 2D camera (scale + panX + panY)
  let camScale = 1.02;
  let camPanX = 0;
  let camPanY = 0;
  let parallaxX = 0;
  let tvBright = false;

  // === SCENE-BY-SCENE 2D TOWN DRAWING ROOM CHOREOGRAPHY (SOFA + DALAN GHOR TV!) ===
  if (clipNum === 1) {
    // 0:00–0:10 — "পড়তে মন চাচ্ছে না!"
    tvBright = true;
    if (t < 4.0) {
      chotuAction = 'ask_tv';
      daduAction = 'warm_smile';
      const u = Easing.inOut(Easing.cubic)(t / 4.0);
      camScale = lerp(1.01, 1.09, u);
      camPanX = lerp(10, -45, u);
      camPanY = lerp(0, -18, u);
      parallaxX = lerp(0.1, 0.55, u);
    } else {
      chotuAction = 'pout';
      daduAction = 'wave_refuse';
      const u = Easing.inOut(Easing.cubic)(Math.min(1, (t - 4.0) / 2.2));
      camScale = lerp(1.09, 1.08, u);
      camPanX = lerp(-45, 45, u);
      camPanY = lerp(-18, -14, u);
      parallaxX = lerp(0.55, -0.45, u);
    }
  } else if (clipNum === 2) {
    // 0:10–0:20 — "আমরা সাতজন!"
    chotuAction = 'count_fingers';
    chotuHoldingBook = true;
    daduAction = 'listen';
    kattyAction = t >= 7.5 ? 'meow' : 'sleep';
    if (t < 4.8) fingerCount = 1;
    else if (t < 5.5) fingerCount = 2;
    else if (t < 6.4) fingerCount = 4;
    else if (t < 7.6) fingerCount = 6;
    else fingerCount = 7;

    if (t < 6.5) {
      const u = Easing.inOut(Easing.cubic)(t / 6.5);
      camScale = lerp(1.02, 1.11, u);
      camPanX = lerp(0, -52, u);
      camPanY = lerp(0, -28, u);
      parallaxX = lerp(0, 0.5, u);
    } else {
      const u = Easing.inOut(Easing.cubic)((t - 6.5) / 3.5);
      camScale = lerp(1.11, 1.10, u);
      camPanX = lerp(-52, 10, u);
      camPanY = lerp(-28, -82, u);
      parallaxX = lerp(0.5, -0.1, u);
    }
  } else if (clipNum === 3) {
    // 0:20–0:30 — "আটজন থেকে আবার সাতজন!"
    if (t < 4.9) {
      daduAction = 'laugh_dog';
      chotuAction = t > 3.2 ? 'pout' : 'listen_innocent';
      kattyAction = 'sleep';
      const u = Easing.inOut(Easing.cubic)(t / 4.9);
      camScale = lerp(1.03, 1.12, u);
      camPanX = lerp(18, 60, u);
      camPanY = lerp(-8, -22, u);
      parallaxX = lerp(-0.15, -0.6, u);
    } else {
      // Chotu worriedly picks up Katty from the rug onto the sofa & hugs her!
      daduAction = 'warm_smile';
      chotuAction = 'worry_hug_cat';
      chotuHoldingBook = false;
      droppedBook = { x: 862, y: 1372 };

      const liftU = Easing.out(Easing.cubic)(Math.min(1, (t - 4.9) / 0.55));
      kattyX = lerp(486, 732, liftU);
      kattyY = lerp(1592, 1344, liftU);
      kattyScale = lerp(1.04, 0.94, liftU);
      kattyFlipX = true;
      kattyAction = liftU > 0.35 ? 'hugged' : 'meow';

      const camU = Easing.inOut(Easing.cubic)(Math.min(1, (t - 4.9) / 1.3));
      camScale = lerp(1.12, 1.14, camU);
      camPanX = lerp(60, -68, camU);
      camPanY = lerp(-22, -14, camU);
      parallaxX = lerp(-0.6, 0.65, camU);
    }
  } else if (clipNum === 4) {
    // 0:30–0:40 — "বিয়ে করলে আটজন!"
    kattyAction = 'sleep';
    if (t < 5.25) {
      daduAction = 'wink_tease';
      chotuAction = t > 2.0 ? 'shy_laugh' : 'listen_innocent';
      const u = Easing.inOut(Easing.cubic)(t / 5.25);
      camScale = lerp(1.03, 1.13, u);
      camPanX = lerp(15, 58, u);
      camPanY = lerp(-8, -20, u);
      parallaxX = lerp(-0.1, -0.55, u);
    } else {
      daduAction = 'listen';
      chotuAction = 'count_again';
      fingerCount = 7;
      const u = Easing.inOut(Easing.cubic)(Math.min(1, (t - 5.25) / 1.3));
      camScale = lerp(1.13, 1.12, u);
      camPanX = lerp(58, -56, u);
      camPanY = lerp(-20, -22, u);
      parallaxX = lerp(-0.55, 0.55, u);
    }
  } else if (clipNum === 5) {
    // 0:40–0:50 — "আবার সাতজন!" — Dadu's smile freezes, eyes widen!
    kattyAction = 'sleep';
    if (t < 4.4) {
      daduAction = 'proud_talk';
      chotuAction = 'listen_innocent';
      const u = Easing.inOut(Easing.cubic)(t / 4.4);
      camScale = lerp(1.03, 1.12, u);
      camPanX = lerp(18, 62, u);
      camPanY = lerp(-10, -22, u);
      parallaxX = lerp(-0.15, -0.6, u);
    } else if (t < 8.22) {
      daduAction = t > 7.45 ? 'shock_freeze' : 'warm_smile';
      shockAmount = t > 7.45 ? Math.min(1, (t - 7.45) / 0.75) : 0;
      chotuAction = 'deadpan_innocent';
      const u = Easing.inOut(Easing.cubic)(Math.min(1, (t - 4.4) / 1.3));
      camScale = lerp(1.12, 1.11, u);
      camPanX = lerp(62, -44, u);
      camPanY = lerp(-22, -18, u);
      parallaxX = lerp(-0.6, 0.45, u);
    } else {
      // ICONIC NAT BOLTU / GOPAL BHAR COMEDY FREEZE SNAP-ZOOM RIGHT ONTO DADU'S FACE ON THE SOFA!!
      daduAction = 'shock_freeze';
      chotuAction = 'deadpan_innocent';
      shockAmount = 1.0;
      const zSpring = spring({
        frame: frame - Math.round(8.22 * fps),
        fps,
        config: { damping: 13, stiffness: 210 },
      });
      const shakeT = t - 8.22;
      const shakeDecay = shakeT >= 0 && shakeT < 0.4 ? 1 - shakeT / 0.4 : 0;
      const sx = shakeDecay * Math.sin(shakeT * 82) * 16;
      const sy = shakeDecay * Math.cos(shakeT * 94) * 14;

      camScale = lerp(1.11, 1.62, zSpring);
      camPanX = lerp(-44, 200, zSpring) + sx;
      camPanY = lerp(-18, -110, zSpring) + sy;
      parallaxX = lerp(0.45, -0.85, zSpring);
    }
  } else if (clipNum === 6) {
    // 0:50–1:00 — Punchline: "যা, টিভি দেখ!" (short 3.43s voice + 6s visual comedy!)
    tvBright = true;
    chotuHoldingBook = false;
    droppedBook = { x: 750, y: 1365 };

    if (t < 3.85) {
      // Dadu pretends angry on the sofa & points up-right toward the drawing-room TV!
      daduAction = 'mock_angry_point';
      if (t > 2.5) {
        // Chotu hops happily off the sofa onto the rug cheering!
        const hopU = Easing.out(Easing.cubic)(Math.min(1, (t - 2.5) / 0.45));
        chotuX = lerp(735, 760, hopU);
        chotuY = lerp(1368, 1522, hopU);
        chotuAction = 'jump_delight';
      } else {
        chotuAction = 'listen_innocent';
      }
      kattyAction = t > 3.1 ? 'meow' : 'sleep';
      const shakeT = t - 0.45;
      const angryShake = shakeT >= 0 && shakeT < 0.36 ? (1 - shakeT / 0.36) * 14 : 0;
      const u = Easing.inOut(Easing.cubic)(t / 3.85);
      camScale = lerp(1.02, 1.07, u);
      camPanX = lerp(12, 0, u) + Math.sin(t * 74) * angryShake;
      camPanY = lerp(-6, -12, u) + Math.cos(t * 86) * angryShake;
      parallaxX = lerp(-0.1, 0, u);
    } else if (t < 6.65) {
      // VISUAL COMEDY: Chotu sprints AROUND the right side of the sofa on the tiled floor toward the glowing TV, Katty leaps behind him!
      daduAction = t > 5.1 ? 'burst_laugh' : 'warm_smile';
      const runU = Easing.inOut(Easing.quad)(Math.min(1, (t - 3.85) / 2.45));
      const arcOut = Math.sin(runU * Math.PI) * 215; // Curves cleanly around right armrest on tiled floor!
      chotuX = lerp(760, 824, runU) + arcOut;
      chotuY = lerp(1522, 1044, runU);
      chotuScale = lerp(0.96, 0.54, runU);
      chotuAction = 'run_to_tv';
      chotuAtTv = runU > 0.72;

      const katU = Easing.inOut(Easing.quad)(Math.max(0, Math.min(1, (t - 4.10) / 2.35)));
      const katArc = Math.sin(katU * Math.PI) * 320;
      kattyX = lerp(486, 736, katU) + katArc;
      kattyY = lerp(1592, 1054, katU);
      kattyScale = lerp(1.04, 0.56, katU);
      kattyAction = 'run_jump';

      const camU = Easing.inOut(Easing.cubic)((t - 3.85) / 2.8);
      camScale = lerp(1.07, 1.11, camU);
      camPanX = lerp(0, -42, camU);
      camPanY = lerp(-12, 42, camU);
      parallaxX = lerp(0, 0.3, camU);
    } else {
      // HEARTWARMING FINALE: Dadu roaring with belly laughter on the sofa while Chotu & Katty watch TV in background!
      daduAction = 'burst_laugh';
      chotuX = 824;
      chotuY = 1044;
      chotuScale = 0.54;
      chotuAction = 'watch_tv';
      chotuAtTv = true;

      kattyX = 736;
      kattyY = 1054;
      kattyScale = 0.56;
      kattyAction = 'watch_tv';

      const camU = Easing.out(Easing.cubic)(Math.min(1, (t - 6.65) / 1.2));
      camScale = lerp(1.11, 1.22, camU);
      camPanX = lerp(-42, 108, camU);
      camPanY = lerp(42, -32, camU);
      parallaxX = lerp(0.3, -0.48, camU);
    }
  }

  // Animated Bengali family counter chip (100% Bengali numerals!)
  let countBadge: { label: string; accent: string } | null = null;
  if (clipNum === 2) {
    if (t >= 3.9 && t < 4.8) countBadge = { label: '১. আমি', accent: '#0d9488' };
    else if (t >= 4.8 && t < 5.5) countBadge = { label: '২. বোন', accent: '#0d9488' };
    else if (t >= 5.5 && t < 6.4) countBadge = { label: '৩. দাদু  •  ৪. দাদি', accent: '#0d9488' };
    else if (t >= 6.4 && t < 7.6) countBadge = { label: '৫–৬. বাবা-মা', accent: '#0d9488' };
    else if (t >= 7.6) countBadge = { label: '৭. বিড়াল ছানা ক্যাটি!', accent: '#ea580c' };
  } else if (clipNum === 3) {
    if (t >= 2.2 && t < 5.1) countBadge = { label: '৭ + কুকুর = ৮ জন!', accent: '#d97706' };
    else if (t >= 5.2) countBadge = { label: '৮ − ক্যাটি = আবার ৭ জন!', accent: '#dc2626' };
  } else if (clipNum === 4) {
    if (t >= 2.0 && t < 5.4) countBadge = { label: '৭ + বউ = ৮ জন!', accent: '#e11d48' };
    else if (t >= 5.6) countBadge = { label: '৮ − বোন = আবার ৭ জন!', accent: '#b45309' };
  } else if (clipNum === 5) {
    if (t >= 1.8 && t < 4.6) countBadge = { label: '৭ → ৮–৯ জন!', accent: '#0d9488' };
    else if (t >= 6.4) countBadge = { label: 'আবার সেই ৭ জন!', accent: '#dc2626' };
  }

  const headline = CLIP_TITLES[clipNum] ?? CLIP_TITLES[1];

  const dogBubbleScale =
    clipNum === 3 && t >= 5.15
      ? spring({ frame: frame - Math.round(5.15 * fps), fps, config: { damping: 12, stiffness: 165 } })
      : 0;
  const meowPop =
    clipNum === 2 && t >= 8.5
      ? spring({ frame: frame - Math.round(8.5 * fps), fps, config: { damping: 11, stiffness: 180 } })
      : 0;
  const laughPop1 =
    clipNum === 6 && t >= 7.0
      ? spring({ frame: frame - Math.round(7.0 * fps), fps, config: { damping: 11, stiffness: 170 } })
      : 0;
  const laughPop2 =
    clipNum === 6 && t >= 8.0
      ? spring({ frame: frame - Math.round(8.0 * fps), fps, config: { damping: 11, stiffness: 170 } })
      : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#f7c77e' }}>
      {/* CAMERA-TRANSFORMED 2D CARTOON WORLD (Gopal Bhar / Nat Boltu Cinema Framing!) */}
      <AbsoluteFill
        style={{
          transformOrigin: '540px 960px',
          transform: `translate(${camPanX}px, ${camPanY}px) scale(${camScale})`,
        }}
      >
        {/* Rich Painterly 2D Bangladeshi TOWN Dalan Ghor Drawing Room & Plush Sofa */}
        <BanglaTownRoomBg2D parallaxX={parallaxX} tvBright={tvBright} shockTint={shockAmount} />

        {/* CHARACTERS & IN-SCENE 2D CARTOON PROPS */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, display: 'block', overflow: 'visible' }}
        >
          {/* Dropped school book resting on sofa cushion (Scene 3 & Scene 6) */}
          {droppedBook && (
            <g transform={`translate(${droppedBook.x}, ${droppedBook.y}) rotate(-12)`}>
              <ellipse cx="0" cy="18" rx="64" ry="15" fill="rgba(12, 45, 42, 0.28)" />
              <polygon points="-54,-16 48,-24 62,16 -42,24" fill="#f59e0b" stroke="#2d190d" strokeWidth="4" />
              <polygon points="-44,-12 40,-18 50,10 -34,18" fill="#fffdf5" stroke="#d97706" strokeWidth="2.5" />
            </g>
          )}

          {/* Scene 6: When Chotu & Katty are sitting in front of TV cabinet, draw them cleanly in mid-ground */}
          {chotuAtTv && (
            <>
              <ChotuCartoon2D
                x={chotuX}
                y={chotuY}
                scale={chotuScale}
                action={chotuAction}
                mouthOpen={0}
                holdingBook={false}
                seatMode="sofa"
              />
              <KattyCartoon2D
                x={kattyX}
                y={kattyY}
                scale={kattyScale}
                flipX={kattyFlipX}
                action={kattyAction}
              />
            </>
          )}

          {/* HERO DADU (Seated on Left Cushion of Drawing-Room Sofa!) */}
          <DaduCartoon2D
            x={daduX}
            y={daduY}
            scale={daduScale}
            action={daduAction}
            mouthOpen={daduMouth}
            shockAmount={shockAmount}
            seatMode="sofa"
          />

          {/* HERO CHOTU (Seated on Right Cushion of Sofa or sprinting toward TV!) */}
          {!chotuAtTv && (
            <ChotuCartoon2D
              x={chotuX}
              y={chotuY}
              scale={chotuScale}
              action={chotuAction}
              mouthOpen={chotuMouth}
              holdingBook={chotuHoldingBook}
              fingerCount={fingerCount}
              seatMode="sofa"
            />
          )}

          {/* HERO KATTY (Sleeping on floor rug near Dadu's feet, meowing, hugged on sofa, or running to TV!) */}
          {!chotuAtTv && (
            <KattyCartoon2D
              x={kattyX}
              y={kattyY}
              scale={kattyScale}
              flipX={kattyFlipX}
              action={kattyAction}
            />
          )}

          {/* SCENE 3: CLASSIC GOPAL BHAR / NAT BOLTU COMIC DOG THOUGHT BUBBLE! */}
          {clipNum === 3 && <CartoonDogThoughtBubble scale={dogBubbleScale} t={t} />}

          {/* SCENE 4: SHY FLOATING TINY CARTOON HEARTS WHEN DADU WINKS! */}
          {clipNum === 4 && t >= 2.2 && t <= 5.2 && (
            <g opacity={Math.min(1, (t - 2.2) * 2.5)}>
              {[
                { cx: 650, cy: 1090 - (t - 2.2) * 28, s: 0.9 },
                { cx: 880, cy: 1125 - (t - 2.2) * 34, s: 0.72 },
              ].map((h, i) => (
                <path
                  key={i}
                  transform={`translate(${h.cx}, ${h.cy}) scale(${h.s})`}
                  d="M0,12 C-18,-6 -34,10 -18,28 L0,46 L18,28 C34,10 18,-6 0,12 Z"
                  fill="#fb7185"
                  stroke="#9f1239"
                  strokeWidth="3.5"
                />
              ))}
            </g>
          )}
        </svg>
      </AbsoluteFill>

      {/* WARM GOLDEN AFTERNOON CINEMA VIGNETTE */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(255,235,180,0) 58%, rgba(62,30,8,0.24) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* SCENE 5 COMEDY SHOCK SPEEDLINES */}
      {clipNum === 5 && <ShockLines2D intensity={shockAmount} />}

      {/* TOP ON-SCREEN BENGALI HEADLINE (100% Bengali, ZERO English!) */}
      <SceneHeadlineBangla text={headline.text} grad={headline.grad} localFrame={frame} />

      {/* DYNAMIC BENGALI COUNTER CHIP */}
      {countBadge && <FamilyCountChip label={countBadge.label} accent={countBadge.accent} />}

      {/* CUTE BENGALI COMIC PUFFS */}
      {clipNum === 2 && <ComicPuffBangla text="মিউ!" left={495} top={1315} scale={meowPop} rotate={-7} />}
      {clipNum === 6 && (
        <>
          <ComicPuffBangla text="হা হা হা!" left={315} top={740} scale={laughPop1} rotate={-7} />
          <ComicPuffBangla text="দারুণ হিসাব!" left={730} top={640} scale={laughPop2} rotate={6} />
        </>
      )}

      {/* SYNCED BENGALI DIALOGUE SUBTITLE BAR */}
      <BengaliSubtitleBar clipNum={clipNum} localSec={t} />
    </AbsoluteFill>
  );
};

/**
 * Standalone 10-second 2D Cartoon Clip (300 frames @ 30fps) with mixed Bengali audio.
 */
export const DaduNati2DClip: React.FC<{ clipNum: number }> = ({ clipNum }) => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile(`audio/dadu_nati/clip_0${clipNum}_mix.wav`)} volume={1.0} />
      <DaduNatiScene2D fixedClipNum={clipNum} />
    </AbsoluteFill>
  );
};

/**
 * Full 60-second Stitched 2D Bangla Cartoon Reel (1800 frames @ 30fps).
 */
export const DaduNati2D60s: React.FC = () => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/dadu_nati/full_60s_mix.wav')} volume={1.0} />
      <DaduNatiScene2D />
    </AbsoluteFill>
  );
};
