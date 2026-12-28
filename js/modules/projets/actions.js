/* =====================================================================
   ACTIONS.JS : les boutons des projets, de leurs phases et de leurs étapes
   ===================================================================== */
import { $, net } from '../../noyau/outils.js';
import { auj, dans } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { dessiner } from '../../noyau/affichage.js';
import { ic } from '../../composants/icones.js';
import { champ, dire, feuille, formulaire, ouvrir } from '../../composants/fenetres.js';
import { deplacer, trouverTache } from '../taches/regles.js';
import { choixQuand, jourChoisi } from '../taches/ecran.js';
import { direPlace } from '../taches/actions.js';
import {
  ajouterEtape, changerFin, enleverProjet, erreurPhases, phaseActuelle, phaseEnPlus, phaseFinie, projetDe, proposerPhases, rangerPhases, relierProjet,
} from './regles.js';
import { champsPhases, ficheProjet } from './ecran.js';

/* Ranger, redessiner l'écran derrière, puis revenir à la fiche du projet. */
const revenirProjet = (p) => {
  garder();
  dessiner();
  return ACTIONS.ouvrirProjet(p.id);
};
/* L'objectif relié, facultatif. On propose ceux qui sont encore à atteindre, et celui déjà choisi. */
const choixBut = (id) => {
  const L = S.buts.filter((g) => !g.ok || g.id === id);
  return L.length
    ? `<label for="but">Pour quel objectif ? (facultatif)<select id="but" name="but"><option value="">Aucun</option>${L.map((g) => `<option value="${g.id}" ${g.id === id ? 'selected' : ''}>${net(g.t)}</option>`).join('')}</select></label>`
    : '';
};
const champsProjet = (p, plus = '') =>
  champ('t', 'Nom du projet', p.t, 'required maxlength="60" autocomplete="off"') +
  champ('d', 'Quel résultat veux-tu ?', p.d, 'maxlength="200"') +
  champ('date', 'Pour quand ?', p.date, `type="date" required ${plus}`) +
  choixBut(p.but);
/* Pendant qu'on règle les phases, elles attendent dans vue.phases. Rien ne change avant « Enregistrer ». */
const montrerPhases = () => formulaire('phases', 'Les phases du projet', champsPhases(vue.phases), 'Enregistrer');
const lirePhases = () => {
  vue.phases = vue.phases.map((x, i) => ({ ...x, t: $('#t' + i, feuille).value, fin: $('#f' + i, feuille).value }));
};

