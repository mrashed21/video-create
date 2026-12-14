"""Polite category fetch for Bhawal Rajbari, Gazipur Safari Park, Garment Factory, and Gazipur City."""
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
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 2:
                time.sleep(5.0 * (attempt + 1))
            else:
                raise


def fetch_cat(prefix, cat, need=2):
    d = api({
        "action": "query",
        "generator": "categorymembers",
        "gcmtitle": f"Category:{cat}",
        "gcmtype": "file",
        "gcmlimit": "24",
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
        if it.get("mime") not in ("image/jpeg", "image/png") or w < 900 or h < 600:
            continue
        aspect = w / max(1, h)
        if aspect > 2.2 or aspect < 0.45:
            continue
        low = p["title"].lower()
        if any(b in low for b in ("sign", "ticket", "map", "logo", "gate", "board", "notice")):
            continue
        cands.append({"title": p["title"], "w": w, "h": h, "url": it["url"], "thumburl": it.get("thumburl", "")})
    cands.sort(key=lambda x: x["w"] * x["h"], reverse=True)
    got = []
    for c in cands:
        fname = f"{prefix}_{len(got) + 1}.jpg"
        dst = ASSETS / fname
        dl = c["thumburl"] if (c["w"] > 1800 and c["thumburl"]) else c["url"]
        time.sleep(1.0)
        try:
            req = urllib.request.Request(dl, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=25) as r:
                dst.write_bytes(r.read())
            im = Image.open(dst)
            im.verify()
            im = Image.open(dst)
            print(f"OK  {fname:22s} {im.size[0]:4d}x{im.size[1]:<4d}  {c['title']}")
            got.append(dst)
            if len(got) >= need:
                break
        except Exception as e:
            print(f"  skip {c['title']}: {e}")
    return got


files = []
for pref, cat, n in [
    ("rajbari_hi", "Bhawal_Rajbari", 2),
    ("safari_cat", "Bangabandhu_Sheikh_Mujib_Safari_Park", 3),
    ("garment_cat", "Clothing_industry_in_Bangladesh", 2),
    ("gazipur_cat", "Gazipur_District", 2),
    ("nuhash_cat", "Nuhash_Polli", 2),
]:
    try:
        files.extend(fetch_cat(pref, cat, n))
    except Exception as e:
        print(f"CAT ERR {pref}: {e}")

if files:
    cols = 4
    cw, ch = 360, 270
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 28))
    draw = ImageDraw.Draw(sheet)
    for idx, p in enumerate(files):
        r, c = divmod(idx, cols)
        im = Image.open(p).convert("RGB")
        orig = im.size
        im.thumbnail((cw - 12, ch - 36), Image.Resampling.LANCZOS)
        sheet.paste(im, (c * cw + (cw - im.width) // 2, r * ch + 4 + (ch - 36 - im.height) // 2))
        draw.rectangle([c * cw, (r + 1) * ch - 30, (c + 1) * cw, (r + 1) * ch], fill=(10, 14, 18))
        draw.text((c * cw + 8, (r + 1) * ch - 24), f"{p.name} ({orig[0]}x{orig[1]})", fill=(255, 230, 120))
    out = PROJ / "assets_extra_sheet.jpg"
    sheet.save(out, quality=88)
    print(f"Saved extra sheet: {out} ({len(files)} images)")
