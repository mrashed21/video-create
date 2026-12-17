import * as THREE from 'three';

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
 * 4-Lane Padma Bridge Highway Asphalt Texture with crisp dashed lanes & yellow shoulders.
 */
export function getHighwayAsphaltTexture(repeatX = 8, repeatY = 1): THREE.CanvasTexture {
  const key = `padma_hwy:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);
  const rand = seededRandom(2022);

  ctx.fillStyle = '#30343b';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(10,12,15,0.08)';
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }

  // Yellow center median double lines
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, h / 2 - 12, w, 7);
  ctx.fillRect(0, h / 2 + 5, w, 7);

  // White dashed lane dividers (2 lanes each way = 4 lanes)
  ctx.fillStyle = '#e5e7eb';
  for (let x = 16; x < w; x += 84) {
    ctx.fillRect(x, h * 0.25 - 4, 44, 7);
    ctx.fillRect(x, h * 0.75 - 4, 44, 7);
  }

  // Solid edge lines
  ctx.fillRect(0, 20, w, 8);
  ctx.fillRect(0, h - 28, w, 8);

  const tex = toTexture(c, repeatX, repeatY, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Brushed Weather-Resistant Structural Steel Truss Texture for Padma Bridge spans.
 */
export function getSteelTrussTexture(): THREE.CanvasTexture {
  const key = 'padma_steel_truss';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(6150);

  ctx.fillStyle = '#8b98a8';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(25,32,42,0.09)';
    ctx.fillRect(rand() * size, rand() * size, 3, 2);
  }
  // Subtle bolted gusset seam lines
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, size - 16, size - 16);

  const tex = toTexture(c, 2, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Southern Bangladesh 21-District Connectivity Map (Mawa -> Jajira -> Barishal / Khulna / Mongla).
 */
export function getPadmaRouteMapTexture(mode: 'isolated_21' | 'connected_routes'): THREE.CanvasTexture {
  const key = `padma_map:${mode}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 768;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = mode === 'isolated_21' ? '#1c1917' : '#0b192c';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < w; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Highlighted South-West 21 Districts region
  ctx.fillStyle = mode === 'isolated_21' ? 'rgba(239, 68, 68, 0.22)' : 'rgba(34, 197, 94, 0.22)';
  ctx.strokeStyle = mode === 'isolated_21' ? '#f87171' : '#4ade80';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(440, 510, 290, 175, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mighty Padma River cutting across center
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(90, 240);
  ctx.quadraticCurveTo(480, 310, 920, 410);
  ctx.stroke();

  // Dhaka (north of Padma)
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(540, 155, 16, 0, Math.PI * 2); ctx.fill();
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('ঢাকা', 540, 120);

  if (mode === 'connected_routes') {
    const dests: Array<[number, number, string]> = [
      [510, 560, 'বরিশাল (২.৫ ঘণ্টা)'],
      [295, 500, 'খুলনা (৪ ঘণ্টা)'],
      [285, 620, 'মোংলা বন্দর'],
      [440, 405, 'ভাঙ্গা / জাজিরা'],
    ];
    // Glowing bridge crossing at Mawa-Jajira
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(535, 165);
    ctx.lineTo(500, 345);
    ctx.stroke();

    dests.forEach(([tx, ty, label]) => {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(500, 345);
      ctx.quadraticCurveTo((500 + tx) / 2, (345 + ty) / 2 - 20, tx, ty);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(tx, ty, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = "700 26px 'Hind Siliguri', sans-serif";
      ctx.fillText(label, tx, ty + 34);
    });
  } else {
    ctx.fillStyle = '#fca5a5';
    ctx.font = "700 36px 'Hind Siliguri', sans-serif";
    ctx.fillText('দক্ষিণ-পশ্চিমাঞ্চলের ২১ জেলা বিচ্ছিন্ন', 450, 515);
    ctx.fillStyle = '#f8fafc';
    ctx.font = "700 26px 'Hind Siliguri', sans-serif";
    ctx.fillText('মাওয়া — কাওড়াকান্দি ফেরি পারাপার', 520, 290);
  }

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Padma Bridge Engineering Blueprint Sheet (Cue 6).
 */
export function getPadmaBlueprintTexture(): THREE.CanvasTexture {
  const key = 'padma_blueprint';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#0c355e';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(147, 197, 253, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 32; i++) {
    const p = (size / 32) * i;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
  }

  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, size - 88, size - 88);

  // Truss elevation schematic
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 4;
  const yTop = 380;
  const yBot = 520;
  ctx.beginPath();
  ctx.moveTo(110, yTop); ctx.lineTo(914, yTop);
  ctx.moveTo(110, yBot); ctx.lineTo(914, yBot);
  for (let x = 110; x < 914; x += 67) {
    ctx.moveTo(x, yBot);
    ctx.lineTo(x + 33.5, yTop);
    ctx.lineTo(x + 67, yBot);
  }
  ctx.stroke();

  // Deep piles schematic
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 4;
  for (const px of [244, 512, 780]) {
    ctx.beginPath();
    ctx.moveTo(px - 18, yBot); ctx.lineTo(px - 34, 730);
    ctx.moveTo(px + 18, yBot); ctx.lineTo(px + 34, 730);
    ctx.stroke();
  }

  ctx.fillStyle = '#bae6fd';
  ctx.textAlign = 'center';
  ctx.font = "700 38px 'Hind Siliguri', sans-serif";
  ctx.fillText('পদ্মা বহুমুখী সেতু · মাওয়া–জাজিরা নকশা', size / 2, 140);
  ctx.fillStyle = '#fde047';
  ctx.font = "700 30px 'Hind Siliguri', sans-serif";
  ctx.fillText('দৈর্ঘ্য: ৬.১৫ কিমি · ৪১ স্প্যান · ৪২ পিয়ার · অনুমোদন: ১০,১৬১ কোটি', size / 2, 850);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Padma Bridge 16-Installment Repayment Grid Texture (Cue 22).
 */
export function getRepaymentGridTexture(paidCount = 16): THREE.CanvasTexture {
  const key = `padma_repay:${paidCount}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 680;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.font = "700 40px 'Hind Siliguri', sans-serif";
  ctx.fillText('অর্থ মন্ত্রণালয়ের ঋণ পরিশোধ (৩৫ বছর · ৩৬,০০০ কোটি)', w / 2, 78);

  const cols = 8;
  const rows = 3;
  const cellW = 104;
  const cellH = 112;
  const startX = (w - cols * (cellW + 12)) / 2;
  const startY = 140;
  const toBn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

  for (let i = 0; i < cols * rows; i++) {
    const r = Math.floor(i / cols);
    const col = i % cols;
    const x = startX + col * (cellW + 12);
    const y = startY + r * (cellH + 14);
    const paid = i < paidCount;
    ctx.fillStyle = paid ? '#15803d' : '#1e293b';
    ctx.fillRect(x, y, cellW, cellH);
    ctx.strokeStyle = paid ? '#4ade80' : '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, cellW, cellH);

    ctx.fillStyle = '#ffffff';
    ctx.font = "700 28px 'Hind Siliguri', sans-serif";
    ctx.fillText(`কিস্তি ${toBn(i + 1)}`, x + cellW / 2, y + 48);
    ctx.fillStyle = paid ? '#bbf7d0' : '#94a3b8';
    ctx.font = "700 32px 'Hind Siliguri', sans-serif";
    ctx.fillText(paid ? '✓' : '···', x + cellW / 2, y + 88);
  }

  ctx.fillStyle = '#4ade80';
  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillText('১৬ কিস্তিতে ২,৫১৬+ কোটি টাকা পরিশোধিত', w / 2, 595);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Simple World Bank / ADB / JICA / IsDB Plaque Texture (Cue 7).
 */
export function getDonorLogoTexture(label: string, bg: string, fg: string): THREE.CanvasTexture {
  const key = `padma_donor:${label}:${bg}:${fg}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 384;
  const h = 192;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "700 42px 'Poppins', 'Hind Siliguri', sans-serif";
  ctx.fillText(label, w / 2, h / 2);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}
