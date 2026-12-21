# Maille après maille

Un livre animé, en français, sur l'histoire et le fonctionnement des machines à tricoter. Cadeau de Noël 2026.

Site 100 % statique : HTML, CSS et JavaScript, sans aucune dépendance ni police externe.
Il suffit d'ouvrir `index.html` dans un navigateur, ou de publier le dossier tel quel
(GitHub Pages : *Settings → Pages → Deploy from a branch → main / root*).

## Les chapitres

La liste, l'ordre et les parties sont dans `js/livre.js` (`PARTIES`) : le sommaire, les numéros
de chapitre et la navigation s'en déduisent.

| Partie | Fichiers |
| --- | --- |
| Couverture | `index.html` |
| I. L'histoire | `maille.html`, `lee.html`, `clapet.html`, `maisons.html` |
| II. La mécanique | `chariot.html`, `points.html`, `fontures.html`, `cartes.html`, `machine3d.html` |
| III. Les tricots de la maison | `tricots.html` |
| IV. À l'ouvrage | `ouvrage.html`, `entretien.html`, `atelier.html` |
| Annexes | `frise.html`, `sources.html` |

Fichiers communs : `css/livre.css` (thème rouge), `js/livre.js` (navigation et outils de dessin),
`js/motifs.js` (les motifs relevés sur les tricots), `js/tissu.js` (la couverture tricotée, en WebGL),
`js/lettres.js` et `css/maille.woff2` (l'alphabet en mailles, dessiné dans `outils/police.py`),
`js/fil3d.js` (les tricots en 3D), `outils/maille-sim.js` (la simulation du fil, qui produit `js/cycle-clapet.js` et `js/cycle-bec.js`).

## Ajouter une machine à la visite guidée

1. Mettre la photo dans `img/`, par exemple `img/brother.jpg` (environ 1200 pixels de large suffisent).
2. Dans `maisons.html`, copier un bloc de la liste `MACHINES` et l'adapter :
   - `inv`, `nom`, `sous` : l'étiquette, le nom, le fabricant ;
   - `fiche` : les lignes du cartel (`['Pays', 'Japon']`, …) ;
   - `texte` : le petit texte du cartel ;
   - `points` : les points cliquables, avec leur position en pourcentage
     (`x: 50, y: 30` = au milieu de la largeur, à 30 % de la hauteur), un titre et une explication.

## Ajouter un motif

Les motifs sont dans `js/motifs.js` : chaque ligne de texte est un rang, `#` une maille de couleur
de motif, `.` une maille de fond, sur 24 mailles de large au plus (la largeur d'une carte). Ils apparaissent dans le simulateur de cartes perforées de `cartes.html`.
