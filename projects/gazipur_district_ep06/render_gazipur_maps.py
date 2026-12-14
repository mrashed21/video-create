"""Pre-render 3D NASA Blue Marble Earth -> Gazipur GeoJSON zoom clip + crisp GeoJSON district maps for Gazipur District (Ep06)."""
import json
import math
import random
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance

PROJ = Path(__file__).resolve().parent
STUDIO = PROJ.parent.parent
ASSETS = PROJ / "assets"
GEOJSON_PATH = STUDIO / "assets" / "maps" / "bd_districts.geojson"
PUB_DIR = STUDIO / "remotion-studio" / "public" / "gazipur-ep06"
PUB_DIR.mkdir(parents=True, exist_ok=True)
OUT_MP4 = PUB_DIR / "scene1_earth_zoom.mp4"

W, H, FPS = 1080, 1920, 30
DUR = 3.20
N_FRAMES = int(round(DUR * FPS))

# Target: Gazipur District, north of Dhaka (24.095°N, 90.415°E)
TARGET_LAT = 24.095
TARGET_LON = 90.415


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


def iter_rings(geom):
    if geom["type"] == "Polygon":
        yield geom["coordinates"][0]
    elif geom["type"] == "MultiPolygon":
        for poly in geom["coordinates"]:
            yield poly[0]


FEATS = json.load(open(GEOJSON_PATH, encoding="utf-8"))["features"]


def render_geojson_map(mw, mh, lon_bounds, lat_bounds, highlights, bg_top=(10, 38, 72), bg_mid=(18, 64, 106), bg_bot=(9, 34, 66)):
    lon0, lon1 = lon_bounds
    lat0, lat1 = lat_bounds
    cos_lat = math.cos(math.radians((lat0 + lat1) / 2))
    span_x = (lon1 - lon0) * cos_lat
    span_y = lat1 - lat0
    sc = min((mw * 0.88) / span_x, (mh * 0.88) / span_y)
    ox = (mw - span_x * sc) / 2
    oy = (mh - span_y * sc) / 2

    def proj(lon, lat):
        return (ox + (lon - lon0) * cos_lat * sc, oy + (lat1 - lat) * sc)

    y = np.linspace(0.0, 1.0, mh, dtype=np.float32)[:, None]
    c0 = np.array(bg_top, dtype=np.float32)
    c1 = np.array(bg_mid, dtype=np.float32)
    c2 = np.array(bg_bot, dtype=np.float32)
    bg_row = np.where(y < 0.55, c0 * (1 - y / 0.55) + c1 * (y / 0.55), c1 * (1 - (y - 0.55) / 0.45) + c2 * ((y - 0.55) / 0.45))
    im = Image.fromarray(np.broadcast_to(bg_row[:, None, :], (mh, mw, 3)).astype(np.uint8), mode="RGB").convert("RGBA")
    d = ImageDraw.Draw(im)

    step = 0.25 if (lon1 - lon0) < 1.5 else 0.5
    gx = math.floor(lon0 / step) * step
    while gx <= lon1 + step:
        d.line([proj(gx, lat0 - 1), proj(gx, lat1 + 1)], fill=(120, 178, 214, 64), width=2)
        gx += step
    gy = math.floor(lat0 / step) * step
    while gy <= lat1 + step:
        d.line([proj(lon0 - 1, gy), proj(lon1 + 1, gy)], fill=(120, 178, 214, 64), width=2)
        gy += step

    centroids = {}
    for pass_hi in (False, True):
        for idx, feat in enumerate(FEATS):
            name = feat["properties"].get("NAME_2", "")
            is_hi = name in highlights
            if is_hi != pass_hi:
                continue
            col = highlights[name] if is_hi else ((44, 134, 88, 255) if idx % 2 == 0 else (36, 118, 76, 255))
            all_xy = []
            for ring in iter_rings(feat["geometry"]):
                pts = [proj(lon, lat) for lon, lat in ring[::(1 if is_hi else 2)]]
                if len(pts) >= 3:
                    d.polygon(pts, fill=col)
                    d.line(pts + [pts[0]], fill=(255, 242, 198, 255) if is_hi else (235, 248, 242, 200), width=7 if is_hi else 2)
                    all_xy.extend(pts)
            if all_xy:
                centroids[name] = (sum(p[0] for p in all_xy) / len(all_xy), sum(p[1] for p in all_xy) / len(all_xy))
    return im.convert("RGB"), proj, centroids


# 1. Static GeoJSON Documentary Maps for Scenes 2, 3, 4, 6
# Scene 2: Bangladesh map showing Gazipur (crimson) directly north of Dhaka (sky blue)
m2, proj2, c2 = render_geojson_map(
    W, H, (88.0, 92.7), (20.6, 26.7),
    highlights={"Dhaka": (36, 136, 224, 255), "Gazipur": (228, 42, 68, 255)},
)
m2.save(PUB_DIR / "map_bd_gazipur.jpg", quality=93)

