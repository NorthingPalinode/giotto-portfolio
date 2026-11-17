import { copyFile, mkdir } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const output = new URL("dist/", root);
await mkdir(new URL("assets/", output), { recursive: true });

const files = [
  "index.html", "site.css", "site.js", "content.js", "cloud.js", "booking.js",
  "assets/ancient-discover.webp", "assets/ancient-poster.webp",
  "assets/ancient-hot-search-promo.mp4", "assets/favicon.png", "assets/favicon.svg",
  "assets/wechat-qr.jpg",
  "assets/geist.woff2", "assets/geist-mono.woff2", "assets/OFL-Geist.txt",
  "assets/instrument-serif.woff2", "assets/instrument-serif-italic.woff2", "assets/OFL-InstrumentSerif.txt",
];
await Promise.all(files.map(file => copyFile(new URL(file, root), new URL(file, output))));
console.log("Built dist/");
