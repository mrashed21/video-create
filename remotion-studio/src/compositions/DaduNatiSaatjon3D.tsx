import React, { useEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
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
import { BanglaVillageCourtyard3D } from '../components/3d/BanglaVillageCourtyard3D';
import { DaduAction, DaduPixar3D } from '../components/3d/DaduPixar3D';
import { ChotuAction, ChotuPixar3D } from '../components/3d/ChotuPixar3D';
import { KattyAction, KattyKitten3D } from '../components/3d/KattyKitten3D';

type Vec3 = [number, number, number];

const CLIP_TITLES: Record<number, { text: string; grad: [string, string] }> = {
  1: { text: 'পড়তে মন চাচ্ছে না!', grad: ['#ea580c', '#c2410c'] },
  2: { text: 'আমরা সাতজন!', grad: ['#0d9488', '#0f766e'] },
  3: { text: 'আটজন থেকে আবার সাতজন!', grad: ['#d97706', '#b45309'] },
  4: { text: 'বিয়ে করলে আটজন!', grad: ['#e11d48', '#be123c'] },
  5: { text: 'আবার সাতজন!', grad: ['#dc2626', '#991b1b'] },
  6: { text: 'যা, টিভি দেখ!', grad: ['#16a34a', '#15803d'] },
};

const CameraRig: React.FC<{ pos: Vec3; target: Vec3; fov?: number }> = ({ pos, target, fov = 40 }) => {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
    if ('fov' in camera && Math.abs((camera as { fov: number }).fov - fov) > 0.05) {
      (camera as { fov: number; updateProjectionMatrix: () => void }).fov = fov;
      (camera as { updateProjectionMatrix: () => void }).updateProjectionMatrix();
    }
  }, [camera, pos, target, fov]);
  return null;
};

function lerp(a: number, b: number, u: number): number {
  const k = Math.max(0, Math.min(1, u));
  return a + (b - a) * k;
}

