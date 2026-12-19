import * as THREE from 'three';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function configureTex(tex: THREE.CanvasTexture, repeatX = 1, repeatY = 1, isColor = true): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const cache: Record<string, THREE.CanvasTexture> = {};

/**
 * Dark monochrome wood plank floorboards with subtle grain & matte-satin reflections
 */
export function getMonoWoodFloorTexture(): THREE.CanvasTexture {
  if (cache.woodFloor) return cache.woodFloor;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(101);

  ctx.fillStyle = '#181818';
  ctx.fillRect(0, 0, size, size);

  const planks = 8;
  const ph = size / planks;
  for (let i = 0; i < planks; i++) {
    const shade = Math.round(20 + rand() * 20);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, i * ph + 1, size, ph - 2);

    // Fine wood fiber streaks
    for (let s = 0; s < 52; s++) {
      const y = i * ph + 2 + rand() * (ph - 4);
      const a = 0.04 + rand() * 0.10;
      const g = rand() > 0.5 ? 60 : 8;
      ctx.strokeStyle = `rgba(${g},${g},${g},${a})`;
      ctx.lineWidth = 0.8 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        size * 0.3,
        y + (rand() - 0.5) * 3,
        size * 0.7,
        y + (rand() - 0.5) * 3,
        size,
        y
      );
      ctx.stroke();
    }

    // Cross joint seam
    const jx = Math.floor(rand() * size);
    ctx.fillStyle = '#080808';
    ctx.fillRect(jx, i * ph, 2, ph);
    ctx.fillRect(0, i * ph, size, 2);
  }

  cache.woodFloor = configureTex(new THREE.CanvasTexture(canvas), 3, 3, true);
  return cache.woodFloor;
}

/**
 * Monochrome rough plaster wall with moody chiaroscuro blotches
 */
export function getMonoPlasterTexture(): THREE.CanvasTexture {
  if (cache.plaster) return cache.plaster;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(202);

  ctx.fillStyle = '#1b1b1b';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 88;
    const shade = Math.round(14 + rand() * 34);
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, `rgba(${shade},${shade},${shade},0.22)`);
    grad.addColorStop(1, `rgba(${shade},${shade},${shade},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Subtle fine stucco speckle
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const g = rand() > 0.5 ? 58 : 8;
    ctx.fillStyle = `rgba(${g},${g},${g},${0.06 + rand() * 0.08})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  cache.plaster = configureTex(new THREE.CanvasTexture(canvas), 2, 2, true);
  return cache.plaster;
}

/**
 * Soft monochrome linen weave texture for bedsheet & blanket
 */
