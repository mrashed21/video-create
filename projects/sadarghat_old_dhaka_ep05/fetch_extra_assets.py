"""Fetch targeted high-res Wikimedia Commons category photos for Old Dhaka landmarks & build extra contact sheet."""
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
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def query_category(cat, limit=24):
    d = api({
        "action": "query",
        "generator": "categorymembers",
        "gcmtitle": f"Category:{cat}",
        "gcmtype": "file",
        "gcmlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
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
        aspect = w / max(1, h)
        if aspect > 2.3 or aspect < 0.45:
            continue
        title = p["title"]
        low = title.lower()
        if any(b in low for b in ("plaque", "epitaph", "sign", "notice", "ticket", "map", "plan", "grave", "tombstone", "inscription")):
            continue
        out.append({
            "title": title,
            "w": w,
            "h": h,
            "url": it.get("url", ""),
            "thumburl": it.get("thumburl", ""),
            "score": w * h * (1.2 if h >= w else 1.0),
        })
    out.sort(key=lambda x: x["score"], reverse=True)
    return out


def search_fallback(q, limit=18):
    d = api({
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {q}",
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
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
        if it.get("mime") not in ("image/jpeg", "image/png") or w < 800 or h < 600:
            continue
        aspect = w / max(1, h)
        if aspect > 2.3 or aspect < 0.45:
            continue
        title = p["title"]
        low = title.lower()
        if any(b in low for b in ("plaque", "epitaph", "sign", "notice", "ticket", "map", "logo", "charak", "puja")):
            continue
        out.append({
            "title": title,
            "w": w,
            "h": h,
            "url": it.get("url", ""),
            "thumburl": it.get("thumburl", ""),
            "score": w * h,
        })
    out.sort(key=lambda x: x["score"], reverse=True)
    return out


TARGETS = [
    ("star_ext", "Star_Mosque", "Star Mosque Dhaka", 3),
    ("armenian_ext", "Armenian_Church,_Dhaka", "Armenian Church of the Holy Resurrection Dhaka", 3),
    ("dhakeshwari_ext", "Dhakeshwari_Temple", "Dhakeshwari Temple Dhaka", 2),
    ("shankhari_lane", "Shankhari_Bazar", "Shankhari Bazar street building Dhaka", 3),
    ("chawk_bazar", "Chawk_Bazar,_Dhaka", "Chawk Bazar Dhaka market", 2),
    ("ahsan_hi", "Ahsan_Manzil", "Ahsan Manzil Buriganga river", 2),
    ("mughal_river", "Antiquities_of_Dacca", "D'Oyly Dacca", 2),
    ("sadarghat_cat", "Sadarghat,_Dhaka", "Sadarghat terminal launch Dhaka", 2),
]

downloaded = []
used = set()

for prefix, cat, fb_q, need in TARGETS:
    cands = query_category(cat, 25)
    if len(cands) < need:
        cands += search_fallback(fb_q, 18)
    got = 0
    for c in cands:
        if c["title"] in used:
            continue
        fname = f"{prefix}_{got + 1}.jpg"
        dst = ASSETS / fname
        dl = c["thumburl"] if (c["w"] > 1800 and c["thumburl"]) else c["url"]
        ok = False
        for attempt in range(3):
            try:
                req = urllib.request.Request(dl, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=30) as r:
                    dst.write_bytes(r.read())
                im = Image.open(dst)
                im.verify()
                im = Image.open(dst)
                print(f"OK  {fname:22s} {im.size[0]:4d}x{im.size[1]:<4d}  {c['title']}")
                ok = True
                break
            except Exception as e:
                print(f"  retry {attempt+1} {fname}: {e}")
                time.sleep(1.5 * (attempt + 1))
        if ok:
            used.add(c["title"])
            downloaded.append(dst)
            got += 1
            time.sleep(0.25)
            if got >= need:
                break

# Contact sheet for newly fetched extra images
cols = 4
cw, ch = 360, 270
rows = max(1, (len(downloaded) + cols - 1) // cols)
sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 28))
draw = ImageDraw.Draw(sheet)
for idx, p in enumerate(downloaded):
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
print(f"Saved extra sheet: {out_sheet} ({len(downloaded)} images)")
