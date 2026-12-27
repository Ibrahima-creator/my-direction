/* =====================================================================
   ECRAN.JS : les écrans Objectifs et Projets
   ===================================================================== */
import { EVOLUTIONS, JOURS } from '../../contenu/depart.js';
import { net, pct } from '../../noyau/outils.js';
import { heures, jolieDate } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { goutte, ligneDouble, quatre, tete } from '../../composants/boutons.js';
import { jauge } from '../../composants/jauges.js';
import { duree, estFait, quand } from '../taches/regles.js';
import { heureDe, toutDuJour } from '../journee/regles.js';
import { avancee, avanceeCourte, but, DUREES, enPause, etapesDe, parents } from './regles.js';
import { agenda } from './calendrier.js';

/* Le petit texte d'un objectif : où il en est, à quoi il mène, combien d'étapes sont faites, et sa date. */
const sousBut = (g) => {
  const E = etapesDe(g.id).filter((x) => !x.pause);
  return [
    avanceeCourte(g),
    but(g.but) ? 'Pour : ' + but(g.but).t : '',
    E.length ? `${E.filter((x) => x.ok).length} étape${E.filter((x) => x.ok).length > 1 ? 's' : ''} sur ${E.length}` : '',
    g.date && !g.ok ? quand(g.date) : '',
  ]
    .filter(Boolean)
    .join(' · ');
};

Object.assign(ECRANS, {
  /* LES OBJECTIFS : l'agenda, les quatre évolutions, puis les objectifs du plus proche au plus lointain. */
  objectifs() {
    /* V : la durée choisie. garde : ce qui appartient à l'évolution choisie, ou tout. */
    const V = vue.buts,
      montre = (h) => V === 'tout' || V === h,
      garde = (x) => !vue.evo || x.e === vue.evo;
    /* Un bloc par durée : son titre, combien sont faits, les lignes, puis « Ajouter ». */
    const bloc = (titre, L, ok, lignes, ajout, pied = '') => {
      const n = L.filter(ok).length;
      return `<section class="carte demi"><div class="lig"><h2>${titre}</h2>${L.length ? `<span class="fin">${n}/${L.length}</span>` : ''}</div>${L.length ? jauge(pct(n, L.length)) + `<div>${lignes}</div>` : '<p class="p">Rien ici pour le moment.</p>'}<div class="rang">${ajout}${pied}</div></section>`;
    };
    /* Aujourd'hui : ce sont les tâches de la journée. */
    const J = toutDuJour().filter(garde),
      auJour = bloc(
        'Aujourd’hui',
        J,
        (x) => estFait(x.id),
        J.map((x) => ligneDouble('ouvrirTache', 'fait', { ...x, ok: estFait(x.id), sous: [heureDe(x.id), heures(duree(x))].filter(Boolean).join(' · ') })).join(''),
        `<button class="lien" data-a="planifier" data-id="auj">${ic('plus')}Ajouter une tâche</button>`,
      );
    const blocDuree = ({ h, titre }) => {
      const L = S.buts.filter((g) => g.h === h && garde(g) && !enPause(g));
      return bloc(
        titre,
        L,
        (g) => g.ok,
        L.map((g) => ligneDouble('ouvrirBut', 'butFait', { ...g, sous: sousBut(g) })).join(''),
        `<button class="lien" data-a="nouveauBut" data-id="${h}">${ic('plus')}Ajouter un objectif</button>`,
        h === 'semaine' ? `<button class="lien" data-a="aller" data-id="progression">Ma progression${ic('droite')}</button>` : '',
      );
    };
    /* En pause : une ligne par objectif mis de côté. Ses étapes attendent dans sa fiche. */
    const P = S.buts.filter((g) => g.pause && montre(g.h) && garde(g) && !parents(g).some((p) => p.pause)),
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
      agenda() +
      `<section class="evolutions"><h2>Mes quatre évolutions</h2><p class="p">${vue.evo ? 'Touche encore pour tout revoir.' : 'Objectifs atteints. Touche une évolution pour ne voir qu’elle.'}</p>${quatre('filtreEvo', vue.evo, parEvo)}</section>` +
      `<h2>Mes objectifs, du plus proche au plus lointain</h2>` +
      goutte('buts', [['tout', 'Tout'], ['jour', 'Jour'], ...DUREES.map((d) => [d.h, d.court])], V, 'vueButs') +
      (montre('jour') ? auJour : '') +
      DUREES.filter((d) => montre(d.h)).map(blocDuree).join('') +
      pauses +
      (V === 'tout' || V === 'jour'
        ? `<section class="carte"><h2>Mes routines</h2><div>${
            S.habitudes
              .filter(garde)
              .map(
                (x) =>
                  `<button class="coche" data-a="aller" data-id="semaine"><span class="pic">${ic(EVOLUTIONS[x.e].icone)}</span><span><b>${net(x.t)}</b><small>${x.j === '1111111' ? 'Tous les jours' : JOURS.filter((_, i) => x.j[i] === '1').join(', ')} · ${heures(x.min)}</small></span>${ic('droite')}</button>`,
              )
              .join('') || '<p class="p">Rien ici pour le moment.</p>'
          }</div></section>`
        : '')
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
