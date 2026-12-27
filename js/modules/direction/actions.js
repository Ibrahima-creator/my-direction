/* =====================================================================
   ACTIONS.JS : les boutons des objectifs, des projets et de l’agenda
   ===================================================================== */
import { net } from '../../noyau/outils.js';
import { auj, dans, plusJours } from '../../noyau/dates.js';
import { S, sansId, vue } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { dessiner } from '../../noyau/affichage.js';
import { ic } from '../../composants/icones.js';
import { coche } from '../../composants/boutons.js';
import { BFERMER, champ, dire, formulaire, ouvrir } from '../../composants/fenetres.js';
import { deviner, quand } from '../taches/regles.js';
import { but, changerDate } from './regles.js';

Object.assign(ACTIONS, {
  /* — Les objectifs : filtrer, cocher, ouvrir, modifier. */
  vueButs(id) {
    vue.buts = id;
  },
  filtreEvo(id) {
    vue.evo = vue.evo === id ? '' : id;
  },
  butFait(id) {
    const g = but(id);
    g.ok = g.ok ? 0 : 1;
  },
  ouvrirBut(id) {
    const g = but(id),
      R = S.habitudes.filter((h) => h.but === id);
    ouvrir(
      `<h2 style="font-size:24px">${net(g.t)}</h2><ol class="ech">${['À terme', 'Dans 1 an', 'Dans 6 mois', 'Ce mois-ci', 'Cette semaine'].map((n, i) => `<li><small>${n}</small><b>${net(g.ech[i] || 'À définir')}</b></li>`).join('')}</ol><div><h2>Les habitudes qui m’y mènent</h2>${R.map((h) => `<p style="padding-top:var(--e8)">${net(h.t)}, ${[...h.j].filter((x) => x === '1').length} fois par semaine</p>`).join('') || '<p class="p" style="padding-top:var(--e8)">Aucune pour l’instant.</p>'}</div><div class="rang">${BFERMER}<button class="verre" data-a="modifierBut" data-id="${id}">Modifier</button></div><button class="lien" data-a="supprimer" data-id="but.${id}">${ic('poubelle')}Supprimer cet objectif</button>`,
    );
    return false;
  },
  modifierBut(id) {
    const g = but(id);
    vue.but = id;
    formulaire(
      'but',
      'Modifier mon objectif',
      champ('t', 'Objectif', g.t, 'required') +
        ['À terme', 'Dans 1 an', 'Dans 6 mois', 'Ce mois-ci', 'Cette semaine']
          .map((n, i) => champ('e' + i, n, g.ech[i]))
          .join(''),
      'Enregistrer',
    );
    return false;
  },
  /* La liste des objectifs du mois ou de la semaine, pour en supprimer un. */
  gererButs(h) {
    ouvrir(
      `<h2>Supprimer un objectif</h2>${S.buts
        .filter((g) => g.h === h)
        .map(
          (g) =>
            `<div class="lig"><span style="flex:1">${net(g.t)}</span><button class="verre rond petit" data-a="supprimer" data-id="but.${g.id}" aria-label="Supprimer ${net(g.t)}">${ic('poubelle')}</button></div>`,
        )
        .join('')}${BFERMER}`,
    );
    return false;
  },
  recapVu() {
    vue.recap = null;
  },
  /* — Les projets : filtrer, ouvrir, cocher un jalon, créer. */
  vueProjets(id) {
    vue.projets = id;
  },
  ouvrirProjet(id) {
    const p = S.projets.find((x) => x.id === id);
    ouvrir(
      `<h2 style="font-size:24px">${net(p.t)}</h2><p>${net(p.d)}</p><div>${p.jalons.map((j, i) => coche('jalon', id + '.' + i, j[0], '', j[1], `<b class="num">${i + 1}</b>`)).join('')}</div>${BFERMER}`,
    );
    return false;
  },
  /* id vaut « a.2 » : le projet a, jalon numéro 2. split('.') sépare les deux. */
  jalon(id) {
    const [p, i] = id.split('.'),
      x = S.projets.find((y) => y.id === p);
    x.jalons[i][1] = x.jalons[i][1] ? 0 : 1;
    if (x.etat === 'Planifié') x.etat = 'En cours';
    garder();
    dessiner();
    return ACTIONS.ouvrirProjet(p);
  },
  nouveauProjet: () => {
    formulaire(
      'projet',
      'Nouveau projet',
      champ('t', 'Nom du projet', '', 'required maxlength="60"') +
        champ('d', 'Quel résultat veux-tu ?') +
        champ('date', 'Pour quand ?', dans(30), 'type="date" required') +
        `<label for="j">Les étapes, une par ligne<textarea id="j" name="j" style="min-height:120px" required></textarea></label>`,
      'Créer',
    );
    return false;
  },
  /* — Le calendrier : toucher un jour, changer de mois, placer ou enlever une date. */
  calJour(id) {
    vue.jour = id;
  },
  vueAgenda(id) {
    vue.agenda = id;
    vue.mois = (+vue.jour.slice(0, 4) - new Date().getFullYear()) * 12 + +vue.jour.slice(5, 7) - 1 - new Date().getMonth();
  },
  calSemaine(id) {
    vue.jour = plusJours(vue.jour, +id);
  },
  calMois(id) {
    vue.mois += +id;
  },
  calAuj() {
    vue.mois = 0;
    vue.jour = auj();
  },
  calPlacer(id) {
    /* une idée de « Plus tard » devient une tâche de ce jour ; une priorité reçoit une date limite */
    if (id[0] === 't') {
      const [t] = S.plusTard.splice(id.slice(2), 1);
      S.planifies.push({ id: 'j' + Date.now().toString(36), t, e: deviner(t).e, min: 30, jour: vue.jour });
      dire('Tâche planifiée.');
      return;
    }
    changerDate(id, vue.jour);
    dire('Date limite : ' + quand(vue.jour).toLowerCase() + '.');
  },
  calRetirer(id) {
    changerDate(id, '');
    dire('Date enlevée. La tâche reste dans ta liste.');
  },
});

Object.assign(SUPPRIMABLES, {
  projet: {
    trouver: (id) => S.projets.find((x) => x.id === id).t,
    effet: 'Le projet et ses jalons seront effacés. On ne peut pas revenir en arrière.',
    enlever: (id) => sansId('projets', id),
  },
  but: {
    trouver: (id) => but(id).t,
    effet: 'L’objectif sera effacé. Tes tâches et tes routines restent.',
    enlever: (id) => sansId('buts', id),
  },
});

Object.assign(ENVOIS, {
  but(f) {
    const g = but(vue.but);
    g.t = f.t;
    g.ech = [f.e0, f.e1, f.e2, f.e3, f.e4];
  },
  projet(f) {
    S.projets.push({
      id: Date.now().toString(36),
      t: f.t,
      d: f.d,
      ic: 'drapeau',
      etat: 'Planifié',
      date: f.date,
      but: '',
      jalons: f.j
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => [x, 0]),
    });
    vue.projets = 'Tous';
  },
});
