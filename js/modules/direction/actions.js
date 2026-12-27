/* =====================================================================
   ACTIONS.JS : les boutons des objectifs, des projets et de l’agenda
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { net, pct } from '../../noyau/outils.js';
import { auj, dans, jolieDate } from '../../noyau/dates.js';
import { S, sansId, vue } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { dessiner } from '../../noyau/affichage.js';
import { ic } from '../../composants/icones.js';
import { coche, ligneDouble } from '../../composants/boutons.js';
import { jauge } from '../../composants/jauges.js';
import { BFERMER, champ, choixEvo, dire, fermer, formulaire, ouvrir } from '../../composants/fenetres.js';
import { ajouterTache, deplacer, estAFaire, quand, trouverTache } from '../taches/regles.js';
import { choixQuand, jourChoisi } from '../taches/ecran.js';
import { direPlace } from '../taches/actions.js';
import {
  accorder, aPlacer, avancee, avanceeCourte, avancer, but, creerRoutine, dateDe, decouper, descendants, dureeDe, DUREES, enCours, enleverBut, enPause, enTache, etapesDe,
  lireQuantite, noterFait, parents, partPour, QUANTITE, rythme, titrePart,
} from './regles.js';
import { detailJour } from './calendrier.js';

/* Le champ « 1000 versets ». Il doit commencer par un nombre. */
const champCombien = (valeur) =>
  champ('combien', 'Combien en tout ? (facultatif)', valeur, `placeholder="Exemple : 1000 versets, 12 livres" maxlength="50" autocomplete="off" pattern="${QUANTITE}" title="Commence par un nombre, comme 1000 versets"`);
