import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type Dadu2DAction =
  | 'warm_smile'
  | 'wave_refuse'
  | 'listen'
  | 'laugh_dog'
  | 'wink_tease'
  | 'proud_talk'
  | 'shock_freeze'
  | 'mock_angry_point'
  | 'burst_laugh';

export interface DaduCartoon2DProps {
  x: number;
  y: number;
  scale?: number;
  action?: Dadu2DAction;
  /** Real 30fps audio RMS lip-sync 0..1 */
  mouthOpen?: number;
  /** Shock intensity 0..1 in Scene 5 */
  shockAmount?: number;
  /** Seating mode: 'sofa' (town dalan ghor) or 'mat' (village) */
  seatMode?: 'sofa' | 'mat';
}

/**
 * CHARACTER-LOCKED 2D TV CARTOON DADU (Gopal Bhar / Nat Boltu / Gulte Mama style):
 * 72-year-old Bangladeshi grandfather — warm round cartoon face, sculpted nose, forehead wrinkles,
 * sparse white side hair, fluffy white beard & curving moustache, classic round glasses with glare,
 * crisp dark ink outlines & cel-shading, white panjabi, white lungi, white gamchha on shoulder,
 * black sandals beside feet, articulated arms/hands & audio-driven lip-sync!
 */
export const DaduCartoon2D: React.FC<DaduCartoon2DProps> = ({
  x,
  y,
  scale = 1,
  action = 'warm_smile',
  mouthOpen = 0,
  shockAmount = 0,
  seatMode = 'sofa',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const ink = '#2d190d';
  const skin = '#c98a5b';
  const skinLight = '#dfa375';
  const skinShade = '#a96b3f';
  const blush = '#df7665';
  const whiteHair = '#f7f8fa';
  const whiteHairShade = '#dce2ea';
  const panjabi = '#fcfbf6';
  const panjabiShade = '#e5e1d4';
  const lungi = '#f2f0e8';
  const lungiShade = '#d9d5c7';

  const isShock = action === 'shock_freeze' && shockAmount > 0.2;
  const isBurstLaugh = action === 'burst_laugh';
  const isLaughDog = action === 'laugh_dog';
  const isWink = action === 'wink_tease';
  const isAngryPoint = action === 'mock_angry_point';
  const isWave = action === 'wave_refuse';
  const isProud = action === 'proud_talk';
  const isListen = action === 'listen';

  // Smooth Bangla TV-cartoon breathing & comedy squash-stretch
  const breatheY = isShock ? 0 : Math.sin(t * 2.4) * 3.5;
  const laughBounceY = isBurstLaugh
    ? Math.sin(t * 16.5) * 9
    : isLaughDog
      ? Math.sin(t * 11.5) * 4.5
      : 0;
  const torsoTilt = isBurstLaugh
    ? -10 + Math.sin(t * 8.2) * 4
    : isShock
      ? -4 * shockAmount
      : isListen
        ? 4
        : isProud
          ? -3
          : isAngryPoint
            ? 5
            : 0;

  let headTilt = Math.sin(t * 1.4) * 2.2 - mouthOpen * 2.8;
  let headShiftY = -mouthOpen * 2.5;
  if (isListen) {
    headTilt = 4 + Math.sin(t * 3.4) * 5.5;
  } else if (isWink) {
    headTilt = -7 + Math.sin(t * 2.5) * 2;
  } else if (isLaughDog) {
    headTilt = -5 + Math.sin(t * 11) * 4.5;
  } else if (isProud) {
    headTilt = -6 + Math.sin(t * 2.4) * 2.5;
  } else if (isShock) {
    headTilt = -6 * shockAmount;
    headShiftY = -8 * shockAmount;
  } else if (isAngryPoint) {
    headTilt = 6 + Math.sin(t * 12) * 1.8;
  } else if (isBurstLaugh) {
    headTilt = -16 + Math.sin(t * 16) * 6;
  }

  // Natural blinking every ~3.2s
  const blinkCycle = (t * 0.31 + 0.35) % 1.0;
  const isBlinking = !isShock && !isBurstLaugh && !isWink && blinkCycle > 0.94;
  const winkClosed = isWink && Math.sin(t * 2.2) > -0.25;

  // Pupil look offset (facing slightly right toward Chotu!)
  const pupilDx = isShock ? 4 : isBurstLaugh ? 0 : 4.5;
  const pupilDy = isProud ? -2 : isAngryPoint ? 1 : 0;

  // Arm angles (right arm is front-facing toward Chotu, left arm is far/shoulder side)
  let rightArmDeg = 12 + Math.sin(t * 2.2) * 3;
  let rightForeDeg = -28 + mouthOpen * 12;
  let leftArmDeg = -14 - Math.sin(t * 2.0) * 2.5;
  let rightHandMode: 'rest' | 'wave' | 'point' | 'open' = 'rest';

  if (isWave) {
    rightArmDeg = -46;
    rightForeDeg = -48 + Math.sin(t * 8.5) * 22;
    rightHandMode = 'wave';
  } else if (isLaughDog) {
    rightArmDeg = -34 + Math.sin(t * 5.5) * 10;
    rightForeDeg = -32 + Math.sin(t * 7.0) * 14;
    leftArmDeg = -38 - Math.sin(t * 5.5) * 8;
    rightHandMode = 'open';
  } else if (isWink) {
    rightArmDeg = -38;
    rightForeDeg = -36 + Math.sin(t * 5.5) * 10;
    rightHandMode = 'point';
  } else if (isProud) {
    rightArmDeg = -42 + Math.sin(t * 3.0) * 8;
    rightForeDeg = -26;
    leftArmDeg = -36;
    rightHandMode = 'open';
  } else if (isShock) {
    rightArmDeg = -24;
    rightForeDeg = -58;
    leftArmDeg = -28;
    rightHandMode = 'open';
  } else if (isAngryPoint) {
    // Dramatic pointing UP-RIGHT straight toward the open doorway & glowing TV inside the house!
    rightArmDeg = -102;
    rightForeDeg = -8 + Math.sin(t * 11) * 5;
    leftArmDeg = -26;
    rightHandMode = 'point';
  } else if (isBurstLaugh) {
    // Slapping thigh/knee & holding belly roaring with laughter!
    rightArmDeg = 16 + Math.sin(t * 11) * 14;
    rightForeDeg = -14 + Math.sin(t * 11) * 18;
    leftArmDeg = -18;
    rightHandMode = 'open';
  }

  const jawDrop = isShock ? 12 : isBurstLaugh ? 14 : mouthOpen * 14;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {seatMode === 'sofa' ? (
        /* ==================== SEATED ON DRAWING-ROOM SOFA: DRAPED WHITE LUNGI + BLACK SANDALS ON FLOOR RUG ==================== */
        <g>
          {/* Soft shadow under Dadu's feet on the drawing-room rug */}
          <ellipse cx="4" cy="204" rx="116" ry="24" fill="rgba(58, 30, 12, 0.28)" />
          {/* Soft seat contact shadow on sofa cushion */}
          <ellipse cx="0" cy="46" rx="112" ry="20" fill="rgba(12, 45, 42, 0.34)" />

          {/* Legs hanging naturally over sofa front edge draped in crisp WHITE LUNGI (সাদা লুঙ্গি) */}
          <path
            d="M-86,-42 C-102,10 -94,96 -86,164 C-46,176 -8,174 2,162 C12,174 52,176 92,164 C98,96 102,10 86,-42 Z"
            fill={lungi}
            stroke={ink}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* Natural draped lungi knee highlight & vertical fold shading */}
          <path d="M-84,126 C-34,142 34,142 88,126 L88,162 C38,176 -38,176 -84,162 Z" fill={lungiShade} opacity="0.65" />
          <path d="M-4,16 C-8,72 -6,124 -2,160" stroke="#b9b4a4" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M-54,18 C-60,72 -58,118 -54,154" stroke="#cfc9b8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M48,18 C54,72 52,118 48,154" stroke="#cfc9b8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Traditional subtle woven white lungi lower border stripe */}
          <path d="M-84,146 Q0,160 88,146" stroke="#c7c2b2" strokeWidth="5.5" fill="none" />

          {/* Ankles & Feet wearing BLACK SANDALS (কালো স্যান্ডেল) resting comfortably on floor rug! */}
          {[-44, 46].map((fx, i) => (
            <g key={i} transform={`translate(${fx}, 178)`}>
              {/* Ankle/foot */}
              <path
                d="M-18,-14 L18,-14 L22,12 C12,20 -12,20 -22,12 Z"
                fill={skin}
                stroke={ink}
                strokeWidth="4"
              />
              {/* Black sandal sole & cross strap */}
              <ellipse cx="0" cy="18" rx="34" ry="13" fill="#1e2229" stroke="#0c0e12" strokeWidth="3.8" />
              <path d="M-20,10 Q0,-8 20,10" fill="none" stroke="#2f3542" strokeWidth="7.5" strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : (
        <>
          {/* Soft Ground Contact Shadow on Woven Mat */}
          <ellipse cx="0" cy="48" rx="154" ry="30" fill="rgba(78, 42, 16, 0.24)" />

          {/* BLACK SANDALS (কালো স্যান্ডেল) NEATLY BESIDE DADU'S FEET ON MAT */}
          <g transform="translate(-142, 30) rotate(-8)">
            <g transform="translate(0, 0)">
              <ellipse cx="0" cy="12" rx="34" ry="12" fill="#1e2229" stroke="#0c0e12" strokeWidth="3.5" />
              <path d="M-16,6 Q0,-12 16,6" fill="none" stroke="#303642" strokeWidth="7" strokeLinecap="round" />
            </g>
            <g transform="translate(46, 12) rotate(10)">
              <ellipse cx="0" cy="12" rx="34" ry="12" fill="#1e2229" stroke="#0c0e12" strokeWidth="3.5" />
              <path d="M-16,6 Q0,-12 16,6" fill="none" stroke="#303642" strokeWidth="7" strokeLinecap="round" />
            </g>
          </g>

          {/* ==================== SEATED CROSS-LEGGED WHITE LUNGI (সাদা লুঙ্গি) ==================== */}
          <g>
            <path
              d="M-108,26 C-138,-6 -108,-54 -48,-52 L48,-52 C112,-54 142,-4 106,28 C66,54 -66,54 -108,26 Z"
              fill={lungi}
              stroke={ink}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path d="M-102,22 C-58,46 58,46 102,22 C52,32 -52,32 -102,22 Z" fill={lungiShade} />
            <path d="M-86,-16 Q-28,6 44,-8" stroke="#b9b4a4" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M-64,12 Q6,26 82,4" stroke="#b9b4a4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M-76,34 Q0,48 76,34" stroke="#c8c3b3" strokeWidth="5" fill="none" />
            <path
              d="M-54,18 C-74,16 -84,32 -64,42 C-42,50 -16,42 -20,26 Z"
              fill={skin}
              stroke={ink}
              strokeWidth="4"
            />
            <path
              d="M52,18 C72,16 84,30 66,42 C44,50 18,42 22,26 Z"
              fill={skin}
              stroke={ink}
              strokeWidth="4"
            />
          </g>
        </>
      )}

      {/* ==================== UPPER BODY: WHITE PANJABI + WHITE GAMCHHA + ARMS + HEAD ==================== */}
      <g transform={`translate(0, ${-46 + breatheY + laughBounceY}) rotate(${torsoTilt} 0 20)`}>
        {/* FAR (LEFT) ARM BEHIND TORSO */}
        <g transform={`translate(-76, -135) rotate(${leftArmDeg})`}>
          <path
            d="M-16,0 C-36,42 -36,92 -20,126 L16,118 C12,78 16,38 22,0 Z"
            fill={panjabiShade}
            stroke={ink}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Left cartoon hand resting softly */}
          <ellipse cx="-2" cy="134" rx="22" ry="18" fill={skin} stroke={ink} strokeWidth="4" />
        </g>

        {/* WARM GRANDFATHER TORSO IN CRISP WHITE PANJABI (সাদা পাঞ্জাবি) */}
        <path
          d="M-74,-166 C-92,-120 -98,-45 -96,24 C-38,44 38,44 96,24 C98,-45 90,-120 74,-166 C34,-186 -34,-186 -74,-166 Z"
          fill={panjabi}
          stroke={ink}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Soft cel-shading on left & bottom of panjabi */}
        <path
          d="M-74,-164 C-92,-118 -96,-44 -94,22 C-58,34 -34,36 -20,35 C-44,-16 -46,-106 -44,-170 Z"
          fill={panjabiShade}
          opacity="0.58"
        />
        {/* Traditional Panjabi Mandarin Collar & Front Placket with 3 Buttons */}
        <path
          d="M-36,-172 Q0,-152 36,-172 L30,-192 Q0,-178 -30,-192 Z"
          fill="#ffffff"
          stroke={ink}
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        <rect x="-12" y="-160" width="26" height="106" rx="6" fill="#f3f0e6" stroke="#b9b3a3" strokeWidth="3" />
        {[-134, -104, -74].map((by, i) => (
          <circle key={i} cx="1" cy={by} r="5.5" fill="#d9d4c5" stroke="#857f70" strokeWidth="2.2" />
        ))}
        {/* Natural cloth fold curves */}
        <path d="M-54,-22 Q-16,-6 44,-14" stroke="#cfc9b8" strokeWidth="3.5" strokeLinecap="round" fill="none" />

        {/* WHITE GAMCHHA DRAPED OVER LEFT SHOULDER (কাঁধে সাদা গামছা) */}
        <g>
          <path
            d="M-82,-162 C-66,-184 -36,-188 -26,-168 C-28,-102 -30,-30 -24,26 L-76,22 C-84,-38 -88,-106 -82,-162 Z"
            fill="#ffffff"
            stroke={ink}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Subtle fine woven check/border pattern near bottom of white gamchha so it reads authentically! */}
          <line x1="-74" y1="-8" x2="-26" y2="-4" stroke="#cfd5dc" strokeWidth="4" />
          <line x1="-75" y1="2" x2="-25" y2="6" stroke="#b8c0c9" strokeWidth="5" />
          <line x1="-75" y1="12" x2="-25" y2="16" stroke="#cfd5dc" strokeWidth="3.5" />
          {/* Soft drape crease line */}
          <path d="M-56,-164 C-56,-102 -54,-38 -52,18" stroke="#d8dce2" strokeWidth="3.5" fill="none" />
          {/* Tiny soft gamchha fringe tassels */}
          {[-70, -60, -50, -40, -30].map((fx, i) => (
            <line key={i} x1={fx} y1="24" x2={fx - 2} y2="38" stroke="#9ea6b0" strokeWidth="3" strokeLinecap="round" />
          ))}
        </g>

        {/* NECK */}
        <path
          d="M-28,-204 L-26,-170 Q0,-158 26,-170 L28,-204 Z"
          fill={skinShade}
          stroke={ink}
          strokeWidth="4.2"
        />

        {/* ==================== EXPRESSIVE GOPAL BHAR / NAT BOLTU STYLE DADU HEAD ==================== */}
        <g transform={`translate(4, ${-266 + headShiftY}) rotate(${headTilt} 0 40)`}>
          {/* Back/side sparse fluffy white hair tufts (অল্প সাদা চুল) */}
          <path
            d="M-84,-24 C-108,-30 -114,4 -96,18 C-108,34 -90,54 -72,44 Z"
            fill={whiteHair}
            stroke={ink}
            strokeWidth="4.2"
          />
          <path
            d="M78,-26 C100,-32 106,0 90,14 C100,28 84,46 68,38 Z"
            fill={whiteHair}
            stroke={ink}
            strokeWidth="4.2"
          />

          {/* Sculpted Left Ear */}
          <path
            d="M-84,-2 C-106,-10 -110,24 -94,38 C-86,44 -76,40 -74,28 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="4.2"
          />
          <path d="M-92,10 Q-84,18 -90,28" stroke={skinShade} strokeWidth="3.5" fill="none" strokeLinecap="round" />

          {/* Sculpted Right Ear */}
          <path
            d="M80,-2 C100,-10 104,22 90,34 C82,40 74,36 72,26 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="4.2"
          />

          {/* ROUND KINDLY GRANDFATHER HEAD SILHOUETTE (smooth sculpted Bangla cartoon shape!) */}
          <path
            d="M-78,-34 C-78,-94 -42,-116 2,-116 C48,-116 82,-92 82,-32 C86,18 76,66 44,86 C18,102 -20,102 -46,86 C-78,66 -84,18 -78,-34 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="5"
          />
          {/* Warm golden-afternoon sunlit forehead & cheek cel-highlight */}
          <ellipse cx="-24" cy="-64" rx="34" ry="20" fill={skinLight} opacity="0.52" transform="rotate(-14 -24 -64)" />
          {/* Soft cel-shade along right/bottom temple */}
          <path
            d="M54,-92 C82,-64 86,2 72,54 C64,34 62,-44 42,-84 Z"
            fill={skinShade}
            opacity="0.34"
          />

          {/* Gentle 72-year-old Forehead Wrinkle Lines */}
          <path d="M-28,-80 Q4,-86 36,-79" stroke={skinShade} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M-20,-67 Q4,-72 28,-66" stroke={skinShade} strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.82" />

          {/* Soft Warm Cheek Blush & Smile Crow's-Feet */}
          <ellipse cx="-44" cy="24" rx="18" ry="11" fill={blush} opacity="0.35" />
          <ellipse cx="52" cy="24" rx="16" ry="11" fill={blush} opacity="0.35" />

          {/* LUSH FLUFFY WHITE CHIN & JAW BEARD (সাদা দাড়ি — bobs smoothly with jaw!) */}
          <g transform={`translate(0, ${jawDrop * 0.42})`}>
            <path
              d="M-76,22 C-86,58 -68,104 -32,122 C-10,138 22,138 44,120 C76,102 88,58 78,20 C68,42 52,58 34,62 C12,68 -14,68 -36,62 C-54,56 -68,42 -76,22 Z"
              fill={whiteHair}
              stroke={ink}
              strokeWidth="4.8"
              strokeLinejoin="round"
            />
            {/* Soft cel-shading curve on bottom of white beard */}
            <path
              d="M-56,96 C-26,130 28,130 58,94 C26,114 -26,114 -56,96 Z"
              fill={whiteHairShade}
            />
            {/* Organic soft beard locks lines */}
            <path d="M-40,80 Q-28,104 -14,114" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M40,78 Q28,102 14,112" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>

          {/* EXPRESSIVE TV-CARTOON EYES */}
          {/* Left Eye (-26, -18) */}
          <g transform="translate(-24, -18)">
            {isBurstLaugh ? (
              <path d="M-20,4 Q0,-16 20,4" fill="none" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
            ) : isBlinking ? (
              <path d="M-19,2 Q0,10 19,2" fill="none" stroke={ink} strokeWidth="4.8" strokeLinecap="round" />
            ) : (
              <>
                <ellipse
                  cx="0"
                  cy="0"
                  rx={isShock ? 23 : 20}
                  ry={isShock ? 26 : 22}
                  fill="#ffffff"
                  stroke={ink}
                  strokeWidth="4.2"
                />
                {/* Moving iris + pupil */}
                <circle cx={pupilDx} cy={pupilDy} r={isShock ? 7 : 10.5} fill="#3b2112" />
                <circle cx={pupilDx} cy={pupilDy} r={isShock ? 4 : 6} fill="#0d0907" />
                <circle cx={pupilDx - 3.5} cy={pupilDy - 4} r={isShock ? 2.5 : 3.6} fill="#ffffff" />
                {/* Mock-angry diagonal upper lid */}
                {isAngryPoint && (
                  <path d="M-22,-18 L22,-6 L22,-28 L-22,-28 Z" fill={skin} stroke={ink} strokeWidth="4" />
                )}
              </>
            )}
          </g>

          {/* Right Eye (+32, -18) */}
          <g transform="translate(32, -18)">
            {isBurstLaugh || winkClosed ? (
              <path d="M-20,4 Q0,-16 20,4" fill="none" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
            ) : isBlinking ? (
              <path d="M-19,2 Q0,10 19,2" fill="none" stroke={ink} strokeWidth="4.8" strokeLinecap="round" />
            ) : (
              <>
                <ellipse
                  cx="0"
                  cy="0"
                  rx={isShock ? 23 : 20}
                  ry={isShock ? 26 : 22}
                  fill="#ffffff"
                  stroke={ink}
                  strokeWidth="4.2"
                />
                <circle cx={pupilDx} cy={pupilDy} r={isShock ? 7 : 10.5} fill="#3b2112" />
                <circle cx={pupilDx} cy={pupilDy} r={isShock ? 4 : 6} fill="#0d0907" />
                <circle cx={pupilDx - 3.5} cy={pupilDy - 4} r={isShock ? 2.5 : 3.6} fill="#ffffff" />
                {isAngryPoint && (
                  <path d="M-22,-6 L22,-18 L22,-28 L-22,-28 Z" fill={skin} stroke={ink} strokeWidth="4" />
                )}
              </>
            )}
          </g>

          {/* HAPPY LAUGHING TEARS IN SCENE 6 FINALE! */}
          {isBurstLaugh && (
            <>
              <path d="M-46,-4 C-58,4 -56,18 -46,16 C-38,14 -38,2 -46,-4 Z" fill="#60c8ff" stroke="#1e40af" strokeWidth="2.5" />
              <path d="M56,-4 C68,4 66,18 56,16 C48,14 48,2 56,-4 Z" fill="#60c8ff" stroke="#1e40af" strokeWidth="2.5" />
            </>
          )}

          {/* BUSHY EXPRESSIVE WHITE EYEBROWS */}
          <g transform={`translate(-24, ${isShock ? -58 : isAngryPoint ? -38 : -48}) rotate(${isAngryPoint ? 22 : isShock ? -16 : -8})`}>
            <path
              d="M-24,4 C-16,-12 14,-12 24,2 C14,10 -14,10 -24,4 Z"
              fill={whiteHair}
              stroke={ink}
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
          <g transform={`translate(32, ${isShock ? -58 : isAngryPoint ? -38 : winkClosed ? -40 : -48}) rotate(${isAngryPoint ? -22 : isShock ? 16 : 8})`}>
            <path
              d="M-24,2 C-14,-12 16,-12 24,4 C14,10 -14,10 -24,2 Z"
              fill={whiteHair}
              stroke={ink}
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>

          {/* SCULPTED EXPRESSIVE BANGLA CARTOON NOSE */}
          <path
            d="M4,-16 C22,-4 26,18 14,24 C4,28 -10,24 -12,16"
            fill={skinLight}
            stroke={ink}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="10" r="5" fill="#f3c196" opacity="0.6" />

          {/* CLASSIC ROUND GLASSES (গোল চশমা — slips slightly crooked in Scene 5 Shock!) */}
          <g transform={`translate(4, ${isShock ? -10 : -18}) rotate(${isShock ? 7 : 0})`}>
            {/* Temple arms */}
            <line x1="-82" y1="-2" x2="-56" y2="0" stroke="#2c221c" strokeWidth="4.5" />
            <line x1="60" y1="0" x2="80" y2="-2" stroke="#2c221c" strokeWidth="4.5" />
            {/* Left round lens */}
            <circle cx="-28" cy="0" r="28" fill="rgba(255, 250, 232, 0.16)" stroke="#2c221c" strokeWidth="4.8" />
            <line x1="-42" y1="-12" x2="-28" y2="-22" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            {/* Right round lens */}
            <circle cx="32" cy="0" r="28" fill="rgba(255, 250, 232, 0.16)" stroke="#2c221c" strokeWidth="4.8" />
            <line x1="18" y1="-12" x2="32" y2="-22" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            {/* Nose bridge */}
            <path d="M0,-2 Q2,-10 4,-2" fill="none" stroke="#2c221c" strokeWidth="4.8" strokeLinecap="round" />
          </g>

          {/* REAL AUDIO-DRIVEN LIP-SYNC CARTOON MOUTH (CLEARLY VISIBLE!) */}
          <g transform="translate(4, 48)">
            {isShock ? (
              /* Stunned open-O shocked mouth! */
              <ellipse cx="0" cy="6" rx="16" ry="20" fill="#781522" stroke={ink} strokeWidth="4" />
            ) : isBurstLaugh || isLaughDog || mouthOpen > 0.08 ? (
              /* Lively speaking / roaring-laugh open cartoon mouth with teeth & pink tongue */
              <g>
                <path
                  d={`M${-24 - mouthOpen * 6},0 Q0,${-4} ${24 + mouthOpen * 6},0 Q${22 + mouthOpen * 5},${20 + jawDrop * 1.4} 0,${22 + jawDrop * 1.5} Q${-22 - mouthOpen * 5},${20 + jawDrop * 1.4} ${-24 - mouthOpen * 6},0 Z`}
                  fill="#781522"
                  stroke={ink}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                {/* Crisp white upper teeth */}
                <path
                  d={`M${-18 - mouthOpen * 3},2 L${18 + mouthOpen * 3},2 L${15 + mouthOpen * 2},10 L${-15 - mouthOpen * 2},10 Z`}
                  fill="#ffffff"
                />
                {/* Warm pink cartoon tongue */}
                <ellipse cx="0" cy={14 + jawDrop * 0.72} rx={12 + mouthOpen * 3} ry={6 + jawDrop * 0.25} fill="#e86c7c" />
              </g>
            ) : isAngryPoint ? (
              /* Mock-angry stern curve */
              <path d="M-20,10 Q0,-2 20,10" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
            ) : (
              /* Warm affectionate closed grandfather smile */
              <path d="M-24,2 Q0,20 24,2" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
            )}
          </g>

          {/* CLASSIC CURVING FLUFFY WHITE MOUSTACHE (সাদা গোঁফ — sits cleanly over upper lip!) */}
          <g transform={`translate(4, ${36 - mouthOpen * 3})`}>
            <path
              d="M0,-6 C-18,-14 -48,-6 -58,12 C-42,20 -16,14 0,6 C16,14 42,20 58,12 C48,-6 18,-14 0,-6 Z"
              fill={whiteHair}
              stroke={ink}
              strokeWidth="4.4"
              strokeLinejoin="round"
            />
            <path d="M-38,8 Q-20,10 -4,2" stroke="#d5dde6" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M38,8 Q20,10 4,2" stroke="#d5dde6" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>

          {/* CLASSIC CARTOON SWEAT DROP ON FOREHEAD IN SCENE 5 SHOCK! */}
          {isShock && (
            <path
              d="M-66,-56 C-78,-36 -74,-20 -64,-20 C-54,-20 -52,-36 -66,-56 Z"
              fill="#7dd3fc"
              stroke="#0369a1"
              strokeWidth="3.5"
            />
          )}

          {/* TINY WISPY WHITE HAIR TUFT ON CROWN */}
          <path d="M-4,-114 Q4,-134 16,-122" fill="none" stroke={whiteHair} strokeWidth="6" strokeLinecap="round" />
          <path d="M-4,-114 Q4,-134 16,-122" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </g>

        {/* FRONT (RIGHT) ARTICULATED ARM + EXPRESSIVE CARTOON HAND */}
        <g transform={`translate(72, -138) rotate(${rightArmDeg})`}>
          {/* Upper white panjabi sleeve */}
          <path
            d="M-20,0 C-24,42 -20,86 -12,118 L24,114 C32,78 30,36 22,0 Z"
            fill={panjabi}
            stroke={ink}
            strokeWidth="4.6"
            strokeLinejoin="round"
          />
          <path d="M-12,24 C-12,60 -10,92 -6,112" stroke={panjabiShade} strokeWidth="6" fill="none" />

          {/* Forearm + Expressive Hand Swap */}
          <g transform={`translate(6, 108) rotate(${rightForeDeg})`}>
            <path
              d="M-18,0 C-18,36 -14,72 -8,96 L18,94 C22,68 22,34 18,0 Z"
              fill={panjabi}
              stroke={ink}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            {rightHandMode === 'point' ? (
              /* Pointing cartoon hand (teasing in Scene 4, pointing at TV in Scene 6!) */
              <g transform="translate(6, 100)">
                <ellipse cx="0" cy="6" rx="22" ry="18" fill={skin} stroke={ink} strokeWidth="4" />
                {/* Extended index finger */}
                <path
                  d="M6,14 L18,52 C20,60 6,64 2,54 L-6,18 Z"
                  fill={skin}
                  stroke={ink}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                {/* Curled thumb */}
                <ellipse cx="-16" cy="14" rx="10" ry="7" fill={skin} stroke={ink} strokeWidth="3.5" />
              </g>
            ) : rightHandMode === 'wave' || rightHandMode === 'open' ? (
              /* Warm expressive 5-finger open cartoon hand */
              <g transform="translate(6, 102)">
                <ellipse cx="0" cy="8" rx="22" ry="18" fill={skin} stroke={ink} strokeWidth="4" />
                {[-16, -6, 5, 15].map((fx, i) => (
                  <ellipse
                    key={i}
                    cx={fx}
                    cy={28 + (i === 1 || i === 2 ? 4 : 0)}
                    rx="6.2"
                    ry="14"
                    transform={`rotate(${fx * -0.7} ${fx} 28)`}
                    fill={skin}
                    stroke={ink}
                    strokeWidth="3.5"
                  />
                ))}
                <ellipse cx="-22" cy="8" rx="11" ry="6.5" transform="rotate(-24 -22 8)" fill={skin} stroke={ink} strokeWidth="3.5" />
              </g>
            ) : (
              /* Relaxed grandfather hand */
              <ellipse cx="4" cy="108" rx="22" ry="18" fill={skin} stroke={ink} strokeWidth="4" />
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
