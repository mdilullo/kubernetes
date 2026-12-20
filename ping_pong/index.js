import fs from "node:fs";
import { dirname } from "node:path";
import http from "node:http";

const PORT = process.env.PORT || 3000;
const FILE = process.env.FILE || "/usr/src/app/files/pongs";

fs.mkdirSync(dirname(FILE), { recursive: true });

let counter = 0;
try {
  const saved = Number.parseInt(fs.readFileSync(FILE, "utf8"), 10);
  if (Number.isFinite(saved) && saved >= 0) counter = saved;
} catch {
  // first start: no file yet
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/pingpong") {
    const body = `pong ${counter}`;
    counter += 1;
    fs.writeFileSync(FILE, String(counter));
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end(body);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
