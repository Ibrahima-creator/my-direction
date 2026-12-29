/* =====================================================================
   CALENDRIER.JS : le calendrier du mois, la semaine, et ce qu’il y a sur un jour
   ===================================================================== */
import { EVOLUTIONS, JOURS, JOURS_LONGS } from '../../contenu/depart.js';
import { net } from '../../noyau/outils.js';
import { auj, dateCourte, heures, jolieDate } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ic } from '../../composants/icones.js';
import { BFERMER } from '../../composants/fenetres.js';
import { reaction } from '../taches/stickers.js';
import { plusTard } from '../taches/regles.js';
import { surLeJour } from '../journee/regles.js';
import { datees, joursSemaine } from './regles.js';

/* Le mois affiché. vue.mois : 0 = ce mois-ci, 1 = le suivant, -1 = le précédent. */
export const calendrier = () => {
  const ici = new Date(),
    un = new Date(ici.getFullYear(), ici.getMonth() + vue.mois, 1),
    /* le jour 0 du mois suivant est le dernier jour de ce mois */
    nb = new Date(un.getFullYear(), un.getMonth() + 1, 0).getDate(),
    D = datees();
  const cases = Array.from({ length: nb }, (_, i) => {
    const d = new Date(un.getFullYear(), un.getMonth(), i + 1).toLocaleDateString('sv'),
      n = D.filter((x) => x.date === d).length;
    /* la première case se place sous son jour : lundi = colonne 1 */
    return `<button data-a="calJour" data-id="${d}" ${d === auj() ? 'aria-current="date"' : ''} ${i ? '' : `style="grid-column:${((un.getDay() + 6) % 7) + 1}"`} aria-label="${jolieDate(d)}${n ? `, ${n} tâche${n > 1 ? 's' : ''} ou date${n > 1 ? 's' : ''} limite${n > 1 ? 's' : ''}` : ''}">${i + 1}<span>${'<i></i>'.repeat(Math.min(3, n))}</span></button>`;
  }).join('');
  const titre = un.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return `<div class="lig"><h2 class="mois">${titre}</h2><button class="verre rond petit" data-a="calMois" data-id="-1" aria-label="Mois précédent">${ic('gauche')}</button><button class="verre rond petit" data-a="calMois" data-id="1" aria-label="Mois suivant">${ic('droite')}</button></div>
<div class="sept cal">${JOURS.map((j) => `<small aria-hidden="true">${j}</small>`).join('')}${cases}</div>${vue.mois ? '<button class="lien" data-a="calAuj">Revenir à ce mois-ci</button>' : ''}`;
};
/* LA SEMAINE, dans le bloc « Cette semaine » : lundi à dimanche, avec la date et un point par tâche. */
export const bandeSemaine = () => {
  const D = datees();
  return `<div class="sept cal jours">${joursSemaine()
    .map((d, i) => {
      const n = D.filter((x) => x.date === d).length;
      return `<button data-a="calJour" data-id="${d}" ${d === auj() ? 'aria-current="date"' : ''} aria-label="${JOURS_LONGS[i]} ${jolieDate(d)}${n ? `, ${n} tâche${n > 1 ? 's' : ''} ou date${n > 1 ? 's' : ''} limite${n > 1 ? 's' : ''}` : ''}"><small>${JOURS[i]}</small>${+d.slice(8)}<span>${'<i></i>'.repeat(Math.min(3, n))}</span></button>`;
    })
    .join('')}</div>`;
};
/* « 28 déc. au 3 janv. » */
export const datesSemaine = () => {
  const J = joursSemaine();
  return `${dateCourte(J[0])} au ${dateCourte(J[6])}`;
};
/* « Mercredi 30 décembre » */
export const nomJour = (d) => {
  const j = JOURS_LONGS[(new Date(d + 'T12:00').getDay() + 6) % 7];
  return j[0].toUpperCase() + j.slice(1) + ' ' + jolieDate(d);
};
/* CE QU'IL Y A SUR UN JOUR : ses tâches et ses routines, ses dates limites, et les tâches sans date à y placer.
   Le même contenu dans la fiche du calendrier et dans la semaine de l'Accueil. */
