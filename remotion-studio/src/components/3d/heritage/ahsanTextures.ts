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

export type PinkPalaceCondition = 'pristine' | 'faded' | 'slum_ruin' | 'restoring';

/**
 * Iconic Ahsan Manzil lime-stucco Pink Palace wall diffuse + bump texture across 4 eras.
 */
export function getPinkPalaceTextures(
  condition: PinkPalaceCondition,
  repeatX = 3,
  repeatY = 2
): TexturePair {
  const key = `ahsan_pink:${condition}:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(
    condition === 'pristine' ? 1872 : condition === 'faded' ? 1915 : condition === 'slum_ruin' ? 1972 : 1985
  );

  const baseColors: Record<PinkPalaceCondition, string> = {
    pristine: '#d65a74',
    faded: '#b87682',
    slum_ruin: '#8c696d',
    restoring: '#cb687d',
  };
  dctx.fillStyle = baseColors[condition];
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle horizontal neoclassical plaster rustication lines
  dctx.strokeStyle = condition === 'pristine' ? 'rgba(255,235,240,0.16)' : 'rgba(60,35,38,0.18)';
  dctx.lineWidth = 2;
  bctx.strokeStyle = '#555555';
  bctx.lineWidth = 2;
  for (let y = 0; y < size; y += 32) {
    dctx.beginPath(); dctx.moveTo(0, y); dctx.lineTo(size, y); dctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(size, y); bctx.stroke();
  }

  // Lime-stucco trowel variation
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 14 + rand() * 52;
    const alpha = condition === 'pristine' ? 0.06 : condition === 'slum_ruin' ? 0.18 : 0.11;
    const col = rand() > 0.5 ? `rgba(255,230,235,${alpha})` : `rgba(80,28,36,${alpha})`;
    const g = dctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g;
    dctx.beginPath(); dctx.arc(x, y, r, 0, Math.PI * 2); dctx.fill();
  }

  // Exposed dark brick patches, monsoon stains, and mold for faded / slum_ruin
  if (condition === 'faded' || condition === 'slum_ruin') {
    const streaks = condition === 'slum_ruin' ? 62 : 24;
    for (let i = 0; i < streaks; i++) {
      const sx = rand() * size;
      const sw = 10 + rand() * 38;
      const sh = 70 + rand() * 320;
      const sy = rand() * size * 0.55;
      const g = dctx.createLinearGradient(sx, sy, sx, sy + sh);
      g.addColorStop(0, `rgba(38, 28, 26, ${condition === 'slum_ruin' ? 0.42 : 0.2})`);
      g.addColorStop(1, 'rgba(38, 28, 26, 0)');
      dctx.fillStyle = g;
      dctx.fillRect(sx, sy, sw, sh);
    }
    if (condition === 'slum_ruin') {
      // Peeling plaster patches revealing weathered dark masonry & cracks
      for (let i = 0; i < 26; i++) {
        const px = rand() * size;
        const py = rand() * size;
        const pr = 16 + rand() * 38;
        dctx.fillStyle = 'rgba(92, 56, 46, 0.72)';
        dctx.beginPath(); dctx.arc(px, py, pr, 0, Math.PI * 2); dctx.fill();
        bctx.fillStyle = '#303030';
        bctx.beginPath(); bctx.arc(px, py, pr, 0, Math.PI * 2); bctx.fill();
      }
      // Moss patches
      for (let i = 0; i < 24; i++) {
        const mx = rand() * size;
        const my = size * (0.3 + rand() * 0.7);
        const mr = 14 + rand() * 32;
        const mg = dctx.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, 'rgba(48, 72, 36, 0.52)');
        mg.addColorStop(1, 'rgba(48, 72, 36, 0)');
        dctx.fillStyle = mg;
        dctx.beginPath(); dctx.arc(mx, my, mr, 0, Math.PI * 2); dctx.fill();
      }
    }
  }

  // Fine plaster grain
  for (let i = 0; i < 1800; i++) {
    dctx.fillStyle = rand() > 0.5 ? 'rgba(255,245,248,0.06)' : 'rgba(55,18,26,0.07)';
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
 * Iconic Ahsan Manzil White-Green-Yellow Ceramic Floor Tiles (Cue 9 detail & Cue 10 Durbar!).
 */
export function getAhsanCeramicTileTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  const key = `ahsan_tiles:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  const cells = 4;
  const step = size / cells;

  for (let r = 0; r < cells; r++) {
    for (let col = 0; col < cells; col++) {
      const idx = (r + col) % 3;
      ctx.fillStyle = idx === 0 ? '#f4f0e4' : idx === 1 ? '#2d7a58' : '#e6b842';
      ctx.fillRect(col * step, r * step, step, step);
      // Ornamental diamond center
      ctx.fillStyle = idx === 0 ? '#d6c8a8' : '#f8f5eb';
      const cx = (col + 0.5) * step;
      const cy = (r + 0.5) * step;
      ctx.beginPath();
      ctx.moveTo(cx, cy - step * 0.22);
      ctx.lineTo(cx + step * 0.22, cy);
      ctx.lineTo(cx, cy + step * 0.22);
      ctx.lineTo(cx - step * 0.22, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,35,30,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * step, r * step, step, step);
    }
  }

  const tex = toTexture(c, repeatX, repeatY, true);
  cache.set(key, tex);
  return tex;
}

