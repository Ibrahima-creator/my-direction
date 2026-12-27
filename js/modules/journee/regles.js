/* =====================================================================
   REGLES.JS : tout ce qui est prévu aujourd’hui, avec les heures
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { auj } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { maintenant, surLigne } from './horloge.js';
import { duree, estFait, planifiesDuJour, prioritesDuJour } from '../taches/regles.js';
import { habitudesDuJour } from '../habitudes/regles.js';
import { essaisDuJour } from '../apprendre/regles.js';

/* Tout ce qu'il y a à faire aujourd'hui. Les ... mettent plusieurs listes bout à bout. */
export const toutDuJour = () => [...prioritesDuJour(), ...planifiesDuJour(), ...habitudesDuJour(), ...essaisDuJour()];
/* L'heure d'une tâche : celle d'aujourd'hui si on l'a décalée, sinon l'heure habituelle. */
export const heureDe = (id) => (S.decale?.jour === auj() && S.decale.heures[id]) || S.heures[id] || '';
/* Les tâches du jour. min : la durée selon le mode, debut et fin : en minutes. */
export const tachesDuJour = () => {
  const P = prioritesDuJour().map((p) => ({ ...p, min: duree(p), prio: true }));
  return [...P, ...planifiesDuJour(), ...habitudesDuJour(), ...essaisDuJour()].map((x) => {
    const h = heureDe(x.id),
      debut = h ? surLigne(h) : null;
    return { ...x, debut, fin: h ? debut + x.min : null };
  });
};
/* En retard : l'heure est passée et la tâche n'est pas faite. */
export const enRetard = () => tachesDuJour().filter((x) => x.fin !== null && x.fin <= maintenant() && !estFait(x.id));
