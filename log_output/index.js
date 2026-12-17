import crypto from "node:crypto";
import http from "node:http";

const PORT = process.env.PORT || 3000;

// Random string generated once at startup and kept in memory
const randomString = crypto.randomBytes(8).toString("hex");

let requests = 0;

const server = http.createServer((req, res) => {
  requests += 1;
  const body = `pong ${requests}`;
  console.log(`${new Date().toISOString()}: ${body}`);
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end(body);
});

server.listen(PORT, () => {
  console.log(`${new Date().toISOString()}: server started on port ${PORT}`);
});

// Every 5 seconds output the timestamp and the in-memory random string
setInterval(() => {
  console.log(`${new Date().toISOString()}: ${randomString}`);
}, 5000);
