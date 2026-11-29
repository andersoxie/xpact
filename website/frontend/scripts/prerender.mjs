// After `vite build` + the SSR build: write dist/<page>/index.html with real content and
// page-specific <head>, then sitemap.xml. No extra packages; hosting (UseDefaultFiles +
// fallback to index.html) serves these files as they are.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dist = path.resolve("dist");
const ssr = path.resolve("dist-ssr");
const { render, ROUTES, headFor } = await import(pathToFileURL(path.join(ssr, "entry-server.js")).href);
const SITE = "https://xpact.bsharp.se";
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const HEAD = /<title>[^<]*<\/title><!--seo-head-->/;
if (!HEAD.test(template)) throw new Error("index.html lost the <title>…</title><!--seo-head--> marker");

for (const r of ROUTES) {
  const app = await render(r.path);
  const html = template
    .replace(HEAD, () => headFor(r.path))
    .replace('<div id="root"></div>', `<div id="root">${app}</div>`);
  const file = path.join(dist, r.path, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log(`prerendered ${r.path.padEnd(14)} ${(html.length / 1024).toFixed(1)} KB`);
}

// lastmod only when it is true (last commit of the page source); Google ignores changefreq/priority.
const lastmod = (src) => {
  try {
    return execSync(`git log -1 --format=%cs -- "${src}"`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
};
const urls = ROUTES.map((r) => {
  const d = lastmod(r.source);
  return `  <url><loc>${SITE}${r.path}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</url>`;
});
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
);
fs.rmSync(ssr, { recursive: true, force: true });
console.log(`sitemap.xml: ${ROUTES.length} pages`);
