import * as THREE from 'three';
import { TexturePair } from './heritageTextures';

const cache = new Map<string, unknown>();

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Architectural Precast Concrete Texture + Bump Map for Dhaka Metro Viaduct Piers & Box Girders.
 */
export function getViaductConcreteTextures(repeatX = 4, repeatY = 2): TexturePair {
  const key = `metro_viaduct_conc:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(20221228);

  const grad = dctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#dde1e6');
  grad.addColorStop(0.55, '#ccd2da');
  grad.addColorStop(1, '#b6bec9');
  dctx.fillStyle = grad;
  dctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, size, size);

  // Precast segmental box-girder panel joints
  dctx.strokeStyle = 'rgba(71, 85, 105, 0.28)';
  dctx.lineWidth = 3;
  bctx.strokeStyle = '#484848';
  bctx.lineWidth = 4;
  for (let x = 0; x <= size; x += 128) {
    dctx.beginPath(); dctx.moveTo(x, 0); dctx.lineTo(x, size); dctx.stroke();
    bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, size); bctx.stroke();
  }
  for (let y = 0; y <= size; y += 128) {
    dctx.beginPath(); dctx.moveTo(0, y); dctx.lineTo(size, y); dctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(size, y); bctx.stroke();
  }

  // Monsoon rain weathering streaks & concrete aggregate grain
  for (let i = 0; i < 28; i++) {
    const sx = rand() * size;
    const sw = 8 + rand() * 20;
    const sh = 70 + rand() * 240;
    const sy = rand() * size * 0.4;
    const g = dctx.createLinearGradient(sx, sy, sx, sy + sh);
    g.addColorStop(0, 'rgba(30, 41, 59, 0.14)');
    g.addColorStop(1, 'rgba(30, 41, 59, 0)');
    dctx.fillStyle = g;
    dctx.fillRect(sx, sy, sw, sh);
  }
  for (let i = 0; i < 2600; i++) {
    dctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(30,41,59,0.06)';
    dctx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  const pair: TexturePair = {
    map: toTexture(diffC, repeatX, repeatY, true),
    bumpMap: toTexture(bumpC, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Iconic Dhaka Metro Rail (MRT Line 6 Kawasaki-Mitsubishi) Side Coach Livery Texture:
 * Clean brushed stainless white, signature emerald green (#006a4e) & crimson red (#dc2626) stripes,
 * dark glass passenger windows (warm lit inside at dusk/night) & sliding double doors!
 */
export function getMetroCoachTexture(lightsOn = false, accentCol = '#006a4e'): THREE.CanvasTexture {
  const key = `metro_coach:${lightsOn ? 1 : 0}:${accentCol}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 384;
  const [c, ctx] = makeCanvas(w, h);

  // Brushed stainless-white metallic body
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#f8fafc');
  bg.addColorStop(0.6, '#e8eef5');
  bg.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Top emerald green header band
  ctx.fillStyle = accentCol;
  ctx.fillRect(0, 0, w, 46);

  // Lower iconic Bangladesh green + red ribbon stripe along coach flank
  ctx.fillStyle = accentCol;
  ctx.fillRect(0, 246, w, 44);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 290, w, 20);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 344, w, 40);

  // 4 Sets of Sliding Double Doors + Panoramic Side Windows
  const doorPositions = [110, 355, 600, 845];
  doorPositions.forEach((dx) => {
    // Silver door frame
    ctx.fillStyle = '#d8e0e8';
    ctx.fillRect(dx - 44, 60, 88, 274);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.strokeRect(dx - 44, 60, 88, 274);
    // Center door split seam
    ctx.beginPath();
    ctx.moveTo(dx, 60);
    ctx.lineTo(dx, 334);
    ctx.stroke();
    // Door glass panes
    ctx.fillStyle = lightsOn ? '#fef3c7' : '#1e293b';
    ctx.fillRect(dx - 34, 80, 28, 122);
    ctx.fillRect(dx + 6, 80, 28, 122);
  });

  // Wide Panoramic Windows between doors
  const winRanges = [
    [168, 296],
    [412, 542],
    [658, 786],
  ];
  winRanges.forEach(([x0, x1]) => {
    ctx.fillStyle = lightsOn ? '#fde68a' : '#0f172a';
    ctx.fillRect(x0, 74, x1 - x0, 134);
    if (lightsOn) {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(x0 + 8, 82, x1 - x0 - 16, 52);
    } else {
      // Subtle sky reflection glare
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.fillRect(x0 + 10, 82, x1 - x0 - 20, 36);
    }
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 5;
    ctx.strokeRect(x0, 74, x1 - x0, 134);
  });

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Station Fascia Signboard Texture (Bangla + English, emerald green Dhaka Metro standard).
 */
