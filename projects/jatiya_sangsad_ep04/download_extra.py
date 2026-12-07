"""Download 5 extra candidates slowly (no rate limit) and remove rejected watermark/English-text images."""
import json, time, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw

PROJ = Path(__file__).resolve().parent
ASSETS = PROJ / "assets"
HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org; educational documentary)"}

# Remove rejected files immediately
for bad in ("parliament_evening.jpg", "pak_stamp_1960s.jpg"):
    p = ASSETS / bad
    if p.exists():
        p.unlink()
        print(f"Removed rejected asset: {bad}")

EXTRA = {
    "construction_hist.jpg": "File:Jatiyo Sangsad Bhaban (Construction Picture).jpg",
    "sunset_flickr_1.jpg": "File:National Assembly of Bangladesh (6116278482).jpg",
    "sunset_flickr_2.jpg": "File:National Assembly of Bangladesh (19018585420).jpg",
    "sunset_flickr_3.jpg": "File:National Assembly of Bangladesh (6410656139).jpg",
    "kahn_tange_1964.jpg": "File:Kahn-Aalto-Tange-1964.jpg",
    "parliament_2013.jpg": "File:National Assembly of Bangladesh, August 2013.jpg",
}

url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
    "action": "query",
    "titles": "|".join(EXTRA.values()),
    "prop": "imageinfo",
    "iiprop": "url|size|extmetadata",
    "iiurlwidth": "1600",
    "format": "json",
})
req = urllib.request.Request(url, headers=HEADERS)
with urllib.request.urlopen(req, timeout=25) as r:
    d = json.loads(r.read().decode("utf-8"))

meta = {}
for page in d.get("query", {}).get("pages", {}).values():
    ii = page.get("imageinfo")
    if ii:
        it = ii[0]
        lic = it.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
        meta[page["title"]] = (it.get("width", 0), it.get("height", 0), lic, it.get("url", ""), it.get("thumburl", ""))

saved = []
for fname, title in EXTRA.items():
    if title not in meta:
        print(f"MISSING: {title}")
        continue
    w, h, lic, u, tu = meta[title]
    dl = tu if (w > 2000 and tu) else u
    time.sleep(1.5)
    try:
        req = urllib.request.Request(dl, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as r:
            (ASSETS / fname).write_bytes(r.read())
        im = Image.open(ASSETS / fname)
        print(f"OK {fname:24s} {im.size[0]}x{im.size[1]} [{lic}]")
        saved.append((fname, im.size, lic))
    except Exception as e:
        print(f"ERR {fname}: {e}")

if saved:
    cols = 3
    cw, ch = 460, 340
    rows = (len(saved) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 30))
    dr = ImageDraw.Draw(sheet)
    for i, (fn, sz, lic) in enumerate(saved):
        r, c = divmod(i, cols)
        im = Image.open(ASSETS / fn).convert("RGB")
        im.thumbnail((cw - 16, ch - 46), Image.Resampling.LANCZOS)
        sheet.paste(im, (c * cw + (cw - im.width) // 2, r * ch + 6 + (ch - 48 - im.height) // 2))
        dr.rectangle([c * cw + 4, r * ch + ch - 38, (c + 1) * cw - 4, (r + 1) * ch - 4], fill=(10, 14, 20))
        dr.text((c * cw + 10, r * ch + ch - 30), f"{fn} ({sz[0]}x{sz[1]}) [{lic}]"[:58], fill=(245, 245, 220))
    out = PROJ / "assets_extra_sheet.jpg"
    sheet.save(out, quality=88)
    print(f"Saved {out}")