function lerpVec3(a: Vec3, b: Vec3, u: number): Vec3 {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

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
        top: 112,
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
          border: '4px solid rgba(255, 238, 178, 0.88)',
          boxShadow: '0 20px 44px rgba(45, 22, 6, 0.38), inset 0 2px 6px rgba(255,255,255,0.35)',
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
        bottom: 96,
        left: 48,
        right: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(26, 16, 8, 0.86)',
          border: '3px solid rgba(255, 226, 158, 0.70)',
          borderRadius: 34,
          padding: '20px 36px 24px 36px',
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
              border: '2px solid rgba(255,255,255,0.65)',
              boxShadow: '0 6px 16px rgba(0,0,0,0.28)',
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

/**
 * Animated Bengali Family Counter Pill (Scenes 2, 3, 4, 5) — 100% Bengali numerals!
 */
const FamilyCountChip: React.FC<{ label: string; accent: string; popScale?: number }> = ({
  label,
  accent,
  popScale = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      top: 248,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      transform: `scale(${popScale})`,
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
        padding: '10px 38px',
        boxShadow: '0 14px 32px rgba(45, 22, 6, 0.30)',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  </div>
);

/**
 * Cute floating comic speech/SFX bubble (100% Bengali: "মিউ!", "হা হা হা!")
 */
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
        border: '5px solid #9a3412',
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
 * Subtle Pixar comedy radial shock-lines around frame border during Scene 5 Dadu freeze!
 */
const ShockLinesOverlay: React.FC<{ intensity: number }> = ({ intensity }) => {
  if (intensity <= 0.02) return null;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        opacity: intensity * 0.52,
        pointerEvents: 'none',
      }}
    >
      {Array.from({ length: 24 }).map((_, i) => {
        const ang = (i / 24) * Math.PI * 2;
        const r1 = 440 + (i % 3) * 45;
        const r2 = 1080;
        const cx = 540;
        const cy = 920;
        return (
          <line
            key={i}
            x1={cx + Math.cos(ang) * r1}
            y1={cy + Math.sin(ang) * r1}
            x2={cx + Math.cos(ang) * r2}
            y2={cy + Math.sin(ang) * r2}
            stroke="#fff7d6"
            strokeWidth={i % 2 === 0 ? 10 : 5}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/**
 * Core single-canvas renderer for any of the 6 ten-second Pixar scenes (1..6).
 * Keeps ONE persistent ThreeCanvas mounted across the entire 60s reel (zero WebGL context thrashing!).
 */
export const DaduNatiScene: React.FC<{ fixedClipNum?: number }> = ({ fixedClipNum }) => {
  const rawFrame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const clipNum = fixedClipNum ?? Math.min(6, Math.floor(rawFrame / 300) + 1);
  const frame = fixedClipNum ? rawFrame : rawFrame - (clipNum - 1) * 300; // 0..299 local to this 10s scene
  const t = frame / fps; // 0..10s
  const globalFrame = Math.min(1799, Math.max(0, (clipNum - 1) * 300 + frame));

  // Real 30fps audio-driven lip-sync values from voice MP3s!
  const daduMouth = audioData.daduEnv[globalFrame] ?? 0;
  const chotuMouth = audioData.chotuEnv[globalFrame] ?? 0;

  // Defaults (strictly character-locked mat positions framed generously for 9:16 portrait!)
  let daduPos: Vec3 = [-0.50, 0.03, 0.16];
  let daduRot: Vec3 = [0, 0.34, 0];
  let daduAction: DaduAction = 'warm_smile';
  let daduLookX = 0.20;
  let shockAmount = 0;

  let chotuPos: Vec3 = [0.54, 0.03, 0.22];
  let chotuRot: Vec3 = [0, -0.34, 0];
  let chotuAction: ChotuAction = 'ask_tv';
  let chotuHoldingBook = true;
  let chotuLookX = -0.20;

  let kattyPos: Vec3 = [-0.14, 0.03, 0.62];
  let kattyRot: Vec3 = [0, 0.44, 0];
  let kattyAction: KattyAction = 'sleep';

  let camPos: Vec3 = [0.0, 1.55, 5.55];
  let camTarget: Vec3 = [0.0, 0.96, -0.15];
  let camFov = 45;
  let tvBright = false;

  // Extra dropped book on mat (Scene 3 when hugging Katty, Scene 6 when Chotu runs to TV!)
  let droppedBookPos: Vec3 | null = null;

  // === SCENE-BY-SCENE CHOREOGRAPHY (9:16 CINEMA FRAMING — BOTH HEROES + COURTYARD + TIN ROOF + BANANA TREE VISIBLE!) ===
  if (clipNum === 1) {
    // 0:00-0:10 — "পড়তে মন চাচ্ছে না!"
    tvBright = true;
    if (t < 4.0) {
      chotuAction = 'ask_tv';
      daduAction = 'warm_smile';
      const u = Easing.inOut(Easing.cubic)(t / 4.0);
      camPos = lerpVec3([0.14, 1.58, 5.85], [0.24, 1.46, 5.20], u);
      camTarget = lerpVec3([0.04, 1.02, -0.30], [0.08, 0.96, -0.10], u);
    } else {
      chotuAction = 'pout';
      daduAction = 'wave_refuse';
      const u = Easing.inOut(Easing.cubic)((t - 4.0) / 6.0);
      camPos = lerpVec3([0.24, 1.46, 5.20], [-0.18, 1.46, 5.15], Math.min(1, u * 1.4));
      camTarget = lerpVec3([0.08, 0.96, -0.10], [-0.08, 0.96, -0.05], Math.min(1, u * 1.4));
    }
  } else if (clipNum === 2) {
    // 0:10-0:20 — "আমরা সাতজন!"
    chotuAction = 'count_fingers';
    chotuHoldingBook = true;
    daduAction = 'listen';
    kattyAction = t >= 7.4 ? 'meow' : 'sleep';
    if (t < 6.5) {
      const u = Easing.inOut(Easing.cubic)(t / 6.5);
      camPos = lerpVec3([0.24, 1.52, 5.45], [0.10, 1.40, 4.92], u);
      camTarget = lerpVec3([0.08, 0.98, -0.10], [0.02, 0.92, 0.04], u);
    } else {
      const u = Easing.inOut(Easing.cubic)((t - 6.5) / 3.5);
      camPos = lerpVec3([0.10, 1.40, 4.92], [-0.08, 1.24, 4.55], u);
      camTarget = lerpVec3([0.02, 0.92, 0.04], [-0.04, 0.72, 0.28], u);
    }
  } else if (clipNum === 3) {
    // 0:20-0:30 — "আটজন থেকে আবার সাতজন!"
    if (t < 4.9) {
      daduAction = 'laugh_dog';
      chotuAction = t > 3.2 ? 'pout' : 'listen_innocent';
      kattyAction = 'sleep';
      const u = Easing.inOut(Easing.cubic)(t / 4.9);
      camPos = lerpVec3([-0.24, 1.50, 5.35], [-0.32, 1.42, 4.82], u);
      camTarget = lerpVec3([-0.08, 0.98, -0.08], [-0.14, 0.94, 0.02], u);
    } else {
      // Chotu worriedly picks up Katty into his arms!
      daduAction = 'warm_smile';
      chotuAction = 'worry_hug_cat';
      chotuHoldingBook = false;
      droppedBookPos = [0.94, 0.05, 0.56];
      const liftU = Easing.out(Easing.cubic)(Math.min(1, (t - 4.9) / 0.65));
      kattyPos = lerpVec3([-0.14, 0.03, 0.62], [0.46, 0.34, 0.44], liftU);
      kattyRot = lerpVec3([0, 0.44, 0], [0.06, -0.32, 0.05], liftU);
      kattyAction = liftU > 0.35 ? 'hugged' : 'meow';

      const camU = Easing.inOut(Easing.cubic)(Math.min(1, (t - 4.9) / 1.4));
      camPos = lerpVec3([-0.32, 1.42, 4.82], [0.36, 1.32, 4.35], camU);
      camTarget = lerpVec3([-0.14, 0.94, 0.02], [0.24, 0.86, 0.18], camU);
    }
  } else if (clipNum === 4) {
    // 0:30-0:40 — "বিয়ে করলে আটজন!"
    kattyAction = 'sleep';
    if (t < 5.25) {
      daduAction = 'wink_tease';
      chotuAction = t > 2.2 ? 'shy_laugh' : 'listen_innocent';
      const u = Easing.inOut(Easing.cubic)(t / 5.25);
      camPos = lerpVec3([-0.22, 1.46, 5.25], [-0.30, 1.38, 4.72], u);
      camTarget = lerpVec3([-0.06, 0.96, -0.05], [-0.12, 0.94, 0.06], u);
    } else {
      daduAction = 'listen';
      chotuAction = 'count_again';
      const u = Easing.inOut(Easing.cubic)(Math.min(1, (t - 5.25) / 1.4));
      camPos = lerpVec3([-0.30, 1.38, 4.72], [0.28, 1.38, 4.78], u);
      camTarget = lerpVec3([-0.12, 0.94, 0.06], [0.12, 0.92, 0.10], u);
    }
  } else if (clipNum === 5) {
    // 0:40-0:50 — "আবার সাতজন!" — Dadu's smile freezes, eyes widen!
    kattyAction = 'sleep';
    if (t < 4.4) {
      daduAction = 'proud_talk';
      chotuAction = 'listen_innocent';
      const u = Easing.inOut(Easing.cubic)(t / 4.4);
      camPos = lerpVec3([-0.24, 1.46, 5.35], [-0.34, 1.38, 4.78], u);
      camTarget = lerpVec3([-0.08, 0.98, -0.06], [-0.16, 0.95, 0.06], u);
    } else if (t < 8.22) {
      daduAction = t > 7.4 ? 'shock_freeze' : 'warm_smile';
      shockAmount = t > 7.4 ? Math.min(1, (t - 7.4) / 0.8) : 0;
      chotuAction = 'deadpan_innocent';
      const u = Easing.inOut(Easing.cubic)(Math.min(1, (t - 4.4) / 1.4));
      camPos = lerpVec3([-0.34, 1.38, 4.78], [0.18, 1.36, 4.72], u);
      camTarget = lerpVec3([-0.16, 0.95, 0.06], [0.02, 0.92, 0.10], u);
    } else {
      // COMEDY GOLD SHOCK FREEZE SNAP-ZOOM RIGHT ON DADU'S WIDE EYES!
      daduAction = 'shock_freeze';
      chotuAction = 'deadpan_innocent';
      shockAmount = 1.0;
      const zoomSpring = spring({
        frame: frame - Math.round(8.22 * fps),
        fps,
        config: { damping: 14, stiffness: 190 },
      });
      const shakeT = t - 8.22;
      const shakeDecay = shakeT >= 0 && shakeT < 0.35 ? 1 - shakeT / 0.35 : 0;
      const sx = shakeDecay * Math.sin(shakeT * 75) * 0.06;
      const sy = shakeDecay * Math.cos(shakeT * 88) * 0.05;

      const baseCam = lerpVec3([0.18, 1.36, 4.72], [-0.42, 1.24, 2.72], zoomSpring);
      camPos = [baseCam[0] + sx, baseCam[1] + sy, baseCam[2]];
      camTarget = lerpVec3([0.02, 0.92, 0.10], [-0.46, 1.06, 0.18], zoomSpring);
    }
  } else if (clipNum === 6) {
    // 0:50-1:00 — Punchline: "যা, টিভি দেখ!"
    // Voice is short (0.40s - 3.83s), rest is pure visual comedy!
    tvBright = true;
    droppedBookPos = [0.76, 0.05, 0.44];
    chotuHoldingBook = false;

    if (t < 3.85) {
      daduAction = 'mock_angry_point';
      daduLookX = 0.24;
      chotuAction = t > 2.6 ? 'jump_delight' : 'listen_innocent';
      kattyAction = t > 3.1 ? 'meow' : 'sleep';

      const shakeT = t - 0.45;
      const angryShake = shakeT >= 0 && shakeT < 0.35 ? (1 - shakeT / 0.35) * 0.05 : 0;
      const u = Easing.inOut(Easing.cubic)(t / 3.85);
      const baseCam = lerpVec3([-0.14, 1.54, 5.55], [-0.08, 1.50, 5.18], u);
      camPos = [baseCam[0] + Math.sin(t * 70) * angryShake, baseCam[1] + Math.cos(t * 82) * angryShake, baseCam[2]];
      camTarget = lerpVec3([0.04, 1.00, -0.25], [0.10, 1.00, -0.45], u);
    } else if (t < 6.65) {
      // VISUAL COMEDY: Chotu laughs & runs toward the TV inside, Katty jumps & runs right behind him!
      daduAction = t > 5.2 ? 'burst_laugh' : 'warm_smile';
      daduLookX = 0.42;
      const runU = Easing.inOut(Easing.quad)(Math.min(1, (t - 3.85) / 2.45));
      chotuPos = lerpVec3([0.54, 0.03, 0.22], [0.96, 0.36, -3.15], runU);
      chotuRot = [0, 3.02, 0];
      chotuAction = 'run_to_tv';

      const katU = Easing.inOut(Easing.quad)(Math.max(0, Math.min(1, (t - 4.10) / 2.35)));
      kattyPos = lerpVec3([-0.14, 0.03, 0.62], [0.82, 0.36, -2.65], katU);
      kattyRot = [0, 2.78, 0];
      kattyAction = 'run_jump';

      const camU = Easing.inOut(Easing.cubic)((t - 3.85) / 2.8);
      camPos = lerpVec3([-0.08, 1.50, 5.18], [0.32, 1.72, 4.95], camU);
      camTarget = lerpVec3([0.10, 1.00, -0.45], [0.68, 1.02, -2.05], camU);
    } else {
      // FINALE: Dadu center-left roaring with belly laughter while Chotu & Katty watch TV in background!
      daduAction = 'burst_laugh';
      daduLookX = 0.06;
      chotuPos = [0.96, 0.34, -3.12];
      chotuRot = [0, 3.08, 0];
      chotuAction = 'watch_tv';
      kattyPos = [0.64, 0.34, -2.92];
      kattyRot = [0, 2.85, 0];
      kattyAction = 'meow';

      const camU = Easing.out(Easing.cubic)(Math.min(1, (t - 6.65) / 1.15));
      camPos = lerpVec3([0.32, 1.72, 4.95], [-0.36, 1.30, 3.85], camU);
      camTarget = lerpVec3([0.68, 1.02, -2.05], [-0.26, 0.98, -0.35], camU);
    }
  }

  // Scene-specific Bengali counter/comedy overlay state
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

  // Cute comic pops (100% Bengali!)
  const meowPop =
    clipNum === 2 && t >= 8.5
      ? spring({ frame: frame - Math.round(8.5 * fps), fps, config: { damping: 11, stiffness: 180 } })
      : 0;
  const laughPop1 =
    clipNum === 6 && t >= 7.1
      ? spring({ frame: frame - Math.round(7.1 * fps), fps, config: { damping: 11, stiffness: 170 } })
      : 0;
  const laughPop2 =
    clipNum === 6 && t >= 8.1
      ? spring({ frame: frame - Math.round(8.1 * fps), fps, config: { damping: 11, stiffness: 170 } })
      : 0;

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #4b7bb5 0%, #c69170 28%, #f8be75 56%, #ffe3a8 78%, #d2a46c 100%)',
      }}
    >
      {/* 3D PIXAR VILLAGE COURTYARD & CHARACTER-LOCKED CAST */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ position: camPos, fov: camFov, near: 0.1, far: 60 }}
      >
        <CameraRig pos={camPos} target={camTarget} fov={camFov} />

        <BanglaVillageCourtyard3D tvBright={tvBright} />

        <DaduPixar3D
          position={daduPos}
          rotation={daduRot}
          scale={1.06}
          action={daduAction}
          mouthOpen={daduMouth}
          lookAtX={daduLookX}
          shockAmount={shockAmount}
        />

        <ChotuPixar3D
          position={chotuPos}
          rotation={chotuRot}
          scale={0.94}
          action={chotuAction}
          mouthOpen={chotuMouth}
          holdingBook={chotuHoldingBook}
          lookAtX={chotuLookX}
        />

        <KattyKitten3D
          position={kattyPos}
          rotation={kattyRot}
          scale={0.92}
          action={kattyAction}
        />

        {/* School book resting on the mat when Chotu puts it down to hug Katty or sprint to TV */}
        {droppedBookPos && (
          <group position={droppedBookPos} rotation={[-Math.PI / 2, 0.35, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.34, 0.24, 0.032]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.017]}>
              <boxGeometry args={[0.30, 0.21, 0.012]} />
              <meshStandardMaterial color="#fffdf5" roughness={0.85} />
            </mesh>
          </group>
        )}
      </ThreeCanvas>

      {/* WARM GOLDEN AFTERNOON CINEMA VIGNETTE */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(255,230,175,0) 56%, rgba(62,30,8,0.28) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* SCENE 5 SHOCK RADIAL COMEDY LINES */}
      {clipNum === 5 && <ShockLinesOverlay intensity={shockAmount} />}

      {/* TOP ON-SCREEN BENGALI HEADLINE (EXACT PROMPT TEXT, ZERO ENGLISH!) */}
      <SceneHeadlineBangla text={headline.text} grad={headline.grad} localFrame={frame} />

      {/* DYNAMIC BENGALI COUNTER CHIP */}
      {countBadge && <FamilyCountChip label={countBadge.label} accent={countBadge.accent} />}

      {/* CUTE BENGALI COMIC PUFFS */}
      {clipNum === 2 && <ComicPuffBangla text="মিউ!" left={330} top={1185} scale={meowPop} rotate={-8} />}
      {clipNum === 6 && (
        <>
          <ComicPuffBangla text="হা হা হা!" left={340} top={580} scale={laughPop1} rotate={-6} />
          <ComicPuffBangla text="দারুণ হিসাব!" left={735} top={680} scale={laughPop2} rotate={5} />
        </>
      )}

      {/* SYNCED BENGALI DIALOGUE SUBTITLE BAR */}
      <BengaliSubtitleBar clipNum={clipNum} localSec={t} />
    </AbsoluteFill>
  );
};

/**
 * Standalone 10-second Clip Composition (300 frames @ 30fps) with its dedicated mixed WAV audio.
 */
export const DaduNatiClip: React.FC<{ clipNum: number }> = ({ clipNum }) => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile(`audio/dadu_nati/clip_0${clipNum}_mix.wav`)} volume={1.0} />
      <DaduNatiScene fixedClipNum={clipNum} />
    </AbsoluteFill>
  );
};

/**
 * Full 60-second Stitched Vertical 9:16 Reel (6 x 10s = 1800 frames @ 30fps)
 * Uses ONE persistent ThreeCanvas across all 6 scenes for ultra-fast, stutter-free WebGL rendering!
 */
export const DaduNatiSaatjon60s: React.FC = () => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/dadu_nati/full_60s_mix.wav')} volume={1.0} />
      <DaduNatiScene />
    </AbsoluteFill>
  );
};
