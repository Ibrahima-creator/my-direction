/* =====================================================================
   ECRAN.JS : l’écran « Ma progression »
   ===================================================================== */
import { JOURS } from '../../contenu/depart.js';
import { net, pct } from '../../noyau/outils.js';
import { dans, jolieDate, jour } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { bRetour, tete } from '../../composants/boutons.js';
import { quand } from '../taches/regles.js';

Object.assign(ECRANS, {
  /* MA PROGRESSION : sept jours, ce que tu as appris, et ce qui attend dans « Plus tard ». */
  progression() {
    /* V : le pourcentage de chaque jour, ou null si on ne sait rien de ce jour-là. */
    const V = [-6, -5, -4, -3, -2, -1, 0].map((n) => {
      const h = S.historique[dans(n)];
      return h?.[1] ? pct(...h) : null;
    });
    return (
      bRetour() +
      tete('Ma progression') +
      `<section class="carte"><h2>Mes sept derniers jours</h2><div class="sept bat">${V.map((v, i) => `<div class="${i === 6 ? 'auj' : ''}"><span>${v === null ? '<span aria-label="pas de donnée">·</span>' : v + ' %'}</span><i style="height:${Math.max(3, v)}px${v === null ? ';opacity:.25' : ''}"></i>${i === 6 ? 'Auj.' : JOURS[(jour() + 1 + i) % 7]}</div>`).join('')}</div><p class="p">On regarde la tendance. Un jour manqué n’efface pas les autres.${V.includes(null) ? ' Un point : pas de donnée ce jour-là. Le graphique se remplit au fil des jours.' : ''}</p></section>
<section class="carte demi"><h2>Ce que j’ai appris</h2>${
        S.bilans.length
          ? S.bilans
              .slice(-4)
              .reverse()
              .map((b) => `<p><small>${jolieDate(b.d)}</small><br>${net(b.t)}</p>`)
              .join('')
          : '<p class="p">Tes bilans du soir apparaîtront ici.</p>'
      }<button class="verre" data-a="bilan">Faire mon bilan</button></section>
<section class="carte demi"><h2>Plus tard</h2>${S.plusTard.map((t, i) => `<div class="lig"><span style="flex:1">${net(t)}${S.datesPlusTard[t] ? `<br><small>${quand(S.datesPlusTard[t])}</small>` : ''}</span><button class="lien" data-a="reprendre" data-id="${i}">Reprendre</button></div>`).join('') || '<p class="p">Rien en attente.</p>'}</section>`
    );
  },
});