# Scene 3 & 4: Zoomed Dhaka + Gazipur regional map showing 1984 split & relative area (1806.36 vs 1463.6 sq km)
m3, proj3, c3 = render_geojson_map(
    W, H, (89.55, 91.25), (22.95, 24.85),
    highlights={"Dhaka": (34, 128, 212, 255), "Gazipur": (224, 42, 66, 255)},
)
m3.save(PUB_DIR / "map_dhaka_gazipur_split.jpg", quality=93)

# Scene 6: Close-up Gazipur district map (exact geographic projection for 5 upazila pin overlays!)
m6, proj6, c6 = render_geojson_map(
    W, H, (90.02, 90.84), (23.70, 24.55),
    highlights={"Gazipur": (16, 138, 92, 255), "Dhaka": (30, 88, 132, 255)},
)
m6.save(PUB_DIR / "map_gazipur_upazilas.jpg", quality=93)

# Print exact pixel coordinates of the 5 upazilas on map_gazipur_upazilas.jpg so Remotion pins land with pinpoint accuracy!
UPAZILAS = [
    ("গাজীপুর সদর", 90.412, 23.998),
    ("কালিয়াকৈর", 90.215, 24.075),
    ("কালীগঞ্জ", 90.568, 23.930),
    ("কাপাসিয়া", 90.565, 24.118),
    ("শ্রীপুর", 90.468, 24.205),
]
upazila_coords = {name: [round(proj6(lon, lat)[0]), round(proj6(lon, lat)[1])] for name, lon, lat in UPAZILAS}
print("MAP COORDS S2:", {k: [round(v[0]), round(v[1])] for k, v in c2.items() if k in ("Gazipur", "Dhaka")})
print("MAP COORDS S3:", {k: [round(v[0]), round(v[1])] for k, v in c3.items() if k in ("Gazipur", "Dhaka")})
print("UPAZILA COORDS S6:", upazila_coords)

# 2. Pre-render 3D NASA Blue Marble Earth -> Bangladesh GeoJSON Gazipur Zoom (scene1_earth_zoom.mp4)
raw = Image.open(ASSETS / "earth_nasa.jpg").convert("RGB")
raw = ImageEnhance.Brightness(raw).enhance(1.12)
raw = ImageEnhance.Contrast(raw).enhance(1.14)
raw = ImageEnhance.Color(raw).enhance(1.20)
tex = np.asarray(raw.resize((2048, 1024), Image.Resampling.LANCZOS), dtype=np.float32)
th, tw = tex.shape[:2]

