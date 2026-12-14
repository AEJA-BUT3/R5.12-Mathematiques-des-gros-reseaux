// GET /api/state : état complet du réseau (lecture publique, sert au graphe).
import { getState } from "../lib/store.js";
import { send } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "GET uniquement" });
  try {
    send(res, 200, await getState());
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}
