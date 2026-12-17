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
const PREVIEW_DIR = path.join(OUT_DIR, 'hsia_3d_previews');
const THUMB_JPG = path.join(OUT_DIR, 'hsia_terminal3_3d_thumb.jpg');
const VIDEO_ONLY = path.join(OUT_DIR, 'hsia_terminal3_3d_video_only.mp4');
const FINAL_MP4 = path.join(OUT_DIR, 'hsia_terminal3_3d.mp4');
const PROJECT_OUT = path.resolve(STUDIO, '..', 'projects', 'hsia_terminal3', 'out');
const AUDIO_MIX = path.join(PROJECT_OUT, 'audio_mix_240s.wav');
const PROJECT_FINAL_MP4 = path.join(PROJECT_OUT, 'hsia_terminal3_3d.mp4');
const PROJECT_THUMB = path.join(PROJECT_OUT, 'hsia_terminal3_3d_thumb.jpg');
const EPISODE_DIR = path.resolve(STUDIO, '..', '..', 'episode05-hsia-terminal3', 'episode05-hsia-terminal3');
const EPISODE_FINAL_MP4 = path.join(EPISODE_DIR, 'hsia_terminal3_3d.mp4');
const EPISODE_THUMB = path.join(EPISODE_DIR, 'hsia_terminal3_3d_thumb.jpg');
const EPISODE_FRAMES_DIR = path.join(EPISODE_DIR, 'frames_24');
const PROJECT_FRAMES_DIR = path.join(PROJECT_OUT, 'frames_24');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const FFMPEG_BIN =
  'C:\\Users\\mrashed21\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe';

const mode = process.argv[2] || 'preview';

// 1 representative frame from each of the 24 cues (10s each = 300 frames)
const SAMPLES = [
  { name: 'part-01', frame: 65 },
  { name: 'part-02', frame: 440 },
  { name: 'part-03', frame: 740 },
  { name: 'part-04', frame: 1050 },
  { name: 'part-05', frame: 1380 }, // after 4.5s cut (shows survey) — also check 1260 for map!
  { name: 'part-06', frame: 1650 },
  { name: 'part-07', frame: 2040 },
  { name: 'part-08', frame: 2250 },
  { name: 'part-09', frame: 2550 },
  { name: 'part-10', frame: 2850 },
  { name: 'part-11', frame: 3150 },
  { name: 'part-12', frame: 3450 },
  { name: 'part-13', frame: 3750 },
  { name: 'part-14', frame: 4050 },
  { name: 'part-15', frame: 4350 },
  { name: 'part-16', frame: 4650 },
  { name: 'part-17', frame: 4950 },
  { name: 'part-18', frame: 5340 },
  { name: 'part-19', frame: 5550 },
  { name: 'part-20', frame: 5850 },
  { name: 'part-21', frame: 6190 },
  { name: 'part-22', frame: 6450 },
  { name: 'part-23', frame: 6750 },
  { name: 'part-24', frame: 7155 },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PROJECT_OUT, { recursive: true });
  const tinyPublic = path.join(OUT_DIR, '_empty_public');
  fs.mkdirSync(tinyPublic, { recursive: true });

  process.stdout.write('Bundling Remotion 3D studio for HSIA Terminal 3...\n');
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
        id: 'HsiaTerminal3DThumbnail',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      await renderStill({
        composition: thumbComp,
        serveUrl,
        output: THUMB_JPG,
        frame: 0,
        imageFormat: 'jpeg',
        jpegQuality: 95,
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      fs.copyFileSync(THUMB_JPG, PROJECT_THUMB);
      fs.copyFileSync(THUMB_JPG, EPISODE_THUMB);
      process.stdout.write(`Rendered thumbnail -> ${THUMB_JPG}\n`);
    }

    if (mode === 'preview' || mode === 'all') {
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      fs.mkdirSync(PROJECT_FRAMES_DIR, { recursive: true });
      fs.mkdirSync(EPISODE_FRAMES_DIR, { recursive: true });
      const videoComp = await selectComposition({
        serveUrl,
        id: 'HsiaTerminal3Heritage3D',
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
          jpegQuality: 88,
          puppeteerInstance: browser,
          timeoutInMilliseconds: 90000,
        });
        fs.copyFileSync(outPath, path.join(PROJECT_FRAMES_DIR, `${s.name}.jpg`));
        fs.copyFileSync(outPath, path.join(EPISODE_FRAMES_DIR, `${s.name}.jpg`));
        process.stdout.write(`Rendered ${s.name} (frame ${s.frame})\n`);
      }
      process.stdout.write('ALL 24 HSIA PREVIEW FRAMES RENDERED\n');
    }

    if (mode === 'render' || mode === 'all') {
      const videoComp = await selectComposition({
        serveUrl,
        id: 'HsiaTerminal3Heritage3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      const totalF = 7200;
      const t0 = Date.now();
      let lastPct = -1;
      await renderMedia({
        composition: videoComp,
        serveUrl,
        codec: 'h264',
        pixelFormat: 'yuv420p',
        colorSpace: 'bt709',
        crf: 20,
        imageFormat: 'jpeg',
        jpegQuality: 91,
        muted: true,
        outputLocation: VIDEO_ONLY,
        puppeteerInstance: browser,
        concurrency: 4,
        timeoutInMilliseconds: 120000,
        onProgress: ({ progress, renderedFrames, encodedFrames }) => {
          const pct = Math.floor(progress * 100);
          if (pct >= lastPct + 5 || pct === 100) {
            lastPct = pct;
            const sec = ((Date.now() - t0) / 1000).toFixed(0);
            process.stdout.write(
              `Render: ${pct}% (rendered ${renderedFrames}/${totalF}, encoded ${encodedFrames}/${totalF}) [${sec}s]\n`
            );
          }
        },
      });
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      process.stdout.write(`VIDEO RENDER DONE in ${elapsed}s -> ${VIDEO_ONLY}\n`);
      muxAndCompress();
    }
  } finally {
    await browser.close({ silent: false });
  }
}

function muxAndCompress() {
  if (!fs.existsSync(AUDIO_MIX)) {
    throw new Error(`Missing mastered audio file: ${AUDIO_MIX}`);
  }
  const ffmpeg = fs.existsSync(FFMPEG_BIN) ? FFMPEG_BIN : 'ffmpeg';
  process.stdout.write('Muxing 240s mastered audio & compressing to crisp BT.709 H.264 High CRF 23...\n');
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
      AUDIO_MIX,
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
      'medium',
      '-crf',
      '23',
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
      '-shortest',
      '-movflags',
      '+faststart',
      FINAL_MP4,
    ],
    { stdio: 'inherit' }
  );

  fs.copyFileSync(FINAL_MP4, PROJECT_FINAL_MP4);
  fs.copyFileSync(FINAL_MP4, EPISODE_FINAL_MP4);
  const mb = (fs.statSync(FINAL_MP4).size / (1024 * 1024)).toFixed(2);
  process.stdout.write(`FINAL COMPRESSED 3D MP4 READY: ${FINAL_MP4} (${mb} MiB)\n`);
  process.stdout.write(`COPIED TO PROJECT: ${PROJECT_FINAL_MP4}\n`);
  process.stdout.write(`COPIED TO EPISODE: ${EPISODE_FINAL_MP4}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
