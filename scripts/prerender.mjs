// Turns the server build into static HTML for GitHub Pages.
// Run after `npm run build`. Output goes to ./site (the folder that gets published).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const base = (process.env.PAGES_BASE || "/").replace(/\/$/, ""); // "" or "/vitamove-parkinsons"
const outDir = path.join(root, "site");
const ssrEntry = path.join(root, ".output/server/_ssr/ssr.mjs");
const publicDir = path.join(root, ".output/public");

// Every page that should exist as its own HTML file.
const routes = ["/", "/dashboard", "/screening", "/rewards", "/community", "/therapy", "/clinician", "/caregiver"];

if (!fs.existsSync(ssrEntry)) {
  console.error(`Missing ${ssrEntry}. Did "npm run build" succeed?`);
  process.exit(1);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.cpSync(publicDir, outDir, { recursive: true });

const mod = await import(pathToFileURL(ssrEntry).href);
const app = mod.default;

let failed = false;
for (const route of routes) {
  const url = "http://localhost" + base + route;
  const res = await app.fetch(new Request(url, { headers: { accept: "text/html" } }));
  if (res.status !== 200) {
    console.error(`${route} returned ${res.status}`);
    failed = true;
    continue;
  }
  let html = await res.text();
  html = html.replace(/<link rel="preload" as="image"[^>]*\/>/g, "");
  const dir = path.join(outDir, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log(`${route} -> ${html.length} bytes`);
}

if (failed) process.exit(1);

// Single-page-app fallback for unknown paths, and tell GitHub Pages not to skip _-prefixed files.
fs.copyFileSync(path.join(outDir, "index.html"), path.join(outDir, "404.html"));
fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
console.log("site/ ready");
