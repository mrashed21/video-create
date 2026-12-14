"""Fetch curated copyright-free Wikimedia Commons photos for Gazipur District (Ep06) with polite rate-limiting
and build a labeled visual contact sheet (assets_sheet.jpg) for pixel inspection."""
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


def api(params, host="commons.wikimedia.org"):
    time.sleep(1.3)
    url = f"https://{host}/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 2:
                wait = 4.0 * (attempt + 1)
                print(f"  429 backoff {wait}s...")
                time.sleep(wait)
            else:
                raise


def download_file(url, dst):
    if dst.exists() and dst.stat().st_size > 8000:
        return True
    time.sleep(0.8)
    for attempt in range(3):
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


# 1. Copy NASA Blue Marble Earth locally
shutil.copy2(STUDIO_PROJS / "jatiya_sangsad_ep04" / "assets" / "earth_nasa.jpg", ASSETS / "earth_nasa.jpg")

# 2. Fetch exact mandatory files in ONE batch query
EXACT = {
    "bhawal_road.jpg": "File:A Road of Bhawal Nationa Park, Gazipur.jpg",
    "bhawal_sal.jpg": "File:Sal forest at Bhawal National Park.jpg",
}
d = api({
    "action": "query",
    "titles": "|".join(EXACT.values()),
    "prop": "imageinfo",
    "iiprop": "url|size|mime|extmetadata",
    "iiurlwidth": "1600",
    "format": "json",
})
manifest = {}
for fname, title in EXACT.items():
    for p in d.get("query", {}).get("pages", {}).values():
        if p.get("title") == title and p.get("imageinfo"):
            it = p["imageinfo"][0]
            dl = it["thumburl"] if (it.get("width", 0) > 1800 and it.get("thumburl")) else it["url"]
            if download_file(dl, ASSETS / fname):
                im = Image.open(ASSETS / fname)
                manifest[fname] = {"title": title, "size": list(im.size), "url": it["url"]}
                print(f"OK  {fname:24s} {im.size[0]:4d}x{im.size[1]:<4d}  {title}")

# 3. Use Wikipedia pageimages + images API (separate host/rate limit!) for iconic Gazipur topics
WIKI_PAGES = [
    ("bhawal_park_wiki.jpg", "Bhawal National Park"),
    ("safari_park_wiki.jpg", "Gazipur Safari Park"),
    ("bhawal_rajbari_wiki.jpg", "Bhawal Estate"),
    ("nuhash_palli_wiki.jpg", "Nuhash Polli"),
    ("tajuddin_wiki.jpg", "Tajuddin Ahmad"),
    ("gazipur_wiki.jpg", "Gazipur District"),
]
wd = api({
    "action": "query",
    "titles": "|".join(t for _, t in WIKI_PAGES),
    "prop": "pageimages",
    "piprop": "original|thumbnail",
    "pithumbsize": "1600",
    "redirects": "1",
    "format": "json",
}, host="en.wikipedia.org")

# Build map from normalized/redirected titles
norm_map = {n["from"]: n["to"] for n in wd.get("query", {}).get("normalized", [])}
redir_map = {r["from"]: r["to"] for r in wd.get("query", {}).get("redirects", [])}
pages_by_title = {p["title"]: p for p in wd.get("query", {}).get("pages", {}).values()}

for fname, orig_title in WIKI_PAGES:
    t = norm_map.get(orig_title, orig_title)
    t = redir_map.get(t, t)
    p = pages_by_title.get(t, {})
    th = p.get("thumbnail", {}) or p.get("original", {})
    url = th.get("source")
    if url and download_file(url, ASSETS / fname):
        im = Image.open(ASSETS / fname)
        manifest[fname] = {"title": f"Wikipedia:{t}", "size": list(im.size), "url": url}
        print(f"OK  {fname:24s} {im.size[0]:4d}x{im.size[1]:<4d}  Wikipedia:{t}")
    else:
        print(f"MISS {fname} ({orig_title} -> {t})")

