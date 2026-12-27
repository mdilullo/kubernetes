import fs from "node:fs";
import http from "node:http";

const PORT = process.env.PORT || 3000;
const FILE = process.env.FILE || "/usr/src/app/files/output.txt";
const PINGS_URL = process.env.PINGS_URL || "http://ping-pong-svc/pings";

function readLastLine() {
  try {
    return `${fs.readFileSync(FILE, "utf8").trimEnd().split("\n").at(-1)}.`;
  } catch {
    return "file not found yet";
  }
}

async function fetchPongs() {
  try {
    const response = await fetch(PINGS_URL, { signal: AbortSignal.timeout(2000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.text()).trim();
  } catch (error) {
    console.error(`Could not get pongs from ${PINGS_URL}: ${error.cause?.message || error.message}`);
    return "unavailable";
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET") {
    const pongs = await fetchPongs();
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`${readLastLine()}\nPing / Pongs: ${pongs}\n`);
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain" });
  res.end("method not allowed");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
