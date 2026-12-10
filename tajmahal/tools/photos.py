"""Crop, grade and export the site's photos as WebP at the sizes the page uses.

    python3 tools/photos.py <folder of source JPEGs>

Sources are Unsplash photos (Unsplash Licence: free to use, no permission
needed). Download each at full size as <unsplash id>.jpg into the folder,
e.g. https://images.unsplash.com/photo-<id>?w=2600&q=88&fm=jpg

All of these are DEMONSTRATION images, not photos of Taj Mahal. Replace them
with the restaurant's own photography before launch: drop a new JPEG in the
folder, point the entry below at it and re-run.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "photos"

# key: (unsplash id, aspect w/h, focus x, focus y, widths, warmth)
PHOTOS = {
    # hero and bands
    "hero":            ("1617692855027-33b14f061079", 3 / 2, .55, .55, [900, 1600, 2400], 1.06),
    "order":           ("1626777552726-4a6b54c97e46", 3 / 2, .66, .5, [900, 1600], 1.04),
    # story
    "story-spices":    ("1532336414038-cf19250c5757", 4 / 5, .5, .6, [900, 1400], 1.03),
    "story-spoons":    ("1509358271058-acd22cc93898", 1, .42, .5, [700], 1.03),
    "story-tandoor":   ("1628294895950-9805252327bc", 3 / 2, .5, .5, [900, 1600], 1.03),
    "story-curry":     ("1603894584373-5ac82b2ae398", 3 / 2, .5, .5, [900, 1600], 1.03),
    "story-naan":      ("1565557623262-b51c2513a641", 4 / 5, .42, .5, [900, 1120], 1.04),
    # menu sections
    "menu-starters":   ("1601050690597-df0568f70950", 4 / 5, .46, .5, [600, 900], 1.04),
    "menu-tandoor":    ("1567188040759-fb8a883dc6d8", 4 / 5, .5, .5, [600, 900], 1.03),
    "menu-classics":   ("1606471191009-63994c53433b", 4 / 5, .5, .72, [600, 900], 1.02),
    "menu-balti":      ("1631292784640-2b24be784d5d", 4 / 5, .5, .62, [600, 900], 1.03),
    "menu-biryani":    ("1589302168068-964664d93dc0", 4 / 5, .5, .55, [600, 900], 1.03),
    "menu-veg":        ("1567337710282-00832b415979", 4 / 5, .38, .55, [600, 900], 1.04),
    "menu-breads":     ("1542367592-8849eb950fd8", 4 / 5, .64, .45, [600, 900], 1.04),
    # gallery
    "g-butter":        ("1631452180519-c014fe946bc7", 3 / 4, .5, .6, [600, 900, 1600], 1.02),
    "g-tandoori":      ("1604908176997-125f25cc6f3d", 1, .5, .5, [600, 900, 1600], 1.03),
    "g-curry":         ("1596797038530-2c107229654b", 3 / 4, .5, .55, [600, 900, 1600], 1.03),
    "g-thali":         ("1546833999-b9f581a1996d", 4 / 3, .5, .5, [600, 900, 1600], 1.03),
    "g-biryani":       ("1563379091339-03b21ab4a4f8", 3 / 4, .5, .5, [600, 900, 1600], 1.02),
    "g-samosa":        ("1601050690117-94f5f6fa8bd7", 4 / 3, .5, .5, [600, 900, 1600], 1.03),
    "g-spices":        ("1596040033229-a9821ebd058d", 4 / 3, .5, .5, [600, 900, 1600], 1.03),
    "g-bowls":         ("1585937421612-70a008356fbe", 3 / 4, .5, .5, [600, 900, 1600], 1.03),
    "g-kebab":         ("1599487488170-d11ec9c172f0", 4 / 3, .5, .5, [600, 900, 1600], 1.04),
    "g-biryani-bowl":  ("1631515243349-e0cb75fb8d3a", 4 / 3, .5, .5, [600, 900, 1600], 1.03),
}


def crop(im, aspect, fx, fy):
    w, h = im.size
    if w / h > aspect:
        nw, nh = round(h * aspect), h
    else:
        nw, nh = w, round(w / aspect)
    x = min(max(round(fx * w - nw / 2), 0), w - nw)
    y = min(max(round(fy * h - nh / 2), 0), h - nh)
    return im.crop((x, y, x + nw, y + nh))


def grade(im, warmth):
    # A gentle warm, rich grade so photos from different sources sit together
    r, g, b = im.split()
    r = r.point(lambda v: min(255, v * warmth))
    b = b.point(lambda v: v / warmth)
    im = Image.merge("RGB", (r, g, b))
    im = ImageEnhance.Contrast(im).enhance(1.05)
    return ImageEnhance.Color(im).enhance(1.06)


def main(src):
    OUT.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for key, (pid, aspect, fx, fy, widths, warmth) in PHOTOS.items():
        im = Image.open(Path(src) / f"{pid}.jpg").convert("RGB")
        im = grade(crop(im, aspect, fx, fy), warmth)
        for w in widths:
            w2 = min(w, im.width)
            out = im.resize((w2, round(w2 / aspect)), Image.LANCZOS)
            out.save(OUT / f"{key}-{w}.webp", "WEBP", quality=78 if w >= 1600 else 80, method=6)
        sizes[key] = {"id": pid, "w": widths[-1], "h": round(widths[-1] / aspect)}
        print(key, widths)
    (ROOT / "data" / "photo-sizes.json").write_text(json.dumps(sizes, indent=1))


if __name__ == "__main__":
    main(sys.argv[1])
