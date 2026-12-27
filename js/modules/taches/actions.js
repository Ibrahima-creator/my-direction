/* =====================================================================
   ACTIONS.JS : cocher, ajouter, dater et planifier une tâche
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { $, net } from '../../noyau/outils.js';
import { auj, heures, jolieDate } from '../../noyau/dates.js';
import { S, sansId, vue } from '../../noyau/etat.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { choix } from '../../composants/boutons.js';
import { BFERMER, champ, choixEvo, dire, fermer, feuille, formulaire, ouvrir } from '../../composants/fenetres.js';
import { deviner, duree, essentielDuJour, estFait, faits, nouvellePriorite, prioritesDuJour } from './regles.js';
import { champsPlan } from './ecran.js';

Object.assign(ACTIONS, {
  fait(id) {
    const f = faits();
    f[id] ? delete f[id] : (f[id] = 1);
  },
  /* — Ajouter une priorité. */
  ajouter: () => {
    formulaire(
      'priorite',
      'Nouvelle priorité',
      champ('t', 'Quelle action ?', '', 'required maxlength="90"') +
        champ(
          'm',
          'Combien de minutes ?',
          30,
          'type="number" min="5" max="240" step="5" inputmode="numeric"',
        ) +
        champ('date', 'Pour quand ? (facultatif)', '', `type="date" min="${auj()}"`) +
        choixEvo +
        `<p class="p">Trois priorités au plus. Au-delà, une autre passe dans « Plus tard », de préférence une qui n’est pas pressée.</p>`,
      'Ajouter',
    );
    return false;
  },
  /* — Voir et changer les dates limites. */
  dates() {
    formulaire(
      'dates',
      'Mes dates limites',
      S.priorites
        .filter((p) => !estFait(p.id))
        .map((p) => champ('d-' + p.id, net(p.t), p.date || '', 'type="date"'))
        .join('') + '<p class="p">Laisse vide s’il n’y a pas de date.</p>',
      'Enregistrer',
    );
    return false;
  },
  /* — L'essentiel : montrer les autres tâches, puis passer celle qui est choisie en premier. */
  autreEssentiel() {
    const une = essentielDuJour(),
      L = prioritesDuJour().filter((p) => !estFait(p.id) && p.id !== une?.id);
    ouvrir(
      `<h2>Laquelle passe en premier ?</h2><p class="p">Choisis celle qui rendra le reste plus facile.</p>${L.map((p) => choix('essentiel', p.id, EVOLUTIONS[p.e].icone, net(p.t), heures(duree(p)), false)).join('')}${BFERMER}`,
    );
    return false;
  },
  essentiel(id) {
    S.priorites.sort((a, b) => (b.id === id) - (a.id === id));
    S.essentiel = null;
    S.planifies.forEach((x) => delete x.ess);
    fermer();
    dire('C’est noté : elle passe en premier.');
  },
  /* — Planifier une tâche sur un jour, puis la changer. */
  /* Le même formulaire partout. Depuis l'Accueil, le jour proposé est aujourd'hui. */
  planifier(id) {
    if (id === 'auj') vue.jour = auj();
    formulaire('planifier', 'Planifier une tâche', champsPlan({ jour: vue.jour < auj() ? auj() : vue.jour, min: 30 }), 'Planifier');
    return false;
  },
  planifie(id) {
    const x = S.planifies.find((y) => y.id === id);
    vue.plan = id;
    formulaire('replanifier', 'Changer cette tâche', champsPlan({ ...x, h: S.heures[id] }), 'Enregistrer');
    $('form', feuille).insertAdjacentHTML(
      'afterend',
      `<button class="lien" data-a="supprimer" data-id="plan.${id}">${ic('poubelle')}Supprimer cette tâche</button>`,
    );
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

/* Garder le jour, l'heure et la durée d'une tâche planifiée. */
const poserPlan = (x, f) => {
  Object.assign(x, { t: f.t.trim(), e: x.t === f.t.trim() ? x.e : deviner(f.t).e, min: +f.m, jour: f.jour });
  delete x.report;
  if (f.h) S.heures[x.id] = f.h;
  else delete S.heures[x.id];
  vue.jour = f.jour;
  /* en journée légère, une tâche longue reste cachée : on le dit */
  if (f.jour !== auj()) dire('Planifiée : ' + jolieDate(f.jour) + '.');
  else if (S.mode !== 'normal' && x.min > (S.mode === 'recup' ? 10 : 15)) dire('Gardée. Elle s’affichera en journée normale.');
  else dire('Ajoutée à ta journée.');
};

Object.assign(ENVOIS, {
  priorite(f) {
    const range = nouvellePriorite(f.t, f.evo, Math.min(240, Math.max(5, +f.m || 30)), f.date);
    dire('Priorité ajoutée.' + (range ? ` « ${range} » attend dans Plus tard.` : ''));
  },
  planifier(f) {
    if (!f.t.trim()) return false;
    const x = { id: 'j' + Date.now().toString(36) };
    poserPlan(x, f);
    S.planifies.push(x);
  },
  replanifier(f) {
    if (!f.t.trim()) return false;
    poserPlan(
      S.planifies.find((x) => x.id === vue.plan),
      f,
    );
  },
  /* les dates limites : un champ par priorité, son nom est « d- » suivi de l'id */
  dates(f) {
    S.priorites.forEach((p) => {
      if ('d-' + p.id in f) p.date = f['d-' + p.id];
    });
    dire('Dates enregistrées.');
  },
});
