"""Prepare verified copyright-free Wikimedia Commons photos for Jatiya Sangsad Bhaban Part 2."""
import json
import shutil
import urllib.request
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parent.parent
EP04_ASSETS = STUDIO_DIR.parent / "projects" / "jatiya_sangsad_ep04" / "assets"
OUT_DIR = STUDIO_DIR / "public" / "jsb-part2"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Verified high-res, watermark-free Wikimedia Commons CC photos already curated in ep04
LOCAL_FILES = [
    "earth_nasa.jpg",
    "parliament_main.jpg",
    "parliament_aerial.jpg",
    "parliament_area.jpg",
    "parliament_pano.jpg",
    "parliament_south_plaza.jpg",
    "parliament_sherebangla.jpg",
    "parliament_close.jpg",
    "parliament_night_geom.jpg",
    "parliament_sunset_alt.jpg",
    "parliament_2013.jpg",
    "parliament_vert_1.jpg",
    "parliament_vert_2.jpg",
    "parliament_vert_3.jpg",
    "lake_reflection.jpg",
    "lake_view_1.jpg",
    "lake_view_2.jpg",
    "geom_window.jpg",
    "ambulatory_light.jpg",
    "assembly_geom.jpg",
    "chamber_interior_2.jpg",
    "louis_kahn_1960s.jpg",
    "louis_kahn_portrait.jpg",
    "muzharul_islam.jpg",
    "sunset_flickr_1.jpg",
    "sunset_flickr_2.jpg",
]

copied = []
for name in LOCAL_FILES:
    src = EP04_ASSETS / name
    if src.exists():
        shutil.copy2(src, OUT_DIR / name)
        copied.append(name)
    else:
        print(f"WARNING: missing local file {src}")
print(f"Copied {len(copied)} verified Wikimedia Commons photos to {OUT_DIR}")

# Additional Wikimedia Commons CC BY-SA 4.0 URLs explicitly listed in the prompt
EXTRA_URLS = {
    "prompt_jsb_lake.jpg": "https://upload.wikimedia.org/wikipedia/commons/0/00/Jatiya_Sangsad_Bhaban.jpg",
    "prompt_jsb_2.jpg": "https://upload.wikimedia.org/wikipedia/commons/4/45/Jatiya_Sangsad_Bhaban_2.jpg",
    "prompt_jsb_night.jpg": "https://upload.wikimedia.org/wikipedia/commons/8/89/Jatiya_Sangsad_Bhaban_at_night%2C_Dhaka.jpg",
    "cylindrical_concrete_night.jpg": "https://upload.wikimedia.org/wikipedia/commons/e/eb/Cylindrical_Concrete_Facade_of_Jatiya_Sangsad_Bhaban_at_Night.jpg",
}

headers = {"User-Agent": "SocialStudioDocumentary/1.0 (https://commons.wikimedia.org)"}
fetched = []
failed = []
for fname, url in EXTRA_URLS.items():
    dest = OUT_DIR / fname
    if dest.exists() and dest.stat().st_size > 20000:
        fetched.append(fname)
        continue
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = resp.read()
        dest.write_bytes(data)
        fetched.append(fname)
        print(f"Downloaded {fname}: {len(data):,} bytes")
    except Exception as e:
        failed.append((fname, str(e)))
        print(f"Could not download {fname}: {e}")

print(f"Summary: {len(copied)} copied, {len(fetched)} downloaded, {len(failed)} failed")
