/* =====================================================================
   CALENDRIER.JS : l’agenda de la semaine et du mois
   ===================================================================== */
import { EVOLUTIONS, JOURS, JOURS_LONGS } from '../../contenu/depart.js';
import { net } from '../../noyau/outils.js';
import { auj, dateCourte, heures, jolieDate, plusJours } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ic } from '../../composants/icones.js';
import { goutte } from '../../composants/boutons.js';
import { plusTard, tachesDu } from '../taches/regles.js';
import { datees } from './regles.js';

/* Le mois affiché. vue.mois : 0 = ce mois-ci, 1 = le suivant, -1 = le précédent. */
const calendrier = () => {
  const ici = new Date(),
    un = new Date(ici.getFullYear(), ici.getMonth() + vue.mois, 1),
    /* le jour 0 du mois suivant est le dernier jour de ce mois */
    nb = new Date(un.getFullYear(), un.getMonth() + 1, 0).getDate(),
    D = datees();
  const cases = Array.from({ length: nb }, (_, i) => {
    const d = new Date(un.getFullYear(), un.getMonth(), i + 1).toLocaleDateString('sv'),
      n = D.filter((x) => x.date === d).length;
    /* la première case se place sous son jour : lundi = colonne 1 */
    return `<button data-a="calJour" data-id="${d}" aria-pressed="${d === vue.jour}" class="${d === auj() ? 'auj' : ''}" ${i ? '' : `style="grid-column:${((un.getDay() + 6) % 7) + 1}"`} aria-label="${jolieDate(d)}${n ? `, ${n} tâche${n > 1 ? 's' : ''} ou date${n > 1 ? 's' : ''} limite${n > 1 ? 's' : ''}` : ''}">${i + 1}<span>${'<i></i>'.repeat(Math.min(3, n))}</span></button>`;
  }).join('');
  const titre = un.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return `<div class="lig"><h2 class="mois">${titre}</h2><button class="verre rond petit" data-a="calMois" data-id="-1" aria-label="Mois précédent">${ic('gauche')}</button><button class="verre rond petit" data-a="calMois" data-id="1" aria-label="Mois suivant">${ic('droite')}</button></div>
<div class="sept cal">${JOURS.map((j) => `<small aria-hidden="true">${j}</small>`).join('')}${cases}</div>`;
};
/* La semaine du jour choisi : lundi à dimanche, avec la date et un point par tâche. */
const bandeSemaine = () => {
  const lundi = plusJours(vue.jour, -((new Date(vue.jour + 'T12:00').getDay() + 6) % 7)),
    D = datees();
  return `<div class="lig"><h2>${dateCourte(lundi)} au ${dateCourte(plusJours(lundi, 6))}</h2><button class="verre rond petit" data-a="calSemaine" data-id="-7" aria-label="Semaine précédente">${ic('gauche')}</button><button class="verre rond petit" data-a="calSemaine" data-id="7" aria-label="Semaine suivante">${ic('droite')}</button></div>
<div class="sept cal jours">${JOURS.map((j, i) => {
    const d = plusJours(lundi, i),
      n = D.filter((x) => x.date === d).length;
    return `<button data-a="calJour" data-id="${d}" aria-pressed="${d === vue.jour}" class="${d === auj() ? 'auj' : ''}" aria-label="${JOURS_LONGS[i]} ${jolieDate(d)}${n ? `, ${n} tâche${n > 1 ? 's' : ''}` : ''}"><small>${j}</small>${+d.slice(8)}<span>${'<i></i>'.repeat(Math.min(3, n))}</span></button>`;
  }).join('')}</div>`;
};
/* L'AGENDA, en haut des Objectifs : les jours, puis ce qui est prévu le jour touché. */
export const agenda = () =>
  `<section class="carte">${goutte(
    'agenda',
    [
      ['semaine', 'Semaine'],
      ['mois', 'Mois'],
    ],
    vue.agenda,
    'vueAgenda',
  )}${vue.agenda === 'mois' ? calendrier() : bandeSemaine()}${vue.jour === auj() && !vue.mois ? '' : '<button class="lien" data-a="calAuj">Revenir à aujourd’hui</button>'}
${detailJour()}</section>`;
/* Le jour touché : ses dates limites, ses habitudes, et les tâches sans date à y placer. */
const detailJour = () => {
  const d = vue.jour,
    L = datees().filter((x) => x.date === d && !x.plan),
    numero = (new Date(d + 'T12:00').getDay() + 6) % 7,
    H = S.habitudes.filter((h) => h.j[numero] === '1'),
    A = plusTard(),
    futur = d >= auj();
  /* une tâche prévue ce jour-là : on la touche pour voir sa fiche, la déplacer ou la supprimer */
  const plan = tachesDu(d)
    .sort((a, b) => (S.heures[a.id] || '99').localeCompare(S.heures[b.id] || '99'))
    .map(
      (x) =>
        `<button class="coche" data-a="ouvrirTache" data-id="${x.id}"><span class="pic">${ic(x.statut === 'faite' ? 'ok' : EVOLUTIONS[x.e].icone)}</span><span><b>${net(x.t)}</b><small>${S.heures[x.id] ? S.heures[x.id] + ' · ' : ''}${heures(x.min)}${x.statut === 'faite' ? ' · fait' : ''}</small></span>${ic('droite')}</button>`,
    )
    .join('');
  return `<div class="dujour" id="dujour"><h2>${d === auj() ? 'Aujourd’hui' : JOURS_LONGS[numero][0].toUpperCase() + JOURS_LONGS[numero].slice(1) + ' ' + jolieDate(d)}</h2>
${plan ? `<div>${plan}</div>` : ''}${L.map((x) => `<div class="lig"><span style="flex:1"><b>${net(x.t)}</b><br><small>${x.sous || 'Date limite'}</small></span>${x.id ? `<button class="lien" data-a="calRetirer" data-id="${x.id}" aria-label="Enlever la date de ${net(x.t)}">Enlever</button>` : ''}</div>`).join('')}
${plan || L.length ? '' : `<p class="p">${futur ? 'Aucune tâche posée sur ce jour en plus de tes routines.' : 'Rien n’était planifié.'}</p>`}
${H.length ? `<p class="p">Routines : ${H.map((h) => net(h.t)).join(', ')}.</p>` : ''}
${futur ? `<button class="verre" data-a="planifier">${ic('plus')}Ajouter une tâche</button>` : ''}
${futur && A.length ? `<details><summary>${A.length} tâche${A.length > 1 ? 's' : ''} dans « Plus tard »</summary>${A.map((x) => `<div class="lig"><span style="flex:1">${net(x.t)}</span><button class="verre petit" data-a="calPlacer" data-id="${x.id}" aria-label="Placer ${net(x.t)} ce jour-là">Placer ici</button></div>`).join('')}</details>` : ''}</div>`;
};
