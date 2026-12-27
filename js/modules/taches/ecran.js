/* =====================================================================
   ECRAN.JS : les morceaux d’écran des tâches
   ===================================================================== */
import { auj, heures } from '../../noyau/dates.js';
import { champ } from '../../composants/fenetres.js';
import { estFait, estProche, quand } from './regles.js';

export const ligneDate = (p) =>
  p.date && !estFait(p.id) ? `<small class="date ${estProche(p) ? 'proche' : ''}">${quand(p.date)}</small>` : '';
/* Les champs pour planifier une tâche. x : la tâche à changer, ou les valeurs de départ. */
export const champsPlan = (x) =>
  champ('t', 'Quelle tâche ?', x.t, 'required maxlength="60" autocomplete="off"') +
  champ('jour', 'Quel jour ?', x.jour, `type="date" required min="${x.jour < auj() ? x.jour : auj()}"`) +
  champ('h', 'À quelle heure ? (facultatif)', x.h, 'type="time"') +
  `<label for="m">Durée<select id="m" name="m">${[...new Set([15, 30, 45, 60, 90, 120, 180, x.min])]
    .sort((a, b) => a - b)
    .map((m) => `<option value="${m}" ${m === x.min ? 'selected' : ''}>${heures(m)}</option>`)
    .join('')}</select></label>`;
