import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const BanglaTitlePlate: React.FC<{
  text: string;
  gradient?: [string, string];
  delayFrames?: number;
}> = ({ text, gradient = ['#0e845e', '#055440'], delayFrames = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - delayFrames, fps, config: { damping: 14, stiffness: 140 } });
  const opacity = interpolate(frame - delayFrames, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const translateY = interpolate(pop, [0, 1], [-40, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 165,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        transform: `translateY(${translateY}px) scale(${0.86 + 0.14 * pop})`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: "'Hind Siliguri', sans-serif",
          fontWeight: 700,
          fontSize: 66,
          color: '#ffffff',
          padding: '20px 58px',
          borderRadius: 999,
          background: `linear-gradient(180deg, ${gradient[0]} 0%, ${gradient[1]} 100%)`,
          border: '3px solid rgba(255, 232, 166, 0.72)',
          boxShadow: '0 22px 48px rgba(0, 0, 0, 0.34), inset 0 2px 6px rgba(255,255,255,0.35)',
          textShadow: '0 4px 10px rgba(0,0,0,0.28)',
          letterSpacing: 0.5,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const BanglaSpeechBubble: React.FC<{
  text: string;
  x: number;
  y: number;
  startFrame: number;
  tail?: 'left' | 'right';
}> = ({ text, x, y, startFrame, tail = 'left' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;
  const pop = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 180 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${pop})`,
        fontFamily: "'Hind Siliguri', sans-serif",
        fontWeight: 700,
        fontSize: 38,
        color: '#18181b',
        background: 'rgba(255, 255, 255, 0.96)',
        border: '4px solid #18181b',
        borderRadius: 30,
        padding: '16px 32px',
        boxShadow: '0 16px 34px rgba(0,0,0,0.26)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
      <div
        style={{
          position: 'absolute',
          bottom: -18,
          left: tail === 'left' ? 36 : undefined,
          right: tail === 'right' ? 36 : undefined,
          width: 24,
          height: 24,
          background: '#ffffff',
          borderRight: '4px solid #18181b',
          borderBottom: '4px solid #18181b',
          transform: 'rotate(45deg)',
        }}
      />
    </div>
  );
};

export const BanglaPillBadge: React.FC<{
  text: string;
  top: number;
  startFrame: number;
  bg?: string;
}> = ({ text, top, startFrame, bg = 'linear-gradient(135deg, #e11d48, #be123c)' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;
  const pop = spring({ frame: frame - startFrame, fps, config: { damping: 13, stiffness: 160 } });

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        transform: `scale(${pop})`,
      }}
    >
      <div
        style={{
          fontFamily: "'Hind Siliguri', sans-serif",
          fontWeight: 700,
          fontSize: 44,
          color: '#ffffff',
          background: bg,
          padding: '14px 44px',
          borderRadius: 999,
          border: '3px solid rgba(255,255,255,0.85)',
          boxShadow: '0 16px 38px rgba(0,0,0,0.32)',
        }}
      >
        {text}
      </div>
    </div>
  );
};
