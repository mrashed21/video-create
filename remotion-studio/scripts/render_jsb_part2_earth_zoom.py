"""Pre-render the 3D Spinning NASA Blue Marble Earth -> Bangladesh -> Dhaka -> Sher-e-Bangla Nagar
Jatiya Sangsad Bhaban aerial zoom clip (pure visuals; Remotion overlays razor-sharp Bangla text)."""
import json
import math
import random
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance

STUDIO_DIR = Path(__file__).resolve().parent.parent
VIDEO_CREATE = STUDIO_DIR.parent
PUB_DIR = STUDIO_DIR / "public" / "jsb-part2"
PUB_DIR.mkdir(parents=True, exist_ok=True)
GEOJSON_PATH = VIDEO_CREATE / "assets" / "maps" / "bd_districts.geojson"
OUT_MP4 = PUB_DIR / "scene1_earth_zoom.mp4"

W, H, FPS = 1080, 1920, 30
DUR = 3.20
N_FRAMES = int(round(DUR * FPS))

# Target: Jatiya Sangsad Bhaban, Sher-e-Bangla Nagar, Dhaka (23.7625°N, 90.3785°E)
TARGET_LAT = 23.7625
TARGET_LON = 90.3785


def clamp(x, a=0.0, b=1.0):
    return a if x < a else (b if x > b else x)


def lerp(a, b, t):
    return a + (b - a) * t


def ease_out(t):
    t = clamp(t)
    return 1.0 - (1.0 - t) ** 3


def ease_io(t):
    t = clamp(t)
    return t * t * (3.0 - 2.0 * t)


def load_earth():
    raw = Image.open(PUB_DIR / "earth_nasa.jpg").convert("RGB")
    raw = ImageEnhance.Brightness(raw).enhance(1.12)
    raw = ImageEnhance.Contrast(raw).enhance(1.15)
    raw = ImageEnhance.Color(raw).enhance(1.22)
    raw = raw.resize((2048, 1024), Image.Resampling.LANCZOS)
    return np.asarray(raw, dtype=np.float32)


