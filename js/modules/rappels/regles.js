/* =====================================================================
   REGLES.JS : les heures à rappeler pendant 7 jours
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { dans, heures, jour } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { maintenant, surLigne } from '../journee/horloge.js';
import { estFait, planifiesDu } from '../taches/regles.js';
import { tachesDuJour } from '../journee/regles.js';

/* L'application donne au serveur les heures des 7 prochains jours, jamais le nom des tâches.
   SERVEUR est dans serveur.js. Tant qu'il est vide, rien n'est envoyé. */
/* Les tâches d'un jour à venir : n = 1 pour demain, 2 pour après-demain… */
const tachesDansJours = (n) => {
  if (!n) return tachesDuJour().filter((x) => !estFait(x.id));
  const d = dans(n),
    j = (jour() + n) % 7;
  return [
    /* une priorité cochée aujourd'hui est finie : pas de rappel les jours suivants */
    ...S.priorites.filter((p) => !estFait(p.id)).slice(0, 3).map((p) => ({ ...p, min: 0 })),
    ...planifiesDu(d),
    ...S.habitudes.filter((h) => h.j[j] === '1'),
  ].map((x) => ({ ...x, debut: S.heures[x.id] ? surLigne(S.heures[x.id]) : null }));
};
/* L'agenda des 7 jours : le moment exact, et ce que le téléphone affichera. */
export const agendaRappels = () =>
  [0, 1, 2, 3, 4, 5, 6]
    .flatMap((n) => {
      const [a, m, j] = dans(n).split('-').map(Number);
      /* il est minuit passé et on se couche tard : 00:50 veut dire tout à l'heure, pas la nuit prochaine */
      const nuit = !n && maintenant() >= 1440 ? 1440 : 0;
      return tachesDansJours(n)
        .filter((x) => x.debut !== null)
        .map((x) => ({
          quand: new Date(a, m - 1, j, 0, x.debut >= 1440 ? x.debut - nuit : x.debut).getTime(),
          t: x.t,
          texte: x.min ? `C’est l’heure. ${heures(x.min)} suffisent.` : 'C’est l’heure.',
          id: x.id,
        }));
    })
    .filter((x) => x.quand > Date.now())
    .sort((a, b) => a.quand - b.quand);
