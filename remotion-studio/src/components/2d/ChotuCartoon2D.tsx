import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type Chotu2DAction =
  | 'ask_tv'
  | 'pout'
  | 'count_fingers'
  | 'worry_hug_cat'
  | 'shy_laugh'
  | 'count_again'
  | 'listen_innocent'
  | 'deadpan_innocent'
  | 'jump_delight'
  | 'run_to_tv'
  | 'watch_tv';

export interface ChotuCartoon2DProps {
  x: number;
  y: number;
  scale?: number;
  action?: Chotu2DAction;
  /** Real 30fps audio RMS lip-sync 0..1 */
  mouthOpen?: number;
  /** Holding illustrated school book (NO text!) */
  holdingBook?: boolean;
  /** Finger count (1..7) highlighted visually during Scene 2 */
  fingerCount?: number;
  /** Seating mode: 'sofa' (dangling playful legs!) or 'mat' */
  seatMode?: 'sofa' | 'mat';
}

/**
 * CHARACTER-LOCKED 2D TV CARTOON CHOTU (Nat Boltu / Gulte Mama / Gopal Bhar style):
 * 8-year-old Bangladeshi boy — chubby round expressive cartoon face, short messy black hair with gloss,
 * huge sparkling cartoon eyes, bright red t-shirt, royal-blue half-pant, red sandals, school book,
 * finger counting, Katty hugging, full 2D running cycle & audio-driven lip-sync!
 */
