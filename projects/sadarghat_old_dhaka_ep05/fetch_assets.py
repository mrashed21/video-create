"""Search & download curated copyright-free Wikimedia Commons real photos for Sadarghat & Old Dhaka (Ep05)
and build a labeled visual contact sheet (assets_sheet.jpg) for mandatory pixel inspection."""
import json
import shutil
import time
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw

PROJ = Path(__file__).resolve().parent
ASSETS = PROJ / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)
STUDIO_PROJS = PROJ.parent
HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org; educational documentary)"}


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def search_commons(query, limit=12):
    d = api({
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {query}",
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
        mime = it.get("mime", "")
        if mime not in ("image/jpeg", "image/png") or w < 900 or h < 600:
            continue
        title = p["title"]
        low = title.lower()
        if any(bad in low for bad in ("logo", "map", "flag", "diagram", "stamp", "collage", "signboard", "poster")):
            continue
        lic = it.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
        out.append({
            "title": title,
            "w": w,
            "h": h,
            "license": lic,
            "url": it.get("url", ""),
            "thumburl": it.get("thumburl", ""),
            "area": w * h,
        })
    out.sort(key=lambda x: x["area"], reverse=True)
    return out


# 1. Copy already-verified local Wikimedia Commons / NASA assets from earlier Dhaka episodes
LOCAL_COPIES = {
    "earth_nasa.jpg": STUDIO_PROJS / "jatiya_sangsad_ep04" / "assets" / "earth_nasa.jpg",
    "mughal_dhaka.jpg": STUDIO_PROJS / "ahsan_manzil_ep03" / "assets" / "mughal_dhaka.jpg",
    "sadarghat_boats_local.jpg": STUDIO_PROJS / "ahsan_manzil_ep03" / "assets" / "sadarghat_boats.jpg",
    "ahsan_manzil_1.jpg": STUDIO_PROJS / "ahsan_manzil_ep03" / "assets" / "ahsan_manzil.jpg",
    "ahsan_manzil_2.jpg": STUDIO_PROJS / "ahsan_manzil_ep03" / "assets" / "ahsan_dhaka.jpg",
    "star_mosque_1.jpg": STUDIO_PROJS / "dhaka_ep01" / "assets" / "star_mosque.jpg",
}
for fname, src in LOCAL_COPIES.items():
    if src.exists():
        shutil.copy2(src, ASSETS / fname)
        im = Image.open(ASSETS / fname)
        print(f"LOCAL {fname:26s} {im.size[0]}x{im.size[1]}")

# 2. Exact Wikimedia Commons files (including mandatory File:Sadarghat_02.jpg) + curated searches
EXACT_WANT = {
    "sadarghat_02.jpg": "File:Sadarghat_02.jpg",
}

SEARCH_SLOTS = [
    ("sadarghat_launches", "Sadarghat launch terminal Buriganga Dhaka", 2),
    ("buriganga_boats", "Buriganga River wooden boats Sadarghat Dhaka", 2),
    ("dhaka_1800s_river", "D'Oyly Dacca river Buriganga painting", 1),
    ("star_mosque_tiles", "Tara Masjid Star Mosque Dhaka mosaic tiles", 2),
    ("armenian_church", "Armenian Church Dhaka Armanitola", 2),
    ("dhakeshwari_temple", "Dhakeshwari National Temple Dhaka", 2),
    ("shankhari_bazar", "Shankhari Bazar Old Dhaka", 2),
    ("bara_katra", "Bara Katra Dhaka", 2),
    ("chawkbazar", "Chawk Bazar Old Dhaka", 2),
    ("haji_biryani", "Haji Biryani Dhaka", 1),
    ("bakarkhani", "Bakarkhani Dhaka bread", 1),
    ("buriganga_sunset", "Buriganga River sunset evening Dhaka", 2),
]

manifest = {}


def download_entry(fname, info):
    dl_url = info["thumburl"] if (info["w"] > 1800 and info["thumburl"]) else info["url"]
    dst = ASSETS / fname
    if not dst.exists() or dst.stat().st_size < 8000:
        for attempt in range(3):
            try:
                req = urllib.request.Request(dl_url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=30) as r:
                    data = r.read()
                dst.write_bytes(data)
                break
            except Exception as e:
                print(f"  retry {attempt+1} {fname}: {e}")
                time.sleep(2.0 * (attempt + 1))
        time.sleep(0.3)
    if dst.exists() and dst.stat().st_size > 8000:
        try:
            im = Image.open(dst)
            im.verify()
            im = Image.open(dst)
            manifest[fname] = {
                "title": info["title"],
                "size": list(im.size),
                "license": info["license"],
                "url": info["url"],
            }
            print(f"OK    {fname:26s} {im.size[0]:4d}x{im.size[1]:<4d} [{info['license']}] {info['title']}")
            return True
        except Exception as e:
            print(f"BAD   {fname}: {e}")
            dst.unlink(missing_ok=True)
    return False


# Fetch exact files first
d = api({
    "action": "query",
    "titles": "|".join(EXACT_WANT.values()),
    "prop": "imageinfo",
    "iiprop": "url|size|mime|extmetadata",
    "iiurlwidth": "1600",
    "format": "json",
})
for fname, title in EXACT_WANT.items():
    for page in d.get("query", {}).get("pages", {}).values():
        ii = page.get("imageinfo")
        if ii:
            it = ii[0]
            download_entry(fname, {
                "title": page["title"],
                "w": it.get("width", 0),
                "h": it.get("height", 0),
                "license": it.get("extmetadata", {}).get("LicenseShortName", {}).get("value", ""),
                "url": it.get("url", ""),
                "thumburl": it.get("thumburl", ""),
            })

used_titles = set(m["title"] for m in manifest.values())

for prefix, query, count in SEARCH_SLOTS:
    try:
        cands = search_commons(query, limit=14)
    except Exception as e:
        print(f"SEARCH ERR {prefix}: {e}")
        continue
    picked = 0
    for c in cands:
        if c["title"] in used_titles:
            continue
        fname = f"{prefix}_{picked + 1}.jpg"
        if download_entry(fname, c):
            used_titles.add(c["title"])
            picked += 1
            if picked >= count:
                break
    if picked == 0:
        print(f"WARN  no images found for {prefix} ({query})")

(PROJ / "assets_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

# Build labeled visual contact sheet of all downloaded images (excluding earth_nasa)
imgs = sorted(p for p in ASSETS.glob("*.jpg") if p.name != "earth_nasa.jpg")
cols = 4
cw, ch = 360, 270
rows = (len(imgs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 28))
draw = ImageDraw.Draw(sheet)
for idx, p in enumerate(imgs):
    r, c = divmod(idx, cols)
    try:
        im = Image.open(p).convert("RGB")
        im.thumbnail((cw - 12, ch - 36), Image.Resampling.LANCZOS)
        x0 = c * cw + (cw - im.width) // 2
        y0 = r * ch + 4 + (ch - 36 - im.height) // 2
        sheet.paste(im, (x0, y0))
        draw.rectangle([c * cw, (r + 1) * ch - 30, (c + 1) * cw, (r + 1) * ch], fill=(10, 14, 18))
        draw.text((c * cw + 8, (r + 1) * ch - 24), f"{p.name} ({Image.open(p).size[0]}x{Image.open(p).size[1]})", fill=(255, 230, 120))
    except Exception as e:
        draw.text((c * cw + 10, r * ch + 20), f"ERR {p.name}", fill=(255, 80, 80))

sheet_path = PROJ / "assets_sheet.jpg"
sheet.save(sheet_path, quality=88)
print(f"Saved contact sheet: {sheet_path} ({len(imgs)} images)")
