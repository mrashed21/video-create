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
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Iconic Curzon Hall deep crimson-red Indo-Saracenic brickwork with crisp pale lime-mortar pointing.
 */
export function getCurzonBrickTextures(
  variant: 'fresh' | 'aged' | 'construction',
  repeatX = 3,
  repeatY = 2
): TexturePair {
  const key = `curzon_brick:${variant}:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(variant === 'fresh' ? 1904 : variant === 'aged' ? 1948 : 1906);

  const mortar = variant === 'fresh' ? '#e5d8c8' : variant === 'aged' ? '#bfa995' : '#d6c6b0';
  const [br, bg, bb] =
    variant === 'fresh'
      ? [154, 46, 38]
      : variant === 'aged'
      ? [136, 44, 37]
      : [162, 56, 42];

  dctx.fillStyle = mortar;
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#383838';
  bctx.fillRect(0, 0, size, size);

  const rows = 26;
  const cols = 10;
  const rowH = size / rows;
  const colW = size / cols;
  const gap = 2.6;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const v = (rand() - 0.5) * 32;
      const cr = Math.max(40, Math.min(220, Math.round(br + v)));
      const cg = Math.max(18, Math.min(140, Math.round(bg + v * 0.45)));
      const cb = Math.max(16, Math.min(130, Math.round(bb + v * 0.4)));
      dctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      dctx.fillRect(x + gap * 0.5, y + gap * 0.5, colW - gap, rowH - gap);

      const bv = Math.round(192 + (rand() - 0.5) * 40);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x + gap * 0.5, y + gap * 0.5, colW - gap, rowH - gap);
    }
  }

  // Subtle architectural monsoon patina streaks
  const streakCount = variant === 'aged' ? 28 : 12;
  for (let i = 0; i < streakCount; i++) {
    const sx = rand() * size;
    const sw = 10 + rand() * 34;
    const sh = 70 + rand() * 260;
    const sy = rand() * size * 0.5;
    const grad = dctx.createLinearGradient(sx, sy, sx, sy + sh);
    grad.addColorStop(0, `rgba(28, 16, 12, ${variant === 'aged' ? 0.22 : 0.1})`);
    grad.addColorStop(1, 'rgba(28, 16, 12, 0)');
    dctx.fillStyle = grad;
    dctx.fillRect(sx, sy, sw, sh);
  }

  // Fine terracotta sand speckle
  for (let i = 0; i < 2200; i++) {
    const px = rand() * size;
    const py = rand() * size;
    dctx.fillStyle = rand() > 0.5 ? 'rgba(255,235,215,0.06)' : 'rgba(25,8,6,0.09)';
    dctx.fillRect(px, py, 2, 2);
  }

  const pair: TexturePair = {
    map: toTexture(diffC, repeatX, repeatY, true),
    bumpMap: toTexture(bumpC, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Intricate Mughal/Indo-Saracenic geometric Jali lattice screen texture for Curzon Hall balconies & balustrades.
 */
export function getJaliTexture(repeatX = 3, repeatY = 1): TexturePair {
  const key = `curzon_jali:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 256;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);

  // Dark shadowed interior cavity behind carved stone/terracotta screen
  dctx.fillStyle = '#221410';
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, size, size);

  const drawPattern = (ctx: CanvasRenderingContext2D, strokeCol: string, borderCol: string) => {
    // Outer frame
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, size - 14, size - 14);

    // Repeating geometric diamond & octagon star lattice
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 9;
    const cells = 4;
    const step = size / cells;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const cx = (c + 0.5) * step;
        const cy = (r + 0.5) * step;
        const rad = step * 0.44;
        // Diamond
        ctx.beginPath();
        ctx.moveTo(cx, cy - rad);
        ctx.lineTo(cx + rad, cy);
        ctx.lineTo(cx, cy + rad);
        ctx.lineTo(cx - rad, cy);
        ctx.closePath();
        ctx.stroke();

        // Inner circular quatrefoil ring
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.48, 0, Math.PI * 2);
        ctx.stroke();

        // Cross spokes
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - step * 0.5, cy);
        ctx.lineTo(cx + step * 0.5, cy);
        ctx.moveTo(cx, cy - step * 0.5);
        ctx.lineTo(cx, cy + step * 0.5);
        ctx.stroke();
        ctx.lineWidth = 9;
      }
    }
  };

  drawPattern(dctx, '#d8c5aa', '#a43a2e');
  drawPattern(bctx, '#e8e8e8', '#ffffff');

  const pair: TexturePair = {
    map: toTexture(diffC, repeatX, repeatY, true),
    bumpMap: toTexture(bumpC, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Engraved 19 February 1904 Foundation Stone marble plaque (Cue 4 macro close-up & main doorway).
 */
export function getFoundationStoneTexture(): TexturePair {
  const key = 'curzon_foundation_stone_1904';
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const w = 1024;
  const h = 640;
  const [diffC, dctx] = makeCanvas(w, h);
  const [bumpC, bctx] = makeCanvas(w, h);
  const rand = seededRandom(19021904);

  // Polished dark-grey / warm charcoal granite stone slab
  const grad = dctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#3a3b3e');
  grad.addColorStop(0.5, '#2b2d30');
  grad.addColorStop(1, '#232528');
  dctx.fillStyle = grad;
  dctx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#b0b0b0';
  bctx.fillRect(0, 0, w, h);

  // Subtle marble veining & grain
  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 4 + rand() * 30;
    dctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.035)' : 'rgba(10,10,12,0.06)';
    dctx.beginPath();
    dctx.arc(x, y, r, 0, Math.PI * 2);
    dctx.fill();
  }

  // Carved double border
  const drawBorder = (ctx: CanvasRenderingContext2D, col: string) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 8;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, w - 84, h - 84);
  };
  drawBorder(dctx, '#d4b475');
  drawBorder(bctx, '#404040');

  const drawText = (ctx: CanvasRenderingContext2D, col: string, accent: string) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.font = "700 54px 'Poppins', serif";
    ctx.fillText('CURZON HALL', w / 2, 126);

    ctx.fillStyle = col;
    ctx.font = "600 30px 'Poppins', serif";
    ctx.fillText('THIS FOUNDATION STONE WAS LAID BY', w / 2, 212);

    ctx.fillStyle = accent;
    ctx.font = "700 42px 'Poppins', serif";
    ctx.fillText('H.E. LORD CURZON OF KEDLESTON', w / 2, 282);

    ctx.fillStyle = col;
    ctx.font = "600 28px 'Poppins', serif";
    ctx.fillText('VICEROY AND GOVERNOR-GENERAL OF INDIA', w / 2, 342);

    // Big bold engraved date!
    ctx.fillStyle = accent;
    ctx.font = "700 62px 'Poppins', serif";
    ctx.fillText('19 FEBRUARY 1904', w / 2, 444);

    ctx.fillStyle = col;
    ctx.font = "700 34px 'Hind Siliguri', sans-serif";
    ctx.fillText('ভিত্তিপ্রস্তর · ১৯ ফেব্রুয়ারি ১৯০৪ · ঢাকা', w / 2, 536);
  };

  drawText(dctx, '#e9dec8', '#f0cf85');
  drawText(bctx, '#353535', '#222222');

  const pair: TexturePair = {
    map: toTexture(diffC, 1, 1, true),
    bumpMap: toTexture(bumpC, 1, 1, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * 1905 Partition of Bengal vintage parchment map (Cue 7):
 * Clearly divides East Bengal & Assam (পূর্ববঙ্গ ও আসাম — ঢাকা রাজধানী) from West Bengal (পশ্চিমবঙ্গ — কলকাতা).
 */
export function getBengal1905MapTexture(): THREE.CanvasTexture {
  const key = 'curzon_map_1905';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(1905);

  const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, 60, size * 0.5, size * 0.5, size * 0.72);
  grad.addColorStop(0, '#eee0bd');
  grad.addColorStop(0.7, '#d9c394');
  grad.addColorStop(1, '#b89a66');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130,96,52,0.06)' : 'rgba(255,248,230,0.05)';
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 4 + rand() * 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bay of Bengal at bottom
  ctx.fillStyle = 'rgba(130, 166, 176, 0.48)';
  ctx.beginPath();
  ctx.moveTo(size * 0.14, size);
  ctx.quadraticCurveTo(size * 0.35, size * 0.77, size * 0.54, size * 0.76);
  ctx.quadraticCurveTo(size * 0.72, size * 0.75, size * 0.88, size * 0.88);
  ctx.lineTo(size, size);
  ctx.closePath();
  ctx.fill();

  // West Bengal region (left side — cool muted sage/amber)
  ctx.fillStyle = 'rgba(165, 146, 102, 0.38)';
  ctx.strokeStyle = 'rgba(92, 68, 42, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size * 0.15, size * 0.30);
  ctx.lineTo(size * 0.49, size * 0.24);
  ctx.lineTo(size * 0.52, size * 0.76);
  ctx.lineTo(size * 0.22, size * 0.80);
  ctx.lineTo(size * 0.12, size * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // East Bengal & Assam region (right side — warm terracotta highlight!)
  ctx.fillStyle = 'rgba(198, 92, 62, 0.30)';
  ctx.strokeStyle = 'rgba(148, 42, 28, 0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size * 0.49, size * 0.24);
  ctx.lineTo(size * 0.88, size * 0.20);
  ctx.lineTo(size * 0.92, size * 0.52);
  ctx.lineTo(size * 0.84, size * 0.82);
  ctx.lineTo(size * 0.52, size * 0.76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Padma / Meghna / Hooghly rivers
  ctx.strokeStyle = 'rgba(62, 108, 132, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size * 0.26, size * 0.36);
  ctx.bezierCurveTo(size * 0.42, size * 0.44, size * 0.56, size * 0.52, size * 0.68, size * 0.64);
  ctx.lineTo(size * 0.66, size * 0.78);
  ctx.stroke();

  // Vintage cartographic double border
  ctx.strokeStyle = '#5c4228';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, size - 56, size - 56);
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  // Labels
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3b2412';
  ctx.font = "700 44px 'Hind Siliguri', sans-serif";
  ctx.fillText('বঙ্গভঙ্গ · ১৬ অক্টোবর ১৯০৫', size * 0.5, 114);

  ctx.fillStyle = '#4e3c24';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText('পশ্চিমবঙ্গ', size * 0.31, size * 0.46);
  ctx.font = "600 28px 'Hind Siliguri', sans-serif";
  ctx.fillText('কলকাতা', size * 0.36, size * 0.66);

  ctx.fillStyle = '#8b1e16';
  ctx.font = "700 36px 'Hind Siliguri', sans-serif";
  ctx.fillText('পূর্ববঙ্গ ও আসাম', size * 0.72, size * 0.36);
  ctx.font = "700 42px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা (রাজধানী)', size * 0.67, size * 0.58);

  ctx.fillStyle = '#2d4d5a';
  ctx.font = "600 30px 'Hind Siliguri', sans-serif";
  ctx.fillText('বঙ্গোপসাগর', size * 0.54, size * 0.89);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * 1947 Partition of India & Pakistan map (Cue 12).
 */
export function getPartition1947MapTexture(): THREE.CanvasTexture {
  const key = 'curzon_map_1947';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(1947);

  const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, 80, size * 0.5, size * 0.5, size * 0.72);
  grad.addColorStop(0, '#ebe0c4');
  grad.addColorStop(0.7, '#d5c29a');
  grad.addColorStop(1, '#b0986d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(110,85,48,0.06)' : 'rgba(255,250,238,0.05)';
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 5 + rand() * 26, 0, Math.PI * 2);
    ctx.fill();
  }

  // Indian ocean / Bay of Bengal
  ctx.fillStyle = 'rgba(118, 156, 170, 0.45)';
  ctx.fillRect(42, size * 0.76, size - 84, size * 0.24 - 42);

  // India central mass (warm ochre)
  ctx.fillStyle = 'rgba(204, 158, 92, 0.35)';
  ctx.strokeStyle = '#6c5234';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size * 0.30, size * 0.22);
  ctx.lineTo(size * 0.70, size * 0.34);
  ctx.lineTo(size * 0.66, size * 0.62);
  ctx.lineTo(size * 0.48, size * 0.88);
  ctx.lineTo(size * 0.30, size * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // West Pakistan (left, dark emerald green)
  ctx.fillStyle = 'rgba(18, 108, 66, 0.48)';
  ctx.strokeStyle = '#0d4e30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size * 0.11, size * 0.26);
  ctx.lineTo(size * 0.30, size * 0.22);
  ctx.lineTo(size * 0.28, size * 0.56);
  ctx.lineTo(size * 0.12, size * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // East Bengal / East Pakistan (right, dark emerald green)
  ctx.fillStyle = 'rgba(18, 108, 66, 0.52)';
  ctx.strokeStyle = '#0d4e30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size * 0.69, size * 0.40);
  ctx.lineTo(size * 0.86, size * 0.38);
  ctx.lineTo(size * 0.89, size * 0.62);
  ctx.lineTo(size * 0.74, size * 0.66);
  ctx.lineTo(size * 0.66, size * 0.54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dashed 1,600 km distance arc between Karachi and Dhaka
  ctx.save();
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(size * 0.20, size * 0.48);
  ctx.quadraticCurveTo(size * 0.48, size * 0.26, size * 0.78, size * 0.52);
  ctx.stroke();
  ctx.restore();

  // Border
  ctx.strokeStyle = '#4e3a24';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, size - 56, size - 56);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d1c0e';
  ctx.font = "700 46px 'Hind Siliguri', sans-serif";
  ctx.fillText('দেশভাগ · আগস্ট ১৯৪৭', size * 0.5, 104);

  ctx.fillStyle = '#0a3d24';
  ctx.font = "700 28px 'Hind Siliguri', sans-serif";
  ctx.fillText('পশ্চিম পাকিস্তান', size * 0.20, size * 0.37);
  ctx.font = "600 24px 'Hind Siliguri', sans-serif";
  ctx.fillText('করাচি', size * 0.19, size * 0.49);

  ctx.fillStyle = '#5a4024';
  ctx.font = "700 38px 'Hind Siliguri', sans-serif";
  ctx.fillText('ভারত', size * 0.48, size * 0.56);

  ctx.fillStyle = '#073b22';
  ctx.font = "700 32px 'Hind Siliguri', sans-serif";
  ctx.fillText('পূর্ব বাংলা', size * 0.78, size * 0.47);
  ctx.fillStyle = '#991b1b';
  ctx.font = "700 36px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা', size * 0.78, size * 0.56);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Historic 2 March 1971 First Flag of Independent Bangladesh (Green + Red Disc + Golden Map of Bangladesh).
 */
export function getFlag1971Texture(): THREE.CanvasTexture {
  const key = 'flag_1971_bottala';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 320;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#006a4e';
  ctx.fillRect(0, 0, w, h);

  // Crimson sun disc
  const cx = w * 0.46;
  const cy = h * 0.5;
  ctx.fillStyle = '#f42a41';
  ctx.beginPath();
  ctx.arc(cx, cy, h * 0.33, 0, Math.PI * 2);
  ctx.fill();

  // Golden silhouette of Bangladesh inside the red sun (historic 1971 flag)
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy - 62);
  ctx.lineTo(cx - 6, cy - 56);
  ctx.lineTo(cx + 8, cy - 38);
  ctx.lineTo(cx + 38, cy - 34);
  ctx.lineTo(cx + 44, cy - 12);
  ctx.lineTo(cx + 28, cy + 4);
  ctx.lineTo(cx + 36, cy + 36);
  ctx.lineTo(cx + 46, cy + 64);
  ctx.lineTo(cx + 30, cy + 68);
  ctx.lineTo(cx + 18, cy + 36);
  ctx.lineTo(cx + 2, cy + 44);
  ctx.lineTo(cx - 22, cy + 42);
  ctx.lineTo(cx - 32, cy + 16);
  ctx.lineTo(cx - 20, cy - 8);
  ctx.lineTo(cx - 34, cy - 30);
  ctx.closePath();
  ctx.fill();

  // Subtle fabric weave
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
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
 * Classroom / Science Lab Chalkboard texture with crisp physics, math & chemistry formulas.
 */
export function getBlackboardTexture(mode: 'science1921' | 'modern_chem'): THREE.CanvasTexture {
  const key = `curzon_board:${mode}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);
  const rand = seededRandom(mode === 'science1921' ? 1921 : 2026);

  // Dark green-charcoal slate surface
  ctx.fillStyle = mode === 'science1921' ? '#1c2b24' : '#1b312a';
  ctx.fillRect(0, 0, w, h);

  // Dusty chalk smudge clouds
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.018)';
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 18 + rand() * 55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wooden border
  ctx.strokeStyle = '#5c3c22';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, w - 22, h - 22);

  ctx.fillStyle = '#eef4ee';
  ctx.font = "700 40px 'Hind Siliguri', sans-serif";
  ctx.textAlign = 'left';
  if (mode === 'science1921') {
    ctx.fillText('ঢাকা বিশ্ববিদ্যালয় · বিজ্ঞান অনুষদ (১৯২১)', 60, 86);
    ctx.fillStyle = '#f8e6a0';
    ctx.font = "600 36px 'Poppins', monospace";
    ctx.fillText('F = m · a      E = mc²      PV = nRT', 64, 172);
    ctx.fillStyle = '#e5f0ea';
    ctx.fillText('∫₀^∞ e^(-x²) dx = √π / 2', 64, 250);
    ctx.fillText('H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O', 64, 330);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = "600 32px 'Hind Siliguri', sans-serif";
    ctx.fillText('গণিত · পদার্থবিজ্ঞান · রসায়ন', 64, 424);
  } else {
    ctx.fillText('রসায়ন ও জীববিজ্ঞান অনুষদ · কার্জন হল', 60, 86);
    ctx.fillStyle = '#fde68a';
    ctx.font = "600 34px 'Poppins', monospace";
    ctx.fillText('ΔG = ΔH - TΔS     pH = -log[H⁺]', 64, 174);
    ctx.fillStyle = '#e2f1ea';
    ctx.fillText('C₆H₆ + HNO₃  →  C₆H₅NO₂ + H₂O', 64, 258);
    ctx.fillText('k = A · e^(-Ea / RT)', 64, 342);
    // Draw benzene hexagon on right
    const bx = 840;
    const by = 290;
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const x = bx + Math.cos(a) * 68;
      const y = by + Math.sin(a) * 68;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, by, 40, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Crisp Bangla placard / cloth banner / signboard texture for historical street protests & era signs.
 */
export function getBanglaPlacardTexture(
  line1: string,
  line2 = '',
  bg = '#f8f5ee',
  fg = '#18181b',
  border = '#b91c1c'
): THREE.CanvasTexture {
  const key = `placard:${line1}:${line2}:${bg}:${fg}:${border}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 640;
  const h = 300;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = border;
  ctx.lineWidth = 16;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const f1 = line1.length > 18 ? 48 : line1.length > 12 ? 58 : 70;
  ctx.font = `700 ${f1}px 'Hind Siliguri', sans-serif`;
  ctx.fillText(line1, w / 2, line2 ? h * 0.4 : h * 0.5);

  if (line2) {
    ctx.fillStyle = border;
    ctx.font = "700 36px 'Hind Siliguri', sans-serif";
    ctx.fillText(line2, w / 2, h * 0.72);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}
