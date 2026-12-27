/* =====================================================================
   ACTIONS.JS : cocher et ajouter une tâche
   ===================================================================== */
import { auj, jolieDate } from '../../noyau/dates.js';
import { S, sansId, vue } from '../../noyau/etat.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { dire, fermer, formulaire } from '../../composants/fenetres.js';
import { deviner, faits, nouvellePriorite } from './regles.js';
import { champsTache } from './ecran.js';

Object.assign(ACTIONS, {
  fait(id) {
    const f = faits();
    f[id] ? delete f[id] : (f[id] = 1);
  },
  /* — « En faire la plus importante » : elle passe en premier. */
  essentiel(id) {
    S.priorites.sort((a, b) => (b.id === id) - (a.id === id));
    S.essentiel = null;
    S.planifies.forEach((x) => (x.id === id ? (x.ess = 1) : delete x.ess));
    fermer();
    dire('C’est noté : elle passe en premier.');
  },
  /* — Ajouter une tâche. Le même formulaire partout. Depuis l'Accueil (« auj »), le jour proposé est aujourd'hui.
     Depuis un objectif (« but.g1 »), la tâche garde le lien avec lui. */
  planifier(id = '') {
    const but = id.startsWith('but.') ? id.slice(4) : '';
    if (id) vue.jour = auj();
    formulaire('planifier', 'Ajouter une tâche', champsTache({ jour: vue.jour < auj() ? auj() : vue.jour, min: 30, but }), 'Ajouter');
    return false;
  },
  /* Remettre une idée de « Plus tard » dans les priorités. */
  reprendre(i) {
    const [t] = S.plusTard.splice(i, 1);
    nouvellePriorite(t, deviner(t).e, 20, S.datesPlusTard[t]);
    delete S.datesPlusTard[t];
    dire('Ajoutée à tes priorités.');
  },
});

Object.assign(SUPPRIMABLES, {
  priorite: {
    trouver: (id) => S.priorites.find((x) => x.id === id).t,
    effet: 'Cette tâche sera effacée de ta journée.',
    enlever: (id) => sansId('priorites', id),
  },
  plan: {
    trouver: (id) => S.planifies.find((x) => x.id === id).t,
    effet: 'Cette tâche sera effacée de ton agenda.',
    enlever: (id) => sansId('planifies', id),
  },
});

Object.assign(ENVOIS, {
  planifier(f) {
    const t = f.t.trim();
    if (!t) return false;
    const but = S.buts.find((g) => g.id === f.but),
      x = {
        id: 'j' + Date.now().toString(36),
        t,
        note: f.note.trim(),
        /* une tâche reliée à un objectif prend son évolution, sinon on la devine */
        e: but ? but.e : deviner(t).e,
        min: +f.m,
        jour: f.jour,
        but: but ? but.id : '',
      };
    S.planifies.push(x);
    if (f.h) S.heures[x.id] = f.h;
    vue.jour = f.jour;
    /* en journée allégée, une tâche longue reste cachée : on le dit */
    if (f.jour !== auj()) dire('Planifiée : ' + jolieDate(f.jour) + '.');
    else if (S.mode !== 'normal' && x.min > (S.mode === 'recup' ? 10 : 15)) dire('Gardée. Touche « Tout revoir » pour l’afficher.');
    else dire('Ajoutée à ta journée.');
  },
});
