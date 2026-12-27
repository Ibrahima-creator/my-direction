/* =====================================================================
   REGLES.JS : les réponses de l’assistant simulé
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { pct } from '../../noyau/outils.js';
import { S } from '../../noyau/etat.js';
import { estFait, quand, urgence } from '../taches/regles.js';
import { toutDuJour } from '../journee/regles.js';

/* assistant simulé : des règles simples, expliquées */
/* Classer les priorités par points : 30 % importance, 25 % urgence, 25 % lien avec un objectif, 20 % facilité. */
export const ordonner = () =>
  [...S.priorites]
    .filter((p) => !estFait(p.id))
    .map((p) => ({ p, s: 0.3 * p.i + 0.25 * urgence(p) + 0.25 * (p.but ? 5 : 1) + 0.2 * p.f }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);
/* Les réponses. t : le texte, b : le nom du bouton proposé, a : ce que fait ce bouton. */
const raisons = (p) => {
  const R = [p.i >= 4 && 'important', quand(p.date).toLowerCase(), p.but && 'relié à un objectif'].filter(Boolean);
  return R.length ? ` (${R.join(', ')})` : '';
};
export const REPONSES = {
  ordre() {
    const L = ordonner();
    return L.length
      ? {
          t:
            'Voici l’ordre que je te propose :\n' +
            L.map((p, i) => `${i + 1}. ${p.t}${raisons(p)}`).join(
              '\n',
            ),
          a: 'ordre',
          b: 'Garder cet ordre',
        }
      : { t: 'Tes priorités sont terminées. Le reste est du bonus.' };
  },
  bloque() {
    const p = ordonner()[0];
    return p
      ? {
          t: `Réduis « ${p.t} » à cinq minutes. Commencer suffit souvent pour avoir envie de continuer.`,
          a: 'cinq',
          b: 'Démarrer 5 minutes',
        }
      : { t: 'Rien n’est en attente. Fais une vraie pause.' };
  },
  fatigue: () => ({
    t: 'Une journée difficile n’est pas un échec. On garde une seule priorité et les habitudes courtes. Le reste attend.',
    a: 'leger',
    b: 'Passer en mode léger',
  }),
  bilan() {
    const T = toutDuJour(),
      n = T.filter((x) => estFait(x.id)).length;
    return {
      t: `Aujourd’hui : ${n} sur ${T.length} terminées, soit ${pct(n, T.length)} %. ${n ? 'Note ce qui t’a aidé, pour le refaire demain.' : 'La journée n’est pas finie : commence par l’essentiel.'}`,
      a: 'bilan',
      b: 'Écrire mon bilan',
    };
  },
  autre: () => ({
    t: 'Dans cette maquette, je sais seulement choisir une priorité, te débloquer, alléger ta journée et faire le point. Essaie un des boutons.',
  }),
};
