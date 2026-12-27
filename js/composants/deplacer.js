/* =====================================================================
   DEPLACER.JS : prendre une tâche de « Ma journée » et la glisser ailleurs dans la liste
   Au doigt : on appuie un court instant, puis on glisse. À la souris : on glisse tout de suite.
   Sans glisser, l'heure se change aussi dans la fiche de la tâche.
   ===================================================================== */
import { relire, garder, perime } from '../noyau/donnees.js';
import { ACTIONS } from '../noyau/registres.js';
import { dessiner } from '../noyau/affichage.js';

/* Une ligne qu'on peut déplacer, dans les deux vues et dans « Sans heure ». */
const LIGNES = '#journee .temps li,#journee .double,#journee .sansdate .lig',
  ATTENTE = 350;
/* p : la ligne prise. y0 : où était le doigt. actif : le déplacement a commencé. */
let p = null,
  bloquer = false;
const idDe = (l) => l.querySelector('[data-a=ouvrirTache]')?.dataset.id;
/* Le trait qui montre où la tâche va se poser. */
const trait = document.createElement('div');
trait.id = 'trait';
trait.setAttribute('aria-hidden', 'true');

const prendre = () => {
  p.actif = true;
  document.documentElement.classList.add('deplace');
  p.ligne.classList.add('prise');
  document.body.append(trait);
  suivre();
};
/* Les lignes où l'on peut se poser : celles qui ont une heure et ne sont pas la ligne prise. */
const placesLibres = () =>
  [...document.querySelectorAll('#journee .temps li,#journee .double')].filter(
    (l) => l !== p.ligne && idDe(l) && /\d/.test(l.querySelector('time')?.textContent || ''),
  );
/* La ligne suit le doigt, et le trait se place entre les deux voisines les plus proches. */
function suivre() {
  if (!p?.actif) return;
  p.ligne.style.transform = `translateY(${p.y + scrollY - p.y0}px)`;
  const L = placesLibres(),
    milieu = (l) => {
      const r = l.getBoundingClientRect();
      return r.top + r.height / 2;
    },
    /* vers le bas, on compare le bas de la ligne ; vers le haut, son sommet : pas besoin d'aller trop loin */
    r = p.ligne.getBoundingClientRect(),
    bord = p.y + scrollY > p.y0 ? r.bottom : r.top,
    i = L.findIndex((l) => milieu(l) > bord),
    haut = L[i < 0 ? L.length - 1 : i - 1],
    bas = i < 0 ? undefined : L[i];
  /* encore à sa place d'origine : lâcher ici ne change rien */
  p.but = p.voisines[0] === haut && p.voisines[1] === bas ? null : { apres: haut && idDe(haut), avant: bas && idDe(bas) };
  const v = haut || bas;
  trait.hidden = !p.but || !v;
  if (v) {
    const r = v.getBoundingClientRect();
    Object.assign(trait.style, { left: r.left + 'px', width: r.width + 'px', top: (haut ? r.bottom + 3 : r.top - 5) + 'px' });
  }
}
/* Près du haut ou du bas de l'écran, la page défile toute seule. */
const defiler = () => {
  if (!p?.actif) return;
  /* v : la vitesse. Plus le doigt est près du bord, plus la page va vite. */
  const bas = p.y - (innerHeight - 100),
    v = p.y < 90 ? -Math.min(8, (90 - p.y) / 6) : bas > 0 ? Math.min(8, bas / 6) : 0;
  if (v) {
    scrollBy(0, v);
    suivre();
  }
  requestAnimationFrame(defiler);
};
const relacher = (poser) => {
  if (!p) return;
  clearTimeout(p.minute);
  const { actif, ligne, but, id } = p;
  p = null;
  if (!actif) return;
  document.documentElement.classList.remove('deplace');
  ligne.classList.remove('prise');
  ligne.style.transform = '';
  trait.remove();
  /* le navigateur envoie un clic juste après : il ne doit pas ouvrir la fiche */
  bloquer = true;
  setTimeout(() => (bloquer = false), 60);
  if (!poser || !but) return;
  relire();
  /* un autre onglet a changé les données : on montre les bonnes, sans déplacer */
  if (!perime) {
    ACTIONS.deplacerTache(id, but);
    garder();
  }
  dessiner();
};
document.addEventListener('pointerdown', (e) => {
  const ligne = e.target.closest(LIGNES);
  if (p || !e.isPrimary || e.button || !ligne || !idDe(ligne) || ligne.classList.contains('fait') || e.target.closest('.rond-ok,.verre')) return;
  const doigt = e.pointerType === 'touch';
  p = { ligne, id: idDe(ligne), x0: e.clientX, y0: e.clientY + scrollY, y: e.clientY, doigt };
  /* ses voisines d'aujourd'hui, si elle a déjà une heure */
  const L = placesLibres(),
    ici = L.findIndex((l) => ligne.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING);
  p.voisines = /\d/.test(ligne.querySelector('time')?.textContent || '') ? [L[ici < 0 ? L.length - 1 : ici - 1], ici < 0 ? undefined : L[ici]] : [];
  if (!L.length) return void (p = null);
  if (doigt)
    p.minute = setTimeout(() => {
      prendre();
      defiler();
    }, ATTENTE);
});
document.addEventListener('pointermove', (e) => {
  if (!p || !e.isPrimary) return;
  const loin = Math.hypot(e.clientX - p.x0, e.clientY + scrollY - p.y0) > 8;
  p.y = e.clientY;
  if (p.actif) return suivre();
  if (!loin) return;
  /* le doigt bouge avant la fin de l'attente : la personne fait défiler la page */
  if (p.doigt) return relacher(false);
  prendre();
  defiler();
});
document.addEventListener('pointerup', () => relacher(true));
document.addEventListener('pointercancel', () => relacher(false));
/* pendant le déplacement, la page ne défile pas sous le doigt (passive: false permet de l'empêcher) */
document.addEventListener('touchmove', (e) => p?.actif && e.cancelable && e.preventDefault(), { passive: false });
document.addEventListener('contextmenu', (e) => p && e.preventDefault());
document.addEventListener(
  'click',
  (e) => {
    if (!bloquer) return;
    bloquer = false;
    e.preventDefault();
    e.stopPropagation();
  },
  true,
);
document.addEventListener('keydown', (e) => e.key === 'Escape' && relacher(false));
