"""Polite targeted fetch for 4 remaining iconic photos (Star Mosque exterior, Dhakeshwari courtyard, Biryani plate, Chawkbazar) + build extra contact sheet."""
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
    time.sleep(1.2)
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def search_clean(q, exclude=()):
    d = api({
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {q}",
        "gsrnamespace": "6",
        "gsrlimit": "12",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1600",
        "format": "json",
    })
    out = []
    for p in d.get("query", {}).get("pages", {}).values():
        ii = p.get("imageinfo")
        if not ii:
            continue
        it = ii[0]
        w, h = it.get("width", 0), it.get("height", 0)
        if it.get("mime") not in ("image/jpeg", "image/png") or w < 900 or h < 600:
            continue
        low = p["title"].lower()
        if any(b in low for b in ("ambassador", "earl", "miller", "plaque", "sign", "map", "logo", "wiki") + tuple(exclude)):
            continue
        aspect = w / max(1, h)
        if aspect > 2.2 or aspect < 0.45:
            continue
        out.append({"title": p["title"], "w": w, "h": h, "url": it.get("url", ""), "thumburl": it.get("thumburl", "")})
    out.sort(key=lambda x: x["w"] * x["h"], reverse=True)
    return out


QUERIES = [
    ("star_dome_1.jpg", "Tara Masjid domes Dhaka"),
    ("dhakeshwari_main_1.jpg", "Dhakeshwari National Temple main entrance"),
    ("biryani_plate_1.jpg", "Kacchi Biryani Dhaka plate"),
    ("chawkbazar_1.jpg", "Chawkbazar Iftar OR market Old Dhaka"),
    ("shankhari_bangles_1.jpg", "Shankha bangles Old Dhaka OR Shankhari"),
]

for fname, q in QUERIES:
    dst = ASSETS / fname
    if dst.exists() and dst.stat().st_size > 8000:
        continue
    try:
        cands = search_clean(q)
        for c in cands[:3]:
            dl = c["thumburl"] if (c["w"] > 1800 and c["thumburl"]) else c["url"]
            time.sleep(1.0)
            try:
                req = urllib.request.Request(dl, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=25) as r:
                    dst.write_bytes(r.read())
                im = Image.open(dst)
                im.verify()
                im = Image.open(dst)
                print(f"OK  {fname:24s} {im.size[0]:4d}x{im.size[1]:<4d}  {c['title']}")
                break
            except Exception as e:
                print(f"  skip {c['title']}: {e}")
    except Exception as e:
        print(f"ERR {fname}: {e}")

# Build contact sheet of all extra images
extra = sorted(
    p for p in ASSETS.glob("*.jpg")
    if p.name.startswith(("star_ext", "star_dome", "armenian_ext", "dhakeshwari_ext", "dhakeshwari_main", "shankhari_lane", "shankhari_bangles", "chawkbazar", "biryani_plate", "ahsan_hi", "mughal_river"))
)
cols = 4
cw, ch = 360, 270
rows = max(1, (len(extra) + cols - 1) // cols)
sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 28))
draw = ImageDraw.Draw(sheet)
for idx, p in enumerate(extra):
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
print(f"Saved extra sheet: {out_sheet} ({len(extra)} images)")
