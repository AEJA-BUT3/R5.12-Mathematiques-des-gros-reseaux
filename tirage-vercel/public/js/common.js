// Fonctions partagées par les trois pages.
import { louvain } from "./louvain.js";

export const PALETTE = [
  "#2563EB", "#E4572E", "#17A398", "#F3A712", "#8E44AD", "#D81B60",
  "#2E7D32", "#6D4C41", "#00838F", "#5C6BC0", "#C0CA33", "#FF7043",
];

export function colorOf(c) {
  return c < PALETTE.length ? PALETTE[c] : `hsl(${(c * 47) % 360} 55% 50%)`;
}

export function visitorId() {
  const KEY = "tirage-id-visiteur";
  let id = null;
  try {
    id = localStorage.getItem(KEY);
  } catch {}
  if (!id) {
    id = (crypto.randomUUID && crypto.randomUUID()) ||
      Date.now().toString(36) + Math.random().toString(36).slice(2);
    try {
      localStorage.setItem(KEY, id);
    } catch {}
  }
  return id;
}

export async function api(path, body) {
  const res = await fetch(path, body
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    : { cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Erreur ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// Analyse complète d'un état : sommets, degrés, communautés, Q, sommets centraux.
export function analyse(state) {
  const n = Math.max(1, state.lastNumber || 1);
  const nodes = Array.from({ length: n }, (_, i) => i + 1);
  const edges = state.edges || [];
  const degree = new Map(nodes.map((x) => [x, 0]));
  for (const [a, b] of edges) {
    degree.set(a, (degree.get(a) || 0) + 1);
    degree.set(b, (degree.get(b) || 0) + 1);
  }
  const { membership, communities, q } = louvain(nodes, edges, { seed: 7 });
  // Sommet de communauté = sommet de plus haut degré dans sa communauté
  // (à égalité, le plus ancien, donc le plus petit numéro).
  const heads = communities.map((ids) =>
    ids.reduce((best, x) => (degree.get(x) > degree.get(best) || (degree.get(x) === degree.get(best) && x < best) ? x : best), ids[0]),
  );
  return { nodes, edges, degree, membership, communities, heads, q };
}

export function fmtQ(q) {
  return q.toLocaleString("fr-FR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

export function pct(a, b) {
  return b ? (100 * a / b).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " %" : "—";
}
