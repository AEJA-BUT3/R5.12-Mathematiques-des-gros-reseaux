import { Redis } from "@upstash/redis";

const P = "tirage:";
const K = {
  open: P + "open", // "1" = tirages enregistrés, "0" = en pause
  m: P + "m", // nombre de liens créés par chaque nouveau sommet
  next: P + "next", // dernier numéro attribué (le sommet 1 existe dès le départ)
  tickets: P + "tickets", // liste : chaque sommet y apparaît autant de fois que son degré
  degrees: P + "degrees", // hash : numéro -> degré
  edges: P + "edges", // liste de "a,b"
  visitors: P + "visitors", // hash : id_visiteur -> numéro
  info: P + "info", // hash : numéro -> JSON du tirage (cibles, probabilités, simulé ?)
};

export const MAX_M = 3;


// Mémoire locale (même sous-ensemble de commandes que Redis)

class MemoryRedis {
  constructor() {
    this.kv = new Map();
  }
  async get(k) {
    const v = this.kv.get(k);
    return v === undefined ? null : String(v);
  }
  async set(k, v, opts = {}) {
    if (opts.nx && this.kv.has(k)) return null;
    this.kv.set(k, String(v));
    return "OK";
  }
  async incrby(k, n) {
    const v = Number(this.kv.get(k) ?? 0) + n;
    this.kv.set(k, String(v));
    return v;
  }
  async incr(k) {
    return this.incrby(k, 1);
  }
  #hash(k) {
    if (!this.kv.has(k)) this.kv.set(k, new Map());
    return this.kv.get(k);
  }
  #list(k) {
    if (!this.kv.has(k)) this.kv.set(k, []);
    return this.kv.get(k);
  }
  async hget(k, f) {
    const h = this.kv.get(k);
    return h && h.has(String(f)) ? h.get(String(f)) : null;
  }
  async hgetall(k) {
    const h = this.kv.get(k);
    if (!h || h.size === 0) return null;
    return Object.fromEntries(h);
  }
  async hset(k, obj) {
    const h = this.#hash(k);
    for (const [f, v] of Object.entries(obj)) h.set(String(f), String(v));
    return Object.keys(obj).length;
  }
  async hsetnx(k, f, v) {
    const h = this.#hash(k);
    if (h.has(String(f))) return 0;
    h.set(String(f), String(v));
    return 1;
  }
  async hincrby(k, f, n) {
    const h = this.#hash(k);
    const v = Number(h.get(String(f)) ?? 0) + n;
    h.set(String(f), String(v));
    return v;
  }
  async rpush(k, ...vals) {
    const l = this.#list(k);
    l.push(...vals.map(String));
    return l.length;
  }
  async llen(k) {
    return (this.kv.get(k) || []).length;
  }
  async lindex(k, i) {
    const l = this.kv.get(k) || [];
    const v = l[i < 0 ? l.length + i : i];
    return v === undefined ? null : v;
  }
  async lrange(k, a, b) {
    const l = this.kv.get(k) || [];
    return l.slice(a, b === -1 ? undefined : b + 1);
  }
  async del(...keys) {
    let n = 0;
    for (const k of keys) n += this.kv.delete(k) ? 1 : 0;
    return n;
  }
}

let client = null;
export function getRedis() {
  if (client) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    client = new Redis({ url, token, automaticDeserialization: false });
    client.isMemory = false;
  } else {
    client = new MemoryRedis();
    client.isMemory = true;
  }
  return client;
}

// Pour les tests : repartir d'une mémoire vide.
export function _resetMemoryClient() {
  client = new MemoryRedis();
  client.isMemory = true;
  return client;
}


// Logique du jeu


async function ensureStart(r) {
  // Le sommet 1 est le point de départ : le premier visiteur recevra le numéro 2.
  await r.set(K.next, 1, { nx: true });
}

export async function getSettings(r = getRedis()) {
  const [open, m] = await Promise.all([r.get(K.open), r.get(K.m)]);
  return {
    open: open === "1",
    m: clampM(m),
    storage: r.isMemory ? "memoire" : "redis",
  };
}

function clampM(v) {
  const n = parseInt(v ?? "1", 10);
  return Number.isFinite(n) ? Math.min(MAX_M, Math.max(1, n)) : 1;
}

export async function getState(r = getRedis()) {
  await ensureStart(r);
  const [settings, next, edgesRaw, infoRaw] = await Promise.all([
    getSettings(r),
    r.get(K.next),
    r.lrange(K.edges, 0, -1),
    r.hgetall(K.info),
  ]);
  const edges = (edgesRaw || []).map((s) => String(s).split(",").map(Number));
  const simulated = [];
  const draws = [];
  for (const [num, json] of Object.entries(infoRaw || {})) {
    try {
      const d = JSON.parse(json);
      draws.push({ number: Number(num), ...d });
      if (d.simulated) simulated.push(Number(num));
    } catch {
      /* entrée illisible ignorée */
    }
  }
  draws.sort((a, b) => b.number - a.number);
  return {
    ...settings,
    lastNumber: Number(next || 1),
    edges,
    simulated: simulated.sort((a, b) => a - b),
    recentDraws: draws.slice(0, 15),
    participants: draws.length,
  };
}

