// Teste la logique de tirage avec le stockage en mémoire.
import assert from "node:assert/strict";
import * as S from "../lib/store.js";

const r = S._resetMemoryClient();

// Fermé par défaut.
await assert.rejects(() => S.draw("alice", {}, r), S.ClosedError);

await S.setOpen(true, r);
const a = await S.draw("alice", {}, r);
assert.equal(a.number, 2, "le premier visiteur reçoit le numéro 2");
assert.deepEqual(a.draw.targets, [1], "le premier lien va vers le sommet 1");

const again = await S.draw("alice", {}, r);
assert.equal(again.number, 2);
assert.equal(again.alreadyDrawn, true);

const b = await S.draw("bob", {}, r);
assert.equal(b.number, 3);
assert.ok([1, 2].includes(b.draw.targets[0]));
assert.equal(b.draw.choices[0].totalTickets, 2);

await S.seed(40, r);
let st = await S.getState(r);
assert.equal(st.lastNumber, 43);
assert.equal(st.edges.length, 42, "m = 1 → un lien par nouveau sommet");
assert.equal(st.simulated.length, 40);
for (const [x, y] of st.edges) assert.ok(y < x, "chaque lien pointe vers un sommet plus ancien");

// Le degré du sommet 1 doit grossir (attachement préférentiel) : on vérifie juste la cohérence.
const deg = {};
for (const [x, y] of st.edges) {
  deg[x] = (deg[x] || 0) + 1;
  deg[y] = (deg[y] || 0) + 1;
}
const tickets = await r.lrange("tirage:tickets", 0, -1);
assert.equal(tickets.length, 2 * st.edges.length);

// m = 2
await S.setM(2, r);
const c = await S.draw("carol", {}, r);
assert.equal(c.draw.targets.length, 2);
assert.notEqual(c.draw.targets[0], c.draw.targets[1]);
await S.setM(9, r);
assert.equal((await S.getSettings(r)).m, 3, "m est borné à 3");

// Reset
await S.reset(r);
st = await S.getState(r);
assert.equal(st.edges.length, 0);
assert.equal(st.lastNumber, 1);
assert.equal(st.open, true, "le reset garde l'état ouvert/fermé");
assert.equal((await S.draw("alice", {}, r)).number, 2, "après reset, alice peut retirer");

console.log("store OK");
