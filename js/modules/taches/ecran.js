/* =====================================================================
   ECRAN.JS : les morceaux d’écran des tâches
   ===================================================================== */
import { auj, heures } from '../../noyau/dates.js';
import { champ, champLong, choixEvo } from '../../composants/fenetres.js';
import { estFait, estProche, quand } from './regles.js';

export const ligneDate = (p) =>
  p.date && !estFait(p.id) ? `<small class="date ${estProche(p) ? 'proche' : ''}">${quand(p.date)}</small>` : '';
/* La liste des durées, de 5 minutes à 3 heures. */
const choixDuree = (min) =>
  `<label for="m">Durée<select id="m" name="m">${[...new Set([5, 10, 15, 20, 30, 45, 60, 90, 120, 180, min])]
    .sort((a, b) => a - b)
    .map((m) => `<option value="${m}" ${m === min ? 'selected' : ''}>${heures(m)}</option>`)
    .join('')}</select></label>`;
/* Les champs d'une tâche. x : la tâche à changer, ou les valeurs de départ. x.h : son heure.
   Une tâche planifiée a un jour, une priorité a une date limite. L'évolution se corrige après l'ajout. */
export const champsTache = (x) =>
  champ('t', 'Quelle tâche ?', x.t, 'required maxlength="90" autocomplete="off"') +
  champLong('note', 'Petite description (facultatif)', x.note, 'Exemple : le livre et le chapitre où j’en suis') +
  (x.jour ? champ('jour', 'Quel jour ?', x.jour, `type="date" required min="${x.jour < auj() ? x.jour : auj()}"`) : '') +
  champ('h', 'À quelle heure ? (facultatif)', x.h, 'type="time"') +
  choixDuree(x.min) +
  (x.date === undefined ? '' : champ('date', 'Date limite (facultatif)', x.date, 'type="date"')) +
  (x.id ? choixEvo(x.e) : '') +
  /* la tâche ajoutée depuis un objectif garde ce lien */
  (x.but && !x.id ? `<input type="hidden" name="but" value="${x.but}">` : '');