/**
 * 1830 Antique Land Purchase Deed Parchment with Bengali/English calligraphy & red wax seal (Cue 5).
 */
export function getDeed1830Texture(): THREE.CanvasTexture {
  const key = 'ahsan_deed_1830';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 768;
  const [c, ctx] = makeCanvas(w, h);
  const rand = seededRandom(1830);

  const g = ctx.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, w * 0.65);
  g.addColorStop(0, '#f3e5c3');
  g.addColorStop(0.75, '#dfca9c');
  g.addColorStop(1, '#b89b66');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 450; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(120,85,42,0.06)' : 'rgba(255,250,235,0.05)';
    ctx.beginPath(); ctx.arc(rand() * w, rand() * h, 5 + rand() * 26, 0, Math.PI * 2); ctx.fill();
  }

  ctx.strokeStyle = '#5c3d1e';
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(44, 44, w - 88, h - 88);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3b200e';
  ctx.font = "700 52px 'Hind Siliguri', sans-serif";
  ctx.fillText('জমি ক্রয়ের দলিল · ১৮৩০', w / 2, 132);

  ctx.fillStyle = '#6b3e1a';
  ctx.font = "600 30px 'Poppins', serif";
  ctx.fillText('DEED OF CONVEYANCE — FRENCH FACTORY, DACCA', w / 2, 194);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#2d1c10';
  ctx.font = "600 32px 'Hind Siliguri', sans-serif";
  ctx.fillText('ক্রেতা: খাজা আলীমুল্লাহ, ঢাকা', 92, 294);
  ctx.fillText('বিক্রেতা: ফরাসি বাণিজ্য কুঠি (ফরাসি বণিকগণ)', 92, 356);
  ctx.fillText('অবস্থান: কুমারটুলী, বুড়িগঙ্গার উত্তর তীর', 92, 418);
  ctx.fillText('উদ্দেশ্য: পারিবারিক বাসভবন, আস্তাবল ও মসজিদ', 92, 480);

  // Ornamental ink flourish lines
  ctx.strokeStyle = '#5a3b20';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(92, 540); ctx.lineTo(660, 540); ctx.stroke();
  ctx.font = "600 26px 'Poppins', serif";
  ctx.fillText('SIGNED & SEALED — ANNO DOMINI 1830', 92, 590);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Mid-1800s Dhaka Nawab Estate Map across East Bengal (Cue 6).
 */
export function getNawabEstateMapTexture(): THREE.CanvasTexture {
  const key = 'ahsan_nawab_estate_map';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(1855);

  const grad = ctx.createRadialGradient(size / 2, size / 2, 80, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, '#efe1be');
  grad.addColorStop(0.7, '#d9c292');
  grad.addColorStop(1, '#b69764');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130,94,48,0.06)' : 'rgba(255,248,232,0.05)';
    ctx.beginPath(); ctx.arc(rand() * size, rand() * size, 5 + rand() * 28, 0, Math.PI * 2); ctx.fill();
  }

  // Bay of Bengal
  ctx.fillStyle = 'rgba(124, 162, 174, 0.45)';
  ctx.beginPath();
  ctx.moveTo(size * 0.12, size);
  ctx.quadraticCurveTo(size * 0.45, size * 0.78, size * 0.88, size * 0.84);
  ctx.lineTo(size, size);
  ctx.closePath();
  ctx.fill();

  // Golden illuminated Dhaka Nawab Zamindari Estate across East Bengal
  ctx.fillStyle = 'rgba(214, 90, 116, 0.32)';
  ctx.strokeStyle = '#9d174d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size * 0.28, size * 0.28);
  ctx.lineTo(size * 0.78, size * 0.25);
  ctx.lineTo(size * 0.85, size * 0.65);
  ctx.lineTo(size * 0.64, size * 0.78);
  ctx.lineTo(size * 0.26, size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rivers (Padma, Meghna, Buriganga, Jamuna)
  ctx.strokeStyle = 'rgba(54, 102, 128, 0.68)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size * 0.45, size * 0.16);
  ctx.quadraticCurveTo(size * 0.48, size * 0.45, size * 0.55, size * 0.78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size * 0.18, size * 0.42);
  ctx.quadraticCurveTo(size * 0.42, size * 0.50, size * 0.66, size * 0.68);
  ctx.stroke();

  ctx.strokeStyle = '#5a3d20';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, size - 56, size - 56);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3b1d10';
  ctx.font = "700 44px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা নবাব এস্টেট · পূর্ববঙ্গ জমিদারি', size / 2, 108);

  ctx.fillStyle = '#831843';
  ctx.font = "700 42px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা (সদর কাচারি)', size * 0.54, size * 0.54);

  ctx.fillStyle = '#4a3520';
  ctx.font = "600 30px 'Hind Siliguri', sans-serif";
  ctx.fillText('ময়মনসিংহ', size * 0.52, size * 0.34);
  ctx.fillText('কুমিল্লা ও ত্রিপুরা', size * 0.74, size * 0.52);
  ctx.fillText('বাখরগঞ্জ', size * 0.52, size * 0.72);
  ctx.fillText('ফরিদপুর', size * 0.36, size * 0.58);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * 1911 Revocation of Partition + Nawab Estate Debt Ledger Page (Cue 17).
 */
