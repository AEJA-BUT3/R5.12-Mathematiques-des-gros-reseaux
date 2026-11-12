"""Exemples simples pour l'introduction progressive (collège -> lycée -> université)
+ exemples supplémentaires (familles florentines, paradoxe de l'amitié)."""
import numpy as np
import networkx as nx
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from fractions import Fraction
from itertools import combinations

BLEU, ROUGE, VERT, ORANGE = "#1f5fa8", "#c0392b", "#27ae60", "#e67e22"

# ---------------------------------------------------------------
# NIVEAU COLLÈGE : la classe de 8 élèves
# ---------------------------------------------------------------
classe = nx.Graph()
amities = [("Léa", "Tom"), ("Léa", "Inès"), ("Léa", "Hugo"), ("Léa", "Sarah"), ("Léa", "Noah"),
           ("Tom", "Inès"), ("Hugo", "Sarah"), ("Noah", "Jade"), ("Jade", "Malik"), ("Noah", "Malik")]
classe.add_edges_from(amities)
deg = dict(classe.degree())
print("COLLEGE degres:", deg)
print("somme degres =", sum(deg.values()), " ; nb aretes =", classe.number_of_edges())
print("moyenne =", np.mean(list(deg.values())), " mediane =", np.median(list(deg.values())))

fig, axes = plt.subplots(1, 2, figsize=(11, 4.3), gridspec_kw={"width_ratios": [1.2, 1]})
pos = nx.spring_layout(classe, seed=4)
nx.draw_networkx(classe, pos, ax=axes[0], node_color=[ROUGE if v == "Léa" else BLEU for v in classe],
                 node_size=[700 + 250 * deg[v] for v in classe], font_color="white", font_size=9,
                 edge_color="#999", width=1.5)
axes[0].set_title("Les amitiés dans une classe de 8 élèves"); axes[0].axis("off")
noms = sorted(deg, key=lambda v: -deg[v])
axes[1].bar(noms, [deg[v] for v in noms], color=[ROUGE if v == "Léa" else BLEU for v in noms])
axes[1].set_ylabel("nombre d'amis (degré)"); axes[1].set_title("Degré de chaque élève")
axes[1].tick_params(axis="x", rotation=45)
plt.tight_layout(); plt.savefig("fig0a_classe.png", dpi=150); plt.close()

# Moyenne vs médiane : abonnés de 10 comptes
abonnes = [45, 80, 120, 150, 95, 60, 210, 130, 75, 1_000_000]
print("abonnes moyenne =", np.mean(abonnes), " mediane =", np.median(abonnes))

# Six degrés de séparation
for n in range(1, 7):
    print(f"100^{n} =", 100 ** n)

# ---------------------------------------------------------------
# NIVEAU LYCÉE
# ---------------------------------------------------------------
# Simulation pas à pas de l'attachement préférentiel (m = 1), départ : triangle A-B-C
G = nx.Graph([("A", "B"), ("B", "C"), ("A", "C")])
choix = ["A", "A", "D", "A", "B"]   # tirages imposés pour l'exemple, cohérents avec les probas
nouveaux = ["D", "E", "F", "G", "H"]
etapes = []
for new, cible in zip(nouveaux, choix):
    tot = sum(d for _, d in G.degree())
    probas = {v: Fraction(d, tot) for v, d in sorted(G.degree())}
    etapes.append((new, dict(G.degree()), probas, cible))
    G.add_edge(new, cible)
for new, d, p, c in etapes:
    print(f"arrivee {new}: degres={d} probas={ {k: str(v) for k, v in p.items()} } -> relie a {c}")
print("final:", dict(G.degree()))

# Taux de réussite de A sur un grand nombre de simulations (loi des grands nombres)
rng = np.random.default_rng(1)
def simule(T):
    nodes = ["A", "B", "C"]; urn = ["A", "A", "B", "B", "C", "C"]
    for t in range(T):
        cible = urn[rng.integers(len(urn))]
        urn += [cible, f"n{t}"]
    return {v: urn.count(v) for v in ["A", "B", "C"]}
print("apres 1000 arrivees, degres A,B,C (3 essais):", [simule(1000) for _ in range(3)])

# Puissance vs exponentielle : tableau
print("k, 2^-k, k^-3")
for k in [1, 2, 5, 10, 20, 50, 100]:
    print(k, 2.0 ** -k, k ** -3.0)

ks = np.arange(1, 101)
fig, axes = plt.subplots(1, 2, figsize=(11, 4.2))
for ax, log in zip(axes, [False, True]):
    ax.plot(ks, ks ** -3.0, "-", color=BLEU, lw=2, label=r"puissance $k^{-3}$")
    ax.plot(ks, 0.5 ** ks, "--", color=ORANGE, lw=2, label=r"exponentielle $2^{-k}$")
    if log:
        ax.set_xscale("log"); ax.set_yscale("log"); ax.set_ylim(1e-12, 2)
        ax.set_title("Mêmes courbes en échelle log-log")
    else:
        ax.set_xlim(0, 12); ax.set_title("Échelle normale : elles se ressemblent")
    ax.set_xlabel("k"); ax.legend()
plt.tight_layout(); plt.savefig("fig0b_puissance_vs_expo.png", dpi=150); plt.close()

