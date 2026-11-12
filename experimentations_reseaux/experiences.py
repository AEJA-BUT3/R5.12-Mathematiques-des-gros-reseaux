"""Expérimentations : réseau de Barabási-Albert, distribution des degrés, Louvain."""
import numpy as np
import networkx as nx
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import powerlaw
from collections import Counter
from sklearn.metrics import normalized_mutual_info_score, adjusted_rand_score

SEED = 42
rng = np.random.default_rng(SEED)
res = {}

# ------------------------------------------------------------------
# 1. Génération BA
# ------------------------------------------------------------------
N, M = 10_000, 3
G = nx.barabasi_albert_graph(N, M, seed=SEED)
deg = np.array([d for _, d in G.degree()])
res["ba_n"], res["ba_m"] = G.number_of_nodes(), G.number_of_edges()
res["ba_kmean"] = deg.mean()
res["ba_kmin"], res["ba_kmax"] = deg.min(), deg.max()
res["ba_median"] = np.median(deg)
res["ba_kmax_theo"] = M * np.sqrt(N)
top1 = np.sort(deg)[::-1][: N // 100]
res["ba_top1_share"] = top1.sum() / deg.sum()

# Réseau aléatoire ER de même taille et même degré moyen (comparaison)
p = res["ba_kmean"] / (N - 1)
ER = nx.fast_gnp_random_graph(N, p, seed=SEED)
deg_er = np.array([d for _, d in ER.degree()])
res["er_kmean"], res["er_kmax"] = deg_er.mean(), deg_er.max()

# ------------------------------------------------------------------
# 2. Distribution des degrés
# ------------------------------------------------------------------
cnt = Counter(deg)
k_vals = np.array(sorted(cnt))
pk = np.array([cnt[k] for k in k_vals]) / N

# binning logarithmique
bins = np.logspace(np.log10(M), np.log10(deg.max() + 1), 20)
hist, edges = np.histogram(deg, bins=bins, density=True)
centers = np.sqrt(edges[:-1] * edges[1:])
mask = hist > 0

# régression linéaire naïve sur le log-binning
slope, intercept = np.polyfit(np.log10(centers[mask]), np.log10(hist[mask]), 1)
res["gamma_reg"] = -slope

# Maximum de vraisemblance (Clauset-Shalizi-Newman)
fit = powerlaw.Fit(deg, discrete=True, verbose=False)
res["gamma_mle"] = fit.power_law.alpha
res["gamma_mle_err"] = fit.power_law.sigma
res["kmin_mle"] = fit.power_law.xmin
R, pval = fit.distribution_compare("power_law", "exponential", normalized_ratio=True)
res["R_exp"], res["p_exp"] = R, pval
R2, pval2 = fit.distribution_compare("power_law", "lognormal", normalized_ratio=True)
res["R_logn"], res["p_logn"] = R2, pval2

# Formule exacte de BA : P(k) = 2m(m+1) / (k(k+1)(k+2))
k_th = np.arange(M, deg.max() + 1)
p_th = 2 * M * (M + 1) / (k_th * (k_th + 1) * (k_th + 2))

fig, axes = plt.subplots(1, 2, figsize=(12, 4.8))
ax = axes[0]
ax.loglog(k_vals, pk, "o", ms=3, alpha=0.4, color="#888", label="P(k) brut")
ax.loglog(centers[mask], hist[mask], "s", color="#1f5fa8", label="binning logarithmique")
ax.loglog(k_th, p_th, "-", color="#c0392b", label=r"théorie $2m(m+1)/k(k+1)(k+2)$")
ax.set_xlabel("degré k"); ax.set_ylabel("P(k)")
ax.set_title(f"BA (N={N}, m={M}) — γ estimé ≈ {res['gamma_mle']:.2f}")
ax.legend(fontsize=8)

ax = axes[1]
cnt_er = Counter(deg_er); ke = np.array(sorted(cnt_er))
ax.loglog(k_vals, pk, "o", ms=3, color="#1f5fa8", label="Barabási-Albert")
ax.loglog(ke, [cnt_er[k] / N for k in ke], "^", ms=3, color="#e67e22", label="Erdős-Rényi (même ⟨k⟩)")
ax.set_xlabel("degré k"); ax.set_ylabel("P(k)")
ax.set_title("Loi de puissance vs loi de Poisson")
ax.legend(fontsize=8)
plt.tight_layout(); plt.savefig("fig1_distribution_degres.png", dpi=150); plt.close()

# Influence de m sur γ
gammas_m = []
for m in [1, 2, 3, 5, 8]:
    g = nx.barabasi_albert_graph(N, m, seed=SEED)
    f = powerlaw.Fit([d for _, d in g.degree()], discrete=True, verbose=False)
    gammas_m.append((m, f.power_law.alpha, f.power_law.xmin))
res["gammas_m"] = gammas_m

# Effet petit-monde & clustering (sur plus petit graphe pour le temps de calcul)
n_sw = 2000
Gs = nx.barabasi_albert_graph(n_sw, M, seed=SEED)
Es = nx.gnm_random_graph(n_sw, Gs.number_of_edges(), seed=SEED)
Es = Es.subgraph(max(nx.connected_components(Es), key=len))
res["ba_L"] = nx.average_shortest_path_length(Gs)
res["er_L"] = nx.average_shortest_path_length(Es)
res["ba_C"] = nx.average_clustering(Gs)
res["er_C"] = nx.average_clustering(Es)
res["lnN"] = np.log(n_sw) / np.log(np.log(n_sw))

# ------------------------------------------------------------------
# 3. Étude d'un réseau réel : Zachary Karate Club + Les Misérables
# ------------------------------------------------------------------
K = nx.karate_club_graph()
dk = np.array([d for _, d in K.degree()])
res["k_n"], res["k_m"] = K.number_of_nodes(), K.number_of_edges()
res["k_kmean"], res["k_kmax"] = dk.mean(), dk.max()
res["k_density"] = nx.density(K)
res["k_C"] = nx.average_clustering(K)
res["k_L"] = nx.average_shortest_path_length(K)
res["k_diam"] = nx.diameter(K)
bc = nx.betweenness_centrality(K)
res["k_top_deg"] = sorted(K.degree(), key=lambda x: -x[1])[:5]
res["k_top_bc"] = sorted(bc.items(), key=lambda x: -x[1])[:5]

L = nx.les_miserables_graph()
dl = np.array([d for _, d in L.degree()])
res["l_n"], res["l_m"] = L.number_of_nodes(), L.number_of_edges()
res["l_kmean"], res["l_kmax"] = dl.mean(), dl.max()
res["l_C"] = nx.average_clustering(L)
res["l_L"] = nx.average_shortest_path_length(L)
res["l_top_deg"] = sorted(L.degree(), key=lambda x: -x[1])[:5]

# ------------------------------------------------------------------
# 4. Louvain
# ------------------------------------------------------------------
# Karate : stabilité sur 100 graines
mods, ncoms = [], []
for s in range(100):
    c = nx.community.louvain_communities(K, seed=s)
    mods.append(nx.community.modularity(K, c)); ncoms.append(len(c))
res["k_mod_mean"], res["k_mod_std"] = np.mean(mods), np.std(mods)
res["k_mod_max"] = np.max(mods)
res["k_ncom_dist"] = Counter(ncoms)

comms = nx.community.louvain_communities(K, seed=SEED)
res["k_comms"] = [sorted(c) for c in sorted(comms, key=lambda c: min(c))]
res["k_mod"] = nx.community.modularity(K, comms)

# Comparaison avec la scission réelle (attribut 'club')
truth = [0 if K.nodes[v]["club"] == "Mr. Hi" else 1 for v in K]
pred = [next(i for i, c in enumerate(comms) if v in c) for v in K]
res["k_nmi"] = normalized_mutual_info_score(truth, pred)
res["k_ari"] = adjusted_rand_score(truth, pred)
res["k_mod_truth"] = nx.community.modularity(
    K, [{v for v in K if truth[v] == 0}, {v for v in K if truth[v] == 1}])

# Niveaux hiérarchiques de Louvain
levels = list(nx.community.louvain_partitions(K, seed=SEED))
res["k_levels"] = [(len(p), nx.community.modularity(K, p)) for p in levels]

# Effet de la résolution
res["k_resol"] = []
for r in [0.5, 1.0, 1.5, 2.0]:
    c = nx.community.louvain_communities(K, resolution=r, seed=SEED)
    res["k_resol"].append((r, len(c), nx.community.modularity(K, c)))

# Matrice de mélange : arêtes internes / externes
intra = sum(1 for u, v in K.edges() if pred[u] == pred[v])
res["k_intra"], res["k_inter"] = intra, K.number_of_edges() - intra

# Figure karate
pos = nx.spring_layout(K, seed=7)
palette = ["#1f5fa8", "#c0392b", "#27ae60", "#e67e22", "#8e44ad", "#16a085"]
fig, axes = plt.subplots(1, 2, figsize=(12, 5.2))
nx.draw_networkx(K, pos, ax=axes[0], node_color=["#1f5fa8" if t == 0 else "#c0392b" for t in truth],
                 node_size=[40 + 25 * K.degree(v) for v in K], font_size=7, font_color="white", edge_color="#bbb")
axes[0].set_title("Scission réelle du club (Mr. Hi / Officer)"); axes[0].axis("off")
nx.draw_networkx(K, pos, ax=axes[1], node_color=[palette[p] for p in pred],
                 node_size=[40 + 25 * K.degree(v) for v in K], font_size=7, font_color="white", edge_color="#bbb")
axes[1].set_title(f"Louvain : {len(comms)} communautés, Q = {res['k_mod']:.3f}"); axes[1].axis("off")
plt.tight_layout(); plt.savefig("fig4_karate_louvain.png", dpi=150); plt.close()

# Les Misérables (pondéré)
cl = nx.community.louvain_communities(L, weight="weight", seed=SEED)
res["l_mod"] = nx.community.modularity(L, cl, weight="weight")
res["l_ncom"] = len(cl)
res["l_comms"] = sorted([sorted(c, key=lambda v: -L.degree(v)) for c in cl], key=len, reverse=True)
# comparaison avec label propagation & greedy modularity
gm = nx.community.greedy_modularity_communities(L, weight="weight")
lp = nx.community.asyn_lpa_communities(L, weight="weight", seed=SEED)
lp = list(lp)
res["l_cmp"] = [("Louvain", len(cl), res["l_mod"]),
                ("Greedy (Clauset-Newman-Moore)", len(gm), nx.community.modularity(L, gm, weight="weight")),
                ("Propagation de labels", len(lp), nx.community.modularity(L, lp, weight="weight"))]
lab = {v: i for i, c in enumerate(cl) for v in c}
posl = nx.spring_layout(L, seed=3, k=0.35)
fig, ax = plt.subplots(figsize=(10, 7.5))
nx.draw_networkx_edges(L, posl, ax=ax, edge_color="#ccc", width=[0.3 + 0.15 * d["weight"] for *_, d in L.edges(data=True)])
nx.draw_networkx_nodes(L, posl, ax=ax, node_color=[palette[lab[v] % 6] for v in L],
                       node_size=[20 + 15 * L.degree(v) for v in L])
top = {v for c in cl for v in sorted(c, key=lambda v: -L.degree(v))[:2]}
nx.draw_networkx_labels(L, posl, {v: v for v in top}, ax=ax, font_size=8)
ax.set_title(f"Les Misérables — Louvain : {len(cl)} communautés, Q = {res['l_mod']:.3f}"); ax.axis("off")
plt.tight_layout(); plt.savefig("fig5_miserables_louvain.png", dpi=150); plt.close()

# Louvain sur le graphe BA (pas de structure communautaire attendue)
cba = nx.community.louvain_communities(G, seed=SEED)
res["ba_louv_n"], res["ba_louv_Q"] = len(cba), nx.community.modularity(G, cba)
import time
t0 = time.time(); nx.community.louvain_communities(G, seed=SEED); res["ba_louv_t"] = time.time() - t0

for k, v in res.items():
    print(f"{k}: {v}")
