import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { openBrowser, selectComposition, renderStill, renderMedia } from '@remotion/renderer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO = path.resolve(__dirname, '..');
const PROJ_OUT = path.resolve(STUDIO, '..', 'projects', 'constitution_ep29_article25', 'out');
const PREVIEW_DIR = path.join(PROJ_OUT, 'previews');
const THUMB_JPG = path.join(PROJ_OUT, 'thumbnail.jpg');
const VIDEO_ONLY = path.join(PROJ_OUT, 'video_only.mp4');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const mode = process.argv[2] || 'preview';

async function main() {
  fs.mkdirSync(PROJ_OUT, { recursive: true });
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
    if (mode === 'preview' || mode === 'thumb' || mode === 'all') {
      const thumbComp = await selectComposition({
        serveUrl,
        id: 'ConstitutionEp29Thumbnail',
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
        id: 'ConstitutionEp29Article25',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      const samples = [
        { name: 's1a_world_map', frame: 36 },
        { name: 's1b_book', frame: 230 },
        { name: 's2_flags_handshake', frame: 390 },
        { name: 's3a_negotiation', frame: 660 },
        { name: 's3b_white_dove', frame: 810 },
        { name: 's4_disarmament', frame: 1020 },
        { name: 's5_many_nations', frame: 1320 },
        { name: 's6_outro', frame: 1620 },
      ];
      for (const s of samples) {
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
        id: 'ConstitutionEp29Article25',
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      const totalF = 1800;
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
        jpegQuality: 94,
        muted: true,
        outputLocation: VIDEO_ONLY,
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
      process.stdout.write(`VIDEO RENDER DONE in ${elapsed}s -> ${VIDEO_ONLY}\n`);
    }
  } finally {
    await browser.close({ silent: false });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
