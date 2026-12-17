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
 * Architectural Glass Curtain Wall with Steel Mullions & Interior Glow (Day / Evening / Night / Empty).
 */
export function getGlassCurtainWallTextures(
  mode: 'day' | 'evening' | 'night' | 'dim_empty',
  repeatX = 4,
  repeatY = 2
): TexturePair {
  const key = `hsia_glass:${mode}:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(mode === 'evening' ? 2026 : mode === 'dim_empty' ? 2024 : 2023);

  // Sky / interior reflection gradient
  const grad = dctx.createLinearGradient(0, 0, 0, size);
  if (mode === 'day') {
    grad.addColorStop(0, '#5a97c7');
    grad.addColorStop(0.55, '#8ac0e2');
    grad.addColorStop(1, '#446782');
  } else if (mode === 'evening') {
    grad.addColorStop(0, '#304f72');
    grad.addColorStop(0.45, '#d99a54');
    grad.addColorStop(1, '#ffcf7d');
  } else if (mode === 'night') {
    grad.addColorStop(0, '#162844');
    grad.addColorStop(0.5, '#6d6250');
    grad.addColorStop(1, '#f4ba60');
  } else {
    // dim_empty (2024-26 silent hall)
    grad.addColorStop(0, '#3a4b5c');
    grad.addColorStop(0.55, '#596b78');
    grad.addColorStop(1, '#2b3640');
  }
  dctx.fillStyle = grad;
  dctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, size, size);

  // Subtle interior ceiling light rows visible through glass
  if (mode === 'evening' || mode === 'night') {
    for (let row = 0; row < 4; row++) {
      const ly = size * (0.22 + row * 0.2);
      const lg = dctx.createLinearGradient(0, ly - 16, 0, ly + 16);
      lg.addColorStop(0, 'rgba(255, 224, 150, 0)');
      lg.addColorStop(0.5, 'rgba(255, 232, 175, 0.55)');
      lg.addColorStop(1, 'rgba(255, 224, 150, 0)');
      dctx.fillStyle = lg;
      dctx.fillRect(0, ly - 16, size, 32);
    }
  }

  // Diagonal specular sky glint streaks
  for (let i = 0; i < 10; i++) {
    const sx = rand() * size;
    dctx.fillStyle = mode === 'day' ? 'rgba(255,255,255,0.14)' : 'rgba(255,235,195,0.08)';
    dctx.beginPath();
    dctx.moveTo(sx, 0);
    dctx.lineTo(sx + 48, 0);
    dctx.lineTo(sx - 90, size);
    dctx.lineTo(sx - 138, size);
    dctx.closePath();
    dctx.fill();
  }

  // Anodized dark titanium mullions (vertical & horizontal curtain wall grid)
  const cols = 8;
  const rows = 5;
  const cw = size / cols;
  const rh = size / rows;
  dctx.fillStyle = '#1e293b';
  bctx.fillStyle = '#e0e0e0';
  for (let c = 0; c <= cols; c++) {
    const x = c * cw - 4;
    dctx.fillRect(x, 0, 8, size);
    bctx.fillRect(x, 0, 8, size);
  }
  for (let r = 0; r <= rows; r++) {
    const y = r * rh - 3;
    dctx.fillRect(0, y, size, 6);
    bctx.fillRect(0, y, size, 6);
  }

  const pair: TexturePair = {
    map: toTexture(diffC, repeatX, repeatY, true),
    bumpMap: toTexture(bumpC, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Changi-inspired warm architectural timber-slat acoustic ceiling texture for Terminal 3 canopy soffit & atrium.
 */
export function getWoodCeilingTextures(repeatX = 4, repeatY = 3): TexturePair {
  const key = `hsia_wood_ceil:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as TexturePair;

  const size = 512;
  const [diffC, dctx] = makeCanvas(size, size);
  const [bumpC, bctx] = makeCanvas(size, size);
  const rand = seededRandom(8842);

  dctx.fillStyle = '#472c1a';
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#303030';
  bctx.fillRect(0, 0, size, size);

  const slats = 24;
  const sw = size / slats;
  for (let i = 0; i < slats; i++) {
    const v = Math.round((rand() - 0.5) * 26);
    dctx.fillStyle = `rgb(${176 + v}, ${122 + Math.round(v * 0.7)}, ${74 + Math.round(v * 0.45)})`;
    dctx.fillRect(i * sw + 3, 0, sw - 6, size);
    bctx.fillStyle = '#d4d4d4';
    bctx.fillRect(i * sw + 3, 0, sw - 6, size);
  }

  // Cross steel purlin shadow lines
  dctx.fillStyle = 'rgba(22, 16, 12, 0.36)';
  for (let y = 0; y < size; y += 128) {
    dctx.fillRect(0, y, size, 10);
  }

  const pair: TexturePair = {
    map: toTexture(diffC, repeatX, repeatY, true),
    bumpMap: toTexture(bumpC, repeatX, repeatY, false),
  };
  cache.set(key, pair);
  return pair;
}