export const contenuJour = (d) => {
  const L = datees().filter((x) => x.date === d && !x.plan),
    A = plusTard(),
    futur = d >= auj();
  /* on touche une ligne pour voir sa fiche, la déplacer ou la supprimer */
  const plan = surLeJour(d)
    .map((x) => {
      const R = reaction(x, x.ok ? 'heureux' : d < auj() ? 'fache' : '');
      return `<button class="coche ${x.ok ? 'fait' : ''} ${R.etat || ''}" data-a="ouvrirTache" data-id="${x.id}" style="--c:var(--${x.e})">${R.sticker || `<span class="pic">${ic(EVOLUTIONS[x.e].icone)}</span>`}<span><b>${net(x.t)}</b>${R.mot || ''}<small>${[S.heures[x.id], heures(x.min), x.j ? 'routine' : '', x.ok ? 'fait' : d < auj() ? 'pas fait' : ''].filter(Boolean).join(' · ')}</small></span>${ic('droite')}</button>`;
    })
    .join('');
  return `${futur ? `<button class="verre principal" data-a="planifier" data-id="jour.${d}">${ic('plus')}Ajouter une tâche</button>` : ''}
${plan ? `<div>${plan}</div>` : ''}${L.map((x) => `<div class="lig"><span style="flex:1"><b>${net(x.t)}</b><br><small>${x.sous || 'Date limite'}</small></span>${x.id ? `<button class="lien" data-a="calRetirer" data-id="${x.id}" aria-label="Enlever la date de ${net(x.t)}">Enlever</button>` : ''}</div>`).join('')}
${plan || L.length ? '' : `<p class="p">${futur ? 'Rien de prévu pour le moment.' : 'Rien n’a été noté ce jour-là.'}</p>`}
${futur && A.length ? `<details><summary>${A.length} tâche${A.length > 1 ? 's' : ''} dans « Plus tard »</summary>${A.map((x) => `<div class="lig"><span style="flex:1">${net(x.t)}</span><button class="verre petit" data-a="calPlacer" data-id="${d}.${x.id}" aria-label="Placer ${net(x.t)} ce jour-là">Placer ici</button></div>`).join('')}</details>` : ''}`;
};
/* LA FICHE D'UN JOUR, quand on le touche dans le calendrier. */
export const detailJour = (d) =>
  `<div class="dujour" id="dujour"><h2 style="font-size:24px">${d === auj() ? 'Aujourd’hui' : nomJour(d)}</h2>${contenuJour(d)}${BFERMER}</div>`;
/* LA SEMAINE DE L'ACCUEIL. choisi : le jour affiché dessous. Un point par évolution présente ce jour-là. */
export const semaineAccueil = (choisi) => {
  const titre = new Date(choisi + 'T12:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return `<section class="carte" id="bande"><div class="lig"><h2 class="mois">${titre}</h2><button class="verre rond petit" data-a="autreSemaine" data-id="-7" aria-label="Semaine précédente">${ic('gauche')}</button><button class="verre rond petit" data-a="autreSemaine" data-id="7" aria-label="Semaine suivante">${ic('droite')}</button></div>
<div class="sept cal jours">${joursSemaine(choisi)
    .map((d, i) => {
      const T = surLeJour(d),
        E = Object.keys(EVOLUTIONS).filter((k) => T.some((x) => x.e === k));
      return `<button data-a="voirJour" data-id="${d}" ${d === auj() ? 'aria-current="date"' : ''} aria-pressed="${d === choisi}" aria-label="${JOURS_LONGS[i]} ${jolieDate(d)}${T.length ? `, ${T.length} tâche${T.length > 1 ? 's' : ''}` : ''}"><small>${JOURS[i]}</small>${+d.slice(8)}<span>${E.map((k) => `<i style="background:var(--${k})"></i>`).join('')}</span></button>`;
    })
    .join('')}</div>${choisi === auj() ? '' : '<button class="lien" data-a="voirJour" data-id="">Revenir à aujourd’hui</button>'}</section>`;
};
