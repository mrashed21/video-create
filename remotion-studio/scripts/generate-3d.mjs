#!/usr/bin/env node
/**
 * Universal Auto-3D Cinema Video Generator CLI
 * Usage:
 *   node scripts/generate-3d.mjs --srt path/to/subtitles.srt --out my_video.mp4
 *   node scripts/generate-3d.mjs --spec path/to/scenes.json --out my_video.mp4
 *   node scripts/generate-3d.mjs --prompt "Scene 1: ... | Scene 2: ..." --out my_video.mp4
 * Options:
 *   --preview              Render preview PNG stills (1 per scene) instead of full MP4
 *   --landscape            1920x1080 (16:9) instead of default 1080x1920 (9:16)
 *   --subtitles            Show Bangla lower-third subtitle bar from SRT/scene text
 *   --music <path>         Optional background music WAV/MP3 (auto-copied to public/audio/)
 *   --voice <path>         Optional voiceover WAV/MP3 (auto-copied to public/audio/)
 *   --music-vol <0..1>     Music volume (default 0.22 when voice is set, else 0.75)
 *   --dry-run              Only print the auto-selected 3D director plan & write props JSON
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function parseSrtTimestamp(ts) {
  const m = ts.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function extractSmartBanglaTitle(text, fallbackIdx) {
  const connectors = new Set([
    'মানে', 'শুধু তাই না', 'তাহলে', 'তাহলে কাজ কী', 'এবার', 'আর', 'তাই', 'কিন্তু',
  ]);
  const clauses = text
    .split(/[।!?\n—–]+/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 4 && !connectors.has(c.replace(/[,:-]+/g, '').trim()));
  const chosen = clauses.find((c) => c.length >= 8 && c.length <= 34) || clauses[0] || text;
  const trimmed = chosen.replace(/^[,:\s-]+/, '').trim();
  if (trimmed.length <= 30) return trimmed || `দৃশ্য ${fallbackIdx}`;
  // Trim cleanly at word boundary (never cut a Bangla word in half!)
  const words = trimmed.split(/\s+/);
  let out = '';
  for (const w of words) {
    if ((out + ' ' + w).trim().length > 28) break;
    out = (out + ' ' + w).trim();
  }
  return out || `দৃশ্য ${fallbackIdx}`;
}

function parseSrtFile(srtPath) {
  const raw = fs.readFileSync(srtPath, 'utf8').replace(/^\uFEFF/, '');
  const blocks = raw.split(/\r?\n\r?\n+/);
  const scenes = [];

  for (const block of blocks) {
    const lines = block.trim().split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) continue;
    const [startStr, endStr] = lines[timeLineIdx].split('-->');
    const startSec = parseSrtTimestamp(startStr);
    const endSec = parseSrtTimestamp(endStr);
    const text = lines.slice(timeLineIdx + 1).join(' ').trim();
    const shortTitle = extractSmartBanglaTitle(text, scenes.length + 1);
    scenes.push({
      id: scenes.length + 1,
      startSec,
      endSec,
      durationSec: Math.max(2.0, Number((endSec - startSec).toFixed(2))),
      title: shortTitle,
      subtitle: text,
      description: text,
    });
  }

  // Close tiny gaps between SRT cues so total duration matches exact timeline
  for (let i = 0; i < scenes.length - 1; i++) {
    const gap = scenes[i + 1].startSec - scenes[i].endSec;
    if (gap > 0 && gap <= 1.2) {
      scenes[i].durationSec = Number((scenes[i].durationSec + gap).toFixed(2));
    }
  }
  return scenes;
}

function copyAudioToPublic(srcPath, prefix) {
  if (!srcPath) return undefined;
  const absSrc = path.resolve(srcPath);
  if (!fs.existsSync(absSrc)) {
    throw new Error(`Audio file not found: ${absSrc}`);
  }
  const ext = path.extname(absSrc) || '.wav';
  const destDir = path.join(STUDIO_ROOT, 'public', 'audio');
  fs.mkdirSync(destDir, { recursive: true });
  const fileName = `${prefix}_${Date.now()}${ext}`;
  const destPath = path.join(destDir, fileName);
  fs.copyFileSync(absSrc, destPath);
  return `audio/${fileName}`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const isLandscape = Boolean(args.landscape);
  const fps = Number(args.fps || 30);

  let spec = {
    title: args.title || 'অটো ৩ডি সিনেমা ভিডিও',
    fps,
    width: isLandscape ? 1920 : 1080,
    height: isLandscape ? 1080 : 1920,
    transitionFrames: Number(args.transition || 12),
    showSubtitles: Boolean(args.subtitles),
    scenes: [],
  };

  if (args.spec) {
    const loaded = JSON.parse(fs.readFileSync(path.resolve(args.spec), 'utf8'));
    spec = { ...spec, ...loaded };
  } else if (args.srt) {
    spec.scenes = parseSrtFile(path.resolve(args.srt));
  } else if (args.prompt) {
    const parts = String(args.prompt)
      .split(/\s*\|\s*|\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    spec.scenes = parts.map((p, idx) => ({
      id: idx + 1,
      durationSec: Number(args['scene-sec'] || 6),
      title: p.replace(/^scene\s*\d+\s*[:.)-]\s*/i, '').split(/[।,.—–-]/)[0].trim().slice(0, 32),
      description: p,
      subtitle: p,
    }));
  } else {
    console.log('Usage: node scripts/generate-3d.mjs --srt <file.srt> | --spec <file.json> | --prompt "Scene 1 | Scene 2" [--out out.mp4] [--preview] [--landscape] [--subtitles]');
    process.exit(1);
  }

  if (args.music) {
    spec.musicPath = copyAudioToPublic(args.music, '_auto_music');
    spec.musicVolume = Number(args['music-vol'] ?? (args.voice ? 0.2 : 0.75));
  }
  if (args.voice) {
    spec.voicePath = copyAudioToPublic(args.voice, '_auto_voice');
    spec.voiceVolume = Number(args['voice-vol'] ?? 1.0);
  }

  const outDir = path.join(STUDIO_ROOT, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const propsPath = path.join(outDir, '_auto_props.json');
  fs.writeFileSync(propsPath, JSON.stringify(spec, null, 2), 'utf8');

  console.log(`\n[Auto-3D Director] Prepared ${spec.scenes.length} scene(s) -> ${propsPath}`);
  spec.scenes.forEach((s, i) => {
    console.log(`  Scene ${i + 1} (${s.durationSec ?? 6}s): "${s.title}"`);
  });

  if (args['dry-run']) {
    console.log('[Auto-3D Director] Dry run complete.');
    return;
  }

  const remotionBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';

  if (args.preview) {
    let cursorFrame = 0;
    for (let i = 0; i < spec.scenes.length; i++) {
      const durFrames = Math.max(30, Math.round((spec.scenes[i].durationSec ?? 6) * fps));
      const midFrame = cursorFrame + Math.round(durFrames * 0.52);
      const pngOut = path.join(outDir, `auto_scene_${i + 1}.png`);
      console.log(`\n[Auto-3D Preview] Rendering Scene ${i + 1} at frame ${midFrame} -> ${pngOut}`);
      const res = spawnSync(
        remotionBin,
        ['remotion', 'still', 'src/index.ts', 'UniversalAuto3D', pngOut, `--frame=${midFrame}`, `--props=${propsPath}`],
        { cwd: STUDIO_ROOT, stdio: 'inherit', shell: true }
      );
      if (res.status !== 0) process.exit(res.status ?? 1);
      cursorFrame += durFrames;
    }
    return;
  }

  const mp4Out = path.resolve(args.out || path.join(outDir, 'auto_cinema_3d.mp4'));
  console.log(`\n[Auto-3D Render] Rendering full 3D Cinema MP4 -> ${mp4Out}`);
  const res = spawnSync(
    remotionBin,
    ['remotion', 'render', 'src/index.ts', 'UniversalAuto3D', mp4Out, `--props=${propsPath}`],
    { cwd: STUDIO_ROOT, stdio: 'inherit', shell: true }
  );
  process.exit(res.status ?? 0);
}

main();