/**
 * Realistic Airport Runway Asphalt with centerline markings, threshold bars & tire rubber streaks.
 */
export function getRunwayAsphaltTexture(repeatX = 4, repeatY = 1): THREE.CanvasTexture {
  const key = `hsia_runway:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);
  const rand = seededRandom(1432);

  ctx.fillStyle = '#2d3138';
  ctx.fillRect(0, 0, w, h);

  // Fine asphalt grain
  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(10,12,14,0.08)';
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }

  // Rubber touchdown streaks near center
  for (let i = 0; i < 42; i++) {
    const rx = rand() * w;
    const ry = h * (0.28 + rand() * 0.44);
    ctx.fillStyle = 'rgba(12, 14, 16, 0.25)';
    ctx.fillRect(rx, ry, 40 + rand() * 90, 4);
  }

  // Crisp white edge lines
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(0, 26, w, 12);
  ctx.fillRect(0, h - 38, w, 12);

  // Dashed runway centerline
  for (let x = 24; x < w; x += 128) {
    ctx.fillRect(x, h / 2 - 9, 76, 18);
  }

  // Yellow shoulder taxi edge line
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 56, w, 6);
  ctx.fillRect(0, h - 62, w, 6);

  const tex = toTexture(c, repeatX, repeatY, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Architectural Airport Nameplate Texture (1980 Dhaka -> 1983 Zia -> 2010 Hazrat Shahjalal -> T3).
 */
export function getTerminalNameplateTexture(
  mode: 'dhaka_1980' | 'zia_1983' | 'shahjalal_2010' | 't3_2026'
): THREE.CanvasTexture {
  const key = `hsia_sign:${mode}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 320;
  const [c, ctx] = makeCanvas(w, h);

  const styles = {
    dhaka_1980: {
      bg: '#134e4a',
      border: '#fcd34d',
      title: 'ঢাকা আন্তর্জাতিক বিমানবন্দর',
      sub: 'DHAKA INTERNATIONAL AIRPORT · ১৯৮০',
      fg: '#ffffff',
    },
    zia_1983: {
      bg: '#1e293b',
      border: '#94a3b8',
      title: 'জিয়া আন্তর্জাতিক বিমানবন্দর',
      sub: 'ZIA INTERNATIONAL AIRPORT · ১৯৮৩',
      fg: '#f8fafc',
    },
    shahjalal_2010: {
      bg: '#064e3b',
      border: '#facc15',
      title: 'হজরত শাহজালাল আন্তর্জাতিক বিমানবন্দর',
      sub: 'HAZRAT SHAHJALAL INTERNATIONAL AIRPORT · ২০১০',
      fg: '#ffffff',
    },
    t3_2026: {
      bg: '#0f172a',
      border: '#fbbf24',
      title: 'টার্মিনাল ৩ · হজরত শাহজালাল বিমানবন্দর',
      sub: 'TERMINAL 3 · ১৬ ডিসেম্বর ২০২৬',
      fg: '#fef3c7',
    },
  };
  const st = styles[mode];
  ctx.fillStyle = st.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = st.border;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = st.fg;
  ctx.font = "700 40px 'Hind Siliguri', sans-serif";
  ctx.fillText(st.title, w / 2, h * 0.42);
  ctx.fillStyle = st.border;
  ctx.font = "700 28px 'Hind Siliguri', 'Poppins', sans-serif";
  ctx.fillText(st.sub, w / 2, h * 0.73);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Dhaka Tejgaon -> Kurmitola Relocation Map Texture (Cue 5).
 */
export function getDhakaAirportMapTexture(): THREE.CanvasTexture {
  const key = 'hsia_dhaka_map';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);
  const rand = seededRandom(1965);

  const g = ctx.createRadialGradient(size / 2, size / 2, 80, size / 2, size / 2, size * 0.72);
  g.addColorStop(0, '#f3ebd4');
  g.addColorStop(0.75, '#dfd0ab');
  g.addColorStop(1, '#c4ad81');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Subtle cartographic grid
  ctx.strokeStyle = 'rgba(85, 68, 44, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    const p = (size / 8) * i;
    ctx.beginPath(); ctx.moveTo(p, 36); ctx.lineTo(p, size - 36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, p); ctx.lineTo(size - 36, p); ctx.stroke();
  }

  // Urban blocks around Tejgaon (south)
  ctx.fillStyle = 'rgba(130, 102, 74, 0.22)';
  for (let i = 0; i < 45; i++) {
    ctx.fillRect(size * 0.34 + (rand() - 0.5) * 280, size * 0.68 + (rand() - 0.5) * 180, 18 + rand() * 34, 14 + rand() * 26);
  }

  // Turag & Balu rivers framing Dhaka north
  ctx.strokeStyle = 'rgba(54, 114, 142, 0.62)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(size * 0.12, size * 0.24);
  ctx.quadraticCurveTo(size * 0.28, size * 0.42, size * 0.22, size * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size * 0.78, size * 0.18);
  ctx.quadraticCurveTo(size * 0.84, size * 0.52, size * 0.72, size * 0.88);
  ctx.stroke();

  // Airport Road spine from Tejgaon -> Kurmitola
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 7;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.moveTo(size * 0.50, size * 0.70);
  ctx.quadraticCurveTo(size * 0.51, size * 0.50, size * 0.50, size * 0.28);
  ctx.stroke();
  ctx.setLineDash([]);

  // Runway schematic icons
  ctx.fillStyle = '#334155';
  ctx.fillRect(size * 0.45, size * 0.68, 96, 14);
  ctx.fillStyle = '#065f46';
  ctx.fillRect(size * 0.40, size * 0.26, 200, 22);

  // Border
  ctx.strokeStyle = '#5c4228';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, size - 48, size - 48);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3b2412';
  ctx.font = "700 44px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা বিমানবন্দর স্থানান্তর মানচিত্র', size / 2, 86);

  ctx.fillStyle = '#7f1d1d';
  ctx.font = "700 38px 'Hind Siliguri', sans-serif";
  ctx.fillText('তেজগাঁও (পুরাতন)', size * 0.50, size * 0.78);

  ctx.fillStyle = '#065f46';
  ctx.font = "700 42px 'Hind Siliguri', sans-serif";
  ctx.fillText('কুর্মিটোলা (নতুন আন্তর্জাতিক)', size * 0.50, size * 0.20);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Architectural Blueprint Texture for Terminal 3 (Cue 10).
 */
