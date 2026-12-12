<a id="top"></a>

<h1 align="center">📘 Mathématiques des Gros Réseaux</h1>

<p align="center"><em>Théorie des graphes · Modèle de Barabási-Albert · Détection de communautés</em></p>

---

## 📑 Sommaire

**[1. Introduction](#s1)**
- [1.1 Définition des grands réseaux](#s1-1)
- [1.2 Applications aux réseaux sociaux](#s1-2)
- [1.3 Objectifs du projet](#s1-3)

**[2. Fondements mathématiques](#s2)**
- [2.1 Vocabulaire des graphes](#s2-1)
- [2.2 Loi de puissance](#s2-2)
- [2.3 Attachement préférentiel](#s2-3)

**[3. Le modèle de Barabási–Albert](#s3)**
- [3.1 Comment on construit le réseau](#s3-1)
- [3.2 Démonstration de la loi de puissance](#s3-2)

**[4. Détection de communautés](#s4)**
- [4.1 Définition d'une communauté](#s4-1)
- [4.2 Modularité de Newman](#s4-2)
- [4.3 Fonction objectif](#s4-3)
- [4.4 Algorithme de Louvain](#s4-4)
- [4.5 Exemple concret](#s4-5)

**[5. Comparaison des bibliothèques Python](#s5)**
- [5.1 NetworkX](#s5-1)
- [5.2 igraph](#s5-2)
- [5.3 graph-tool](#s5-3)
- [5.4 SNAP](#s5-4)
- [5.5 L'outil Gephi](#s5-5)

**[6. Expérimentations](#s6)**
- [6.1 Génération d'un réseau de Barabási-Albert (BA)](#s6-1)
- [6.2 Analyse de la distribution des degrés](#s6-2)
- [6.3 Étude du réseau Karate Club](#s6-3)
- [6.4 Détection des communautés avec Louvain](#s6-4)

**[7. Résultats et discussion](#s7)**
- [7.1 Analyse des graphiques](#s7-1)
- [7.2 Interprétation des résultats](#s7-2)
- [7.3 Limites des méthodes](#s7-3)

**[8. Conclusion](#s8)**

**[9. Bibliographie](#s9)**

---

<a id="s1"></a>
## 1. Introduction

<a id="s1-1"></a>
### 1.1 Définition des grands réseaux

Un réseau est un ensemble d'éléments reliés entre eux. En mathématiques, il est généralement représenté par un graphe :

\[
G=(V,E)
\]

où :

- \(V\) représente l'ensemble des sommets (ou nœuds) ;
- \(E\) représente l'ensemble des arêtes (ou liens) reliant ces sommets.

Un grand réseau est un réseau qui contient un nombre important de sommets et de connexions. Sa taille peut atteindre plusieurs milliers, millions, voire milliards de sommets.

Contrairement aux petits graphes, les grands réseaux présentent des structures complexes. Ils peuvent contenir des sommets très connectés, des groupes de sommets fortement liés entre eux et des chemins reliant différentes parties du réseau.

L'étude mathématique de ces réseaux permet de comprendre leur organisation, leur évolution et les relations entre leurs différents éléments.

<a id="s1-2"></a>
### 1.2 Applications aux réseaux sociaux

Les réseaux sociaux constituent un exemple concret de grands réseaux.

Dans ce type de réseau :

- Chaque utilisateur est représenté par un sommet.
- Une relation entre deux utilisateurs est représentée par une arête.
- Le nombre de relations d'un utilisateur correspond à son degré.

Par exemple, sur une plateforme comme Facebook, deux utilisateurs peuvent être reliés s'ils sont amis. Sur un réseau comme X, une arête peut représenter une relation d'abonnement.

L'analyse de ces réseaux permet notamment de :

- Identifier les utilisateurs les plus influents ou les plus connectés.
- Comprendre comment les informations et les publications se propagent.
- Détecter des groupes d'utilisateurs partageant des intérêts communs.
- Étudier les relations entre différentes communautés.
- Analyser la structure et l'évolution du réseau.

Ces applications ne se limitent pas aux réseaux sociaux. Les mêmes méthodes peuvent également être utilisées dans les réseaux informatiques, les réseaux biologiques ou les réseaux de transport.

<a id="s1-3"></a>
### 1.3 Objectifs du projet

L'objectif principal de ce projet est d'étudier les propriétés mathématiques des grands réseaux et de comprendre comment les modéliser et les analyser à l'aide d'outils informatiques.

Plus précisément, notre travail s'organise autour de plusieurs objectifs :

1. **Comprendre les fondements mathématiques des réseaux :** présenter la théorie des graphes, les sommets, les arêtes, les degrés et la distribution des connexions.

2. **Étudier le modèle de Barabási-Albert :** comprendre comment un réseau peut se développer grâce au mécanisme d'attachement préférentiel et pourquoi ce modèle produit une distribution des degrés en loi de puissance.

3. **Comprendre la détection de communautés :** étudier la modularité de Newman et expliquer comment l'algorithme de Louvain permet d'identifier des groupes de sommets fortement connectés.

4. **Utiliser des outils informatiques :** comparer plusieurs bibliothèques Python adaptées à la manipulation et à l'analyse des graphes.

5. **Réaliser des expérimentations :** générer des réseaux artificiels, analyser leurs propriétés et appliquer les méthodes étudiées à un réseau réel.

À travers ces différentes étapes, nous cherchons à faire le lien entre les notions mathématiques et leur application pratique à l'analyse des grands réseaux.


---

<a id="s2"></a>
## 2 Fondements mathématiques
<a id="s2-1"></a>
### 2.1 Vocabulaire des graphes

- **n** : nombre de sommets ; **m** : nombre d'arêtes.
- Le **degré** kᵢ d'un sommet i est le nombre d'arêtes qui y touchent (son nombre d'amis).
- **Formule des poignées de mains** : si on additionne tous les degrés, chaque arête est comptée deux fois (une fois par extrémité), donc

  **Σᵢ kᵢ = 2m**

  Le degré moyen est donc ⟨k⟩ = 2m/n.
- La **distribution des degrés** P(k) est la proportion de sommets qui ont exactement k amis.
  
<a id="s2-2"></a>
### 2.2 Loi de puissance

Une grandeur suit une **loi de puissance** si P(k) est proportionnel à k⁻ᵞ (γ est un nombre positif, l'exposant). Comparons avec la taille des personnes : presque tout le monde mesure entre 1,5 m et 2 m, aucune personne ne mesure 20 m. Pour les degrés d'un réseau social, c'est tout l'inverse : une personne peut avoir 1 000 fois plus d'amis que la moyenne.

**Astuce pour la reconnaître** : si P(k) = C·k⁻ᵞ alors ln P(k) = ln C − γ·ln k. Sur un graphique avec des axes logarithmiques (« log–log »), on obtient donc une **droite de pente −γ**.

**Exemple concret de notre simulation** : pour un graphe aléatoire « classique » (Erdős–Rényi) avec 6 amis en moyenne, le plus gros degré observé est 18 ; dans un graphe de type Barabási–Albert avec le même degré moyen, il dépasse 1 000.

<a id="s2-3"></a>
### 2.3 Attachement préférentiel

Quand vous arrivez sur un réseau social, vous suivez plutôt les comptes déjà très suivis : ils sont plus visibles. Plus un compte est populaire, plus il a de chances de le devenir encore plus : « le riche s'enrichit ». C'est l'**attachement préférentiel**.

---

<a id="s3"></a>
## 3. Modèle de Barabási-Albert

<a id="s3-1"></a>
### 3.1 Comment on construit le réseau

On part d'un petit graphe de départ. Ensuite, on répète t = 1, 2, 3, … :

1. **Croissance** : un nouveau sommet arrive.
2. **Attachement préférentiel** : il crée m arêtes vers des sommets déjà présents. Chaque arête choisit le sommet i avec la probabilité

   **Π(i) = kᵢ / Σⱼ kⱼ = kᵢ / (2mt)**

(Au temps t, il y a environ t sommets et mt arêtes, donc la somme des degrés vaut environ 2mt d'après la formule des poignées de mains.)

**Astuce d'implémentation.** On tient une liste où chaque sommet apparaît autant de fois que son degré. Tirer un élément au hasard dans cette liste revient exactement à choisir i avec la probabilité kᵢ / Σⱼ kⱼ. Un sommet de degré 10 est donc 10 fois plus susceptible d'être tiré qu'un sommet de degré 1.

<a id="s3-2"></a>
### 3.2 Démonstration de la loi de puissance

**Objectif** : montrer que, dans ce modèle, P(k) est proportionnel à 1/k³. On procède en trois étapes (c'est l'argument de l'article original, dit « du champ moyen » : on raisonne sur des valeurs moyennes).

**Étape 1 : comment grandit le degré d'un sommet.** Soit i un sommet arrivé au temps tᵢ (il a alors m arêtes : kᵢ(tᵢ) = m). À chaque pas de temps, m nouvelles arêtes sont créées et chacune choisit i avec la probabilité kᵢ/(2mt). Le degré de i augmente donc en moyenne de

m × kᵢ/(2mt) = kᵢ/(2t)

par pas de temps. En termes de vitesse de croissance :

**dkᵢ/dt = kᵢ / (2t)**

**Étape 2 : résoudre.** Je vous donne la solution et on la vérifie en dérivant :

**kᵢ(t) = m·√(t/tᵢ)**  (1)

*Vérification.* On écrit kᵢ(t) = (m/√tᵢ)·t^(1/2). En dérivant :

dkᵢ/dt = (m/√tᵢ)·(1/2)·t^(−1/2) = (1/(2t))·(m·√t/√tᵢ) = kᵢ/(2t) ✓

Et pour t = tᵢ on trouve bien kᵢ = m ✓.

*Interprétation* : tous les sommets grandissent comme √t, mais ceux qui sont arrivés tôt (tᵢ petit) ont une avance énorme. C'est le « premier arrivé, premier servi » : un compte ancien a plus de chances d'être un hub.

**Étape 3 : en déduire la distribution des degrés.** À un instant t fixé, quelle proportion de sommets a un degré supérieur à k ? D'après (1),

kᵢ(t) > k ⇔ m·√(t/tᵢ) > k ⇔ tᵢ < m²t/k²

Les dates d'arrivée tᵢ sont régulièrement réparties entre 1 et t (un sommet par pas de temps) : la proportion de sommets arrivés avant la date x est x/t. Donc

proportion des sommets de degré > k = (m²t/k²)/t = **m²/k²**

Il reste à passer de « proportion au-dessus de k » à « proportion exactement égale à k » : P(k) est la perte de cette quantité quand on avance d'un cran, soit (au signe près) sa dérivée par rapport à k :

**P(k) = | d/dk (m²/k²) | = 2m²/k³**  (k ≥ m)  (2)

C'est bien une loi de puissance avec γ = 3.

> **À retenir.** Le modèle de Barabási–Albert donne P(k) ≈ 2m²/k³ : exposant γ = 3, quel que soit m. Les deux ingrédients (croissance + attachement préférentiel) sont indispensables : sans l'attachement préférentiel (choix au hasard), il n'y a pas de hubs ; sans croissance, on n'obtient pas de loi stable.

**Une formule plus précise (admise).** Un calcul plus fin (équation maîtresse, voir le dossier détaillé) donne la formule exacte

**pₖ = 2m(m+1) / (k(k+1)(k+2))**

qui se comporte comme 2m(m+1)/k³ pour k grand. C'est celle que nous utilisons pour comparer avec la simulation.

**Le plus gros hub.** Il y a environ un sommet sur N de degré supérieur à k_max ; avec la proportion m²/k² ci-dessus on obtient m²/k_max² ≈ 1/N, donc k_max ≈ m·√N. Pour N = 10⁵ et m = 3 : k_max ≈ 949.

**Limites de la démonstration.** C'est un raisonnement « en moyenne » : on a remplacé le degré aléatoire par sa valeur moyenne, et on a négligé le cas où deux arêtes d'un même sommet visent la même cible. Une preuve complète existe (Bollobás et al., 2001) mais elle est plus technique.

---

<a id="s4"></a>
## 4. Détection de communautés

<a id="s4-1"></a>
### 4.1 Définition d'une communauté

Dans un grand réseau, une communauté est un groupe de sommets qui sont fortement connectés entre eux, mais qui possèdent relativement peu de connexions avec les sommets appartenant aux autres groupes.

Par exemple, dans un réseau social, une communauté peut représenter un groupe d'amis, des personnes partageant les mêmes centres d'intérêt ou des utilisateurs appartenant au même environnement professionnel.

La détection de communautés consiste donc à diviser un réseau en plusieurs groupes de sommets afin de mettre en évidence sa structure interne.

Une bonne partition doit généralement respecter deux propriétés :

- Les sommets d'une même communauté doivent avoir de nombreuses connexions entre eux.
- Les connexions entre différentes communautés doivent être relativement moins nombreuses.

Il est important de noter qu'une communauté n'est pas nécessairement isolée des autres. Elle peut posséder des connexions avec plusieurs groupes voisins, mais ses connexions internes restent généralement plus importantes.

<a id="s4-2"></a>
### 4.2 Modularité de Newman

Pour évaluer la qualité d'une division d'un réseau en communautés, on utilise notamment la modularité de Newman, notée \(Q\).

La modularité mesure si les sommets d'une même communauté sont davantage connectés entre eux que ce que l'on pourrait attendre dans un réseau aléatoire de référence conservant les degrés des sommets.

Sa formule est :

\[
Q=\frac{1}{2M}\sum_{i,j}
\left(A_{ij}-\frac{k_i k_j}{2M}\right)
\delta(c_i,c_j)
\]

Où :

- \(M\) représente le nombre total d'arêtes du réseau.
- \(A_{ij}\) est un élément de la matrice d'adjacence : il vaut 1 si les sommets \(i\) et \(j\) sont reliés, et 0 sinon.
- \(k_i\) et \(k_j\) représentent les degrés des sommets \(i\) et \(j\).
- \(c_i\) et \(c_j\) indiquent les communautés auxquelles appartiennent les sommets.
- \(\delta(c_i,c_j)\) vaut 1 si les deux sommets appartiennent à la même communauté, et 0 dans le cas contraire.

Le terme :

\[
\frac{k_i k_j}{2M}
\]

représente le nombre attendu de connexions entre deux sommets dans un modèle de réseau aléatoire de référence.

La modularité compare donc le nombre réel de connexions internes aux communautés avec le nombre de connexions attendu dans ce modèle de référence.

**Interprétation de la modularité :**

- Une valeur élevée de \(Q\) indique généralement une structure communautaire bien marquée.
- Une valeur proche de 0 indique que la partition ne présente pas une structure communautaire beaucoup plus forte que celle attendue dans le modèle de référence.
- Une valeur négative indique que les connexions internes sont moins nombreuses que prévu.

En pratique, la modularité est souvent utilisée pour comparer différentes partitions d'un même réseau.

<a id="s4-3"></a>
### 4.3 Fonction objectif

La détection de communautés peut être considérée comme un problème d'optimisation.

L'objectif est de trouver une partition du réseau qui maximise la modularité de Newman.

La fonction objectif s'écrit :

\[
\boxed{\max Q}
\]

Cela signifie que l'algorithme cherche à répartir les sommets en communautés de manière à maximiser la différence entre les connexions internes observées et celles attendues dans un réseau aléatoire de référence.

Cependant, trouver la partition qui maximise exactement la modularité est un problème difficile pour les grands réseaux, car le nombre de partitions possibles augmente très rapidement avec le nombre de sommets.

Il est donc nécessaire d'utiliser des algorithmes d'optimisation efficaces.

L'algorithme de Louvain est une méthode heuristique qui permet de trouver rapidement une partition présentant une modularité élevée, même sur des réseaux de grande taille.

Il ne garantit pas nécessairement de trouver la solution mathématiquement optimale, mais il fournit généralement de bons résultats en pratique.

<a id="s4-4"></a>
### 4.4 Algorithme de Louvain

L'algorithme de Louvain est une méthode de détection de communautés proposée par Vincent Blondel et ses collaborateurs en 2008.

Son objectif est d'optimiser la modularité d'un réseau de manière rapide et efficace. Il est particulièrement adapté aux grands réseaux, car il réduit progressivement leur complexité.

L'algorithme fonctionne principalement en deux phases, qui sont répétées jusqu'à ce que l'amélioration de la modularité devienne négligeable.

**Phase 1 : Optimisation locale**

Au début, chaque sommet constitue sa propre communauté.

L'algorithme examine ensuite les sommets les uns après les autres et essaie de déplacer chaque sommet vers la communauté de l'un de ses voisins.

Pour chaque déplacement, il calcule la variation de modularité :

\[
\Delta Q = Q_{\text{après}}-Q_{\text{avant}}
\]

Si le déplacement entraîne une augmentation de la modularité, il est accepté. Dans le cas contraire, le sommet conserve son ancienne communauté.

Ce processus est répété jusqu'à ce qu'aucun déplacement local ne permette d'améliorer davantage la modularité.

**Phase 2 : Agrégation du réseau**

Une fois la première phase terminée, chaque communauté est remplacée par un seul sommet, appelé super-sommet.

Les connexions entre deux communautés deviennent des arêtes entre les super-sommets correspondants.

Les connexions internes à une communauté sont représentées par des boucles sur son super-sommet.

Le réseau obtenu est donc plus petit et plus simple que le réseau initial.

L'algorithme recommence ensuite la première phase sur ce nouveau réseau.

**Répétition du processus**

Les deux phases sont répétées jusqu'à ce que la modularité ne puisse plus être améliorée de manière significative.

À la fin, chaque sommet du réseau initial possède une appartenance à une communauté détectée par l'algorithme.

**Principaux avantages de Louvain :**

- Il est rapide et efficace sur les grands réseaux.
- Il ne nécessite pas de connaître à l'avance le nombre de communautés.
- Il permet d'identifier automatiquement des structures communautaires.
- Il optimise directement la modularité de Newman.

Cependant, Louvain présente également certaines limites. Il ne garantit pas de trouver la partition optimale et ses résultats peuvent varier selon l'ordre dans lequel les sommets sont examinés. De plus, la modularité possède une limite de résolution qui peut empêcher la détection de certaines petites communautés.

<a id="s4-5"></a>
### 4.5 Exemple concret

Pour illustrer la détection de communautés, nous pouvons utiliser le réseau social du club de karaté de Zachary, connu sous le nom de *Zachary's Karate Club*.

Ce réseau est un exemple classique en théorie des graphes et en analyse des réseaux sociaux.

Il représente les relations sociales entre les membres d'un club de karaté universitaire observées par Wayne Zachary dans les années 1970.

Le réseau contient :

- **34 sommets :** chaque sommet représente un membre du club.
- **78 arêtes :** chaque arête représente une relation entre deux membres.

À la suite d'un conflit entre deux personnes responsables du club, le groupe s'est finalement divisé en deux camps distincts, associés respectivement à l'instructeur Mr. Hi et à l'administrateur Officer.

Ce réseau est particulièrement intéressant, car il permet de comparer les communautés détectées par un algorithme avec une division historique réellement observée.

En appliquant l'algorithme de Louvain, nous pouvons identifier automatiquement des groupes de membres fortement connectés entre eux.

Nous pouvons ensuite comparer les communautés obtenues avec les deux groupes historiques.

Cette expérience permet de vérifier si la structure mathématique du réseau reflète effectivement les relations sociales observées.

Il faut toutefois distinguer les communautés calculées par Louvain des deux groupes historiques : l'algorithme ne connaît pas à l'avance cette division et ne garantit pas de retrouver exactement les deux camps.

Les résultats numériques, notamment le nombre de communautés détectées et la valeur de modularité obtenue, seront présentés dans la partie expérimentale du projet.


---

<a id="s5"></a>
## 5. Comparaison des bibliothèques Python
| Outil | Points forts | Points faibles |
|---|---|---|
| NetworkX | Très facile à lire et à apprendre ; énormément d'algorithmes ; jeux de données intégrés ; Louvain inclus | Lent sur les grands graphes (écrit en Python) |
| igraph | Rapide (cœur en C) ; Louvain et Leiden ; générateur BA intégré | Syntaxe un peu moins naturelle |
| graph-tool | Très rapide (C++), nombreux outils statistiques | Installation difficile |
| SNAP | Fait pour de très gros graphes ; site avec de nombreux jeux de données | Moins agréable à utiliser en Python |
| scikit-network | Très rapide pour le clustering (matrices creuses) | Moins d'outils généraux |
| Gephi | Logiciel avec interface pour voir le graphe (visualisation interactive) | Pas du Python, moins automatisable |

*Tab. 1 : Comparatif qualitatif (graph-tool, SNAP et Gephi : d'après leur documentation, non testés ici).*

Nous avons mesuré les temps de quatre bibliothèques installables avec pip, sur un graphe BA de 20 000 sommets (génération : 200 000 sommets). Les temps dépendent de l'ordinateur, mais l'ordre de grandeur des écarts est fiable.

| Tâche | Temps (s) | Modularité Q |
|---|---:|---:|
| Génération BA : NetworkX | 1,75 | – |
| Génération BA : igraph | 0,19 | – |
| Louvain : python-louvain | 14,6 | 0,382 |
| Louvain : NetworkX | 8,2 | 0,382 |
| Louvain : igraph | 1,2 | 0,381 |
| Louvain : scikit-network | 0,21 | 0,384 |
| Leiden : igraph | 0,07 | 0,408 |

*Tab. 2 : Temps mesurés (une seule exécution).*

**Conclusion :** les résultats de Louvain sont presque identiques d'une bibliothèque à l'autre, mais le temps varie d'un facteur supérieur à 50. Leiden (une version améliorée de Louvain) fait même mieux en qualité. Conseil : NetworkX pour apprendre, igraph ou scikit-network pour les gros graphes, Gephi pour dessiner.

<a id="s6"></a>
## 6. Expérimentations

<a id="s6-1"></a>
### 6.1 Comprendre pas à pas

![La classe](/6.%20Experimentations/experimentations_reseaux/fig0a_classe.png)

*Figure A - Le réseau d'amitiés et le nombre d'amis de chaque élève*

- Un élève est un **sommet**, une amitié est une **arête**, le nombre d'amis est le **degré**.
- **Règle des poignées de main** : il y a 10 traits et la somme des degrés vaut 20. Chaque amitié est comptée deux fois, donc *somme des degrés = 2 × nombre d'arêtes*.
- **Moyenne ou médiane ?** Prenons 10 personnes, dont 9 ont entre 45 et 210 contacts et une célébrité en a 1 000 000. La moyenne est de 100 096 contacts, la médiane de 107,5.\
Dans un réseau, quelques "stars" rendent la moyenne trompeuse.

<a id="s6-2"></a>
### 6.2 Probabilités et logarithmes

**L'attachement préférentiel est un tirage au sort.** Chaque élève (sommet) reçoit autant de tickets que son degré, et chaque nouvel arrivant tire un ticket pour choisir à qui se relier. On part d'un triangle A, B, C :

| Arrivée | Degrés avant | Probabilité de choisir A | Tirage |
|---|---|---|---|
| D | A=2, B=2, C=2 | 2/6 = **1/3** | A |
| E | A=3, B=2, C=2, D=1 | **3/8** | A |
| F | A=4, B=2, C=2, D=1, E=1 | **2/5** | D |

Chaque lien gagné augmente les chances d'en gagner un autre : c'est l'effet boule de neige.

**Puissance contre exponentielle.** On compare deux façons de décroître : à k = 50, 2⁻ᵏ ≈ 10⁻¹⁵ alors que k⁻³ = 8·10⁻⁶. 
On a donc la loi de puissance qui décroît beaucoup plus lentement : elle a une **queue lourde**, et c'est ce qui permet l'existence de hubs.

**Le logarithme transforme une puissance en droite.** Si P(k) = C·k⁻³, alors ln P(k) = ln C − 3 ln k : en échelle **log-log**, on obtient une droite de pente −3.

![Puissance vs exponentielle](/6.%20Experimentations/experimentations_reseaux/fig0b_puissance_vs_expo.png)

*Figure B - Les deux lois se ressemblent en échelle normale mais se séparent nettement en log-log*

<a id="s6-3"></a>
### 6.3 Rassemblement des groupes

On va regarder le réseau **se ranger tout seul**.
Règle physique simple : chaque arête est un **ressort** qui rapproche ses deux sommets, et tous les sommets se **repoussent** comme des aimants.

On jette les 34 membres au hasard :

![ite1hasard](/6.%20Experimentations/experimentations_reseaux/ite1hasard.png)

*Figure C - Répartition en hasard des groupes (une seule itération)*

![ite40hasard](/6.%20Experimentations/experimentations_reseaux/ite40hasard.png)

*Figure D - Répétition du rangement*

![iteFinale4groups](/6.%20Experimentations/experimentations_reseaux/iteFinale4groups.png)

*Figure E - Comparaison de la réalite avec Louvain*

On voit deux groupes dans la réalité, le groupe de Monsieur 0 et le groupe de Monsieur 33 (qui sont les deux représentants)

Mais pour Louvain, en prenant en compte l'impact des relations on retrouve 4 groupes : les 2 groupes "radicaux" de Monsieur 0 et 33 puis deux autres groupes plus partagés ou même externe au problème.

<a id="s6-4"></a>
### 6.4 Intérêt de Louvain

![Deux triangles](/6.%20Experimentations/experimentations_reseaux/fig0c_deux_triangles.png)

*Figure F - Deux triangles reliés par un pont (m = 7 arêtes)*

**Modularité.** Pour chaque communauté c, on note L_c son nombre d'arêtes internes et d_c la somme des degrés de ses sommets :

$$
Q = \sum_{c}\left[\frac{L_c}{m} - \left(\frac{d_c}{2m}\right)^2\right]
$$

Maintenant l'avantage de Louvain est dans la possibilité d'affiner un réseau :

![iteFinale2groups](/6.%20Experimentations/experimentations_reseaux/iteFinale2groups.png)

*Figure G - Un groupe plus "gros", un groupe plus "précis"*

---

<a id="s7"></a>
## 7. Résultats et discussion

**Ce qui marche.** La simulation confirme la théorie : loi de puissance en $1/k^3$, croissance des degrés en $\sqrt{t}$, plus gros hub de l'ordre de $m\sqrt{N}$ (1 164 observé pour 949 prédit), exposant estimé ≈ 2,9 avec une bonne méthode.

**Attention aux pièges.**

- **Estimer γ :** une simple droite sur l'histogramme donne un résultat faux (2,06 au lieu de 3).
- **Un bon score Q ne prouve pas qu'il y a des communautés.** Sur un graphe BA de 5 000 sommets, qui n'a aucune communauté voulue, Louvain trouve 25 communautés avec Q = 0,385 : au-dessus du seuil habituel de 0,3 ! Il faut toujours se demander ce que « au hasard » veut dire.
- **Optimum ≠ vérité :** sur Zachary, maximiser Q ne retrouve pas exactement la scission réelle.
- **Variabilité :** Louvain donne 3 ou 4 communautés selon la graine ; on le relance plusieurs fois.
- **Petites communautés** fusionnées dans les grands graphes (limite de résolution).

**Limites de notre travail.** Nos réseaux réels sont petits (34 et 77 sommets). Nous n'avons pas pu tester un grand réseau social public (par exemple les données Facebook du site SNAP) ; ce serait la suite logique. Les temps sont mesurés une seule fois, et la démonstration est un raisonnement « en moyenne ».

**Limites du modèle BA.** Il impose toujours γ = 3 alors que beaucoup de réseaux réels ont un exposant entre 2 et 3 ; il ne crée aucune communauté ; et il produit peu de « triangles » (les amis de mes amis sont rarement mes amis), contrairement aux vrais réseaux sociaux. Par ailleurs, des chercheurs (Broido & Clauset, 2019) ont montré que peu de réseaux réels suivent strictement une loi de puissance.

---

<a id="s8"></a>
## 8. Conclusion

Au cours de ce projet, nous avons étudié les propriétés mathématiques des grands réseaux, en particulier leur structure, leur évolution et la manière dont ils peuvent être analysés à l'aide d'outils informatiques.

L'étude du modèle de Barabási-Albert nous a permis de comprendre comment la croissance d'un réseau et le mécanisme d'attachement préférentiel peuvent produire une distribution des degrés suivant une loi de puissance. Nos expérimentations ont confirmé les principales propriétés théoriques du modèle, notamment la présence de hubs et un exposant proche de 3.

Nous avons également étudié la détection de communautés à travers la modularité de Newman et l'algorithme de Louvain. Les expériences réalisées sur le réseau Karate Club ont montré que ces méthodes permettent d'identifier des groupes de sommets fortement connectés. Cependant, les résultats ne correspondent pas toujours exactement à la réalité, ce qui montre l'importance de prendre en compte les limites des algorithmes.

Enfin, la comparaison des différentes bibliothèques nous a permis de constater que le choix de l'outil informatique peut avoir un impact important sur les performances, même lorsque les résultats obtenus sont similaires.

Pour conclure, ce projet nous a permis de mieux comprendre les mécanismes qui organisent les grands réseaux et de mettre en pratique plusieurs notions mathématiques. Il montre également que l'analyse des réseaux nécessite de combiner les modèles théoriques, les expérimentations et une interprétation critique des résultats.


---

<a id="s9"></a>
## 9. Bibliographie

1. Barabási, A.-L. et Albert, R. (1999). *Emergence of Scaling in Random Networks*. Science, 286(5439), 509–512.

2. Newman, M. E. J. (2006). *Modularity and Community Structure in Networks*. Proceedings of the National Academy of Sciences, 103(23), 8577–8582.

3. Blondel, V. D., Guillaume, J.-L., Lambiotte, R. et Lefebvre, E. (2008). *Fast unfolding of communities in large networks*. Journal of Statistical Mechanics: Theory and Experiment.

4. Zachary, W. W. (1977). *An Information Flow Model for Conflict and Fission in Small Groups*. Journal of Anthropological Research, 33(4), 452–473.

5. NetworkX Documentation : https://networkx.org/documentation/stable/

6. igraph Documentation : https://igraph.org/python/

7. scikit-network Documentation : https://scikit-network.readthedocs.io/

8. Gephi Documentation : https://docs.gephi.org/

