import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { openBrowser, selectComposition, renderStill, renderMedia } from '@remotion/renderer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO = path.resolve(__dirname, '..');
const OUT_DIR = path.join(STUDIO, 'out');
const PROJECT_DIR = path.resolve(STUDIO, '..', '..', 'tomorrow-vs-today-10min');
const PREVIEW_DIR = path.join(PROJECT_DIR, 'previews');

const THUMB_OUT = path.join(OUT_DIR, 'tomorrow_vs_today_10min_thumb.jpg');
const PROJECT_THUMB = path.join(PROJECT_DIR, 'tomorrow_vs_today_10min_thumb.jpg');

const VIDEO_ONLY = path.join(OUT_DIR, 'tomorrow_vs_today_10min_video_only.mp4');
const AUDIO_WAV = path.join(OUT_DIR, 'tomorrow_vs_today_40s.wav');
const FINAL_OUT = path.join(OUT_DIR, 'tomorrow_vs_today_10min.mp4');
const PROJECT_FINAL = path.join(PROJECT_DIR, 'tomorrow_vs_today_10min.mp4');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const FFMPEG_BIN =
  'C:\\Users\\mrashed21\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe';

const mode = process.argv[2] || 'preview';

// 8 scenes (150 frames each = 5s @ 30fps) + loop end check
const SAMPLES = [
  { name: 'scene-01-desks', frame: 75 },
  { name: 'scene-02-days1to7', frame: 225 },
  { name: 'scene-03-day14', frame: 375 },
  { name: 'scene-04-rainy-night', frame: 525 },
  { name: 'scene-05-day21-cert', frame: 675 },
  { name: 'scene-06-day30-flowers', frame: 825 },
  { name: 'scene-07-start-today', frame: 970 },
  { name: 'scene-08-both-sunrise', frame: 1120 },
  { name: 'scene-08-loop-end', frame: 1196 },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PROJECT_DIR, { recursive: true });
  const tinyPublic = path.join(OUT_DIR, '_empty_public');
  fs.mkdirSync(tinyPublic, { recursive: true });

  process.stdout.write('Bundling Remotion + Three.js studio for Tomorrow vs Today 10 Minutes...\n');
  const serveUrl = await bundle({
    entryPoint: path.join(STUDIO, 'src', 'index.ts'),
    publicDir: tinyPublic,
  });
  process.stdout.write(`Bundled at ${serveUrl}\n`);

  const browserOpts = {
    gl: 'angle',
    ...(fs.existsSync(CHROME_PATH) ? { browserExecutable: CHROME_PATH } : {}),
  };

  const browser = await openBrowser('chrome', browserOpts);
  try {
    if (mode === 'preview' || mode === 'thumb' || mode === 'all') {
      const thumbComp = await selectComposition({
        serveUrl,
        id: 'TomorrowVsTodayThumbnail',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      await renderStill({
        composition: thumbComp,
        serveUrl,
        output: THUMB_OUT,
        frame: 0,
        imageFormat: 'jpeg',
        jpegQuality: 95,
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      fs.copyFileSync(THUMB_OUT, PROJECT_THUMB);
      process.stdout.write(`Rendered thumbnail -> ${PROJECT_THUMB}\n`);
    }

    if (mode === 'preview' || mode === 'all') {
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      const videoComp = await selectComposition({
        serveUrl,
        id: 'TomorrowVsToday3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      for (const s of SAMPLES) {
        const outPath = path.join(PREVIEW_DIR, `${s.name}.jpg`);
        await renderStill({
          composition: videoComp,
          serveUrl,
          output: outPath,
          frame: s.frame,
          imageFormat: 'jpeg',
          jpegQuality: 92,
          puppeteerInstance: browser,
          timeoutInMilliseconds: 90000,
        });
        process.stdout.write(`Rendered ${s.name} (frame ${s.frame})\n`);
      }
      process.stdout.write('ALL PREVIEW FRAMES RENDERED\n');
    }

    if (mode === 'render' || mode === 'all') {
      const videoComp = await selectComposition({
        serveUrl,
        id: 'TomorrowVsToday3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      const totalF = 1200;
      const t0 = Date.now();
      let lastPct = -1;
      await renderMedia({
        composition: videoComp,
        serveUrl,
        codec: 'h264',
        pixelFormat: 'yuv420p',
        colorSpace: 'bt709',
        crf: 18,
        imageFormat: 'jpeg',
        jpegQuality: 93,
        muted: true,
        outputLocation: VIDEO_ONLY,
        puppeteerInstance: browser,
        concurrency: 4,
        timeoutInMilliseconds: 120000,
        onProgress: ({ progress, renderedFrames, encodedFrames }) => {
          const pct = Math.floor(progress * 100);
          if (pct >= lastPct + 10 || pct === 100) {
            lastPct = pct;
            const sec = ((Date.now() - t0) / 1000).toFixed(0);
            process.stdout.write(
              `Render: ${pct}% (rendered ${renderedFrames}/${totalF}, encoded ${encodedFrames}/${totalF}) [${sec}s]\n`
            );
          }
        },
      });
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      process.stdout.write(`3D VIDEO RENDER DONE in ${elapsed}s -> ${VIDEO_ONLY}\n`);
      muxAudioAndFinalize();
    }
  } finally {
    await browser.close({ silent: false });
  }
}

function muxAudioAndFinalize() {
  if (!fs.existsSync(AUDIO_WAV)) {
    throw new Error(`Missing emotional instrumental track: ${AUDIO_WAV}`);
  }
  const ffmpeg = fs.existsSync(FFMPEG_BIN) ? FFMPEG_BIN : 'ffmpeg';
  process.stdout.write('Muxing 40s emotional instrumental audio & encoding BT.709 H.264 High Profile MP4...\n');
  execFileSync(
    ffmpeg,
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      VIDEO_ONLY,
      '-i',
      AUDIO_WAV,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-level:v',
      '4.2',
      '-preset',
      'slow',
      '-crf',
      '19',
      '-pix_fmt',
      'yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-t',
      '40.000',
      '-movflags',
      '+faststart',
      FINAL_OUT,
    ],
    { stdio: 'inherit' }
  );

  fs.copyFileSync(FINAL_OUT, PROJECT_FINAL);
  const mb = (fs.statSync(PROJECT_FINAL).size / (1024 * 1024)).toFixed(2);
  process.stdout.write(`FINAL 40s 3D VIDEO READY: ${PROJECT_FINAL} (${mb} MiB)\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
