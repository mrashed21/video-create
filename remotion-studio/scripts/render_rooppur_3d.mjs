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
const PREVIEW_24_DIR = path.join(OUT_DIR, 'rooppur_3d_previews_24');
const PREVIEW_17_DIR = path.join(OUT_DIR, 'rooppur_3d_previews_17');
const THUMB_JPG = path.join(OUT_DIR, 'rooppur_nuclear_3d_thumb.jpg');

const VIDEO_MAIN_ONLY = path.join(OUT_DIR, 'rooppur_nuclear_3d_video_only.mp4');
const FINAL_MAIN_MP4 = path.join(OUT_DIR, 'rooppur_nuclear_3d.mp4');
const VIDEO_SHORTS_ONLY = path.join(OUT_DIR, 'rooppur_nuclear_shorts_3d_video_only.mp4');
const FINAL_SHORTS_MP4 = path.join(OUT_DIR, 'rooppur_nuclear_shorts_3d.mp4');

const PROJECT_OUT = path.resolve(STUDIO, '..', 'projects', 'rooppur_nuclear', 'out');
const AUDIO_MAIN = path.join(PROJECT_OUT, 'audio_mix_240s.wav');
const AUDIO_SHORTS = path.join(PROJECT_OUT, 'audio_mix_170s.wav');
const PROJECT_MAIN_MP4 = path.join(PROJECT_OUT, 'rooppur_nuclear_3d.mp4');
const PROJECT_SHORTS_MP4 = path.join(PROJECT_OUT, 'rooppur_nuclear_shorts_3d.mp4');
const PROJECT_THUMB = path.join(PROJECT_OUT, 'rooppur_nuclear_3d_thumb.jpg');
const PROJECT_FRAMES_24 = path.join(PROJECT_OUT, 'frames_24');
const PROJECT_FRAMES_17 = path.join(PROJECT_OUT, 'frames_17');

const EPISODE_DIR = path.resolve(STUDIO, '..', '..', 'episode07-rooppur-nuclear', 'episode07-rooppur-nuclear');
const EPISODE_MAIN_MP4 = path.join(EPISODE_DIR, 'rooppur_nuclear_3d.mp4');
const EPISODE_SHORTS_MP4 = path.join(EPISODE_DIR, 'rooppur_nuclear_shorts_3d.mp4');
const EPISODE_THUMB = path.join(EPISODE_DIR, 'rooppur_nuclear_3d_thumb.jpg');
const EPISODE_FRAMES_24 = path.join(EPISODE_DIR, 'frames_24');
const EPISODE_FRAMES_17 = path.join(EPISODE_DIR, 'frames_17');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const FFMPEG_BIN =
  'C:\\Users\\mrashed21\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe';

const mode = process.argv[2] || 'preview';

// Representative mid-action frame for each of the 24 main cues (chosen so 2-beat cues show hero reveal!)
const SAMPLES_24 = [
  { name: 'part-01', frame: 75 },
  { name: 'part-02', frame: 450 },
  { name: 'part-03', frame: 750 },
  { name: 'part-04', frame: 1090 }, // Beat 2: Padma riverbank survey + bullock cart
  { name: 'part-05', frame: 1390 }, // Beat 2: 1973 BAEC + BD flag
  { name: 'part-06', frame: 1650 },
  { name: 'part-07', frame: 1960 },
  { name: 'part-08', frame: 2250 },
  { name: 'part-09', frame: 2560 },
  { name: 'part-10', frame: 2860 },
  { name: 'part-11', frame: 3160 },
  { name: 'part-12', frame: 3450 },
  { name: 'part-13', frame: 3760 },
  { name: 'part-14', frame: 4060 }, // Safety Cutaway showing double containment + core catcher
  { name: 'part-15', frame: 4290 }, // Beat 1: Control Room BAERA/IAEA
  { name: 'part-16', frame: 4680 }, // Beat 2: Armed Security Convoy entering Rooppur Gate
  { name: 'part-17', frame: 4950 },
  { name: 'part-18', frame: 5260 }, // Cherenkov blue glow + criticality gauge
  { name: 'part-19', frame: 5560 }, // Night plant + grid pulses
  { name: 'part-20', frame: 5850 },
  { name: 'part-21', frame: 6190 }, // Beat 2: Shielded spent-fuel casks on return ship
  { name: 'part-22', frame: 6460 },
  { name: 'part-23', frame: 6760 }, // Neutral newspapers & balanced brass scales
  { name: 'part-24', frame: 7140 }, // Final golden aerial pull-back with 6-era montage bar
];

