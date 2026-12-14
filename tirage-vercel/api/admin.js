// POST /api/admin { password, action, ... } : panneau d'administration.
//   action = "check"                → vérifie le mot de passe
//   action = "open" | "close"       → lance / arrête l'enregistrement des tirages
//   action = "reset"                → remet le réseau à zéro (sommet 1 seul)
//   action = "seed", count          → ajoute des participants simulés
//   action = "setm", m              → nombre de liens par nouveau sommet (1 à 3)
import { setOpen, reset, seed, setM, getState } from "../lib/store.js";
import { send, readBody, adminPassword, isDefaultPassword } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST uniquement" });
  const body = await readBody(req);
  if (body.password !== adminPassword()) {
    return send(res, 401, { error: "Mot de passe administrateur incorrect." });
  }
  try {
    let result = {};
    switch (body.action) {
      case "check":
        break;
      case "open":
        await setOpen(true);
        break;
      case "close":
        await setOpen(false);
        break;
      case "reset":
        await reset();
        break;
      case "seed":
        result = await seed(Number(body.count) || 10);
        break;
      case "setm":
        await setM(Number(body.m));
        break;
      default:
        return send(res, 400, { error: "Action inconnue." });
    }
    send(res, 200, { ok: true, result, defaultPassword: isDefaultPassword(), state: await getState() });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}
