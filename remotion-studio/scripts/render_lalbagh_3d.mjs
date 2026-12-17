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
const PREVIEW_DIR = path.join(OUT_DIR, 'lalbagh_3d_previews');
const THUMB_JPG = path.join(OUT_DIR, 'lalbagh_heritage_3d_thumb.jpg');
const VIDEO_ONLY = path.join(OUT_DIR, 'lalbagh_heritage_3d_video_only.mp4');
const FINAL_MP4 = path.join(OUT_DIR, 'lalbagh_heritage_3d.mp4');
const MUSIC_WAV = path.resolve(STUDIO, '..', 'projects', 'lalbagh_heritage', 'out', 'music.wav');
const VOICE_WAV = path.resolve(STUDIO, '..', 'projects', 'lalbagh_heritage', 'out', 'voice_full.wav');
const PROJECT_FINAL_MP4 = path.resolve(STUDIO, '..', 'projects', 'lalbagh_heritage', 'out', 'lalbagh_heritage_3d.mp4');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const mode = process.argv[2] || 'preview';

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tinyPublic = path.join(OUT_DIR, '_empty_public');
  fs.mkdirSync(tinyPublic, { recursive: true });

  process.stdout.write('Bundling Remotion 3D studio (fast minimal publicDir)...\n');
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
        id: 'LalbaghHeritage3DThumbnail',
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
      process.stdout.write(`Rendered thumbnail: ${THUMB_JPG}\n`);
    }

    if (mode === 'check2') {
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      const videoComp = await selectComposition({
        serveUrl,
        id: 'LalbaghHeritage3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      const outPath = path.join(PREVIEW_DIR, 's02_riverfront.jpg');
      await renderStill({
        composition: videoComp,
        serveUrl,
        output: outPath,
        frame: 450,
        imageFormat: 'jpeg',
        jpegQuality: 92,
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      process.stdout.write(`Rendered ${outPath}\n`);
    }

    if (mode === 'preview') {
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      const videoComp = await selectComposition({
        serveUrl,
        id: 'LalbaghHeritage3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      // Sample mid-point of all 12 cues (with Cue 1 at frame 45 to see the Hook Headline too!)
      const samples = [
        { name: 's01_hero_today', frame: 55 },
        { name: 's02_riverfront', frame: 450 },
        { name: 's03_construction', frame: 750 },
        { name: 's04_table_map', frame: 1080 },
        { name: 's05_pari_bibi', frame: 1350 },
        { name: 's06_ruin_decay', frame: 1650 },
        { name: 's07_british_street', frame: 1950 },
        { name: 's08_restoration', frame: 2250 },
        { name: 's09_barracks_int', frame: 2550 },
        { name: 's10_museum_int', frame: 2850 },
        { name: 's11_four_lives', frame: 3150 },
        { name: 's12_aerial_finale', frame: 3450 },
      ];
      for (const s of samples) {
        const outPath = path.join(PREVIEW_DIR, `${s.name}.jpg`);
        await renderStill({
          composition: videoComp,
          serveUrl,
          output: outPath,
          frame: s.frame,
          imageFormat: 'jpeg',
          jpegQuality: 90,
          puppeteerInstance: browser,
          timeoutInMilliseconds: 90000,
        });
        process.stdout.write(`Rendered ${s.name} (frame ${s.frame})\n`);
      }
      process.stdout.write('ALL 12 PREVIEW FRAMES RENDERED\n');
    }

    if (mode === 'render' || mode === 'all' || mode === 'test') {
      const videoComp = await selectComposition({
        serveUrl,
        id: 'LalbaghHeritage3D',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      const outVideo = mode === 'test' ? path.join(OUT_DIR, 'lalbagh_3d_test.mp4') : VIDEO_ONLY;
      const totalF = mode === 'test' ? 60 : 3600;
      const t0 = Date.now();
      let lastPct = -1;
      await renderMedia({
        composition: videoComp,
        serveUrl,
        codec: 'h264',
        pixelFormat: 'yuv420p',
        colorSpace: 'bt709',
        crf: 17,
        imageFormat: 'jpeg',
        jpegQuality: 93,
        muted: true,
        ...(mode === 'test' ? { frameRange: [0, 59] } : {}),
        outputLocation: outVideo,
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
      process.stdout.write(`VIDEO RENDER DONE in ${elapsed}s -> ${outVideo}\n`);

      if (mode !== 'test') {
        muxAudio();
      }
    }
  } finally {
    await browser.close({ silent: false });
  }
}

function muxAudio() {
  const hasVoice = fs.existsSync(VOICE_WAV);
  const hasMusic = fs.existsSync(MUSIC_WAV);
  process.stdout.write(`Muxing audio (voice=${hasVoice}, music=${hasMusic})...\n`);

  if (hasVoice && hasMusic) {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-i',
        VIDEO_ONLY,
        '-i',
        MUSIC_WAV,
        '-i',
        VOICE_WAV,
        '-filter_complex',
        '[2:a]aresample=48000,aformat=channel_layouts=stereo,alimiter=limit=0.95[vo];[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=-4dB[m0];[vo]asplit=2[vo_out][vo_sc];[m0][vo_sc]sidechaincompress=threshold=0.04:ratio=6:attack=30:release=350[m_duck];[vo_out][m_duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[aout]',
        '-map',
        '0:v:0',
        '-map',
        '[aout]',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '224k',
        '-shortest',
        '-movflags',
        '+faststart',
        FINAL_MP4,
      ],
      { stdio: 'inherit' }
    );
  } else if (hasMusic) {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-i',
        VIDEO_ONLY,
        '-i',
        MUSIC_WAV,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '224k',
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
  } else {
    fs.copyFileSync(VIDEO_ONLY, FINAL_MP4);
  }

  fs.mkdirSync(path.dirname(PROJECT_FINAL_MP4), { recursive: true });
  fs.copyFileSync(FINAL_MP4, PROJECT_FINAL_MP4);
  const mb = (fs.statSync(FINAL_MP4).size / (1024 * 1024)).toFixed(2);
  process.stdout.write(`FINAL 3D MP4 READY: ${FINAL_MP4} (${mb} MB)\n`);
  process.stdout.write(`COPIED TO PROJECT:  ${PROJECT_FINAL_MP4}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
