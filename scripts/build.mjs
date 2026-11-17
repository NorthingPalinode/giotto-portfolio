import { copyFile, mkdir } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const output = new URL("dist/", root);
await mkdir(new URL("assets/", output), { recursive: true });

const files = [
  "index.html", "site.css", "site.js", "content.js", "traces.js",
  "assets/hero.webp", "assets/ancient-discover.webp", "assets/ancient-poster.webp",
  "assets/ancient-hot-search-promo.mp4", "assets/favicon.png",
  "assets/geist.woff2", "assets/geist-mono.woff2", "assets/OFL-Geist.txt",
];
await Promise.all(files.map(file => copyFile(new URL(file, root), new URL(file, output))));
console.log("Built dist/");