bg = np.zeros((H, W, 3), dtype=np.float32)
yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
xx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
bg[:, :, 0] = 4.0 + 10.0 * np.exp(-((xx - 0.5) ** 2 / 0.35 + (yy - 0.54) ** 2 / 0.25))
bg[:, :, 1] = 8.0 + 18.0 * np.exp(-((xx - 0.5) ** 2 / 0.38 + (yy - 0.54) ** 2 / 0.28))
bg[:, :, 2] = 18.0 + 38.0 * np.exp(-((xx - 0.5) ** 2 / 0.40 + (yy - 0.54) ** 2 / 0.30))
space_im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode="RGB")
sd = ImageDraw.Draw(space_im)
rnd = random.Random(1984)
for _ in range(340):
    sx, sy = rnd.randint(0, W - 1), rnd.randint(0, H - 1)
    rad = rnd.choice([1, 1, 1, 2, 2, 3])
    br = rnd.randint(155, 255)
    col = rnd.choice([(br, br, br), (int(br * 0.85), int(br * 0.92), br), (br, int(br * 0.95), int(br * 0.82))])
    if rad == 1:
        sd.point((sx, sy), fill=col)
    else:
        sd.ellipse([sx - rad // 2, sy - rad // 2, sx + rad // 2, sy + rad // 2], fill=col)
space_base = np.asarray(space_im, dtype=np.float32)

L = np.array([-0.34, 0.24, 0.91], dtype=np.float32)
L /= np.linalg.norm(L)
map_hi, proj_hi, ctr_hi = render_geojson_map(
    W * 2, H * 2, (87.75, 92.95), (20.45, 26.85),
    highlights={"Dhaka": (34, 128, 212, 255), "Gazipur": (228, 42, 68, 255)},
)
gazipur_xy = ctr_hi.get("Gazipur", proj_hi(TARGET_LON, TARGET_LAT))


def draw_target_pulse(im_rgb, sx, sy, tl, vis=1.0, max_r=150):
    fr = im_rgb.convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for k in range(2):
        s = (tl * 2.1 + k * 0.5) % 1.0
        r = lerp(20, max_r, s)
        a = int(clamp((1.0 - s) * 0.95 * vis) * 255)
        od.ellipse([sx - r, sy - r, sx + r, sy + r], outline=(255, 86, 108, a), width=7)
    od.ellipse([sx - 15, sy - 15, sx + 15, sy + 15], fill=(255, 92, 112, int(245 * vis)), outline=(255, 255, 255, int(245 * vis)), width=4)
    fr.alpha_composite(ov)
    return fr.convert("RGB")


def render_earth(lon0_deg, lat0_deg, radius, cx, cy, tl):
    out = space_base.copy()
    R = float(radius)
    pad = R * 1.15
    x0, x1 = max(0, int(math.floor(cx - pad))), min(W, int(math.ceil(cx + pad)))
    y0, y1 = max(0, int(math.floor(cy - pad))), min(H, int(math.ceil(cy + pad)))
    if x1 <= x0 or y1 <= y0:
        return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGB")

    xs = (np.arange(x0, x1, dtype=np.float32) - cx) / R
    ys = -(np.arange(y0, y1, dtype=np.float32) - cy) / R
    nx, ny = xs[None, :], ys[:, None]
    r2 = nx * nx + ny * ny
    r_dist = np.sqrt(r2)
    roi = out[y0:y1, x0:x1]

    halo = (r_dist >= 0.94) & (r_dist <= 1.15)
    if np.any(halo):
        d_out = np.maximum(0.0, r_dist[halo] - 1.0)
        h_int = np.exp(-(d_out / 0.048) ** 2) * 0.92
        roi[halo, 0] = np.clip(roi[halo, 0] + 62.0 * h_int, 0, 255)
        roi[halo, 1] = np.clip(roi[halo, 1] + 158.0 * h_int, 0, 255)
        roi[halo, 2] = np.clip(roi[halo, 2] + 255.0 * h_int, 0, 255)

    inside = r_dist <= (1.0 + 1.6 / max(R, 10.0))
    if np.any(inside):
        nx_i = np.broadcast_to(nx, r2.shape)[inside]
        ny_i = np.broadcast_to(ny, r2.shape)[inside]
        nz_i = np.sqrt(np.maximum(0.0, 1.0 - np.minimum(r2[inside], 1.0)))
        lat0 = math.radians(lat0_deg)
        ex = nx_i
        ey = ny_i * math.cos(lat0) + nz_i * math.sin(lat0)
        ez = -ny_i * math.sin(lat0) + nz_i * math.cos(lat0)
        lat_d = np.degrees(np.arcsin(np.clip(ey, -1.0, 1.0)))
        lon_d = lon0_deg + np.degrees(np.arctan2(ex, ez))
        u = (((lon_d + 180.0) % 360.0) / 360.0 * (tw - 1)).astype(np.int32)
        v = np.clip(((90.0 - lat_d) / 180.0 * (th - 1)), 0, th - 1).astype(np.int32)
        rgb = tex[v, u]
        ndotl = np.clip(nx_i * L[0] + ny_i * L[1] + nz_i * L[2], 0.0, 1.0)
        shaded = rgb * (0.28 + 0.86 * ndotl)[:, None]
        rim = (np.power(1.0 - nz_i, 2.8) * 0.68)[:, None]
        shaded = shaded * (1.0 - rim * 0.52) + np.array([76.0, 174.0, 255.0], dtype=np.float32) * rim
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
    if nz_t > 0.20 and tl > 0.12:
        sx, sy = cx + nx_t * R, cy - ny_t * R
        if -60 < sx < W + 60 and -60 < sy < H + 60:
            im = draw_target_pulse(im, sx, sy, tl, vis=clamp((nz_t - 0.20) / 0.35), max_r=150)
    return im


def render_bd_zoom(tl):
    p = ease_io(clamp((tl - 1.38) / 1.48))
    z = lerp(1.0, 4.35, p)
    cx = lerp(W, gazipur_xy[0], ease_out(p))
    cy = lerp(H, gazipur_xy[1], ease_out(p))
    cw, ch = (W * 2) / z, (H * 2) / z
    x0 = clamp(cx - cw / 2, 0, W * 2 - cw)
    y0 = clamp(cy - ch / 2, 0, H * 2 - ch)
    fr = map_hi.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.Resampling.BICUBIC)
    sx = (gazipur_xy[0] - x0) * (W / cw)
    sy = (gazipur_xy[1] - y0) * (H / ch)
    return draw_target_pulse(fr, sx, sy, tl, vis=1.0, max_r=230)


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
    if tl < 1.66:
        p = clamp(tl / 1.60)
        lon0 = lerp(42.0, TARGET_LON, ease_out(p))
        lat0 = lerp(14.0, TARGET_LAT, ease_out(p))
        rad = 395.0 * (4.25 ** (p * p * 0.85 + p * 0.15))
        cy = lerp(1035.0, 960.0, p)
        earth_fr = render_earth(lon0, lat0, rad, 540.0, cy, tl)
        fr = Image.blend(earth_fr, render_bd_zoom(tl), ease_io((tl - 1.38) / 0.28)) if tl > 1.38 else earth_fr
    else:
        fr = render_bd_zoom(tl)
    proc.stdin.write(fr.tobytes())

proc.stdin.close()
proc.wait()
if proc.returncode != 0:
    raise RuntimeError("FFmpeg failed")
print(f"Built Gazipur 3D Earth zoom & GeoJSON maps -> {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)")
