// Rebuilds the generated parts of index.html and credits.html from data/.
//   node tools/build.mjs
// Menu:    data/menu.json      -> between <!-- MENU:TABS --> and <!-- MENU:PANELS --> markers
// Gallery: data/gallery.json   -> between <!-- GALLERY:ITEMS --> markers
// Credits: data/photos.json    -> credits.html
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const menu = JSON.parse(read("data/menu.json"));
const gallery = existsSync(join(root, "data/gallery.json")) ? JSON.parse(read("data/gallery.json")) : { items: [] };
const photos = existsSync(join(root, "data/photos.json")) ? JSON.parse(read("data/photos.json")) : {};

const use = (id, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

// ---------------------------------------------------------------- menu
const tabs = menu.categories.map((c, i) => `
        <button class="tab" type="button" role="tab" id="tab-${c.id}" aria-controls="panel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${c.id}">
          <span class="tab__num">${String(i + 1).padStart(2, "0")}</span><span class="tab__name">${esc(c.name)}</span>
        </button>`).join("") + "\n        ";

const heat = (n) => n ? `<span class="dish__heat" title="Heat ${n} of 4"><span class="sr-only">Heat ${n} of 4</span>${use("i-chilli").repeat(n)}</span>` : "";

const panels = menu.categories.map((c, i) => {
  const items = c.items.map((d) => {
    const tags = [
      d.fav ? `<span class="dish__tag dish__tag--fav">${use("i-star")}<span class="sr-only">Customer favourite</span></span>` : "",
      d.veg ? `<span class="dish__tag dish__tag--veg">${use("i-leaf")}<span class="sr-only">Vegetarian</span></span>` : "",
      heat(d.heat),
    ].join("");
    const price = d.price ? `<span class="dish__price">£${esc(d.price)}</span>` : "";
    return `
            <li class="dish" data-veg="${d.veg ? 1 : 0}" data-name="${esc((d.name + " " + d.desc).toLowerCase())}">
              <div class="dish__row">
                <h4 class="dish__name">${esc(d.name)}</h4>
                <span class="dish__tags">${tags}</span>
                <span class="dish__leader" aria-hidden="true"></span>${price}
              </div>
              <p class="dish__desc">${esc(d.desc)}</p>
            </li>`;
  }).join("");
  return `
      <div class="panel" role="tabpanel" id="panel-${c.id}" aria-labelledby="tab-${c.id}" data-panel="${c.id}"${i === 0 ? "" : " hidden"}>
        <figure class="panel__media">
          <img src="assets/photos/${c.image}-900.webp" srcset="assets/photos/${c.image}-600.webp 600w, assets/photos/${c.image}-900.webp 900w" sizes="(min-width: 1000px) 34vw, 92vw" alt="${esc(c.imageAlt)}" width="900" height="1125" loading="lazy" decoding="async">
          <figcaption><span class="panel__count">${String(i + 1).padStart(2, "0")} / ${String(menu.categories.length).padStart(2, "0")}</span><span class="panel__name">${esc(c.name)}</span><span class="panel__tagline">${esc(c.tagline)}</span></figcaption>
        </figure>
        <div class="panel__list">
          <h3 class="panel__title">${esc(c.name)}</h3>
          <ul class="dishes">${items}
          </ul>
        </div>
      </div>`;
}).join("") + "\n      ";

// ---------------------------------------------------------------- gallery
const galleryItems = gallery.items.map((g, i) => `
      <figure class="tile tile--${g.shape || "square"}" data-tile>
        <button class="tile__btn" type="button" data-lb-open="${i}" data-full="assets/photos/${g.image}-1600.webp" data-caption="${esc(g.caption)}${g.own === false ? " (illustrative photo)" : ""}" data-alt="${esc(g.alt)}">
          <img src="assets/photos/${g.image}-900.webp" srcset="assets/photos/${g.image}-600.webp 600w, assets/photos/${g.image}-900.webp 900w" sizes="(min-width: 1000px) 32vw, (min-width: 600px) 48vw, 92vw" alt="${esc(g.alt)}" width="900" height="${g.h || 900}" loading="lazy" decoding="async">
${g.own === false ? '\n          <span class="tile__tag">Illustrative</span>' : ""}
          <span class="tile__cap"><span>${esc(g.caption)}</span>${use("i-plus")}</span>
        </button>
      </figure>`).join("") + "\n      ";

// ---------------------------------------------------------------- inject
const inject = (html, key, content) => {
  const re = new RegExp(`(<!-- ${key} -->)[\\s\\S]*?(<!-- /${key} -->)`);
  if (!re.test(html)) throw new Error(`marker ${key} not found`);
  return html.replace(re, (_, a, b) => a + content + b);
};
let html = read("index.html");
html = inject(html, "MENU:TABS", tabs);
html = inject(html, "MENU:PANELS", panels);
html = inject(html, "GALLERY:ITEMS", galleryItems);
writeFileSync(join(root, "index.html"), html);

// ---------------------------------------------------------------- credits
const rows = Object.entries(photos).map(([key, p]) => `
      <li>
        <img src="assets/photos/${key}-${p.thumb || 600}.webp" alt="" width="120" height="90" loading="lazy">
        <div><p class="c-title">${esc(p.use)}</p>
        <p>Photo from <a href="https://images.unsplash.com/photo-${esc(p.id)}" rel="noopener">Unsplash</a> (${esc(p.id)}), used under the Unsplash Licence. Cropped and colour-graded.</p></div>
      </li>`).join("");
let credits = read("credits.html");
credits = inject(credits, "CREDITS", rows + "\n    ");
writeFileSync(join(root, "credits.html"), credits);

console.log(`menu: ${menu.categories.length} sections, ${menu.categories.reduce((n, c) => n + c.items.length, 0)} dishes; gallery: ${gallery.items.length}; credits: ${Object.keys(photos).length}`);