Object.assign(ACTIONS, {
  vueProjets(id) {
    vue.projets = id;
  },
  ouvrirProjet(id) {
    ouvrir(ficheProjet(projetDe(id)));
    return false;
  },
  /* Cocher une étape dans la fiche : c'est la même tâche que dans la journée.
     Les phases dépliées le restent, sauf celle qui vient de finir : elle se replie et la suivante s'ouvre. */
  etapeProjet(id) {
    const p = projetDe(trouverTache(id).projet),
      haut = feuille.scrollTop,
      ouvertes = [...feuille.querySelectorAll('details[open]')].map((d) => d.dataset.phase),
      finies = p.phases.filter((ph) => phaseFinie(p, ph)).map((ph) => ph.id);
    ACTIONS.fait(id);
    garder();
    dessiner();
    const vientDeFinir = p.phases.filter((ph) => phaseFinie(p, ph) && !finies.includes(ph.id)).map((ph) => ph.id);
    ouvrir(ficheProjet(p, [...ouvertes.filter((x) => !vientDeFinir.includes(x)), phaseActuelle(p)?.id]));
    feuille.scrollTop = haut;
    return false;
  },
  /* — « Ajouter à ma journée » : choisir le jour. L'étape elle-même reçoit ce jour, on ne la copie pas. */
  placerEtape(id) {
    vue.tache = id;
    formulaire('placerEtape', 'Ajouter à ma journée', `<p><b>${net(trouverTache(id).t)}</b></p>` + choixQuand(auj()), 'Ajouter');
    return false;
  },
  /* — Ajouter une ou plusieurs étapes, une par ligne. */
  nouvelleEtape(id) {
    const p = projetDe(id),
      ici = phaseActuelle(p)?.id;
    vue.projet = id;
    formulaire(
      'etapes',
      'Ajouter une étape',
      `<label for="lignes">Que faut-il faire ?<textarea id="lignes" name="lignes" class="court" required maxlength="2000" placeholder="Une étape par ligne"></textarea></label>` +
        (p.phases.length
          ? `<label for="phase">Dans quelle phase ?<select id="phase" name="phase">${p.phases.map((ph) => `<option value="${ph.id}" ${ph.id === ici ? 'selected' : ''}>${net(ph.t)}</option>`).join('')}</select></label>`
          : ''),
      'Ajouter',
    );
    return false;
  },
  nouveauProjet() {
    vue.projet = '';
    formulaire('projet', 'Nouveau projet', champsProjet({ t: '', d: '', date: dans(30), but: '' }, `min="${auj()}"`), 'Continuer');
    return false;
  },
  modifierProjet(id) {
    const p = projetDe(id);
    vue.projet = id;
    formulaire('projet', 'Modifier mon projet', champsProjet(p), 'Enregistrer');
    $('form', feuille).insertAdjacentHTML(
      'afterend',
      `<div class="rang"><button class="lien" data-a="modifierPhases" data-id="${id}">${ic('couches')}${p.phases.length ? 'Modifier les phases' : 'Découper en phases'}</button><button class="lien" data-a="supprimer" data-id="projet.${id}">${ic('poubelle')}Supprimer le projet</button></div>`,
    );
    return false;
  },
  /* — Les phases : renommer, changer les dates, ajouter, enlever. Un projet sans phases en reçoit quatre, proposées. */
  modifierPhases(id) {
    const p = projetDe(id);
    vue.projet = id;
    vue.phases = p.phases.length ? p.phases : proposerPhases(auj(), p.date);
    if (!vue.phases.length) vue.phases = phaseEnPlus([], auj(), p.date || dans(30));
    montrerPhases();
    return false;
  },
  phasePlus() {
    lirePhases();
    const p = projetDe(vue.projet);
    vue.phases = phaseEnPlus(vue.phases, p.debut, vue.phases.at(-1)?.fin || p.date || dans(30));
    montrerPhases();
    $('#t' + (vue.phases.length - 1), feuille).focus();
    return false;
  },
  phaseMoins(i) {
    lirePhases();
    const fin = vue.phases.at(-1).fin;
    vue.phases = vue.phases.filter((_, n) => n !== +i);
    /* la dernière enlevée : celle d'avant va maintenant jusqu'à la fin du projet */
    if (vue.phases.length) vue.phases.at(-1).fin = fin;
    montrerPhases();
    return false;
  },
});

Object.assign(SUPPRIMABLES, {
  projet: {
    trouver: (id) => projetDe(id).t,
    effet: 'Le projet et ses étapes pas encore faites seront effacés, même celles déjà dans ta journée. Ce que tu as terminé reste dans Ma progression.',
    enlever: enleverProjet,
  },
});

Object.assign(ENVOIS, {
  /* Créer ou modifier. À la création, un projet de plus de dix jours montre ensuite les phases proposées. */
  projet(f) {
    const t = f.t.trim(),
      d = f.d.trim(),
      but = f.but || '';
    if (!t) return false;
    if (vue.projet) {
      const p = projetDe(vue.projet),
        bouge = p.phases.length && f.date !== p.date;
      Object.assign(p, { t, d });
      changerFin(p, f.date);
      relierProjet(p, but);
      if (bouge) dire('La fin a changé. Vérifie aussi les dates de tes phases.');
      return bouge ? undefined : revenirProjet(p);
    }
    const p = { id: 'p' + Date.now().toString(36), t, d, ic: 'drapeau', etat: 'Planifié', debut: auj(), date: f.date, but, phases: proposerPhases(auj(), f.date) };
    S.projets.push(p);
    vue.projets = 'Tous';
    if (!p.phases.length) return revenirProjet(p);
    garder();
    dessiner();
    return ACTIONS.modifierPhases(p.id);
  },
  phases() {
    lirePhases();
    const erreur = erreurPhases(vue.phases);
    if (erreur) {
      $('#erreurPhases').textContent = erreur;
      return false;
    }
    const p = projetDe(vue.projet);
    rangerPhases(p, vue.phases);
    return revenirProjet(p);
  },
  etapes(f) {
    const p = projetDe(vue.projet),
      L = f.lignes.split('\n').map((x) => x.trim().slice(0, 90)).filter(Boolean);
    if (!L.length) return false;
    for (const t of L) ajouterEtape(p, t, f.phase);
    return revenirProjet(p);
  },
  placerEtape(f) {
    const x = trouverTache(vue.tache);
    deplacer(x, jourChoisi(f));
    direPlace(x);
  },
});
