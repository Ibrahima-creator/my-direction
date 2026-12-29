/* =====================================================================
   ACTIONS.JS : les boutons de l’Accueil
   ===================================================================== */
import { net } from '../../noyau/outils.js';
import { auj, dans, enHeure, enMin, heures, plusJours } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ACTIONS, ENVOIS } from '../../noyau/registres.js';
import { BFERMER, champ, dire, fermer, formulaire, ouvrir } from '../../composants/fenetres.js';
import { finJour, intercaler, maintenant, placeLibre, placerTaches } from './horloge.js';
import { aFaireAujourdhui, ajouterTache, alleger, choisirEssentiel, estFait } from '../taches/regles.js';
import { enRetard, heureDe, tachesDuJour, toutDuJour } from './regles.js';

Object.assign(ACTIONS, {
  /* — Toucher une tâche de l'Accueil : elle s'ouvre juste en dessous. Toucher encore la referme. */
  deplier(id) {
    vue.deplie = vue.deplie === id ? '' : id;
  },
  /* — La semaine de l'Accueil : toucher un jour l'affiche en dessous. Vide, ou le jour même : aujourd'hui. */
  voirJour(d) {
    vue.jour = d === auj() ? '' : d;
    vue.deplie = '';
  },
  /* Une semaine avant ou après, sur le même jour de la semaine. */
  autreSemaine(n) {
    ACTIONS.voirJour(plusJours(vue.jour || auj(), +n));
  },
  /* — « Tout revoir » : la journée n'est plus allégée. */
  toutRevoir() {
    S.mode = 'normal';
  },
  /* — La ligne du temps : choisir la vue, l'heure d'une tâche, le réveil et le coucher. */
  vueJour(id) {
    S.vueJour = id;
  },
  heure(id) {
    const x = tachesDuJour().find((y) => y.id === id),
      autres = tachesDuJour().filter((y) => y.debut !== null && y.id !== id),
      libre = placeLibre(x.min, Math.max(enMin(S.reveil), Math.min(maintenant(), finJour())), autres);
    vue.tache = id;
    formulaire(
      'heure',
      net(x.t),
      /* on propose l'heure déjà choisie, sinon la prochaine place libre */
      champ('h', 'À quelle heure ?', heureDe(id) || (libre === null ? '' : enHeure(libre)), 'type="time" required') +
        `<p class="p">Durée : ${heures(x.min)}.${x.statut || x.id.startsWith('c-') ? '' : ' Cette habitude gardera la même heure les autres jours.'}</p>`,
      'Enregistrer',
    );
    return false;
  },
  /* Une tâche a été glissée (js/composants/deplacer.js). apres et avant : ses nouvelles voisines. */
  deplacerTache(id, { apres, avant }) {
    const T = tachesDuJour().map((x) => ({ ...x, ok: estFait(x.id) })),
      x = T.find((y) => y.id === id),
      H = x && intercaler(x, apres, avant, T.filter((y) => y.debut !== null));
    if (!H) return dire('Pas assez de place avant ton coucher. La tâche reste où elle était.');
    S.glisse = 1;
    /* une routine garde son heure habituelle : elle ne bouge qu'aujourd'hui */
    S.decale = { jour: auj(), heures: { ...(S.decale?.jour === auj() ? S.decale.heures : {}) } };
    for (const k in H) {
      if (T.find((y) => y.id === k).statut) {
        S.heures[k] = H[k];
        delete S.decale.heures[k];
      } else S.decale.heures[k] = H[k];
    }
    const n = Object.keys(H).length - 1;
    dire(`Déplacée. Elle commence à ${H[id]}.${n ? (n > 1 ? ` ${n} autres tâches sont décalées.` : ' Une autre tâche est décalée.') : ''}`);
  },
  nuit() {
    formulaire(
      'nuit',
      'Mon réveil et mon coucher',
      champ('r', 'Je me réveille à', S.reveil, 'type="time" required') +
        champ('c', 'Je me couche à', S.coucher, 'type="time" required') +
        '<p class="p">La ligne du temps va de l’un à l’autre.</p>',
      'Enregistrer',
    );
    return false;
  },
  /* Tout placer : les tâches sans heure, à partir de maintenant (ou du réveil s'il est encore tôt). */
  placerTout() {
    const T = tachesDuJour(),
      R = placerTaches(
        T.filter((x) => x.debut === null && !estFait(x.id)),
        Math.max(enMin(S.reveil), maintenant()),
        T.filter((x) => x.debut !== null),
      );
    Object.assign(S.heures, R.heures);
    dire(R.reste ? `Plus assez de place ce soir pour ${R.reste} tâche${R.reste > 1 ? 's' : ''}.` : 'Tout est placé. Tu peux changer chaque heure.');
  },
  /* Après un retard : ce qui n'est pas fait part après maintenant, aujourd'hui seulement. */
  replacer() {
    const T = tachesDuJour(),
      R = enRetard(),
      N = placerTaches(
        R,
        maintenant(),
        T.filter((x) => x.debut !== null && !R.some((y) => y.id === x.id)),
      );
    S.decale = { jour: auj(), heures: { ...(S.decale?.jour === auj() ? S.decale.heures : {}), ...N.heures } };
    fermer();
    dire(
      N.reste
        ? `Plus assez de place aujourd’hui pour ${N.reste} tâche${N.reste > 1 ? 's' : ''}. Elle${N.reste > 1 ? 's' : ''} peu${N.reste > 1 ? 'vent' : 't'} attendre demain.`
        : 'La suite de ta journée est replacée.',
    );
  },
  /* — « J'ai pris du retard » : on allège la journée, sans reproche. */
  retard() {
    const L = aFaireAujourdhui();
    ouvrir(
      `<h2 style="font-size:24px">Pas grave. On réajuste.</h2><p>${L.length ? `Il te reste ${L.length} tâche${L.length > 1 ? 's' : ''}. Que veux-tu faire ?` : 'Tes tâches du jour sont faites. Tu n’es pas en retard.'}</p>${enRetard().length ? '<button class="verre large" data-a="replacer">Replacer la suite de ma journée</button>' : ''}${L.length ? '<button class="verre large" data-a="retardMode" data-id="leger">Garder seulement l’essentiel</button><button class="verre large" data-a="retardMode" data-id="court">J’ai 30 minutes</button><button class="verre large" data-a="retardMode" data-id="recup">Je suis épuisé, je récupère</button>' : ''}${BFERMER}`,
    );
    return false;
  },
  retardMode(id) {
    alleger(id);
    fermer();
    dire('Journée allégée. Demain, tout redevient normal.');
  },
  /* — Le bilan du soir. */
  bilan() {
    const T = toutDuJour(),
      n = T.filter((x) => estFait(x.id)).length;
    formulaire(
      'bilan',
      'Mon bilan du soir',
      `<p>Prévu : ${T.length}. Réalisé : ${n}.</p>${T.length > n ? '<p class="p">Demain matin, tu choisiras quoi faire de tes tâches non faites. Pour les routines, rien à rattraper.</p>' : ''}` +
        champ('t', 'Qu’as-tu appris aujourd’hui ?', '', 'required maxlength="200"') +
        champ('d', 'L’essentiel de demain (facultatif)', '', 'maxlength="90"'),
      'Enregistrer',
    );
    return false;
  },
});

Object.assign(ENVOIS, {
  /* la ligne du temps : l'heure d'une tâche, puis le réveil et le coucher */
  heure(f) {
    S.heures[vue.tache] = f.h;
    if (S.decale) delete S.decale.heures[vue.tache];
    dire('Heure enregistrée.');
  },
  nuit(f) {
    if (f.r === f.c) {
      dire('Choisis deux heures différentes.');
      return false;
    }
    S.reveil = f.r;
    S.coucher = f.c;
    dire('Ta journée va de ' + f.r + ' à ' + f.c + '.');
  },
  bilan(f) {
    S.bilans.push({ d: auj(), t: f.t });
    const t = f.d.trim();
    if (t) {
      /* l'essentiel de demain est une tâche posée sur demain ; une seule par jour.
         Après minuit, si on se couche tard, « demain » est déjà la date d'aujourd'hui. */
      choisirEssentiel(ajouterTache({ t, jour: maintenant() >= 1440 ? auj() : dans(1) }));
    }
    dire(t ? 'Bilan enregistré. Ton essentiel est posé pour demain.' : 'Bilan enregistré. Bonne soirée.');
  },
});
