/* =====================================================================
   JAUGES.JS : la barre et les anneaux de progression
   ===================================================================== */
import { $ } from '../noyau/outils.js';
import { calme } from './verre.js';

/* Une barre de progression remplie à n %. */
export const jauge = (n) => `<div class="jauge" role="img" aria-label="${n} %"><i style="width:${n}%"></i></div>`;
/* L'anneau de progression, avec le pourcentage au milieu. data-anneau : sert à l'animer (voir tourner). */
export const anneau = (n) =>
  `<div class="anneau" data-anneau="jour" data-n="${n}" role="img" aria-label="${n} %"><svg viewBox="0 0 100 100"><defs><linearGradient id="arc"><stop stop-color="#d9566a"/><stop offset="1" stop-color="#f9ab86"/></linearGradient></defs><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${n} 100" ${n ? '' : 'style="stroke:none"'}/></svg><b>${n} %</b></div>`;
/* L'anneau des étapes : une part par étape. Il se remplit part après part, sans pourcentage. */
export const anneauEtapes = (n, total) => {
  const part = 100 / total;
  return `<div class="anneau etapes" data-anneau="etapes" data-n="${n}" role="img" aria-label="${n} étapes faites sur ${total}"><svg viewBox="0 0 100 100"><defs><linearGradient id="arc2"><stop stop-color="#d9566a"/><stop offset="1" stop-color="#f9ab86"/></linearGradient></defs>${Array.from({ length: total }, (_, i) => `<circle class="${i < n ? 'ok' : ''}" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${part - 5} ${105 - part}" stroke-dashoffset="${-(i * part + 2.5)}"/>`).join('')}</svg><b>${n}<small>sur ${total}</small></b></div>`;
};
/* LES ANNEAUX TOURNENT : quand le nombre change, l'anneau fait un tour et se remplit. */
const tours = {};
export function tourner() {
  document.querySelectorAll('[data-anneau]').forEach((a) => {
    const nom = a.dataset.anneau,
      n = +a.dataset.n,
      avant = tours[nom] ?? 0;
    tours[nom] = n;
    if (avant === n || calme.matches) return;
    $('svg', a).animate([{ transform: 'rotate(-90deg)' }, { transform: 'rotate(270deg)' }], {
      duration: 900,
      easing: 'cubic-bezier(.3,.7,.2,1)',
    });
    /* l'anneau du jour s'allonge ; celui des étapes allume ses nouvelles parts une par une */
    if (nom === 'jour')
      a.querySelectorAll('circle')[1].animate([{ strokeDasharray: avant + ' 100' }, { strokeDasharray: n + ' 100' }], {
        duration: 900,
        easing: 'ease-out',
      });
    else
      a.querySelectorAll('.ok').forEach((c, i) => {
        if (i >= avant) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: (i - avant) * 150, fill: 'backwards' });
      });
  });
}
