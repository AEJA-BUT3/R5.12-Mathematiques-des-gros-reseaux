// POST /api/draw { visitor } : fait le tirage au sort du visiteur.
import { draw, ClosedError } from "../lib/store.js";
import { send, readBody } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST uniquement" });
  const { visitor } = await readBody(req);
  try {
    send(res, 200, await draw(String(visitor || "")));
  } catch (e) {
    if (e instanceof ClosedError) return send(res, 403, { error: e.message, closed: true });
    send(res, 400, { error: e.message });
  }
}
