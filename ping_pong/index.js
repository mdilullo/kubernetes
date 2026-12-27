import http from "node:http";

const PORT = process.env.PORT || 3000;

let counter = 0;

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/pingpong") {
    const body = `pong ${counter}`;
    counter += 1;
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end(body);
    return;
  }

  // Number of pongs served so far, read by log_output. Does not increase the counter.
  if (req.method === "GET" && req.url === "/pings") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end(String(counter));
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
