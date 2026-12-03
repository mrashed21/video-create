import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export interface BanglaTownRoomBg2DProps {
  /** Subtle horizontal camera parallax (-1..+1) */
  parallaxX?: number;
  /** Emphasize warm glowing TV in drawing room (Scene 1 & Scene 6) */
  tvBright?: boolean;
  /** Dramatic warm shock tint in Scene 5 */
  shockTint?: number;
}

/**
 * Rich, painterly 2D Bangla TV Cartoon background (Nat Boltu / Gulte Mama / Gopal Bhar style):
 * Bangladeshi TOWN concrete/brick apartment building (দালান ঘর) drawing room in golden afternoon light!
 * Features: Large grilled town window looking out onto sunlit multi-story town buildings & rooftop tanks,
 * flowing curtains, warm plaster walls with wall clock & framed art, tiled/mosaic floor with cozy rug,
 * wooden TV cabinet with glowing television on the right-back wall, indoor potted plant,
 * and a plush teal-velvet + teak-wood drawing-room SOFA in the center foreground!
 */
export const BanglaTownRoomBg2D: React.FC<BanglaTownRoomBg2DProps> = ({
  parallaxX = 0,
  tvBright = false,
  shockTint = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const curtainSway = Math.sin(t * 1.4) * 5;
  const tvPulse = 0.88 + Math.sin(t * 9.0) * 0.08 + Math.cos(t * 15.0) * 0.04;
  const cloudDrift = (t * 6) % 90;
  const outShift = parallaxX * -18;
  const roomShift = parallaxX * -28;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, display: 'block' }}
    >
      <defs>
        {/* Warm Golden-Afternoon Town Drawing Room Plaster Wall */}
        <linearGradient id="townWallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8e3be" />
          <stop offset="55%" stopColor="#f3d6a4" />
          <stop offset="100%" stopColor="#e5be84" />
        </linearGradient>

        {/* Town Afternoon Sky Outside Window */}
        <linearGradient id="townSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4c8fd1" />
          <stop offset="48%" stopColor="#f4be72" />
          <stop offset="100%" stopColor="#ffe6a8" />
        </linearGradient>

        {/* Tiled / Mosaic Town Building Floor */}
        <linearGradient id="tileFloorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8d8be" />
          <stop offset="45%" stopColor="#d9c3a0" />
          <stop offset="100%" stopColor="#bfa47c" />
        </linearGradient>

        {/* Plush Teal-Velvet Sofa Cushion Gradient (high contrast behind White Dadu & Red Chotu!) */}
        <linearGradient id="sofaBackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26877e" />
          <stop offset="65%" stopColor="#1b6b64" />
          <stop offset="100%" stopColor="#13504b" />
        </linearGradient>
        <linearGradient id="sofaSeatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#32998f" />
          <stop offset="75%" stopColor="#20756d" />
          <stop offset="100%" stopColor="#165650" />
        </linearGradient>

        {/* Polished Teak Wood Frame */}
        <linearGradient id="teakWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94572c" />
          <stop offset="50%" stopColor="#75411d" />
          <stop offset="100%" stopColor="#542c11" />
        </linearGradient>

        {/* Golden Sunbeams through Town Window */}
        <linearGradient id="windowBeam" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#fff0b5" stopOpacity="0.28" />
          <stop offset="70%" stopColor="#ffd780" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#ffd780" stopOpacity="0" />
        </linearGradient>

        {/* Glowing TV Screen */}
        <radialGradient id="townTvGlow" cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor="#e6f9ff" />
          <stop offset="55%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#2563eb" />
        </radialGradient>

        {/* Clip path for Town Window View */}
        <clipPath id="townWindowClip">
          <rect x="115" y="420" width="380" height="390" rx="8" />
        </clipPath>
      </defs>

      {/* ==================== LAYER 1: DALAN GHOR DRAWING ROOM WALLS & CEILING ==================== */}
      <rect x="0" y="0" width="1080" height="1080" fill="url(#townWallGrad)" />

      {/* Upper Ceiling Cornice & Concrete Beam Molding */}
      <rect x="0" y="0" width="1080" height="235" fill="#ecd2a5" />
      <rect x="0" y="228" width="1080" height="24" fill="#d9b47e" stroke="#6b4a26" strokeWidth="3.5" />
      {/* Subtle Classic Ceiling Fan Rod + Spinning Blades Hint at Top */}
      <g opacity="0.55">
        <rect x="532" y="0" width="16" height="62" fill="#8b6d4a" />
        <ellipse cx="540" cy="64" rx={170 + Math.sin(t * 24) * 35} ry="12" fill="#6b5134" opacity="0.45" />
        <ellipse cx="540" cy="64" rx="28" ry="12" fill="#9c7a52" stroke="#4f3922" strokeWidth="3" />
      </g>

      {/* Subtle Warm Architectural Wall Panel Trim */}
      <g transform={`translate(${roomShift}, 0)`}>
        <rect x="42" y="295" width="996" height="745" rx="12" fill="none" stroke="rgba(165, 114, 58, 0.25)" strokeWidth="4" />
        {/* Lower Wainscoting / Wall Skirting Baseboard */}
        <rect x="-40" y="1028" width="1160" height="36" fill="#c79760" stroke="#5c3a1a" strokeWidth="4" />
      </g>

      {/* ==================== LAYER 2: MOSAIC / TILED TOWN BUILDING FLOOR ==================== */}
      <rect x="0" y="1062" width="1080" height="858" fill="url(#tileFloorGrad)" />
      {/* Perspective Tile Grid Lines (classic Bangla town dalan ghor tiled floor!) */}
      <g stroke="rgba(128, 96, 58, 0.28)" strokeWidth="3">
        {[1135, 1225, 1335, 1465, 1620, 1800].map((yPos, i) => (
          <line key={i} x1="0" y1={yPos} x2="1080" y2={yPos} />
        ))}
        {[-160, 40, 240, 440, 640, 840, 1040, 1240].map((xTop, i) => (
          <line key={i} x1={xTop} y1="1062" x2={540 + (xTop - 540) * 1.95} y2="1920" />
        ))}
      </g>

      {/* ==================== LAYER 3: TOWN WINDOW (CITY SKYLINE OUTSIDE!), CLOCK, ART & TV UNIT ==================== */}
      <g transform={`translate(${roomShift}, 0)`}>
        {/* LARGE GRILLED DALAN GHOR WINDOW SHOWING GOLDEN AFTERNOON TOWN BUILDINGS OUTSIDE! */}
        <g>
          {/* Window exterior town skyline clipped neatly inside window frame */}
          <g clipPath="url(#townWindowClip)">
            <rect x="115" y="420" width="380" height="390" fill="url(#townSky)" />
            <g transform={`translate(${outShift}, 0)`}>
              {/* Golden afternoon sun & drifting clouds over town */}
              <circle cx="215" cy="520" r="56" fill="#fff4c4" opacity="0.92" />
              <path
                d={`M${140 + cloudDrift},475 C${140 + cloudDrift},454 ${174 + cloudDrift},446 ${192 + cloudDrift},458 C${212 + cloudDrift},444 ${248 + cloudDrift},454 ${252 + cloudDrift},476 Z`}
                fill="#fff5dc"
                opacity="0.88"
              />
              {/* Distant multi-story town buildings (দালানকোঠা) */}
              <rect x="95" y="610" width="76" height="210" fill="#c99374" stroke="#694635" strokeWidth="3" />
              <rect x="162" y="555" width="92" height="265" fill="#d9a47e" stroke="#694635" strokeWidth="3" />
              {/* Rooftop water tank (শহরের ছাদের পানির ট্যাংকি!) */}
              <rect x="192" y="530" width="32" height="25" rx="4" fill="#3b5b7a" stroke="#1e2f40" strokeWidth="2.5" />
              <rect x="248" y="585" width="88" height="235" fill="#c48e6c" stroke="#694635" strokeWidth="3" />
              <rect x="330" y="538" width="96" height="282" fill="#e0ae82" stroke="#694635" strokeWidth="3" />
              <rect x="364" y="514" width="34" height="24" rx="4" fill="#475569" stroke="#1e293b" strokeWidth="2.5" />
              <rect x="418" y="595" width="88" height="225" fill="#be8462" stroke="#694635" strokeWidth="3" />

              {/* Apartment building windows & balconies */}
              {[
                [178, 582], [214, 582], [178, 624], [214, 624], [178, 666], [214, 666],
                [264, 610], [298, 610], [264, 652], [298, 652],
                [348, 566], [386, 566], [348, 608], [386, 608], [348, 650], [386, 650],
              ].map(([wx, wy], i) => (
                <rect key={i} x={wx} y={wy} width="22" height="28" rx="3" fill={i % 4 === 0 ? '#ffeaa0' : '#4a6278'} stroke="#543828" strokeWidth="2" />
              ))}
              {/* Town street trees peeking along bottom */}
              <path d="M90,775 Q160,725 235,765 Q315,720 390,765 Q455,730 515,770 L515,820 L90,820 Z" fill="#4f8b38" />
            </g>
          </g>

          {/* Iconic Bangladeshi Dalan Ghor Window Iron Grill */}
          <g stroke="#334155" strokeWidth="4.5">
            {[178, 241, 305, 368, 432].map((gx) => (
              <line key={gx} x1={gx} y1="422" x2={gx} y2="808" />
            ))}
            {[516, 614, 712].map((gy) => (
              <line key={gy} x1="118" y1={gy} x2="492" y2={gy} />
            ))}
          </g>

          {/* Thick Teak Wooden Window Frame & Sill */}
          <rect x="115" y="420" width="380" height="390" rx="8" fill="none" stroke="#633617" strokeWidth="14" />
          <rect x="108" y="413" width="394" height="404" rx="10" fill="none" stroke="#331a0a" strokeWidth="4" />
          <rect x="96" y="802" width="418" height="22" rx="6" fill="#7c4621" stroke="#331a0a" strokeWidth="4" />

          {/* Curtain Rod & Warm Flowing Town Drawing Room Curtains */}
          <rect x="78" y="394" width="454" height="14" rx="7" fill="#704020" stroke="#331a0a" strokeWidth="3.5" />
          <circle cx="78" cy="401" r="12" fill="#d99a38" stroke="#331a0a" strokeWidth="3.5" />
          <circle cx="532" cy="401" r="12" fill="#d99a38" stroke="#331a0a" strokeWidth="3.5" />
          {/* Left curtain drape */}
          <path
            d={`M96,406 L176,406 C172,540 ${160 + curtainSway},680 ${152 + curtainSway},835 L92,835 C90,680 92,540 96,406 Z`}
            fill="#d97757"
            stroke="#5e2a18"
            strokeWidth="4"
          />
          <path d={`M124,410 C122,550 ${122 + curtainSway * 0.6},690 ${120 + curtainSway * 0.6},830`} stroke="#b85a3d" strokeWidth="4" fill="none" />
          {/* Right curtain drape */}
          <path
            d={`M434,406 L514,406 C518,540 518,680 518,835 L458,835 C${450 - curtainSway},680 ${438 - curtainSway},540 434,406 Z`}
            fill="#d97757"
            stroke="#5e2a18"
            strokeWidth="4"
          />
          <path d={`M484,410 C486,550 ${486 - curtainSway * 0.6},690 ${488 - curtainSway * 0.6},830`} stroke="#b85a3d" strokeWidth="4" fill="none" />
        </g>

        {/* CLASSIC ROUND WALL CLOCK (দেয়াল ঘড়ি — showing golden 4:30 afternoon!) */}
        <g transform="translate(612, 468)">
          <circle cx="0" cy="0" r="56" fill="#6e3f1f" stroke="#2d190d" strokeWidth="4.5" />
          <circle cx="0" cy="0" r="46" fill="#fffdf5" stroke="#b48344" strokeWidth="3" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
            <line
              key={i}
              x1={Math.cos((deg * Math.PI) / 180) * 34}
              y1={Math.sin((deg * Math.PI) / 180) * 34}
              x2={Math.cos((deg * Math.PI) / 180) * 41}
              y2={Math.sin((deg * Math.PI) / 180) * 41}
              stroke="#2d190d"
              strokeWidth={i % 3 === 0 ? 4 : 2}
            />
          ))}
          {/* 4:30 afternoon clock hands */}
          <line x1="0" y1="0" x2="18" y2="14" stroke="#2d190d" strokeWidth="5" strokeLinecap="round" />
          <line x1="0" y1="0" x2="0" y2="32" stroke="#2d190d" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="5" fill="#dc2626" />
        </g>

        {/* FRAMED WALL PAINTING ABOVE TV CABINET */}
        <g transform="translate(742, 365)">
          <rect x="0" y="0" width="218" height="148" rx="6" fill="#70401e" stroke="#2d190d" strokeWidth="4.5" />
          <rect x="14" y="14" width="190" height="120" fill="#8fd3f4" stroke="#d99a38" strokeWidth="3" />
          <circle cx="156" cy="46" r="18" fill="#fde047" />
          <path d="M14,98 Q72,78 128,96 T204,92 L204,134 L14,134 Z" fill="#38bdf8" />
          <path d="M56,96 L114,96 L102,110 L68,110 Z" fill="#6b3d1e" />
          <polygon points="82,94 82,58 112,86" fill="#f97316" />
        </g>

        {/* DRAWING-ROOM WOODEN TV CABINET + GLOWING TELEVISION (cleanly visible above sofa!) */}
        <g transform="translate(652, 578)">
          {/* Ambient glow halo from TV screen */}
          <ellipse
            cx="166"
            cy="148"
            rx={tvBright ? 195 : 138}
            ry={tvBright ? 148 : 108}
            fill="#7dd3fc"
            opacity={(tvBright ? 0.32 : 0.16) * tvPulse}
          />

          {/* Wooden TV Showcase Cabinet */}
          <rect x="38" y="254" width="256" height="236" rx="8" fill="url(#teakWood)" stroke="#2d190d" strokeWidth="4.5" />
          {/* Cabinet doors & brass knobs */}
          <rect x="54" y="274" width="108" height="148" rx="4" fill="#874f26" stroke="#3b200d" strokeWidth="3.5" />
          <rect x="170" y="274" width="108" height="148" rx="4" fill="#874f26" stroke="#3b200d" strokeWidth="3.5" />
          <circle cx="146" cy="348" r="7" fill="#f5c352" stroke="#3b200d" strokeWidth="2.5" />
          <circle cx="186" cy="348" r="7" fill="#f5c352" stroke="#3b200d" strokeWidth="2.5" />
          {/* Shelf recess with set-top box & remote */}
          <rect x="54" y="432" width="224" height="40" rx="4" fill="#3b2212" stroke="#2d190d" strokeWidth="3" />
          <rect x="74" y="444" width="84" height="18" rx="4" fill="#1e293b" />
          <circle cx="144" cy="453" r="3.5" fill="#22c55e" />

          {/* CLASSIC DRAWING-ROOM TELEVISION (with rabbit-ear / smart-box charm & bright animated cartoon screen!) */}
          <g transform="translate(46, 62)">
            {/* TV Stand Neck & Base */}
            <rect x="98" y="170" width="44" height="24" fill="#1e242c" stroke="#0b0e12" strokeWidth="3.5" />
            <rect x="62" y="186" width="116" height="12" rx="5" fill="#2b323d" stroke="#0b0e12" strokeWidth="3.5" />
            {/* Classic V-antenna peeking lightly on top */}
            <line x1="112" y1="2" x2="72" y2="-48" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="128" y1="2" x2="168" y2="-48" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="72" cy="-48" r="5" fill="#cbd5e1" />
            <circle cx="168" cy="-48" r="5" fill="#cbd5e1" />
            {/* Dark glossy TV bezel */}
            <rect x="0" y="0" width="240" height="174" rx="14" fill="#1e242c" stroke="#0b0e12" strokeWidth="5" />
            {/* Glowing cartoon TV screen */}
            <rect
              x="16"
              y="16"
              width="184"
              height="142"
              rx="10"
              fill="url(#townTvGlow)"
              opacity={tvPulse}
              stroke="#0f172a"
              strokeWidth="3.5"
            />
            {/* Colorful cartoon shapes playing on the TV screen */}
            <circle cx="76" cy="76" r="26" fill="#fde047" />
            <path d="M108,128 L142,72 L176,128 Z" fill="#4ade80" />
            <rect x="44" y="108" width="48" height="28" rx="6" fill="#fb7185" />
            {/* Screen glass diagonal highlight */}
            <path d="M28,34 L72,26" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
            {/* Side TV control buttons */}
            <circle cx="218" cy="48" r="8" fill="#64748b" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="218" cy="76" r="8" fill="#64748b" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="218" cy="142" r="5" fill="#22c55e" />
          </g>
        </g>

        {/* INDOOR POTTED PLANT (টবে ইনডোর গাছ) ON LEFT CORNER */}
        <g transform="translate(18, 818)">
          <ellipse cx="64" cy="264" rx="52" ry="12" fill="rgba(70,40,16,0.22)" />
          {/* Lush indoor plant leaves */}
          <path d="M64,148 C22,95 6,35 32,12 C62,36 72,92 64,148 Z" fill="#3f8f34" stroke="#1e4a18" strokeWidth="4" />
          <path d="M64,148 C108,90 128,38 98,16 C68,42 58,94 64,148 Z" fill="#52a840" stroke="#1e4a18" strokeWidth="4" />
          <path d="M64,152 C14,122 -12,86 12,68 C42,84 56,118 64,152 Z" fill="#489c39" stroke="#1e4a18" strokeWidth="4" />
          <path d="M64,152 C112,120 134,84 112,66 C82,82 70,118 64,152 Z" fill="#3a852f" stroke="#1e4a18" strokeWidth="4" />
          {/* Terracotta decorative indoor pot */}
          <polygon points="26,154 102,154 90,258 38,258" fill="#c9653c" stroke="#4a2211" strokeWidth="4.2" />
          <rect x="20" y="140" width="88" height="22" rx="6" fill="#d9754a" stroke="#4a2211" strokeWidth="4" />
        </g>
      </g>

      {/* ==================== LAYER 4: COZY DRAWING-ROOM CARPET / RUG IN FRONT OF SOFA ==================== */}
      <g>
        <polygon
          points="118,1445 962,1445 1038,1715 42,1715"
          fill="#d98a4e"
          stroke="#6b3716"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <polygon points="146,1468 934,1468 996,1688 84,1688" fill="#f3d69b" stroke="#9e4326" strokeWidth="4" />
        {/* Warm woven rug diamond motif */}
        {[310, 540, 770].map((rx, i) => (
          <polygon
            key={i}
            points={`${rx},1535 ${rx + 50},1576 ${rx},1618 ${rx - 50},1576`}
            fill="none"
            stroke="#b93829"
            strokeWidth="4.5"
            opacity="0.55"
          />
        ))}
      </g>

      {/* ==================== LAYER 5: PLUSH DRAWING-ROOM SOFA (সোফা — HERO SEATING!) ==================== */}
      <g transform="translate(0, 34)">
        {/* Ground shadow under sofa */}
        <ellipse cx="540" cy="1518" rx="460" ry="52" fill="rgba(52, 28, 12, 0.30)" />

        {/* Carved Teak Wooden Sofa Legs */}
        {[128, 922].map((lx, i) => (
          <rect key={i} x={lx} y="1456" width="32" height="58" rx="8" fill="#593014" stroke="#291408" strokeWidth="4" />
        ))}

        {/* Sofa Backrest Wooden Top Rail */}
        <rect x="112" y="1062" width="856" height="44" rx="18" fill="url(#teakWood)" stroke="#2b160a" strokeWidth="5" />
        <line x1="145" y1="1076" x2="935" y2="1076" stroke="#b57442" strokeWidth="4" strokeLinecap="round" opacity="0.6" />

        {/* Plush Velvet Backrest Cushions (Left & Right Tufted Cushions) */}
        <rect x="116" y="1096" width="424" height="252" rx="34" fill="url(#sofaBackGrad)" stroke="#123835" strokeWidth="5" />
        <rect x="540" y="1096" width="424" height="252" rx="34" fill="url(#sofaBackGrad)" stroke="#123835" strokeWidth="5" />
        {/* Subtle tufted cushion buttons */}
        {[260, 410, 670, 820].map((bx, i) => (
          <g key={i}>
            <circle cx={bx} cy="1205" r="9" fill="#134e4a" stroke="#0b2e2b" strokeWidth="3" />
            <path d={`M${bx - 16},1192 Q${bx},1205 ${bx + 16},1192`} fill="none" stroke="rgba(10,36,34,0.35)" strokeWidth="3" />
          </g>
        ))}

        {/* Golden-Mustard Embroidered Throw Pillows on Both Ends of Sofa! */}
        <g transform="translate(152, 1245) rotate(-14)">
          <rect x="-46" y="-48" width="92" height="96" rx="22" fill="#f5be4f" stroke="#5e3a0c" strokeWidth="4.2" />
          <polygon points="0,-24 22,0 0,24 -22,0" fill="#d9534f" opacity="0.85" />
        </g>
        <g transform="translate(928, 1245) rotate(14)">
          <rect x="-46" y="-48" width="92" height="96" rx="22" fill="#f5be4f" stroke="#5e3a0c" strokeWidth="4.2" />
          <polygon points="0,-24 22,0 0,24 -22,0" fill="#d9534f" opacity="0.85" />
        </g>

        {/* Plush Velvet Sofa Seat Cushions */}
        <rect x="112" y="1312" width="428" height="104" rx="28" fill="url(#sofaSeatGrad)" stroke="#123835" strokeWidth="5" />
        <rect x="540" y="1312" width="428" height="104" rx="28" fill="url(#sofaSeatGrad)" stroke="#123835" strokeWidth="5" />
        {/* Soft seat cushion top sunlight highlight */}
        <line x1="146" y1="1328" x2="508" y2="1328" stroke="#5cc4b9" strokeWidth="5" strokeLinecap="round" opacity="0.42" />
        <line x1="572" y1="1328" x2="934" y2="1328" stroke="#5cc4b9" strokeWidth="5" strokeLinecap="round" opacity="0.42" />

        {/* Lower Teak-Trimmed Sofa Apron Base */}
        <rect x="108" y="1406" width="864" height="62" rx="14" fill="url(#teakWood)" stroke="#2b160a" strokeWidth="5" />
        <rect x="130" y="1418" width="820" height="36" rx="8" fill="#185b55" stroke="#103b37" strokeWidth="3.5" />

        {/* Rounded Cushioned + Wooden-Capped Left & Right Armrests */}
        <g>
          <rect x="74" y="1210" width="76" height="248" rx="34" fill="url(#sofaBackGrad)" stroke="#123835" strokeWidth="5" />
          <rect x="66" y="1198" width="92" height="34" rx="16" fill="url(#teakWood)" stroke="#2b160a" strokeWidth="4.5" />
        </g>
        <g>
          <rect x="930" y="1210" width="76" height="248" rx="34" fill="url(#sofaBackGrad)" stroke="#123835" strokeWidth="5" />
          <rect x="922" y="1198" width="92" height="34" rx="16" fill="url(#teakWood)" stroke="#2b160a" strokeWidth="4.5" />
        </g>
      </g>

      {/* ==================== LAYER 6: GOLDEN AFTERNOON WINDOW SUNBEAMS & DUST MOTES ==================== */}
      <g pointerEvents="none">
        <polygon points="120,425 490,425 810,1620 265,1620" fill="url(#windowBeam)" />
        {Array.from({ length: 18 }).map((_, i) => {
          const bx = 180 + ((i * 137) % 680);
          const by = 460 + ((i * 181) % 1060);
          const dx = Math.sin(t * (0.7 + (i % 4) * 0.2) + i) * 18;
          const dy = Math.cos(t * (0.55 + (i % 3) * 0.2) + i * 1.4) * 14;
          const r = 3 + (i % 3) * 1.8;
          const op = 0.22 + 0.30 * (0.5 + 0.5 * Math.sin(t * 2.1 + i));
          return <circle key={i} cx={bx + dx} cy={by + dy} r={r} fill="#fff4c4" opacity={op} />;
        })}
      </g>

      {/* Scene 5 Dramatic Comedy Shock Tint */}
      {shockTint > 0.02 && (
        <rect x="0" y="0" width="1080" height="1920" fill="#7c1d18" opacity={shockTint * 0.16} />
      )}
    </svg>
  );
};
