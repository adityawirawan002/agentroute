#!/usr/bin/env node
/** Local preview server for dist/worker.mjs. Not part of the Worker bundle. */
import http from "node:http";
import worker from "../dist/worker.mjs";

const port = Number(process.env.PORT || 8787);
const origin = `http://127.0.0.1:${port}`;

const server = http.createServer(async (req, res) => {
  try {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(",") : value);
    }
    let body;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      body = Buffer.concat(chunks);
    }
    const request = new Request(`${origin}${req.url}`, { method: req.method, headers, body });
    const response = await worker.fetch(request, { PUBLIC_ORIGIN: origin }, {});
    const out = Buffer.from(await response.arrayBuffer());
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(out);
  } catch (error) {
    res.writeHead(500, { "content-type": "text/plain" });
    res.end(String(error && error.stack ? error.stack : error));
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`AgentRoute local preview: ${origin}`);
});
