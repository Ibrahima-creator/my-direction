# MY DIRECTION

Une application pour organiser ses journées sans se surcharger, autour de quatre évolutions : physique, mentale, spirituelle et émotionnelle.

**Voir l'application : https://ibrahima-creator.github.io/my-direction/**

L'application est **utilisable au quotidien**. Deux limites à connaître : les données restent dans le navigateur de chaque personne, et l'assistant est encore simulé.

## Travailler à trois

GitHub garde la version officielle. VS Code et Claude travaillent chacun sur une copie.

```
VS Code  <-->  GitHub  <-->  Claude
```

La règle, à chaque fois :

1. **Récupérer** la dernière version de GitHub (*pull*).
2. **Modifier** le code.
3. **Envoyer** le changement sur GitHub (*push*), avec une phrase qui dit ce qui a changé.

Quand un changement arrive sur GitHub, l'application en ligne se met à jour en quelques minutes. Un changement pas encore envoyé n'est visible que là où il a été fait. On évite de modifier le même fichier des deux côtés en même temps.

### La routine dans VS Code

Tout se passe dans **Source Control** (`Ctrl + Maj + G`).

1. **Avant de commencer** : `…` puis **Pull**.
2. **Pendant** : modifier, puis enregistrer avec `Ctrl + S`. Cliquer sur **Go Live**, en bas à droite, pour voir le résultat sur son ordinateur.
3. **Avant d'envoyer** : cliquer sur le fichier dans la liste. En rouge, ce qui part ; en vert, ce qui arrive.
4. **Pour envoyer** : écrire une phrase, **Commit**, puis **Sync Changes**.

**Une seule fois, pour avoir le bouton Go Live** : ouvrir **Extensions** (`Ctrl + Maj + X`), chercher `Live Server` (de Ritwick Dey, gratuite), puis **Install**. Un double-clic sur `index.html` ne suffit plus : le navigateur refuse alors de charger les fichiers du dossier `js`. L'adresse de Go Live garde ses propres données, séparées de celles de l'application en ligne.

Si le mot « conflict » (conflit) apparaît, on ne clique sur rien et on demande de l'aide.

## Où trouver quoi

| Fichier | Rôle |
| --- | --- |
| `index.html` | Le squelette de la page. |
| `css/base.css` | Les couleurs, les espaces et la police. À ouvrir en premier pour s'entraîner. |
| `css/` (les autres) | Les boutons, les écrans, les fenêtres, puis les réglages pour tablette et ordinateur. |
| `js/demarrage.js` | Le point de départ, avec un petit lexique. |
| `js/contenu/depart.js` | Les exemples et les textes de départ. |
| `js/contenu/articles.js` | Les 17 articles. |
| `js/noyau/` | Les données, les dates et l'affichage. |
| `js/composants/` | Les morceaux réutilisés : boutons, fenêtres, jauges, icônes. |
| `js/modules/` | Une partie de l'application par dossier (voir plus bas). |
| `police/` | La police Figtree et sa licence libre. |
| `sw.js` | Affiche les rappels et ouvre l'application quand on les touche. |
| `serveur/` | Le petit serveur qui envoie les rappels quand l'application est fermée. Il ne reçoit que des heures, jamais le nom des tâches. |
| `icones/` | L'icône de l'onglet et de l'écran d'accueil. |
| `manifest.webmanifest` | La fiche de l'application installée : son nom et ses icônes. |
| `tests/` | Les essais automatiques. Le site n'en a pas besoin. |
| `outils/` | Fabrique la version en un seul fichier et l'aperçu téléphone. Le site n'en a pas besoin. |

### Les modules

Chaque dossier de `js/modules/` contient jusqu'à trois sortes de fichiers : `regles.js` fait les calculs, `ecran.js` écrit ce qu'on voit, `actions.js` dit ce que font les boutons.

| Dossier | Ce qu'on y trouve |
| --- | --- |
| `bienvenue/` | L'accueil de départ, en cinq questions. |
| `journee/` | L'Accueil, la ligne du temps, le minuteur, le bilan du soir, le paysage et son marcheur (`paysage.js`). |
| `taches/` | La liste unique des tâches : ajouter, reporter, annuler, la fenêtre « Ajouter une tâche » (`ajout.js`), la fiche de chaque tâche (`fiche.js`) et les stickers (`stickers.js`). |
| `ecrire/` | « Mes rêves de l’année », en cinq étapes. |
| `direction/` | Les objectifs par durée, le calendrier du mois et la semaine de l'Accueil (`calendrier.js`). |
| `projets/` | Les projets, leurs phases et leurs étapes. Une étape est une vraie tâche, rangée avec les autres. |
| `habitudes/` | Les routines. |
| `apprendre/` | Les étapes, les articles et livres, les vidéos. |
| `progression/` | La progression de la semaine. |
| `assistant/` | L'assistant simulé. |
| `rappels/` | La cloche et les notifications. |
| `mes-donnees/` | Le profil, exporter, importer. |
| `recherche/` | La loupe. |

