/* =====================================================================
   REGLES.JS : les objectifs et ce qui a une date
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { S } from '../../noyau/etat.js';
import { estFait } from '../taches/regles.js';

/* Retrouver un objectif grâce à son id. */
export const but = (id) => S.buts.find((g) => g.id === id);
/* Tout ce qui a une date limite. id : p = priorité, t = idée de « Plus tard », rien = projet. */
export const datees = () => [
  ...S.planifies.map((x) => ({ t: x.t, date: x.jour, plan: 1 })),
  ...S.priorites.filter((p) => p.date && !estFait(p.id)).map((p) => ({ t: p.t, date: p.date, id: 'p.' + p.id })),
  ...S.plusTard
    .map((t, i) => ({ t, date: S.datesPlusTard[t], id: 't.' + i, sous: 'Plus tard' }))
    .filter((x) => x.date),
  ...S.projets
    .filter((p) => p.date && !p.jalons.every((j) => j[1]))
    .map((p) => ({ t: p.t, date: p.date, sous: 'Fin du projet' })),
];
export const sansDate = () => [
  ...S.priorites.filter((p) => !p.date && !estFait(p.id)).map((p) => ({ t: p.t, id: 'p.' + p.id, sous: 'Priorité' })),
  ...S.plusTard
    .map((t, i) => ({ t, id: 't.' + i, sous: 'Plus tard' }))
    .filter((x) => !S.datesPlusTard[x.t]),
];
/* Donner ou enlever (date vide) la date d'une tâche du calendrier. */
export const changerDate = (id, date) => {
  const [genre, ref] = [id[0], id.slice(2)];
  if (genre === 'p') S.priorites.find((p) => p.id === ref).date = date;
  else if (date) S.datesPlusTard[S.plusTard[ref]] = date;
  else delete S.datesPlusTard[S.plusTard[ref]];
};