export function getBlueprintT3Texture(): THREE.CanvasTexture {
  const key = 'hsia_blueprint_t3';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#0d3b66';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(147, 197, 253, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 32; i++) {
    const p = (size / 32) * i;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
  }

  // Sweeping T3 wing plan drawing
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, size - 96, size - 96);

  // Main terminal curved outline
  ctx.beginPath();
  ctx.moveTo(150, 420);
  ctx.quadraticCurveTo(512, 260, 874, 420);
  ctx.lineTo(834, 620);
  ctx.quadraticCurveTo(512, 540, 190, 620);
  ctx.closePath();
  ctx.stroke();

  // Boarding bridges schematic
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const bx = 220 + i * 82;
    ctx.beginPath(); ctx.moveTo(bx, 600); ctx.lineTo(bx, 700); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx, 725, 16, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.fillStyle = '#bae6fd';
  ctx.font = "700 38px 'Hind Siliguri', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('হজরত শাহজালাল বিমানবন্দর · টার্মিনাল ৩ নকশা', size / 2, 130);
  ctx.fillStyle = '#fde047';
  ctx.font = "700 32px 'Hind Siliguri', sans-serif";
  ctx.fillText('আয়তন: ২,৩০,০০০ বর্গমিটার · অনুমোদন: ১৩,৬১০ কোটি টাকা', size / 2, 860);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Architect Rohani Baharin Changi-Style Roof Sketch Texture (Cue 11).
 */
export function getChangiSketchTexture(): THREE.CanvasTexture {
  const key = 'hsia_changi_sketch';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 640;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#fbf7ee';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Sweeping aerodynamic wing canopy elevation sketch
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(90, 320);
  ctx.bezierCurveTo(280, 170, 744, 170, 934, 320);
  ctx.lineTo(870, 355);
  ctx.bezierCurveTo(690, 230, 334, 230, 154, 355);
  ctx.closePath();
  ctx.stroke();

  // Glass facade vertical mullions & diagonal V-struts
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  for (let x = 180; x <= 840; x += 55) {
    ctx.beginPath(); ctx.moveTo(x, 280); ctx.lineTo(x, 470); ctx.stroke();
  }
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  for (let x = 220; x <= 800; x += 110) {
    ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 32, 260); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x + 32, 260); ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.font = "700 36px 'Hind Siliguri', sans-serif";
  ctx.fillText('নকশা: স্থপতি রোহানি বাহারিন (সিঙ্গাপুর)', w / 2, 82);
  ctx.fillStyle = '#0369a1';
  ctx.font = "700 28px 'Hind Siliguri', sans-serif";
  ctx.fillText('চাঙ্গি ধাঁচের স্কাইলাইট ছাদ · জাইকা অর্থায়ন', w / 2, 550);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Flight Information Display System (FIDS) Board Texture.
 */
