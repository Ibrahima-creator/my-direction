/* =====================================================================
   ECRAN.JS : l’écran Projets et la fiche d’un projet
   ===================================================================== */
import { net } from '../../noyau/outils.js';
import { auj, jolieDate } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { goutte, ligneDouble, tete } from '../../composants/boutons.js';
import { jauge } from '../../composants/jauges.js';
import { BFERMER, champ } from '../../composants/fenetres.js';
import { estAFaire } from '../taches/regles.js';
import {
  etapesPhase, etapesProjet, etatProjet, jourEtape, phaseActuelle, phaseEnRetard, phaseFinie, pourcentProjet, prochaineEtape, projetFini,
} from './regles.js';

/* La barre et le pourcentage, puis la phase en cours (ou le nombre d'étapes) et la date de fin. */
const etatDesLieux = (p) => {
  const L = etapesProjet(p),
    ph = phaseActuelle(p),
    n = pourcentProjet(p),
    retard = !projetFini(p) && p.date && p.date < auj();
  return `<div class="lig"><div style="flex:1">${jauge(n)}</div><b>${n} %</b></div><div class="meta"><span>${ic('drapeau')}${
    ph ? `Phase ${p.phases.indexOf(ph) + 1} sur ${p.phases.length} : ${net(ph.t)}` : L.length ? `${L.filter((x) => !estAFaire(x)).length} sur ${L.length} étape${L.length > 1 ? 's' : ''}` : 'Pas encore d’étape'
  }</span>${p.date ? `<span>${ic('date')}${retard ? 'Devait finir le ' : ''}${jolieDate(p.date)}</span>` : ''}</div>`;
};
/* La prochaine étape, avec son bouton. Déjà prévue : on dit quand, sans proposer de l'ajouter une deuxième fois. */
const suite = (p) => {
  const x = prochaineEtape(p);
  if (!x) return projetFini(p) ? '' : `<button class="verre" data-a="nouvelleEtape" data-id="${p.id}">${ic('plus')}Ajouter une étape</button>`;
  const prevue = x.jour >= auj();
  return `<p><small>Prochaine étape${jourEtape(x) ? ' · ' + jourEtape(x) : ''}</small><br><b>${net(x.t)}</b></p>${prevue ? '' : `<button class="verre principal" data-a="placerEtape" data-id="${x.id}">${ic('date')}Ajouter à ma journée</button>`}`;
};
/* Une étape : toucher le texte ouvre la fiche de la tâche, toucher le rond coche. */
const ligneEtape = (x) => ligneDouble('ouvrirTache', 'etapeProjet', { ...x, ok: !estAFaire(x), sous: jourEtape(x) });
const VIDE = '<p class="p">Pas encore d’étape. Écris la première chose à faire.</p>';
/* Une phase tient sur une ligne, un toucher l'ouvre. ouvertes : celles à montrer dépliées. */
const lignePhase = (p, ph, ouvertes) => {
  const L = etapesPhase(p, ph),
    n = L.filter((x) => !estAFaire(x)).length,
    fin = jolieDate(ph.fin),
    sous = phaseFinie(p, ph) ? 'Terminée' : [L.length ? `${n} sur ${L.length}` : '', phaseEnRetard(p, ph) ? `Devait finir le ${fin}` : `Jusqu’au ${fin}`].filter(Boolean).join(' · ');
  return `<details class="phase" data-phase="${ph.id}" ${ouvertes.includes(ph.id) ? 'open' : ''}><summary>${phaseFinie(p, ph) ? ic('ok') : `<b class="num">${p.phases.indexOf(ph) + 1}</b>`}<span><b>${net(ph.t)}</b><small>${sous}</small></span>${ic('droite')}</summary><div>${L.map(ligneEtape).join('') || VIDE}</div></details>`;
};
/* LA FICHE D'UN PROJET : où il en est, ses phases (ou sa liste d'étapes), puis deux boutons. */
export const ficheProjet = (p, ouvertes = [phaseActuelle(p)?.id]) => {
  const g = S.buts.find((x) => x.id === p.but);
  return `<div class="lig"><span class="pic">${ic(p.ic)}</span><h2 style="font-size:24px">${net(p.t)}</h2></div>
${p.d || g ? `<p>${net(p.d)}${p.d && g ? '<br>' : ''}${g ? `<small>Pour : ${net(g.t)}</small>` : ''}</p>` : ''}
${etatDesLieux(p)}
<div>${p.phases.length ? p.phases.map((ph) => lignePhase(p, ph, ouvertes)).join('') : etapesProjet(p).map(ligneEtape).join('') || VIDE}</div>
<div class="rang"><button class="verre principal" style="flex:1" data-a="nouvelleEtape" data-id="${p.id}">${ic('plus')}Ajouter une étape</button><button class="verre" data-a="modifierProjet" data-id="${p.id}">${ic('plume')}Modifier</button></div>
<div class="rang">${BFERMER}</div>`;
};
/* LE FORMULAIRE DES PHASES : un nom et une date de fin par phase. */
export const champsPhases = (L) =>
  `<p class="p">${L.length ? 'Change les noms et les dates comme tu veux. Si tu enlèves une phase, ses étapes passent dans la phase d’avant.' : 'Sans phases, toutes les étapes sont dans une seule liste.'}</p>` +
  L.map(
    (x, i) =>
      `<fieldset class="phase" aria-label="Phase ${i + 1}">${champ('t' + i, 'Phase ' + (i + 1), x.t, 'required maxlength="40" autocomplete="off"')}<div class="lig">${champ('f' + i, i === L.length - 1 ? 'Fin du projet' : 'Jusqu’au', x.fin, 'type="date" required')}<button type="button" class="verre rond" data-a="phaseMoins" data-id="${i}" aria-label="Enlever la phase ${i + 1}">${ic('poubelle')}</button></div></fieldset>`,
  ).join('') +
  `${L.length < 8 ? `<button type="button" class="lien" data-a="phasePlus">${ic('plus')}Ajouter une phase</button>` : ''}<p class="erreur" id="erreurPhases" role="alert"></p>`;

Object.assign(ECRANS, {
  /* LES PROJETS : un bloc par projet, avec sa jauge et sa prochaine étape. */
  projets() {
    const F = vue.projets,
      L = S.projets.filter((p) => F === 'Tous' || etatProjet(p) === F);
    return (
      tete('Projets', `<button class="verre rond" data-a="nouveauProjet" aria-label="Nouveau projet">${ic('plus')}</button>`) +
      goutte(
        'projets',
        [
          ['Tous', 'Tous'],
          ['En cours', 'En cours'],
          ['Planifié', 'Planifiés'],
          ['Terminé', 'Terminés'],
        ],
        F,
        'vueProjets',
      ) +
      (L.map(
        (p) =>
          `<section class="carte demi"><div class="lig"><span class="pic">${ic(p.ic)}</span><h2>${net(p.t)}</h2><span class="puce">${etatProjet(p)}</span></div>${p.d ? `<p>${net(p.d)}</p>` : ''}${etatDesLieux(p)}${suite(p)}<button class="verre" data-a="ouvrirProjet" data-id="${p.id}" aria-label="Voir le projet ${net(p.t)}">Voir le projet</button></section>`,
      ).join('') || '<p class="carte">Aucun projet ici pour le moment.</p>')
    );
  },
});
