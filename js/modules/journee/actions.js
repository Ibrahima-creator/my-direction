/* =====================================================================
   ACTIONS.JS : les boutons de l’Accueil
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { $, net } from '../../noyau/outils.js';
import { auj, dans, enHeure, enMin, heures } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS } from '../../noyau/registres.js';
import { dessiner } from '../../noyau/affichage.js';
import { ic } from '../../composants/icones.js';
import { coche } from '../../composants/boutons.js';
import { BFERMER, champ, dire, fermer, feuille, formulaire, ouvrir } from '../../composants/fenetres.js';
import { finJour, maintenant, placeLibre, placerTaches } from './horloge.js';
import { deviner, estFait } from '../taches/regles.js';
import { enRetard, heureDe, tachesDuJour, toutDuJour } from './regles.js';

Object.assign(ACTIONS, {
  /* — L'Accueil : choisir le mode. */
  mode(id) {
    S.mode = id;
  },
  /* — Toucher une évolution : on voit ses tâches du jour. */
  evolution(id) {
    const L = toutDuJour().filter((x) => x.e === id);
    ouvrir(
      `<div class="lig"><span class="pic">${ic(EVOLUTIONS[id].icone)}</span><h2 style="font-size:24px">Évolution ${EVOLUTIONS[id].nom.toLowerCase()}</h2></div><div>${L.map((x) => coche('faitFeuille', id + '.' + x.id, x.t, x.min + ' min', estFait(x.id))).join('') || '<p>Rien de prévu aujourd’hui. Le repos fait partie du chemin.</p>'}</div><div class="rang">${BFERMER}<button class="verre" data-a="versObjectifs" data-id="${id}">Mes objectifs</button></div>`,
    );
    return false;
  },
  /* Cocher depuis la fenêtre : on redessine l'écran derrière, puis la fenêtre. */
  faitFeuille(id) {
    const [e, t] = id.split('.');
    ACTIONS.fait(t);
    garder();
    dessiner();
    ACTIONS.evolution(e);
    return false;
  },
  versObjectifs: (id) => {
    vue.evo = id;
    vue.buts = 'tout';
    fermer();
    location.hash = 'objectifs';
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
        `<p class="p">Durée : ${heures(x.min)}.${x.prio || x.jour || x.id.startsWith('c-') ? '' : ' Cette habitude gardera la même heure les autres jours.'}</p>`,
      'Enregistrer',
    );
    $('form', feuille).insertAdjacentHTML(
      'afterend',
      `<div class="rang">${(x.prio || x.jour) && !estFait(id) ? `<button class="verre" data-a="lancerLigne" data-id="${id}">${ic('jouer')}Commencer</button>` : ''}${x.debut === null ? '' : `<button class="lien" data-a="sansHeure" data-id="${id}">Enlever l’heure</button>`}${S.priorites.some((p) => p.id === id) || S.planifies.some((p) => p.id === id) ? `<button class="lien" data-a="supprimer" data-id="${S.planifies.some((p) => p.id === id) ? 'plan' : 'priorite'}.${id}">Supprimer</button>` : ''}</div>`,
    );
    return false;
  },
  sansHeure(id) {
    delete S.heures[id];
    if (S.decale) delete S.decale.heures[id];
    fermer();
    dire('Heure enlevée. La tâche reste dans ta journée.');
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
    const L = S.priorites.filter((p) => !estFait(p.id));
    ouvrir(
      `<h2 style="font-size:24px">Pas grave. On réajuste.</h2><p>${L.length ? `Il te reste ${L.length} priorité${L.length > 1 ? 's' : ''}. Que veux-tu faire ?` : 'Tes priorités sont faites. Tu n’es pas en retard.'}</p>${enRetard().length ? '<button class="verre large" data-a="replacer">Replacer la suite de ma journée</button>' : ''}${L.length ? '<button class="verre large" data-a="retardMode" data-id="leger">Garder seulement l’essentiel</button><button class="verre large" data-a="retardMode" data-id="court">J’ai 30 minutes</button><button class="verre large" data-a="retardMode" data-id="recup">Je suis épuisé, je récupère</button>' : ''}${BFERMER}`,
    );
    return false;
  },
  retardMode(id) {
    S.mode = id;
    fermer();
    dire('Journée allégée. Rien n’est perdu.');
  },
  /* — Le bilan du soir. */
  bilan() {
    const T = toutDuJour(),
      n = T.filter((x) => estFait(x.id)).length;
    formulaire(
      'bilan',
      'Mon bilan du soir',
      `<p>Prévu : ${T.length}. Réalisé : ${n}.</p>${T.length > n ? '<p class="p">Tes tâches non faites t’attendent demain. Pour les habitudes, rien à rattraper.</p>' : ''}` +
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
      /* l'essentiel de demain est une tâche posée sur demain ; un seul à la fois */
      S.planifies.forEach((x) => delete x.ess);
      S.planifies.push({
        id: 'j' + Date.now().toString(36),
        t,
        e: deviner(t).e,
        min: 30,
        ess: 1,
        /* après minuit, si on se couche tard, « demain » est déjà la date d'aujourd'hui */
        jour: maintenant() >= 1440 ? auj() : dans(1),
      });
    }
    dire(t ? 'Bilan enregistré. Ton essentiel est posé pour demain.' : 'Bilan enregistré. Bonne soirée.');
  },
});
