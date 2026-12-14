"""Extract transparent gold-embossed Constitution book sprite from s1_book_embossed.jpg using exact Ep23 polygon."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

PUB = Path(__file__).resolve().parent.parent / "public" / "ep24-article21"
SRC = PUB / "s1_book_embossed.jpg"
OUT = PUB / "book_sprite.png"

W, H = 1080, 1920
BOOK_OUTER_POLY = [
    (56, 756), (58, 728), (72, 706), (102, 696),
    (636, 560), (648, 562), (654, 574),
    (1034, 1208), (1036, 1222), (1024, 1234), (1000, 1244),
    (998, 1296), (1018, 1312), (1016, 1328), (1002, 1336),
    (402, 1528), (384, 1526), (366, 1506), (356, 1468),
    (184, 1088), (62, 796), (56, 756),
]

im = Image.open(SRC).convert("RGBA").resize((W, H), Image.Resampling.LANCZOS)
ss = 3
m = Image.new("L", (W * ss, H * ss), 0)
ImageDraw.Draw(m).polygon([(x * ss, y * ss) for x, y in BOOK_OUTER_POLY], fill=255)
m = m.resize((W, H), Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(radius=1.0))
im.putalpha(m)
bbox = im.getbbox()
crop = im.crop(bbox)
crop.save(OUT, format="PNG", optimize=True)
print(f"Saved transparent book sprite: {OUT} ({crop.size})")
