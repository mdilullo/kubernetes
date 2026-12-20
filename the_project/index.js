import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = process.env.PORT || 3000;
const CACHE_DIR = process.env.CACHE_DIR || "/usr/src/app/cache";
const IMAGE_URL = process.env.IMAGE_URL || "https://picsum.photos/1200";
const IMAGE_TTL_MS = Number(process.env.IMAGE_TTL_MS || 10 * 60 * 1000);
const indexHtml = path.join(path.dirname(fileURLToPath(import.meta.url)), "index.html");
const imageFile = path.join(CACHE_DIR, "image.jpg");
const metaFile = path.join(CACHE_DIR, "image.json");

fs.mkdirSync(CACHE_DIR, { recursive: true });

function readMeta() {
  try {
    return JSON.parse(fs.readFileSync(metaFile, "utf8"));
  } catch {
    return null;
  }
}

function isFresh(meta) {
  return Boolean(meta && fs.existsSync(imageFile) && Date.now() - meta.fetchedAt < IMAGE_TTL_MS);
}

let fetching = null;
async function refreshImage() {
  if (fetching) return fetching;
  fetching = (async () => {
    try {
      const res = await fetch(IMAGE_URL, { redirect: "follow" });
      if (!res.ok) throw new Error(`picsum responded ${res.status}`);
      const bytes = Buffer.from(await res.arrayBuffer());
      const tmp = `${imageFile}.tmp`;
      fs.writeFileSync(tmp, bytes);
      fs.renameSync(tmp, imageFile);
      fs.writeFileSync(metaFile, JSON.stringify({ fetchedAt: Date.now() }));
      console.log(`fetched new image (${bytes.length} bytes)`);
    } catch (err) {
      console.error(`image fetch failed: ${err.message}`);
    } finally {
      fetching = null;
    }
  })();
  return fetching;
}

function serveImage(res) {
  if (!fs.existsSync(imageFile)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("no image yet");
    return;
  }
  res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "no-store" });
  fs.createReadStream(imageFile).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    const meta = readMeta();
    if (!isFresh(meta)) {
      // Serve the stale image once (if any), refresh in the background;
      // the next request sees the new image.
      refreshImage();
    }
    const html = fs.readFileSync(indexHtml, "utf8");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }

  if (req.method === "GET" && url.pathname === "/image") {
    const meta = readMeta();
    if (!isFresh(meta)) {
      if (meta && fs.existsSync(imageFile)) {
        // stale image's last chance: serve it and fetch a new one for the next request
        serveImage(res);
        refreshImage();
        return;
      }
      await refreshImage();
    }
    serveImage(res);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});

process.on("SIGTERM", () => {
  console.log("shutting down");
  server.close(() => process.exit(0));
});
