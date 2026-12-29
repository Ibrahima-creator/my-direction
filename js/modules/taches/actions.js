/* =====================================================================
   ACTIONS.JS : cocher, ajouter, reporter et annuler une tâche
   ===================================================================== */
import { net } from '../../noyau/outils.js';
import { auj, dans, heures, jolieDate } from '../../noyau/dates.js';
import { S, sansId, vue } from '../../noyau/etat.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { BFERMER, champ, dire, fermer, formulaire, ouvrir } from '../../composants/fenetres.js';
import { ajouterTache, annuler, aReprendre, choisirEssentiel, cocher, deplacer, dureeCourte, reprendre, trouverTache } from './regles.js';
import { avancee, compterTache } from '../direction/regles.js';
import { champsTache, jourChoisi, ligneReport } from './ecran.js';

/* Dire où la tâche vient d'être rangée. En journée allégée, une tâche longue reste cachée : on le dit. */
export const direPlace = ({ jour, min, projet }) => {
  if (!jour) dire(projet ? 'Gardée dans son projet, sans jour.' : 'Gardée dans « Plus tard », dans Ma progression.');
  else if (jour !== auj()) dire('Prévue le ' + jolieDate(jour) + '.');
  else if (S.mode !== 'normal' && min > dureeCourte()) dire('Gardée. Touche « Tout revoir » pour l’afficher.');
  else dire(projet ? 'Ajoutée à ta journée. Coche-la dans l’Accueil quand c’est fait.' : 'Ajoutée à ta journée.');
};

Object.assign(ACTIONS, {
  /* Cocher. Si la tâche compte pour un objectif (« 3 versets »), il avance tout seul, et on le dit. */
  fait(id) {
    cocher(id);
    const g = compterTache(trouverTache(id));
    if (g) dire(`${g.ok ? 'Objectif atteint' : 'Ton objectif'} : ${avancee(g)}.`);
  },
  /* — « En faire la plus importante » : elle passe en premier. */
  essentiel(id) {
    choisirEssentiel(trouverTache(id));
    fermer();
    dire('C’est noté : elle passe en premier.');
  },
  /* — Ajouter une tâche. Le même formulaire partout. Depuis l'Accueil (« auj »), le jour proposé est aujourd'hui.
     Depuis un objectif (« but.g1 »), la tâche garde le lien avec lui. Depuis le calendrier (« jour.2026-12-30 »), c'est ce jour-là. */
  planifier(id = '') {
    const but = id.startsWith('but.') ? id.slice(4) : '';
    formulaire('planifier', 'Ajouter une tâche', champsTache({ jour: id.startsWith('jour.') ? id.slice(5) : auj(), min: 30, but }), 'Ajouter');
    return false;
  },
  /* — « Reporter » : choisir un autre moment, ou annuler. Au troisième report, on propose aussi de réduire. */
  reporter(id) {
    const x = trouverTache(id),
      n = x.reports.length,
      choix = (quand, texte) => `<button class="verre large" data-a="deplacer" data-id="${quand}.${id}">${texte}</button>`;
    ouvrir(
      `<h2 style="font-size:24px">Quand veux-tu la faire ?</h2><p><b>${net(x.t)}</b><br><small>${heures(x.min)}${x.jour ? ' · prévue le ' + jolieDate(x.jour) : ''}</small>${n ? '<br>' + ligneReport(x) : ''}</p>
${n >= 3 ? `<p>Elle a déjà changé de jour ${n} fois. Elle est peut-être trop grande, ou moins utile qu’avant. Tu peux aussi la réduire à une première petite étape.</p><button class="verre large" data-a="modifierTache" data-id="${id}">${ic('plume')}La réduire</button>` : ''}
${x.jour === auj() ? '' : choix('auj', 'Aujourd’hui')}${x.jour === dans(1) ? '' : choix('demain', 'Demain')}<button class="verre large" data-a="autreJour" data-id="${id}">Un autre jour</button>${x.jour ? choix('tard', 'Plus tard, sans date') : ''}
<div class="rang">${BFERMER}<button class="lien" data-a="annulerTache" data-id="${id}">Annuler cette tâche</button></div>`,
    );
    return false;
  },
  /* id vaut « demain.p1 » : le moment, puis la tâche. */
  deplacer(id) {
    const [quand, ref] = id.split('.');
    const x = trouverTache(ref);
    deplacer(x, jourChoisi({ quand }));
    fermer();
    dire({ auj: 'C’est noté pour aujourd’hui.', demain: 'C’est noté pour demain.', tard: x.projet ? 'Gardée dans son projet, sans jour.' : 'Gardée dans « Plus tard », dans Ma progression.' }[quand]);
  },
  autreJour(id) {
    vue.tache = id;
    formulaire('autreJour', 'Quel jour ?', champ('jour', net(trouverTache(id).t), '', `type="date" required min="${auj()}"`), 'Reporter');
    return false;
  },
  /* « À reprendre » : tout remettre à aujourd'hui d'un seul geste. */
  toutReprendre() {
    const L = aReprendre();
    L.forEach((x) => deplacer(x, auj()));
    dire(L.length > 1 ? `${L.length} tâches ajoutées à ta journée.` : 'Ajoutée à ta journée.');
  },
  annulerTache(id) {
    annuler(trouverTache(id));
    fermer();
    dire('Annulée. Tu la retrouves dans Ma progression.');
  },
  /* Remettre à aujourd'hui une tâche de « Plus tard », terminée ou annulée. */
  reprendre(id) {
    const x = trouverTache(id),
      aujourdhui = x.le === auj();
    reprendre(x);
    /* cochée par erreur aujourd'hui : l'objectif recule. Faite un autre jour : ce travail reste compté. */
    if (aujourdhui) compterTache(x);
    else delete x.compte;
    fermer();
    dire('Ajoutée à ta journée.');
  },
});

Object.assign(SUPPRIMABLES, {
  tache: {
    trouver: (id) => trouverTache(id).t,
    effet: 'Cette tâche sera effacée partout, même de Ma progression. Pour en garder la trace, choisis plutôt « Annuler cette tâche ».',
    enlever: (id) => {
      sansId('taches', id);
      delete S.heures[id];
    },
  },
});

Object.assign(ENVOIS, {
  planifier(f) {
    const t = f.t.trim();
    if (!t) return false;
    const but = S.buts.find((g) => g.id === f.but),
      jour = jourChoisi(f),
      /* une tâche reliée à un objectif prend son évolution, sinon on la devine */
      x = ajouterTache({ t, note: f.note.trim(), min: +f.m, jour, ...(but ? { e: but.e, but: but.id } : {}) });
    if (f.h && jour) S.heures[x.id] = f.h;
    direPlace(x);
  },
  autreJour(f) {
    deplacer(trouverTache(vue.tache), f.jour);
    dire('C’est noté pour le ' + jolieDate(f.jour) + '.');
  },
});
