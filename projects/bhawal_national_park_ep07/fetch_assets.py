"""Fetch curated copyright-free Wikimedia Commons & Wikipedia photos for Bhawal National Park (Ep07),
reuse already-verified local Gazipur/Bhawal assets, and build a labeled visual contact sheet (assets_sheet.jpg)."""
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
STUDIO = PROJ.parent.parent
PUB_EP06 = STUDIO / "remotion-studio" / "public" / "gazipur-ep06"
PUB_EP07 = STUDIO / "remotion-studio" / "public" / "bhawal-ep07"
PUB_EP07.mkdir(parents=True, exist_ok=True)
SRC_SRT = STUDIO.parent / "bhawal-national-park-voice-srt-prompt" / "bhawal-national-park.srt"

HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org; educational documentary)"}

# Copy SRT into project archive
shutil.copy2(SRC_SRT, PROJ / "input.srt")

manifest = {}

# 1. Reuse already-verified local assets from gazipur-ep06
REUSE_PHOTOS = [
    "bhawal_road.jpg",
    "bhawal_sal.jpg",
    "safari_park_wiki.jpg",
    "bengal_tiger.jpg",
    "spotted_deer.jpg",
    "bhawal_rajbari_wiki.jpg",
    "gazipur_cat_1.jpg",
]
for fn in REUSE_PHOTOS:
    src = PUB_EP06 / fn
    if src.exists():
        dst = ASSETS / fn
        shutil.copy2(src, dst)
        im = Image.open(dst)
        manifest[fn] = {"title": f"LocalVerified:{fn}", "size": list(im.size), "url": str(src)}
        print(f"REUSE {fn:26s} {im.size[0]:4d}x{im.size[1]:<4d}")

# Copy reusable Earth zoom video and official GeoJSON maps directly to public/bhawal-ep07
for fn in ("scene1_earth_zoom.mp4", "map_bd_gazipur.jpg", "map_dhaka_gazipur_split.jpg"):
    src = PUB_EP06 / fn
    if src.exists():
        shutil.copy2(src, PUB_EP07 / fn)
        print(f"PUB   {fn}")


def api(params, host="commons.wikimedia.org"):
    time.sleep(1.4)
    url = f"https://{host}/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 3:
                wait = 4.0 * (attempt + 1)
                print(f"  429 backoff {wait}s...")
                time.sleep(wait)
            else:
                raise


def download_file(url, dst):
    if dst.exists() and dst.stat().st_size > 8000:
        return True
    time.sleep(0.9)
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


# 2. ONE batched Wikipedia pageimages call for wildlife, sal tree, Madhupur forest
WIKI_PAGES = [
    ("sal_tree.jpg", "Shorea robusta"),
    ("asian_elephant.jpg", "Asian elephant"),
    ("sambar_deer.jpg", "Sambar deer"),
    ("indian_peacock.jpg", "Indian peafowl"),
    ("burmese_python.jpg", "Burmese python"),
    ("madhupur_wiki.jpg", "Madhupur National Park"),
    ("indian_leopard.jpg", "Indian leopard"),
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
        print(f"OK    {fname:26s} {im.size[0]:4d}x{im.size[1]:<4d}  Wikipedia:{t}")
    else:
        print(f"MISS  {fname} ({orig_title} -> {t})")


# 3. Fetch real photos from Wikimedia Commons Category:Bhawal National Park & Category:Madhupur National Park
BAD_WORDS = (
    "logo", "map", "flag", "sign", "plaque", "board", "ticket", "notice",
    "diagram", "svg", "ambassador", "earl", "miller", "selfie", "portrait",
    "a road of bhawal nationa park", "sal forest at bhawal national park",
    "map_", "gate_fee", "fee", "banner", "poster",
)

def fetch_category(cat_name, prefix, max_keep):
    print(f"\nQuerying {cat_name}...")
    d = api({
        "action": "query",
        "generator": "categorymembers",
        "gcmtitle": cat_name,
        "gcmtype": "file",
        "gcmlimit": "40",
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
        if any(b in low for b in BAD_WORDS):
            continue
        cands.append({
            "title": p["title"],
            "w": w,
            "h": h,
            "url": it["url"],
            "thumburl": it.get("thumburl", ""),
        })
    # Prioritize diverse descriptive filenames (lake, forest, tree, road, bridge, nature, sal, cottage, picnic, tower)
    def score(c):
        low = c["title"].lower()
        bonus = 0
        for kw in ("lake", "sal", "forest", "tree", "road", "trail", "bridge", "picnic", "cottage", "nature", "green", "water", "boat", "view", "canopy"):
            if kw in low:
                bonus += 1000000
        return bonus + c["w"] * c["h"]

    cands.sort(key=score, reverse=True)
    got = 0
    for c in cands:
        fname = f"{prefix}_{got + 1}.jpg"
        dl = c["thumburl"] if (c["w"] > 1800 and c["thumburl"]) else c["url"]
        if download_file(dl, ASSETS / fname):
            im = Image.open(ASSETS / fname)
            manifest[fname] = {"title": c["title"], "size": list(im.size), "url": c["url"]}
            print(f"OK    {fname:26s} {im.size[0]:4d}x{im.size[1]:<4d}  {c['title']}")
            got += 1
            if got >= max_keep:
                break

fetch_category("Category:Bhawal National Park", "bhawal_cat", 12)
fetch_category("Category:Madhupur National Park", "madhupur_cat", 4)

(PROJ / "assets_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

# Build labeled contact sheet for visual verification
imgs = sorted(p for p in ASSETS.glob("*.jpg"))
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
print(f"\nSaved contact sheet: {sheet_path} ({len(imgs)} images)")
