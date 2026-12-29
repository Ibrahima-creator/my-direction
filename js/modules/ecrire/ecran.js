/* =====================================================================
   ECRAN.JS : l’écran « Mes rêves de l’année », en cinq étapes
   ===================================================================== */
import { EVOLUTIONS, JOURS, JOURS_LONGS } from '../../contenu/depart.js';
import { net } from '../../noyau/outils.js';
import { S, vue } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { goutte, tete } from '../../composants/boutons.js';

Object.assign(ECRANS, {
  /* le parcours en cinq étapes : écrire, trier, classer, découper, placer */
  ecrire() {
    /* n : l'étape en cours, de 1 à 5. L : les idées écrites, encore au brouillon. */
    const n = vue.pas,
      L = S.brouillon || [],
      TITRES = ['Mes rêves de l’année', 'Je trie', 'Je classe', 'Je découpe', 'Je place'],
      AIDES = [
        'Une idée par ligne. Ne trie rien pour l’instant.',
        'Une routine se répète. Un objectif a un résultat.',
        'À quelle évolution appartient chaque idée ?',
        'Quelle petite action fait avancer chaque objectif cette semaine ?',
        'Choisis les jours de tes routines. Laisse du repos.',
      ];
    /* Le contenu des cinq étapes, dans l'ordre. [n - 1] choisit la bonne : une liste commence à 0. */
    const corps = [
      () =>
        `<label for="tx">Tout ce que je veux atteindre cette année<textarea id="tx" placeholder="Obtenir mon diplôme&#10;Musculation 4 fois par semaine&#10;Avoir une voiture">${net(S.texte || '')}</textarea></label>`,
      () =>
        L.map(
          (x, i) =>
            `<section class="carte"><h2>${net(x.t)}</h2>${goutte(
              'ty' + i,
              [
                ['r', 'Routine'],
                ['c', 'Court terme'],
                ['l', 'Long terme'],
              ].map(([k, t]) => [i + '.' + k, t]),
              i + '.' + x.k,
              'type',
            )}</section>`,
        ).join(''),
      () =>
        L.map(
          (x, i) =>
            `<section class="carte"><h2>${net(x.t)}</h2>${goutte(
              'ev' + i,
              Object.keys(EVOLUTIONS).map((k) => [i + '.' + k, EVOLUTIONS[k].nom]),
              i + '.' + x.e,
              'classe',
            )}</section>`,
        ).join(''),
      () =>
        L.map((x, i) =>
          x.k === 'r'
            ? ''
            : `<section class="carte"><h2>${net(x.t)}</h2><label for="ac${i}">Mon action de la semaine<input id="ac${i}" data-act="${i}" value="${net(x.act)}" placeholder="Une petite action précise"></label></section>`,
        ).join('') || '<p class="carte">Aucun objectif dans ta liste. Continue.</p>',
      () =>
        L.map((x, i) =>
          x.k !== 'r'
            ? ''
            : `<section class="carte"><h2>${net(x.t)}</h2><div class="sept jours" role="group">${JOURS.map((j, d) => `<button data-a="jourBr" data-id="${i}.${d}" aria-label="${JOURS_LONGS[d]}" aria-pressed="${x.j[d] === '1'}">${j}</button>`).join('')}</div></section>`,
        ).join('') || '<p class="carte">Aucune routine à placer.</p>',
    ][n - 1]();
    return `<div class="pas" role="img" aria-label="Étape ${n} sur 5">${TITRES.map((_, i) => `<i class="${i < n ? 'ok' : ''}"></i>`).join('')}</div><div>${tete(TITRES[n - 1])}<p style="margin-top:var(--e8)">${AIDES[n - 1]}</p></div><div style="display:grid;gap:var(--e13)">${corps}</div><div class="rang"><button class="verre" data-a="pasMoins">${n > 1 ? 'Retour' : 'Annuler'}</button><button class="verre" style="flex:1" data-a="pasPlus">${n < 5 ? 'Continuer' : 'Tout ranger'}</button></div>`;
  },
});
