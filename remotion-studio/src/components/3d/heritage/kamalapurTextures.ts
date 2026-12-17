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
 * Iconic Kamalapur architectural board-formed concrete shell diffuse + bump texture.
 */
export function getConcreteShellTextures(
  variant: 'fresh' | 'aged' | 'night',
  repeatX = 2,
  repeatY = 2
): TexturePair {
  const key = `kama_conc:${variant}:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(variant === 'fresh' ? 1968 : variant === 'aged' ? 2020 : 2026);

  const base = variant === 'fresh' ? '#e2ddd4' : variant === 'aged' ? '#c8c2b7' : '#d8d2c6';
  dctx.fillStyle = base;
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle architectural formwork shuttering lines
  dctx.strokeStyle = variant === 'fresh' ? 'rgba(95,88,78,0.12)' : 'rgba(65,60,54,0.18)';
  dctx.lineWidth = 2;
  bctx.strokeStyle = '#585858';
  bctx.lineWidth = 2;
  for (let y = 0; y < size; y += 32) {
    dctx.beginPath(); dctx.moveTo(0, y); dctx.lineTo(size, y); dctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(size, y); bctx.stroke();
  }

  // Subtle tropical monsoon patina & concrete aggregate variation
  for (let i = 0; i < 260; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 48;
    const alpha = variant === 'aged' ? 0.14 : 0.06;
    const col = rand() > 0.5 ? `rgba(255,252,245,${alpha})` : `rgba(60,58,52,${alpha})`;
    const g = dctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g;
    dctx.beginPath(); dctx.arc(x, y, r, 0, Math.PI * 2); dctx.fill();
  }

  for (let i = 0; i < 2000; i++) {
    dctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(30,28,25,0.07)';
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
 * 1885-1886 Dhaka - Narayanganj - Mymensingh Vintage Railway Map Texture (Cue 5).
 */
export function getRailMap1886Texture(): THREE.CanvasTexture {
  const key = 'kama_rail_map_1886';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(1886);

  const g = ctx.createRadialGradient(size / 2, size / 2, 80, size / 2, size / 2, size * 0.72);
  g.addColorStop(0, '#f0e2be');
  g.addColorStop(0.7, '#d9c393');
  g.addColorStop(1, '#b69764');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130,94,48,0.06)' : 'rgba(255,248,232,0.05)';
    ctx.beginPath(); ctx.arc(rand() * size, rand() * size, 5 + rand() * 28, 0, Math.PI * 2); ctx.fill();
  }

  // Rivers (Brahmaputra, Shitalakshya, Buriganga, Padma)
  ctx.strokeStyle = 'rgba(56, 108, 134, 0.65)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(size * 0.25, size * 0.14);
  ctx.quadraticCurveTo(size * 0.44, size * 0.42, size * 0.58, size * 0.88);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size * 0.14, size * 0.74);
  ctx.quadraticCurveTo(size * 0.48, size * 0.66, size * 0.86, size * 0.82);
  ctx.stroke();

  // Meter-gauge railway track tie dashes: Narayanganj (bottom) -> Dhaka/Fulbaria (center) -> Mymensingh (top)
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(size * 0.58, size * 0.78);
  ctx.quadraticCurveTo(size * 0.51, size * 0.60, size * 0.49, size * 0.52);
  ctx.quadraticCurveTo(size * 0.46, size * 0.36, size * 0.44, size * 0.22);
  ctx.stroke();

  // Vintage border
  ctx.strokeStyle = '#5a3d20';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, size - 56, size - 56);
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#381e0e';
  ctx.font = "700 44px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা স্টেট রেলওয়ে · ১৮৮৫–১৮৮৬', size / 2, 108);

  // Station dots & labels
  const stops: Array<[number, number, string, string]> = [
    [0.44, 0.22, 'ময়মনসিংহ (১৮৮৬)', '#7c2d12'],
    [0.49, 0.52, 'ঢাকা — ফুলবাড়িয়া স্টেশন', '#b91c1c'],
    [0.58, 0.78, 'নারায়ণগঞ্জ (১৮৮৫)', '#7c2d12'],
  ];
  for (const [sx, sy, lbl, col] of stops) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(size * sx, size * sy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.arc(size * sx, size * sy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.font = lbl.includes('ফুলবাড়িয়া') ? "700 38px 'Hind Siliguri', sans-serif" : "700 32px 'Hind Siliguri', sans-serif";
    ctx.fillText(lbl, size * sx + 22, size * sy - 24);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Digital LED / Station Departure Board Texture (Cues 17 & 22: Chittagong, Sylhet, Rajshahi, Khulna!).
 */
export function getDepartureBoardTexture(mode: 'intercity' | 'digital_today'): THREE.CanvasTexture {
  const key = `kama_board:${mode}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 440;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = mode === 'digital_today' ? '#0f172a' : '#14532d';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = mode === 'digital_today' ? '#38bdf8' : '#facc15';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde047';
  ctx.font = "700 44px 'Hind Siliguri', sans-serif";
  ctx.fillText(
    mode === 'digital_today' ? 'কমলাপুর রেলস্টেশন · ট্রেনের সময়সূচি' : 'আন্তঃনগর ট্রেন · কমলাপুর, ঢাকা',
    w / 2,
    74
  );

  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(40, 104); ctx.lineTo(w - 40, 104); ctx.stroke();

  const rows = [
    ['সুবর্ণ এক্সপ্রেস', 'চট্টগ্রাম', 'প্ল্যাটফর্ম ১', '০৭:০০'],
    ['পারাবত এক্সপ্রেস', 'সিলেট', 'প্ল্যাটফর্ম ৩', '০৬:৩০'],
    ['সিল্কসিটি এক্সপ্রেস', 'রাজশাহী', 'প্ল্যাটফর্ম ৪', '১৪:৪০'],
    ['সুন্দরবন এক্সপ্রেস', 'খুলনা', 'প্ল্যাটফর্ম ৫', '০৮:১৫'],
  ];

  ctx.textAlign = 'left';
  rows.forEach(([train, dest, plat, time], i) => {
    const y = 162 + i * 68;
    ctx.fillStyle = '#f8fafc';
    ctx.font = "700 32px 'Hind Siliguri', sans-serif";
    ctx.fillText(train, 56, y);
    ctx.fillStyle = '#4ade80';
    ctx.fillText(dest, 405, y);
    ctx.fillStyle = '#93c5fd';
    ctx.fillText(plat, 620, y);
    ctx.fillStyle = '#fde047';
    ctx.fillText(time, 855, y);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * 2020 Heritage News Headline Texture for Cue 19 (Architects defending Kamalapur Station!).
 */
export function getNews2020Texture(): THREE.CanvasTexture {
  const key = 'kama_news_2020';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 800;
  const h = 520;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#f5f1e6';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  // Newspaper masthead
  ctx.fillStyle = '#18181b';
  ctx.fillRect(28, 28, w - 56, 76);
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.font = "700 38px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা দৈনিক · নভেম্বর ২০২০', w / 2, 78);

  // Red breaking headline
  ctx.fillStyle = '#b91c1c';
  ctx.font = "700 50px 'Hind Siliguri', sans-serif";
  ctx.fillText('মেট্রোরেলের জন্য ভাঙা হবে', w / 2, 185);
  ctx.fillText('ঐতিহ্যবাহী কমলাপুর স্টেশন?', w / 2, 248);

  // Protest sub-banner
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(46, 294, w - 92, 92);
  ctx.fillStyle = '#fde047';
  ctx.font = "700 38px 'Hind Siliguri', sans-serif";
  ctx.fillText('স্থপতিদের প্রতিবাদ: ঢাকার ইতিহাস ভাঙা যাবে না!', w / 2, 352);

  // Stylized newspaper columns
  ctx.fillStyle = '#475569';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(54 + i * 240, 412, 210, 12);
    ctx.fillRect(54 + i * 240, 438, 195, 12);
    ctx.fillRect(54 + i * 240, 464, 180, 12);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Architectural Blueprint Drawing Texture for Cue 8 (Daniel Dunham & Robert Boughey's Studio!).
 */
export function getBlueprintTexture(): THREE.CanvasTexture {
  const key = 'kama_blueprint_1960s';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 640;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#143866';
  ctx.fillRect(0, 0, w, h);

  // Fine blueprint grid
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Elevation drawing of 6 repeating parabolic umbrella arches!
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const cx = 132 + i * 152;
    // Column
    ctx.beginPath(); ctx.moveTo(cx, 490); ctx.lineTo(cx, 275); ctx.stroke();
    // Parabolic umbrella arch
    ctx.beginPath();
    ctx.moveTo(cx - 76, 275);
    ctx.quadraticCurveTo(cx, 130, cx + 76, 275);
    ctx.stroke();
    // Branching struts
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx, 330); ctx.lineTo(cx - 52, 230); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 330); ctx.lineTo(cx + 52, 230); ctx.stroke();
    ctx.lineWidth = 5;
  }
  // Baseline
  ctx.beginPath(); ctx.moveTo(56, 490); ctx.lineTo(w - 56, 490); ctx.stroke();

  ctx.fillStyle = '#bae6fd';
  ctx.font = "700 32px 'Poppins', monospace";
  ctx.textAlign = 'left';
  ctx.fillText('LOUIS BERGER INC. — DACCA CENTRAL RAILWAY STATION', 52, 82);
  ctx.fillStyle = '#fde047';
  ctx.font = "600 26px 'Poppins', monospace";
  ctx.fillText('ARCHITECTS: D. DUNHAM & R. BOUGHEY  |  36 PARASOL SHELLS  |  49 COLUMNS  |  H = 18M', 52, 565);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}
