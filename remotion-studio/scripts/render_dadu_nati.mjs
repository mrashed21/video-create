import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openBrowser, selectComposition, renderStill, renderMedia } from '@remotion/renderer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO = path.resolve(__dirname, '..');
const WORKSPACE = path.resolve(STUDIO, '..', '..');
const BUNDLE_DIR = path.join(STUDIO, 'out', 'bundle_dadu_nati');
const PREVIEW_DIR = path.join(STUDIO, 'out', 'dadu_nati_previews');
const CLIPS_DIR = path.join(WORKSPACE, 'dadu_nati_saatjon_clips');
const FINAL_MP4 = path.join(WORKSPACE, 'dadu_nati_saatjon_60s_9x16.mp4');
const AUDIO_DIR = path.join(STUDIO, 'public', 'audio', 'dadu_nati');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const mode = process.argv[2] || 'preview';

async function main() {
  if (!fs.existsSync(BUNDLE_DIR)) {
    throw new Error(`Bundle not found at ${BUNDLE_DIR}. Run remotion bundle first.`);
  }

  if (mode === 'preview') {
    const browser = await openBrowser('chrome', {
      browserExecutable: CHROME_PATH,
      gl: 'angle',
      chromiumOptions: { enableMultiProcessOnLinux: true },
    });
    try {
      const composition = await selectComposition({
        serveUrl: BUNDLE_DIR,
        id: 'DaduNatiSaatjon60s',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      const frames = [65, 165, 475, 785, 975, 1470, 1580, 1660, 1740];
      for (const f of frames) {
        const outFile = path.join(PREVIEW_DIR, `f_${f}.png`);
        process.stdout.write(`Rendering preview frame ${f}...\n`);
        await renderStill({
          composition,
          serveUrl: BUNDLE_DIR,
          output: outFile,
          frame: f,
          imageFormat: 'png',
          puppeteerInstance: browser,
          chromiumOptions: { gl: 'angle' },
          timeoutInMilliseconds: 90000,
        });
      }
      process.stdout.write('ALL 9 PREVIEWS RENDERED SUCCESSFULLY\n');
    } finally {
      await browser.close({ silent: false });
    }
    return;
  }

  if (mode === 'render') {
    fs.mkdirSync(CLIPS_DIR, { recursive: true });
    const clipPaths = [];

    for (let i = 1; i <= 6; i++) {
      const clipOut = path.join(CLIPS_DIR, `clip_0${i}_scene${i}_10s.mp4`);
      clipPaths.push(clipOut);

      const t0 = Date.now();
      process.stdout.write(`\n=== Rendering Clip ${i}/6 (DaduNatiClip${i}, 10s / 300 frames) ===\n`);

      const browser = await openBrowser('chrome', {
        browserExecutable: CHROME_PATH,
        gl: 'angle',
        chromiumOptions: { enableMultiProcessOnLinux: true },
      });
      try {
        const composition = await selectComposition({
          serveUrl: BUNDLE_DIR,
          id: `DaduNatiClip${i}`,
          puppeteerInstance: browser,
          timeoutInMilliseconds: 90000,
        });

        let lastPct = -1;
        await renderMedia({
          composition,
          serveUrl: BUNDLE_DIR,
          codec: 'h264',
          pixelFormat: 'yuv420p',
          crf: 16,
          jpegQuality: 92,
          imageFormat: 'jpeg',
          audioBitrate: '224k',
          outputLocation: clipOut,
          puppeteerInstance: browser,
          chromiumOptions: { gl: 'angle' },
          concurrency: 2,
          timeoutInMilliseconds: 90000,
          onProgress: ({ progress, renderedFrames, encodedFrames }) => {
            const pct = Math.floor(progress * 100);
            if (pct >= lastPct + 20 || pct === 100) {
              lastPct = pct;
              process.stdout.write(`  Clip ${i}: ${pct}% (rendered ${renderedFrames}/300, encoded ${encodedFrames}/300)\n`);
            }
          },
        });
      } finally {
        await browser.close({ silent: false });
      }
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      process.stdout.write(`  Clip ${i} DONE in ${elapsed}s -> ${clipOut}\n`);
    }

    // Stitch all 6 clips losslessly on video + continuous full_60s_mix.wav (seamless music + voice + SFX!)
    const listFile = path.join(CLIPS_DIR, '_concat_list.txt');
    fs.writeFileSync(
      listFile,
      clipPaths.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n') + '\n',
      'utf8'
    );
    const fullAudio = path.join(AUDIO_DIR, 'full_60s_mix.wav');
    process.stdout.write(`\n=== Stitching final 60s reel -> ${FINAL_MP4} ===\n`);
    const res = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-f', 'concat',
        '-safe', '0',
        '-i', listFile,
        '-i', fullAudio,
        '-map', '0:v:0',
        '-map', '1:a:0',
        '-c:v', 'copy',
        '-c:a', 'aac',
        '-b:a', '224k',
        '-movflags', '+faststart',
        '-shortest',
        FINAL_MP4,
      ],
      { stdio: 'inherit' }
    );
    fs.unlinkSync(listFile);
    if (res.status !== 0) {
      throw new Error('ffmpeg concat failed!');
    }
    process.stdout.write('\nALL 6 CLIPS + FULL 60S REEL COMPLETE!\n');
    return;
  }

  throw new Error(`Unknown mode: ${mode}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
