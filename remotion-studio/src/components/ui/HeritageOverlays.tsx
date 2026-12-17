import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface HeritageOverlayProps {
  cueIndex: number; // 0..11
  totalCues: number;
  cueFrame: number; // local frame within cue (0..299)
  cueDurationFrames: number;
  year: string;
  eraName: string;
  subtitle: string;
  headline?: string;
  badge?: string;
  /** Optional 4-era active index (0..3) for montage timeline */
  montageActiveEra?: number;
  /** Optional custom 4-era labels for montage timeline */
  montageEras?: Array<{ yr: string; lbl: string }>;
}

const STROKE_SHADOW = [
  '-3px -3px 0 #14110d',
  '3px -3px 0 #14110d',
  '-3px 3px 0 #14110d',
  '3px 3px 0 #14110d',
  '0 -4px 0 #14110d',
  '0 4px 0 #14110d',
  '-4px 0 0 #14110d',
  '4px 0 0 #14110d',
  '0 8px 22px rgba(0,0,0,0.68)',
].join(', ');

const SUB_SHADOW = [
  '-2.5px -2.5px 0 #100e0c',
  '2.5px -2.5px 0 #100e0c',
  '-2.5px 2.5px 0 #100e0c',
  '2.5px 2.5px 0 #100e0c',
  '0 -3px 0 #100e0c',
  '0 3px 0 #100e0c',
  '-3px 0 0 #100e0c',
  '3px 0 0 #100e0c',
  '0 6px 18px rgba(0,0,0,0.85)',
].join(', ');

/**
 * Clean Demo 1/2/3 inspired Bangla overlays:
 * - Subtle top-left editorial series tag + top-right 12-beat progress bar
 * - Bold golden-yellow outlined year/era header at top
 * - Floating outlined word-by-word yellow karaoke subtitle at bottom (lets 3D scene breathe!)
 */
