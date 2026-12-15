"""Extract transparent Constitution book sprite (from s1_book_embossed.jpg) and white dove sprite (from s3_white_dove_peace.jpg) for Ep29 thumbnail."""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PUB = Path(__file__).resolve().parent.parent / "public" / "ep29-article25"

W, H = 1080, 1920
BOOK_OUTER_POLY = [
    (56, 756), (58, 728), (72, 706), (102, 696),
    (636, 560), (648, 562), (654, 574),
    (1034, 1208), (1036, 1222), (1024, 1234), (1000, 1244),
    (998, 1296), (1018, 1312), (1016, 1328), (1002, 1336),
    (402, 1528), (384, 1526), (366, 1506), (356, 1468),
    (184, 1088), (62, 796), (56, 756),
]


def extract_book():
    src = PUB / "s1_book_embossed.jpg"
    out = PUB / "book_sprite.png"
    if not src.exists():
        print(f"Skipping book sprite (not yet rendered): {src}")
        return
    im = Image.open(src).convert("RGBA").resize((W, H), Image.Resampling.LANCZOS)
    ss = 3
    m = Image.new("L", (W * ss, H * ss), 0)
    ImageDraw.Draw(m).polygon([(x * ss, y * ss) for x, y in BOOK_OUTER_POLY], fill=255)
    m = m.resize((W, H), Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(radius=1.0))
    im.putalpha(m)
    bbox = im.getbbox()
    crop = im.crop(bbox)
    crop.save(out, format="PNG", optimize=True)
    print(f"Saved transparent book sprite: {out} ({crop.size})")


def extract_dove():
    src = PUB / "s3_white_dove_peace.jpg"
    out = PUB / "dove_sprite.png"
    if not src.exists():
        print(f"Skipping dove sprite (missing): {src}")
        return

    im = Image.open(src).convert("RGB")
    arr = np.array(im, dtype=np.float32)
    h, w, _ = arr.shape

    # Estimate per-row sky color from left/right margins (top-to-bottom sky gradient)
    margin = max(16, w // 25)
    sky_left = np.median(arr[:, :margin, :], axis=1)
    sky_right = np.median(arr[:, w - margin :, :], axis=1)
    x_t = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :, None]
    sky_bg = sky_left[:, None, :] * (1.0 - x_t) + sky_right[:, None, :] * x_t

    # Compute color difference + blueness metric relative to smooth sky model
    diff = arr - sky_bg
    dist = np.sqrt(np.sum(diff ** 2, axis=2))
    # Sky has B noticeably greater than R; dove feathers are warm/neutral white, olive leaves are green
    blue_excess = arr[:, :, 2] - arr[:, :, 0]
    sky_blue_excess = sky_bg[:, :, 2] - sky_bg[:, :, 0]

    # Candidate sky mask: close to sky gradient AND similar blueness
    cand_sky = (dist < 24.0) & (blue_excess > sky_blue_excess * 0.55)

    # Flood-fill from all 4 borders so enclosed bright feathers inside dove stay solid opaque
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if cand_sky[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if cand_sky[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if cand_sky[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if cand_sky[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and cand_sky[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # Build smooth anti-aliased alpha around the exterior sky boundary
    hard_fg = (~visited).astype(np.float32)
    # Soft ramp near boundary using color distance
    soft_ramp = np.clip((dist - 12.0) / 22.0, 0.0, 1.0)
    # Dilate exterior sky slightly to identify border zone for smooth transition
    sky_img = Image.fromarray((visited * 255).astype(np.uint8), mode="L")
    sky_dilated = np.array(sky_img.filter(ImageFilter.MaxFilter(7)), dtype=np.float32) / 255.0
    border_zone = (sky_dilated > 0.5) & (~visited)

    alpha = hard_fg.copy()
    alpha[border_zone] = np.minimum(1.0, soft_ramp[border_zone])

    # Gentle feather pass on alpha
    alpha_img = Image.fromarray(np.clip(alpha * 255.0, 0, 255).astype(np.uint8), mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=0.8))
    alpha_f = np.array(alpha_img, dtype=np.float32) / 255.0

    # Color decontamination on semi-transparent fringe pixels (remove sky blue halo)
    rgb_clean = arr.copy()
    fringe = (alpha_f > 0.03) & (alpha_f < 0.96)
    safe_a = np.maximum(alpha_f, 0.25)
    for c in range(3):
        decont = (arr[:, :, c] - (1.0 - alpha_f) * sky_bg[:, :, c]) / safe_a
        rgb_clean[:, :, c] = np.where(fringe, np.clip(decont, 0, 255), arr[:, :, c])

    rgba = np.dstack([rgb_clean.astype(np.uint8), np.clip(alpha_f * 255.0, 0, 255).astype(np.uint8)])
    out_im = Image.fromarray(rgba, mode="RGBA")
    bbox = out_im.getbbox()
    if bbox:
        pad = 12
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        out_im = out_im.crop((x0, y0, x1, y1))
    out_im.save(out, format="PNG", optimize=True)
    print(f"Saved transparent dove sprite: {out} ({out_im.size})")


if __name__ == "__main__":
    extract_book()
    extract_dove()
