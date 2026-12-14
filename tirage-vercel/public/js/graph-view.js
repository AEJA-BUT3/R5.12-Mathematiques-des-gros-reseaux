// Dessin du graphe sur un <canvas> avec une disposition par forces (sans bibliothèque).
// Les positions sont conservées entre deux mises à jour : les nouveaux sommets
// apparaissent près de leur voisin au lieu de tout redessiner.
import { colorOf } from "./common.js";

export class GraphView {
  constructor(canvas, { onHover } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pos = new Map(); // id -> {x, y, vx, vy}
    this.data = null;
    this.highlight = null;
    this.hover = null;
    this.onHover = onHover;
    this.alpha = 1;
    this.resize();
    window.addEventListener("resize", () => this.resize());
    canvas.addEventListener("mousemove", (e) => this.#pointer(e));
    canvas.addEventListener("mouseleave", () => {
      this.hover = null;
      this.onHover && this.onHover(null);
    });
    const loop = () => {
      if (this.data && this.alpha > 0.005) this.#step();
      this.#draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.alpha = Math.max(this.alpha, 0.3);
  }

  // data = résultat de analyse()
  setData(data) {
    this.data = data;
    const neighbours = new Map();
    for (const [a, b] of data.edges) {
      if (!neighbours.has(a)) neighbours.set(a, []);
      neighbours.get(a).push(b);
    }
    let added = false;
    for (const id of data.nodes) {
      if (this.pos.has(id)) continue;
      const parent = (neighbours.get(id) || []).map((p) => this.pos.get(p)).find(Boolean);
      const a = Math.random() * Math.PI * 2;
      this.pos.set(id, parent
        ? { x: parent.x + Math.cos(a) * 20, y: parent.y + Math.sin(a) * 20, vx: 0, vy: 0 }
        : { x: (Math.random() - 0.5) * 50, y: (Math.random() - 0.5) * 50, vx: 0, vy: 0 });
      added = true;
    }
    for (const id of [...this.pos.keys()]) if (id > data.nodes.length) this.pos.delete(id);
    if (added) this.alpha = 1;
  }

  setHighlight(id) {
    this.highlight = id;
  }

  radius(id) {
    const d = this.data.degree.get(id) || 0;
    return 4 + Math.sqrt(d) * 3;
  }

  #step() {
    const { nodes, edges, membership } = this.data;
    const P = this.pos;
    const n = nodes.length;
    const k = 30 + 200 / Math.sqrt(n + 1);
    // Répulsion (O(n²), suffisant pour quelques centaines de sommets).
    for (let i = 0; i < n; i++) {
      const a = P.get(nodes[i]);
      for (let j = i + 1; j < n; j++) {
        const b = P.get(nodes[j]);
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 0.01) {
          dx = Math.random() - 0.5;
          dy = Math.random() - 0.5;
          d2 = 0.25;
        }
        if (d2 > 250000) continue;
        const f = (k * k) / d2 * 0.05;
        a.vx += dx * f; a.vy += dy * f;
        b.vx -= dx * f; b.vy -= dy * f;
      }
    }
    // Ressorts sur les arêtes, plus courts à l'intérieur d'une communauté.
    for (const [x, y] of edges) {
      const a = P.get(x);
      const b = P.get(y);
      if (!a || !b) continue;
      const same = membership.get(x) === membership.get(y);
      const L = same ? k * 0.6 : k * 1.6;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d - L) / d * 0.04;
      a.vx += dx * f; a.vy += dy * f;
      b.vx -= dx * f; b.vy -= dy * f;
    }
    let maxV = 0;
    for (const p of P.values()) {
      p.vx -= p.x * 0.004; // gravité vers le centre
      p.vy -= p.y * 0.004;
      p.vx *= 0.6; p.vy *= 0.6;
      p.x += p.vx * this.alpha;
      p.y += p.vy * this.alpha;
      maxV = Math.max(maxV, Math.abs(p.vx) + Math.abs(p.vy));
    }
    this.alpha *= 0.995;
    if (maxV < 0.05) this.alpha *= 0.9;
  }

  #view() {
    // Cadre automatiquement le graphe dans le canvas.
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of this.pos.values()) {
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    if (!isFinite(minX)) return { s: 1, ox: this.w / 2, oy: this.h / 2 };
    const pad = 40;
    const s = Math.min(2.5, (this.w - pad * 2) / Math.max(1, maxX - minX), (this.h - pad * 2) / Math.max(1, maxY - minY));
    return { s, ox: this.w / 2 - ((minX + maxX) / 2) * s, oy: this.h / 2 - ((minY + maxY) / 2) * s };
  }

  #pointer(e) {
    if (!this.data) return;
    const r = this.canvas.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    const { s, ox, oy } = this.#view();
    let best = null;
    let bestD = 14 * 14;
    for (const [id, p] of this.pos) {
      const dx = p.x * s + ox - mx;
      const dy = p.y * s + oy - my;
      const d = dx * dx + dy * dy;
      if (d < Math.max(bestD, this.radius(id) ** 2)) {
        best = id;
        bestD = d;
      }
    }
    if (best !== this.hover) {
      this.hover = best;
      this.onHover && this.onHover(best, e);
    }
  }

  #draw() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.w, this.h);
    if (!this.data) return;
    const { edges, membership, heads, nodes } = this.data;
    const { s, ox, oy } = this.#view();
    const X = (id) => this.pos.get(id).x * s + ox;
    const Y = (id) => this.pos.get(id).y * s + oy;
    const focus = this.hover ?? this.highlight;

    ctx.lineWidth = 1;
    for (const [a, b] of edges) {
      if (!this.pos.has(a) || !this.pos.has(b)) continue;
      const touch = focus && (a === focus || b === focus);
      ctx.strokeStyle = touch ? "rgba(20,33,61,0.9)" : "rgba(20,33,61,0.18)";
      ctx.lineWidth = touch ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(X(a), Y(a));
      ctx.lineTo(X(b), Y(b));
      ctx.stroke();
    }
    const headSet = new Set(heads);
    for (const id of nodes) {
      const r = this.radius(id) * Math.min(1.4, Math.max(0.7, s));
      ctx.beginPath();
      ctx.arc(X(id), Y(id), r, 0, Math.PI * 2);
      ctx.fillStyle = colorOf(membership.get(id));
      ctx.fill();
      ctx.lineWidth = headSet.has(id) ? 3 : 1.2;
      ctx.strokeStyle = headSet.has(id) ? "#14213D" : "#FFFFFF";
      ctx.stroke();
      if (id === this.highlight) {
        ctx.beginPath();
        ctx.arc(X(id), Y(id), r + 6, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#2563EB";
        ctx.stroke();
      }
      if (r > 9 || id === focus || id === 1 || nodes.length <= 40) {
        ctx.fillStyle = r > 9 ? "#FFFFFF" : "#14213D";
        ctx.font = `${r > 9 ? 600 : 500} ${r > 9 ? 11 : 10}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(id), X(id), r > 9 ? Y(id) : Y(id) - r - (id === this.highlight ? 14 : 7));
      }
    }
  }
}