# 4. Polite Wikimedia Commons searches for multi-shot documentary variety
SEARCHES = [
    ("garment", "Bangladesh garment factory workers sewing", 2),
    ("gazipur_city", "Gazipur city street Bangladesh", 2),
    ("bhawal_lake", "Bhawal National Park lake Gazipur", 2),
    ("safari_wildlife", "Safari Park Gazipur tiger OR lion OR deer OR zebra", 3),
    ("rajbari", "Bhawal Rajbari Joydebpur Gazipur", 2),
    ("nuhash", "Nuhash Polli OR Nuhash Palli Gazipur", 2),
    ("tajuddin_1971", "Tajuddin Ahmad OR Mujibnagar 1971", 2),
]

used = set(m["title"] for m in manifest.values())
for prefix, query, need in SEARCHES:
    try:
        sd = api({
            "action": "query",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {query}",
            "gsrnamespace": "6",
            "gsrlimit": "12",
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "iiurlwidth": "1600",
            "format": "json",
        })
    except Exception as e:
        print(f"SEARCH ERR {prefix}: {e}")
        continue
    cands = []
    for p in sd.get("query", {}).get("pages", {}).values():
        ii = p.get("imageinfo")
        if not ii:
            continue
        it = ii[0]
        w, h = it.get("width", 0), it.get("height", 0)
        if it.get("mime") not in ("image/jpeg", "image/png") or w < 800 or h < 550:
            continue
        aspect = w / max(1, h)
        if aspect > 2.3 or aspect < 0.45:
            continue
        low = p["title"].lower()
        if any(b in low for b in ("logo", "map", "flag", "signboard", "ticket", "notice", "diagram", "svg")):
            continue
        cands.append({"title": p["title"], "w": w, "h": h, "url": it["url"], "thumburl": it.get("thumburl", "")})
    cands.sort(key=lambda x: x["w"] * x["h"], reverse=True)
    got = 0
    for c in cands:
        if c["title"] in used:
            continue
        fname = f"{prefix}_{got + 1}.jpg"
        dl = c["thumburl"] if (c["w"] > 1800 and c["thumburl"]) else c["url"]
        if download_file(dl, ASSETS / fname):
            im = Image.open(ASSETS / fname)
            manifest[fname] = {"title": c["title"], "size": list(im.size), "url": c["url"]}
            print(f"OK  {fname:24s} {im.size[0]:4d}x{im.size[1]:<4d}  {c['title']}")
            used.add(c["title"])
            got += 1
            if got >= need:
                break

(PROJ / "assets_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

# Build labeled contact sheet
imgs = sorted(p for p in ASSETS.glob("*.jpg") if p.name != "earth_nasa.jpg")
cols = 4
cw, ch = 360, 270
rows = max(1, (len(imgs) + cols - 1) // cols)
sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 28))
draw = ImageDraw.Draw(sheet)
for idx, p in enumerate(imgs):
    r, c = divmod(idx, cols)
    im = Image.open(p).convert("RGB")
    orig_sz = im.size
    im.thumbnail((cw - 12, ch - 36), Image.Resampling.LANCZOS)
    x0 = c * cw + (cw - im.width) // 2
    y0 = r * ch + 4 + (ch - 36 - im.height) // 2
    sheet.paste(im, (x0, y0))
    draw.rectangle([c * cw, (r + 1) * ch - 30, (c + 1) * cw, (r + 1) * ch], fill=(10, 14, 18))
    draw.text((c * cw + 8, (r + 1) * ch - 24), f"{p.name} ({orig_sz[0]}x{orig_sz[1]})", fill=(255, 230, 120))

sheet_path = PROJ / "assets_sheet.jpg"
sheet.save(sheet_path, quality=88)
print(f"Saved contact sheet: {sheet_path} ({len(imgs)} images)")
