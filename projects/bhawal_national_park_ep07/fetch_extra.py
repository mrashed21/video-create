"""Fetch 3 targeted high-res replacements: real Shorea robusta sal tree photo, Burmese python in nature,
and Bhawal National Park lake/boat/picnic photo, then copy all curated photos to remotion public/bhawal-ep07."""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw

PROJ = Path(__file__).resolve().parent
ASSETS = PROJ / "assets"
HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org; educational documentary)"}


def api(params):
    time.sleep(1.5)
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 3:
                wait = 4.5 * (attempt + 1)
                print(f"  429 backoff {wait}s...")
                time.sleep(wait)
            else:
                raise


def download_file(url, dst):
    time.sleep(1.0)
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as r:
                dst.write_bytes(r.read())
            im = Image.open(dst)
            im.verify()
            return True
        except Exception as e:
            print(f"  dl retry {attempt+1} {dst.name}: {e}")
            time.sleep(3.0 * (attempt + 1))
    dst.unlink(missing_ok=True)
    return False


SEARCHES = [
    ("sal_real", "Shorea robusta tree forest", 2),
    ("python_wild", "Python bivittatus OR Burmese python grass forest", 2),
    ("bhawal_lake", "Bhawal National Park lake OR boat OR picnic", 3),
]

BAD = ("drawing", "illustration", "flora", "diagram", "svg", "map", "sign", "plaque", "logo", "destruction", "building", "bipsot")
extra_files = []

for prefix, q, need in SEARCHES:
    d = api({
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {q}",
        "gsrnamespace": "6",
        "gsrlimit": "15",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1600",
        "format": "json",
    })
    cands = []
    for p in d.get("query", {}).get("pages", {}).values():
        ii = p.get("imageinfo")
        if not ii:
            continue
        it = ii[0]
        w, h = it.get("width", 0), it.get("height", 0)
        if it.get("mime") not in ("image/jpeg", "image/png") or w < 950 or h < 650:
            continue
        aspect = w / max(1, h)
        if aspect > 2.2 or aspect < 0.45:
            continue
        low = p["title"].lower()
        if any(b in low for b in BAD):
            continue
        cands.append({"title": p["title"], "w": w, "h": h, "url": it["url"], "thumburl": it.get("thumburl", "")})
    cands.sort(key=lambda x: x["w"] * x["h"], reverse=True)
    got = 0
    for c in cands:
        fname = f"{prefix}_{got + 1}.jpg"
        dl = c["thumburl"] if (c["w"] > 1800 and c["thumburl"]) else c["url"]
        if download_file(dl, ASSETS / fname):
            im = Image.open(ASSETS / fname)
            print(f"OK  {fname:20s} {im.size[0]:4d}x{im.size[1]:<4d}  {c['title']}")
            extra_files.append(ASSETS / fname)
            got += 1
            if got >= need:
                break

if extra_files:
    cols = 4
    cw, ch = 360, 270
    rows = max(1, (len(extra_files) + cols - 1) // cols)
    sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 28))
    draw = ImageDraw.Draw(sheet)
    for idx, p in enumerate(extra_files):
        r, c = divmod(idx, cols)
        im = Image.open(p).convert("RGB")
        orig_sz = im.size
        im.thumbnail((cw - 12, ch - 36), Image.Resampling.LANCZOS)
        x0 = c * cw + (cw - im.width) // 2
        y0 = r * ch + 4 + (ch - 36 - im.height) // 2
        sheet.paste(im, (x0, y0))
        draw.rectangle([c * cw, (r + 1) * ch - 30, (c + 1) * cw, (r + 1) * ch], fill=(10, 14, 18))
        draw.text((c * cw + 8, (r + 1) * ch - 24), f"{p.name} ({orig_sz[0]}x{orig_sz[1]})", fill=(255, 230, 120))
    out_sheet = PROJ / "assets_extra_sheet.jpg"
    sheet.save(out_sheet, quality=88)
    print(f"Saved extra sheet: {out_sheet}")
