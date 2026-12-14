// Vérifie Louvain sur le club de karaté de Zachary (34 sommets, 78 arêtes).
// Référence networkx (graphe non pondéré) : Q max ≈ 0,4198 ; une bonne partition Louvain donne ≥ 0,41.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { louvain, modularity } from "../public/js/louvain.js";

const edges = JSON.parse(readFileSync(new URL("./karate.json", import.meta.url), "utf8"));
const nodes = Array.from({ length: 34 }, (_, i) => i + 1);

let best = 0;
for (let seed = 1; seed <= 10; seed++) {
  const { q, communities, membership } = louvain(nodes, edges, { seed });
  assert.ok(Math.abs(q - modularity(nodes, edges, membership)) < 1e-12);
  assert.equal(communities.flat().length, 34);
  assert.ok(q > 0.37, `Q trop faible (${q}) pour la graine ${seed}`);
  best = Math.max(best, q);
}
assert.ok(best > 0.41, `meilleur Q = ${best}`);

// Tout dans une seule communauté → Q = 0.
const one = new Map(nodes.map((n) => [n, 0]));
assert.ok(Math.abs(modularity(nodes, edges, one)) < 1e-12);

// Graphe sans arête.
assert.equal(louvain([1], []).q, 0);

console.log(`louvain OK — meilleur Q karaté = ${best.toFixed(4)} (networkx non pondéré ≈ 0,4198)`);