/* « Combien de fois par semaine ? » : l'application ne peut pas le deviner, alors elle le demande. */
const champFois = () =>
  `<label for="fois">Combien de fois par semaine ?<select id="fois" name="fois"><option value="">Je ne sais pas encore</option>${[1, 2, 3, 4, 5, 6, 7].map((n) => `<option value="${n}">${n === 7 ? 'Tous les jours' : n + ' fois'}</option>`).join('')}</select></label><p class="p">Si tu choisis, l’objectif se place tout seul dans tes journées.</p>`;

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
  /* — La fiche d'un objectif : où il en est, puis on descend de lui jusqu'à aujourd'hui. */
  ouvrirBut(id) {
    const g = but(id),
      E = etapesDe(id),
      R = S.habitudes.filter((h) => h.but === id),
      attend = enPause(g),
      famille = new Set([id, ...descendants(id).map((x) => x.id)]),
      /* ses tâches et celles de ses étapes, de la plus proche à la plus lointaine */
      T = S.taches.filter((x) => estAFaire(x) && famille.has(x.but)).sort((a, b) => (a.jour || '9').localeCompare(b.jour || '9')),
      jourDe = (x) => (x.jour === auj() ? '' : x.jour ? (x.jour < auj() ? 'À reprendre' : jolieDate(x.jour)) : 'Plus tard');
    /* une marche par durée plus courte que la sienne */
    const marches = DUREES.filter((d) => d.jours < dureeDe(g.h).jours).map((d) => {
      const L = E.filter((x) => x.h === d.h),
        sous = (x) => [avanceeCourte(x), x.pause ? 'en pause' : x.date && !x.ok ? quand(x.date) : ''].filter(Boolean).join(' · ');
      return `<li><small>${d.titre}</small>${L.map((x) => ligneDouble('ouvrirBut', 'etapeFaite', { ...x, sous: sous(x) })).join('')}${L.some(enCours) || attend ? '' : `<button class="lien" data-a="nouveauBut" data-id="${d.h}.${id}">${ic('plus')}Ajouter une étape</button>`}</li>`;
    });
    ouvrir(
      `<div class="lig" style="--c:var(--${g.e})"><span class="signe">${ic(EVOLUTIONS[g.e].icone)}</span><h2 style="font-size:24px">${net(g.t)}</h2></div>
<p class="p">${[attend ? 'En pause' : '', dureeDe(g.h).titre, g.date && !attend ? quand(g.date).toLowerCase() : '', but(g.but) ? 'pour : ' + net(but(g.but).t) : ''].filter(Boolean).join(' · ')}</p>
${g.nb ? `<div class="avancee"><b>${net(avancee(g))}</b>${jauge(Math.min(100, pct(g.fait || 0, g.nb)))}${rythme(g) && !g.ok && !attend ? `<small>${net(rythme(g))} pour finir à temps</small>` : ''}${g.ok || attend ? '' : `<button class="verre" data-a="noterAvancee" data-id="${id}">${ic('plus')}Noter mon avancée</button>`}</div>` : ''}
${attend ? (g.pause ? `<button class="verre principal large" data-a="pauseBut" data-id="${id}">${ic('jouer')}Reprendre cet objectif</button>` : '') : g.ok ? '' : `<button class="verre principal large" data-a="placerBut" data-id="${id}">${ic('date')}Ajouter à ma journée</button>`}
${g.ech?.[0] ? `<p><small>Pourquoi c’est important</small><br><b>${net(g.ech[0])}</b></p>` : ''}${g.ech?.[1] ? `<p><small>Dans 1 an</small><br><b>${net(g.ech[1])}</b></p>` : ''}
<ol class="ech"><li><small>Mes tâches</small>${T.map((x) => `<button class="coche" data-a="ouvrirTache" data-id="${x.id}"><span><b>${net(x.t)}</b>${jourDe(x) ? `<small>${jourDe(x)}</small>` : ''}</span>${ic('droite')}</button>`).join('')}<button class="lien" data-a="planifier" data-id="but.${id}">${ic('plus')}Écrire une tâche</button></li>${marches.join('')}<li><small>${dureeDe(g.h).titre}</small><b>${net(g.t)}</b></li></ol>
${R.length ? `<div><h2>Les routines qui m’y mènent</h2>${R.map((h) => `<p style="padding-top:var(--e8)">${net(h.t)}, ${[...h.j].filter((x) => x === '1').length} fois par semaine</p>`).join('')}</div>` : ''}
<div class="rang">${BFERMER}<button class="verre" style="flex:1" data-a="modifierBut" data-id="${id}">${ic('plume')}Modifier</button></div><div class="rang">${attend || g.ok ? '' : `<button class="lien" data-a="pauseBut" data-id="${id}">Mettre en pause</button>`}<button class="lien" data-a="supprimer" data-id="but.${id}">${ic('poubelle')}Supprimer cet objectif</button></div>`,
    );
    return false;
  },
  /* — « Noter mon avancée » : on écrit ce qu'on a fait en plus. */
  noterAvancee(id) {
    const g = but(id);
    vue.but = id;
    formulaire(
      'avancee',
      'Noter mon avancée',
      `<p>Tu en es à ${net(avancee(g))}.</p>` +
        champ('n', `Combien en plus ? (${net(g.u)})`, '', 'type="number" inputmode="numeric" min="1" max="999999" step="1" required autocomplete="off"') +
        (parents(g).some((x) => x.u === g.u) || descendants(id).some((x) => x.u === g.u) ? '<p class="p">La semaine, le mois et l’année suivent.</p>' : ''),
      'Noter',
    );
    return false;
  },
  /* — Mettre de côté, puis reprendre. Rien n'est effacé, et les tâches déjà prévues ne bougent pas. */
  pauseBut(id) {
    const g = but(id);
    if (g.pause) delete g.pause;
    else g.pause = 1;
    fermer();
    dire(g.pause ? 'En pause, en bas des Objectifs. Tes tâches restent.' : 'C’est repris. Vérifie sa date si besoin.');
  },
  /* — « Ajouter à ma journée » : choisir une étape et un jour, sans rien réécrire. */
  placerBut(id) {
    const L = aPlacer(but(id));
    formulaire(
      'placerBut',
      'Ajouter à ma journée',
      (L.length > 1
        ? `<label for="quoi">Quelle étape ?<select id="quoi" name="quoi">${L.map((x) => `<option value="${x.id}">${net(enTache(x))}</option>`).join('')}</select></label>`
        : `<p><b>${net(enTache(L[0]))}</b></p><input type="hidden" name="quoi" value="${L[0].id}">`) + choixQuand(auj()),
      'Ajouter',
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
    /* sous un objectif qui a un nombre, l'étape est déjà remplie avec sa part : 20 versets pour la semaine */
    const g = but(parent),
      n = partPour(g, h),
      part = n ? accorder(n, g.u) : '';
    formulaire(
      'but',
      parent ? 'Nouvelle étape' : 'Nouvel objectif',
      champ('t', 'Quel objectif ?', n ? titrePart(g, n) : '', 'required maxlength="90" autocomplete="off"') +
        champ('date', 'Pour quand ?', dateDe(h), 'type="date"') +
        (parent ? '' : choixEvo('men')) +
        champCombien(part) +
        (h === 'semaine' || part ? '' : '<p class="p">Avec un nombre, l’objectif est découpé pour toi, jusqu’à la semaine.</p>') +
        (parent ? '' : champFois()),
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
        champCombien(g.nb ? `${g.nb} ${g.u}` : '') +
        (g.nb ? champ('fait', 'Où j’en suis', String(g.fait || 0), 'type="number" inputmode="numeric" min="0" max="999999" step="1" required') : '') +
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
  /* — Le calendrier : toucher un jour ouvre sa fiche ; changer de mois, placer ou enlever une date. */
  calJour(jour) {
    ouvrir(detailJour(jour));
    return false;
  },
  calMois(id) {
    vue.mois += +id;
  },
  calAuj() {
    vue.mois = 0;
  },
  /* id vaut « 2026-12-30.p1 » : une tâche de « Plus tard » reçoit ce jour. */
  calPlacer(id) {
    const [jour, ref] = id.split('.');
    deplacer(trouverTache(ref), jour);
    fermer();
    dire('Prévue le ' + jolieDate(jour) + '.');
  },
  calRetirer(id) {
    trouverTache(id).date = '';
    fermer();
    dire('Date limite enlevée. La tâche reste dans ta liste.');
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
    effet: 'L’objectif et toutes ses étapes seront effacés. Tes tâches, tes routines et tes projets restent. Pour le garder de côté, choisis plutôt « Mettre en pause ».',
    enlever: enleverBut,
  },
});

Object.assign(ENVOIS, {
  but(f) {
    const t = f.t.trim();
    if (!t) return false;
    if (vue.but) {
      const g = but(vue.but);
      Object.assign(g, { t, date: f.date, e: f.evo });
      /* le nombre à atteindre, puis où on en est. Sans nombre, il n'y a plus rien à compter. */
      const q = lireQuantite(f.combien);
      if (q) {
        Object.assign(g, q);
        if ('fait' in f) noterFait(g, +f.fait);
      } else for (const k of ['nb', 'u', 'fait']) delete g[k];
      if ('pourquoi' in f) g.ech = [f.pourquoi.trim(), f.an?.trim() || '', '', '', ''];
      dire('C’est enregistré.');
      return;
    }
    const id = 'b' + Date.now().toString(36),
      e = but(vue.parent)?.e || f.evo || 'men',
      q = lireQuantite(f.combien);
    const g = { id, h: vue.duree, e, t, but: vue.parent, date: f.date, ...q };
    S.buts.push(g);
    /* un nombre de fois a été choisi : une routine reliée à lui, posée sur les bons jours */
    const routine = +f.fois ? creerRoutine(g, +f.fois) : null,
      enPlus = routine ? ` « ${routine.t} » est dans Mes routines.` : '';
    /* une étape qui compte la même chose que son objectif fait déjà partie d'un découpage */
    if (!q || but(vue.parent)?.u === q.u) {
      dire((vue.parent ? 'Étape ajoutée.' : 'Objectif ajouté.') + enPlus);
      return;
    }
    /* un nombre a été donné : une étape par durée plus courte, jamais après la fin de l'objectif */
    const E = decouper(q.nb, vue.duree);
    for (const x of E)
      S.buts.push({
        id: `${id}-${x.h}`,
        h: x.h,
        e,
        t: titrePart(g, x.nb),
        but: id,
        date: f.date && f.date < dateDe(x.h) ? f.date : dateDe(x.h),
        nb: x.nb,
        u: q.u,
      });
    dire((E.length ? 'Ton objectif est découpé. Touche-le pour voir ses étapes.' : 'Objectif ajouté.') + enPlus);
  },
  avancee(f) {
    const g = but(vue.but);
    avancer(g, +f.n);
    dire(g.ok ? 'Bravo, objectif atteint !' : `C’est noté : ${avancee(g)}.`);
  },
  placerBut(f) {
    const g = but(f.quoi),
      t = enTache(g),
      jour = jourChoisi(f),
      /* la même tâche attend déjà ? On la déplace, pour ne pas l'avoir en double. */
      deja = S.taches.find((x) => estAFaire(x) && x.but === g.id && x.t === t);
    if (deja) deplacer(deja, jour);
    direPlace(deja || ajouterTache({ t, e: g.e, but: g.id, jour }));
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
