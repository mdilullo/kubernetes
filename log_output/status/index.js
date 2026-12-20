import fs from "node:fs";
import http from "node:http";

const PORT = process.env.PORT || 3000;
const FILE = process.env.FILE || "/usr/src/app/files/output.txt";
const PONGS_FILE = process.env.PONGS_FILE || "/usr/src/app/files/pongs";

const server = http.createServer((req, res) => {
  if (req.method === "GET") {
    let body;
    try {
      body = fs.readFileSync(FILE, "utf8");
    } catch {
      body = "file not found yet\n";
    }
    let pongs = "0";
    try {
      pongs = fs.readFileSync(PONGS_FILE, "utf8").trim();
    } catch {
      // no ping-pong requests yet
    }
    const output = `${body.trimEnd()}\n\nPing / Pongs: ${pongs}\n`;
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(output);
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain" });
  res.end("method not allowed");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
