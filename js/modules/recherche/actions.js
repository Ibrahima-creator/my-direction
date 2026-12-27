/* =====================================================================
   ACTIONS.JS : le bouton loupe
   ===================================================================== */
import { ARTICLES } from '../../contenu/articles.js';
import { $, net, sansAccent } from '../../noyau/outils.js';
import { S } from '../../noyau/etat.js';
import { ACTIONS } from '../../noyau/registres.js';
import { fermer, formulaire } from '../../composants/fenetres.js';

/* La recherche regarde partout et montre six résultats au plus. */
document.addEventListener('input', (e) => {
  if (e.target.id !== 'q') return;
  const q = sansAccent(e.target.value).trim(),
    L = [
      ...S.priorites.map((x) => [x.t, 'accueil']),
      ...S.habitudes.map((x) => [x.t, 'semaine']),
      ...S.planifies.map((x) => [x.t, 'objectifs']),
      ...S.chaines.map((x) => [x.t, 'videos']),
      ...S.buts.map((x) => [x.t, 'objectifs']),
      ...S.projets.map((x) => [x.t, 'projets']),
      ...S.apprendre.ressources.map((x) => [x[1], 'apprendre']),
      ...ARTICLES.map((a) => [a.t, 'conseil-' + a.id]),
    ]
      .filter((x) => q && sansAccent(x[0]).includes(q))
      .slice(0, 6);
  $('#res').innerHTML =
    L.map(
      ([t, p]) => `<button type="button" class="coche" data-a="trouver" data-id="${p}"><span>${net(t)}</span></button>`,
    ).join('') || (q ? '<p class="p">Aucun résultat.</p>' : '');
});
/* Toucher un résultat : on va à son écran. */
ACTIONS.trouver = (p) => {
  fermer();
  location.hash = p;
};

Object.assign(ACTIONS, {
  /* — Ouvrir la recherche. */
  chercher() {
    formulaire(
      'rien',
      'Rechercher',
      `<label for="q">Un objectif, une tâche, un conseil<input id="q" type="search" autocomplete="off"></label><div id="res"></div>`,
      'Chercher',
    );
    $('#q').focus();
    return false;
  },
});
