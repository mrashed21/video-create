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
const PREVIEW_DIR = path.join(OUT_DIR, 'kamalapur_3d_previews');
const THUMB_JPG = path.join(OUT_DIR, 'kamalapur_station_3d_thumb.jpg');
const VIDEO_ONLY = path.join(OUT_DIR, 'kamalapur_station_3d_video_only.mp4');
const FINAL_MP4 = path.join(OUT_DIR, 'kamalapur_station_3d.mp4');
const PROJECT_OUT = path.resolve(STUDIO, '..', 'projects', 'kamalapur_station', 'out');
const AUDIO_MIX = path.join(PROJECT_OUT, 'audio_mix_240s.wav');
const PROJECT_FINAL_MP4 = path.join(PROJECT_OUT, 'kamalapur_station_3d.mp4');
const PROJECT_THUMB = path.join(PROJECT_OUT, 'kamalapur_station_3d_thumb.jpg');
const EPISODE_DIR = path.resolve(STUDIO, '..', '..', 'episode04-kamalapur-station', 'episode04-kamalapur-station');
const EPISODE_FINAL_MP4 = path.join(EPISODE_DIR, 'kamalapur_station_3d.mp4');
const EPISODE_THUMB = path.join(EPISODE_DIR, 'kamalapur_station_3d_thumb.jpg');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const mode = process.argv[2] || 'preview';

const SAMPLES = [
  { name: 's01_hero_umbrella', frame: 55 },
  { name: 's02_aerial_station', frame: 440 },
  { name: 's03_1885_fulbaria', frame: 740 },
  { name: 's04_1885_steam', frame: 1050 },
  { name: 's05_1886_map', frame: 1350 },
  { name: 's06_1947_crowded', frame: 1650 },
  { name: 's07_1958_track_laying', frame: 1950 },
  { name: 's08_architect_studio', frame: 2250 },
  { name: 's09_umbrella_model', frame: 2550 },
  { name: 's10_36shells_lookup', frame: 2850 },
  { name: 's11_prototype_test', frame: 3150 },
  { name: 's12_paddy_construction', frame: 3450 },
  { name: 's13_1968_inauguration', frame: 3750 },
  { name: 's14_1968_handover', frame: 4090 },
  { name: 's15_1971_dignified', frame: 4350 },
  { name: 's16_icd_containers', frame: 4650 },
  { name: 's17_intercity_era', frame: 4950 },
  { name: 's18_eid_homecoming', frame: 5250 },
  { name: 's19_2020_protest', frame: 5550 },
  { name: 's20_roof_saved_metro', frame: 5850 },
  { name: 's21_multimodal_hub', frame: 6150 },
  { name: 's22_ticket_concourse', frame: 6450 },
  { name: 's23_night_farewell', frame: 6750 },
  { name: 's24_5era_finale', frame: 7110 },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PROJECT_OUT, { recursive: true });
  const tinyPublic = path.join(OUT_DIR, '_empty_public');
  fs.mkdirSync(tinyPublic, { recursive: true });

  process.stdout.write('Bundling Remotion 3D studio for Kamalapur Station...\n');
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
        id: 'KamalapurStation3DThumbnail',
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

    if (mode === 'preview') {
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      const videoComp = await selectComposition({
        serveUrl,
        id: 'KamalapurStationHeritage3D',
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
        process.stdout.write(`Rendered ${s.name} (frame ${s.frame})\n`);
      }
      process.stdout.write('ALL 24 KAMALAPUR PREVIEW FRAMES RENDERED\n');
    }

    if (mode === 'render' || mode === 'all') {
      const videoComp = await selectComposition({
        serveUrl,
        id: 'KamalapurStationHeritage3D',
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
  process.stdout.write('Muxing 240s mastered audio & compressing to crisp BT.709 H.264 High CRF 23...\n');
  execFileSync(
    'ffmpeg',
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
