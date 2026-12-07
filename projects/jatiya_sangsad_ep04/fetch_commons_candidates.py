"""List more Wikimedia Commons files in Category:National_Parliament_Building_of_Bangladesh
and fetch imageinfo (width, height, license, url) for candidate photos."""
import json, urllib.parse, urllib.request
from pathlib import Path

HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org)"}
OUT_JSON = Path(__file__).resolve().parent / "commons_candidates.json"


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


# 1) Gather subcategories + up to 200 files in Category:National_Parliament_Building_of_Bangladesh
all_files = []
subcats = []
cmcontinue = None
for _ in range(5):
    p = {
        "action": "query",
        "list": "categorymembers",
        "cmtitle": "Category:National_Parliament_Building_of_Bangladesh",
        "cmtype": "file|subcat",
        "cmlimit": "50",
        "format": "json",
    }
    if cmcontinue:
        p["cmcontinue"] = cmcontinue
    d = api(p)
    for m in d.get("query", {}).get("categorymembers", []):
        if m["ns"] == 14:
            subcats.append(m["title"])
        elif m["ns"] == 6:
            all_files.append(m["title"])
    cmcontinue = d.get("continue", {}).get("cmcontinue")
    if not cmcontinue:
        break

print(f"Found {len(all_files)} files and {len(subcats)} subcats in main category")
print("Subcats:", subcats)

# Check relevant subcats too
for sc in subcats:
    d = api({
        "action": "query", "list": "categorymembers", "cmtitle": sc,
        "cmtype": "file", "cmlimit": "30", "format": "json"
    })
    ms = [m["title"] for m in d.get("query", {}).get("categorymembers", [])]
    print(f"  {sc}: {len(ms)} files -> {ms[:8]}")
    all_files.extend(ms)

# Add our specific targeted files from earlier searches
extra = [
    "File:National Assembly of Bangladesh (10).jpg",
    "File:National Assembly of Bangladesh (06).jpg",
    "File:National Assembly of Bangladesh (05).jpg",
    "File:National Assembly of Bangladesh (08).jpg",
    "File:National Assembly of Bangladesh (1).jpg",
    "File:National Assembly of Bangladesh, 2017 September.jpg",
    "File:National Assembly of Bangladesh, August 2013.jpg",
    "File:National Assembly of Bangladesh (6116278482).jpg",
    "File:National Assembly of Bangladesh (19018585420).jpg",
    "File:National Assembly of Bangladesh (6410656139).jpg",
    "File:Jatiyo Sangsad Bhaban (Construction Picture).jpg",
    "File:Geometric Window Design inside Jatiya Sangsad Bhaban.jpg",
    "File:Daytime Exterior View of Jatiya Sangsad Bhaban with Lake Reflection.jpg",
    "File:An evening before the parliament.jpg",
    "File:Front View of Jatiya Sangsad Bhaban from South Plaza.jpg",
    "File:Illuminated Geometric Architecture of Jatiya Sangsad Bhaban at Night.jpg",
    "File:Cylindrical Concrete Facade of Jatiya Sangsad Bhaban at Night.jpg",
    "File:Jatiya Sangsad Bhaban at night, Dhaka.jpg",
    "File:Jatiya Sangsad Bhaban on Pakistani postage stamp.jpg",
    "File:Interior view of the 13th National Parliament of Bangladesh.jpg",
    "File:Interior view of the 13th National Parliament of Bangladesh, Dhaka.jpg",
    "File:Interior view of the 13th National Parliament of Bangladesh, Dhaka (1).jpg",
    "File:2.জাতীয় সংসদ ভবন.jpg",
    "File:Louis I Kahn Univ Illinois 1960s.jpg",
    "File:Louis Kahn.jpg",
    "File:LouisKahn.jpg",
    "File:Kahn-Aalto-Tange-1964.jpg",
    "File:Muzharul Islam.jpg",
    "File:Sher-e-Bangla Nagar, Dhaka, Bangladesh.jpg",
]

# Filter all_files for promising architectural/lake/sunset/aerial/interior/construction keywords
kw = ("lake", "water", "sunset", "evening", "aerial", "sky", "interior", "inside", "chamber",
      "window", "geometric", "concrete", "marble", "construction", "front", "south", "plaza",
      "reflection", "overview", "panoram", "national assembly", "parliament", "sangsad", "shangsad",
      "সংসদ", "ভবন")
picked = list(dict.fromkeys(extra + [
    f for f in all_files
    if any(k in f.lower() for k in kw) and not any(b in f.lower() for b in ("pid-", "funeral", "delegation", "delegatsioon", "vendor", "seller", "skating", "speech", "election", "president", "hadi", "sadik", "sadique", "rally", "protest"))
]))[:90]

# Fetch imageinfo in batches of 25
infos = {}
for i in range(0, len(picked), 25):
    batch = picked[i:i + 25]
    d = api({
        "action": "query",
        "titles": "|".join(batch),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1600",
        "format": "json",
    })
    for page in d.get("query", {}).get("pages", {}).values():
        ii = page.get("imageinfo")
        if not ii:
            continue
        it = ii[0]
        meta = it.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        desc = meta.get("ImageDescription", {}).get("value", "")[:160]
        infos[page["title"]] = {
            "w": it.get("width", 0),
            "h": it.get("height", 0),
            "mime": it.get("mime", ""),
            "license": lic,
            "url": it.get("url", ""),
            "thumburl": it.get("thumburl", ""),
            "desc": desc,
        }

OUT_JSON.write_text(json.dumps(infos, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"\nSaved {len(infos)} candidate metadata entries to {OUT_JSON}")
for title, v in infos.items():
    if v["w"] >= 600 and "image/" in v["mime"]:
        print(f"  {v['w']:4d}x{v['h']:<4d} [{v['license']:18s}] {title}")