export const HeritageOverlays: React.FC<HeritageOverlayProps> = ({
  cueIndex,
  totalCues,
  cueFrame,
  cueDurationFrames,
  year,
  eraName,
  subtitle,
  headline,
  badge = 'একটা ভবন, একাধিক জীবন',
  montageActiveEra,
  montageEras: montageErasProp,
}) => {
  const { fps } = useVideoConfig();
  const localSec = cueFrame / fps;
  const cueDurSec = cueDurationFrames / fps;

  // Header spring pop-in
  const pop = spring({
    frame: cueFrame,
    fps,
    config: { damping: 14, stiffness: 155 },
  });
  const headerOp = interpolate(cueFrame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const headerY = interpolate(pop, [0, 1], [-26, 0]);

  // Hook headline (first ~3.5s on cue 1)
  const headlineOp = headline
    ? interpolate(localSec, [0.15, 0.55, 3.0, 3.6], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const headlineScale = headline
    ? interpolate(
        spring({ frame: Math.max(0, cueFrame - 4), fps, config: { damping: 13, stiffness: 140 } }),
        [0, 1],
        [0.88, 1]
      )
    : 1;

  // Word-by-word length-weighted karaoke timing across ~84% of cue
  const words = subtitle.trim().split(/\s+/);
  const weights = words.map((w) => Math.max(2, w.length));
  const totalW = weights.reduce((a, b) => a + b, 0);
  const voiceFrac = Math.max(0, Math.min(1, localSec / Math.max(0.5, cueDurSec * 0.86)));
  let acc = 0;
  let activeWordIdx = words.length - 1;
  for (let i = 0; i < words.length; i++) {
    const end = (acc + weights[i]) / totalW;
    if (voiceFrac <= end) {
      activeWordIdx = i;
      break;
    }
    acc += weights[i];
  }

  // Adaptive year font size so long Bangla headers never wrap awkwardly
  const yearFontSize = year.length > 18 ? 56 : year.length > 14 ? 64 : year.length > 10 ? 74 : 92;

  const montageEras = montageErasProp ?? [
    { yr: '১৬৭৮', lbl: 'মোগল' },
    { yr: '১৮৪৪', lbl: 'ব্রিটিশ' },
    { yr: '১৯৪৭', lbl: 'পাকিস্তান' },
    { yr: 'আজ', lbl: 'বাংলাদেশ' },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: "'Hind Siliguri', sans-serif",
      }}
    >
      {/* Subtle top & bottom gradient scrims for guaranteed contrast over bright sky / light floors */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 390,
          background: 'linear-gradient(180deg, rgba(12,14,18,0.46) 0%, rgba(12,14,18,0.16) 55%, rgba(12,14,18,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 520,
          background: 'linear-gradient(0deg, rgba(10,12,14,0.72) 0%, rgba(10,12,14,0.34) 55%, rgba(10,12,14,0) 100%)',
        }}
      />

      {/* Top Bar: Left Editorial Series Badge + Right 12-Step Progress Markers (Demo 3 inspired!) */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 44,
          right: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(12, 22, 18, 0.56)',
            border: '1.5px solid rgba(255, 222, 118, 0.45)',
            borderRadius: 999,
            padding: '8px 22px 8px 16px',
            backdropFilter: 'blur(6px)',
          }}
        >
          <div
            style={{
              width: 5,
              height: 26,
              borderRadius: 3,
              background: '#FFD84A',
            }}
          />
          <span
            style={{
              color: '#F8F5EE',
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 0.3,
              textShadow: '0 2px 8px rgba(0,0,0,0.65)',
            }}
          >
            {badge}
          </span>
        </div>

        {/* Multi-beat subtle progress bar (auto-scales cleanly for 12 or 24 cues) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: totalCues > 16 ? 4 : 6 }}>
          {Array.from({ length: totalCues }).map((_, idx) => {
            const active = idx === cueIndex;
            const past = idx < cueIndex;
            const compact = totalCues > 16;
            return (
              <div
                key={`step-${idx}`}
                style={{
                  width: active ? (compact ? 18 : 22) : compact ? 7 : 10,
                  height: compact ? 8 : 10,
                  borderRadius: 5,
                  background: active
                    ? '#FFD84A'
                    : past
                    ? 'rgba(255, 216, 74, 0.72)'
                    : 'rgba(255, 255, 255, 0.34)',
                  boxShadow: active ? '0 0 10px rgba(255,216,74,0.85)' : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Top Center Era / Year Header (Demo 1 & 2 bold golden outlined Bangla style!) */}
      <div
        style={{
          position: 'absolute',
          top: 148,
          left: 44,
          right: 44,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: headerOp,
          transform: `translateY(${headerY}px)`,
        }}
      >
        <div
          style={{
            fontSize: yearFontSize,
            fontWeight: 700,
            color: '#FFD84A',
            lineHeight: 1.08,
            textAlign: 'center',
            textShadow: STROKE_SHADOW,
            letterSpacing: 0.5,
          }}
        >
          {year}
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 38,
            fontWeight: 700,
            color: '#FFFFFF',
            textAlign: 'center',
            textShadow: SUB_SHADOW,
            letterSpacing: 0.4,
          }}
        >
          {eraName}
        </div>
      </div>

      {/* Cue 1 Hook Headline */}
      {headline && headlineOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 470,
            left: 56,
            right: 56,
            display: 'flex',
            justifyContent: 'center',
            opacity: headlineOp,
            transform: `scale(${headlineScale})`,
          }}
        >
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.18,
              textAlign: 'center',
              whiteSpace: 'pre-line',
              textShadow: STROKE_SHADOW,
            }}
          >
            {headline}
          </div>
        </div>
      )}

      {/* Cue 11 4-Era Time-Lapse Timeline Bar */}
      {montageActiveEra !== undefined && (
        <div
          style={{
            position: 'absolute',
            bottom: 430,
            left: 48,
            right: 48,
            display: 'flex',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          {montageEras.map((item, idx) => {
            const isActive = idx === montageActiveEra;
            return (
              <div
                key={item.yr}
                style={{
                  flex: 1,
                  padding: montageEras.length >= 5 ? '10px 6px' : '12px 10px',
                  borderRadius: 16,
                  background: isActive ? 'rgba(255, 216, 74, 0.94)' : 'rgba(15, 20, 22, 0.68)',
                  border: isActive ? '2.5px solid #FFFFFF' : '1.5px solid rgba(255,255,255,0.28)',
                  textAlign: 'center',
                  transform: isActive ? 'scale(1.06) translateY(-4px)' : 'scale(0.96)',
                  boxShadow: isActive ? '0 10px 26px rgba(0,0,0,0.45)' : '0 4px 12px rgba(0,0,0,0.3)',
                }}
              >
                <div
                  style={{
                    fontSize: montageEras.length >= 5 ? 25 : 30,
                    fontWeight: 700,
                    color: isActive ? '#17140f' : '#FFD84A',
                    lineHeight: 1.1,
                  }}
                >
                  {item.yr}
                </div>
                <div
                  style={{
                    fontSize: montageEras.length >= 5 ? 18 : 22,
                    fontWeight: 700,
                    color: isActive ? '#1e1a14' : '#F3F4F6',
                    marginTop: 2,
                  }}
                >
                  {item.lbl}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Floating Outlined Bangla Karaoke Subtitle (Demo 1/2/3 style!) */}
      <div
        style={{
          position: 'absolute',
          bottom: 205,
          left: 52,
          right: 52,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            maxWidth: 970,
            textAlign: 'center',
            lineHeight: 1.32,
            fontSize: subtitle.length > 105 ? 40 : 44,
            fontWeight: 700,
            textShadow: SUB_SHADOW,
          }}
        >
          {words.map((w, i) => {
            const isCurrent = i === activeWordIdx;
            return (
              <span
                key={`w-${i}`}
                style={{
                  color: isCurrent ? '#FFE047' : '#FFFFFF',
                  display: 'inline-block',
                  marginRight: 11,
                  transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Smooth cinema dip-transition veil between 10s cues & black fade-out at 120s.
 */
export const CinemaTransitionVeil: React.FC<{
  cueFrame: number;
  cueDurationFrames: number;
  isFirst: boolean;
  isLast: boolean;
}> = ({ cueFrame, cueDurationFrames, isFirst, isLast }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeInOp = isFirst
    ? interpolate(cueFrame, [0, 12], [0.65, 0], { extrapolateRight: 'clamp' })
    : interpolate(cueFrame, [0, 8], [0.85, 0], { extrapolateRight: 'clamp' });

  const fadeOutOp = isLast
    ? interpolate(frame, [durationInFrames - 20, durationInFrames - 1], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.quad),
      })
    : interpolate(cueFrame, [cueDurationFrames - 8, cueDurationFrames - 1], [0, 0.85], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const opacity = Math.max(fadeInOp, fadeOutOp);
  if (opacity <= 0.005) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#090a0c',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};