export function getFidsBoardTexture(mode: 'crowded' | 'empty' | 'victory_first'): THREE.CanvasTexture {
  const key = `hsia_fids:${mode}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#0a0f1d';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = mode === 'empty' ? '#475569' : '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = '#111c33';
  ctx.fillRect(20, 20, w - 40, 82);
  ctx.fillStyle = '#fde047';
  ctx.font = "700 40px 'Hind Siliguri', sans-serif";
  ctx.textAlign = 'left';
  ctx.fillText(
    mode === 'empty'
      ? 'টার্মিনাল ৩ · কার্যক্রম স্থগিত'
      : mode === 'victory_first'
      ? '১৬ ডিসেম্বর ২০২৬ · প্রথম উড্ডয়ন'
      : 'আন্তর্জাতিক বহির্গমন · DEPARTURES',
    44,
    74
  );

  const rows =
    mode === 'empty'
      ? [
          ['---', 'কোনো ফ্লাইট নির্ধারিত নেই', '--:--', 'বন্ধ'],
          ['---', 'পরিচালনা চুক্তি অপেক্ষমাণ', '--:--', 'অপেক্ষা'],
        ]
      : mode === 'victory_first'
      ? [
          ['BG 386', 'কুয়ালালামপুর (KUL)', '১৯:৫৫', 'BOARDING'],
          ['BG 388', 'সিঙ্গাপুর (SIN)', '২১:২০', 'ON TIME'],
          ['BG 384', 'ব্যাংকক (BKK)', '২২:৪০', 'ON TIME'],
        ]
      : [
          ['BG 201', 'লন্ডন (LHR)', '১০:৩০', 'DELAYED'],
          ['EK 583', 'দুবাই (DXB)', '১১:১৫', 'BOARDING'],
          ['QR 641', 'দোহা (DOH)', '১২:০০', 'CROWDED'],
        ];

  rows.forEach((r, idx) => {
    const ry = 158 + idx * 96;
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(30,41,59,0.65)' : 'rgba(15,23,42,0.65)';
    ctx.fillRect(30, ry - 44, w - 60, 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = "700 32px 'Poppins', sans-serif";
    ctx.fillText(r[0], 50, ry + 4);
    ctx.font = "700 34px 'Hind Siliguri', sans-serif";
    ctx.fillText(r[1], 220, ry + 4);
    ctx.fillText(r[2], 620, ry + 4);
    ctx.fillStyle = r[3] === 'DELAYED' || r[3] === 'বন্ধ' ? '#f87171' : '#4ade80';
    ctx.fillText(r[3], 780, ry + 4);
  });

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Global Aviation Route Map Texture Centered on Dhaka (Cue 22).
 */
export function getWorldRouteMapTexture(): THREE.CanvasTexture {
  const key = 'hsia_world_routes';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 640;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#091526';
  ctx.fillRect(0, 0, w, h);

  // Subtle lat/lon grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < w; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Stylized landmass silhouettes (Europe, Africa, Asia, Australia)
  ctx.fillStyle = '#1b3554';
  const blobs = [
    [180, 180, 130, 85], // Europe
    [220, 360, 110, 130], // Africa
    [480, 220, 260, 130], // Asia
    [790, 460, 95, 65], // Australia
  ];
  for (const [bx, by, rx, ry] of blobs) {
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dhaka hub
  const dx = 560;
  const dy = 290;
  const dests: Array<[number, number, string]> = [
    [185, 165, 'লন্ডন'],
    [350, 275, 'দুবাই'],
    [310, 295, 'রিয়াদ'],
    [665, 365, 'কুয়ালালামপুর'],
    [695, 390, 'সিঙ্গাপুর'],
    [775, 220, 'টোকিও'],
  ];

  dests.forEach(([tx, ty, label]) => {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.quadraticCurveTo((dx + tx) / 2, Math.min(dy, ty) - 70, tx, ty);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(tx, ty, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.font = "700 24px 'Hind Siliguri', sans-serif";
    ctx.fillText(label, tx + 12, ty - 8);
  });

  // Glowing Dhaka center
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(dx, dy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.font = "700 32px 'Hind Siliguri', sans-serif";
  ctx.fillText('ঢাকা (HSIA T3)', dx - 40, dy - 22);

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Japanese Flag Texture (for JICA / Japan Consortium Scenes).
 */
export function getJapanFlagTexture(): THREE.CanvasTexture {
  const key = 'hsia_japan_flag';
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 384;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#bc002d';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 74, 0, Math.PI * 2);
  ctx.fill();

  const tex = toTexture(c, 1, 1, true);
  cache.set(key, tex);
  return tex;
}
