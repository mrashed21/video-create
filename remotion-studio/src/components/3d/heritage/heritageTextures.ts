import * as THREE from 'three';

export type HeritageEra = 'mughal' | 'british' | 'pakistan' | 'bangladesh' | 'present';
export type BuildingCondition = 'fresh' | 'weathered' | 'ruined' | 'restored';

export interface TexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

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
 * Procedural Mughal thin-brick terracotta wall diffuse + bump texture.
 */
export function getBrickTextures(
  condition: BuildingCondition,
  repeatX = 2,
  repeatY = 2
): TexturePair {
  const key = `brick:${condition}:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(condition === 'fresh' ? 101 : condition === 'weathered' ? 202 : condition === 'ruined' ? 303 : 404);

  const mortarColors: Record<BuildingCondition, string> = {
    fresh: '#d8c5ae',
    weathered: '#9d8a75',
    ruined: '#726354',
    restored: '#cdb69b',
  };
  const baseHues: Record<BuildingCondition, [number, number, number]> = {
    fresh: [168, 78, 52],
    weathered: [134, 67, 49],
    ruined: [108, 58, 44],
    restored: [162, 74, 50],
  };

  dctx.fillStyle = mortarColors[condition];
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, size, size);

  const [br, bg, bb] = baseHues[condition];
  const rows = 24;
  const cols = 10;
  const rowH = size / rows;
  const colW = size / cols;
  const gap = 2.4;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const v = (rand() - 0.5) * 34;
      const warm = (rand() - 0.5) * 14;
      const cr = Math.max(30, Math.min(235, Math.round(br + v + warm)));
      const cg = Math.max(20, Math.min(210, Math.round(bg + v * 0.65)));
      const cb = Math.max(15, Math.min(190, Math.round(bb + v * 0.55)));

      dctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      dctx.fillRect(x + gap * 0.5, y + gap * 0.5, colW - gap, rowH - gap);

      // Subtle brick grain
      const bVal = Math.round(180 + (rand() - 0.5) * 45);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(x + gap * 0.5, y + gap * 0.5, colW - gap, rowH - gap);
    }
  }

  // Weathering streaks & moss for weathered/ruined
  if (condition === 'weathered' || condition === 'ruined') {
    const streakCount = condition === 'ruined' ? 55 : 24;
    for (let i = 0; i < streakCount; i++) {
      const sx = rand() * size;
      const sw = 12 + rand() * 44;
      const sh = 60 + rand() * 320;
      const sy = rand() * (size - sh * 0.4);
      const grad = dctx.createLinearGradient(sx, sy, sx, sy + sh);
      grad.addColorStop(0, `rgba(38, 30, 22, ${condition === 'ruined' ? 0.34 : 0.18})`);
      grad.addColorStop(1, 'rgba(38, 30, 22, 0)');
      dctx.fillStyle = grad;
      dctx.fillRect(sx, sy, sw, sh);
    }
    const mossCount = condition === 'ruined' ? 40 : 12;
    for (let i = 0; i < mossCount; i++) {
      const mx = rand() * size;
      const my = size * (0.35 + rand() * 0.65);
      const mr = 14 + rand() * 36;
      const mg = dctx.createRadialGradient(mx, my, 2, mx, my, mr);
      mg.addColorStop(0, `rgba(54, 76, 42, ${condition === 'ruined' ? 0.55 : 0.25})`);
      mg.addColorStop(1, 'rgba(54, 76, 42, 0)');
      dctx.fillStyle = mg;
      dctx.beginPath();
      dctx.arc(mx, my, mr, 0, Math.PI * 2);
      dctx.fill();
    }
  }

  // Subtle surface speckle on both maps
  for (let i = 0; i < 2400; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const dark = rand() > 0.5;
    dctx.fillStyle = dark ? 'rgba(20,12,8,0.08)' : 'rgba(255,240,220,0.06)';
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
 * Procedural Mughal lime plaster / sandstone wall diffuse + bump texture.
 */
export function getPlasterTextures(
  variant: 'cream' | 'sandstone' | 'interior' | 'weathered',
  repeatX = 2,
  repeatY = 2
): TexturePair {
  const key = `plaster:${variant}:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(variant === 'cream' ? 501 : variant === 'sandstone' ? 502 : variant === 'interior' ? 503 : 504);

  const bgMap = {
    cream: '#ebe3d3',
    sandstone: '#dfd1ba',
    interior: '#d8d0c1',
    weathered: '#bfb4a0',
  };
  dctx.fillStyle = bgMap[variant];
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Soft plaster trowel patches
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 58;
    const alpha = variant === 'weathered' ? 0.14 : 0.07;
    const shade = rand() > 0.5 ? `rgba(255,250,240,${alpha})` : `rgba(85,72,54,${alpha})`;
    const g = dctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, shade);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(x, y, r, 0, Math.PI * 2);
    dctx.fill();

    const bv = rand() > 0.5 ? 'rgba(200,200,200,0.12)' : 'rgba(60,60,60,0.12)';
    bctx.fillStyle = bv;
    bctx.beginPath();
    bctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bctx.fill();
  }

  // Subtle vertical rain/age streaks (just like Demo 1/2 interior & exterior plaster)
  const streaks = variant === 'weathered' ? 42 : 18;
  for (let i = 0; i < streaks; i++) {
    const x = rand() * size;
    const w = 6 + rand() * 24;
    const h = 100 + rand() * 340;
    const y = rand() * size * 0.5;
    const g = dctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, `rgba(74, 62, 48, ${variant === 'weathered' ? 0.24 : 0.1})`);
    g.addColorStop(1, 'rgba(74, 62, 48, 0)');
    dctx.fillStyle = g;
    dctx.fillRect(x, y, w, h);
  }

  const pair: TexturePair = {
    map: toTexture(diffC, repeatX, repeatY, true),
    bumpMap: toTexture(bumpC, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Procedural lush grass lawn texture.
 */
export function getGrassTexture(repeatX = 12, repeatY = 12, muted = false): THREE.CanvasTexture {
  const key = `grass:${repeatX}:${repeatY}:${muted}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(muted ? 701 : 702);

  ctx.fillStyle = muted ? '#4b5f3d' : '#4a7a42';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 450; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 44;
    ctx.fillStyle = rand() > 0.5
      ? (muted ? 'rgba(92,108,68,0.16)' : 'rgba(104,158,76,0.16)')
      : (muted ? 'rgba(42,52,32,0.18)' : 'rgba(38,76,34,0.18)');
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine blade stipple
  for (let i = 0; i < 4000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(150,190,100,0.14)' : 'rgba(22,48,20,0.14)';
    ctx.fillRect(x, y, 2, 5);
  }

  const tex = toTexture(c, repeatX, repeatY, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Procedural stone/brick courtyard pathway texture.
 */
export function getCourtyardTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  const key = `courtyard:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(808);
  ctx.fillStyle = '#b9a386';
  ctx.fillRect(0, 0, size, size);

  const n = 8;
  const step = size / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = Math.round((rand() - 0.5) * 20);
      ctx.fillStyle = `rgb(${205 + v},${184 + v},${154 + v})`;
      ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
    }
  }
  const tex = toTexture(c, repeatX, repeatY, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Procedural checkered marble tile floor (inspired by Demo 2 interior courtroom).
 */
export function getCheckeredFloorTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  const key = `checker:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(909);
  const half = size / 2;
  const colors = ['#ece9e1', '#bab6ae'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      ctx.fillStyle = colors[(x + y) % 2];
      ctx.fillRect(x * half, y * half, half, half);
    }
  }
  // Subtle marble veining
  ctx.strokeStyle = 'rgba(110,104,96,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    const sx = rand() * size;
    const sy = rand() * size;
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx + 40, sy + 20, sx - 20, sy + 70, sx + 55, sy + 95);
    ctx.stroke();
  }
  const tex = toTexture(c, repeatX, repeatY, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Procedural dark teak wood plank texture + bump (Demo 1 table & Demo 2 courtroom).
 */
export function getWoodTextures(repeatX = 2, repeatY = 2): TexturePair {
  const key = `wood:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const [bc, bctx] = makeCanvas(size, size);
  const rand = seededRandom(612);

  ctx.fillStyle = '#472c1c';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const planks = 6;
  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    const shift = Math.round((rand() - 0.5) * 16);
    ctx.fillStyle = `rgb(${76 + shift},${47 + Math.round(shift * 0.6)},${30 + Math.round(shift * 0.4)})`;
    ctx.fillRect(0, y0 + 2, size, ph - 3);
    // Fine horizontal wood grain lines
    for (let g = 0; g < 28; g++) {
      const gy = y0 + 3 + rand() * (ph - 6);
      ctx.fillStyle = rand() > 0.5 ? 'rgba(28,14,6,0.22)' : 'rgba(130,86,52,0.14)';
      ctx.fillRect(0, gy, size, 1.5 + rand() * 2);
      bctx.fillStyle = rand() > 0.5 ? 'rgba(40,40,40,0.3)' : 'rgba(210,210,210,0.2)';
      bctx.fillRect(0, gy, size, 1.5);
    }
    // Plank seam
    ctx.fillStyle = '#1e1008';
    ctx.fillRect(0, y0, size, 3);
    bctx.fillStyle = '#181818';
    bctx.fillRect(0, y0, size, 3);
  }

  const pair: TexturePair = {
    map: toTexture(c, repeatX, repeatY, true),
    bumpMap: toTexture(bc, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Water ripple bump map for Buriganga River & reflecting pool.
 */
export function getWaterBumpTexture(repeatX = 10, repeatY = 10): THREE.CanvasTexture {
  const key = `waterbump:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  const rand = seededRandom(4242);
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rw = 16 + rand() * 44;
    const rh = 3 + rand() * 6;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(235,235,235,0.28)' : 'rgba(25,25,25,0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = toTexture(c, repeatX, repeatY, false);
  cache.set(key, tex);
  return tex;
}

/**
 * Era-accurate waving flag CanvasTexture.
 */
export function getFlagTexture(era: HeritageEra): THREE.CanvasTexture {
  const key = `flag:${era}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 320;
  const [c, ctx] = makeCanvas(w, h);

  if (era === 'mughal') {
    ctx.fillStyle = '#0b663f';
    ctx.fillRect(0, 0, w, h);
    // Gold border trim
    ctx.strokeStyle = '#e8ba4a';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    // Gold crescent + radiant sun disc
    ctx.fillStyle = '#f4c648';
    ctx.beginPath();
    ctx.arc(w * 0.44, h * 0.5, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b663f';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4c648';
    ctx.beginPath();
    ctx.arc(w * 0.65, h * 0.5, 24, 0, Math.PI * 2);
    ctx.fill();
  } else if (era === 'british') {
    // Union Jack
    ctx.fillStyle = '#182b6e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, h);
    ctx.moveTo(w, 0); ctx.lineTo(0, h);
    ctx.stroke();
    ctx.strokeStyle = '#c8102e';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, h);
    ctx.moveTo(w, 0); ctx.lineTo(0, h);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h * 0.36, w, h * 0.28);
    ctx.fillRect(w * 0.41, 0, w * 0.18, h);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(0, h * 0.41, w, h * 0.18);
    ctx.fillRect(w * 0.445, 0, w * 0.11, h);
  } else if (era === 'pakistan') {
    ctx.fillStyle = '#0f5432';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f4f4f0';
    ctx.fillRect(0, 0, w * 0.25, h);
    ctx.fillStyle = '#f4f4f0';
    ctx.beginPath();
    ctx.arc(w * 0.62, h * 0.5, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f5432';
    ctx.beginPath();
    ctx.arc(w * 0.665, h * 0.45, 58, 0, Math.PI * 2);
    ctx.fill();
    // 5-point star
    ctx.fillStyle = '#f4f4f0';
    ctx.beginPath();
    const sx = w * 0.725;
    const sy = h * 0.39;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 22 : 9;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      else ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    // Bangladesh
    ctx.fillStyle = '#006a4e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f42a41';
    ctx.beginPath();
    ctx.arc(w * 0.45, h * 0.5, h * 0.31, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle fabric weave shading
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
 * High-res antique parchment map of Bengal -> Delhi (1678) for Cue 4 (Demo 1 table map style!).
 */
export function getBengalMapTexture(): THREE.CanvasTexture {
  const key = 'bengal_map_1678';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(1678);

  // Aged warm parchment base
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.48, 80, size * 0.5, size * 0.5, size * 0.72);
  grad.addColorStop(0, '#ead9b3');
  grad.addColorStop(0.7, '#d8c295');
  grad.addColorStop(1, '#b89a67');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Paper fibers & antique age spots
  for (let i = 0; i < 600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 32;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130,96,52,0.06)' : 'rgba(255,248,230,0.05)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bay of Bengal sea area (bottom-right / bottom-center)
  ctx.fillStyle = 'rgba(148, 174, 178, 0.45)';
  ctx.beginPath();
  ctx.moveTo(size * 0.34, size);
  ctx.quadraticCurveTo(size * 0.46, size * 0.78, size * 0.58, size * 0.76);
  ctx.quadraticCurveTo(size * 0.72, size * 0.73, size * 0.85, size * 0.85);
  ctx.lineTo(size, size * 0.92);
  ctx.lineTo(size, size);
  ctx.closePath();
  ctx.fill();

  // Coastline ink contour
  ctx.strokeStyle = 'rgba(84, 62, 42, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size * 0.34, size);
  ctx.quadraticCurveTo(size * 0.46, size * 0.78, size * 0.58, size * 0.76);
  ctx.quadraticCurveTo(size * 0.72, size * 0.73, size * 0.85, size * 0.85);
  ctx.stroke();

  // Subtle lat/lon cartographic grid
  ctx.strokeStyle = 'rgba(98, 74, 46, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 8; i++) {
    const p = (size / 8) * i;
    ctx.beginPath(); ctx.moveTo(p, 36); ctx.lineTo(p, size - 36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, p); ctx.lineTo(size - 36, p); ctx.stroke();
  }

  // Highlighted Subah Bengal (সুবা বাংলা) region wash
  ctx.fillStyle = 'rgba(190, 128, 66, 0.22)';
  ctx.strokeStyle = 'rgba(130, 68, 36, 0.52)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size * 0.54, size * 0.48);
  ctx.lineTo(size * 0.77, size * 0.44);
  ctx.lineTo(size * 0.86, size * 0.62);
  ctx.lineTo(size * 0.82, size * 0.78);
  ctx.lineTo(size * 0.61, size * 0.74);
  ctx.lineTo(size * 0.51, size * 0.64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rivers (Ganga -> Padma -> Buriganga -> Meghna)
  ctx.strokeStyle = 'rgba(72, 114, 134, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size * 0.18, size * 0.28);
  ctx.bezierCurveTo(size * 0.34, size * 0.38, size * 0.48, size * 0.52, size * 0.70, size * 0.62);
  ctx.quadraticCurveTo(size * 0.75, size * 0.68, size * 0.72, size * 0.77);
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(size * 0.78, size * 0.36);
  ctx.quadraticCurveTo(size * 0.74, size * 0.50, size * 0.71, size * 0.62);
  ctx.stroke();

  // Decorative vintage double border
  ctx.strokeStyle = '#5c4228';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, size - 56, size - 56);
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, size - 80, size - 80);

  // Compass rose (bottom-left)
  const cx = 145;
  const cy = size - 150;
  ctx.strokeStyle = '#5c4228';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? 52 : 34;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a311a';
  ctx.font = "700 22px 'Poppins', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - 58);

  // Bangla & Mughal Historical Place Labels
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3b2412';
  ctx.font = "700 42px 'Hind Siliguri', sans-serif";
  ctx.fillText('সুবা বাংলা · ১৬৭৮', size * 0.68, size * 0.20);

  ctx.font = "700 34px 'Hind Siliguri', sans-serif";
  ctx.fillStyle = '#7c1d18';
  ctx.fillText('ঢাকা (লালবাগ)', size * 0.72, size * 0.665);

  ctx.fillStyle = '#3b2412';
  ctx.font = "700 32px 'Hind Siliguri', sans-serif";
  ctx.fillText('দিল্লি', size * 0.21, size * 0.35);

  ctx.fillStyle = '#593e24';
  ctx.font = "700 25px 'Hind Siliguri', sans-serif";
  ctx.fillText('মুর্শিদাবাদ', size * 0.54, size * 0.585);
  ctx.fillText('রাজশাহী', size * 0.60, size * 0.50);
  ctx.fillText('চট্টগ্রাম', size * 0.85, size * 0.72);
  ctx.fillText('আগ্রা', size * 0.29, size * 0.42);
  ctx.fillText('পাটনা', size * 0.44, size * 0.47);

  ctx.fillStyle = '#44606b';
  ctx.font = "700 30px 'Hind Siliguri', sans-serif";
  ctx.fillText('বঙ্গোপসাগর', size * 0.66, size * 0.90);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Custom signboard texture (e.g., 1910 Archaeology board, museum plaque, fort gate plaque).
 */
export function getSignboardTexture(
  title: string,
  subtitle: string,
  bg = '#f5eedc',
  fg = '#231a12',
  border = '#5c3b20'
): THREE.CanvasTexture {
  const key = `sign:${title}:${subtitle}:${bg}:${fg}:${border}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "700 44px 'Hind Siliguri', sans-serif";
  ctx.fillText(title, w / 2, h * 0.41);
  ctx.font = "700 30px 'Hind Siliguri', 'Poppins', sans-serif";
  ctx.fillStyle = border;
  ctx.fillText(subtitle, w / 2, h * 0.70);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Framed painting canvas texture for Diwan-i-Aam Museum interior.
 */
export function getMuseumPaintingTexture(variant: 0 | 1 | 2): THREE.CanvasTexture {
  const key = `painting:${variant}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 384;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);

  // Warm archival sky + ground
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, variant === 0 ? '#7aa4bd' : variant === 1 ? '#c79a6b' : '#8cb3a6');
  sky.addColorStop(1, '#eadcc2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#5c7c4a';
  ctx.fillRect(0, h * 0.64, w, h * 0.36);

  // Simple artistic silhouette of Lalbagh / Pari Bibi / River
  ctx.fillStyle = variant === 1 ? '#d8cbb8' : '#a85138';
  ctx.fillRect(w * 0.16, h * 0.42, w * 0.68, h * 0.25);
  ctx.fillStyle = variant === 1 ? '#b8855c' : '#e6dac5';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.42, 42, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.3, h * 0.44, 24, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.7, h * 0.44, 24, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2d1c16';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.67, 22, Math.PI, 0);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Procedural Dhaka high-rise apartment facade texture with subtle windows & balconies
 * (matches Demo 1 & 2 distant cityscape realism!).
 */
export function getSkylineBuildingTexture(baseColor: string): THREE.CanvasTexture {
  const key = `skyline:${baseColor}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 256;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Subtle floor bands
  const floors = 14;
  const cols = 5;
  const fh = h / floors;
  const cw = w / cols;
  for (let f = 0; f < floors; f++) {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, f * fh, w, 3);
    for (let col = 0; col < cols; col++) {
      const wx = col * cw + 10;
      const wy = f * fh + 8;
      // Darkened window opening + slight sky reflection
      ctx.fillStyle = (f + col) % 3 === 0 ? 'rgba(42, 56, 70, 0.72)' : 'rgba(62, 74, 86, 0.62)';
      ctx.fillRect(wx, wy, cw - 20, fh - 16);
      ctx.fillStyle = 'rgba(220, 235, 248, 0.16)';
      ctx.fillRect(wx + 2, wy + 2, cw - 24, (fh - 20) * 0.45);
    }
  }

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}