export async function getVisitor(visitorId, r = getRedis()) {
  const num = await r.hget(K.visitors, visitorId);
  if (num === null || num === undefined) return null;
  const info = await r.hget(K.info, num);
  return { number: Number(num), draw: info ? JSON.parse(info) : null };
}

// Choisit jusqu'à `count` cibles distinctes, chaque sommet ayant autant de
// tickets que son degré (attachement préférentiel). Si aucun ticket n'existe
// encore, seul le sommet 1 est disponible.
function pickTargets(ticketCount, readTicket, existing, count, rand = Math.random) {
  return (async () => {
    const want = Math.min(count, existing.length);
    const chosen = [];
    if (ticketCount === 0) return [1];
    let tries = 0;
    while (chosen.length < want && tries < 60) {
      tries++;
      const t = Number(await readTicket(Math.floor(rand() * ticketCount)));
      if (!chosen.includes(t)) chosen.push(t);
    }
    // Repli très rare (peu de sommets distincts dans les tickets) : tirage uniforme.
    const rest = existing.filter((n) => !chosen.includes(n));
    while (chosen.length < want && rest.length) {
      chosen.push(rest.splice(Math.floor(rand() * rest.length), 1)[0]);
    }
    return chosen;
  })();
}

export class ClosedError extends Error {}

export async function draw(visitorId, { simulated = false } = {}, r = getRedis()) {
  if (!visitorId || typeof visitorId !== "string" || visitorId.length > 100) {
    throw new Error("id_visiteur invalide");
  }
  const settings = await getSettings(r);
  if (!settings.open && !simulated) throw new ClosedError("Les tirages sont fermés pour le moment.");

  const already = await getVisitor(visitorId, r);
  if (already) return { ...already, alreadyDrawn: true };

  await ensureStart(r);
  const number = await r.incr(K.next);
  const ok = await r.hsetnx(K.visitors, visitorId, number);
  if (!ok) {
    // Double clic simultané : on renvoie le numéro déjà enregistré.
    const v = await getVisitor(visitorId, r);
    return { ...v, alreadyDrawn: true };
  }

  const ticketCount = await r.llen(K.tickets);
  const existing = Array.from({ length: number - 1 }, (_, i) => i + 1);
  const targets = await pickTargets(ticketCount, (i) => r.lindex(K.tickets, i), existing, settings.m);

  const degreesBefore = await Promise.all(targets.map((t) => r.hget(K.degrees, t)));
  const choices = targets.map((t, i) => ({
    target: t,
    tickets: ticketCount === 0 ? 1 : Number(degreesBefore[i] || 0),
    totalTickets: ticketCount === 0 ? 1 : ticketCount,
  }));

  const tickets = [];
  for (const t of targets) tickets.push(number, t);
  await r.rpush(K.tickets, ...tickets);
  await r.rpush(K.edges, ...targets.map((t) => `${number},${t}`));
  await r.hincrby(K.degrees, number, targets.length);
  for (const t of targets) await r.hincrby(K.degrees, t, 1);

  const info = { targets, choices, simulated, at: Date.now() };
  await r.hset(K.info, { [number]: JSON.stringify(info) });
  return { number, draw: info, alreadyDrawn: false };
}

// Ajoute `n` participants simulés en une seule passe (rapide, même via REST).
export async function seed(n, r = getRedis(), rand = Math.random) {
  n = Math.max(1, Math.min(200, Math.floor(n)));
  await ensureStart(r);
  const { m } = await getSettings(r);
  const last = await r.incrby(K.next, n);
  const first = last - n + 1;

  const tickets = (await r.lrange(K.tickets, 0, -1)).map(Number);
  const degrees = {};
  const newTickets = [];
  const newEdges = [];
  const infos = {};
  for (let num = first; num <= last; num++) {
    const existing = Array.from({ length: num - 1 }, (_, i) => i + 1);
    const before = tickets.length;
    const targets = await pickTargets(before, (i) => tickets[i], existing, m, rand);
    const choices = targets.map((t) => ({
      target: t,
      tickets: before === 0 ? 1 : tickets.filter((x) => x === t).length,
      totalTickets: before === 0 ? 1 : before,
    }));
    for (const t of targets) {
      tickets.push(num, t);
      newTickets.push(num, t);
      newEdges.push(`${num},${t}`);
      degrees[num] = (degrees[num] || 0) + 1;
      degrees[t] = (degrees[t] || 0) + 1;
    }
    infos[num] = JSON.stringify({ targets, choices, simulated: true, at: Date.now() });
  }
  if (newTickets.length) await r.rpush(K.tickets, ...newTickets);
  if (newEdges.length) await r.rpush(K.edges, ...newEdges);
  for (const [node, d] of Object.entries(degrees)) await r.hincrby(K.degrees, node, d);
  await r.hset(K.info, infos);
  return { added: n, from: first, to: last };
}

export async function setOpen(open, r = getRedis()) {
  await r.set(K.open, open ? "1" : "0");
}

export async function setM(m, r = getRedis()) {
  await r.set(K.m, String(clampM(m)));
}

// Remet le jeu à zéro : il ne reste que le sommet 1. Les réglages (ouvert/m) sont conservés.
export async function reset(r = getRedis()) {
  await r.del(K.next, K.tickets, K.degrees, K.edges, K.visitors, K.info);
  await ensureStart(r);
}
