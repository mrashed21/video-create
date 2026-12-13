import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export interface BanglaVillageBg2DProps {
  /** Subtle horizontal camera pan offset (-1..+1) for lush 2D depth parallax */
  parallaxX?: number;
  /** Emphasize warm glowing cartoon TV inside doorway (Scene 1 & Scene 6) */
  tvBright?: boolean;
  /** Dramatic warm shock tint in Scene 5 */
  shockTint?: number;
}

/**
 * Rich, painterly 2D Bangla TV Cartoon background (Gopal Bhar / Nat Boltu / Gulte Mama style):
 * Golden afternoon sky, distant green Bengal paddy fields & palm trees, corrugated tin-roof house,
 * open doorway revealing old black CRT TV, woven bamboo fence, swaying banana trees with bananas & mocha,
 * swept earthen courtyard, wooden chouki with kantha, clay pitcher, and crimson-bordered woven reed mat.
 */
export const BanglaVillageBg2D: React.FC<BanglaVillageBg2DProps> = ({
  parallaxX = 0,
  tvBright = false,
  shockTint = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gentle breeze & ambient life
  const leafSway1 = Math.sin(t * 1.45) * 3.2;
  const leafSway2 = Math.sin(t * 1.3 + 1.4) * 3.6;
  const cloudDrift = (t * 8) % 140;
  const birdX = ((t * 36) % 1320) - 120;
  const birdFlap = Math.sin(t * 9.5) * 7;
  const tvPulse = 0.88 + Math.sin(t * 9.0) * 0.08 + Math.cos(t * 15.0) * 0.04;

  const skyShift = parallaxX * -14;
  const farShift = parallaxX * -26;
  const midShift = parallaxX * -42;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, display: 'block' }}
    >
      <defs>
        {/* Golden Afternoon Rural Bengal Sky */}
        <linearGradient id="skyGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3c7fc4" />
          <stop offset="28%" stopColor="#77add9" />
          <stop offset="56%" stopColor="#f7c77e" />
          <stop offset="82%" stopColor="#ffdf9c" />
          <stop offset="100%" stopColor="#ffebba" />
        </linearGradient>

        {/* Warm Sun Glow */}
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe0" stopOpacity="1" />
          <stop offset="32%" stopColor="#ffe18c" stopOpacity="0.82" />
          <stop offset="70%" stopColor="#ffb354" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffb354" stopOpacity="0" />
        </radialGradient>

        {/* Swept Earthen Village Courtyard */}
        <linearGradient id="courtyardEarth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5bb82" />
          <stop offset="36%" stopColor="#d8a567" />
          <stop offset="75%" stopColor="#c58c4f" />
          <stop offset="100%" stopColor="#aa723c" />
        </linearGradient>

        {/* Distant Paddy Field */}
        <linearGradient id="paddyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#88ba52" />
          <stop offset="100%" stopColor="#5d9435" />
        </linearGradient>

        {/* House Plaster Wall */}
        <linearGradient id="houseWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8e3bc" />
          <stop offset="72%" stopColor="#e8c891" />
          <stop offset="100%" stopColor="#d1a86d" />
        </linearGradient>

        {/* Corrugated Tin Roof Gradient */}
        <linearGradient id="tinRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b5c6d4" />
          <stop offset="45%" stopColor="#94a8b8" />
          <stop offset="100%" stopColor="#6f8292" />
        </linearGradient>

        {/* Tin Roof Corrugation Stripe Pattern */}
        <pattern id="tinRibs" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="none" />
          <rect x="0" y="0" width="9" height="22" fill="rgba(255,244,218,0.28)" />
          <rect x="11" y="0" width="5" height="22" fill="rgba(42,52,64,0.26)" />
        </pattern>

        {/* Woven Bamboo Fence Criss-Cross Pattern */}
        <pattern id="bambooWeave" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#b48648" />
          <path d="M-4,14 L14,-4 M10,32 L32,10" stroke="#dfb973" strokeWidth="7" />
          <path d="M-4,14 L14,32 M10,-4 L32,18" stroke="#c89a56" strokeWidth="6" />
          <path d="M-4,14 L14,-4 M10,32 L32,10" stroke="#7c5627" strokeWidth="1.2" opacity="0.55" />
        </pattern>

        {/* Traditional Woven Reed Mat (মাদুর) Pattern */}
        <pattern id="madurWeave" width="20" height="12" patternUnits="userSpaceOnUse">
          <rect width="20" height="12" fill="#f0cf88" />
          <line x1="0" y1="3" x2="20" y2="3" stroke="#dfb562" strokeWidth="2.5" />
          <line x1="0" y1="9" x2="20" y2="9" stroke="#f7dca0" strokeWidth="2" />
          <line x1="10" y1="0" x2="10" y2="12" stroke="rgba(160,104,38,0.22)" strokeWidth="1.5" />
        </pattern>

        {/* Banana Leaf Shaded Gradient */}
        <linearGradient id="bananaLeafGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6dbf3c" />
          <stop offset="55%" stopColor="#46962b" />
          <stop offset="100%" stopColor="#2e6f1e" />
        </linearGradient>

        {/* Soft Volumetric Golden Sunbeam */}
        <linearGradient id="sunBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe599" stopOpacity="0.26" />
          <stop offset="65%" stopColor="#ffcf70" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#ffcf70" stopOpacity="0" />
        </linearGradient>

        {/* Glowing Old CRT TV Screen */}
        <radialGradient id="tvScreenGlow" cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor="#e0f7ff" />
          <stop offset="55%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#38bdf8" />
        </radialGradient>

        {/* Soft Ground Contact Shadow */}
        <radialGradient id="matShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#5e3614" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#5e3614" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ==================== LAYER 1: GOLDEN AFTERNOON SKY ==================== */}
      <rect x="0" y="0" width="1080" height="1040" fill="url(#skyGold)" />

      {/* Warm Low Afternoon Sun & Soft Halo */}
      <g transform={`translate(${skyShift}, 0)`}>
        <circle cx="195" cy="430" r="240" fill="url(#sunGlow)" />
        <circle cx="195" cy="430" r="68" fill="#fff8d6" opacity="0.92" />

        {/* Painted Cartoon Fluffy Golden Clouds */}
        <g transform={`translate(${cloudDrift - 40}, 0)`} opacity="0.88">
          <path
            d="M70,350 C70,312 118,288 156,304 C178,266 244,264 274,296 C318,290 356,318 352,354 Z"
            fill="#fff3d6"
            stroke="#e8ba78"
            strokeWidth="2.5"
          />
          <path
            d="M590,295 C590,256 645,232 690,252 C718,214 790,210 822,248 C876,240 924,274 918,308 Z"
            fill="#fff5de"
            stroke="#e8ba78"
            strokeWidth="2.5"
          />
          <path
            d="M840,425 C840,398 880,382 912,394 C934,368 986,368 1008,392 C1045,388 1075,410 1070,432 Z"
            fill="#ffebd0"
          />
        </g>

        {/* Distant Silhouetted Village Birds Gliding Home at Dusk */}
        <g transform={`translate(${birdX}, 355)`} fill="none" stroke="#6b4b32" strokeWidth="3.5" strokeLinecap="round">
          <path d={`M0,0 Q12,${-12 + birdFlap} 24,0 Q36,${-12 + birdFlap} 48,0`} />
          <path d={`M64,-22 Q74,${-31 - birdFlap * 0.8} 84,-22 Q94,${-31 - birdFlap * 0.8} 104,-22`} />
          <path d={`M36,24 Q44,${17 + birdFlap * 0.7} 52,24 Q60,${17 + birdFlap * 0.7} 68,24`} />
        </g>
      </g>

      {/* ==================== LAYER 2: DISTANT GREEN BENGAL TREELINE & PADDY FIELDS ==================== */}
      <g transform={`translate(${farShift}, 0)`}>
        {/* Distant Soft Mango & Banyan Village Horizon */}
        <path
          d="M-60,720 Q40,615 160,645 Q260,575 385,630 Q490,575 615,635 Q730,585 860,640 Q985,595 1140,665 L1140,860 L-60,860 Z"
          fill="#629848"
        />
        <path
          d="M-60,745 Q90,655 215,695 Q340,635 465,685 Q600,640 735,690 Q875,638 1015,695 L1140,725 L1140,870 L-60,870 Z"
          fill="#4f8539"
        />

        {/* Iconic Bengal Palm Tree (তালগাছ) Silhouettes */}
        {[
          { x: 105, y: 465, s: 0.92 },
          { x: 965, y: 490, s: 0.85 },
        ].map((p, idx) => (
          <g key={idx} transform={`translate(${p.x}, ${p.y}) scale(${p.s})`}>
            <path d="M0,260 Q-12,135 6,0" stroke="#5c422c" strokeWidth="14" strokeLinecap="round" fill="none" />
            <g transform="translate(6, 0)" fill="#437431">
              <path d="M0,0 Q-55,-26 -88,12 Q-42,6 0,6 Z" />
              <path d="M0,0 Q-38,-56 -66,-36 Q-26,-16 0,2 Z" />
              <path d="M0,0 Q12,-64 52,-46 Q20,-20 2,2 Z" />
              <path d="M0,0 Q58,-30 92,10 Q42,6 0,6 Z" />
              <path d="M0,2 Q42,14 68,48 Q26,28 0,8 Z" />
              <path d="M0,2 Q-42,16 -66,48 Q-24,26 0,8 Z" />
            </g>
          </g>
        ))}

        {/* Golden-Lit Green Paddy Field Band */}
        <rect x="-60" y="775" width="1200" height="175" fill="url(#paddyGrad)" />
        {/* Soft sunlit paddy streaks */}
        <path d="M-40,820 Q280,802 560,822 T1140,814" stroke="#a6d468" strokeWidth="6" fill="none" opacity="0.5" />
        <path d="M-40,858 Q310,842 620,860 T1140,852" stroke="#96c959" strokeWidth="5" fill="none" opacity="0.45" />
      </g>

      {/* ==================== LAYER 3: VILLAGE COURTYARD GROUND ==================== */}
      <rect x="0" y="925" width="1080" height="995" fill="url(#courtyardEarth)" />
      {/* Subtle swept broom arcs on traditional Bangla mud courtyard */}
      <g stroke="rgba(145, 92, 38, 0.16)" strokeWidth="4" fill="none">
        <path d="M40,1260 Q320,1220 560,1265 T1040,1255" />
        <path d="M-20,1380 Q280,1345 580,1390 T1100,1370" />
        <path d="M60,1640 Q380,1605 690,1645 T1060,1628" />
        <path d="M20,1780 Q340,1745 680,1785 T1070,1770" />
      </g>

      {/* ==================== LAYER 4: BAMBOO FENCE + TIN-ROOF HOUSE + OLD BLACK TV ==================== */}
      <g transform={`translate(${midShift}, 0)`}>
        {/* WOVEN BAMBOO FENCE (বাঁশের বেড়া) LEFT & RIGHT */}
        {/* Left fence */}
        <g>
          <rect x="-55" y="788" width="295" height="220" fill="url(#bambooWeave)" stroke="#4f3318" strokeWidth="4" />
          <rect x="-55" y="786" width="295" height="18" rx="6" fill="#d9b26a" stroke="#4f3318" strokeWidth="3.5" />
          <rect x="-55" y="920" width="295" height="14" rx="5" fill="#c99e56" stroke="#4f3318" strokeWidth="3" />
          {[15, 115, 215].map((bx, i) => (
            <g key={i}>
              <rect x={bx} y="766" width="22" height="252" rx="9" fill="#d7af64" stroke="#4f3318" strokeWidth="3.5" />
              <line x1={bx} y1="835" x2={bx + 22} y2="835" stroke="#6b441f" strokeWidth="3" />
              <line x1={bx} y1="910" x2={bx + 22} y2="910" stroke="#6b441f" strokeWidth="3" />
            </g>
          ))}
        </g>

        {/* Right fence */}
        <g>
          <rect x="855" y="788" width="290" height="220" fill="url(#bambooWeave)" stroke="#4f3318" strokeWidth="4" />
          <rect x="855" y="786" width="290" height="18" rx="6" fill="#d9b26a" stroke="#4f3318" strokeWidth="3.5" />
          <rect x="855" y="920" width="290" height="14" rx="5" fill="#c99e56" stroke="#4f3318" strokeWidth="3" />
          {[882, 982, 1072].map((bx, i) => (
            <g key={i}>
              <rect x={bx} y="766" width="22" height="252" rx="9" fill="#d7af64" stroke="#4f3318" strokeWidth="3.5" />
              <line x1={bx} y1="835" x2={bx + 22} y2="835" stroke="#6b441f" strokeWidth="3" />
              <line x1={bx} y1="910" x2={bx + 22} y2="910" stroke="#6b441f" strokeWidth="3" />
            </g>
          ))}
        </g>

        {/* BANGLADESHI TIN-ROOF VILLAGE HOUSE (টিনের ঘর) */}
        <g>
          {/* House drop shadow on courtyard */}
          <polygon points="155,1095 945,1095 995,1148 110,1148" fill="rgba(92,52,20,0.22)" />

          {/* Raised mud/brick house plinth (ভিটা) */}
          <rect x="165" y="1012" width="765" height="84" rx="8" fill="#c38b54" stroke="#4a2c14" strokeWidth="4" />
          <rect x="165" y="1012" width="765" height="18" fill="#dba46b" />
          {/* Front entrance step */}
          <rect x="572" y="1066" width="228" height="44" rx="6" fill="#b47a44" stroke="#4a2c14" strokeWidth="4" />
          <rect x="576" y="1068" width="220" height="12" fill="#d3985e" />

          {/* Main village house facade wall */}
          <rect x="195" y="695" width="705" height="320" fill="url(#houseWall)" stroke="#4a2c14" strokeWidth="4.5" />
          {/* Warm roof-eave shadow band under roof */}
          <rect x="197" y="697" width="701" height="48" fill="rgba(85, 50, 22, 0.24)" />

          {/* Rustic Village Window with Turquoise Shutters (left side of house) */}
          <g transform="translate(262, 768)">
            {/* Dark interior window recess */}
            <rect x="0" y="0" width="154" height="142" rx="6" fill="#3a251c" stroke="#4a2c14" strokeWidth="4.5" />
            {/* Vertical iron bars */}
            {[38, 77, 116].map((x) => (
              <line key={x} x1={x} y1="4" x2={x} y2="138" stroke="#2c3540" strokeWidth="5" />
            ))}
            {/* Open painted turquoise wooden shutters */}
            <polygon points="0,0 -52,14 -52,154 0,142" fill="#2d8885" stroke="#274746" strokeWidth="4" />
            <line x1="-42" y1="54" x2="-10" y2="48" stroke="#1e5e5c" strokeWidth="3.5" />
            <line x1="-42" y1="102" x2="-10" y2="96" stroke="#1e5e5c" strokeWidth="3.5" />

            <polygon points="154,0 206,14 206,154 154,142" fill="#2d8885" stroke="#274746" strokeWidth="4" />
            <line x1="164" y1="48" x2="196" y2="54" stroke="#1e5e5c" strokeWidth="3.5" />
            <line x1="164" y1="96" x2="196" y2="102" stroke="#1e5e5c" strokeWidth="3.5" />
            {/* Window sill */}
            <rect x="-12" y="138" width="178" height="16" rx="4" fill="#82502a" stroke="#4a2c14" strokeWidth="3.5" />
          </g>

          {/* OPEN WOODEN DOORWAY + COZY ROOM + OLD BLACK CRT TELEVISION INSIDE */}
          <g transform="translate(592, 738)">
            {/* Dim cozy interior room */}
            <rect x="0" y="0" width="188" height="276" fill="#2c1d16" stroke="#4a2c14" strokeWidth="5" />
            {/* Interior back wall & warm floor perspective */}
            <rect x="10" y="10" width="168" height="202" fill="#3f2b20" />
            <polygon points="0,276 188,276 178,212 10,212" fill="#5e412e" />

            {/* Soft TV ambient glow halo inside room */}
            <ellipse
              cx="104"
              cy="142"
              rx={tvBright ? 105 : 74}
              ry={tvBright ? 92 : 65}
              fill="#7dd3fc"
              opacity={(tvBright ? 0.34 : 0.17) * tvPulse}
            />

            {/* Wooden TV Table */}
            <rect x="44" y="182" width="114" height="12" rx="3" fill="#7d4a26" stroke="#2e180b" strokeWidth="3" />
            <rect x="52" y="194" width="10" height="42" fill="#63381b" stroke="#2e180b" strokeWidth="2.5" />
            <rect x="140" y="194" width="10" height="42" fill="#63381b" stroke="#2e180b" strokeWidth="2.5" />

            {/* OLD BLACK BOX CRT TV (পুরোনো কালো টিভি) */}
            <g transform="translate(52, 102)">
              {/* Rabbit-ear V-antennas */}
              <line x1="46" y1="2" x2="18" y2="-44" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
              <line x1="52" y1="2" x2="82" y2="-44" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
              <circle cx="18" cy="-44" r="4" fill="#e2e8f0" />
              <circle cx="82" cy="-44" r="4" fill="#e2e8f0" />
              {/* Black CRT cabinet */}
              <rect x="0" y="0" width="98" height="80" rx="10" fill="#20252d" stroke="#0d1014" strokeWidth="4" />
              {/* Glowing rounded CRT screen */}
              <rect
                x="10"
                y="10"
                width="62"
                height="58"
                rx="8"
                fill="url(#tvScreenGlow)"
                opacity={tvPulse}
                stroke="#0f172a"
                strokeWidth="3"
              />
              {/* Tiny colorful cartoon animation shapes on TV screen */}
              <circle cx="32" cy="36" r="10" fill="#fde047" opacity="0.95" />
              <rect x="44" y="42" width="20" height="14" rx="3" fill="#fb7185" opacity="0.9" />
              <path d="M16,20 Q28,15 38,20" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
              {/* Classic rotary tuning dials + speaker grill */}
              <circle cx="84" cy="24" r="6" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
              <circle cx="84" cy="42" r="6" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
              <line x1="78" y1="56" x2="90" y2="56" stroke="#64748b" strokeWidth="2.5" />
              <line x1="78" y1="63" x2="90" y2="63" stroke="#64748b" strokeWidth="2.5" />
            </g>

            {/* Open Wooden Door Leaf swung inward on left */}
            <polygon points="0,0 38,22 38,256 0,276" fill="#8c542b" stroke="#452610" strokeWidth="4" />
            <rect x="8" y="42" width="22" height="82" rx="3" fill="#734220" />
            <rect x="8" y="144" width="22" height="82" rx="3" fill="#734220" />

            {/* Thick Wooden Door Frame */}
            <rect x="-12" y="-12" width="212" height="18" rx="4" fill="#734321" stroke="#3c200d" strokeWidth="4" />
            <rect x="-12" y="4" width="16" height="274" fill="#734321" stroke="#3c200d" strokeWidth="4" />
            <rect x="184" y="4" width="16" height="274" fill="#734321" stroke="#3c200d" strokeWidth="4" />
          </g>

          {/* Veranda Wooden Pillars & Top Beam */}
          <rect x="155" y="676" width="785" height="26" rx="5" fill="#704120" stroke="#3b200d" strokeWidth="4" />
          {[184, 526, 898].map((px, i) => (
            <rect key={i} x={px} y="698" width="24" height="316" rx="4" fill="#7c4925" stroke="#3b200d" strokeWidth="4" />
          ))}

          {/* CORRUGATED PITCHED TIN ROOF (টিনের চাল — classic Bangla rural trapezoid!) */}
          <polygon
            points="210,515 885,515 995,686 100,686"
            fill="url(#tinRoof)"
            stroke="#36414c"
            strokeWidth="5"
          />
          <polygon points="210,515 885,515 995,686 100,686" fill="url(#tinRibs)" />
          {/* Warm sunlight gleam along roof ridge */}
          <rect x="202" y="502" width="690" height="20" rx="8" fill="#cbd7e2" stroke="#36414c" strokeWidth="4" />
          <line x1="215" y1="509" x2="880" y2="509" stroke="#fff4d6" strokeWidth="4" opacity="0.7" />
          {/* Scalloped decorative village roof fascia edge */}
          <line x1="100" y1="684" x2="995" y2="684" stroke="#475569" strokeWidth="6" />

          {/* Rustic Clay Water Pitcher (মাটির কলসি) on Right Veranda (clean silhouette, zero tangent behind Dadu's head!) */}
          <g transform="translate(812, 942)">
            <ellipse cx="36" cy="76" rx="34" ry="10" fill="rgba(72,38,16,0.28)" />
            <ellipse cx="36" cy="48" rx="33" ry="30" fill="#c45c38" stroke="#4d2010" strokeWidth="4" />
            <ellipse cx="26" cy="40" rx="10" ry="14" fill="#df7b54" opacity="0.65" />
            <path d="M22,20 L50,20 L46,6 L26,6 Z" fill="#b34d2b" stroke="#4d2010" strokeWidth="3.5" />
            <ellipse cx="36" cy="6" rx="16" ry="5" fill="#d96c45" stroke="#4d2010" strokeWidth="3.5" />
          </g>
        </g>

        {/* WOODEN CHOUKI WITH FOLDED KANTHA (কাঠের চৌকি) ON FAR LEFT COURTYARD */}
        <g transform="translate(-45, 1022)">
          <ellipse cx="115" cy="145" rx="108" ry="18" fill="rgba(75,42,16,0.25)" />
          <rect x="20" y="72" width="16" height="72" rx="4" fill="#6b3e1e" stroke="#361d0c" strokeWidth="3.5" />
          <rect x="184" y="72" width="16" height="72" rx="4" fill="#6b3e1e" stroke="#361d0c" strokeWidth="3.5" />
          <polygon points="8,74 205,74 232,48 36,48" fill="#9c6134" stroke="#3b200d" strokeWidth="4" />
          <rect x="8" y="72" width="197" height="16" rx="3" fill="#7d4a25" stroke="#3b200d" strokeWidth="3.5" />
          {/* Folded colorful rural kantha */}
          <rect x="44" y="28" width="96" height="30" rx="8" fill="#d9534f" stroke="#4f1c1a" strokeWidth="3.5" />
          <line x1="52" y1="43" x2="132" y2="43" stroke="#fde047" strokeWidth="3" strokeDasharray="8 6" />
        </g>

        {/* HERO BANANA TREE LEFT (কলাগাছ — classic lush Gopal Bhar foreground-framing foliage!) */}
        <g transform="translate(22, 625)">
          {/* Thick green banana pseudostem trunk */}
          <path
            d="M22,520 C24,360 32,200 44,45 L88,45 C82,205 84,365 98,520 Z"
            fill="#5d9438"
            stroke="#274716"
            strokeWidth="4.5"
          />
          <path d="M46,60 C42,210 38,360 40,515" stroke="#85bf52" strokeWidth="10" opacity="0.55" fill="none" />
          {/* Hanging green bananas + maroon banana blossom (মোচা) */}
          <g transform="translate(88, 128) rotate(-8)">
            <path d="M0,0 Q20,25 18,86" stroke="#3c6b22" strokeWidth="6" fill="none" />
            {[0, 1, 2].map((row) => (
              <g key={row} transform={`translate(${row * 4}, ${18 + row * 22})`}>
                <ellipse cx="-8" cy="0" rx="8" ry="18" transform="rotate(24 -8 0)" fill="#8bc34a" stroke="#2d5218" strokeWidth="3" />
                <ellipse cx="8" cy="2" rx="8" ry="18" transform="rotate(6 8 2)" fill="#7cb342" stroke="#2d5218" strokeWidth="3" />
                <ellipse cx="22" cy="4" rx="8" ry="18" transform="rotate(-14 22 4)" fill="#6ea335" stroke="#2d5218" strokeWidth="3" />
              </g>
            ))}
            {/* Maroon banana flower (মোচা) */}
            <path d="M6,92 Q18,142 30,92 Q18,80 6,92 Z" fill="#7d1f3a" stroke="#3b0c19" strokeWidth="3.5" />
          </g>
          {/* Swaying Lush Banana Fronds */}
          <g transform={`translate(62, 55) rotate(${leafSway1})`}>
            {/* Far-right arching frond */}
            <path
              d="M0,0 C85,-88 225,-98 335,-24 C265,6 185,12 105,-8 C68,2 30,8 0,0 Z"
              fill="url(#bananaLeafGrad)"
              stroke="#204a14"
              strokeWidth="4.5"
            />
            <path d="M4,-2 C100,-62 215,-64 316,-22" stroke="#a2de62" strokeWidth="4" fill="none" />
            {/* Upper-right frond */}
            <path
              d="M0,0 C45,-120 155,-175 268,-135 C215,-74 135,-42 52,-18 Z"
              fill="url(#bananaLeafGrad)"
              stroke="#204a14"
              strokeWidth="4.5"
            />
            <path d="M4,-4 C75,-95 162,-130 250,-128" stroke="#a2de62" strokeWidth="4" fill="none" />
            {/* Upper-left canopy frond */}
            <path
              d="M0,0 C-55,-118 -148,-155 -230,-96 C-165,-42 -82,-16 0,0 Z"
              fill="url(#bananaLeafGrad)"
              stroke="#204a14"
              strokeWidth="4.5"
            />
            {/* Lower-left drooping frond */}
            <path
              d="M0,0 C-75,-45 -160,-18 -210,58 C-135,54 -62,36 0,0 Z"
              fill="#3d8225"
              stroke="#204a14"
              strokeWidth="4.5"
            />
          </g>
        </g>

        {/* HERO BANANA TREE RIGHT (framing right edge cleanly!) */}
        <g transform="translate(998, 650)">
          <path
            d="M0,470 C8,320 14,180 22,40 L68,40 C66,185 72,330 82,470 Z"
            fill="#568c32"
            stroke="#274716"
            strokeWidth="4.5"
          />
          <g transform={`translate(32, 48) rotate(${leafSway2})`}>
            <path
              d="M0,0 C-88,-82 -215,-86 -312,-10 C-238,16 -156,14 -78,-6 Z"
              fill="url(#bananaLeafGrad)"
              stroke="#204a14"
              strokeWidth="4.5"
            />
            <path d="M-4,-2 C-92,-56 -195,-58 -292,-12" stroke="#a2de62" strokeWidth="4" fill="none" />
            <path
              d="M0,0 C-45,-120 -150,-165 -248,-122 C-192,-62 -118,-34 -36,-14 Z"
              fill="url(#bananaLeafGrad)"
              stroke="#204a14"
              strokeWidth="4.5"
            />
            <path d="M-4,-4 C-72,-92 -154,-122 -232,-116" stroke="#a2de62" strokeWidth="4" fill="none" />
          </g>
        </g>

        {/* Lush Little Grass Tufts Along Fence & Plinth Base */}
        {[140, 290, 480, 860, 960].map((gx, i) => (
          <path
            key={i}
            d={`M${gx},1100 Q${gx - 12},1072 ${gx - 22},1080 Q${gx - 6},1092 ${gx - 4},1100 Q${gx + 2},1066 ${gx + 10},1070 Q${gx + 8},1090 ${gx + 10},1100 Q${gx + 24},1076 ${gx + 30},1084 Q${gx + 18},1095 ${gx + 18},1100 Z`}
            fill="#4d8f2f"
            stroke="#254c14"
            strokeWidth="2.5"
          />
        ))}
      </g>

      {/* ==================== LAYER 5: FOREGROUND WOVEN REED MAT (মাদুর) ==================== */}
      <g>
        {/* Soft warm shadow under mat */}
        <ellipse cx="540" cy="1518" rx="488" ry="152" fill="url(#matShadow)" />
        {/* Trapezoidal perspective woven madur mat */}
        <polygon
          points="126,1338 954,1338 1038,1620 42,1620"
          fill="url(#madurWeave)"
          stroke="#6b4218"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Traditional Crimson & Emerald Decorative Borders on Mat */}
        <polygon points="116,1362 964,1362 972,1384 108,1384" fill="#c2332a" opacity="0.92" />
        <polygon points="113,1354 967,1354 969,1360 111,1360" fill="#1e7552" />
        <polygon points="56,1566 1024,1566 1032,1594 48,1594" fill="#c2332a" opacity="0.92" />
        <polygon points="52,1598 1028,1598 1031,1606 49,1606" fill="#1e7552" />
        {/* Center traditional red diamond motifs on mat */}
        {[290, 540, 790].map((dx, i) => (
          <polygon
            key={i}
            points={`${dx},1442 ${dx + 46},1478 ${dx},1514 ${dx - 46},1478`}
            fill="none"
            stroke="#c2332a"
            strokeWidth="4.5"
            opacity="0.52"
          />
        ))}
      </g>

      {/* ==================== LAYER 6: GOLDEN AFTERNOON VOLUMETRIC SUNBEAMS & DUST MOTES ==================== */}
      <g pointerEvents="none">
        <polygon points="110,0 385,0 640,1480 210,1480" fill="url(#sunBeam)" />
        <polygon points="480,0 710,0 990,1420 690,1420" fill="url(#sunBeam)" opacity="0.72" />

        {/* Gently Drifting Warm Golden Dust Sparkles */}
        {Array.from({ length: 24 }).map((_, i) => {
          const baseX = (i * 157 + 60) % 1020 + 30;
          const baseY = (i * 193 + 220) % 1280 + 180;
          const dx = Math.sin(t * (0.7 + (i % 4) * 0.22) + i) * 24;
          const dy = Math.cos(t * (0.55 + (i % 3) * 0.2) + i * 1.3) * 18;
          const r = 3.5 + (i % 4) * 1.8;
          const op = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
          return <circle key={i} cx={baseX + dx} cy={baseY + dy} r={r} fill="#fff3bd" opacity={op} />;
        })}
      </g>

      {/* Scene 5 Dramatic Comedy Shock Tint Overlay */}
      {shockTint > 0.02 && (
        <rect x="0" y="0" width="1080" height="1920" fill="#7c1d18" opacity={shockTint * 0.16} />
      )}
    </svg>
  );
};
