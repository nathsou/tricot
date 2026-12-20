# Maille après maille

Un livre animé, en français, sur l'histoire et le fonctionnement des machines à tricoter. Cadeau de Noël 2026.

Site 100 % statique : HTML, CSS et JavaScript, sans aucune dépendance ni police externe.
Il suffit d'ouvrir `index.html` dans un navigateur, ou de publier le dossier tel quel
(GitHub Pages : *Settings → Pages → Deploy from a branch → main / root*).

## Les chapitres

| Fichier | Chapitre |
| --- | --- |
| `index.html` | Couverture, dédicace et sommaire |
| `maille.html` | 1. La maille |
| `lee.html` | 2. Le métier de William Lee |
| `clapet.html` | 3. L'aiguille à clapet |
| `chariot.html` | 4. Le chariot et ses cames |
| `cartes.html` | 5. Du trou à la maille (cartes perforées, pull, écharpe et bonnet de Lulu) |
| `points.html` | 6. Mailles chargées, glissées, ajourées |
| `fontures.html` | 7. Deux fontures |
| `frise.html` | 8. La frise du temps |
| `musee.html` | 9. Le musée de la maison |
| `machine3d.html` | 10. La machine en 3D (WebGL) |
| `atelier.html` | 11. L'atelier de motifs |
| `lexique.html` | 12. Petit lexique français-allemand |
| `sources.html` | 13. Sources |

Fichiers communs : `css/livre.css` (thème rouge), `js/livre.js` (navigation et outils de dessin),
`js/motifs.js` (les motifs relevés sur les tricots).

## Ajouter une machine au musée

1. Mettre la photo dans `img/`, par exemple `img/brother.jpg` (environ 1200 pixels de large suffisent).
2. Dans `musee.html`, copier un bloc de la liste `MACHINES` et l'adapter :
   - `inv`, `nom`, `sous` : le numéro d'inventaire, le nom, le fabricant ;
   - `fiche` : les lignes du cartel (`['Pays', 'Japon']`, …) ;
   - `texte` : le petit texte du cartel ;
   - `points` : les points cliquables, avec leur position en pourcentage
     (`x: 50, y: 30` = au milieu de la largeur, à 30 % de la hauteur), un titre et une explication.
3. Enlever une des vitrines vides (`'Inv. 003'`, …) un peu plus bas dans le même fichier.

## Ajouter un motif

Les motifs sont dans `js/motifs.js` : chaque ligne de texte est un rang, `#` une maille de couleur
de motif, `.` une maille de fond, sur 24 mailles de large au plus (la largeur d'une carte). Ils apparaissent dans le simulateur de cartes perforées du chapitre 5.
