/* =====================================================================
   REGISTRES.JS : les listes que chaque partie de l’application vient remplir
   Ainsi, un module ajoute ses écrans et ses boutons sans modifier les autres fichiers.
   ===================================================================== */

/* Les écrans. ECRANS.objectifs() renvoie le HTML affiché à l'adresse #objectifs. */
export const ECRANS = {};
/* Les boutons. Un clic sur data-a="mode" data-id="leger" lance ACTIONS.mode('leger').
   Après l'action, l'écran se redessine tout seul. « return false » veut dire : ne redessine pas. */
export const ACTIONS = {};
/* Les formulaires. f contient ce qui a été écrit : f.t est le champ dont le name est "t". */
export const ENVOIS = {};
/* Ce qu'on peut supprimer. trouver : son nom, effet : ce qui sera perdu, enlever : le retirer de S. */
export const SUPPRIMABLES = {};
/* Les parcours en plusieurs étapes : reculer d'une étape quand on glisse le doigt.
   Réponse : vrai si le geste est traité, faux s'il faut quitter l'écran. */
export const RECULS = {};
/* Ce qu'il faut faire juste avant chaque affichage, comme passer les tâches d'hier à aujourd'hui. */
export const avantDessin = [];
