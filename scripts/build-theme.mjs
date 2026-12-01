import { existsSync } from "node:fs";
// Builds public/theme/ from the WordPress "Groser" theme so the new website looks the same as the current one:
//   public/theme/site.css   all theme + WooCommerce CSS in the order the live site loads it, with url() paths rewritten
//   public/theme/fonts/     Font Awesome icon fonts, theme icon font, League Spartan (self-hosted, no Google request)
//   public/theme/img/       images the theme CSS refers to
//   node scripts/build-theme.mjs        WP_CONTENT_DIR=<wp-content>  (default ../wp-admin/wp-content)
// The theme and its icon fonts are covered by the licences the organisation already holds for the current site.
import { cp, mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WpDump } from "./lib/wpdump.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WP = path.resolve(process.env.WP_CONTENT_DIR || path.join(root, "..", "wp-admin", "wp-content"));
const OUT = path.join(root, "public", "theme");
const T = path.join(WP, "themes", "groser");
const EL = path.join(WP, "plugins", "elementor", "assets", "css");
const DUMP = process.env.WP_DUMP || path.join(root, "..", "tnsfco_demo (4).sql");
const WC = path.join(WP, "plugins", "woocommerce", "assets");
// Without the WordPress files the bundle would lose the whole theme and unstyle the site: stop instead.
if (!existsSync(path.join(T, "assets"))) {
  console.error(`The Groser theme files are not at ${T}. Set WP_CONTENT_DIR to the WordPress wp-content folder.`);
  console.error("For a small change to the app's own styles, edit scripts/theme/app-styles.css and the same rule at the end of public/theme/site.css.");
  process.exit(1);
}

// Same order as the live <head>, minus scripts-only and plugin-widget styles the new site does not use.
const SOURCES = [
  { file: path.join(WP, "plugins", "marquee-running-text", "assets", "css", "mrtext-main.css") },
  { file: path.join(WP, "plugins", "contact-form-7", "includes", "css", "styles.css") },
  { file: path.join(WP, "plugins", "woo-variation-swatches", "assets", "css", "frontend.min.css") },
  { file: path.join(WC, "css", "woocommerce-layout.css"), fonts: "/theme/woo-fonts/" },
  { file: path.join(WC, "css", "woocommerce-smallscreen.css"), fonts: "/theme/woo-fonts/", media: "only screen and (max-width: 768px)" },
  { file: path.join(WC, "css", "woocommerce.css"), fonts: "/theme/woo-fonts/" },
  { file: path.join(WP, "plugins", "elementor", "assets", "lib", "font-awesome", "css", "fontawesome.min.css") },
  { file: path.join(WP, "plugins", "elementor", "assets", "lib", "font-awesome", "css", "brands.min.css") },
  { file: path.join(T, "assets", "css", "bootstrap.min.css") },
  { file: path.join(T, "assets", "css", "fontawesome.css") },
  { file: path.join(T, "assets", "css", "flaticon.css") },
  { file: path.join(T, "assets", "css", "owl.css") },
  { file: path.join(T, "assets", "css", "metisMenu.css") },
  { file: path.join(T, "assets", "css", "post-style.css") },
  { file: path.join(T, "assets", "css", "main.css") },
  { file: path.join(T, "assets", "css", "woocommerce.css") },
  { file: path.join(T, "style.css") },
  // Elementor base + the widgets the site pages use (page-specific CSS is copied to public/theme/elementor/)
  ...["frontend.min.css", "widget-image.min.css", "widget-heading.min.css", "widget-text-editor.min.css", "widget-divider.min.css", "widget-spacer.min.css", "widget-icon-list.min.css", "widget-image-carousel.min.css", "widget-button.min.css", "widget-video.min.css", "widget-google_maps.min.css", "widget-icon-box.min.css", "widget-image-box.min.css", "widget-social-icons.min.css"].map((f) => ({ file: path.join(EL, f) })),
  { file: path.join(WP, "plugins", "elementor", "assets", "lib", "animations", "animations.min.css") },
];

