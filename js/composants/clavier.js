/* =====================================================================
   CLAVIER.JS : garder le champ visible quand le clavier du téléphone s’ouvre
   ===================================================================== */
import { $ } from '../noyau/outils.js';
import { feuille } from './fenetres.js';

/* Quand on touche un champ, on calcule la place libre au-dessus du clavier et on y remonte le champ. */
let hauteurMax = innerHeight,
  largeur = innerWidth;
/* Est-ce un champ où l'on tape du texte ? (une date ou une case à cocher n'ouvre pas le clavier) */
const seTape = (el) => el && el.matches('textarea,input:not([type=date],[type=time],[type=radio],[type=checkbox])');
/* el : le champ actif. vv : la partie de l'écran vraiment visible. */
export function clavier() {
  const el = document.activeElement,
    racine = document.documentElement,
    vv = window.visualViewport;
  if (largeur !== innerWidth) {
    largeur = innerWidth;
    hauteurMax = 0;
  }
  hauteurMax = Math.max(hauteurMax, innerHeight);
  const actif = seTape(el) && (innerWidth < 900 || matchMedia('(pointer:coarse)').matches);
  racine.classList.toggle('clavier', !!actif);
  if (!actif) return;
  const visible = vv ? vv.height : innerHeight;
  // certains téléphones ne disent pas que le clavier est ouvert : on compte alors 46 % de l'écran
  const dispo = visible < hauteurMax - 120 ? visible : hauteurMax * 0.46;
  racine.style.setProperty('--dispo', dispo + 'px');
  racine.style.setProperty('--decale', (vv ? vv.offsetTop : 0) + 'px');
  const r = el.getBoundingClientRect(),
    haut = vv ? vv.offsetTop : 0;
  /* Dans une fenêtre, on fait défiler la fenêtre. Sinon, on fait défiler la page. */
  if (feuille.open) {
    const f = feuille.getBoundingClientRect();
    if (r.bottom > f.bottom - 12 || r.top < f.top + 30) feuille.scrollTop += r.top - f.top - 52;
  } else if ($('#minuteur').hidden)
    scrollBy(0, r.top - haut - (el.id === 'chat' ? Math.max(90, dispo - r.height - 14) : 116));
}
let tClavier;
/* Attendre un peu avant de calculer : le clavier met un instant à monter. */
const clavierBientot = (ms) => {
  clearTimeout(tClavier);
  tClavier = setTimeout(clavier, ms);
};
/* Quand on entre dans un champ, qu'on en sort, qu'on valide, ou que l'écran change de taille. */
document.addEventListener('focusin', (e) => {
  if (seTape(e.target)) {
    clavier();
    clavierBientot(350);
  }
});
document.addEventListener('focusout', () => clavierBientot(300));
document.addEventListener('submit', () => clavierBientot(300));
feuille.addEventListener('close', () => clavierBientot(50));
window.visualViewport?.addEventListener('resize', () => clavierBientot(60));
