// Serves the hoodie renderer and writes the frames it posts back to public/products.
// Usage: node tools/render360/server.mjs  ->  open http://localhost:4360/?run=1
import http from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../public/products");

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    try {
      if (req.method === "POST" && url.pathname === "/save") {
        const rel = url.searchParams.get("file") ?? "";
        const target = path.resolve(out, rel);
        if (!target.startsWith(out + path.sep) || !target.endsWith(".webp")) {
          res.writeHead(400).end();
          return;
        }
        const chunks = [];
        for await (const c of req) chunks.push(c);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, Buffer.concat(chunks));
        res.end("ok");
        return;
      }
      const file = url.pathname === "/" ? "index.html" : /^\/([a-z]+\.(js|glsl)|cache\/\w+\.bin)$/.test(url.pathname) ? url.pathname.slice(1) : null;
      if (!file) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader("content-type", file.endsWith("html") ? "text/html" : file.endsWith("js") ? "text/javascript" : "application/octet-stream");
      res.setHeader("cache-control", "no-store");
      res.end(await readFile(path.join(here, file)));
    } catch (e) {
      res.writeHead(500).end(String(e));
    }
  })
  .listen(4360, "127.0.0.1", () => console.log("http://localhost:4360"));
