/* =====================================================================
   ACTIONS.JS : les boutons des objectifs, des projets et de l’agenda
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { net } from '../../noyau/outils.js';
import { auj, dans, plusJours } from '../../noyau/dates.js';
import { S, sansId, vue } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { dessiner } from '../../noyau/affichage.js';
import { ic } from '../../composants/icones.js';
import { coche, ligneDouble } from '../../composants/boutons.js';
import { BFERMER, champ, choixEvo, dire, formulaire, ouvrir } from '../../composants/fenetres.js';
import { deviner, quand } from '../taches/regles.js';
import { accorder, but, changerDate, dateDe, decouper, dureeDe, DUREES, etapesDe, lireQuantite, rythme } from './regles.js';

Object.assign(ACTIONS, {
  /* — Les objectifs : filtrer par durée ou par évolution, cocher. */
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
  /* — La fiche d'un objectif : on descend de lui jusqu'à aujourd'hui, du plus proche au plus lointain. */
  ouvrirBut(id) {
    const g = but(id),
      E = etapesDe(id),
      R = S.habitudes.filter((h) => h.but === id),
      T = [...S.priorites, ...S.planifies.filter((x) => x.jour === auj())].filter((x) => x.but === id),
      ligne = (L) => L.map((x) => `<b>${net(x.t)}</b>`).join('');
    /* une marche par durée plus courte que la sienne */
    const marches = DUREES.filter((d) => d.jours < dureeDe(g.h).jours).map((d) => {
      const L = E.filter((x) => x.h === d.h);
      return `<li><small>${d.titre}</small>${L.map((x) => ligneDouble('ouvrirBut', 'etapeFaite', { ...x, sous: x.date && !x.ok ? quand(x.date) : '' })).join('') || `<button class="lien" data-a="nouveauBut" data-id="${d.h}.${id}">${ic('plus')}Ajouter une étape</button>`}</li>`;
    });
    ouvrir(
      `<div class="lig" style="--c:var(--${g.e})"><span class="signe">${ic(EVOLUTIONS[g.e].icone)}</span><h2 style="font-size:24px">${net(g.t)}</h2></div>
<p class="p">${[dureeDe(g.h).titre, g.date ? quand(g.date).toLowerCase() : '', but(g.but) ? 'pour : ' + net(but(g.but).t) : ''].filter(Boolean).join(' · ')}</p>
${g.ech?.[0] ? `<p><small>Pourquoi c’est important</small><br><b>${net(g.ech[0])}</b></p>` : ''}${g.ech?.[1] ? `<p><small>Dans 1 an</small><br><b>${net(g.ech[1])}</b></p>` : ''}
${rythme(g) ? `<p><small>Le bon rythme</small><br><b>${net(rythme(g))}</b></p>` : ''}
<ol class="ech"><li><small>Aujourd’hui</small>${ligne(T)}<button class="lien" data-a="planifier" data-id="but.${id}">${ic('plus')}Ajouter une tâche</button></li>${marches.join('')}<li><small>${dureeDe(g.h).titre}</small><b>${net(g.t)}</b></li></ol>
${R.length ? `<div><h2>Les routines qui m’y mènent</h2>${R.map((h) => `<p style="padding-top:var(--e8)">${net(h.t)}, ${[...h.j].filter((x) => x === '1').length} fois par semaine</p>`).join('')}</div>` : ''}
<div class="rang">${BFERMER}<button class="verre" style="flex:1" data-a="modifierBut" data-id="${id}">${ic('plume')}Modifier</button></div><button class="lien" data-a="supprimer" data-id="but.${id}">${ic('poubelle')}Supprimer cet objectif</button>`,
    );
    return false;
  },
  /* Cocher une étape depuis la fiche : on redessine l'écran derrière, puis la fiche. */
  etapeFaite(id) {
    ACTIONS.butFait(id);
    garder();
    dessiner();
    return ACTIONS.ouvrirBut(but(id).but);
  },
  /* — Créer un objectif. id vaut « mois », ou « mois.g1 » pour une étape de l'objectif g1. */
  nouveauBut(id) {
    const [h, parent] = id.split('.');
    vue.but = '';
    vue.duree = h;
    vue.parent = parent || '';
    formulaire(
      'but',
      parent ? 'Nouvelle étape' : 'Nouvel objectif',
      champ('t', 'Quel objectif ?', '', 'required maxlength="90" autocomplete="off"') +
        champ('date', 'Pour quand ?', dateDe(h), 'type="date"') +
        (parent ? '' : choixEvo('men')) +
        (h === 'semaine' ? '' : champ('combien', 'Combien en tout ? (facultatif)', '', 'placeholder="Exemple : 1000 versets, 12 livres" maxlength="50" autocomplete="off"') +
        '<p class="p">Avec un nombre, l’objectif est découpé pour toi, jusqu’à la semaine.</p>'),
      'Ajouter',
    );
    return false;
  },
  modifierBut(id) {
    const g = but(id);
    vue.but = id;
    formulaire(
      'but',
      'Modifier mon objectif',
      champ('t', 'Objectif', g.t, 'required maxlength="90"') +
        champ('date', 'Pour quand ?', g.date || '', 'type="date"') +
        choixEvo(g.e) +
        (g.h === 'long' ? champ('pourquoi', 'Pourquoi c’est important ? (facultatif)', g.ech?.[0] || '') : '') +
        (g.ech?.[1] ? champ('an', 'Dans 1 an', g.ech[1]) : ''),
      'Enregistrer',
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
    effet: 'L’objectif et ses étapes seront effacés. Tes tâches et tes routines restent.',
    enlever: (id) => (S.buts = S.buts.filter((g) => g.id !== id && g.but !== id)),
  },
});

Object.assign(ENVOIS, {
  but(f) {
    const t = f.t.trim();
    if (!t) return false;
    if (vue.but) {
      const g = but(vue.but);
      Object.assign(g, { t, date: f.date, e: f.evo });
      if ('pourquoi' in f) g.ech = [f.pourquoi.trim(), f.an?.trim() || '', '', '', ''];
      dire('C’est enregistré.');
      return;
    }
    const id = 'b' + Date.now().toString(36),
      e = but(vue.parent)?.e || f.evo || 'men',
      q = lireQuantite(f.combien);
    S.buts.push({ id, h: vue.duree, e, t, but: vue.parent, date: f.date, ...q });
    if (!q) {
      dire('Objectif ajouté.');
      return;
    }
    /* un nombre a été donné : une étape par durée plus courte, jamais après la fin de l'objectif */
    const E = decouper(q.nb, vue.duree);
    for (const x of E)
      S.buts.push({
        id: `${id}-${x.h}`,
        h: x.h,
        e,
        t: accorder(x.nb, q.u),
        but: id,
        date: f.date && f.date < dateDe(x.h) ? f.date : dateDe(x.h),
        nb: x.nb,
        u: q.u,
      });
    dire(E.length ? 'Ton objectif est découpé. Touche-le pour voir ses étapes.' : 'Objectif ajouté.');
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
