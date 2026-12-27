/* =====================================================================
   DONNEES.JS : lire et ranger les données dans le navigateur, sur cet appareil seulement
   C’est le seul fichier qui touche au tiroir principal.
   ===================================================================== */
import { DEPART } from '../contenu/depart.js';
import { lireTexte, remplacerDonnees, S } from './etat.js';

/* Le nom du tiroir où le navigateur range tes données. Si tu le changes, l'appli repart de zéro. */
export const CLE = 'my-direction-maquette';
/* DEUX PANNES POSSIBLES
   abime : le texte rangé, quand on n'arrive plus à le lire. Tant qu'il est là, on n'écrit rien par-dessus.
   refus : vrai quand le navigateur refuse de ranger (mémoire pleine ou bloquée). On prévient en haut de l'écran. */
export let abime = '',
  refus = false;
/* DEUX ONGLETS OUVERTS
   dernier : le texte que cet onglet a lu ou rangé en dernier. S'il a changé, un autre onglet est passé par là.
   perime : vrai quand on a relu les données et que l'écran montre encore les anciennes. */
export let dernier = '',
  perime = false;
/* Lire un tiroir du navigateur. Si le navigateur le refuse, on fait comme s'il était vide. */
export const tiroir = (cle) => {
  try {
    return localStorage.getItem(cle) || '';
  } catch {
    return '';
  }
};
/* Lire ce qui est rangé. try / catch : si le texte est illisible, on continue sans planter. */
const lire = () => {
  dernier = tiroir(CLE);
  try {
    const lu = lireTexte(dernier);
    if (lu) remplacerDonnees(lu);
    abime = '';
  } catch {
    /* l'écran « secours » s'affichera */
    abime = dernier;
  }
};
/* Au démarrage, on lit une première fois. */
lire();
/* Avant d'écrire, on regarde si un autre onglet a rangé quelque chose. Si oui, on repart de ses données. */
export const relire = () => {
  const texte = tiroir(CLE);
  if (refus || !texte || texte === dernier) return;
  lire();
  perime = true;
};
/* L'écran vient d'être redessiné : il montre les bonnes données. */
export const marquerAffiche = () => {
  perime = false;
};
/* D'autres fichiers peuvent demander à être prévenus quand on range (les rappels, par exemple). */
export const apresRangement = [];
/* Ranger S dans le navigateur. JSON.stringify transforme les données en texte. */
export const garder = () => {
  if (abime) return;
  try {
    const texte = JSON.stringify(S);
    localStorage.setItem(CLE, texte);
    dernier = texte;
    refus = false;
  } catch {
    refus = true;
  }
  apresRangement.forEach((f) => f());
};
/* Une donnée abîmée empêche d'afficher l'écran : on la met de côté et on repart des exemples. */
export const declarerAbime = () => {
  abime = tiroir(CLE);
  remplacerDonnees(DEPART());
};
/* Les données ont été remplacées : la panne est réparée. */
export const oublierAbime = () => {
  abime = '';
};
