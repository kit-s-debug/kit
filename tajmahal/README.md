# Taj Mahal, Haverfordwest: website demo

A one-page website for Taj Mahal Indian Restaurant & Takeaway, 1–2 Milford Road, Haverfordwest SA61 1PJ. It was built as a sales demonstration for the owner.

It's static HTML, CSS and JS with no build step needed to view it, like the other sites in this repo.

```
cd tajmahal && python3 -m http.server 8000   # then open http://localhost:8000
```

> **Photography.** The hero, the "Inside Taj Mahal" section, the order band and the interior gallery photos are the restaurant's own (dining room, bar and reception, taken December 2026; some Christmas decorations are visible). The food photos are still illustrative Unsplash images: the gallery tags them "Illustrative" and `credits.html` lists them. Replace them with the restaurant's own dish photos before launch (see "Swapping photos").

## Sections

1. **Opening curtain.** The arch mark draws itself in gold, then two charcoal panels part. It plays once per visit and is skipped for reduced motion.
2. **Hero.** A full-screen photo of the real dining room settles from a slow zoom, with a live "Open now / opens at" bar worked out in UK time.
3. **At a glance.** Four key facts in large gold-accented figures: 4.4/5 food rating, 365+ Tripadvisor reviews, food hygiene 4 (Good), open six nights from 5pm.
4. **Our story.** One short paragraph beside the restaurant's own dining room and reception photos, with a "Book a Table" call button.
5. **From the kitchen.** A grid of seven curry photos (illustrative, Unsplash) with the dishes diners mention most.
6. **Menu.** Seven tabbed sections with a sticky bar, live search, a vegetarian filter and heat markers. Prices show only where a `price` is set.
7. **Reviews.** One large verbatim Tripadvisor review title, with the Tripadvisor and Google scores and three more titles beside it.
8. **A look inside.** A sideways-scrolling strip of the restaurant's own photos, with arrow buttons and a lightbox.
9. **Order band.** The phone number large, over the bar photo, with Call and Directions buttons.
10. **Find us.** Phone, address, opening hours (today highlighted) and a click-to-load map.
11. **Footer.** Navigation, contact details, hours, the food hygiene rating and the photo credits link.

## Design

Charcoal grey and antique gold. (The CSS variable names still say burgundy and ivory from the first version; their values are now greys.)

| Token | Value | Use |
|---|---|---|
| `--maroon` / `--wine-900` | `#1f1f1f` / `#171717` | Menu, footer, mobile menu, intro, nav |
| `--charcoal` | `#262523` | The "Why" section |
| `--gold` / `--gold-light` | `#c09a55` / `#dcc28c` | Hairlines, ornaments, buttons, the lead card, accents on dark |
| `--gold-deep` | `#84611f` | Italic headings, links and small gold text on light grey (4.5:1 or better) |
| `--ivory` / `--cream` | `#f4f3f0` / `#e9e7e3` | Light warm-grey sections |

- **Type:**
  - Cinzel for the name and small capitals.
  - Cormorant Garamond for display, used heavily in italic.
  - Jost for body text.
  - All three are self-hosted under the OFL.
- **Ornament:** everything is drawn in SVG in this repo:
  - an arch-and-dome mark
  - a lotus-bud divider
  - an eight-point star from Mughal jali screens
  - a tiling jali pattern (`assets/img/jali.svg`)
- **Motion:** Motion (motion.dev), the vanilla JavaScript build of Framer Motion, is vendored in `assets/vendor/`.
  - It drives the line-by-line heading reveals, staggered blocks and cards, clip-path image reveals and gentle parallax.
  - Menu tab changes, the lightbox and the mobile menu are animated too.
  - With `prefers-reduced-motion`, or if the script fails to load, everything shows immediately with no movement.

## Editing

- **Menu:** edit `data/menu.json`, then run `node tools/build.mjs`.
  - That rewrites the menu, gallery and credits in the HTML, so they are in the page for search engines and visitors without JavaScript.
  - Add a `"price": "8.95"` to any dish to show a price. Without one, no price is shown.
- **Gallery:** edit `data/gallery.json`, then run `node tools/build.mjs`.
- **Opening hours** appear in three places, so change all of them:
  - the `HOURS` table at the top of `js/main.js`
  - the hours table in `index.html`
  - the footer and the JSON-LD
- **Swapping photos:**
  1. Put the source JPEGs in a folder.
  2. Point the entries in `tools/photos.py` at them (file stem; names starting `IMG_` get the lighter grade used for the restaurant's own photos, and EXIF orientation is applied).
  3. Run `python3 tools/photos.py <folder>`. It crops, grades and writes every WebP size.
  4. Update `data/photos.json` (stock photo credits only) and, for gallery tiles, `data/gallery.json` (`"own": false` adds the Illustrative tag), then run `node tools/build.mjs`.
- **Share image and icons:** run `node tools/og/shoot.mjs`.

## Content and facts

**Verified:**
- **Name, address and phone.** These are 1–2 Milford Road, Haverfordwest SA61 1PJ, and 01437 763610. They agree across Restaurantji, Tripadvisor and the FSA.
- **Food hygiene rating.** It is **4 (Good)**, from an inspection on 6 October 2025 by Pembrokeshire County Council. It is registered as "Taj Mahal Tandoori Restaurant" (FSA API, business 856562).
- **Ratings:**
  - Restaurantji: 3.9 from 117 ratings. Food 4.4, Service 4.4, Atmosphere 4.3.
  - Google: 4.2, as shown on Restaurantji.
  - Tripadvisor: 4.1, with about 365 reviews in search snapshots.
- **Customer favourites** are as listed on Restaurantji: Chicken Tikka Balti, Tandoori Chicken, Stuffed Paratha, Mushroom Bhajee, Butter Chicken, Garlic Chicken, Chicken Madras, Lamb Jalfrezi and Lamb Tikka.
- **Review quotes** are the exact titles of five Tripadvisor reviews, each linked to its review. The full review texts could not be fetched, so only titles are quoted and no star ratings are attached to them.

**From listings. Please confirm with the restaurant:**
- **Opening hours.** The site uses Mon and Wed–Sun 17:00–22:30, closed Tuesday, from Restaurantji (updated June 2026). Other listings differ: Tripadvisor shows later closing at weekends.
- **Services.** Restaurantji lists delivery, takeaway, reservations and vegan dishes. The site asks visitors to call to check delivery covers their address, and to book by phone.
- **Alcohol.** One listing says there is no alcohol and you can bring your own. Restaurantji says "full bar". This is left off the site.

**Not verified, so it is a placeholder:**
- **The menu.** The real menu and prices could not be fetched: the listing sites block automated access, and the menu photos on Restaurantji could not be downloaded.
  - The dishes shown are the customer favourites above plus standard curry-house dishes, with short descriptions of what each dish typically is.
  - No prices are shown.
  - The heat markers show the typical heat of each classic dish, not this kitchen's version.
  - Replace it all with the real menu.
- **Things deliberately left out:** history, founding date, chef, awards, halal status and allergens. Nothing could be verified.
- **Social links** are left out because none could be verified.
- **Domain.** None is set yet. Add `og:url`, `canonical` and the JSON-LD `url` once the domain is live.
