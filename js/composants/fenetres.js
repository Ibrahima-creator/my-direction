/* =====================================================================
   FENETRES.JS : les fenêtres, les formulaires et le petit message
   ===================================================================== */
import { EVOLUTIONS } from '../contenu/depart.js';
import { $, net } from '../noyau/outils.js';
import { ACTIONS, ENVOIS } from '../noyau/registres.js';
import { placerGouttes } from './verre.js';

/* La fenêtre (balise dialog) déjà présente dans index.html. */
export const feuille = $('#feuille');
/* Ouvrir la fenêtre avec ce contenu. S'il y a un champ, la classe « saisie » la place en haut. */
export const ouvrir = (html) => {
  feuille.innerHTML = `<div>${html}</div>`;
  feuille.classList.toggle('saisie', !!$('input,textarea', feuille));
  if (!feuille.open) feuille.showModal();
  feuille.scrollTop = 0;
  placerGouttes(feuille);
};
export const fermer = () => feuille.open && feuille.close();
export const BFERMER = '<button class="verre" data-a="fermer">Fermer</button>';
let tMsg;
/* Afficher un petit message pendant 3,2 secondes (3200 millisecondes). */
export const dire = (t) => {
  $('#message').textContent = t;
  clearTimeout(tMsg);
  tMsg = setTimeout(() => {
    $('#message').textContent = '';
  }, 3200);
};
/* Ouvrir une fenêtre avec un formulaire. nom : la fonction à lancer dans ENVOIS quand on valide. */
export const formulaire = (nom, titre, champs, bouton) =>
  ouvrir(
    `<h2 style="font-size:24px">${titre}</h2><form data-f="${nom}" style="display:grid;gap:var(--e13)">${champs}<div class="rang"><button type="button" class="verre" data-a="fermer">Annuler</button><button class="verre" style="flex:1">${bouton}</button></div></form>`,
  );
/* Un champ avec son nom au-dessus. plus : des réglages, comme required (obligatoire). */
export const champ = (id, nom, valeur = '', plus = '') =>
  `<label for="${id}">${nom}<input id="${id}" name="${id}" value="${net(valeur)}" ${plus}></label>`;
/* Un champ de plusieurs lignes, pour une petite description. */
export const champLong = (id, nom, valeur = '', exemple = '') =>
  `<label for="${id}">${nom}<textarea id="${id}" name="${id}" class="court" maxlength="300" placeholder="${exemple}">${net(valeur)}</textarea></label>`;
/* La liste déroulante des quatre évolutions. e : celle qui est déjà choisie. */
export const choixEvo = (e) => `<label for="evo">Évolution<select id="evo" name="evo">${Object.entries(EVOLUTIONS)
  .map(([k, x]) => `<option value="${k}" ${k === e ? 'selected' : ''}>${x.nom}</option>`)
  .join('')}</select></label>`;

Object.assign(ACTIONS, {
  fermer,
});

Object.assign(ENVOIS, {
  rien: () => false,
});
