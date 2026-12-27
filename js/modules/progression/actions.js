/* =====================================================================
   ACTIONS.JS : noter chaque jour ce qui a été fait
   ===================================================================== */
import { auj } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { estFait } from '../taches/regles.js';
import { toutDuJour } from '../journee/regles.js';

/* L'HISTORIQUE : pour chaque jour, [tâches faites, tâches prévues]. Le graphique de la semaine ne lit que ça.
   Un jour où l'application n'a pas été ouverte n'a pas de ligne : on n'invente rien. */
export const noterJour = () => {
  if (!S.accueilli) return;
  const T = toutDuJour(),
    n = T.filter((x) => estFait(x.id)).length,
    avant = S.historique[auj()];
  if (avant && avant[0] === n && avant[1] === T.length) return;
  S.historique[auj()] = [n, T.length];
  garder();
};