const rewrite = (css, fontsBase) =>
  css
    .replace(/\/\*# sourceMappingURL=.*?\*\//g, "")
    .replace(/url\((['"]?)(?:\.\.\/)+img\//g, "url($1/theme/img/")
    .replace(/url\((['"]?)(?:\.\.\/)+fonts\//g, `url($1${fontsBase || "/theme/fonts/"}`)
    .replace(/url\((['"]?)(?:\.\.\/)+images\//g, "url($1/theme/woo-images/")
    .replace(/url\((['"]?)(?:\.\.\/)+webfonts\//g, "url($1/theme/fa-webfonts/");

await mkdir(path.join(OUT, "fonts"), { recursive: true });
await mkdir(path.join(OUT, "woo-fonts"), { recursive: true });

// League Spartan (the theme's font) is open source; fetch the variable font once and keep it in the repo.
async function leagueSpartan() {
  const cssUrl = "https://fonts.googleapis.com/css2?family=League+Spartan:wght@400;500;600;700&display=swap";
  const res = await fetch(cssUrl, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36" } });
  if (!res.ok) throw new Error(`Google Fonts CSS request failed: ${res.status}`);
  let css = await res.text();
  const urls = [...new Set([...css.matchAll(/url\((https:[^)]+\.(?:woff2|ttf))\)/g)].map((m) => m[1]))];
  let i = 0;
  for (const u of urls) {
    const name = `league-spartan-${++i}${path.extname(u)}`;
    await writeFile(path.join(OUT, "fonts", name), Buffer.from(await (await fetch(u)).arrayBuffer()));
    css = css.split(u).join(`/theme/fonts/${name}`);
  }
  return css;
}

let bundle = `/* Generated by scripts/build-theme.mjs from the Groser theme. Do not edit. */\n`;
try { bundle += (await leagueSpartan()) + "\n"; } catch (e) { console.warn("League Spartan not fetched (offline?):", e.message); }
for (const s of SOURCES) {
  const css = await readFile(s.file, "utf8").catch(() => null);
  if (css === null) { console.warn("missing:", s.file); continue; }
  bundle += `\n/* ${path.basename(path.dirname(s.file))}/${path.basename(s.file)} */\n` + (s.media ? `@media ${s.media}{
${rewrite(css, s.fonts)}
}` : rewrite(css, s.fonts)) + "\n";
}
// Inline styles the live site generates from settings (colour variables, marquee colours, Elementor global kit).
bundle += "\n" + (await readFile(path.join(root, "scripts", "theme", "inline-styles.css"), "utf8"));
bundle += "\n" + (await readFile(path.join(root, "scripts", "theme", "app-styles.css"), "utf8"));
// The Customizer "Additional CSS" lives in the database (post_type custom_css): header colours, button styles, hidden widgets.
try {
  for await (const p of new WpDump(DUMP).rows("wp_posts")) {
    if (p.post_type === "custom_css" && p.post_status === "publish" && p.post_name === "groser") bundle += `
/* Customizer: Additional CSS */
${p.post_content}
`;
  }
} catch (e) { console.warn("Additional CSS not read (dump missing?):", e.message); }
await writeFile(path.join(OUT, "site.css"), bundle);
// Elementor style block of each page (captured from the current site by scripts/fetch-elementor-css.mjs)
await cp(path.join(root, "scripts", "theme", "elementor"), path.join(OUT, "elementor"), { recursive: true }).catch(() => {});

await cp(path.join(T, "assets", "fonts"), path.join(OUT, "fonts"), { recursive: true, filter: (p) => !/\.(eot|svg)$/i.test(p) || /flaticon/.test(p) });
await cp(path.join(T, "assets", "img"), path.join(OUT, "img"), { recursive: true });
await cp(path.join(WP, "plugins", "elementor", "assets", "lib", "font-awesome", "webfonts"), path.join(OUT, "fa-webfonts"), { recursive: true, filter: (p) => !/\.(eot|svg)$/i.test(p) }).catch(() => {});
await cp(path.join(WC, "fonts"), path.join(OUT, "woo-fonts"), { recursive: true }).catch(() => {});
await cp(path.join(WC, "images"), path.join(OUT, "woo-images"), { recursive: true }).catch(() => {});
const count = async (d) => (await readdir(d, { recursive: true })).length;
console.log(`site.css ${(bundle.length / 1024).toFixed(0)} KB; fonts: ${await count(path.join(OUT, "fonts"))}; img: ${await count(path.join(OUT, "img"))}`);
