# Taj Mahal, Haverfordwest: website demo

A one-page website for Taj Mahal Indian Restaurant & Takeaway, 1–2 Milford Road, Haverfordwest SA61 1PJ. It was built as a sales demonstration for the owner.

It's static HTML, CSS and JS with no build step needed to view it, like the other sites in this repo.

```
cd tajmahal && python3 -m http.server 8000   # then open http://localhost:8000
```

> **Photography.** The hero, the "Inside Taj Mahal" section, the order band and the interior gallery photos are the restaurant's own (dining room, bar and reception, taken December 2026; some Christmas decorations are visible). The food photos are still illustrative Unsplash images: the gallery tags them "Illustrative" and `credits.html` lists them. Replace them with the restaurant's own dish photos before launch (see "Swapping photos").

## Sections

1. **Opening curtain.** The arch mark draws itself in gold, then two charcoal panels part. It plays once per visit and is skipped for reduced motion.
2. **Hero.** A full-screen photo of the real dining room settles from a slow zoom. The name and lines rise in a stagger over a slowly turning gold rosette, with jali screens at the edges. A live bar shows "Open now · until 10:30pm" or when it next opens, worked out in UK time.
3. **Our Story.** An editorial section on the spice box, the tandoor, the curry house and the balti, and bread at the table. Images reveal from the bottom as you scroll.
4. **Inside Taj Mahal.** The restaurant's own photos of the dining room and reception, layered beside the text, with a "Book a Table" call button.
5. **Customer favourites.** A slow marquee of the dishes that Restaurantji lists as customer favourites.
6. **From the kitchen.** A grid of seven curry photos (illustrative, Unsplash) leading into the menu.
7. **Menu.**
   - Seven tabbed sections with a sticky bar: arrow keys and Home/End work.
   - Live search with highlighting.
   - A vegetarian filter.
   - Markers for customer favourites and for typical heat.
   - Each section has a photo with a clip-reveal transition.
8. **Gallery.** A masonry layout with hover zoom and a lightbox that works with keyboard, swipe and focus.
9. **Why Taj Mahal.** Five cards, each based on public ratings or recurring review themes.
10. **Reviews.** The Tripadvisor and Google scores, Restaurantji's diner scores, and five verbatim Tripadvisor review titles, each linked to the review.
11. **Order band.** The phone number large, with Call, Directions and Menu buttons.
12. **Visit & Order.**
    - Dine in, collection and delivery.
    - The phone number and address.
    - Opening hours with today highlighted.
    - A click-to-load Google map, so nothing loads from Google until the visitor asks.
13. **Footer.** Navigation, contact details, hours, the food hygiene rating and the photo credits link.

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