export const ChotuCartoon2D: React.FC<ChotuCartoon2DProps> = ({
  x,
  y,
  scale = 1,
  action = 'ask_tv',
  mouthOpen = 0,
  holdingBook = true,
  fingerCount = 5,
  seatMode = 'sofa',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const ink = '#2d190d';
  const skin = '#cb8c5e';
  const skinLight = '#e3a87b';
  const skinShade = '#ac6d42';
  const hairBlack = '#1a1516';
  const shirtRed = '#e12d2d';
  const shirtShade = '#b51c1c';
  const shortBlue = '#1e54d6';
  const shortShade = '#153ba0';
  const sandalRed = '#e11d48';

  const isRunning = action === 'run_to_tv';
  const isWatch = action === 'watch_tv';
  const isDelight = action === 'jump_delight';
  const isCounting = action === 'count_fingers' || action === 'count_again';
  const isWorried = action === 'worry_hug_cat';
  const isShy = action === 'shy_laugh';
  const isDeadpan = action === 'deadpan_innocent';
  const isAskTv = action === 'ask_tv';
  const isPout = action === 'pout';

  const breatheY = Math.sin(t * 3.0 + 0.8) * 3;
  const runCycle = isRunning ? Math.sin(t * 16.0) : 0;
  const runBounceY = isRunning
    ? -Math.abs(Math.sin(t * 16.0)) * 26
    : isDelight
      ? -Math.abs(Math.sin(t * 11.0)) * 22
      : 0;

  // Natural blinking
  const blinkPhase = (t * 0.35 + 0.1) % 1.0;
  const isBlinking = !isShy && !isDelight && blinkPhase > 0.94;

  // Pupil glance direction (- left toward Dadu, + right toward TV!)
  let pupilDx = -5;
  let pupilDy = 0;
  if (isAskTv) {
    // Glances wistfully up-right toward the TV inside the house, then back at Dadu!
    pupilDx = Math.sin(t * 1.6) > 0.1 ? 6 : -5;
    pupilDy = Math.sin(t * 1.6) > 0.1 ? -4 : 0;
  } else if (isCounting) {
    pupilDx = -3 + Math.sin(t * 3.5) * 3;
    pupilDy = 2;
  } else if (isDeadpan) {
    pupilDx = -6;
    pupilDy = -1;
  }

  let headTilt = Math.sin(t * 1.8) * 2.5 - mouthOpen * 2.5;
  if (isAskTv) headTilt = 7;
  else if (isPout) headTilt = -6;
  else if (isCounting) headTilt = Math.sin(t * 4.5) * 5;
  else if (isWorried) headTilt = 5;
  else if (isShy) headTilt = 12;
  else if (isDeadpan) headTilt = -4;
  else if (isDelight) headTilt = Math.sin(t * 10) * 6;

  const jawDrop = mouthOpen * 13;

  // ==================== BACK VIEW: CHOTU SITTING IN FRONT OF TV INSIDE HOUSE (SCENE 6 FINALE) ====================
  if (isWatch) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <ellipse cx="0" cy="30" rx="68" ry="16" fill="rgba(40, 22, 10, 0.35)" />
        {/* Seated blue shorts */}
        <ellipse cx="0" cy="8" rx="64" ry="26" fill={shortBlue} stroke={ink} strokeWidth="4.5" />
        {/* Red t-shirt back */}
        <path
          d="M-54,-92 C-64,-52 -64,-16 -54,14 C-20,24 20,24 54,14 C64,-16 64,-52 54,-92 C24,-104 -24,-104 -54,-92 Z"
          fill={shirtRed}
          stroke={ink}
          strokeWidth="4.5"
        />
        {/* Back of round head with short black hair */}
        <g transform={`translate(0, ${-148 + Math.sin(t * 4) * 3})`}>
          <circle cx="-54" cy="4" r="14" fill={skin} stroke={ink} strokeWidth="4" />
          <circle cx="54" cy="4" r="14" fill={skin} stroke={ink} strokeWidth="4" />
          <circle cx="0" cy="0" r="56" fill={skin} stroke={ink} strokeWidth="4.5" />
          <path
            d="M-57,-4 C-60,-46 -32,-64 0,-64 C32,-64 60,-46 57,-4 C40,-20 -40,-20 -57,-4 Z"
            fill={hairBlack}
            stroke={ink}
            strokeWidth="4"
          />
          <path d="M-4,-60 Q8,-80 22,-66" fill={hairBlack} stroke={ink} strokeWidth="3.5" />
        </g>
      </g>
    );
  }

  // ==================== RUNNING TO TV SPRITE (SCENE 6 VISUAL COMEDY!) ====================
  if (isRunning) {
    return (
      <g transform={`translate(${x}, ${y + runBounceY}) scale(${scale})`}>
        {/* Cartoon running dust puffs behind red sandals! */}
        <g opacity="0.72">
          <circle cx={-58 - (t * 80) % 36} cy={72 - runBounceY} r="16" fill="#f7e3bd" />
          <circle cx={-82 - (t * 80) % 36} cy={62 - runBounceY} r="12" fill="#f7e3bd" />
        </g>
        <ellipse cx="0" cy={78 - runBounceY * 0.7} rx="58" ry="14" fill="rgba(78, 42, 16, 0.28)" />

        {/* Back leg kicking */}
        <g transform={`translate(-18, 0) rotate(${runCycle * 42})`}>
          <rect x="-18" y="-6" width="36" height="44" rx="14" fill={shortShade} stroke={ink} strokeWidth="4.2" />
          <rect x="-12" y="34" width="24" height="38" rx="10" fill={skinShade} stroke={ink} strokeWidth="4" />
          <ellipse cx="6" cy="76" rx="26" ry="12" fill={sandalRed} stroke={ink} strokeWidth="4" />
        </g>
        {/* Front leg striding */}
        <g transform={`translate(18, 0) rotate(${-runCycle * 42})`}>
          <rect x="-18" y="-6" width="36" height="44" rx="14" fill={shortBlue} stroke={ink} strokeWidth="4.2" />
          <rect x="-12" y="34" width="24" height="38" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
          <ellipse cx="6" cy="76" rx="26" ry="12" fill={sandalRed} stroke={ink} strokeWidth="4" />
        </g>

        {/* Forward-leaning red t-shirt torso */}
        <g transform="translate(0, -18) rotate(12)">
          {/* Pumping left arm */}
          <g transform={`translate(-46, -68) rotate(${-runCycle * 52})`}>
            <rect x="-14" y="0" width="28" height="36" rx="12" fill={shirtShade} stroke={ink} strokeWidth="4" />
            <rect x="-11" y="30" width="22" height="36" rx="10" fill={skinShade} stroke={ink} strokeWidth="3.8" />
            <circle cx="0" cy="72" r="14" fill={skinShade} stroke={ink} strokeWidth="3.8" />
          </g>
          <path
            d="M-52,-86 C-58,-48 -56,-14 -48,14 C-18,22 18,22 48,14 C56,-14 58,-48 52,-86 C24,-98 -24,-98 -52,-86 Z"
            fill={shirtRed}
            stroke={ink}
            strokeWidth="4.8"
          />
          {/* Pumping right arm */}
          <g transform={`translate(46, -68) rotate(${runCycle * 52})`}>
            <rect x="-14" y="0" width="28" height="36" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4" />
            <rect x="-11" y="30" width="22" height="36" rx="10" fill={skin} stroke={ink} strokeWidth="3.8" />
            <circle cx="0" cy="72" r="14" fill={skin} stroke={ink} strokeWidth="3.8" />
          </g>

          {/* Joyful laughing head looking back/forward while sprinting! */}
          <g transform="translate(2, -148) rotate(-8)">
            <circle cx="-62" cy="8" r="15" fill={skin} stroke={ink} strokeWidth="4" />
            <circle cx="62" cy="8" r="15" fill={skin} stroke={ink} strokeWidth="4" />
            <ellipse cx="0" cy="0" rx="64" ry="60" fill={skin} stroke={ink} strokeWidth="4.8" />
            {/* Messy short black hair */}
            <path
              d="M-65,-8 C-68,-54 -36,-72 2,-72 C40,-72 68,-50 65,-8 C46,-28 24,-34 4,-26 C-16,-36 -42,-30 -65,-8 Z"
              fill={hairBlack}
              stroke={ink}
              strokeWidth="4.2"
            />
            <path d="M-2,-68 Q14,-92 26,-70" fill={hairBlack} stroke={ink} strokeWidth="3.8" />
            {/* Joyful laughing crescent eyes + huge excited grin! */}
            <path d="M-36,-6 Q-22,-22 -8,-6" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
            <path d="M12,-6 Q26,-22 40,-6" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
            <path d="M-24,18 Q2,12 28,18 Q24,46 2,46 Q-20,46 -24,18 Z" fill="#821626" stroke={ink} strokeWidth="4" />
            <rect x="-16" y="18" width="36" height="8" rx="2" fill="#ffffff" />
          </g>
        </g>
      </g>
    );
  }

  // ==================== HERO SEATED (OR JUMPING IN DELIGHT) 2D CARTOON CHOTU ====================
  return (
    <g transform={`translate(${x}, ${y + runBounceY}) scale(${scale})`}>
      {/* Soft Contact Shadow (hidden on sofa seat since shadow sits beneath cushion) */}
      {seatMode === 'sofa' && !isDelight ? (
        <ellipse cx="0" cy="40" rx="84" ry="18" fill="rgba(12, 45, 42, 0.32)" />
      ) : (
        <ellipse cx="0" cy={42 - runBounceY * 0.7} rx="126" ry="26" fill="rgba(78, 42, 16, 0.24)" />
      )}

      {isDelight ? (
        /* STANDING / JUMPING IN EXCITED DELIGHT ON DRAWING-ROOM RUG (SCENE 6 BEFORE SPRINTING!) */
        <g transform="translate(0, -32)">
          {[-24, 24].map((lx, i) => (
            <g key={i} transform={`translate(${lx}, 0)`}>
              <rect x="-20" y="-8" width="40" height="44" rx="14" fill={shortBlue} stroke={ink} strokeWidth="4.4" />
              <rect x="-13" y="32" width="26" height="36" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
              <ellipse cx="0" cy="72" rx="28" ry="12" fill={sandalRed} stroke={ink} strokeWidth="4" />
              <path d="M-16,66 Q0,54 16,66" fill="none" stroke="#9f1239" strokeWidth="5.5" strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : seatMode === 'sofa' ? (
        /* SEATED PLAYFULLY ON DRAWING-ROOM SOFA — BLUE HALF-PANT + DANGLING SWINGING LEGS IN RED SANDALS! */
        <g>
          {/* Blue half-pant hips & bent knees on sofa cushion */}
          <path
            d="M-66,-22 C-74,10 -66,44 -48,60 L-8,60 L0,40 L8,60 L48,60 C66,44 74,10 66,-22 Z"
            fill={shortBlue}
            stroke={ink}
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
          <path d="M-56,42 L-10,42 M10,42 L56,42" stroke={shortShade} strokeWidth="6" strokeLinecap="round" />

          {/* Left dangling boy leg gently swinging off sofa edge! */}
          <g transform={`translate(-30, 56) rotate(${Math.sin(t * 3.1) * 7})`}>
            <rect x="-14" y="0" width="28" height="62" rx="12" fill={skin} stroke={ink} strokeWidth="4.2" />
            <g transform="translate(0, 68)">
              <ellipse cx="0" cy="4" rx="27" ry="13" fill={sandalRed} stroke={ink} strokeWidth="4" />
              <path d="M-16,-2 Q0,-15 16,-2" fill="none" stroke="#9f1239" strokeWidth="6" strokeLinecap="round" />
            </g>
          </g>
          {/* Right dangling boy leg swinging opposite phase! */}
          <g transform={`translate(30, 56) rotate(${-Math.sin(t * 3.1) * 7})`}>
            <rect x="-14" y="0" width="28" height="62" rx="12" fill={skin} stroke={ink} strokeWidth="4.2" />
            <g transform="translate(0, 68)">
              <ellipse cx="0" cy="4" rx="27" ry="13" fill={sandalRed} stroke={ink} strokeWidth="4" />
              <path d="M-16,-2 Q0,-15 16,-2" fill="none" stroke="#9f1239" strokeWidth="6" strokeLinecap="round" />
            </g>
          </g>
        </g>
      ) : (
        /* SEATED CROSS-LEGGED IN BLUE HALF-PANT + BRIGHT RED SANDALS (mat fallback) */
        <g>
          <path
            d="M-86,18 C-110,-6 -90,-40 -42,-38 L42,-38 C90,-40 110,-6 86,18 C54,42 -54,42 -86,18 Z"
            fill={shortBlue}
            stroke={ink}
            strokeWidth="4.8"
          />
          <path d="M-80,14 C-46,34 46,34 80,14 C40,22 -40,22 -80,14 Z" fill={shortShade} opacity="0.65" />
          <ellipse cx="-26" cy="24" rx="46" ry="18" transform="rotate(8 -26 24)" fill={skin} stroke={ink} strokeWidth="4.2" />
          <ellipse cx="26" cy="24" rx="46" ry="18" transform="rotate(-8 26 24)" fill={skin} stroke={ink} strokeWidth="4.2" />
          <g transform="translate(-72, 24) rotate(-14)">
            <ellipse cx="0" cy="8" rx="26" ry="12" fill={sandalRed} stroke={ink} strokeWidth="4" />
            <path d="M-14,4 Q0,-10 14,4" fill="none" stroke="#9f1239" strokeWidth="5.5" strokeLinecap="round" />
          </g>
          <g transform="translate(72, 24) rotate(14)">
            <ellipse cx="0" cy="8" rx="26" ry="12" fill={sandalRed} stroke={ink} strokeWidth="4" />
            <path d="M-14,4 Q0,-10 14,4" fill="none" stroke="#9f1239" strokeWidth="5.5" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* ==================== UPPER BODY: BRIGHT RED T-SHIRT + ARMS + BIG NAT-BOLTU HEAD ==================== */}
      <g transform={`translate(0, ${(isDelight ? -68 : -36) + breatheY}) rotate(${isShy ? 6 : isWorried ? -3 : 0})`}>
        {/* BRIGHT RED T-SHIRT TORSO (লাল টি-শার্ট) */}
        <path
          d="M-60,-116 C-72,-76 -72,-22 -64,18 C-24,32 24,32 64,18 C72,-22 72,-76 60,-116 C26,-130 -26,-130 -60,-116 Z"
          fill={shirtRed}
          stroke={ink}
          strokeWidth="4.8"
          strokeLinejoin="round"
        />
        {/* T-shirt cel-shading on right side */}
        <path
          d="M34,-120 C56,-112 68,-72 64,16 C42,24 28,26 18,26 C38,-22 40,-76 34,-120 Z"
          fill={shirtShade}
          opacity="0.52"
        />
        {/* Crew-neck collar rim */}
        <path d="M-28,-120 Q0,-100 28,-120" fill="none" stroke="#991b1b" strokeWidth="7" strokeLinecap="round" />
        <path d="M-28,-120 Q0,-100 28,-120" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />

        {/* NECK */}
        <rect x="-18" y="-148" width="36" height="32" rx="10" fill={skinShade} stroke={ink} strokeWidth="4" />

        {/* ==================== EXPRESSIVE NAT BOLTU / GULTE MAMA STYLE CHOTU HEAD ==================== */}
        <g transform={`translate(0, -214) rotate(${headTilt} 0 40)`}>
          {/* Cute round cartoon ears */}
          <path
            d="M-74,0 C-94,-8 -98,22 -84,34 C-76,40 -68,36 -66,24 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="4.2"
          />
          <path
            d="M74,0 C94,-8 98,22 84,34 C76,40 68,36 66,24 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="4.2"
          />

          {/* Adorable Chubby Round 8-year-old Cartoon Face */}
          <path
            d="M-74,-22 C-74,-82 -40,-100 0,-100 C40,-100 74,-82 74,-22 C80,26 68,68 38,82 C16,92 -16,92 -38,82 C-68,68 -80,26 -74,-22 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="5"
          />
          {/* Warm golden afternoon cel-highlight on cheek/forehead */}
          <ellipse cx="-26" cy="24" rx="22" ry="15" fill={skinLight} opacity="0.48" />
          <path d="M46,-72 C74,-44 78,18 62,60 C54,32 54,-34 38,-68 Z" fill={skinShade} opacity="0.30" />

          {/* Soft Rosy Chubby Boy Cheeks (brighter + anime blush lines when shyly giggling in Scene 4!) */}
          <ellipse cx="-46" cy="24" rx="17" ry="11" fill="#f06868" opacity={isShy ? 0.56 : 0.28} />
          <ellipse cx="46" cy="24" rx="17" ry="11" fill="#f06868" opacity={isShy ? 0.56 : 0.28} />
          {isShy && (
            <g stroke="#d93848" strokeWidth="2.8" strokeLinecap="round" opacity="0.72">
              <line x1="-54" y1="20" x2="-48" y2="28" />
              <line x1="-44" y1="20" x2="-38" y2="28" />
              <line x1="38" y1="20" x2="44" y2="28" />
              <line x1="48" y1="20" x2="54" y2="28" />
            </g>
          )}

          {/* BIG SPARKLING EXPRESSIVE CARTOON EYES */}
          {[-29, 27].map((ex, idx) => (
            <g key={idx} transform={`translate(${ex}, -8)`}>
              {isShy || isDelight ? (
                /* Happy shy / delighted cartoon crescent eyes */
                <path d="M-20,6 Q0,-16 20,6" fill="none" stroke={ink} strokeWidth="5.2" strokeLinecap="round" />
              ) : isBlinking ? (
                <path d="M-19,2 Q0,10 19,2" fill="none" stroke={ink} strokeWidth="4.6" strokeLinecap="round" />
              ) : (
                <>
                  <ellipse cx="0" cy="0" rx="22" ry="26" fill="#ffffff" stroke={ink} strokeWidth="4.4" />
                  {/* Deep warm brown iris + glossy black pupil */}
                  <ellipse cx={pupilDx} cy={pupilDy} rx="13" ry="15.5" fill="#3a2010" />
                  <ellipse cx={pupilDx} cy={pupilDy} rx="7.5" ry="9" fill="#0d0908" />
                  {/* Dual bright anime/Bangla cartoon catchlights! */}
                  <circle cx={pupilDx - 5} cy={pupilDy - 6} r="5.2" fill="#ffffff" />
                  <circle cx={pupilDx + 5} cy={pupilDy + 5} r="2.4" fill="#ffffff" />
                </>
              )}
            </g>
          ))}

          {/* EXPRESSIVE CURVED BLACK EYEBROWS */}
          <path
            d={
              isWorried || isPout
                ? 'M-48,-36 Q-30,-42 -12,-50'
                : isDeadpan
                  ? 'M-48,-46 Q-28,-54 -10,-46'
                  : 'M-48,-42 Q-28,-54 -10,-44'
            }
            fill="none"
            stroke={hairBlack}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d={
              isWorried || isPout
                ? 'M10,-50 Q28,-42 46,-36'
                : isDeadpan
                  ? 'M8,-46 Q26,-54 46,-46'
                  : 'M8,-44 Q26,-54 46,-42'
            }
            fill="none"
            stroke={hairBlack}
            strokeWidth="6.5"
            strokeLinecap="round"
          />

          {/* CUTE CARTOON BUTTON NOSE */}
          <path
            d="M-3,8 C-14,16 -10,26 2,25 C8,25 11,21 9,16"
            fill={skinLight}
            stroke={ink}
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          {/* REAL AUDIO-DRIVEN LIP-SYNC CARTOON BOY MOUTH */}
          <g transform="translate(0, 44)">
            {isDelight || mouthOpen > 0.08 ? (
              <g>
                <path
                  d={`M${-22 - mouthOpen * 5},0 Q0,${-4} ${22 + mouthOpen * 5},0 Q${20 + mouthOpen * 4},${18 + jawDrop * 1.4} 0,${20 + jawDrop * 1.5} Q${-20 - mouthOpen * 4},${18 + jawDrop * 1.4} ${-22 - mouthOpen * 5},0 Z`}
                  fill="#821828"
                  stroke={ink}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <path
                  d={`M${-16 - mouthOpen * 2},2 L${16 + mouthOpen * 2},2 L${13 + mouthOpen * 2},10 L${-13 - mouthOpen * 2},10 Z`}
                  fill="#ffffff"
                />
                <ellipse cx="0" cy={13 + jawDrop * 0.72} rx={11 + mouthOpen * 3} ry={5.5 + jawDrop * 0.25} fill="#ee6c7c" />
              </g>
            ) : isWorried || isPout ? (
              <path d="M-18,12 Q0,-4 18,12" fill="none" stroke={ink} strokeWidth="4.4" strokeLinecap="round" />
            ) : isDeadpan ? (
              <path d="M-16,4 Q0,11 16,4" fill="none" stroke={ink} strokeWidth="4.2" strokeLinecap="round" />
            ) : (
              <path d="M-22,2 Q0,20 22,2" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
            )}
          </g>

          {/* ICONIC NAT BOLTU / BANGLA CARTOON SHORT MESSY BLACK HAIR WITH SHINE */}
          <path
            d="M-76,-24 C-82,-78 -44,-112 2,-112 C48,-112 82,-78 76,-24 C66,-44 52,-54 36,-44 C26,-60 4,-62 -12,-46 C-26,-62 -52,-56 -62,-38 C-68,-34 -72,-28 -76,-24 Z"
            fill={hairBlack}
            stroke={ink}
            strokeWidth="4.6"
            strokeLinejoin="round"
          />
          {/* Playful top cowlick tuft */}
          <path
            d="M-6,-106 C0,-134 22,-136 28,-112 C18,-114 8,-106 -6,-106 Z"
            fill={hairBlack}
            stroke={ink}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Crisp cartoon hair gloss highlights */}
          <path d="M-42,-82 Q-18,-96 8,-86" fill="none" stroke="#474246" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
          <path d="M22,-84 Q42,-78 52,-64" fill="none" stroke="#474246" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
        </g>

        {/* ==================== ARTICULATED ARMS, FINGER COUNTING, BOOK & KATTY HUG ==================== */}
        {isDelight ? (
          /* Arms flung up & wide open in triumph! */
          <>
            <g transform="translate(-54, -92) rotate(148)">
              <rect x="-15" y="0" width="30" height="40" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="34" width="24" height="44" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
              <circle cx="0" cy="84" r="16" fill={skin} stroke={ink} strokeWidth="4" />
            </g>
            <g transform="translate(54, -92) rotate(-148)">
              <rect x="-15" y="0" width="30" height="40" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="34" width="24" height="44" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
              <circle cx="0" cy="84" r="16" fill={skin} stroke={ink} strokeWidth="4" />
            </g>
          </>
        ) : isCounting ? (
          /* EXPRESSIVE FINGER COUNTING HANDS (Scenes 2 & 4!) */
          <>
            {/* Left arm lifted up holding open counting fingers! */}
            <g transform={`translate(-56, -86) rotate(${58 + Math.sin(t * 6.5) * 8})`}>
              <rect x="-15" y="0" width="30" height="38" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <g transform="translate(0, 36) rotate(48)">
                <rect x="-12" y="0" width="24" height="44" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
                <g transform="translate(0, 52)">
                  <ellipse cx="0" cy="0" rx="18" ry="15" fill={skin} stroke={ink} strokeWidth="3.8" />
                  {Array.from({ length: Math.min(5, Math.max(1, fingerCount)) }).map((_, fi) => {
                    const fx = -14 + fi * 7.2;
                    return (
                      <ellipse
                        key={fi}
                        cx={fx}
                        cy={16}
                        rx="4.6"
                        ry="12"
                        fill={skin}
                        stroke={ink}
                        strokeWidth="3"
                      />
                    );
                  })}
                </g>
              </g>
            </g>
            {/* Right arm pointing/tapping fingers while counting! */}
            <g transform={`translate(56, -86) rotate(${-52 - Math.sin(t * 6.5) * 8})`}>
              <rect x="-15" y="0" width="30" height="38" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <g transform="translate(0, 36) rotate(-42)">
                <rect x="-12" y="0" width="24" height="44" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
                <ellipse cx="0" cy="52" rx="17" ry="15" fill={skin} stroke={ink} strokeWidth="3.8" />
                {fingerCount > 5 &&
                  Array.from({ length: Math.min(2, fingerCount - 5) }).map((_, fi) => (
                    <ellipse key={fi} cx={-6 + fi * 12} cy={68} rx="5" ry="12" fill={skin} stroke={ink} strokeWidth="3" />
                  ))}
              </g>
            </g>
          </>
        ) : isWorried ? (
          /* PROTECTIVE KITTEN-HUGGING ARMS (Scene 3 — Katty renders cleanly right inside these arms!) */
          <>
            <g transform="translate(-58, -86) rotate(26)">
              <rect x="-15" y="0" width="30" height="40" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="34" width="24" height="42" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
              <ellipse cx="6" cy="80" rx="17" ry="14" fill={skin} stroke={ink} strokeWidth="3.8" />
            </g>
            <g transform="translate(58, -86) rotate(-26)">
              <rect x="-15" y="0" width="30" height="40" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="34" width="24" height="42" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
              <ellipse cx="-6" cy="80" rx="17" ry="14" fill={skin} stroke={ink} strokeWidth="3.8" />
            </g>
          </>
        ) : isShy ? (
          /* SHY GIGGLING POSE (hand tucked cutely near chin!) */
          <>
            <g transform="translate(-56, -86) rotate(22)">
              <rect x="-15" y="0" width="30" height="40" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="34" width="24" height="42" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
              <ellipse cx="4" cy="80" rx="16" ry="14" fill={skin} stroke={ink} strokeWidth="3.8" />
            </g>
            <g transform="translate(54, -86) rotate(-118)">
              <rect x="-15" y="0" width="30" height="38" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="32" width="24" height="42" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
              <ellipse cx="0" cy="78" rx="16" ry="14" fill={skin} stroke={ink} strokeWidth="3.8" />
            </g>
          </>
        ) : (
          /* DEFAULT HOLDING COLORFUL SCHOOL BOOK (NO TEXT ON BOOK!) */
          <>
            <g transform="translate(-58, -88) rotate(18)">
              <rect x="-15" y="0" width="30" height="42" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="36" width="24" height="40" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
            </g>
            <g transform="translate(58, -88) rotate(-18)">
              <rect x="-15" y="0" width="30" height="42" rx="12" fill={shirtRed} stroke={ink} strokeWidth="4.2" />
              <rect x="-12" y="36" width="24" height="40" rx="10" fill={skin} stroke={ink} strokeWidth="4" />
            </g>
          </>
        )}

        {/* COLORFUL ILLUSTRATED SCHOOL BOOK (ZERO TEXT!) */}
        {holdingBook && !isWorried && !isDelight && (
          <g transform={`translate(0, ${isCounting ? 16 : -14}) rotate(${Math.sin(t * 2.2) * 2})`}>
            {/* Book cover */}
            <rect x="-64" y="-36" width="128" height="82" rx="8" fill="#f59e0b" stroke={ink} strokeWidth="4.4" />
            {/* Open cream paper pages */}
            <rect x="-56" y="-29" width="112" height="68" rx="4" fill="#fffdf4" stroke="#d97706" strokeWidth="2.5" />
            <line x1="0" y1="-29" x2="0" y2="39" stroke="#cbd5e1" strokeWidth="3" />
            {/* Simple abstract picture shapes (NO letters/text!) */}
            <circle cx="-28" cy="-4" r="14" fill="#38bdf8" />
            <path d="M-44,24 L-26,6 L-10,24 Z" fill="#4ade80" />
            <rect x="14" y="-14" width="32" height="10" rx="4" fill="#cbd5e1" />
            <rect x="14" y="4" width="24" height="10" rx="4" fill="#cbd5e1" />
            <rect x="14" y="20" width="30" height="8" rx="4" fill="#e2e8f0" />
            {/* Little cartoon thumbs gripping book sides */}
            {!isCounting && !isShy && (
              <>
                <ellipse cx="-62" cy="8" rx="15" ry="12" fill={skin} stroke={ink} strokeWidth="3.8" />
                <ellipse cx="62" cy="8" rx="15" ry="12" fill={skin} stroke={ink} strokeWidth="3.8" />
              </>
            )}
          </g>
        )}
      </g>
    </g>
  );
};
