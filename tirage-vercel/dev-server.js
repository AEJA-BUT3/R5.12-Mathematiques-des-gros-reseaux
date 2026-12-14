// Serveur local : `npm run dev` puis http://localhost:3000
// Sert public/ et route /api/* vers les mêmes fonctions que sur Vercel.
// Sans variables Upstash, les données restent en mémoire.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./public", import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};
const API = new Set(["state", "draw", "me", "admin"]);

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    try {
      const m = url.pathname.match(/^\/api\/([a-z]+)$/);
      if (m) {
        if (!API.has(m[1])) {
          res.statusCode = 404;
          return res.end("{}");
        }
        const mod = await import(`./api/${m[1]}.js`);
        return await mod.default(req, res);
      }
      let path = url.pathname === "/" ? "/index.html" : url.pathname;
      if (!extname(path)) path += ".html"; // équivalent de cleanUrls
      const file = normalize(join(root, path));
      if (!file.startsWith(root)) throw Object.assign(new Error(), { code: "ENOENT" });
      const body = await readFile(file);
      res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");
      res.end(body);
    } catch (e) {
      res.statusCode = e.code === "ENOENT" ? 404 : 500;
      res.end(e.code === "ENOENT" ? "Introuvable" : String(e));
    }
  })
  .listen(PORT, () => {
    console.log(`Tirage : http://localhost:${PORT}  (admin : /admin, graphe : /graphe)`);
    if (!process.env.ADMIN_PASSWORD) console.log("Mot de passe admin par défaut : admin");
  });
