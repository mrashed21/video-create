"""Build clean contact sheets for Episode 07: Rooppur Nuclear Power Plant.
- 24-frame sheet (6x4) for main 240s video
- 17-frame sheet (6x3) for YouTube Shorts 170s video
Copies sheets to remotion-studio/out, projects/rooppur_nuclear/out, and episode07-rooppur-nuclear/.
"""
import math
import shutil
from pathlib import Path
from PIL import Image, ImageDraw

STUDIO = Path(__file__).resolve().parent.parent
VIDEO_CREATE = STUDIO.parent
ROOT = VIDEO_CREATE.parent
STUDIO_OUT = STUDIO / 'out'
PROJECT_OUT = VIDEO_CREATE / 'projects' / 'rooppur_nuclear' / 'out'
EPISODE_DIR = ROOT / 'episode07-rooppur-nuclear' / 'episode07-rooppur-nuclear'


def make_sheet(frames_dir: Path, count: int, cols: int, out_name: str):
    rows = math.ceil(count / cols)
    cell_w, cell_h = 360, 640
    pad = 14
    W = cols * cell_w + (cols + 1) * pad
    H = rows * cell_h + (rows + 1) * pad

    sheet = Image.new('RGB', (W, H), (14, 20, 30))
    draw = ImageDraw.Draw(sheet)

    for i in range(count):
        p = frames_dir / f'part-{i + 1:02d}.jpg'
        if not p.exists():
            raise FileNotFoundError(f'Missing frame: {p}')
        im = Image.open(p).convert('RGB').resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        r = i // cols
        c = i % cols
        x = pad + c * (cell_w + pad)
        y = pad + r * (cell_h + pad)
        sheet.paste(im, (x, y))
        draw.rectangle([x, y, x + cell_w - 1, y + cell_h - 1], outline=(255, 216, 74), width=2)

    out_paths = [
        STUDIO_OUT / out_name,
        PROJECT_OUT / out_name,
        EPISODE_DIR / out_name,
    ]
    sheet.save(out_paths[0], format='JPEG', quality=90, optimize=True)
    for dst in out_paths[1:]:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(out_paths[0], dst)
    print(f'Saved contact sheet ({count} frames, {W}x{H}) -> {out_paths[2]}')


def main():
    make_sheet(EPISODE_DIR / 'frames_24', 24, 6, 'rooppur_nuclear_3d_24_frames_sheet.jpg')
    make_sheet(EPISODE_DIR / 'frames_17', 17, 6, 'rooppur_nuclear_shorts_3d_17_frames_sheet.jpg')


if __name__ == '__main__':
    main()
