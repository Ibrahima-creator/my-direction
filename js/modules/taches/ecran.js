/* =====================================================================
   ECRAN.JS : les morceaux d’écran des tâches
   ===================================================================== */
import { auj, dans, heures, jolieDate } from '../../noyau/dates.js';
import { net } from '../../noyau/outils.js';
import { S } from '../../noyau/etat.js';
import { champ, champLong, choixEvo } from '../../composants/fenetres.js';
import { estProche, quand } from './regles.js';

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
/* La liste des durées, de 5 minutes à 3 heures. */
const choixDuree = (min) =>
  `<label for="m">Durée<select id="m" name="m">${[...new Set([5, 10, 15, 20, 30, 45, 60, 90, 120, 180, min])]
    .sort((a, b) => a - b)
    .map((m) => `<option value="${m}" ${m === min ? 'selected' : ''}>${heures(m)}</option>`)
    .join('')}</select></label>`;
/* Une étape de projet peut changer de phase. */
const choixPhase = (x) => {
  const P = S.projets.find((p) => p.id === x.projet)?.phases || [];
  return P.length
    ? `<label for="phase">Phase du projet<select id="phase" name="phase">${P.map((ph) => `<option value="${ph.id}" ${ph.id === x.phase ? 'selected' : ''}>${net(ph.t)}</option>`).join('')}</select></label>`
    : '';
};
/* Les champs d'une tâche. x : la tâche à changer, ou les valeurs de départ. x.h : son heure.
   Seul le titre est obligatoire. La date limite et l'évolution se règlent après l'ajout, pour rester court.
   Une routine n'a ni jour ni date limite : ses jours se choisissent dans « Mes routines ». */
export const champsTache = (x) =>
  champ('t', 'Quelle tâche ?', x.t, 'required maxlength="90" autocomplete="off"') +
  champLong('note', 'Petite description (facultatif)', x.note, 'Exemple : le livre et le chapitre où j’en suis') +
  (x.jour === undefined ? '' : choixQuand(x.jour)) +
  champ('h', 'À quelle heure ? (facultatif)', x.h, 'type="time"') +
  choixDuree(x.min) +
  (x.id && x.statut ? champ('date', 'Date limite (facultatif)', x.date, 'type="date"') : '') +
  (x.id ? choixEvo(x.e) : '') +
  choixPhase(x) +
  /* la tâche ajoutée depuis un objectif garde ce lien */
  (x.but && !x.id ? `<input type="hidden" name="but" value="${x.but}">` : '');