export function getStationSignTexture(nameBn: string, nameEn: string): THREE.CanvasTexture {
  const key = `metro_stn_sign:${nameBn}:${nameEn}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#006a4e';
  ctx.fillRect(0, 0, w, h);
  // Signature crimson bottom accent stripe
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, h - 22, w, 22);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 42);

  // Iconic M-Logo Circle on Left
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(105, 114, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.font = "700 68px 'Poppins', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', 105, 118);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = "700 68px 'Hind Siliguri', sans-serif";
  ctx.fillText(nameBn, 200, 96);
  ctx.fillStyle = '#bbf7d0';
  ctx.font = "700 34px 'Poppins', sans-serif";
  ctx.fillText(nameEn, 204, 168);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Animated Speedometer Dial Texture for Cue 3 (Dhaka Traffic Speed Drop: 21 km/h -> <5 km/h).
 */
export function getSpeedometerTexture(kmh: number): THREE.CanvasTexture {
  const rounded = Math.round(kmh);
  const key = `metro_speed:${rounded}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const toBn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = rounded <= 7 ? '#ef4444' : '#facc15';
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, size - 24, size - 24);

  // Arc background
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(256, 290, 155, Math.PI, 0);
  ctx.stroke();

  // Active speed arc
  const frac = Math.max(0.05, Math.min(1, rounded / 30));
  ctx.strokeStyle = rounded <= 7 ? '#ef4444' : rounded <= 14 ? '#f59e0b' : '#22c55e';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(256, 290, 155, Math.PI, Math.PI + frac * Math.PI);
  ctx.stroke();

  // Needle
  const ang = Math.PI + frac * Math.PI;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(256, 290);
  ctx.lineTo(256 + Math.cos(ang) * 135, 290 + Math.sin(ang) * 135);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(256, 290, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকার গাড়ির গড় গতি', 256, 76);

  ctx.fillStyle = rounded <= 7 ? '#f87171' : '#fde047';
  ctx.font = "700 76px 'Hind Siliguri', sans-serif";
  ctx.fillText(`${toBn(rounded)} কিমি/ঘণ্টা`, 256, 405);

  ctx.fillStyle = '#94a3b8';
  ctx.font = "700 28px 'Hind Siliguri', sans-serif";
  ctx.fillText(rounded <= 6 ? 'প্রায় হাঁটার গতিরও নিচে!' : '২০০৭ → ২০২২ ধীরগতি', 256, 466);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Dhaka Transit Map Texture supporting:
 * - 'line6_16': 16 glowing MRT Line 6 stations (Uttara North -> Motijheel)
 * - 'line5_cross': MRT Line 5 North (Hemayetpur-Vatara) + South (Gabtoli-Dasherkandi) crossing Line 6 at Mirpur 10
 * - 'network_6': All 6 Dhaka Metro lines (~129 km) illuminated network
 */
export function getDhakaMetroMapTexture(
  mode: 'line6_plan' | 'line6_16' | 'line5_cross' | 'network_6'
): THREE.CanvasTexture {
  const key = `dhaka_metro_map:${mode}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 1024;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#071324';
  ctx.fillRect(0, 0, w, h);

  // Subtle city street grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  for (let p = 64; p < w; p += 64) {
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
  }

  // Buriganga & Turag river ribbons framing Dhaka
  ctx.strokeStyle = 'rgba(14, 116, 144, 0.55)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(140, 120);
  ctx.quadraticCurveTo(180, 520, 290, 880);
  ctx.quadraticCurveTo(540, 950, 860, 860);
  ctx.stroke();

  // MRT Line 6 (Emerald Green: Uttara North -> Pallabi -> Mirpur 10 -> Farmgate -> Shahbagh -> DU -> Motijheel -> Kamalapur)
  const l6Pts: Array<[number, number, string]> = [
    [390, 145, 'উত্তরা উত্তর'],
    [390, 235, 'পল্লবী'],
    [395, 345, 'মিরপুর ১০'],
    [430, 465, 'আগারগাঁও'],
    [470, 565, 'ফার্মগেট'],
    [515, 665, 'শাহবাগ / ঢাবি'],
    [605, 765, 'মতিঝিল'],
    [665, 815, 'কমলাপুর'],
  ];

  // Draw Line 6 Spine
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 14;
  ctx.beginPath();
  l6Pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  if (mode === 'line5_cross' || mode === 'network_6') {
    // MRT Line 5 North (Orange: Hemayetpur -> Gabtoli -> Mirpur 10 -> Natun Bazar -> Vatara)
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(140, 370);
    ctx.lineTo(395, 345); // Mirpur 10 Interchange!
    ctx.lineTo(680, 330);
    ctx.lineTo(860, 315);
    ctx.stroke();

    // MRT Line 5 South (Purple: Gabtoli -> Karwan Bazar -> Hatirjheel -> Dasherkandi)
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(210, 495);
    ctx.lineTo(485, 595);
    ctx.lineTo(720, 610);
    ctx.lineTo(890, 645);
    ctx.stroke();

    ctx.fillStyle = '#fdba74';
    ctx.font = "700 28px 'Hind Siliguri', sans-serif";
    ctx.textAlign = 'left';
    ctx.fillText('হেমায়েতপুর', 86, 342);
    ctx.fillText('ভাটারা (MRT-5 উত্তর)', 640, 295);
    ctx.fillStyle = '#d8b4fe';
    ctx.fillText('গাবতলী', 120, 535);
    ctx.fillText('দাশেরকান্দি (MRT-5 দক্ষিণ)', 615, 686);
  }

  if (mode === 'network_6') {
    // MRT Line 1 (Cyan Underground: Airport -> Kamalapur + Purbachal branch)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(575, 130);
    ctx.lineTo(630, 370);
    ctx.lineTo(655, 610);
    ctx.lineTo(665, 815);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(630, 370);
    ctx.lineTo(900, 225);
    ctx.stroke();

    // MRT Line 2 (Yellow: Gabtoli -> Kamalapur -> Chittagong Rd)
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(210, 495);
    ctx.lineTo(420, 745);
    ctx.lineTo(665, 815);
    ctx.lineTo(905, 845);
    ctx.stroke();

    // MRT Line 4 (Pink: Kamalapur -> Narayanganj)
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(665, 815);
    ctx.lineTo(790, 940);
    ctx.stroke();
  }

  // Station nodes & Bangla labels on Line 6
  l6Pts.forEach(([x, y, lbl], idx) => {
    const isInterchange = lbl === 'মিরপুর ১০' || lbl === 'কমলাপুর';
    ctx.fillStyle = isInterchange ? '#fde047' : '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, isInterchange ? 15 : 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 4;
    ctx.stroke();

    if (mode !== 'line5_cross' || isInterchange || idx === 0 || idx === 6) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = "700 26px 'Hind Siliguri', sans-serif";
      ctx.textAlign = idx % 2 === 0 ? 'right' : 'left';
      ctx.fillText(lbl, idx % 2 === 0 ? x - 22 : x + 22, y + 8);
    }
  });

  // Header
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.font = "700 38px 'Hind Siliguri', sans-serif";
  const titles: Record<typeof mode, string> = {
    line6_plan: 'ঢাকা ২০ বছর পরিবহন পরিকল্পনা (STP · JICA)',
    line6_16: 'MRT Line 6 · ১৬ স্টেশন · ২০.১ কিমি',
    line5_cross: 'MRT-5 উত্তর ও দক্ষিণ · মিরপুর ১০ ইন্টারচেঞ্জ',
    network_6: 'ঢাকার ৬ মেট্রো লাইনের জাল (~১২৯ কিমি)',
  };
  ctx.fillText(titles[mode], 512, 74);

  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Metro Coach Interior Digital Route Display Screen (Cue 15).
 */
export function getCoachRouteDisplayTexture(stationBn: string): THREE.CanvasTexture {
  const key = `metro_coach_disp:${stationBn}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#071b2e';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = '#4ade80';
  ctx.textAlign = 'center';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText('পরবর্তী স্টেশন · উত্তরা উত্তর — মতিঝিল (৩৮ মিনিট)', w / 2, 66);

  ctx.fillStyle = '#fde047';
  ctx.font = "700 66px 'Hind Siliguri', sans-serif";
  ctx.fillText(stationBn, w / 2, 152);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = "700 30px 'Hind Siliguri', sans-serif";
  ctx.fillText('সর্বনিম্ন ভাড়া ২০ টাকা · পুরো পথ ১০০ টাকা · ২০.১ কিমি', w / 2, 218);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}
