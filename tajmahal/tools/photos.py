"""Crop, grade and export the site's photos as WebP at the sizes the page uses.

    python3 tools/photos.py <folder of source JPEGs>

Two kinds of source, all in the same folder:

* The restaurant's own photos (dining room, bar, reception), named as the
  phone saved them, e.g. IMG_1420.jpg. These get a light, natural grade only.
* Unsplash food photos (Unsplash Licence), saved as <unsplash id>.jpg, e.g.
  https://images.unsplash.com/photo-<id>?w=2600&q=88&fm=jpg . These are
  ILLUSTRATIVE, not Taj Mahal's dishes: swap each for the restaurant's own
  food photography when it exists (drop a JPEG in, point the entry at it).

EXIF (including any location data) is not copied into the WebP output.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "photos"

# key: (source file stem, aspect w/h, focus x, focus y, widths, warmth)
# Sources named IMG_* are the restaurant's own photos.
PHOTOS = {
    # hero and bands: the restaurant's own photos
    "hero":            ("IMG_1420", 3 / 2, .5, .62, [900, 1600, 2400], 1.03),
    "order":           ("IMG_1421", 3 / 2, .5, .55, [900, 1600], 1.03),
    # the dining room section
    "room-main":       ("IMG_1417", 4 / 3, .5, .55, [900, 1600], 1.02),
    "room-reception":  ("IMG_1425", 4 / 3, .42, .45, [700, 1200], 1.02),
    "room-setting":    ("IMG_1428", 4 / 5, .5, .62, [600, 900], 1.02),
    # gallery: the restaurant's own photos
    "g-room-pink":     ("IMG_1416", 4 / 3, .5, .55, [600, 900, 1600], 1.02),
    "g-setting":       ("IMG_1418", 3 / 4, .5, .55, [600, 900, 1600], 1.02),
    "g-bar-shelves":   ("IMG_1422", 4 / 3, .5, .6, [600, 900, 1600], 1.02),
    "g-room-green":    ("IMG_1419", 3 / 4, .5, .55, [600, 900, 1600], 1.02),
    "g-windows":       ("IMG_1415", 4 / 3, .5, .55, [600, 900, 1600], 1.02),
    "g-room-wide":     ("IMG_1427", 4 / 3, .5, .55, [600, 900, 1600], 1.02),
    "g-bar":           ("IMG_1426", 4 / 3, .5, .5, [600, 900, 1600], 1.02),
    # story (illustrative, Unsplash)
    "story-spices":    ("1532336414038-cf19250c5757", 4 / 5, .5, .6, [900, 1400], 1.03),
    "story-spoons":    ("1509358271058-acd22cc93898", 1, .42, .5, [700], 1.03),
    "story-tandoor":   ("1628294895950-9805252327bc", 3 / 2, .5, .5, [900, 1600], 1.03),
    "story-curry":     ("1603894584373-5ac82b2ae398", 3 / 2, .5, .5, [900, 1600], 1.03),
    "story-naan":      ("1565557623262-b51c2513a641", 4 / 5, .42, .5, [900, 1120], 1.04),
    # menu sections (illustrative, Unsplash)
    "menu-starters":   ("1601050690597-df0568f70950", 4 / 5, .46, .5, [600, 900], 1.04),
    "menu-tandoor":    ("1567188040759-fb8a883dc6d8", 4 / 5, .5, .5, [600, 900], 1.03),
    "menu-classics":   ("1606471191009-63994c53433b", 4 / 5, .5, .72, [600, 900], 1.02),
    "menu-balti":      ("1631292784640-2b24be784d5d", 4 / 5, .5, .62, [600, 900], 1.03),
    "menu-biryani":    ("1589302168068-964664d93dc0", 4 / 5, .5, .55, [600, 900], 1.03),
    "menu-veg":        ("1567337710282-00832b415979", 4 / 5, .38, .55, [600, 900], 1.04),
    "menu-breads":     ("1542367592-8849eb950fd8", 4 / 5, .64, .45, [600, 900], 1.04),
    # gallery food (illustrative, Unsplash)
    "g-butter":        ("1631452180519-c014fe946bc7", 3 / 4, .5, .6, [600, 900, 1600], 1.02),
    "g-tandoori":      ("1604908176997-125f25cc6f3d", 1, .5, .5, [600, 900, 1600], 1.03),
    "g-thali":         ("1546833999-b9f581a1996d", 4 / 3, .5, .5, [600, 900, 1600], 1.03),
    "g-samosa":        ("1601050690117-94f5f6fa8bd7", 4 / 3, .5, .5, [600, 900, 1600], 1.03),
    "g-biryani-bowl":  ("1631515243349-e0cb75fb8d3a", 4 / 3, .5, .5, [600, 900, 1600], 1.03),
    # curry showcase (illustrative, Unsplash)
    "c-tikka":         ("1772730064970-a7b2735c93b9", 1, .45, .5, [700, 1200], 1.02),
    "c-chicken-rice":  ("1742599361539-f096753d1100", 3 / 5, .5, .5, [500, 900], 1.02),
    "c-paratha":       ("1710091691780-c7eb0dc50cf8", 1, .4, .5, [600], 1.02),
    "c-share":         ("1767114915989-c6ab3c8fc42e", 1, .5, .5, [600], 1.02),
    "c-poppadoms":     ("1708782344490-9026aaa5eec7", 2, .5, .45, [700, 1200], 1.02),
    "c-bone":          ("1764304733301-3a9f335f0c67", 1, .55, .5, [600], 1.02),
    "c-pan":           ("1707448829764-9474458021ed", 1, .5, .5, [600], 1.02),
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


def grade_own(im, warmth):
    # The restaurant's photos: keep them true to the room. A touch of warmth,
    # and the coloured LED light toned down a little so it sits with the site.
    im = grade(im, warmth, contrast=1.04, colour=.86)
    return ImageEnhance.Brightness(im).enhance(1.02)


def grade(im, warmth, contrast=1.05, colour=1.06):
    # A gentle warm, rich grade so photos from different sources sit together
    r, g, b = im.split()
    r = r.point(lambda v: min(255, v * warmth))
    b = b.point(lambda v: v / warmth)
    im = Image.merge("RGB", (r, g, b))
    im = ImageEnhance.Contrast(im).enhance(contrast)
    return ImageEnhance.Color(im).enhance(colour)


def main(src):
    OUT.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for key, (pid, aspect, fx, fy, widths, warmth) in PHOTOS.items():
        own = pid.startswith("IMG_")
        im = ImageOps.exif_transpose(Image.open(Path(src) / f"{pid}.jpg")).convert("RGB")
        im = (grade_own if own else grade)(crop(im, aspect, fx, fy), warmth)
        for w in widths:
            w2 = min(w, im.width)
            out = im.resize((w2, round(w2 / aspect)), Image.LANCZOS)
            out.save(OUT / f"{key}-{w}.webp", "WEBP", quality=78 if w >= 1600 else 80, method=6)
        sizes[key] = {"id": pid, "own": own, "w": widths[-1], "h": round(widths[-1] / aspect)}
        print(key, widths)
    (ROOT / "data" / "photo-sizes.json").write_text(json.dumps(sizes, indent=1))


if __name__ == "__main__":
    main(sys.argv[1])
