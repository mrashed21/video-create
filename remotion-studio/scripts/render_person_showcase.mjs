import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { openBrowser, selectComposition, renderStill, renderMedia } from '@remotion/renderer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO = path.resolve(__dirname, '..');
const OUT_DIR = path.join(STUDIO, 'out', 'person_upgrade_preview');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const FRAMES = [
  { name: '01_outfits_front', frame: 60 },
  { name: '02_walk_stride_a', frame: 135 },
  { name: '03_walk_stride_b', frame: 165 },
  { name: '04_actions_live', frame: 300 },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tinyPublic = path.join(STUDIO, 'out', '_empty_public');
  fs.mkdirSync(tinyPublic, { recursive: true });

  const serveUrl = await bundle({
    entryPoint: path.join(STUDIO, 'src', 'index.ts'),
    publicDir: tinyPublic,
  });

  const browser = await openBrowser('chrome', {
    gl: 'angle',
    ...(fs.existsSync(CHROME_PATH) ? { browserExecutable: CHROME_PATH } : {}),
  });

  try {
    const comp = await selectComposition({
      serveUrl,
      id: 'HeritagePersonShowcase3D',
      puppeteerInstance: browser,
      timeoutInMilliseconds: 90000,
    });

    for (const f of FRAMES) {
      const out = path.join(OUT_DIR, `${f.name}.jpg`);
      await renderStill({
        composition: comp,
        serveUrl,
        output: out,
        frame: f.frame,
        imageFormat: 'jpeg',
        jpegQuality: 92,
        puppeteerInstance: browser,
        timeoutInMilliseconds: 90000,
      });
      process.stdout.write(`Rendered ${f.name} -> ${out}\n`);
    }

    const demoMp4 = path.join(OUT_DIR, 'heritage_person_upgrade_demo.mp4');
    await renderMedia({
      composition: comp,
      serveUrl,
      codec: 'h264',
      pixelFormat: 'yuv420p',
      colorSpace: 'bt709',
      crf: 22,
      imageFormat: 'jpeg',
      jpegQuality: 90,
      muted: true,
      outputLocation: demoMp4,
      puppeteerInstance: browser,
      concurrency: 4,
      timeoutInMilliseconds: 120000,
    });
    process.stdout.write(`Rendered 12s demo MP4 -> ${demoMp4}\n`);
  } finally {
    await browser.close({ silent: false });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
