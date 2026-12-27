import crypto from "node:crypto";
import http from "node:http";

const PORT = process.env.PORT || 3000;
const MAX_TODO_LENGTH = 140;
const MAX_BODY_BYTES = 10 * 1024;

const todos = [];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

// Returns the body as text, or null if it is larger than MAX_BODY_BYTES.
async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= MAX_BODY_BYTES) chunks.push(chunk);
  }
  return size > MAX_BODY_BYTES ? null : Buffer.concat(chunks).toString("utf8");
}

async function createTodo(req, res) {
  const body = await readBody(req);
  if (body === null) return sendJson(res, 413, { error: "request body too large" });

  let content;
  try {
    content = JSON.parse(body)?.content;
  } catch {
    return sendJson(res, 400, { error: "invalid JSON" });
  }
  if (typeof content !== "string" || content.trim() === "") {
    return sendJson(res, 400, { error: "content is required" });
  }
  content = content.trim();
  if (content.length > MAX_TODO_LENGTH) {
    return sendJson(res, 400, { error: `content is too long, max ${MAX_TODO_LENGTH} characters` });
  }

  const todo = { id: crypto.randomUUID(), content };
  todos.push(todo);
  console.log(`created todo ${todo.id}`);
  return sendJson(res, 201, todo);
}

const server = http.createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  if (path !== "/todos") return sendJson(res, 404, { error: "not found" });

  if (req.method === "GET") return sendJson(res, 200, todos);
  if (req.method === "POST") {
    try {
      return await createTodo(req, res);
    } catch (err) {
      // the client closed the connection before sending the whole body
      console.error(`could not read request: ${err.message}`);
      return res.destroy();
    }
  }

  res.setHeader("Allow", "GET, POST");
  return sendJson(res, 405, { error: "method not allowed" });
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});

process.on("SIGTERM", () => {
  console.log("shutting down");
  server.close(() => process.exit(0));
});
