/* =====================================================================
   ECRAN.JS : les écrans Objectifs et Projets
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { net, pct } from '../../noyau/outils.js';
import { auj, heures, jolieDate } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { goutte, ligneDouble, quatre, tete } from '../../composants/boutons.js';
import { jauge } from '../../composants/jauges.js';
import { duree, estFait, quand } from '../taches/regles.js';
import { heureDe, toutDuJour } from '../journee/regles.js';
import { avancee, avanceeCourte, but, dureeDe, DUREES, enPause, etapesDe, parents, pourcent, routinesSemaine } from './regles.js';
import { bandeSemaine, calendrier, datesSemaine } from './calendrier.js';

/* LES DURÉES DE LA BARRE, de la plus lointaine à la plus proche : Année, 6 mois, 3 mois, Mois, Semaine, Jour. */
const CHOIX = [...[...DUREES].reverse().map((d) => [d.h, d.court]), ['jour', 'Jour']];
/* Le petit texte sous un objectif : à quoi il mène, sinon où il en est. Sa date seulement si elle est passée. */
const sousBut = (g) => {
  const E = etapesDe(g.id).filter((x) => !x.pause),
    n = E.filter((x) => x.ok).length;
  return [
    but(g.but) ? 'Pour : ' + but(g.but).t : avanceeCourte(g) || (E.length ? `${n} étape${n > 1 ? 's' : ''} sur ${E.length}` : ''),
    g.date && g.date < auj() && !g.ok ? quand(g.date) : '',
  ]
    .filter(Boolean)
    .join(' · ');
};
/* La barre et le pourcentage, sous le texte. Rien à compter : rien à montrer. */
const mesure = (n) => (n === null ? '' : `<span class="mesure">${jauge(n)}<small>${n} %</small></span>`);
const ajouter = (a, id, texte) => `<button class="lien" data-a="${a}" data-id="${id}">${ic('plus')}${texte}</button>`;
const RIEN = '<p class="p">Rien ici pour le moment.</p>';

