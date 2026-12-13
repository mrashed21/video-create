import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type Katty2DAction = 'sleep' | 'meow' | 'hugged' | 'run_jump' | 'watch_tv';

export interface KattyCartoon2DProps {
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  action?: Katty2DAction;
}

/**
 * CHARACTER-LOCKED 2D CARTOON KATTY (Small Orange-White Kitten — Gopal Bhar / Nat Boltu style):
 * Cel-shaded warm orange tabby kitten with cream-white muzzle, chest, paws & tail tip,
 * crisp dark cartoon ink outlines, animated breathing, meowing, hugging & bounding!
 */
export const KattyCartoon2D: React.FC<KattyCartoon2DProps> = ({
  x,
  y,
  scale = 1,
  flipX = false,
  action = 'sleep',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const ink = '#331c0e';
  const orange = '#f5923e';
  const orangeShade = '#d97324';
  const cream = '#fff7e8';
  const pink = '#f48fa1';

  const isSleep = action === 'sleep';
  const isMeow = action === 'meow';
  const isHugged = action === 'hugged';
  const isRun = action === 'run_jump';
  const isWatch = action === 'watch_tv';

  const breathY = 1 + Math.sin(t * 2.8) * 0.035;
  const tailWag = isSleep
    ? Math.sin(t * 1.6) * 8
    : isRun
      ? Math.sin(t * 14) * 24
      : Math.sin(t * 4.5) * 16;
  const runHopY = isRun ? -Math.abs(Math.sin(t * 13.5)) * 42 : 0;
  const runTilt = isRun ? Math.sin(t * 13.5) * 14 : 0;
  const meowOpen = isMeow ? 0.5 + 0.5 * Math.sin(t * 9.0) : 0;
  const earTwitch = Math.sin(t * 4.5) > 0.92 ? 8 : 0;

  return (
    <g transform={`translate(${x}, ${y + runHopY}) scale(${flipX ? -scale : scale}, ${scale}) rotate(${runTilt})`}>
      {/* Soft Ground Contact Shadow (hidden when hugged) */}
      {!isHugged && (
        <ellipse
          cx="0"
          cy={isRun ? 32 - runHopY * 0.5 : 18}
          rx={isSleep ? 64 : 46}
          ry={14}
          fill="rgba(78, 42, 16, 0.26)"
        />
      )}

      {isSleep ? (
        /* PEACEFULLY CURLED SLEEPING KATTY NEAR DADU'S FEET */
        <g transform={`scale(1, ${breathY})`}>
          {/* Curling orange-and-white tail */}
          <g transform={`translate(-44, 2) rotate(${tailWag})`}>
            <path
              d="M0,0 C-26,-8 -32,-38 -12,-46 C0,-50 8,-40 2,-32 C-6,-22 -4,-10 10,-6 Z"
              fill={orange}
              stroke={ink}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="-11" cy="-42" r="9" fill={cream} stroke={ink} strokeWidth="3.5" />
          </g>
          {/* Curled plump sleeping body */}
          <ellipse cx="-6" cy="-6" rx="54" ry="34" fill={orange} stroke={ink} strokeWidth="4.5" />
          {/* Soft cel-shading underside */}
          <path d="M-54,4 Q-6,30 42,6 Q-6,18 -54,4 Z" fill={orangeShade} opacity="0.55" />
          {/* Cute tabby back stripes */}
          <path d="M-28,-34 Q-22,-18 -26,-6" stroke={orangeShade} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M-8,-38 Q-2,-20 -6,-6" stroke={orangeShade} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M12,-34 Q16,-18 12,-6" stroke={orangeShade} strokeWidth="6" strokeLinecap="round" fill="none" />
          {/* Tucked creamy white paws */}
          <ellipse cx="14" cy="18" rx="16" ry="10" fill={cream} stroke={ink} strokeWidth="3.8" />
          <ellipse cx="44" cy="18" rx="15" ry="10" fill={cream} stroke={ink} strokeWidth="3.8" />
          {/* Curled resting kitten head */}
          <g transform="translate(30, -10) rotate(8)">
            {/* Pointy ears */}
            <g transform={`rotate(${-14 - earTwitch} -22 -24)`}>
              <polygon points="-28,-12 -34,-44 -6,-26" fill={orange} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
              <polygon points="-25,-16 -29,-36 -12,-25" fill={pink} />
            </g>
            <g transform="rotate(14 22 -24)">
              <polygon points="28,-12 34,-44 6,-26" fill={orange} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
              <polygon points="25,-16 29,-36 12,-25" fill={pink} />
            </g>
            <ellipse cx="0" cy="0" rx="34" ry="28" fill={orange} stroke={ink} strokeWidth="4.2" />
            {/* Creamy white lower cheeks & forehead blaze */}
            <path d="M-28,6 Q0,30 28,6 Q22,-8 0,-2 Q-22,-8 -28,6 Z" fill={cream} />
            <ellipse cx="0" cy="-12" rx="7" ry="11" fill={cream} />
            {/* Peaceful closed sleeping eyes */}
            <path d="M-19,0 Q-12,8 -5,0" stroke={ink} strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <path d="M5,0 Q12,8 19,0" stroke={ink} strokeWidth="3.6" strokeLinecap="round" fill="none" />
            {/* Pink triangle nose & cute tiny smile */}
            <polygon points="-5,6 5,6 0,12" fill={pink} stroke={ink} strokeWidth="2" />
            <path d="M-7,15 Q0,19 7,15" stroke={ink} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            {/* Whiskers */}
            <g stroke={ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.7">
              <line x1="-22" y1="7" x2="-40" y2="4" />
              <line x1="-22" y1="13" x2="-39" y2="16" />
              <line x1="22" y1="7" x2="40" y2="4" />
              <line x1="22" y1="13" x2="39" y2="16" />
            </g>
          </g>
        </g>
      ) : isWatch ? (
        /* KATTY SEEN FROM BEHIND SITTING BESIDE CHOTU WATCHING TV! */
        <g>
          <g transform={`translate(0, 6) rotate(${tailWag})`}>
            <path d="M0,0 C22,-8 36,-34 22,-54" stroke={orange} strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M0,0 C22,-8 36,-34 22,-54" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.3" />
            <circle cx="22" cy="-54" r="8" fill={cream} stroke={ink} strokeWidth="3" />
          </g>
          <ellipse cx="0" cy="-6" rx="34" ry="30" fill={orange} stroke={ink} strokeWidth="4.2" />
          <ellipse cx="-16" cy="18" rx="11" ry="8" fill={cream} stroke={ink} strokeWidth="3.5" />
          <ellipse cx="16" cy="18" rx="11" ry="8" fill={cream} stroke={ink} strokeWidth="3.5" />
          <g transform="translate(0, -44)">
            <polygon points="-24,-10 -28,-38 -6,-22" fill={orange} stroke={ink} strokeWidth="4" />
            <polygon points="24,-10 28,-38 6,-22" fill={orange} stroke={ink} strokeWidth="4" />
            <circle cx="0" cy="0" r="26" fill={orange} stroke={ink} strokeWidth="4.2" />
            <path d="M-12,-10 Q0,-4 12,-10" stroke={orangeShade} strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        </g>
      ) : (
        /* AWAKE / MEOWING / HUGGED / RUNNING-JUMPING KATTY! */
        <g>
          {/* Animated bouncy tail */}
          <g transform={`translate(-34, -8) rotate(${tailWag})`}>
            <path
              d="M0,0 C-26,-16 -38,-48 -18,-62 C-4,-70 6,-58 -2,-44 C-12,-30 -10,-14 8,-6 Z"
              fill={orange}
              stroke={ink}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="-17" cy="-58" r="9" fill={cream} stroke={ink} strokeWidth="3.5" />
          </g>

          {/* Back legs (running kick or sitting) */}
          <ellipse
            cx="-22"
            cy={isRun ? 24 : 16}
            rx="12"
            ry={isRun ? 18 : 11}
            transform={isRun ? `rotate(${Math.sin(t * 13.5) * 35} -22 20)` : undefined}
            fill={cream}
            stroke={ink}
            strokeWidth="3.8"
          />
          <ellipse
            cx="18"
            cy={isRun ? 24 : 16}
            rx="12"
            ry={isRun ? 18 : 11}
            transform={isRun ? `rotate(${-Math.sin(t * 13.5) * 35} 18 20)` : undefined}
            fill={cream}
            stroke={ink}
            strokeWidth="3.8"
          />

          {/* Fluffy orange body + creamy chest */}
          <ellipse cx="0" cy="-8" rx={isRun ? 44 : 38} ry={isRun ? 30 : 34} fill={orange} stroke={ink} strokeWidth="4.5" />
          <ellipse cx="14" cy="-4" rx="20" ry="22" fill={cream} />
          <path d="M-18,-36 Q-12,-20 -16,-6" stroke={orangeShade} strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <path d="M-2,-38 Q4,-22 0,-8" stroke={orangeShade} strokeWidth="6.5" strokeLinecap="round" fill="none" />

          {/* Front creamy paws */}
          <ellipse cx="4" cy={isHugged ? 18 : 18} rx="12" ry="10" fill={cream} stroke={ink} strokeWidth="3.8" />
          <ellipse cx="28" cy={isHugged ? 18 : 18} rx="12" ry="10" fill={cream} stroke={ink} strokeWidth="3.8" />

          {/* EXPRESSIVE CARTOON KITTEN HEAD */}
          <g transform={`translate(${isRun ? 28 : 12}, -46) rotate(${isMeow ? -10 : isHugged ? 6 : 0})`}>
            {/* Pointy ears */}
            <polygon points="-28,-12 -34,-48 -6,-28" fill={orange} stroke={ink} strokeWidth="4.2" strokeLinejoin="round" />
            <polygon points="-25,-16 -29,-40 -12,-27" fill={pink} />
            <polygon points="28,-12 34,-48 6,-28" fill={orange} stroke={ink} strokeWidth="4.2" strokeLinejoin="round" />
            <polygon points="25,-16 29,-40 12,-27" fill={pink} />

            {/* Fluffy round cheeks + head */}
            <ellipse cx="0" cy="0" rx="36" ry="30" fill={orange} stroke={ink} strokeWidth="4.5" />
            <path d="M-31,8 Q0,34 31,8 Q24,-8 0,-2 Q-24,-8 -31,8 Z" fill={cream} />
            <ellipse cx="0" cy="-14" rx="7" ry="12" fill={cream} />

            {/* HUGE GLOSSY EMERALD-AMBER CARTOON KITTEN EYES */}
            {[-14, 14].map((ex, i) => (
              <g key={i} transform={`translate(${ex}, -2)`}>
                <ellipse cx="0" cy="0" rx="9.5" ry="11" fill="#ffffff" stroke={ink} strokeWidth="3" />
                <ellipse cx={isHugged ? -1 : 1} cy="0" rx="6.5" ry="8" fill="#1e8e5c" />
                <ellipse cx={isHugged ? -1 : 1} cy="0" rx="4" ry="5.5" fill="#0d0b0a" />
                <circle cx="-2.5" cy="-3.5" r="3" fill="#ffffff" />
                <circle cx="2.5" cy="3" r="1.4" fill="#ffffff" />
              </g>
            ))}

            {/* Pink nose */}
            <polygon points="-5,8 5,8 0,14" fill={pink} stroke={ink} strokeWidth="2" />

            {/* Meow open mouth or sweet kitten ':3' smile */}
            {isMeow && meowOpen > 0.25 ? (
              <ellipse cx="0" cy="19" rx="7" ry={5 + meowOpen * 5} fill="#b82946" stroke={ink} strokeWidth="2.6" />
            ) : (
              <path d="M-9,17 Q-4,22 0,16 Q4,22 9,17" stroke={ink} strokeWidth="2.8" strokeLinecap="round" fill="none" />
            )}

            {/* Whiskers */}
            <g stroke={ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.75">
              <line x1="-24" y1="8" x2="-44" y2="5" />
              <line x1="-24" y1="15" x2="-43" y2="18" />
              <line x1="24" y1="8" x2="44" y2="5" />
              <line x1="24" y1="15" x2="43" y2="18" />
            </g>
          </g>
        </g>
      )}
    </g>
  );
};
