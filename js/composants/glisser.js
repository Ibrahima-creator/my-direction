/* =====================================================================
   GLISSER.JS : glisser le doigt vers la droite pour revenir
   ===================================================================== */
import { $ } from '../noyau/outils.js';
import { ACTIONS, RECULS } from '../noyau/registres.js';
import { rang } from '../noyau/navigation.js';
import { page } from '../noyau/affichage.js';
import { ic } from './icones.js';
import { fermer, feuille } from './fenetres.js';

/* GLISSER LE DOIGT VERS LA DROITE = retour, comme sur iPhone. Une fenêtre ouverte se ferme d'abord. */
let glisse = null;
const fleche = document.createElement('div');
fleche.id = 'fleche';
fleche.setAttribute('aria-hidden', 'true');
fleche.innerHTML = ic('gauche');
document.body.append(fleche);
document.addEventListener(
  'touchstart',
  (e) => {
    const t = e.touches[0];
    /* on ne gêne pas les champs ni les barres de choix, qui se glissent aussi */
    glisse =
      e.touches.length > 1 || e.target.closest('input,textarea,select,.barre,#onglets') || !$('#minuteur').hidden
        ? null
        : { x: t.clientX, y: t.clientY, d: 0 };
  },
  { passive: true },
);
document.addEventListener(
  'touchmove',
  (e) => {
    /* une tâche est en train d'être déplacée : ce n'est pas un retour */
    if (document.documentElement.classList.contains('deplace')) glisse = null;
    if (!glisse) return;
    const dx = e.touches[0].clientX - glisse.x,
      dy = Math.abs(e.touches[0].clientY - glisse.y);
    /* le doigt part vers le bas ou vers la gauche : c'est un défilement, on oublie */
    if (dy > 40 || dx < -20) glisse = null;
    else glisse.d = dx > dy * 2 ? dx : 0;
    const d = Math.min(1, (glisse?.d || 0) / 90);
    fleche.style.opacity = d;
    fleche.style.transform = `translate(${d * 55 - 55}px,-50%)`;
    fleche.classList.toggle('pret', d === 1);
  },
  { passive: true },
);
const lacher = (va) => {
  const oui = va && glisse?.d >= 90;
  glisse = null;
  fleche.style.opacity = 0;
  fleche.style.transform = 'translate(-55px,-50%)';
  if (!oui) return;
  if (feuille.open) return fermer();
  const p = page();
  /* dans un parcours, on recule d'une étape */
  if (RECULS[p]?.()) return;
  if (rang > 0 || p !== 'accueil') ACTIONS.retour();
};
document.addEventListener('touchend', () => lacher(true));
document.addEventListener('touchcancel', () => lacher(false));