export function getMonoLinenTexture(baseShade = 68, repeat = 4): THREE.CanvasTexture {
  const key = `linen_${baseShade}_${repeat}`;
  if (cache[key]) return cache[key];
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(303 + baseShade);

  ctx.fillStyle = `rgb(${baseShade},${baseShade},${baseShade})`;
  ctx.fillRect(0, 0, size, size);

  // Subtle crosshatch woven linen threads
  for (let i = 0; i < size; i += 4) {
    const a = 0.05 + rand() * 0.07;
    const hi = Math.min(255, baseShade + 22);
    const lo = Math.max(0, baseShade - 20);
    ctx.fillStyle = `rgba(${hi},${hi},${hi},${a})`;
    ctx.fillRect(i, 0, 1.2, size);
    ctx.fillStyle = `rgba(${lo},${lo},${lo},${a * 0.9})`;
    ctx.fillRect(0, i, size, 1.2);
  }

  // Soft organic fabric fold shading
  for (let i = 0; i < 40; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 30 + rand() * 110;
    const shade = Math.max(0, Math.min(255, Math.round(baseShade + (rand() - 0.5) * 32)));
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, `rgba(${shade},${shade},${shade},0.22)`);
    grad.addColorStop(1, `rgba(${shade},${shade},${shade},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  cache[key] = configureTex(new THREE.CanvasTexture(canvas), repeat, repeat, true);
  return cache[key];
}

/**
 * Detailed woven monochrome pillow texture with soft crease shadows & subtle damp tear ring
 */
export function getPillowTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  if (cache.pillowMap && cache.pillowBump && cache.pillowRough) {
    return { map: cache.pillowMap, bumpMap: cache.pillowBump, roughnessMap: cache.pillowRough };
  }
  const size = 1024;

  // Color map
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d')!;
  const rand = mulberry32(404);

  const bg = ctx.createRadialGradient(size * 0.5, size * 0.48, 80, size * 0.5, size * 0.5, size * 0.62);
  bg.addColorStop(0, '#5a5a5a');
  bg.addColorStop(0.55, '#464646');
  bg.addColorStop(1, '#262626');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle organic woven cotton texture (soft multi-scale noise, zero moire stripes!)
  for (let i = 0; i < 14000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 3.5;
    const h = 1 + rand() * 3.5;
    const a = 0.02 + rand() * 0.035;
    const g = rand() > 0.5 ? 200 : 18;
    ctx.fillStyle = `rgba(${g},${g},${g},${a})`;
    ctx.fillRect(x, y, w, h);
  }

  // Soft pillow crease folds radiating from center depression
  const cx = size * 0.50;
  const cy = size * 0.50;
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    const len = 180 + rand() * 240;
    const x1 = cx + Math.cos(ang) * (50 + rand() * 35);
    const y1 = cy + Math.sin(ang) * (40 + rand() * 30);
    const x2 = cx + Math.cos(ang) * len;
    const y2 = cy + Math.sin(ang) * len;
    const w = 16 + rand() * 28;
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, 'rgba(18,18,18,0.28)');
    grad.addColorStop(0.5, 'rgba(120,120,120,0.08)');
    grad.addColorStop(1, 'rgba(18,18,18,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Subtle stitched seam border
  ctx.strokeStyle = 'rgba(200,200,200,0.16)';
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, size - 96, size - 96);
  ctx.setLineDash([]);

  // Damp teardrop soak mark around center
  const damp = ctx.createRadialGradient(cx + 12, cy - 8, 6, cx + 12, cy - 8, 92);
  damp.addColorStop(0, 'rgba(16,16,16,0.52)');
  damp.addColorStop(0.45, 'rgba(24,24,24,0.34)');
  damp.addColorStop(0.75, 'rgba(30,30,30,0.14)');
  damp.addColorStop(1, 'rgba(30,30,30,0)');
  ctx.fillStyle = damp;
  ctx.beginPath();
  ctx.ellipse(cx + 12, cy - 8, 96, 82, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Bump map (soft cotton grain + center depression, no periodic moire lines)
  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const g = rand() > 0.5 ? 168 : 96;
    bCtx.fillStyle = `rgba(${g},${g},${g},0.16)`;
    bCtx.fillRect(x, y, 2.5, 2.5);
  }
  const depress = bCtx.createRadialGradient(cx, cy, 10, cx, cy, 220);
  depress.addColorStop(0, 'rgba(20,20,20,0.65)');
  depress.addColorStop(1, 'rgba(128,128,128,0)');
  bCtx.fillStyle = depress;
  bCtx.fillRect(0, 0, size, size);

  // Roughness map (damp spot slightly smoother so moonlight catches it!)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = '#dedede'; // matte cotton ~0.87
  rCtx.fillRect(0, 0, size, size);
  const dampR = rCtx.createRadialGradient(cx + 12, cy - 8, 6, cx + 12, cy - 8, 86);
  dampR.addColorStop(0, 'rgba(70,70,70,0.85)');
  dampR.addColorStop(0.55, 'rgba(110,110,110,0.55)');
  dampR.addColorStop(1, 'rgba(222,222,222,0)');
  rCtx.fillStyle = dampR;
  rCtx.beginPath();
  rCtx.ellipse(cx + 12, cy - 8, 92, 78, 0.25, 0, Math.PI * 2);
  rCtx.fill();

  cache.pillowMap = configureTex(new THREE.CanvasTexture(cCanvas), 1, 1, true);
  cache.pillowBump = configureTex(new THREE.CanvasTexture(bCanvas), 1, 1, false);
  cache.pillowRough = configureTex(new THREE.CanvasTexture(rCanvas), 1, 1, false);
  return { map: cache.pillowMap, bumpMap: cache.pillowBump, roughnessMap: cache.pillowRough };
}

/**
 * Authentic monochrome Islamic Prayer Mat (Jainamaz) woven texture
 * Pure charcoal, soft silver-grey, crisp pale border & mihrab arch motif
 */
export function getPrayerMatTexture(): THREE.CanvasTexture {
  if (cache.prayerMat) return cache.prayerMat;
  const w = 512;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(505);

  // Deep charcoal velvet base
  ctx.fillStyle = '#1f1f1f';
  ctx.fillRect(0, 0, w, h);

  // Subtle woven rug nap
  for (let y = 0; y < h; y += 2) {
    const shade = 26 + Math.round(rand() * 14);
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`;
    ctx.fillRect(0, y, w, 1);
  }

  // Outer silver-grey border frame
  ctx.strokeStyle = '#929292';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 34, w - 48, h - 68);

  // Geometric diamond border band
  ctx.strokeStyle = '#6c6c6c';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 58, w - 96, h - 116);
  ctx.strokeStyle = '#b4b4b4';
  ctx.lineWidth = 2;
  for (let x = 62; x < w - 62; x += 28) {
    for (const yy of [46, h - 46]) {
      ctx.beginPath();
      ctx.moveTo(x, yy - 8);
      ctx.lineTo(x + 9, yy);
      ctx.lineTo(x, yy + 8);
      ctx.lineTo(x - 9, yy);
      ctx.closePath();
      ctx.stroke();
    }
  }
  for (let y = 78; y < h - 78; y += 28) {
    for (const xx of [36, w - 36]) {
      ctx.beginPath();
      ctx.moveTo(xx, y - 8);
      ctx.lineTo(xx + 8, y);
      ctx.lineTo(xx, y + 8);
      ctx.lineTo(xx - 8, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Inner dark velvet field
  ctx.fillStyle = '#171717';
  ctx.fillRect(68, 86, w - 136, h - 172);

  // Mihrab pointed arch toward top (qibla direction)
  const archX = w / 2;
  const archTop = 148;
  const archSpring = 390;
  const archBot = h - 148;
  const halfW = 148;

  // Outer arch halo
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(archX - halfW, archBot);
  ctx.lineTo(archX - halfW, archSpring);
  ctx.quadraticCurveTo(archX - halfW, archTop + 100, archX, archTop);
  ctx.quadraticCurveTo(archX + halfW, archTop + 100, archX + halfW, archSpring);
  ctx.lineTo(archX + halfW, archBot);
  ctx.closePath();
  ctx.stroke();

  // Inner fine arch
  ctx.strokeStyle = '#737373';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(archX - (halfW - 18), archBot - 18);
  ctx.lineTo(archX - (halfW - 18), archSpring + 6);
  ctx.quadraticCurveTo(archX - (halfW - 18), archTop + 114, archX, archTop + 26);
  ctx.quadraticCurveTo(archX + (halfW - 18), archTop + 114, archX + (halfW - 18), archSpring + 6);
  ctx.lineTo(archX + (halfW - 18), archBot - 18);
  ctx.closePath();
  ctx.stroke();

  // Subtle hanging lantern medallion inside mihrab arch
  ctx.strokeStyle = '#b0b0b0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(archX, archTop + 28);
  ctx.lineTo(archX, archTop + 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(archX, archTop + 150, 14, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Quiet geometric star center
  const sy = h * 0.57;
  ctx.strokeStyle = 'rgba(200,200,200,0.45)';
  ctx.lineWidth = 2.5;
  for (const rot of [0, Math.PI / 4]) {
    ctx.save();
    ctx.translate(archX, sy);
    ctx.rotate(rot);
    ctx.strokeRect(-42, -42, 84, 84);
    ctx.restore();
  }

  // Subtle vertical carpet grain
  for (let i = 0; i < 1600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const g = rand() > 0.5 ? 200 : 10;
    ctx.fillStyle = `rgba(${g},${g},${g},0.05)`;
    ctx.fillRect(x, y, 1, 3);
  }

  cache.prayerMat = configureTex(new THREE.CanvasTexture(canvas), 1, 1, true);
  cache.prayerMat.wrapS = THREE.ClampToEdgeWrapping;
  cache.prayerMat.wrapT = THREE.ClampToEdgeWrapping;
  return cache.prayerMat;
}

/**
 * Grey misty daytime street asphalt with subtle damp sheen & crosswalk lines
 */
export function getMonoStreetTexture(): THREE.CanvasTexture {
  if (cache.street) return cache.street;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(606);

  ctx.fillStyle = '#525252';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const shade = Math.round(52 + rand() * 58);
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.28)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle longitudinal tire wear & damp sheen streaks
  for (let i = 0; i < 16; i++) {
    const x = rand() * size;
    const w = 8 + rand() * 26;
    const shade = rand() > 0.5 ? 108 : 60;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.09)`;
    ctx.fillRect(x, 0, w, size);
  }

  cache.street = configureTex(new THREE.CanvasTexture(canvas), 4, 8, true);
  return cache.street;
}

/**
 * Soft radial monochrome bokeh/dust particle texture
 */
export function getDustSpriteTexture(): THREE.CanvasTexture {
  if (cache.dust) return cache.dust;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.45)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.10)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  cache.dust = new THREE.CanvasTexture(canvas);
  cache.dust.needsUpdate = true;
  return cache.dust;
}

/**
 * Facade window grid texture for monochrome misty street buildings
 */
export function getMonoBuildingTexture(): THREE.CanvasTexture {
  if (cache.building) return cache.building;
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(707);

  ctx.fillStyle = '#5c5c5c';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal concrete bands
  for (let y = 0; y < h; y += 32) {
    ctx.fillStyle = 'rgba(40,40,40,0.22)';
    ctx.fillRect(0, y, w, 4);
  }
  // Faint matte recessed windows (no bright colors, pure moody grey)
  for (let r = 1; r < 15; r++) {
    for (let c = 0; c < 4; c++) {
      const shade = Math.round(52 + rand() * 38);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(18 + c * 58, r * 32 + 6, 36, 20);
    }
  }
  cache.building = configureTex(new THREE.CanvasTexture(canvas), 1, 1, true);
  return cache.building;
}

/**
 * Monochrome crocheted/embroidered Islamic Tupi (prayer cap) texture + bumpMap
 * Classic diamond lattice & ribbed knit band in soft silver-grey on muted charcoal/off-white.
 */
export function getTupiCrochetTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  if (cache.tupiMap && cache.tupiBump) {
    return { map: cache.tupiMap, bumpMap: cache.tupiBump };
  }
  const w = 512;
  const h = 256;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = w;
  cCanvas.height = h;
  const ctx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext('2d')!;

  // Soft muted silver-grey base knit
  ctx.fillStyle = '#9c9c9c';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Subtle horizontal knit rows across whole cap
  for (let y = 0; y < h; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(20,20,20,0.14)';
    ctx.fillRect(0, y, w, 2);
    bCtx.fillStyle = y % 12 === 0 ? 'rgba(235,235,235,0.35)' : 'rgba(40,40,40,0.35)';
    bCtx.fillRect(0, y, w, 2);
  }

  // Lower embroidered geometric diamond band (around y = 148..224 -> bottom edge of cap)
  ctx.fillStyle = '#7e7e7e';
  ctx.fillRect(0, 148, w, 78);
  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 148);
  ctx.lineTo(w, 148);
  ctx.moveTo(0, 226);
  ctx.lineTo(w, 226);
  ctx.stroke();

  bCtx.strokeStyle = '#efefef';
  bCtx.lineWidth = 3;
  bCtx.beginPath();
  bCtx.moveTo(0, 148);
  bCtx.lineTo(w, 148);
  bCtx.moveTo(0, 226);
  bCtx.lineTo(w, 226);
  bCtx.stroke();

  // Traditional diamond crochet motif with tiny dark eyelet centers
  const step = 32;
  for (let x = 0; x < w; x += step) {
    const cx = x + step * 0.5;
    const cy = 187;
    ctx.strokeStyle = '#ededed';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26);
    ctx.lineTo(cx + 13, cy);
    ctx.lineTo(cx, cy + 26);
    ctx.lineTo(cx - 13, cy);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#383838';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
    ctx.fill();

    bCtx.strokeStyle = '#ffffff';
    bCtx.lineWidth = 3;
    bCtx.beginPath();
    bCtx.moveTo(cx, cy - 26);
    bCtx.lineTo(cx + 13, cy);
    bCtx.lineTo(cx, cy + 26);
    bCtx.lineTo(cx - 13, cy);
    bCtx.closePath();
    bCtx.stroke();

    bCtx.fillStyle = '#181818';
    bCtx.beginPath();
    bCtx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Upper ring of delicate stitched eyelets
  for (let x = 0; x < w; x += 24) {
    const cx = x + 12;
    ctx.strokeStyle = '#dcdcdc';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, 108, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#484848';
    ctx.beginPath();
    ctx.arc(cx, 108, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine lower rim ribbing
  for (let x = 0; x < w; x += 8) {
    ctx.fillStyle = 'rgba(240,240,240,0.22)';
    ctx.fillRect(x, 228, 3, 28);
    bCtx.fillStyle = 'rgba(255,255,255,0.45)';
    bCtx.fillRect(x, 228, 3, 28);
  }

  cache.tupiMap = configureTex(new THREE.CanvasTexture(cCanvas), 1, 1, true);
  cache.tupiBump = configureTex(new THREE.CanvasTexture(bCanvas), 1, 1, false);
  return { map: cache.tupiMap, bumpMap: cache.tupiBump };
}
