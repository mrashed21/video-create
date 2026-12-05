"""Query Wikimedia Commons categories for copyright-free Ahsan Manzil & Nawab era images."""
import json, urllib.parse, urllib.request

CATS = [
    "Category:Ahsan_Manzil",
    "Category:Interior_of_Ahsan_Manzil",
    "Category:Khwaja_Abdul_Ghani",
    "Category:Khwaja_Ahsanullah",
    "Category:Khwaja_Salimullah",
    "Category:All-India_Muslim_League",
]

HEADERS = {"User-Agent": "Bangladesh64DistrictsEdu/1.0 (https://commons.wikimedia.org)"}

for cat in CATS:
    url = (
        "https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers"
        f"&cmtitle={urllib.parse.quote(cat)}&cmtype=file&cmlimit=40&format=json"
    )
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    members = [m["title"] for m in data.get("query", {}).get("categorymembers", [])]
    print(f"=== {cat} ({len(members)}) ===")
    for t in members:
        print("  ", t)
