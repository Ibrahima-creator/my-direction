/* =====================================================================
   VERRE.JS : la goutte qui glisse et la lumière sur les boutons de verre
   ===================================================================== */
import { $ } from '../noyau/outils.js';

/* calme : la personne veut moins d'animations. ancien : la dernière place de chaque goutte. */
export const calme = matchMedia('(prefers-reduced-motion:reduce)'),
  ancien = {};
/* pose la goutte sous le choix actif ; si elle était ailleurs, elle glisse en s'étirant */
export function poser(boite, nom) {
  const g = $('.goutte', boite),
    b = $('[aria-pressed=true],[aria-current=page]', boite);
  if (!b) {
    g.style.opacity = 0;
    delete ancien[nom];
    return;
  }
  /* n : la nouvelle place, a : l'ancienne. */
  const n = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight },
    a = ancien[nom];
  if (!n.w) return;
  ancien[nom] = n;
  Object.assign(g.style, {
    opacity: 1,
    width: n.w + 'px',
    height: n.h + 'px',
    transform: `translate(${n.x}px,${n.y}px)`,
  });
  if (boite.scrollWidth > boite.clientWidth) boite.scrollLeft = n.x - (boite.clientWidth - n.w) / 2;
  /* Pas d'ancienne place, ou rien n'a bougé : pas d'animation. */
  if (!a || calme.matches || (a.x === n.x && a.y === n.y)) return;
  /* T décrit une position. vert : la goutte se déplace de haut en bas (menu de l'ordinateur). */
  const T = (x, y, w, h, sx = 1, sy = 1) => ({
      width: w + 'px',
      height: h + 'px',
      transform: `translate(${x}px,${y}px) scale(${sx},${sy})`,
    }),
    vert = a.x === n.x,
    mx = Math.min(a.x, n.x),
    my = Math.min(a.y, n.y);
  /* L'animation : départ, étirement, petit rebond, arrivée. Elle dure 560 millisecondes. */
  g.animate(
    [
      T(a.x, a.y, a.w, a.h),
      vert
        ? { ...T(a.x, my, a.w, Math.abs(a.y - n.y) + n.h, 0.9, 1), offset: 0.38 }
        : { ...T(mx, a.y, Math.max(a.x + a.w, n.x + n.w) - mx, a.h, 1, 0.86), offset: 0.38 },
      { ...T(n.x, n.y, n.w, n.h, 1.07, 1.06), offset: 0.7 },
      { ...T(n.x, n.y, n.w, n.h, 0.98, 0.99), offset: 0.86 },
      T(n.x, n.y, n.w, n.h),
    ],
    { duration: 560, easing: 'ease-out' },
  );
}
/* Poser toutes les gouttes d'un écran. */
export const placerGouttes = (d) => d.querySelectorAll('[data-goutte]').forEach((b) => poser(b, b.dataset.goutte));
/* la lumière suit le doigt, puis le bouton tremble comme de la gelée */
/* Les éléments qui réagissent au doigt. appuye : celui qu'on touche en ce moment. */
const TOUCHE = '.verre,[data-goutte]>button,#onglets a';
let appuye = null;
/* Donner au CSS la position du doigt dans le bouton (--x et --y). */
const lumiere = (e) => {
  const r = appuye.getBoundingClientRect();
  appuye.style.setProperty('--x', e.clientX - r.left + 'px');
  appuye.style.setProperty('--y', e.clientY - r.top + 'px');
};
/* addEventListener veut dire « quand ceci arrive, fais cela ». Ici : le doigt ou la souris appuie… */
document.addEventListener('pointerdown', (e) => {
  appuye = e.target.closest(TOUCHE);
  if (appuye) {
    lumiere(e);
    appuye.classList.remove('gelee');
    appuye.classList.add('appui');
  }
});
/* … il bouge… */
document.addEventListener('pointermove', (e) => {
  if (appuye) lumiere(e);
});
/* … il se lève : le bouton tremble comme de la gelée. */
['pointerup', 'pointercancel'].forEach((n) =>
  document.addEventListener(n, () => {
    if (!appuye) return;
    const b = appuye;
    appuye = null;
    b.classList.remove('appui');
    if (b.matches('.verre')) b.classList.add('gelee');
  }),
);
document.addEventListener('animationend', (e) => {
  if (e.animationName === 'gelee') e.target.classList.remove('gelee');
});
