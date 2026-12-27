/* =====================================================================
   AFFICHAGE.JS : choisir l’écran et le dessiner
   ===================================================================== */
import { ARTICLES } from '../contenu/articles.js';
import { $ } from './outils.js';
import { auj } from './dates.js';
import { S } from './etat.js';
import { abime, garder, marquerAffiche, refus } from './donnees.js';
import { avantDessin, ECRANS } from './registres.js';
import { ic } from '../composants/icones.js';
import { tourner } from '../composants/jauges.js';
import { placerGouttes, poser } from '../composants/verre.js';

/* Quel écran afficher ? On lit l'adresse après le #. Adresse inconnue : l'Accueil. */
export const page = () => {
  if (abime) return 'secours';
  const h = location.hash.slice(1);
  return ARTICLES.some((a) => 'conseil-' + a.id === h)
    ? 'article'
    : ECRANS[h] && h !== 'article' && h !== 'secours'
      ? h
      : 'accueil';
};
/* Écrire le thème choisi sur la page. css/base.css fait le reste. */
export const appliquerTheme = () => {
  S.theme
    ? (document.documentElement.dataset.theme = S.theme)
    : delete document.documentElement.dataset.theme;
};
/* Le jour affiché à l'écran, pour voir quand on a changé de jour. */
export let jourAffiche = '';
/* LA FONCTION CENTRALE : elle affiche l'écran actuel. On l'appelle après chaque changement. */
export function dessiner(touche) {
  const p = page();
  avantDessin.forEach((f) => f());
  marquerAffiche();
  jourAffiche = auj();
  /* Un article ouvert est noté comme lu. */
  if (p === 'article') {
    const id = location.hash.slice(9);
    S.lus = [...new Set([...(S.lus || []), id])];
    garder();
  }
  /* On remplace tout le contenu de l'écran par le HTML de la fonction choisie. */
  /* pendant l'accueil de départ, le menu et les boutons du haut sont cachés (css/ecrans.css) */
  document.documentElement.classList.toggle('arrivee', p === 'bienvenue' || p === 'secours');
  $('#contenu').innerHTML =
    (refus && p !== 'bienvenue' && p !== 'secours'
      ? `<section class="carte donnees" role="alert"><h2>Ton dernier changement n’est pas gardé</h2><p>La mémoire de ce navigateur est pleine ou bloquée. Exporte une copie maintenant pour ne rien perdre.</p><button class="verre" data-a="exporter">${ic('exporter')}Exporter une copie</button></section>`
      : '') + ECRANS[p]();
  placerGouttes($('#contenu'));
  tourner();
  /* Ces écrans n'ont pas d'onglet : on allume celui de leur rubrique. */
  const parent =
    {
      semaine: 'objectifs',
      videos: 'apprendre',
      progression: 'objectifs',
      ecrire: 'accueil',
      bienvenue: 'accueil',
      conseils: 'apprendre',
      article: 'apprendre',
    }[p] || p;
  document
    .querySelectorAll('#onglets a')
    .forEach((a) =>
      a.hash === '#' + parent ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
    );
  poser($('#onglets'), 'onglets');
  /* On garde le curseur sur le bouton qu'on vient de toucher. */
  if (touche) {
    const b = [...document.querySelectorAll('#contenu [data-a]')].find(
      (x) => x.dataset.a === touche.a && x.dataset.id === touche.id,
    );
    if (b) {
      b.focus({ preventScroll: true });
      if (b.matches('.verre')) b.classList.add('gelee');
    }
  }
}