Object.assign(ECRANS, {
  /* LES OBJECTIFS : les quatre évolutions, la barre des durées, puis une seule liste, celle de la durée touchée. */
  objectifs() {
    /* V : la durée choisie. garde : ce qui appartient à l'évolution choisie, ou tout. */
    const V = vue.buts,
      garde = (x) => !vue.evo || x.e === vue.evo;
    /* Le bloc de la durée : son titre, ses dates et ses jours (pour la semaine), les lignes, puis « Ajouter ». */
    const bloc = (titre, lignes, pied, dates = '', jours = '') =>
      `<section class="carte" id="duree"><div class="lig"><h2>${titre}</h2>${dates ? `<span class="fin">${dates}</span>` : ''}</div>${jours}${lignes ? `<div>${lignes}</div>` : RIEN}<div class="rang">${pied}</div></section>`;
    /* Jour : les tâches et les routines d'aujourd'hui, avec l'objectif auquel elles mènent. */
    const auJour = () =>
      bloc(
        'Aujourd’hui',
        toutDuJour()
          .filter(garde)
          .map((x) =>
            ligneDouble('ouvrirTache', 'fait', { ...x, ok: estFait(x.id), sous: [heureDe(x.id), heures(duree(x)), but(x.but) ? 'Pour : ' + but(x.but).t : ''].filter(Boolean).join(' · ') }),
          )
          .join(''),
        ajouter('planifier', 'auj', 'Ajouter une tâche') + `<button class="lien" data-a="aller" data-id="semaine">Mes routines${ic('droite')}</button>`,
      );
    /* Semaine : une routine reliée à un objectif compte ses jours toute seule. On la coche dans sa journée. */
    const lesRoutines = () =>
      routinesSemaine()
        .filter(garde)
        .map(
          (h) =>
            `<div class="double" style="--c:var(--${h.e})"><span class="signe">${ic(EVOLUTIONS[h.e].icone)}</span><button data-a="ouvrirTache" data-id="${h.id}"><b>${net(h.t)}, ${h.prevu} fois</b><small>${h.faites} sur ${h.prevu} · Pour : ${net(but(h.but).t)}</small>${mesure(Math.min(100, pct(h.faites, h.prevu)))}</button></div>`,
        )
        .join('');
    const parDuree = ({ h, titre }) => {
      const semaine = h === 'semaine',
        lignes = S.buts
          .filter((g) => g.h === h && garde(g) && !enPause(g))
          .map((g) => ligneDouble('ouvrirBut', 'butFait', { ...g, sous: sousBut(g), plus: mesure(pourcent(g)) }))
          .join('');
      return (
        bloc(
          titre,
          lignes + (semaine ? lesRoutines() : ''),
          ajouter('nouveauBut', h, 'Ajouter un objectif') + (semaine ? `<button class="lien" data-a="aller" data-id="progression">Ma progression${ic('droite')}</button>` : ''),
          semaine ? datesSemaine() : '',
          semaine ? bandeSemaine() : '',
        ) +
        /* Mois : les objectifs d'abord, le calendrier en dessous */
        (h === 'mois' ? `<section class="carte">${calendrier()}</section>` : '')
      );
    };
    /* En pause : une ligne par objectif mis de côté. Ses étapes attendent dans sa fiche. */
    const P = S.buts.filter((g) => g.pause && g.h === V && garde(g) && !parents(g).some((p) => p.pause)),
      pauses = P.length
        ? `<section class="carte"><h2>En pause</h2><p class="p">Rien n’est perdu. Touche un objectif pour le reprendre.</p><div>${P.map((g) => `<button class="coche" data-a="ouvrirBut" data-id="${g.id}"><span class="pic">${ic(EVOLUTIONS[g.e].icone)}</span><span><b>${net(g.t)}</b>${avancee(g) ? `<small>${net(avancee(g))}</small>` : ''}</span>${ic('droite')}</button>`).join('')}</div></section>`
        : '';
    const parEvo = (k) => {
      const L = S.buts.filter((g) => g.e === k && !enPause(g));
      return L.length ? L.filter((g) => g.ok).length + '/' + L.length : '0';
    };
    return (
      tete(
        'Objectifs',
        `<button class="verre rond" data-a="ecrire" aria-label="Écrire toutes mes tâches et mes envies">${ic('plus')}</button>`,
      ) +
      /* juste après « Écrire mes tâches » : où chaque idée a été rangée */
      (vue.recap
        ? `<section class="carte un"><h2>Tout est rangé</h2>${vue.recap.map(([ou, L]) => `<p><small>${ou}</small><br><b>${L.map(net).join(', ')}</b></p>`).join('')}<button class="verre" data-a="recapVu">J’ai compris</button></section>`
        : '') +
      `<section class="evolutions"><h2>Mes quatre évolutions</h2><p class="p">${vue.evo ? 'Touche encore pour tout revoir.' : 'Objectifs atteints. Touche une évolution pour ne voir qu’elle.'}</p>${quatre('filtreEvo', vue.evo, parEvo)}</section>` +
      `<section class="durees"><h2>Mes objectifs</h2>${goutte('buts', CHOIX, V, 'vueButs')}</section>` +
      (V === 'jour' ? auJour() : parDuree(dureeDe(V))) +
      pauses
    );
  },
  /* LES PROJETS : un bloc par projet, avec sa jauge et sa prochaine action. */
  projets() {
    /* F : le filtre. etat : « Terminé » quand tous les jalons sont faits. */
    const F = vue.projets,
      etat = (p) => (p.jalons.every((j) => j[1]) ? 'Terminé' : p.etat),
      L = S.projets.filter((p) => F === 'Tous' || etat(p) === F);
    return (
      tete(
        'Projets',
        `<button class="verre rond" data-a="nouveauProjet" aria-label="Nouveau projet">${ic('plus')}</button>`,
      ) +
      goutte(
        'projets',
        [
          ['Tous', 'Tous'],
          ['En cours', 'En cours'],
          ['Planifié', 'Planifiés'],
          ['Terminé', 'Terminés'],
        ],
        F,
        'vueProjets',
      ) +
      (L.map((p) => {
        const n = p.jalons.filter((j) => j[1]).length,
          s = p.jalons.find((j) => !j[1]);
        return `<section class="carte demi"><div class="lig"><span class="pic">${ic(p.ic)}</span><h2>${net(p.t)}</h2><span class="puce">${etat(p)}</span></div><p>${net(p.d)}</p><div class="lig"><div style="flex:1">${jauge(pct(n, p.jalons.length))}</div><b>${pct(n, p.jalons.length)} %</b></div><div class="meta"><span>${ic('drapeau')}${n}/${p.jalons.length} jalons</span><span>${ic('date')}${jolieDate(p.date)}</span></div>${s ? `<p><small>Prochaine action</small><br><b>${net(s[0])}</b></p>` : ''}<button class="verre" data-a="ouvrirProjet" data-id="${p.id}">Voir les jalons</button><button class="lien" data-a="supprimer" data-id="projet.${p.id}" aria-label="Supprimer le projet ${net(p.t)}">${ic('poubelle')}Supprimer</button></section>`;
      }).join('') || '<p class="carte">Aucun projet ici pour le moment.</p>')
    );
  },
});
