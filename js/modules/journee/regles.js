/* =====================================================================
   REGLES.JS : tout ce qui est prévu aujourd’hui, avec les heures
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { auj } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { maintenant, surLigne } from './horloge.js';
import { duree, estFait, tachesAffichees, tachesDu } from '../taches/regles.js';
import { habitudesDuJour } from '../habitudes/regles.js';
import { essaisDuJour } from '../apprendre/regles.js';

/* Tout ce qu'il y a à faire aujourd'hui. Les ... mettent plusieurs listes bout à bout. */
export const toutDuJour = () => [...tachesAffichees(), ...habitudesDuJour(), ...essaisDuJour()];
/* L'heure d'une tâche : celle d'aujourd'hui si on l'a décalée, sinon l'heure habituelle. */
export const heureDe = (id) => (S.decale?.jour === auj() && S.decale.heures[id]) || S.heures[id] || '';
/* Les tâches du jour. min : la durée selon le mode, debut et fin : en minutes. */
export const tachesDuJour = () => {
  const T = tachesAffichees().map((x) => ({ ...x, min: duree(x) }));
  return [...T, ...habitudesDuJour(), ...essaisDuJour()].map((x) => {
    const h = heureDe(x.id),
      debut = h ? surLigne(h) : null;
    return { ...x, debut, fin: h ? debut + x.min : null };
  });
};
/* TOUT CE QUI EST SUR UN AUTRE JOUR, dans l'ordre des heures : ses tâches, puis ses routines.
   Pour un jour passé, seulement les routines marquées ✓ ou ✗ : les autres n'existaient peut-être pas encore. */
export const surLeJour = (d) => {
  const n = (new Date(d + 'T12:00').getDay() + 6) % 7,
    R = S.habitudes.filter((h) => (d < auj() ? h.id in (S.fait[d] || {}) : h.j[n] === '1')).map((h) => ({ ...h, ok: !!S.fait[d]?.[h.id], non: S.fait[d]?.[h.id] === 0 }));
  return [...tachesDu(d).map((x) => ({ ...x, ok: x.statut === 'faite' })), ...R].sort((a, b) => (S.heures[a.id] || '99').localeCompare(S.heures[b.id] || '99'));
};
/* En retard : l'heure est passée et la tâche n'est pas faite. */
export const enRetard = () => tachesDuJour().filter((x) => x.fin !== null && x.fin <= maintenant() && !estFait(x.id));
