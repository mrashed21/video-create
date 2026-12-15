import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { openBrowser, selectComposition, renderStill, renderMedia } from '@remotion/renderer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO = path.resolve(__dirname, '..');
const OUT_DIR = path.join(STUDIO, 'out');
const PREVIEW_DIR = path.join(OUT_DIR, 'jsb_part2_previews');
const THUMB_JPG = path.join(OUT_DIR, 'jsb_part2_thumb.jpg');
const RAW_MP4 = path.join(OUT_DIR, 'jsb_part2_raw.mp4');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const mode = process.argv[2] || 'preview';

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  process.stdout.write('Bundling Remotion studio...\n');
  const serveUrl = await bundle({
    entryPoint: path.join(STUDIO, 'src', 'index.ts'),
    publicDir: path.join(STUDIO, 'public'),
  });
  process.stdout.write(`Bundled at ${serveUrl}\n`);

  const browserOpts = {
    gl: 'angle',
    ...(fs.existsSync(CHROME_PATH) ? { browserExecutable: CHROME_PATH } : {}),
  };

  const browser = await openBrowser('chrome', browserOpts);
  try {
    if (mode === 'preview' || mode === 'thumb') {
      const thumbComp = await selectComposition({
        serveUrl,
        id: 'JatiyaSangsadPart2Thumbnail',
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

    if (mode === 'preview') {
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      const videoComp = await selectComposition({
        serveUrl,
        id: 'JatiyaSangsadPart2-120s',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      // Inspect every single scene (plus 3 beats of Scene 1 Earth zoom -> aerial -> lake)
      const samples = [
        { name: 's01a_earth', frame: 20 },
        { name: 's01b_dhaka', frame: 58 },
        { name: 's01c_aerial', frame: 135 },
        { name: 's02_lake_dusk', frame: 525 },
        { name: 's03_9blocks', frame: 720 },
        { name: 's04_chamber', frame: 1020 },
        { name: 's05_nocolumns', frame: 1320 },
        { name: 's06_geometry', frame: 1640 },
        { name: 's07_ambulatory', frame: 1855 },
        { name: 's08_marble', frame: 2240 },
        { name: 's09_gurushishya', frame: 2560 },
        { name: 's10_agakhan', frame: 2820 },
        { name: 's11_riverine', frame: 3120 },
        { name: 's12_comment', frame: 3480 },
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
      process.stdout.write('ALL PREVIEW FRAMES RENDERED\n');
    }

    if (mode === 'render' || mode === 'test') {
      const videoComp = await selectComposition({
        serveUrl,
        id: 'JatiyaSangsadPart2-120s',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      const outVideo = mode === 'test'
        ? path.join(OUT_DIR, 'jsb_part2_test_1s.mp4')
        : path.join(OUT_DIR, 'jsb_part2_video_only.mp4');
      const totalF = mode === 'test' ? 30 : 3600;
      const t0 = Date.now();
      let lastPct = -1;
      await renderMedia({
        composition: videoComp,
        serveUrl,
        codec: 'h264',
        pixelFormat: 'yuv420p',
        colorSpace: 'bt709',
        crf: 16,
        imageFormat: 'jpeg',
        jpegQuality: 94,
        muted: true,
        ...(mode === 'test' ? { frameRange: [0, 29] } : {}),
        outputLocation: outVideo,
        puppeteerInstance: browser,
        concurrency: 5,
        timeoutInMilliseconds: 120000,
        onProgress: ({ progress, renderedFrames, encodedFrames }) => {
          const pct = Math.floor(progress * 100);
          if (pct >= lastPct + 10 || pct === 100) {
            lastPct = pct;
            process.stdout.write(`Render: ${pct}% (rendered ${renderedFrames}/${totalF}, encoded ${encodedFrames}/${totalF})\n`);
          }
        },
      });
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      process.stdout.write(`VIDEO RENDER DONE in ${elapsed}s -> ${outVideo}\n`);
    }
  } finally {
    await browser.close({ silent: false });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
