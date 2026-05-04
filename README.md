# Data storytelling


## Lancer le projet

Le projet est un site **100 % statique** (HTML, CSS, JavaScript). Il n'y a rien à installer ni à compiler.  
Un serveur HTTP local est cependant nécessaire : les données CSV sont chargées dynamiquement via `fetch`, ce qui est bloqué par les navigateurs si vous ouvrez le fichier directement (`file://`).

Choisissez l'une des méthodes ci-dessous:

---

### Option 1 — Python (présent par défaut sur macOS et Linux)

```bash
# Python 3
cd Data_storytelling
python3 -m http.server 8080
```

```bash
# Python 2 (si python3 est absent)
python -m SimpleHTTPServer 8080
```

Ouvrez ensuite [http://localhost:8080](http://localhost:8080) dans votre navigateur.

---

### Option 2 — Node.js

Si Node.js est installé, utilisez le paquet `serve` (aucune configuration) :

```bash
npx serve Data_storytelling
```

L'URL locale s'affiche dans le terminal (généralement [http://localhost:3000](http://localhost:3000)).

---

### Option 3 — Extension VS Code

Si vous utilisez Visual Studio Code, installez l'extension **Live Server** (Ritwick Dey).  
Faites un clic droit sur `index.html` → **Open with Live Server**.  
Le navigateur s'ouvre automatiquement.

---

## Structure du projet

```
Data_storytelling/
├── index.html              # Point d'entrée
├── style.css
├── main.js                 # Initialisation générale
├── components/             # Composants réutilisables (D3, scrollama…)
│   ├── data-loader.js      # Chargement et mise en forme de tous les CSV
│   ├── meteo-carte.js      # Carte Seine + graphiques température
│   ├── line-chart.js
│   ├── reveal.js
│   ├── scrollama-controller.js
│   └── squares-bg.js
├── scenes/                 # Une scène = un bloc narratif
│   ├── scene1.js … scene7.js
│   └── scene-plongeon.js, scene-nageur.js, scene-phoque-trans.js…
├── data/                   # sources OFB, Météo-France
└── images/                 # photos, illustrations
```

## Dépendances

Toutes les bibliothèques sont chargées depuis un CDN — **aucune installation npm requise**.

| Bibliothèque | Version | Usage |
|---|---|---|
| [D3.js](https://d3js.org) | v7 | Visualisations et cartes |
| [Scrollama](https://github.com/russellsamora/scrollama) | latest | Déclenchement des animations au scroll |

Un accès internet est donc nécessaire au premier chargement (mise en cache ensuite par le navigateur).

---

## Compatibilité navigateurs

Testé sur Chrome, Firefox et Safari récents (2023+).  
L'utilisation de `canvas`, `SVG` et `fetch` exclut Internet Explorer.
