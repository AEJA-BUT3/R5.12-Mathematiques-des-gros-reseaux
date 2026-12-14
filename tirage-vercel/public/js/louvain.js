// Algorithme de Louvain (Blondel et al., 2008) et modularité de Newman.
// Module sans dépendance, utilisable dans le navigateur et sous Node.

// Générateur pseudo-aléatoire reproductible (même graine = même résultat).
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rand) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Modularité Q = Σ_c [ L_c / m − (d_c / 2m)² ]
// nodes : liste d'identifiants ; edges : [[a, b], ...] ; membership : Map id -> communauté
export function modularity(nodes, edges, membership) {
  const m = edges.length;
  if (m === 0) return 0;
  const L = new Map();
  const D = new Map();
  for (const [a, b] of edges) {
    const ca = membership.get(a);
    const cb = membership.get(b);
    D.set(ca, (D.get(ca) || 0) + 1);
    D.set(cb, (D.get(cb) || 0) + 1);
    if (ca === cb) L.set(ca, (L.get(ca) || 0) + 1);
  }
  let q = 0;
  for (const [c, d] of D) q += (L.get(c) || 0) / m - (d / (2 * m)) ** 2;
  return q;
}

// Renvoie { membership: Map id -> numéro de communauté (0 = la plus grande),
//           communities: [[ids...], ...], q }
export function louvain(nodes, edges, { seed = 42, resolution = 1 } = {}) {
  const rand = mulberry32(seed);
  const index = new Map(nodes.map((id, i) => [id, i]));

  // Graphe pondéré courant : adj[i] = Map(voisin -> poids), self[i] = poids des boucles.
  let n = nodes.length;
  let adj = Array.from({ length: n }, () => new Map());
  let self = new Array(n).fill(0);
  let m = 0;
  for (const [a, b] of edges) {
    const i = index.get(a);
    const j = index.get(b);
    if (i === undefined || j === undefined) continue;
    m += 1;
    if (i === j) {
      self[i] += 1;
    } else {
      adj[i].set(j, (adj[i].get(j) || 0) + 1);
      adj[j].set(i, (adj[j].get(i) || 0) + 1);
    }
  }

  // Appartenance des sommets d'origine au sommet courant (super-sommet).
  let original = nodes.map((_, i) => i);

  if (m > 0) {
    for (;;) {
      // Phase 1 : optimisation locale.
      const k = adj.map((nb, i) => {
        let s = 2 * self[i];
        for (const w of nb.values()) s += w;
        return s;
      });
      const comm = Array.from({ length: n }, (_, i) => i);
      const tot = k.slice();
      let improved = false;
      let moved = true;
      let passes = 0;
      while (moved && passes < 100) {
        moved = false;
        passes++;
        for (const i of shuffle(Array.from({ length: n }, (_, x) => x), rand)) {
          const ci = comm[i];
          const w2c = new Map();
          for (const [j, w] of adj[i]) w2c.set(comm[j], (w2c.get(comm[j]) || 0) + w);
          tot[ci] -= k[i];
          let best = ci;
          let bestGain = (w2c.get(ci) || 0) - (resolution * tot[ci] * k[i]) / (2 * m);
          for (const [c, w] of w2c) {
            const gain = w - (resolution * tot[c] * k[i]) / (2 * m);
            if (gain > bestGain + 1e-12) {
              bestGain = gain;
              best = c;
            }
          }
          comm[i] = best;
          tot[best] += k[i];
          if (best !== ci) {
            moved = true;
            improved = true;
          }
        }
      }
      if (!improved) break;

      // Phase 2 : agrégation, chaque communauté devient un super-sommet.
      const renum = new Map();
      for (const c of comm) if (!renum.has(c)) renum.set(c, renum.size);
      const n2 = renum.size;
      const adj2 = Array.from({ length: n2 }, () => new Map());
      const self2 = new Array(n2).fill(0);
      for (let i = 0; i < n; i++) {
        const ci = renum.get(comm[i]);
        self2[ci] += self[i];
        for (const [j, w] of adj[i]) {
          if (j < i) continue; // chaque arête une seule fois
          const cj = renum.get(comm[j]);
          if (ci === cj) self2[ci] += w;
          else {
            adj2[ci].set(cj, (adj2[ci].get(cj) || 0) + w);
            adj2[cj].set(ci, (adj2[cj].get(ci) || 0) + w);
          }
        }
      }
      original = original.map((x) => renum.get(comm[x]));
      if (n2 === n) break;
      n = n2;
      adj = adj2;
      self = self2;
    }
  }

  // Communautés triées de la plus grande à la plus petite.
  const groups = new Map();
  nodes.forEach((id, i) => {
    const c = original[i];
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c).push(id);
  });
  const communities = [...groups.values()].sort((a, b) => b.length - a.length || a[0] - b[0]);
  const membership = new Map();
  communities.forEach((ids, c) => ids.forEach((id) => membership.set(id, c)));
  return { membership, communities, q: modularity(nodes, edges, membership) };
}
