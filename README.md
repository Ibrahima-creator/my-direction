# MY DIRECTION

Une application pour organiser ses journées sans se surcharger, autour de quatre évolutions : physique, mentale, spirituelle et émotionnelle.

**Voir l'application : https://ibrahima-creator.github.io/my-direction/**

C'est encore une **maquette** : on peut l'utiliser, mais les données restent dans le navigateur de chaque personne et l'assistant est simulé.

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
2. **Pendant** : modifier, puis enregistrer avec `Ctrl + S`. Double-cliquer sur `index.html` pour voir le résultat sur son ordinateur.
3. **Avant d'envoyer** : cliquer sur le fichier dans la liste. En rouge, ce qui part ; en vert, ce qui arrive.
4. **Pour envoyer** : écrire une phrase, **Commit**, puis **Sync Changes**.

Si le mot « conflict » (conflit) apparaît, on ne clique sur rien et on demande de l'aide.

## Où trouver quoi

| Fichier | Rôle |
| --- | --- |
| `index.html` | Le squelette de la page. C'est le fichier à ouvrir. |
| `style.css` | Les couleurs, les tailles, les espaces. |
| `donnees.js` | Les exemples et les textes de départ. |
| `articles.js` | Les 17 articles. |
| `copie.js` | Fabrique et vérifie le fichier de sauvegarde (exporter, importer). |
| `app.js` | Ce qui se passe quand on touche un bouton. |
| `sw.js` | Affiche les rappels et ouvre l'application quand on les touche. |
| `serveur/` | Le petit serveur qui enverra les rappels quand l'application est fermée. Il ne reçoit que des heures, jamais le nom des tâches. |
| `icones/` | L'icône de l'onglet et de l'écran d'accueil. |
| `manifest.webmanifest` | La fiche de l'application installée : son nom et ses icônes. |
| `tests/` | Les essais automatiques. Le site n'en a pas besoin. |
| `outils/` | Fabrique la version en un seul fichier et l'aperçu téléphone. Le site n'en a pas besoin. |

## Garder ses données en sécurité

Dans l'application : **Mon profil**, puis **Mes données**.

- **Exporter une copie** crée un fichier avec tout ce que tu as écrit. Il est lisible par quiconque l'ouvre : garde-le dans un endroit sûr.
- **Importer une copie** vérifie le fichier, montre ce qu'il contient, puis remplace les données de l'appareil.
- **Revenir à la copie automatique** : l'application en garde une juste avant un import, un retour aux exemples ou un nouvel accueil de départ.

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
- [x] Aller-retour réussi entre VS Code, GitHub et Claude

### En cours

- [ ] Lot 1 : exporter et importer ses données, essais automatiques
- [ ] Essayer les rappels sur un PC
- [ ] Essayer l'application en ligne sur un vrai iPhone

### Ensuite, un lot à la fois

- [ ] Lot 2 : ranger le code en petits fichiers
- [ ] Lot 3 : une seule sorte de tâche
- [ ] Lot 4 : objectifs et domaines
- [ ] Lot 5 : projets
- [ ] Lot 6 : habitudes et journée
- [ ] Lot 7 : apprendre
- [ ] Lot 8 : rappels et hors ligne

### À décider plus tard

- [ ] Cours, synthèses et podcasts
- [ ] Le rôle de l'intelligence artificielle
- [ ] Les comptes et la synchronisation entre appareils

## Règles du projet

- Simple et facile à deviner : peu de boutons, rien à chercher.
- Rien de payant.
- Un commentaire en français simple pour chaque partie du code.
- Espaces de la suite de Fibonacci : 3, 5, 8, 13, 21, 34, 55, 89.
