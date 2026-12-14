"""Single batched Wikipedia/Wikimedia fetch for crisp Bhawal Rajbari, Bengal tiger, spotted deer, and Gazipur street photos."""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

PROJ = Path(__file__).resolve().parent
ASSETS = PROJ / "assets"
HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org; educational documentary)"}


def get_wiki_pageimages(pairs):
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query",
        "titles": "|".join(t for _, t in pairs),
        "prop": "pageimages",
        "piprop": "thumbnail|original",
        "pithumbsize": "1600",
        "redirects": "1",
        "format": "json",
    })
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        d = json.loads(r.read().decode("utf-8"))
    norm = {n["from"]: n["to"] for n in d.get("query", {}).get("normalized", [])}
    red = {r["from"]: r["to"] for r in d.get("query", {}).get("redirects", [])}
    pages = {p["title"]: p for p in d.get("query", {}).get("pages", {}).values()}
    for fname, title in pairs:
        t = red.get(norm.get(title, title), norm.get(title, title))
        p = pages.get(t, {})
        img_info = p.get("thumbnail") or p.get("original") or {}
        src = img_info.get("source")
        if not src:
            print(f"MISS {fname} ({title})")
            continue
        time.sleep(0.8)
        dst = ASSETS / fname
        try:
            req2 = urllib.request.Request(src, headers=HEADERS)
            with urllib.request.urlopen(req2, timeout=25) as r2:
                dst.write_bytes(r2.read())
            im = Image.open(dst)
            im.verify()
            im = Image.open(dst)
            print(f"OK  {fname:22s} {im.size[0]:4d}x{im.size[1]:<4d}  {t}")
        except Exception as e:
            print(f"ERR {fname}: {e}")


get_wiki_pageimages([
    ("rajbari_palace.jpg", "Bhawal Rajbari"),
    ("bengal_tiger.jpg", "Bengal tiger"),
    ("spotted_deer.jpg", "Chital"),
    ("gazipur_city.jpg", "Gazipur"),
    ("garment_bd.jpg", "Textile industry in Bangladesh"),
])