export function getDebtLedger1911Texture(): THREE.CanvasTexture {
  const key = 'ahsan_debt_ledger_1911';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 768;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#efe5cf';
  ctx.fillRect(0, 0, w, h);

  // Ledger horizontal rules & red accounting column line
  ctx.strokeStyle = 'rgba(70, 95, 130, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 140; y < h - 50; y += 54) {
    ctx.beginPath(); ctx.moveTo(45, y); ctx.lineTo(w - 45, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(w * 0.64, 110); ctx.lineTo(w * 0.64, h - 45); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.5, 36); ctx.lineTo(w * 0.5, h - 36); ctx.stroke();

  ctx.fillStyle = '#291d14';
  ctx.font = "700 42px 'Hind Siliguri', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('নবাব এস্টেট · ঋণের খাতা (১৯০৭–১৯১১)', w / 2, 92);

  ctx.textAlign = 'left';
  ctx.font = "600 32px 'Hind Siliguri', sans-serif";
  ctx.fillText('বঙ্গভঙ্গ রদ — রাজধানী কলকাতায়', 72, 184);
  ctx.fillText('সরকারি ঋণ ও সুদ (কোর্ট অব ওয়ার্ডস)', 72, 292);
  ctx.fillText('জমিদারি আয় হ্রাস ও ব্যয় ভার', 72, 400);
  ctx.fillText('প্রাসাদ রক্ষণাবেক্ষণ সংকট', 72, 508);

  ctx.fillStyle = '#b91c1c';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText('− ১৪,০০,০০০ টাকা', w * 0.66, 292);
  ctx.fillText('বকেয়া ঋণ!', w * 0.66, 400);

  // Diagonal crimson stamp: COURT OF WARDS
  ctx.save();
  ctx.translate(w * 0.65, h * 0.72);
  ctx.rotate(-0.22);
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.8)';
  ctx.lineWidth = 8;
  ctx.strokeRect(-220, -48, 440, 96);
  ctx.fillStyle = 'rgba(185, 28, 28, 0.85)';
  ctx.textAlign = 'center';
  ctx.font = "700 40px 'Poppins', sans-serif";
  ctx.fillText('COURT OF WARDS', 0, 14);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * French Tricolore / Bourbon Commercial Pennant Flag Texture for Cue 4 (1740s French Trading Factory).
 */
export function getFrenchFlagTexture(): THREE.CanvasTexture {
  const key = 'flag_french_factory';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 320;
  const [c, ctx] = makeCanvas(w, h);
  // Royal Bourbon white-and-navy merchant ensign with golden fleur-de-lis medallions
  ctx.fillStyle = '#1e3a6e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f8f5ee';
  ctx.fillRect(0, h * 0.36, w, h * 0.28);
  ctx.fillRect(w * 0.42, 0, w * 0.16, h);
  ctx.fillStyle = '#eab308';
  [
    [w * 0.22, h * 0.2],
    [w * 0.78, h * 0.2],
    [w * 0.22, h * 0.8],
    [w * 0.78, h * 0.8],
  ].forEach(([fx, fy]) => {
    ctx.beginPath(); ctx.arc(fx, fy, 22, 0, Math.PI * 2); ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}
