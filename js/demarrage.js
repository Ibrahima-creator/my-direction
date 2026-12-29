/* =====================================================================
   DEMARRAGE.JS : le point de départ de MY DIRECTION. index.html ne charge que lui.

   Le chemin d'un clic :
     tu touches un bouton → son action change les données (S)
     → garder() les range → dessiner() réaffiche l'écran.

   Les dossiers :
     noyau/        les données, les dates, l'affichage
     composants/   les morceaux réutilisés : boutons, fenêtres, jauges, icônes
     contenu/      les textes et les exemples de départ
     modules/      une partie de l'application par dossier :
                     regles.js les calculs, ecran.js le HTML, actions.js les boutons

   Petit lexique :
     import { a } from …  prendre a dans un autre fichier   (export : le prêter aux autres)
     const x = …          une boîte qui garde une valeur   (let : la valeur peut changer)
     (a) => a + 1         une fonction courte : elle reçoit a et renvoie a + 1
     test ? oui : non     un choix : si test est vrai, on prend oui, sinon non
     `Bonjour ${nom}`     un texte avec une valeur glissée dedans
     liste.map(…)         transformer chaque élément d'une liste
     liste.filter(…)      garder seulement certains éléments
     liste.find(…)        trouver le premier qui convient
     .join('')            coller tous les morceaux en un seul texte
     a?.b                 lire b seulement si a existe

   Noms courts, les mêmes partout :
     t = titre   e = évolution   j = jours   min = minutes   id = nom unique
   ===================================================================== */
import { $ } from './noyau/outils.js';
import { auj } from './noyau/dates.js';
import { S, vue } from './noyau/etat.js';
import { apresRangement, declarerAbime, garder, perime, relire } from './noyau/donnees.js';
import { ACTIONS, avantDessin, ENVOIS } from './noyau/registres.js';
import { suivreAdresse } from './noyau/navigation.js';
import { appliquerTheme, dessiner, jourAffiche, page } from './noyau/affichage.js';
import { ic } from './composants/icones.js';
import { ancien, placerGouttes, poser } from './composants/verre.js';
import { dire, fermer, feuille } from './composants/fenetres.js';
import { finirAllegee } from './modules/taches/regles.js';
import { ligneDuTemps } from './modules/journee/ecran.js';
import { noterJour } from './modules/progression/actions.js';
import { preparerRappels, verifierRappels } from './modules/rappels/notifications.js';
import { envoyerAgenda, prevoirEnvoi } from './modules/rappels/serveur.js';
import './composants/clavier.js';
import './composants/glisser.js';
import './composants/deplacer.js';
import './composants/supprimer.js';
import './modules/taches/ecran.js';
import './modules/taches/actions.js';
import './modules/taches/ajout.js';
import './modules/taches/fiche.js';
import './modules/journee/minuteur.js';
import './modules/journee/actions.js';
import './modules/direction/ecran.js';
import './modules/direction/actions.js';
import './modules/projets/ecran.js';
import './modules/projets/actions.js';
import './modules/habitudes/ecran.js';
import './modules/habitudes/actions.js';
import './modules/apprendre/ecran.js';
import './modules/apprendre/actions.js';
import './modules/progression/ecran.js';
import './modules/ecrire/ecran.js';
import './modules/ecrire/actions.js';
import './modules/assistant/ecran.js';
import './modules/assistant/actions.js';
import './modules/rappels/ecran.js';
import './modules/rappels/actions.js';
import './modules/mes-donnees/ecran.js';
import './modules/mes-donnees/actions.js';
import './modules/bienvenue/ecran.js';
import './modules/bienvenue/actions.js';
import './modules/recherche/actions.js';

/* Le menu : l'adresse, le nom affiché, l'icône. */
const RUBRIQUES = [
  ['accueil', 'Accueil', 'maison'],
  ['objectifs', 'Objectifs', 'cible'],
  ['projets', 'Projets', 'couches'],
  ['apprendre', 'Apprendre', 'ecole'],
  ['assistant', 'IA', 'etoile'],
];

/* ---------- CE QUI ARRIVE SUR LA PAGE ---------- */
/* L'écran montre d'anciennes données : un autre onglet les a changées. On ne fait pas le geste,
   car il pourrait toucher la mauvaise ligne. On montre les bonnes données, et la personne recommence. */