// Representative frame for each of the 17 YouTube Shorts cues (cue i starts at i*300)
const SHORTS_LOCAL_OFFSET = [75, 150, 150, 190, 190, 160, 150, 160, 160, 160, 160, 180, 160, 160, 160, 160, 240];
const SAMPLES_17 = SHORTS_LOCAL_OFFSET.map((off, i) => ({
  name: `part-${String(i + 1).padStart(2, '0')}`,
  frame: i * 300 + off,
}));

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PROJECT_OUT, { recursive: true });
  const tinyPublic = path.join(OUT_DIR, '_empty_public');
  fs.mkdirSync(tinyPublic, { recursive: true });

  process.stdout.write('Bundling Remotion 3D studio for Rooppur Nuclear Power Plant...\n');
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
        id: 'RooppurNuclear3DThumbnail',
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

    if (mode === 'preview' || mode === 'preview-main' || mode === 'all') {
      fs.mkdirSync(PREVIEW_24_DIR, { recursive: true });
      fs.mkdirSync(PROJECT_FRAMES_24, { recursive: true });
      fs.mkdirSync(EPISODE_FRAMES_24, { recursive: true });
      const videoComp = await selectComposition({
        serveUrl,
        id: 'RooppurNuclearHeritage3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      for (const s of SAMPLES_24) {
        const outPath = path.join(PREVIEW_24_DIR, `${s.name}.jpg`);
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
        fs.copyFileSync(outPath, path.join(PROJECT_FRAMES_24, `${s.name}.jpg`));
        fs.copyFileSync(outPath, path.join(EPISODE_FRAMES_24, `${s.name}.jpg`));
        process.stdout.write(`Rendered MAIN ${s.name} (frame ${s.frame})\n`);
      }
      process.stdout.write('ALL 24 ROOPPUR MAIN PREVIEW FRAMES RENDERED\n');
    }

    if (mode === 'preview' || mode === 'preview-shorts' || mode === 'all') {
      fs.mkdirSync(PREVIEW_17_DIR, { recursive: true });
      fs.mkdirSync(PROJECT_FRAMES_17, { recursive: true });
      fs.mkdirSync(EPISODE_FRAMES_17, { recursive: true });
      const shortsComp = await selectComposition({
        serveUrl,
        id: 'RooppurNuclearShorts3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      for (const s of SAMPLES_17) {
        const outPath = path.join(PREVIEW_17_DIR, `${s.name}.jpg`);
        await renderStill({
          composition: shortsComp,
          serveUrl,
          output: outPath,
          frame: s.frame,
          imageFormat: 'jpeg',
          jpegQuality: 88,
          puppeteerInstance: browser,
          timeoutInMilliseconds: 90000,
        });
        fs.copyFileSync(outPath, path.join(PROJECT_FRAMES_17, `${s.name}.jpg`));
        fs.copyFileSync(outPath, path.join(EPISODE_FRAMES_17, `${s.name}.jpg`));
        process.stdout.write(`Rendered SHORTS ${s.name} (frame ${s.frame})\n`);
      }
      process.stdout.write('ALL 17 ROOPPUR SHORTS PREVIEW FRAMES RENDERED\n');
    }

    if (mode === 'render-main' || mode === 'render-all' || mode === 'all') {
      await renderAndMux(
        browser,
        serveUrl,
        'RooppurNuclearHeritage3D',
        7200,
        VIDEO_MAIN_ONLY,
        AUDIO_MAIN,
        FINAL_MAIN_MP4,
        PROJECT_MAIN_MP4,
        EPISODE_MAIN_MP4
      );
    }

    if (mode === 'render-shorts' || mode === 'render-all' || mode === 'all') {
      await renderAndMux(
        browser,
        serveUrl,
        'RooppurNuclearShorts3D',
        5100,
        VIDEO_SHORTS_ONLY,
        AUDIO_SHORTS,
        FINAL_SHORTS_MP4,
        PROJECT_SHORTS_MP4,
        EPISODE_SHORTS_MP4
      );
    }
  } finally {
    await browser.close({ silent: false });
  }
}

async function renderAndMux(
  browser,
  serveUrl,
  compId,
  totalF,
  videoOnlyPath,
  audioMixPath,
  finalOut,
  projectOut,
  episodeOut
) {
  if (!fs.existsSync(audioMixPath)) {
    throw new Error(`Missing mastered audio file: ${audioMixPath}`);
  }
  const comp = await selectComposition({
    serveUrl,
    id: compId,
    puppeteerInstance: browser,
    timeoutInMilliseconds: 90000,
  });
  const t0 = Date.now();
  let lastPct = -1;
  await renderMedia({
    composition: comp,
    serveUrl,
    codec: 'h264',
    pixelFormat: 'yuv420p',
    colorSpace: 'bt709',
    crf: 20,
    imageFormat: 'jpeg',
    jpegQuality: 91,
    muted: true,
    outputLocation: videoOnlyPath,
    puppeteerInstance: browser,
    concurrency: 4,
    timeoutInMilliseconds: 120000,
    onProgress: ({ progress, renderedFrames, encodedFrames }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPct + 5 || pct === 100) {
        lastPct = pct;
        const sec = ((Date.now() - t0) / 1000).toFixed(0);
        process.stdout.write(
          `[${compId}] Render: ${pct}% (rendered ${renderedFrames}/${totalF}, encoded ${encodedFrames}/${totalF}) [${sec}s]\n`
        );
      }
    },
  });
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  process.stdout.write(`[${compId}] VIDEO RENDER DONE in ${elapsed}s -> ${videoOnlyPath}\n`);

  const ffmpeg = fs.existsSync(FFMPEG_BIN) ? FFMPEG_BIN : 'ffmpeg';
  process.stdout.write(`[${compId}] Muxing mastered audio & compressing to BT.709 H.264 High CRF 23...\n`);
  execFileSync(
    ffmpeg,
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      videoOnlyPath,
      '-i',
      audioMixPath,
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
      finalOut,
    ],
    { stdio: 'inherit' }
  );

  fs.copyFileSync(finalOut, projectOut);
  fs.copyFileSync(finalOut, episodeOut);
  const mb = (fs.statSync(finalOut).size / (1024 * 1024)).toFixed(2);
  process.stdout.write(`[${compId}] FINAL MP4 READY: ${finalOut} (${mb} MiB)\n`);
  process.stdout.write(`  -> PROJECT: ${projectOut}\n`);
  process.stdout.write(`  -> EPISODE: ${episodeOut}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