def load_aerial_cover():
    raw = Image.open(PUB_DIR / "parliament_aerial.jpg").convert("RGB")
    raw = ImageEnhance.Brightness(raw).enhance(1.04)
    raw = ImageEnhance.Contrast(raw).enhance(1.08)
    raw = ImageEnhance.Color(raw).enhance(1.12)
    # Prepare 2x vertical canvas centered directly on the octagonal parliament + lake
    mw, mh = W * 2, H * 2
    sc = max(mw / raw.width, mh / raw.height)
    rw, rh = int(round(raw.width * sc)), int(round(raw.height * sc))
    rs = raw.resize((rw, rh), Image.Resampling.LANCZOS)
    # Center slightly towards upper-middle where the building + lake sit (~50% x, 42% y)
    cx = int(round(rw * 0.50))
    cy = int(round(rh * 0.44))
    x0 = max(0, min(rw - mw, cx - mw // 2))
    y0 = max(0, min(rh - mh, cy - mh // 2))
    return rs.crop((x0, y0, x0 + mw, y0 + mh))


def make_space_bg():
    bg = np.zeros((H, W, 3), dtype=np.float32)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    xx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    bg[:, :, 0] = 4.0 + 10.0 * np.exp(-((xx - 0.5) ** 2 / 0.35 + (yy - 0.54) ** 2 / 0.25))
    bg[:, :, 1] = 8.0 + 18.0 * np.exp(-((xx - 0.5) ** 2 / 0.38 + (yy - 0.54) ** 2 / 0.28))
    bg[:, :, 2] = 18.0 + 38.0 * np.exp(-((xx - 0.5) ** 2 / 0.40 + (yy - 0.54) ** 2 / 0.30))
    im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode="RGB")
    sd = ImageDraw.Draw(im)
    rnd = random.Random(1989)
    for _ in range(360):
        sx = rnd.randint(0, W - 1)
        sy = rnd.randint(0, H - 1)
        rad = rnd.choice([1, 1, 1, 2, 2, 3])
        br = rnd.randint(155, 255)
        col = rnd.choice([
            (br, br, br),
            (int(br * 0.85), int(br * 0.92), br),
            (br, int(br * 0.95), int(br * 0.82)),
        ])
        if rad == 1:
            sd.point((sx, sy), fill=col)
        else:
            sd.ellipse([sx - rad // 2, sy - rad // 2, sx + rad // 2, sy + rad // 2], fill=col)
    return np.asarray(im, dtype=np.float32)


def iter_rings(geom):
    if geom["type"] == "Polygon":
        yield geom["coordinates"][0]
    elif geom["type"] == "MultiPolygon":
        for poly in geom["coordinates"]:
            yield poly[0]


def render_bd_map_hi():
    feats = json.load(open(GEOJSON_PATH, encoding="utf-8"))["features"]
    mw, mh = W * 2, H * 2
    lon0, lon1 = 87.75, 92.95
    lat0, lat1 = 20.45, 26.85
    cos_lat = math.cos(math.radians((lat0 + lat1) / 2))
    span_x = (lon1 - lon0) * cos_lat
    span_y = lat1 - lat0
    sc = min((mw * 0.90) / span_x, (mh * 0.90) / span_y)
    ox = (mw - span_x * sc) / 2
    oy = (mh - span_y * sc) / 2

    def proj(lon, lat):
        return (ox + (lon - lon0) * cos_lat * sc, oy + (lat1 - lat) * sc)

    y = np.linspace(0.0, 1.0, mh, dtype=np.float32)[:, None]
    c0 = np.array([10, 38, 72], dtype=np.float32)
    c1 = np.array([18, 64, 106], dtype=np.float32)
    c2 = np.array([9, 34, 66], dtype=np.float32)
    bg_row = np.where(
        y < 0.55,
        c0 * (1 - y / 0.55) + c1 * (y / 0.55),
        c1 * (1 - (y - 0.55) / 0.45) + c2 * ((y - 0.55) / 0.45),
    )
    im = Image.fromarray(np.broadcast_to(bg_row[:, None, :], (mh, mw, 3)).astype(np.uint8), mode="RGB").convert("RGBA")
    d = ImageDraw.Draw(im)

    gx = math.floor(lon0)
    while gx <= lon1 + 1:
        d.line([proj(gx, lat0 - 1), proj(gx, lat1 + 1)], fill=(120, 178, 214, 72), width=2)
        gx += 0.5
    gy = math.floor(lat0)
    while gy <= lat1 + 1:
        d.line([proj(lon0 - 1, gy), proj(lon1 + 1, gy)], fill=(120, 178, 214, 72), width=2)
        gy += 0.5

    for pass_hi in (False, True):
        for idx, feat in enumerate(feats):
            name = feat["properties"].get("NAME_2", "")
            is_hi = name == "Dhaka"
            if is_hi != pass_hi:
                continue
            col = (224, 42, 66, 255) if is_hi else ((48, 140, 92, 255) if idx % 2 == 0 else (38, 122, 80, 255))
            for ring in iter_rings(feat["geometry"]):
                pts = [proj(lon, lat) for lon, lat in ring[:: (1 if is_hi else 2)]]
                if len(pts) >= 3:
                    d.polygon(pts, fill=col)
                    d.line(
                        pts + [pts[0]],
                        fill=(255, 242, 198, 255) if is_hi else (235, 248, 242, 220),
                        width=8 if is_hi else 2,
                    )

    jsb_xy = proj(TARGET_LON, TARGET_LAT)
    return im.convert("RGB"), jsb_xy


tex = load_earth()
th, tw = tex.shape[:2]
space_base = make_space_bg()
L = np.array([-0.34, 0.24, 0.91], dtype=np.float32)
L /= np.linalg.norm(L)
map_hi, jsb_xy = render_bd_map_hi()
aerial_hi = load_aerial_cover()


def draw_target_pulse(im_rgb, sx, sy, tl, vis=1.0, max_r=150):
    fr = im_rgb.convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for k in range(2):
        s = (tl * 2.2 + k * 0.5) % 1.0
        r = lerp(22, max_r, s)
        a = int(clamp((1.0 - s) * 0.95 * vis) * 255)
        od.ellipse([sx - r, sy - r, sx + r, sy + r], outline=(255, 224, 54, a), width=7)
    od.ellipse(
        [sx - 15, sy - 15, sx + 15, sy + 15],
        fill=(255, 76, 98, int(245 * vis)),
        outline=(255, 255, 255, int(245 * vis)),
        width=4,
    )
    fr.alpha_composite(ov)
    return fr.convert("RGB")


def render_earth(lon0_deg, lat0_deg, radius, cx, cy, tl):
    out = space_base.copy()
    R = float(radius)
    pad = R * 1.15
    x0 = max(0, int(math.floor(cx - pad)))
    x1 = min(W, int(math.ceil(cx + pad)))
    y0 = max(0, int(math.floor(cy - pad)))
    y1 = min(H, int(math.ceil(cy + pad)))
    if x1 <= x0 or y1 <= y0:
        return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGB")

    xs = (np.arange(x0, x1, dtype=np.float32) - cx) / R
    ys = -(np.arange(y0, y1, dtype=np.float32) - cy) / R
    nx = xs[None, :]
    ny = ys[:, None]
    r2 = nx * nx + ny * ny
    r_dist = np.sqrt(r2)
    roi = out[y0:y1, x0:x1]

    halo_mask = (r_dist >= 0.94) & (r_dist <= 1.15)
    if np.any(halo_mask):
        d_out = np.maximum(0.0, r_dist[halo_mask] - 1.0)
        h_int = np.exp(-(d_out / 0.048) ** 2) * 0.92
        roi[halo_mask, 0] = np.clip(roi[halo_mask, 0] + 62.0 * h_int, 0, 255)
        roi[halo_mask, 1] = np.clip(roi[halo_mask, 1] + 158.0 * h_int, 0, 255)
        roi[halo_mask, 2] = np.clip(roi[halo_mask, 2] + 255.0 * h_int, 0, 255)

    aa_rad = 1.0 + 1.6 / max(R, 10.0)
    inside = r_dist <= aa_rad
    if np.any(inside):
        nx_i = np.broadcast_to(nx, r2.shape)[inside]
        ny_i = np.broadcast_to(ny, r2.shape)[inside]
        r2_i = np.minimum(r2[inside], 1.0)
        nz_i = np.sqrt(np.maximum(0.0, 1.0 - r2_i))

        lat0 = math.radians(lat0_deg)
        c_lat = math.cos(lat0)
        s_lat = math.sin(lat0)
        ex = nx_i
        ey = ny_i * c_lat + nz_i * s_lat
        ez = -ny_i * s_lat + nz_i * c_lat

        lat_d = np.degrees(np.arcsin(np.clip(ey, -1.0, 1.0)))
        lon_d = lon0_deg + np.degrees(np.arctan2(ex, ez))

        u = (((lon_d + 180.0) % 360.0) / 360.0 * (tw - 1)).astype(np.int32)
        v = np.clip(((90.0 - lat_d) / 180.0 * (th - 1)), 0, th - 1).astype(np.int32)
        rgb = tex[v, u]

        ndotl = np.clip(nx_i * L[0] + ny_i * L[1] + nz_i * L[2], 0.0, 1.0)
        shade = (0.28 + 0.86 * ndotl)[:, None]
        shaded = rgb * shade

        rim = (np.power(1.0 - nz_i, 2.8) * 0.68)[:, None]
        atmo = np.array([76.0, 174.0, 255.0], dtype=np.float32)
        shaded = shaded * (1.0 - rim * 0.52) + atmo * rim

        edge_a = np.clip((1.0 - r_dist[inside]) * R * 0.7 + 0.8, 0.0, 1.0)[:, None]
        roi[inside] = shaded * edge_a + roi[inside] * (1.0 - edge_a)

    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGB")

    bd_lat = math.radians(TARGET_LAT)
    dlon = math.radians(TARGET_LON - lon0_deg)
    ex_t = math.cos(bd_lat) * math.sin(dlon)
    ey_t = math.sin(bd_lat)
    ez_t = math.cos(bd_lat) * math.cos(dlon)
    lat0 = math.radians(lat0_deg)
    nx_t = ex_t
    ny_t = ey_t * math.cos(lat0) - ez_t * math.sin(lat0)
    nz_t = ey_t * math.sin(lat0) + ez_t * math.cos(lat0)
    if nz_t > 0.20 and tl > 0.10:
        sx = cx + nx_t * R
        sy = cy - ny_t * R
        if -60 < sx < W + 60 and -60 < sy < H + 60:
            im = draw_target_pulse(im, sx, sy, tl, vis=clamp((nz_t - 0.20) / 0.35), max_r=150)
    return im


def render_bd_zoom(tl):
    p = ease_io(clamp((tl - 1.25) / 1.55))
    z = lerp(1.0, 5.10, p)
    cx = lerp(W, jsb_xy[0], ease_out(p))
    cy = lerp(H, jsb_xy[1], ease_out(p))
    cw = (W * 2) / z
    ch = (H * 2) / z
    x0 = clamp(cx - cw / 2, 0, W * 2 - cw)
    y0 = clamp(cy - ch / 2, 0, H * 2 - ch)
    fr = map_hi.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.Resampling.BICUBIC)
    sx = (jsb_xy[0] - x0) * (W / cw)
    sy = (jsb_xy[1] - y0) * (H / ch)
    return draw_target_pulse(fr, sx, sy, tl, vis=1.0, max_r=230)


def render_aerial_descent(tl):
    p = ease_out(clamp((tl - 2.35) / 0.85))
    z = lerp(1.0, 1.38, p)
    cw = (W * 2) / z
    ch = (H * 2) / z
    x0 = (W * 2 - cw) / 2.0
    y0 = (H * 2 - ch) / 2.0
    return aerial_hi.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.Resampling.BICUBIC)


cmd = [
    "ffmpeg", "-y", "-loglevel", "error",
    "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
    "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
    str(OUT_MP4),
]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(N_FRAMES):
    tl = i / FPS
    if tl < 1.52:
        p = clamp(tl / 1.48)
        lon0 = lerp(42.0, TARGET_LON, ease_out(p))
        lat0 = lerp(14.0, TARGET_LAT, ease_out(p))
        rad = 395.0 * (4.35 ** (p * p * 0.85 + p * 0.15))
        cy = lerp(1035.0, 960.0, p)
        earth_fr = render_earth(lon0, lat0, rad, 540.0, cy, tl)
        if tl > 1.24:
            fr = Image.blend(earth_fr, render_bd_zoom(tl), ease_io((tl - 1.24) / 0.28))
        else:
            fr = earth_fr
    elif tl < 2.68:
        bd_fr = render_bd_zoom(tl)
        if tl > 2.35:
            fr = Image.blend(bd_fr, render_aerial_descent(tl), ease_io((tl - 2.35) / 0.33))
        else:
            fr = bd_fr
    else:
        fr = render_aerial_descent(tl)
    proc.stdin.write(fr.tobytes())

proc.stdin.close()
proc.wait()
if proc.returncode != 0:
    raise RuntimeError(f"FFmpeg failed with code {proc.returncode}")
print(f"Built 3D Earth-to-Sangsad zoom clip: {OUT_MP4} ({N_FRAMES} frames, {OUT_MP4.stat().st_size:,} bytes)")
