"""Query Wikimedia Commons categories & search for copyright-free Jatiya Sangsad Bhaban & Louis Kahn images."""
import json, urllib.parse, urllib.request

CATS = [
    "Category:National_Parliament_Building_of_Bangladesh",
    "Category:Interior_of_National_Parliament_Building_of_Bangladesh",
    "Category:National_Parliament_Building_of_Bangladesh_at_night",
    "Category:National_Parliament_Building_of_Bangladesh_at_sunset",
    "Category:Aerial_views_of_National_Parliament_Building_of_Bangladesh",
    "Category:Jatiya_Sangsad_Bhaban",
    "Category:Louis_Kahn",
    "Category:Muzharul_Islam",
    "Category:Crescent_Lake,_Dhaka",
    "Category:Sher-e-Bangla_Nagar",
]

SEARCHES = [
    "Jatiya Sangsad Bhaban lake",
    "Jatiya Sangsad Bhaban architecture geometry",
    "Jatiya Sangsad Bhaban interior",
    "Jatiya Sangsad Bhaban sunset",
    "Jatiya Sangsad Bhaban aerial",
    "Jatiya Sangsad Bhaban construction",
    "National Assembly of Bangladesh",
    "Louis Kahn architect portrait",
    "Muzharul Islam architect",
]

HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org)"}


def fetch_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


for cat in CATS:
    url = (
        "https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers"
        f"&cmtitle={urllib.parse.quote(cat)}&cmtype=file|subcat&cmlimit=40&format=json"
    )
    try:
        data = fetch_json(url)
        members = [m["title"] for m in data.get("query", {}).get("categorymembers", [])]
        if members:
            print(f"=== {cat} ({len(members)}) ===")
            for t in members:
                print("  ", t)
    except Exception as e:
        print(f"ERR {cat}: {e}")

print("\n=== FILE SEARCHES ===")
for q in SEARCHES:
    url = (
        "https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6"
        f"&srsearch={urllib.parse.quote(q)}&srlimit=12&format=json"
    )
    try:
        data = fetch_json(url)
        hits = [m["title"] for m in data.get("query", {}).get("search", [])]
        print(f"--- Search: {q} ({len(hits)}) ---")
        for h in hits:
            print("  ", h)
    except Exception as e:
        print(f"ERR search {q}: {e}")
