/* =====================================================================
   ETAT.JS : les données pendant que l’application est ouverte
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { DEPART } from '../contenu/depart.js';
import { moderniser } from './anciennes.js';

/* S (comme « sauvegarde ») : tout ce qui est gardé, tâches, buts, projets… */
export let S = moderniser(DEPART());
/* Mettre d'autres données à la place : une copie importée, ou ce qu'un autre onglet a rangé.
   Si elles viennent d'une ancienne version, elles prennent la forme d'aujourd'hui. */
export const remplacerDonnees = (donnees) => {
  S = moderniser(donnees);
};
/* vue : ce qui est affiché en ce moment, comme un filtre. Ce n'est pas gardé.
   jour : le jour touché dans la semaine de l'Accueil. Vide : aujourd'hui.
   fete : la tâche qui vient d'être cochée, le temps que son sticker saute de joie. */
export const vue = { conseils: '', buts: 'long', evo: '', projets: 'Tous', carte: 0, reponse: false, pas: 1, mois: 0, lecture: 'articles', recap: null, deplie: '', jour: '', fete: '' };
/* Est-ce une fiche { … }, et non une liste, un texte ou rien ? */
export const estObjet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/* Transformer le texte rangé en données. Rien de rangé : null. Texte illisible : une erreur.
   Ce qui manque dans une ancienne version est complété avec les données de départ. */
export const lireTexte = (texte) => {
  const lu = JSON.parse(texte || 'null');
  if (lu === null) return null;
  if (!estObjet(lu)) throw new Error('forme inattendue');
  /* quelqu'un qui a déjà utilisé la maquette ne revoit pas l'accueil de départ */
  /* on convertit d'abord, on complète ensuite : les exemples ne se mélangent pas aux tâches de la personne */
  return { ...moderniser(DEPART()), ...moderniser(lu), accueilli: lu.accueilli ?? 1, heures: lu.heures ?? {} };
};
/* Enlever d'une liste de S l'élément qui porte cet id. */
export const sansId = (liste, id) => (S[liste] = S[liste].filter((x) => x.id !== id));
