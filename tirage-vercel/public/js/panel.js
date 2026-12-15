// Panneau « graphe + Q + communautés », utilisé par /graphe et /admin.
import { analyse, colorOf, fmtQ } from "./common.js";
import { GraphView } from "./graph-view.js";

export function mountPanel(root, { highlight = null } = {}) {
  root.innerHTML = `
    <div class="graph-layout">
      <div class="graph-box">
        <canvas></canvas>
        <div class="tooltip"></div>
      </div>
      <aside>
        <div class="card">
          <div class="muted small">Modularité Q (Louvain)</div>
          <div class="q-value" data-q>–</div>
          <div class="muted small" data-qhint></div>
          <div class="stats">
            <div><b data-n>–</b><span class="muted small">sommets</span></div>
            <div><b data-m>–</b><span class="muted small">liens</span></div>
            <div><b data-c>–</b><span class="muted small">communautés</span></div>
            <div><b data-kmax>–</b><span class="muted small">degré max</span></div>
          </div>
        </div>
        <div class="card">
          <h2>Communautés</h2>
          <p class="muted small" style="margin-top:-.4rem">Sommet central = plus grand degré de la communauté (cerclé de noir).</p>
          <ul class="communities" data-list></ul>
        </div>
      </aside>
    </div>`;

  const q = (s) => root.querySelector(s);
  const tooltip = q(".tooltip");
  let data = null;
  const view = new GraphView(q("canvas"), {
    onHover(id, e) {
      if (!id || !data) {
        tooltip.style.display = "none";
        return;
      }
      const c = data.membership.get(id);
      const head = data.heads[c] === id;
      tooltip.textContent = `Sommet ${id} (degré ${data.degree.get(id)}), communauté ${c + 1}${head ? ", sommet central" : ""}`;
      const box = q(".graph-box").getBoundingClientRect();
      tooltip.style.left = Math.min(box.width - 220, e.clientX - box.left + 12) + "px";
      tooltip.style.top = e.clientY - box.top + 12 + "px";
      tooltip.style.display = "block";
    },
  });
  view.setHighlight(highlight);

  let lastKey = "";
  return {
    view,
    get data() {
      return data;
    },
    update(state) {
      const key = state.lastNumber + ":" + state.edges.length;
      if (key === lastKey) return data;
      lastKey = key;
      data = analyse(state);
      view.setData(data);
      q("[data-q]").textContent = data.edges.length ? fmtQ(data.q) : "–";
      q("[data-qhint]").textContent = !data.edges.length
        ? "Pas encore de lien."
        : data.q >= 0.3
          ? "Q ≥ 0,3 : structure en communautés nette."
          : "Q < 0,3 : communautés encore peu marquées.";
      q("[data-n]").textContent = data.nodes.length;
      q("[data-m]").textContent = data.edges.length;
      q("[data-c]").textContent = data.communities.length;
      q("[data-kmax]").textContent = Math.max(0, ...data.degree.values());
      q("[data-list]").innerHTML = data.communities
        .map((ids, c) => `<li><span class="swatch" style="background:${colorOf(c)}"></span>
          <span>Communauté ${c + 1} : ${ids.length} sommet${ids.length > 1 ? "s" : ""}, sommet central <b>${data.heads[c]}</b></span></li>`)
        .join("");
      return data;
    },
  };
}