const prevenir = () => {
  fermer();
  appliquerTheme();
  dessiner();
  dire('Tes données ont changé dans un autre onglet. Refais ton geste.');
};
/* Ces boutons restent sûrs, même si les données ont changé. */
const TOUJOURS_SURS = ['fermer', 'arreter', 'finir'];
/* UN CLIC, n'importe où : on cherche le bouton touché, on lance son action, on range, on redessine. */
document.addEventListener('click', (e) => {
  if (e.target === feuille) return fermer();
  const b = e.target.closest('[data-a]');
  if (!b) return;
  relire();
  if (perime && !TOUJOURS_SURS.includes(b.dataset.a)) return prevenir();
  const avant = location.hash;
  if (ACTIONS[b.dataset.a](b.dataset.id, b) === false) return garder();
  garder();
  if (location.hash === avant) dessiner(b.dataset);
});
/* UN FORMULAIRE VALIDÉ. preventDefault empêche le navigateur de recharger la page. */
document.addEventListener('submit', (e) => {
  e.preventDefault();
  relire();
  const f = e.target,
    change = perime;
  try {
    if (ENVOIS[f.dataset.f](Object.fromEntries(new FormData(f)), f) === false) return;
  } catch (erreur) {
    /* la tâche ouverte ici vient d'être supprimée dans un autre onglet */
    if (!change) throw erreur;
    return prevenir();
  }
  garder();
  fermer();
  dessiner();
});
/* L'adresse a changé : on affiche le nouvel écran, depuis le haut. */
addEventListener('hashchange', () => {
  suivreAdresse();
  fermer();
  if (page() !== 'objectifs') vue.recap = null;
  /* on retrouve toujours l'Accueil sur aujourd'hui */
  if (page() !== 'accueil') vue.jour = '';
  vue.reponse = false;
  relire();
  dessiner();
  scrollTo(0, 0);
});
/* Suivre ce que range un autre onglet. On ne redessine pas pendant que la personne écrit ou se concentre :
   ce sera fait à la fermeture de la fenêtre, ou au prochain geste. */
const suivreAutreOnglet = () => {
  relire();
  if (!perime || feuille.open || !$('#minuteur').hidden || document.activeElement?.matches('#contenu input,#contenu textarea')) return;
  appliquerTheme();
  dessiner();
};
addEventListener('storage', suivreAutreOnglet);
feuille.addEventListener('close', suivreAutreOnglet);
/* La fenêtre a changé de taille : on replace les gouttes. */
const replacerGouttes = () => {
  for (const k in ancien) delete ancien[k];
  placerGouttes(document);
  poser($('#onglets'), 'onglets');
};
addEventListener('resize', replacerGouttes);
/* ---------- L'OUVERTURE DE L'APPLICATION ---------- */
/* On met les icônes dans les trois boutons du haut, puis les cinq rubriques dans le menu. */
[
  ['chercher', 'loupe'],
  ['rappels', 'cloche'],
  ['profil', 'moi'],
].forEach(([a, i]) => {
  $(`header [data-a=${a}]`).innerHTML = ic(i);
});
$('#onglets').insertAdjacentHTML(
  'beforeend',
  RUBRIQUES.map(([h, t, i]) => `<a href="#${h}">${ic(i)}${t}</a>`).join(''),
);
/* Avant chaque affichage : une journée allégée hier redevient normale, et le jour est noté dans l'historique. */
avantDessin.push(finirAllegee, noterJour);
/* première visite : on commence par l'accueil de départ */
if (!S.accueilli && !location.hash) location.replace('#bienvenue');
appliquerTheme();
/* si une donnée abîmée empêche d'afficher l'écran, on montre l'écran de secours au lieu d'une page vide */
try {
  dessiner();
} catch (e) {
  console.error(e);
  declarerAbime();
  dessiner();
}
/* on vérifie les rappels au départ, toutes les 20 secondes, et quand on revient sur l'application */
if (S.rappels) preparerRappels();
verifierRappels();
setInterval(() => {
  suivreAutreOnglet();
  verifierRappels();
}, 20000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    suivreAutreOnglet();
    verifierRappels();
    /* l'application est restée ouverte depuis hier : on affiche la nouvelle journée */
    if (jourAffiche !== auj()) {
      vue.mois = 0;
      vue.jour = '';
      dessiner();
    }
  }
  /* en quittant ou en revenant, le serveur reçoit les heures à jour */
  envoyerAgenda().catch(() => {});
});
apresRangement.push(prevoirEnvoi);
prevoirEnvoi();
/* Chaque minute, on avance le repère « Maintenant » de la ligne du temps (sans toucher au reste). */
setInterval(() => {
  const l = $('#ligne');
  if (l && !feuille.open && !document.documentElement.classList.contains('deplace') && !l.contains(document.activeElement)) l.outerHTML = ligneDuTemps();
}, 60000);
/* Quand la police est chargée, on replace les gouttes. */
document.fonts?.ready.then(replacerGouttes);
