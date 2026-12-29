/* =====================================================================
   ECRAN.JS : les morceaux d’écran des tâches
   ===================================================================== */
import { auj, dans, jolieDate } from '../../noyau/dates.js';
import { net } from '../../noyau/outils.js';
import { S } from '../../noyau/etat.js';
import { champ, champLong, choixEvo } from '../../composants/fenetres.js';
import { estProche, pourquoiDe, quand } from './regles.js';

export const ligneDate = (p) =>
  p.date && p.statut === 'afaire' ? `<small class="date ${estProche(p) ? 'proche' : ''}">${quand(p.date)}</small>` : '';
/* Une tâche repoussée garde son premier jour. */
export const ligneReport = (x) => (x.reports?.length ? `<small>Prévue au départ le ${jolieDate(x.reports[0])}</small>` : '');
/* Une étape de projet dit à quel projet elle appartient. */
export const ligneProjet = (x) => {
  const p = x.projet && S.projets.find((y) => y.id === x.projet);
  return p ? `<small>Projet : ${net(p.t)}</small>` : '';
};
/* Une longue liste : les cinq premières lignes, puis le reste à déplier. */
export const listeCourte = (L) =>
  `<div>${L.slice(0, 5).join('')}</div>${L.length > 5 ? `<details><summary>Voir ${L.length > 6 ? `les ${L.length - 5} autres` : 'la dernière'}</summary><div>${L.slice(5).join('')}</div></details>` : ''}`;
/* QUAND ? Aujourd'hui, demain, un autre jour, ou plus tard. Le calendrier n'apparaît que pour « Un autre jour ». */
export const choixQuand = (jour) => {
  const choisi = { '': 'tard', [auj()]: 'auj', [dans(1)]: 'demain' }[jour] || 'date',
    min = jour && jour < auj() ? jour : auj();
  return `<label for="quand">Quand ?<select id="quand" name="quand">${[
    ['auj', 'Aujourd’hui'],
    ['demain', 'Demain'],
    ['date', 'Un autre jour'],
    ['tard', 'Plus tard, sans date'],
  ]
    .map(([k, t]) => `<option value="${k}" ${k === choisi ? 'selected' : ''}>${t}</option>`)
    .join('')}</select></label><label for="jour" ${choisi === 'date' ? '' : 'hidden'}>Quel jour ?<input id="jour" name="jour" type="date" min="${min}" value="${choisi === 'date' ? jour : ''}" ${choisi === 'date' ? 'required' : ''}></label>`;
};
document.addEventListener('change', (e) => {
  if (e.target.id !== 'quand') return;
  const d = document.querySelector('#jour'),
    autre = e.target.value === 'date';
  d.required = autre;
  d.closest('label').hidden = !autre;
});
/* Le jour choisi dans le formulaire, écrit comme une date. Vide : plus tard. */
export const jourChoisi = (f) => ({ auj: auj(), demain: dans(1), tard: '' })[f.quand] ?? f.jour;
/* LA DURÉE : la personne écrit elle-même ses heures et ses minutes. */
export const choixDuree = (min) =>
  `<fieldset class="groupe duree"><legend>Combien de temps ?</legend><div class="lig"><label for="hh"><input id="hh" name="hh" type="number" inputmode="numeric" min="0" max="23" step="1" value="${Math.floor(min / 60)}">heures</label><label for="m"><input id="m" name="m" type="number" inputmode="numeric" min="0" max="59" step="1" value="${min % 60}">minutes</label></div></fieldset>`;
/* Les deux cases, réunies en minutes. Une case vide vaut 0. */
export const minutes = (f) => +(f.hh || 0) * 60 + +(f.m || 0);
/* 0 heure et 0 minute : le navigateur le dit et attend une vraie durée. */
document.addEventListener('input', (e) => {
  if (!['hh', 'm'].includes(e.target.id)) return;
  const d = e.target.closest('.duree'),
    n = minutes({ hh: d.querySelector('#hh').value, m: d.querySelector('#m').value });
  d.querySelector('#m').setCustomValidity(n ? '' : 'Écris au moins 1 minute.');
});
/* LE POURQUOI : la raison qui donne envie de s'y mettre. */
export const champPourquoi = (p = '') => champ('pourquoi', 'Pourquoi c’est important pour toi ? (facultatif)', p, 'maxlength="140" autocomplete="off" placeholder="Exemple : pour réussir mon examen"');
/* Le même pourquoi, rappelé quand on ouvre la tâche. */
export const lignePourquoi = (x) => (pourquoiDe(x) ? `<p class="raison"><small>Mon pourquoi</small><b>${net(pourquoiDe(x))}</b></p>` : '');
/* Une étape de projet peut changer de phase. */
const choixPhase = (x) => {
  const P = S.projets.find((p) => p.id === x.projet)?.phases || [];
  return P.length
    ? `<label for="phase">Phase du projet<select id="phase" name="phase">${P.map((ph) => `<option value="${ph.id}" ${ph.id === x.phase ? 'selected' : ''}>${net(ph.t)}</option>`).join('')}</select></label>`
    : '';
};
/* Les champs pour modifier une tâche ou une routine. x.h : son heure. Seul le titre est obligatoire.
   Une routine n'a ni jour ni date limite : ses jours se choisissent dans « Mes routines ».
   Pour en ajouter une nouvelle, voir ajout.js. */
export const champsTache = (x) =>
  champ('t', 'Quelle tâche ?', x.t, 'required maxlength="90" autocomplete="off"') +
  champPourquoi(x.pourquoi) +
  champLong('note', 'Petite description (facultatif)', x.note, 'Exemple : le livre et le chapitre où j’en suis') +
  (x.jour === undefined ? '' : choixQuand(x.jour)) +
  champ('h', 'À quelle heure ? (facultatif)', x.h, 'type="time"') +
  choixDuree(x.min) +
  (x.statut ? champ('date', 'Date limite (facultatif)', x.date, 'type="date"') : '') +
  choixEvo(x.e) +
  choixPhase(x);