## Garder ses données en sécurité

Dans l'application : **Mon profil**, puis **Mes données**.

- **Exporter une copie** crée un fichier avec tout ce que tu as écrit. Il est lisible par quiconque l'ouvre : garde-le dans un endroit sûr.
- **Importer une copie** vérifie le fichier, montre ce qu'il contient, puis remplace les données de l'appareil.
- **Revenir à la copie automatique** : l'application en garde une juste avant un import, un retour aux exemples, un nouvel accueil de départ ou un changement de forme des données.

Les données portent un numéro de version (`version`). Quand leur forme change, `js/noyau/anciennes.js` les convertit à l'ouverture, après une copie automatique, et compte les tâches et les étapes de projet avant et après. S'il en manque une, rien n'est remplacé. Un fichier exporté par une version plus ancienne reste importable.

L'application peut être ouverte dans deux onglets : chacun reprend ce que l'autre vient de ranger.

## Les essais automatiques

GitHub les lance tout seul à chaque proposition de changement : une coche verte veut dire que tout marche. Pour les lancer sur son ordinateur, il faut [Node.js](https://nodejs.org) :

```
cd tests
npm install
npx playwright install chromium
npm test
```

`tests/regles/` essaie les règles sans navigateur. `tests/parcours/` utilise l'application comme une vraie personne, en taille téléphone et ordinateur, en clair et en sombre. Cela ne remplace pas un essai sur un vrai iPhone.

## Feuille de route

Mise à jour le 29 décembre 2026. **Les lots 1 à 5 sont en ligne.** Prochaine étape : les essais sur iPhone et avec cinq personnes, puis le lot 6. Le plan détaillé : https://claude.ai/artifact/JVBqfpP3amw8KAS15bUJZe

### Fait

- [x] Accueil de départ en cinq questions
- [x] Journée heure par heure, essentiel du jour et minuteur
- [x] Objectifs, agenda de la semaine et du mois, routines
- [x] Projets, avec ajout et suppression
- [x] Apprendre : étapes, articles et livres, trois chaînes YouTube
- [x] Code déposé sur GitHub
- [x] Prototype en ligne avec GitHub Pages
- [x] Code ouvert dans VS Code
- [x] Premier changement de Khalilou depuis VS Code : la phrase de l'Accueil
- [x] Icône de l'application : la montagne et le drapeau
- [x] Rappels à l'heure des tâches, quand l'application est ouverte
- [x] Petit serveur de rappels en ligne chez Cloudflare et relié à l'application
- [x] Premières notifications reçues par Khalilou
- [x] Audit complet de l'application
- [x] Une priorité cochée ne revient plus le lendemain, ses rappels s'arrêtent
- [x] Le minuteur marche aussi sur une tâche planifiée
- [x] Le graphique de la semaine ne montre que de vraies données
- [x] L'essentiel choisi dans le bilan du soir arrive bien le lendemain
- [x] Architecture et maquettes validées
- [x] Lot 1 : exporter et importer ses données, essais automatiques
- [x] Aller-retour réussi entre VS Code, GitHub et Claude
- [x] Lot 2 : code rangé en petits fichiers, deux onglets ouverts sans perte
- [x] Accueil simplifié : les tâches d'abord, puis le conseil du jour, puis « Besoin d'ajuster »
- [x] Une petite description pour chaque tâche
- [x] Objectifs du jour à l'année, avec découpage automatique d'un grand nombre
- [x] Bannière de l'Accueil : conseil du jour et phrase écrits sur le paysage, avec le petit marcheur
- [x] Semaine dans l'Accueil : toucher un jour pour le voir et y planifier ; marcheur qui avance, drapeau qui flotte
- [x] « Mes rêves de l'année » en haut des Objectifs
- [x] « Pourquoi c'est important pour toi ? » sur chaque tâche ; stickers : ✓ le rend heureux (avec des hachures), ✗ le met en colère pour rire (`js/modules/taches/stickers.js`, où changer les phrases)
- [x] Déplacer une tâche en la glissant, en liste simple ou par heure
- [x] « Liste simple » (sans les heures) en premier, puis « Par heure »
- [x] **Refonte visuelle Aurora Luxe** : nouvelle palette premium indigo-violet-cyan, verre Liquid Glass amélioré, design SaaS moderne
- [x] Objectifs par durée : de l'année au jour, une seule liste à la fois, calendrier sous les objectifs du mois, sept jours dans la semaine
- [x] « Combien de fois par semaine ? » : un objectif crée sa routine et se place dans les journées
- [x] Lot 3 : une seule sorte de tâche, « À reprendre », reporter et annuler sans rien perdre
- [x] Lot 4 : objectifs avec « où j'en suis », pause, « Ajouter à ma journée » et suppression sans restes
- [x] Audit du 28 décembre et petites corrections : pas d'objectifs ni de projets d'exemple quand on écrit ses propres tâches, cocher « 3 versets » fait avancer l'objectif, plus de mots reconnus (`js/noyau/deviner.js`), icône et couleurs Aurora Luxe partout
- [x] Lot 5 : projets en phases, étapes qui sont de vraies tâches (cochées à un endroit, cochées partout), anciens jalons convertis
- [x] Accueil : une tâche touchée s'ouvre juste en dessous, avec « Commencer », son projet et les étapes qui restent
- [x] « Ajouter une tâche » : une fois, une routine avec ses jours, ou un objectif de 1 jour à 1 an ; durée libre et évolution au choix (`js/modules/taches/ajout.js`)
- [x] Un bouton en moins dans l'Accueil : « Ajouter ou modifier mes tâches » faisait double emploi, on modifie en touchant la tâche
- [x] « Écrire mes tâches » s'appelle maintenant « Mes rêves de l'année »

### En cours

- [ ] Essayer les rappels sur un PC
- [ ] Essayer sur iPhone la semaine de l'Accueil, « Ajouter une tâche » et les boutons ✓ et ✗
- [ ] Revoir les boutons ✓ et ✗ avec Khalilou, qui voulait y changer quelque chose
- [ ] Vérifier sur iPhone que garder le doigt sur un texte n'ouvre plus la fenêtre de recherche

### Ensuite, un lot à la fois

- [ ] Essai de l'application avec cinq personnes
- [ ] Ouvrir l'application sans connexion (proposé avant le lot 6)
- [ ] Lot 6 : calendrier et quatre espaces (Aujourd'hui, Ma direction, Mon calendrier, Ma progression), avec rendez-vous, conflits et journées chargées
- [ ] Lot 7 : routines, avec pause, « en partie » et historique ; une routine supprimée doit garder son nom dans l'historique
- [ ] Lot 8 : bilans, progression et domaines
- [ ] Lot 9 : apprendre, quand l'idée sera prête
- [ ] Lot 10 : rappels (catégories, heures silencieuses) et fin du hors ligne

### À décider plus tard

- [ ] Les objectifs à 3 mois et à 6 mois
- [ ] « Besoin d'ajuster ? » dans l'Accueil
- [ ] Cours, synthèses et podcasts
- [ ] Le rôle de l'intelligence artificielle
- [ ] Les comptes et la synchronisation entre appareils

## Refonte visuelle Aurora Luxe (27 déc. 2026)

Une refonte complète du design pour un style SaaS premium, inspiré de Linear, Raycast et Vercel.

### Nouvelle palette de couleurs

| Ancienne | Nouvelle | Rôle |
| --- | --- | --- |
| Pêche/Corail (#ffc6a8) | Indigo (#6366f1) | Couleur principale, liens |
| Rose (#e9a1b9) | Violet (#8b5cf6) | Profondeur et richesse |
| Prune (#35152f) | Bleu nuit (#0f172a) | Fond mode sombre |
| — | Cyan (#06b6d4) | Accents lumineux, énergie |

### Verre Liquid Glass amélioré

- Flou plus profond (12px au lieu de 3px) pour un effet plus sophistiqué
- Reflets directionnels avec lueur cyan subtile à l'intérieur
- Effet hover qui fait "briller" le verre
- Ombres diffuses avec teinte indigo
- Transition fluide au survol

### Fichiers modifiés

- `css/base.css` : nouvelle palette Aurora Luxe et variables CSS
- `css/composants.css` : verre Liquid Glass premium avec hover
- `css/ecrans.css` : cartes, paysage, jauges, badges, bulles
- `css/fenetres.css` : fenêtres, navigation, minuteur Aurora
- `css/formats.css` : adaptations grands écrans
- `index.html` : logo avec nouveau gradient
- `js/composants/jauges.js` : anneaux de progression cyan-indigo
- `icones/icone.svg` : icône de l'onglet avec gradient Aurora
- `manifest.webmanifest` : couleurs PWA mises à jour

## Règles du projet

- Simple et facile à deviner : peu de boutons, rien à chercher.
- Rien de payant.
- Un commentaire en français simple pour chaque partie du code.
- Espaces de la suite de Fibonacci : 3, 5, 8, 13, 21, 34, 55, 89.
