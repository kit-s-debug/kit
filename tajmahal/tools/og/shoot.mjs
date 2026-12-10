// Renders assets/img/og.jpg and the PNG icons. Run: node tools/og/shoot.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { readFileSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const types = { ".html": "text/html", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const b = await chromium.launch();
const ctx = await b.newContext();
await ctx.route("http://site.test/**", (r) => {
  const f = join(root, decodeURIComponent(new URL(r.request().url()).pathname));
  try { r.fulfill({ body: readFileSync(f), contentType: types[extname(f)] }); } catch { r.fulfill({ status: 404, body: "" }); }
});
const p = await ctx.newPage();
await p.setViewportSize({ width: 1200, height: 630 });
await p.goto("http://site.test/tools/og/og.html"); await p.waitForTimeout(800);
await p.screenshot({ path: join(root, "assets/img/og.jpg"), type: "jpeg", quality: 86 });
for (const [size, name] of [[32, "favicon-32.png"], [180, "apple-touch-icon.png"]]) {
  await p.setViewportSize({ width: size, height: size });
  await p.goto("http://site.test/tools/og/og.html");
  await p.setContent(`<body style="margin:0"><img src="http://site.test/assets/img/favicon.svg" width="${size}" height="${size}" style="display:block">`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: join(root, "assets/img", name), omitBackground: true });
}
await b.close();
console.log("og.jpg, favicon-32.png, apple-touch-icon.png written");
