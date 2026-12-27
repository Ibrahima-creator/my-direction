/* =====================================================================
   ECRAN.JS : l’écran « Mes routines »
   ===================================================================== */
import { EVOLUTIONS, JOURS, JOURS_LONGS } from '../../contenu/depart.js';
import { net } from '../../noyau/outils.js';
import { heures, jour } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { bRetour, tete } from '../../composants/boutons.js';

Object.assign(ECRANS, {
  /* MES ROUTINES : la charge de chaque jour, puis les jours de chaque habitude. Le calendrier est dans Objectifs. */
  semaine() {
    /* charge : minutes par jour. max : le jour le plus long. lourd : les jours de plus de 3 heures (180 min). */
    const charge = JOURS.map((_, i) => S.habitudes.reduce((s, h) => s + (h.j[i] === '1' ? h.min : 0), 0)),
      max = Math.max(60, ...charge),
      lourd = charge.map((m, i) => (m > 180 ? JOURS_LONGS[i] : '')).filter(Boolean);
    return (
      bRetour() +
      tete('Mes routines') +
      `<section class="carte"><h2>Ma charge par jour</h2><div class="sept bat">${JOURS.map((j, i) => `<div class="${i === jour() ? 'auj' : ''}"><span>${charge[i] ? heures(charge[i]) : 'repos'}</span><i style="height:${(charge[i] / max) * 90}px"></i>${j}</div>`).join('')}</div><p class="p">${lourd.length ? 'Jour chargé : ' + lourd.join(', ') + '. Déplace une habitude.' : 'Ta semaine respire. Tout n’a pas besoin d’être fait chaque jour.'}</p></section>` +
      S.habitudes
        .map(
          (h) =>
            `<section class="carte demi"><div class="lig"><span class="pic">${ic(EVOLUTIONS[h.e].icone)}</span><h2>${net(h.t)}</h2><span class="fin">${h.min} min</span></div><div class="sept jours" role="group" aria-label="Jours : ${net(h.t)}">${JOURS.map((j, i) => `<button data-a="jourHab" data-id="${h.id}.${i}" aria-label="${JOURS_LONGS[i]}" aria-pressed="${h.j[i] === '1'}">${j}</button>`).join('')}</div><button class="lien" data-a="supprimer" data-id="habitude.${h.id}" aria-label="Supprimer la routine ${net(h.t)}">${ic('poubelle')}Supprimer</button></section>`,
        )
        .join('') +
      `<div><button class="verre large" data-a="ecrire">${ic('plus')}Écrire de nouvelles tâches</button></div>`
    );
  },
});
