import * as THREE from 'three';

const texCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Crisp 3D desk timer LED screen texture (e.g. "10:00", "09:58", "--:--")
 */
export function getTimerScreenTexture(timeText: string, active: boolean): THREE.CanvasTexture {
  const key = `timer:${timeText}:${active ? 1 : 0}`;
  if (texCache.has(key)) return texCache.get(key)!;

  const [c, ctx] = makeCanvas(512, 256);
  // Deep OLED bezel background
  ctx.fillStyle = active ? '#140e05' : '#0d1017';
  ctx.fillRect(0, 0, 512, 256);

  // Inner glass border
  ctx.strokeStyle = active ? 'rgba(251, 191, 36, 0.45)' : 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 228);

  if (active) {
    const grad = ctx.createRadialGradient(256, 128, 10, 256, 128, 220);
    grad.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
    grad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(16, 16, 480, 224);
  }

  // Top micro label
  ctx.font = '700 26px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = active ? '#fcd34d' : '#475569';
  ctx.fillText('FOCUS TIMER', 256, 54);

  // Big digital clock numerals
  ctx.font = '700 132px Poppins, monospace';
  if (active) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#fef08a';
  } else {
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#334155';
  }
  ctx.fillText(timeText, 256, 154);

  const tex = finalizeTexture(c);
  texCache.set(key, tex);
  return tex;
}

/**
 * 3D Wall Calendar page texture with Bangla "দিন" header and bold day number
 */
export function getCalendarPageTexture(dayBn: string, warmAccent = false): THREE.CanvasTexture {
  const key = `cal:${dayBn}:${warmAccent ? 1 : 0}`;
  if (texCache.has(key)) return texCache.get(key)!;

  const [c, ctx] = makeCanvas(512, 640);
  // Paper sheet
  ctx.fillStyle = warmAccent ? '#fffbeb' : '#e2e8f0';
  ctx.fillRect(0, 0, 512, 640);

  // Top binding bar
  ctx.fillStyle = warmAccent ? '#d97706' : '#dc2626';
  ctx.fillRect(0, 0, 512, 148);

  // Binding holes
  ctx.fillStyle = '#1e293b';
  for (const hx of [110, 256, 402]) {
    ctx.beginPath();
    ctx.arc(hx, 34, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Header "দিন" (DAY)
  ctx.font = "700 66px 'Hind Siliguri', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('দিন', 256, 98);

  // Big Bangla Day Number
  ctx.font = "700 260px 'Hind Siliguri', Poppins, sans-serif";
  ctx.fillStyle = '#0f172a';
  ctx.fillText(dayBn, 256, 375);

  // Subtle bottom calendar grid dots
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 7; col++) {
      ctx.fillRect(68 + col * 56, 535 + r * 36, 36, 20);
    }
  }

  const tex = finalizeTexture(c);
  texCache.set(key, tex);
  return tex;
}

/**
 * Open book page texture:
 * - 'rich': Warm cream page filled with neat study lines & golden highlighted notes
 * - 'page1': Nearly empty first page (for Left character stuck on page 1 in Scene 5)
 */
export function getBookPageTexture(variant: 'rich' | 'page1'): THREE.CanvasTexture {
  const key = `bookpage:${variant}`;
  if (texCache.has(key)) return texCache.get(key)!;

  const [c, ctx] = makeCanvas(512, 640);
  ctx.fillStyle = variant === 'rich' ? '#fef9e7' : '#e5e7eb';
  ctx.fillRect(0, 0, 512, 640);

  // Subtle spine shadow on inner edge
  const grad = ctx.createLinearGradient(0, 0, 64, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 640);

  if (variant === 'page1') {
    ctx.fillStyle = '#475569';
    ctx.font = '700 44px Poppins, sans-serif';
    ctx.fillText('Page 1', 70, 96);
    ctx.fillStyle = 'rgba(71, 85, 105, 0.35)';
    ctx.fillRect(70, 140, 280, 14);
    ctx.fillRect(70, 174, 190, 14);
  } else {
    // Chapter title bar
    ctx.fillStyle = '#92400e';
    ctx.fillRect(64, 64, 240, 22);
    // Yellow highlighter strips + neat dark lines
    for (let i = 0; i < 12; i++) {
      const y = 124 + i * 38;
      if (i === 2 || i === 6 || i === 9) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.fillRect(60, y - 6, 360, 26);
      }
      ctx.fillStyle = 'rgba(30, 41, 59, 0.62)';
      const w = i % 4 === 3 ? 250 : 376;
      ctx.fillRect(64, y, w, 12);
    }
  }

  const tex = finalizeTexture(c);
  texCache.set(key, tex);
  return tex;
}

/**
 * Glowing blue social media feed texture for smartphone screen
 */
export function getPhoneFeedTexture(): THREE.CanvasTexture {
  const key = 'phone_feed';
  if (texCache.has(key)) return texCache.get(key)!;

  const [c, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);

  const cardColors = ['#38bdf8', '#818cf8', '#60a5fa', '#22d3ee'];
  for (let i = 0; i < 4; i++) {
    const y = 24 + i * 120;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, y, 220, 102);
    ctx.fillStyle = cardColors[i % cardColors.length];
    ctx.fillRect(28, y + 12, 200, 54);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(28, y + 76, 140, 12);
  }

  const tex = finalizeTexture(c, 1, 1);
  texCache.set(key, tex);
  return tex;
}

/**
 * Golden Certificate texture for Scene 5 (Day 21 milestone)
 */
export function getCertificateTexture(): THREE.CanvasTexture {
  const key = 'certificate_gold';
  if (texCache.has(key)) return texCache.get(key)!;

  const [c, ctx] = makeCanvas(640, 460);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, 640, 460);

  // Ornate double gold border
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 18;
  ctx.strokeRect(20, 20, 600, 420);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 556, 376);

  // Header star / title lines
  ctx.fillStyle = '#92400e';
  ctx.font = '700 44px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CERTIFICATE', 320, 118);

  ctx.fillStyle = '#b45309';
  ctx.fillRect(150, 152, 340, 10);

  // Body lines
  ctx.fillStyle = 'rgba(30, 41, 59, 0.58)';
  ctx.fillRect(120, 198, 400, 14);
  ctx.fillRect(160, 232, 320, 14);
  ctx.fillRect(190, 266, 260, 14);

  // Gold ribbon seal
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(475, 330);
  ctx.lineTo(455, 405);
  ctx.lineTo(485, 390);
  ctx.lineTo(505, 408);
  ctx.lineTo(495, 330);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(482, 326, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(482, 326, 28, 0, Math.PI * 2);
  ctx.fill();

  // Signature line
  ctx.fillStyle = '#78350f';
  ctx.fillRect(110, 352, 200, 8);

  const tex = finalizeTexture(c);
  texCache.set(key, tex);
  return tex;
}

/**
 * Subtle moody dark plank floor texture so specular lighting & soft shadows look cinematic
 */
export function getMoodyFloorTexture(): THREE.CanvasTexture {
  const key = 'moody_floor';
  if (texCache.has(key)) return texCache.get(key)!;

  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#131822';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const ph = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = 18 + ((i * 7) % 9);
    ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 12})`;
    ctx.fillRect(0, i * ph + 2, 512, ph - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    ctx.fillRect(0, i * ph + 4, 512, 3);
  }

  const tex = finalizeTexture(c, 4, 4);
  texCache.set(key, tex);
  return tex;
}
