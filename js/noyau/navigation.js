/* =====================================================================
   NAVIGATION.JS : aller d’un écran à l’autre et revenir en arrière
   ===================================================================== */
import { ACTIONS } from './registres.js';

/* ---------- REVENIR EN ARRIÈRE ----------
   Chaque écran ouvert reçoit un numéro, le rang : 0 pour le premier, puis 1, 2… Au-dessus de 0, on peut revenir. */
export let rang = history.state?.rang ?? 0,
  remplace = false;
const noterRang = () => {
  try {
    history.replaceState({ rang }, '');
  } catch {
    /* rien */
  }
};
noterRang();
/* Changer d'écran sans garder l'ancien : on ne revient pas dans un formulaire déjà fini. */
export const remplacer = (h) => {
  remplace = true;
  location.replace('#' + h);
};
/* Suivre un changement d'adresse. Pas encore de numéro : c'est un nouvel écran. Sinon, on est revenu sur un ancien. */
export const suivreAdresse = () => {
  rang = history.state?.rang ?? (remplace ? rang : rang + 1);
  remplace = false;
  noterRang();
};

Object.assign(ACTIONS, {
  /* — Changer d'écran : il suffit de changer l'adresse après le #. */
  aller: (id) => {
    location.hash = id;
  },
  /* Revenir en arrière : l'écran d'avant, ou l'Accueil s'il n'y en a pas. */
  retour() {
    if (rang > 0) history.back();
    else location.hash = 'accueil';
    return false;
  },
});
