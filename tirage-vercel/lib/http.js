// Petits utilitaires communs aux fonctions /api.

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export async function readBody(req) {
  // Vercel remplit déjà req.body pour les requêtes JSON ; le serveur local non.
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return safeJson(req.body);
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return safeJson(Buffer.concat(chunks).toString("utf8"));
}

function safeJson(s) {
  try {
    return s ? JSON.parse(s) : {};
  } catch {
    return {};
  }
}

export function query(req) {
  if (req.query) return req.query;
  const u = new URL(req.url, "http://localhost");
  return Object.fromEntries(u.searchParams);
}

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || "admin";
}

export function isDefaultPassword() {
  return !process.env.ADMIN_PASSWORD;
}
