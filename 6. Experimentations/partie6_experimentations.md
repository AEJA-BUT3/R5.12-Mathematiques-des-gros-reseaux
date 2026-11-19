# 6. Expérimentations

> **L'idée :** les parties précédentes ont fait des promesses mathématiques. Ici, on **vérifie sur ordinateur**.
> Chaque notion monte en trois niveaux : 🟢 intuition → 🟡 calcul → 🔴 mathématiques.
> Démo en direct : `partie6_demo.ipynb`

---

## 6.1 Fabriquer un réseau de Barabási-Albert (BA)

🟢 **Intuition.** Chaque nouvel arrivant se lie de préférence aux personnes **déjà populaires**. Plus on a d'amis, plus on en gagne : c'est l'effet boule de neige.

🟡 **Calcul.** C'est une loterie : chacun reçoit autant de tickets que d'amis.
Pour un triangle A, B, C avec A déjà relié à D, P(choisir A) = 3/8.

🔴 **Expérience.** On crée 10 000 sommets avec `nx.barabasi_albert_graph(10_000, 3)`, et on les compare à un réseau **au hasard** (Erdős-Rényi) qui a le même nombre de liens.

| | BA | Hasard |
|---|---|---|
| Moyenne d'amis | 6 | 6 |
| Médiane | 4 | 6 |
| **Maximum** | **374** | **18** |

✅ **À retenir :** à moyenne égale, BA crée des **hubs** (des « stars »).

---

## 6.2 La distribution des degrés

🟢 **Intuition.** Dans un réseau BA, la plupart des sommets ont **peu** d'amis, et quelques-uns en ont **énormément**.

🟡 **Calcul.** La théorie prédit P(k) ≈ C · k⁻³.
Avec un logarithme : ln P = ln C − 3 ln k. En **échelle log-log**, on doit donc voir une **droite de pente −3**.

🔴 **Expérience.**
- Les points de BA s'alignent sur une droite, alors que ceux du réseau au hasard s'effondrent.
- Pente estimée (maximum de vraisemblance) : **γ ≈ 2,84**, pour une valeur théorique de 3. L'écart vient de la taille finie du réseau.

✅ **À retenir :** la loi de puissance est **confirmée**.

---

## 6.3 Un vrai réseau : le club de karaté

🟢 **Intuition.** 34 membres et 78 amitiés. Après une dispute entre l'instructeur (0) et l'administrateur (33), le club s'est **coupé en deux**.

🟡 **Calcul.** Le **clustering** mesure si « mes amis sont amis entre eux » :

| | Karaté | BA |
|---|---|---|
| Clustering | **0,57** | **0,02** |

🔴 **Conclusion.** BA reproduit les hubs (0 et 33), mais **pas les groupes d'amis**. Il faut un autre outil pour les trouver : Louvain.

---

## 6.4 Trouver les groupes avec Louvain

🟢 **Intuition.** On regroupe les membres qui ont **beaucoup de liens entre eux**.

🟡 **Calcul.** La modularité Q compare les liens internes réels aux liens attendus au hasard. Plus Q est grand, meilleurs sont les groupes.

🔴 **Expérience.**
- Louvain trouve **4 groupes** (Q = 0,43). Ce sont des sous-groupes des deux camps réels.
- Avec une résolution de 0,5, il trouve **2 groupes** : la vraie scission, à **un seul membre près** (le sommet 8, ami avec les deux camps).
- *Bonus :* sur *Les Misérables*, Louvain retrouve 6 intrigues du roman sans l'avoir lu.

⚠️ **Piège :** sur le réseau BA, qui n'a **aucun** groupe, Louvain trouve quand même Q = 0,38. Une valeur de Q doit **toujours être comparée au hasard**.

---

## 🎬 Activité : le rassemblement des groupes (démo, 5 min)

**Objectif :** faire **voir** à la classe les groupes apparaître tout seuls.

**Principe :** chaque amitié est un **ressort** qui rapproche, et tous les sommets se **repoussent** comme des aimants.

| Étape | Je montre | Je demande à la classe |
|---|---|---|
| 1 | Les 34 membres jetés au hasard, en gris | « Voyez-vous des groupes ? » → non |
| 2 | Les ressorts agissent (animation) | « Que se passe-t-il ? » → deux paquets se forment |
| 3 | Couleurs de Louvain à côté de la vraie scission | « Trouvez le membre mal placé ! » → le 8 |
| 4 | Résolution 0,5 | « Combien de groupes maintenant ? » → 2, comme en vrai |
| 5 | Louvain sur BA | « Q = 0,38… alors, des groupes ? » → non, c'est un piège |

**Message final :** l'algorithme ne connaît **que les liens**, pas l'histoire du club, et il retrouve pourtant la réalité.

---

## Synthèse

| Question | Réponse |
|---|---|
| BA fait-il des hubs ? | ✅ max 374 contre 18 |
| Loi de puissance ? | ✅ γ ≈ 2,84 (théorie : 3) |
| BA = vrai réseau social ? | ⚠️ hubs oui, groupes non |
| Louvain retrouve les groupes ? | ✅ à 1 membre près |
| Précaution | Comparer Q au hasard, fixer la graine |
