import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL(process.argv.includes("--source") ? "../" : "../dist/", import.meta.url);
const port = Number(process.env.GIOTTO_PORT ?? 4173);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
};

function readRange(value, size) {
  const groups = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!groups || (!groups[1] && !groups[2])) return;
  const start = groups[1] ? Number(groups[1]) : Math.max(0, size - Number(groups[2]));
  const end = groups[1] && groups[2] ? Math.min(Number(groups[2]), size - 1) : size - 1;
  if (start <= end && start < size) return { start, end };
}

const server = createServer(async (req, res) => {
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  try {
    let pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/") pathname = "/index.html";
    if (!/^\/(?:[a-zA-Z0-9_-]+\.[a-z0-9]+|(?:assets|concepts)\/[a-zA-Z0-9_-]+\.[a-z0-9]+)$/.test(pathname)) {
      res.writeHead(404).end();
      return;
    }

    const file = fileURLToPath(new URL(pathname.slice(1), root));
    const type = mime[extname(file)];
    if (!type) {
      res.writeHead(404).end();
      return;
    }
    const { size } = await stat(file);
    const range = req.headers.range && readRange(req.headers.range, size);
    if (req.headers.range && !range) {
      res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
      return;
    }
    res.setHeader("Content-Type", type);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Length", range ? range.end - range.start + 1 : size);
    if (range) res.setHeader("Content-Range", "bytes " + range.start + "-" + range.end + "/" + size);
    res.writeHead(range ? 206 : 200);
    if (req.method === "HEAD") res.end();
    else createReadStream(file, range || undefined).on("error", () => res.destroy()).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});

server.listen(port, "127.0.0.1", () => console.log("Giotto portfolio · http://127.0.0.1:" + port));
