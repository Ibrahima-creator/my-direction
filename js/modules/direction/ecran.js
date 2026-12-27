/* =====================================================================
   ECRAN.JS : les écrans Objectifs et Projets
   ===================================================================== */
import { EVOLUTIONS, JOURS } from '../../contenu/depart.js';
import { net, pct } from '../../noyau/outils.js';
import { heures, jolieDate } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { coche, goutte, tete } from '../../composants/boutons.js';
import { jauge } from '../../composants/jauges.js';
import { but } from './regles.js';
import { agenda } from './calendrier.js';

Object.assign(ECRANS, {
  /* LES OBJECTIFS : filtre par durée, filtre par évolution, puis les listes. */
  objectifs() {
    /* V : la durée choisie. L(h) : les objectifs de cette durée, filtrés par évolution. */
    const V = vue.buts,
      L = (h) => S.buts.filter((g) => g.h === h && (!vue.evo || g.e === vue.evo));
    /* Un bloc « Ce mois-ci » ou « Cette semaine », avec sa jauge. */
    const liste = (h, titre) => {
      const G = L(h),
        n = G.filter((g) => g.ok).length;
      return `<section class="carte demi"><div class="lig"><h2>${titre}</h2><span class="fin">${n}/${G.length}</span></div>${jauge(pct(n, G.length))}<div>${G.map((g) => coche('butFait', g.id, g.t, but(g.but) ? 'Pour : ' + but(g.but).t : '', g.ok)).join('') || '<p class="p">Rien ici pour le moment.</p>'}</div>${G.length ? `<button class="lien" data-a="gererButs" data-id="${h}">Supprimer un objectif</button>` : ''}</section>`;
    };
    return (
      tete(
        'Objectifs',
        `<button class="verre rond" data-a="ecrire" aria-label="Ajouter des objectifs">${ic('plus')}</button>`,
      ) +
      /* juste après « Écrire mes tâches » : où chaque idée a été rangée */
      (vue.recap
        ? `<section class="carte un"><h2>Tout est rangé</h2>${vue.recap.map(([ou, L]) => `<p><small>${ou}</small><br><b>${L.map(net).join(', ')}</b></p>`).join('')}<button class="verre" data-a="recapVu">J’ai compris</button></section>`
        : '') +
      agenda() +
      `<h2>Mes objectifs</h2>` +
      goutte(
        'buts',
        [
          ['tout', 'Tout'],
          ['long', 'Long terme'],
          ['mois', 'Mois'],
          ['semaine', 'Semaine'],
        ],
        V,
        'vueButs',
      ) +
      (vue.evo
        ? `<div><button class="verre petit" data-a="filtreEvo" data-id="${vue.evo}">${ic(EVOLUTIONS[vue.evo].icone)}Évolution ${EVOLUTIONS[vue.evo].nom.toLowerCase()} : tout revoir</button></div>`
        : '') +
      (V === 'tout' || V === 'long'
        ? `<section class="carte"><h2>Mes objectifs long terme</h2><p class="p">Touche un objectif pour descendre jusqu’à cette semaine.</p><div>${
            L('long')
              .map(
                (g) =>
                  `<button class="coche" data-a="ouvrirBut" data-id="${g.id}"><span class="pic" style="flex:none">${ic(EVOLUTIONS[g.e].icone)}</span><span style="flex:1;font-weight:650">${net(g.t)}<small>${EVOLUTIONS[g.e].nom}</small></span>${ic('droite')}</button>`,
              )
              .join('') || '<p class="p">Rien ici pour cette évolution.</p>'
          }</div></section>`
        : '') +
      (V === 'tout' || V === 'mois' ? liste('mois', 'Ce mois-ci') : '') +
      (V === 'tout' || V === 'semaine' ? liste('semaine', 'Cette semaine') : '') +
      (V === 'tout' || V === 'semaine'
        ? `<section class="carte"><h2>Mes routines</h2><div>${
            S.habitudes
              .filter((x) => !vue.evo || x.e === vue.evo)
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