# ---------------------------------------------------------------
# NIVEAU UNIVERSITAIRE : petit graphe "deux triangles + pont"
# ---------------------------------------------------------------
H = nx.Graph([("A", "B"), ("B", "C"), ("A", "C"), ("D", "E"), ("E", "F"), ("D", "F"), ("C", "D")])
ordre = list("ABCDEF")
A = nx.to_numpy_array(H, nodelist=ordre, dtype=int)
print("matrice A:\n", A)
print("A.1 =", A @ np.ones(6, dtype=int))
A2 = A @ A; A3 = A2 @ A
print("A^2:\n", A2)
print("triangles = tr(A^3)/6 =", np.trace(A3) // 6)
k = A.sum(1); m2 = k.sum()
B = A - np.outer(k, k) / m2
print("B (x14):\n", np.round(B * m2).astype(int))
s = np.array([1, 1, 1, -1, -1, -1])
print("Q via s^T B s/(4m) =", s @ B @ s / (2 * m2))
partitions = {
    "Tout le monde ensemble": [set("ABCDEF")],
    "Chacun seul": [{v} for v in "ABCDEF"],
    "{A,B,C} | {D,E,F}": [set("ABC"), set("DEF")],
    "{A,B} | {C,D} | {E,F}": [set("AB"), set("CD"), set("EF")],
    "{A,B,C,D} | {E,F}": [set("ABCD"), set("EF")],
}
for nom, p in partitions.items():
    print(f"Q[{nom}] = {nx.community.modularity(H, p):.4f}")

# Valeurs propres du laplacien
Lap = np.diag(k) - A
vals, vecs = np.linalg.eigh(Lap)
print("valeurs propres L:", np.round(vals, 3))
print("vecteur de Fiedler:", np.round(vecs[:, 1], 3))

fig, ax = plt.subplots(figsize=(5, 3))
posH = {"A": (0, 1), "B": (0, -1), "C": (1, 0), "D": (2.2, 0), "E": (3.2, 1), "F": (3.2, -1)}
nx.draw_networkx(H, posH, ax=ax, node_color=[BLEU] * 3 + [ROUGE] * 3, node_size=700,
                 font_color="white", edge_color="#888", width=2)
nx.draw_networkx_edges(H, posH, edgelist=[("C", "D")], ax=ax, style="dashed", width=2.5, edge_color="#333")
ax.set_title("Deux triangles reliés par un pont"); ax.axis("off")
plt.tight_layout(); plt.savefig("fig0c_deux_triangles.png", dpi=150); plt.close()

# Louvain à la main sur H : gain de déplacer A dans la communauté de B (départ : singletons)
mm = H.number_of_edges()
def dQ(i, C, comm):
    k_in = sum(1 for j in H[i] if j in C)
    sig = sum(H.degree(j) for j in C)
    return k_in / mm - sig * H.degree(i) / (2 * mm ** 2)
print("dQ(A->{B}) =", dQ("A", {"B"}, None), "  dQ(C->{A,B}) =", dQ("C", {"A", "B"}, None),
      "  dQ(D->{A,B,C}) =", dQ("D", {"A", "B", "C"}, None), " dQ(D->{E,F})=", dQ("D", {"E", "F"}, None))

# ---------------------------------------------------------------
# EXEMPLES SUPPLÉMENTAIRES
# ---------------------------------------------------------------
# Paradoxe de l'amitié
def paradoxe(g):
    d = dict(g.degree())
    moy = np.mean(list(d.values()))
    moy_amis = np.mean([np.mean([d[u] for u in g[v]]) for v in g if d[v] > 0])
    part = np.mean([np.mean([d[u] for u in g[v]]) > d[v] for v in g if d[v] > 0])
    return moy, moy_amis, part
for nom, g in [("Classe", classe), ("Karate", nx.karate_club_graph()),
               ("Miserables", nx.les_miserables_graph()),
               ("BA 10000", nx.barabasi_albert_graph(10000, 3, seed=42)),
               ("ER 10000", nx.fast_gnp_random_graph(10000, 6 / 9999, seed=42))]:
    print("paradoxe", nom, paradoxe(g))

# Familles florentines (Padgett) : mariages au XVe siècle
F = nx.florentine_families_graph()
bc = nx.betweenness_centrality(F)
dF = dict(F.degree())
print("Florence n,m:", F.number_of_nodes(), F.number_of_edges())
print("Florence degres:", sorted(dF.items(), key=lambda x: -x[1])[:5])
print("Florence betweenness:", [(v, round(b, 3)) for v, b in sorted(bc.items(), key=lambda x: -x[1])[:5]])
Fm = F.copy(); Fm.remove_node("Medici")
print("sans Medici: composantes =", [sorted(c) for c in nx.connected_components(Fm)])
cF = nx.community.louvain_communities(F, seed=42)
print("Florence Louvain:", [sorted(c) for c in cF], nx.community.modularity(F, cF))

fig, ax = plt.subplots(figsize=(8, 6))
posF = nx.spring_layout(F, seed=11)
lab = {v: i for i, c in enumerate(cF) for v in c}
pal = [BLEU, ROUGE, VERT, ORANGE, "#8e44ad"]
nx.draw_networkx(F, posF, ax=ax, node_color=[pal[lab[v]] for v in F],
                 node_size=[300 + 6000 * bc[v] for v in F], font_size=8, edge_color="#999")
ax.set_title("Familles florentines (mariages, XVe s.) — taille ∝ intermédiarité, couleur = Louvain")
ax.axis("off"); plt.tight_layout(); plt.savefig("fig6_florence.png", dpi=150); plt.close()
