"""Download curated copyright-free Wikimedia Commons photos for Jatiya Sangsad Bhaban documentary
and build a labeled visual contact sheet (assets_sheet.jpg) for mandatory pixel inspection."""
import json, time, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PROJ = Path(__file__).resolve().parent
ASSETS = PROJ / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org; educational documentary)"}

# Curated map: local_filename -> Wikimedia Commons File title
WANT = {
    # Main iconic Wikipedia infobox photo (MANDATORY from prompt)
    "parliament_main.jpg": "File:National Assembly of Bangladesh (10).jpg",
    # Wide/aerial & complex views (Scene 2, Scene 5, Scene 11)
    "parliament_aerial.jpg": "File:2.জাতীয় সংসদ ভবন.jpg",
    "parliament_area.jpg": "File:National Parliament Area.jpg",
    "parliament_pano.jpg": "File:National Assembly of Bangladesh (06).jpg",
    "parliament_south_plaza.jpg": "File:Front View of Jatiya Sangsad Bhaban from South Plaza.jpg",
    "parliament_sherebangla.jpg": "File:Sher-e-Bangla Nagar, Dhaka, Bangladesh.jpg",
    "parliament_vert_1.jpg": "File:National Assembly of Bangladesh (385589053).jpg",
    "parliament_vert_2.jpg": "File:National Assembly of Bangladesh (385589662).jpg",
    "parliament_vert_3.jpg": "File:National Assembly of Bangladesh (5611259278).jpg",
    # Concrete, white marble bands, circular/triangular/rectangular openings & light (Scene 6)
    "geom_window.jpg": "File:Geometric Window Design inside Jatiya Sangsad Bhaban.jpg",
    "ambulatory_light.jpg": "File:Assembly - Ambulatory 01 (Shifted) (385593834).jpg",
    "assembly_geom.jpg": "File:Assembly A (Shifted) (385595252).jpg",
    "parliament_close.jpg": "File:Jatiyo Sangsad Bhaban Close view.jpg",
    # Artificial lake reflection on three sides (Scene 7)
    "lake_reflection.jpg": "File:Daytime Exterior View of Jatiya Sangsad Bhaban with Lake Reflection.jpg",
    "lake_view_1.jpg": "File:Jatiyo Sangshad Bhaban Lake (01).jpg",
    "lake_view_2.jpg": "File:Jatiyo Sangshad Bhaban Lake (02).jpg",
    # Historical construction photo & archival stamp (Scene 8, Scene 10)
    "construction_hist.jpg": "File:Jatiyo Sangsad Bhaban (Construction Picture).jpg",
    "pak_stamp_1960s.jpg": "File:Jatiya Sangsad Bhaban on Pakistani postage stamp.jpg",
    # Architects: Louis Kahn & Muzharul Islam (Scenes 3, 4, 9)
    "louis_kahn_1960s.jpg": "File:Louis I Kahn Univ Illinois 1960s.jpg",
    "louis_kahn_portrait.jpg": "File:Louis Kahn.jpg",
    "louis_kahn_alt.jpg": "File:LouisKahn.jpg",
    "muzharul_islam.jpg": "File:Muzharul Islam.jpg",
    # Assembly chamber interior (Scene 11)
    "chamber_interior.jpg": "File:Interior view of the 13th National Parliament of Bangladesh.jpg",
    "chamber_interior_2.jpg": "File:National Assembly of Bangladesh (385590139).jpg",
    # Sunset / evening glow / dusk (Scenes 9 & 12)
    "parliament_evening.jpg": "File:An evening before the parliament.jpg",
    "parliament_night_geom.jpg": "File:Illuminated Geometric Architecture of Jatiya Sangsad Bhaban at Night.jpg",
    "parliament_sunset_alt.jpg": "File:National Parliament House (31390792625).jpg",
}


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


# Query imageinfo for all wanted titles
titles = list(WANT.values())
meta = {}
for i in range(0, len(titles), 20):
    d = api({
        "action": "query",
        "titles": "|".join(titles[i:i + 20]),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1800",
        "format": "json",
    })
    # Handle normalized titles
    norm = {n["from"]: n["to"] for n in d.get("query", {}).get("normalized", [])}
    for page in d.get("query", {}).get("pages", {}).values():
        ii = page.get("imageinfo")
        if not ii:
            continue
        it = ii[0]
        ext = it.get("extmetadata", {})
        meta[page["title"]] = {
            "w": it.get("width", 0),
            "h": it.get("height", 0),
            "license": ext.get("LicenseShortName", {}).get("value", "Unknown"),
            "artist": ext.get("Artist", {}).get("value", "")[:80],
            "url": it.get("url", ""),
            "thumburl": it.get("thumburl", ""),
        }

manifest = {}
for fname, title in WANT.items():
    info = meta.get(title)
    if not info:
        print(f"MISSING: {fname} ({title})")
        continue
    # Pick 1800px thumburl if larger than 2000px to download swiftly while staying crisp; else original url
    dl_url = info["thumburl"] if (info["w"] > 2000 and info["thumburl"]) else info["url"]
    dst = ASSETS / fname
    if not dst.exists() or dst.stat().st_size < 4000:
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
        time.sleep(0.35)
    if dst.exists() and dst.stat().st_size > 4000:
        try:
            im = Image.open(dst)
            w, h = im.size
            manifest[fname] = {
                "title": title,
                "size": [w, h],
                "license": info["license"],
                "orig_size": [info["w"], info["h"]],
                "url": info["url"],
            }
            print(f"OK  {fname:26s} {w:4d}x{h:<4d} [{info['license']}]")
        except Exception as e:
            print(f"BAD IMAGE {fname}: {e}")
            dst.unlink(missing_ok=True)
    else:
        print(f"FAILED: {fname}")

(PROJ / "assets_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

# Build visual contact sheet of downloaded assets
files = sorted(manifest.keys())
cols = 4
cw, ch = 420, 320
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 30))
draw = ImageDraw.Draw(sheet)
for idx, fname in enumerate(files):
    r, c = divmod(idx, cols)
    im = Image.open(ASSETS / fname).convert("RGB")
    im.thumbnail((cw - 16, ch - 46), Image.Resampling.LANCZOS)
    px = c * cw + (cw - im.width) // 2
    py = r * ch + 6 + (ch - 48 - im.height) // 2
    sheet.paste(im, (px, py))
    info = manifest[fname]
    lbl = f"{fname} ({info['size'][0]}x{info['size'][1]}) [{info['license']}]"
    draw.rectangle([c * cw + 4, r * ch + ch - 38, (c + 1) * cw - 4, (r + 1) * ch - 4], fill=(10, 14, 20))
    draw.text((c * cw + 10, r * ch + ch - 30), lbl[:54], fill=(245, 245, 220))

sheet_path = PROJ / "assets_sheet.jpg"
sheet.save(sheet_path, quality=88)
print(f"\nSaved contact sheet -> {sheet_path} ({len(files)} images)")
