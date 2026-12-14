// GET /api/me?visitor=<id_visiteur> : numéro du visiteur s'il a déjà tiré.
import { getVisitor, getSettings } from "../lib/store.js";
import { send, query } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "GET uniquement" });
  const { visitor } = query(req);
  if (!visitor) return send(res, 400, { error: "Paramètre visitor manquant" });
  try {
    const [me, settings] = await Promise.all([getVisitor(String(visitor)), getSettings()]);
    send(res, 200, { open: settings.open, m: settings.m, me });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}
