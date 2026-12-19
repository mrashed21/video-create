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
 * Reinforced Architectural White-Grey Concrete Texture + Bump Map for Rooppur Containment Domes.
 */
export function getConcreteDomeTextures(repeatX = 4, repeatY = 2): TexturePair {
  const key = `rooppur_dome:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(2026);

  // Clean sunlit architectural light concrete
  const grad = dctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#eef1f4');
  grad.addColorStop(0.55, '#e2e6eb');
  grad.addColorStop(1, '#cfd6de');
  dctx.fillStyle = grad;
  dctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, size, size);

  // Horizontal concrete pour lift joints + vertical prestress rib panels
  const rows = 8;
  const cols = 8;
  dctx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
  dctx.lineWidth = 2;
  bctx.strokeStyle = '#484848';
  bctx.lineWidth = 3;

  for (let r = 0; r < rows; r++) {
    const y = (r / rows) * size;
    dctx.beginPath();
    dctx.moveTo(0, y);
    dctx.lineTo(size, y);
    dctx.stroke();
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(size, y);
    bctx.stroke();
  }
  for (let c = 0; c < cols; c++) {
    const x = (c / cols) * size;
    dctx.beginPath();
    dctx.moveTo(x, 0);
    dctx.lineTo(x, size);
    dctx.stroke();
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.lineTo(x, size);
    bctx.stroke();
  }

  // Subtle formwork tie-rod dimples & fine concrete aggregate speckle
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = (c + 0.5) * (size / cols);
      const py = (r + 0.5) * (size / rows);
      dctx.fillStyle = 'rgba(71, 85, 105, 0.22)';
      dctx.beginPath();
      dctx.arc(px, py, 2.2, 0, Math.PI * 2);
      dctx.fill();
      bctx.fillStyle = '#383838';
      bctx.beginPath();
      bctx.arc(px, py, 2.5, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    dctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(51,65,85,0.06)';
    dctx.fillRect(x, y, 2, 2);
  }

  const pair: TexturePair = {
    map: toTexture(diffC, repeatX, repeatY, true),
    bumpMap: toTexture(bumpC, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Weathered Poured Concrete Ring Texture + Bump Map for Hyperbolic Cooling Towers.
 */
export function getCoolingTowerTextures(repeatX = 6, repeatY = 4): TexturePair {
  const key = `rooppur_ct:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(1200);

  const grad = dctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#dde2e8');
  grad.addColorStop(0.5, '#cbd2db');
  grad.addColorStop(1, '#aeb8c4');
  dctx.fillStyle = grad;
  dctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, size, size);

  // Horizontal slip-form lift bands
  for (let y = 0; y < size; y += 32) {
    const shade = (rand() - 0.5) * 14;
    dctx.fillStyle = shade > 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,41,59,0.07)';
    dctx.fillRect(0, y, size, 30);
    dctx.fillStyle = 'rgba(71,85,105,0.26)';
    dctx.fillRect(0, y, size, 2);
    bctx.fillStyle = '#525252';
    bctx.fillRect(0, y, size, 3);
  }

  // Subtle vertical rain & condensation weathering streaks
  for (let i = 0; i < 36; i++) {
    const sx = rand() * size;
    const sw = 8 + rand() * 22;
    const sh = 90 + rand() * 320;
    const sy = rand() * size * 0.4;
    const g = dctx.createLinearGradient(sx, sy, sx, sy + sh);
    g.addColorStop(0, 'rgba(51, 65, 85, 0.14)');
    g.addColorStop(1, 'rgba(51, 65, 85, 0)');
    dctx.fillStyle = g;
    dctx.fillRect(sx, sy, sw, sh);
  }

  for (let i = 0; i < 2400; i++) {
    dctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(30,41,59,0.06)';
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
 * Modern Corrugated Steel & Industrial Cladding Texture for Rooppur Turbine Halls.
 */
export function getTurbineCladdingTexture(lightsOn = false): THREE.CanvasTexture {
  const key = `rooppur_turbine:${lightsOn ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);

  // Clean silver-grey metallic base
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, w, h);

  // Corrugated vertical steel flutes
  for (let x = 0; x < w; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(30,41,59,0.12)';
    ctx.fillRect(x, 0, 4, h);
  }

  // Signature Rooppur / Rosatom blue-steel horizontal architectural trim bands
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 14, w, 22);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 38, w, 9);
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, h - 34, w, 34);

  // Upper clerestory industrial ribbon windows
  const winCount = 8;
  const pad = 16;
  const ww = (w - pad * (winCount + 1)) / winCount;
  for (let i = 0; i < winCount; i++) {
    const wx = pad + i * (ww + pad);
    ctx.fillStyle = lightsOn ? '#fde68a' : '#334155';
    ctx.fillRect(wx, 76, ww, 58);
    if (lightsOn) {
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(wx + 4, 80, ww - 8, 22);
    }
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, 76, ww, 58);
  }

  // Lower machinery bay doors
  for (let i = 0; i < 4; i++) {
    const dx = 28 + i * 124;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(dx, 166, 72, 56);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(dx, 166, 72, 56);
  }

  const tex = toTexture(c, 2, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Russian Tricolor Flag Texture (White / Blue / Red) with subtle cloth weave.
 */
export function getRussianFlagTexture(): THREE.CanvasTexture {
  const key = 'rooppur_flag_russia';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 320;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h / 3);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, h / 3, w, h / 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, (h * 2) / 3, w, h / 3);

  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Stylized High-Res Bangladesh Map Texture for Cue 4 (1963 Rooppur Selection) & Cue 22 (2026 ~10% National Grid).
 */
export function getRooppurMapTexture(mode: '1963_pin' | '2026_grid'): THREE.CanvasTexture {
  const key = `rooppur_bd_map:${mode}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 1024;
  const [c, ctx] = makeCanvas(w, h);
  const dark = mode === '2026_grid';

  ctx.fillStyle = dark ? '#081426' : '#e8dec5';
  ctx.fillRect(0, 0, w, h);

  // Cartographic grid
  ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(100, 78, 52, 0.16)';
  ctx.lineWidth = 1.5;
  for (let p = 64; p < w; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(w, p);
    ctx.stroke();
  }

  // Stylized Bangladesh silhouette polygon
  const bdPts: Array<[number, number]> = [
    [340, 120], [450, 150], [530, 230], [740, 250], [840, 310],
    [790, 420], [700, 460], [730, 580], [820, 740], [850, 880],
    [780, 910], [730, 760], [640, 710], [540, 780], [380, 790],
    [320, 690], [280, 560], [220, 460], [250, 340], [290, 220],
  ];
  ctx.beginPath();
  bdPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = dark ? 'rgba(15, 58, 72, 0.72)' : 'rgba(106, 158, 102, 0.36)';
  ctx.fill();
  ctx.strokeStyle = dark ? '#38bdf8' : '#3f6212';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Mighty Padma & Jamuna rivers
  ctx.strokeStyle = dark ? '#0284c7' : '#2b6cb0';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(240, 405);
  ctx.quadraticCurveTo(400, 470, 565, 575);
  ctx.quadraticCurveTo(635, 650, 645, 760);
  ctx.stroke();

  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(455, 165);
  ctx.quadraticCurveTo(468, 340, 480, 510);
  ctx.stroke();

  const rooppur: [number, number] = [368, 456];

  if (mode === '2026_grid') {
    const cities: Array<[number, number, string]> = [
      [548, 488, 'ঢাকা'],
      [300, 392, 'রাজশাহী'],
      [405, 678, 'খুলনা'],
      [756, 738, 'চট্টগ্রাম'],
      [730, 336, 'সিলেট'],
      [412, 232, 'রংপুর'],
      [536, 682, 'বরিশাল'],
    ];

    // Radiant golden transmission corridors from Rooppur across Bangladesh
    cities.forEach(([cx, cy, lbl]) => {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(rooppur[0], rooppur[1]);
      ctx.quadraticCurveTo((rooppur[0] + cx) / 2, (rooppur[1] + cy) / 2 - 26, cx, cy);
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rooppur[0], rooppur[1]);
      ctx.quadraticCurveTo((rooppur[0] + cx) / 2, (rooppur[1] + cy) / 2 - 26, cx, cy);
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = "700 30px 'Hind Siliguri', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(lbl, cx, cy - 20);
    });

    // Glowing Rooppur Node
    const g = ctx.createRadialGradient(rooppur[0], rooppur[1], 6, rooppur[0], rooppur[1], 56);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.45, 'rgba(56, 189, 248, 0.85)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(rooppur[0], rooppur[1], 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.font = "700 38px 'Hind Siliguri', sans-serif";
    ctx.textAlign = 'center';
    ctx.fillText('রূপপুর · ~১০% জাতীয় বিদ্যুৎ', 512, 92);
  } else {
    // 1963 Site Selection Highlight Ring at Rooppur, Ishwardi, Pabna
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(rooppur[0], rooppur[1], 36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(rooppur[0], rooppur[1], 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.font = "700 40px 'Hind Siliguri', sans-serif";
    ctx.textAlign = 'center';
    ctx.fillText('পাবনা · ঈশ্বরদী · রূপপুর', rooppur[0] + 150, rooppur[1] - 46);
    ctx.font = "700 32px 'Hind Siliguri', sans-serif";
    ctx.fillStyle = '#7c2d12';
    ctx.fillText('১৯৬৩ · ২৬০ একর জমি অধিগ্রহণ', 512, 920);
    ctx.fillStyle = '#0f172a';
    ctx.font = "700 42px 'Hind Siliguri', sans-serif";
    ctx.fillText('পূর্ব পাকিস্তান · পরমাণু কেন্দ্রের স্থান নির্বাচন', 512, 86);
  }

  // Border
  ctx.strokeStyle = dark ? '#38bdf8' : '#78350f';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * VVER-1200 Engineering Blueprint Sheet Texture (Cue 8).
 */
export function getRooppurBlueprintTexture(): THREE.CanvasTexture {
  const key = 'rooppur_blueprint_vver1200';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#072448';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 32; i++) {
    const p = (size / 32) * i;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, size - 72, size - 72);

  // Blueprint circles for twin reactor footprints & 4 cooling towers
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  for (const cx of [340, 684]) {
    ctx.beginPath();
    ctx.arc(cx, 540, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, 540, 66, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const cx of [220, 410, 614, 804]) {
    ctx.beginPath();
    ctx.arc(cx, 310, 64, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.font = "700 42px 'Hind Siliguri', sans-serif";
  ctx.fillText('VVER-1200 · প্রজন্ম ৩+ নকশা (AES-2006)', size / 2, 118);

  ctx.fillStyle = '#fde047';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText('২ × ১,২০০ = ২,৪০০ মেগাওয়াট · আয়ু ৬০ বছর', size / 2, 912);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Official Treaty / Proposal / Contract Document Sheet Texture.
 */
export function getDocumentSheetTexture(
  header: string,
  title: string,
  subline: string,
  stamp: string,
  aged = false
): THREE.CanvasTexture {
  const key = `rooppur_doc:${header}:${title}:${subline}:${stamp}:${aged ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 768;
  const h = 1024;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = aged ? '#ead9b7' : '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = aged ? '#78350f' : '#1e3a8a';
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  ctx.textAlign = 'center';
  ctx.fillStyle = aged ? '#7c2d12' : '#1d4ed8';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText(header, w / 2, 128);

  ctx.fillStyle = '#0f172a';
  ctx.font = "700 50px 'Hind Siliguri', sans-serif";
  ctx.fillText(title, w / 2, 224);

  ctx.fillStyle = aged ? '#451a03' : '#334155';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText(subline, w / 2, 294);

  // Decorative contract text lines
  ctx.fillStyle = aged ? 'rgba(69, 26, 3, 0.28)' : 'rgba(51, 65, 85, 0.25)';
  for (let i = 0; i < 11; i++) {
    const y = 370 + i * 36;
    const lw = i % 3 === 2 ? 430 : 580;
    ctx.fillRect(94, y, lw, 10);
  }

  // Official stamp seal
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(w - 190, h - 180, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.font = "700 24px 'Hind Siliguri', sans-serif";
  ctx.fillText(stamp, w - 190, h - 172);

  // Signature lines
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(100, h - 150);
  ctx.lineTo(320, h - 150);
  ctx.stroke();

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Strictly Neutral Editorial Bangla Newspaper Front Page (Cue 23 — NO individuals or verdicts!).
 */
export function getNeutralNewspaperTexture(): THREE.CanvasTexture {
  const key = 'rooppur_neutral_news';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 768;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#f1ece1';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#18181b';
  ctx.fillRect(36, 36, w - 72, 12);
  ctx.fillRect(36, 126, w - 72, 5);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#18181b';
  ctx.font = "700 54px 'Hind Siliguri', sans-serif";
  ctx.fillText('দৈনিক সংবাদ · বিশেষ প্রতিবেদন', w / 2, 106);

  // Balanced headline
  ctx.fillStyle = '#0f172a';
  ctx.font = "700 46px 'Hind Siliguri', sans-serif";
  ctx.fillText('রূপপুর প্রকল্প: অভিযোগ, তদন্ত ও অস্বীকার', w / 2, 206);

  // Two side-by-side neutral columns
  ctx.strokeStyle = '#71717a';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 248, 444, 464);
  ctx.strokeRect(532, 248, 444, 464);

  ctx.fillStyle = '#7f1d1d';
  ctx.font = "700 32px 'Hind Siliguri', sans-serif";
  ctx.fillText('অভিযোগ ও তদন্ত', 270, 306);

  ctx.fillStyle = '#1e3a8a';
  ctx.fillText('রোসাটম ও দূতাবাসের বক্তব্য', 754, 306);

  ctx.fillStyle = '#3f3f46';
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(76, 352 + i * 36, i === 8 ? 260 : 388, 12);
    ctx.fillRect(560, 352 + i * 36, i === 8 ? 280 : 388, 12);
  }

  ctx.fillStyle = '#18181b';
  ctx.font = "700 28px 'Hind Siliguri', sans-serif";
  ctx.fillText('প্রমাণ ছাড়া কোনো দাবিই সত্য ধরা যাবে না', w / 2, 748);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Nuclear Control Room Telemetry Screen Texture (Cues 15 & 18).
 */
export function getControlMonitorTexture(
  variant: 'reactor' | 'passive' | 'criticality'
): THREE.CanvasTexture {
  const key = `rooppur_ctrl:${variant}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 320;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#051322';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = "700 26px 'Hind Siliguri', sans-serif";
  ctx.textAlign = 'left';

  if (variant === 'reactor') {
    ctx.fillText('VVER-1200 · BAERA / IAEA অনুমোদিত', 24, 46);
    // Schematic loops
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 74, 150, 175);
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(210, 74, 268, 84);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(210, 174, 268, 75);
    ctx.fillStyle = '#4ade80';
    ctx.font = "700 32px 'Poppins', sans-serif";
    ctx.fillText('CORE OK', 48, 174);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = "700 22px 'Poppins', sans-serif";
    ctx.fillText('PRESSURE: 16.2 MPa', 228, 126);
    ctx.fillStyle = '#fde047';
    ctx.fillText('PASSIVE SYS: READY', 228, 222);
  } else if (variant === 'passive') {
    ctx.fillText('প্যাসিভ নিরাপত্তা · ৭২ ঘণ্টা স্ব-শীতলীকরণ', 24, 46);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(36 + i * 114, 92, 82, 160);
      ctx.strokeRect(36 + i * 114, 92, 82, 160);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = "700 24px 'Hind Siliguri', sans-serif";
    ctx.fillText('বিদ্যুৎ ও মানুষ ছাড়াই সক্রিয়', 24, 294);
  } else {
    ctx.fillText('প্রথম ক্রিটিক্যালিটি · ১১ অক্টোবর ২০২৬', 24, 46);
    // Gauge arc
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(256, 226, 118, Math.PI, 0);
    ctx.stroke();

    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(256, 226, 118, Math.PI, Math.PI * 1.72);
    ctx.stroke();

    ctx.fillStyle = '#4ade80';
    ctx.textAlign = 'center';
    ctx.font = "700 34px 'Poppins', sans-serif";
    ctx.fillText('CHAIN REACTION ACTIVE', 256, 286);
  }

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Vintage Wall Calendar Page Texture for Cue 6 (Decades of Waiting: 1980 -> 2007).
 */
export function getCalendarYearTexture(yearBn: string): THREE.CanvasTexture {
  const key = `rooppur_cal:${yearBn}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 384;
  const h = 448;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#fefce8';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, w, 108);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = "700 36px 'Hind Siliguri', sans-serif";
  ctx.fillText('রূপপুর অপেক্ষা', w / 2, 68);

  ctx.fillStyle = '#0f172a';
  ctx.font = "700 106px 'Hind Siliguri', sans-serif";
  ctx.fillText(yearBn, w / 2, 272);

  ctx.fillStyle = '#64748b';
  ctx.font = "700 28px 'Hind Siliguri', sans-serif";
  ctx.fillText('গবেষণা ও পরিকল্পনা চলমান', w / 2, 376);

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}
