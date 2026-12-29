/* =====================================================================
   BOUTONS.JS : les petits morceaux d’écran réutilisés partout
   ===================================================================== */
import { EVOLUTIONS } from '../contenu/depart.js';
import { net } from '../noyau/outils.js';
import { S } from '../noyau/etat.js';
import { ic } from './icones.js';

/* petits morceaux d'écran réutilisés partout */
/* Une ligne à cocher. a : l'action au clic, id : quelle tâche, ok : cochée ou non, avant : ce qu'on met devant, date : la date limite. */
export const coche = (a, id, texte, sous, ok, avant = '', date = '') =>
  `<button class="coche" data-a="${a}" data-id="${id}" aria-pressed="${!!ok}">${avant}<span>${net(texte)}${sous ? `<small>${net(sous)}</small>` : ''}${date}</span><span class="b">${ic('ok')}</span></button>`;
/* LES DEUX BOUTONS d'une tâche du jour : ✓ fait, ✗ pas fait. Un seul des deux peut être allumé. */
export const deuxChoix = (x) =>
  `<span class="oui-non"><button class="rond-ok" data-a="fait" data-id="${x.id}" aria-pressed="${!!x.ok}" aria-label="${net(x.t)}, fait">${ic('ok')}</button><button class="rond-ok non" data-a="pasFait" data-id="${x.id}" aria-pressed="${!!x.non}" aria-label="${net(x.t)}, pas fait">${ic('non')}</button></span>`;
/* Une ligne à deux gestes : toucher le texte ouvre la fiche, toucher le rond coche.
   voir et cocher : les deux actions. avant : l'heure, si elle existe. x : id, t (titre), e (évolution), sous, ok, plus.
   ouverte : pour une ligne qui se déplie, vrai si son extension est visible.
   non : pour une tâche du jour, vrai si elle est marquée « pas fait ». La ligne montre alors ✓ et ✗.
   etat, sticker, mot : la réaction du personnage (modules/taches/stickers.js), à la place de l'icône.
   placee : la tâche a une heure, même si on ne la montre pas (utile pour la glisser). */
export const ligneDouble = (voir, cocher, x) =>
  `<div class="double ${x.ok ? 'fait' : ''} ${x.etat || ''}" ${x.placee ? 'data-placee' : ''} style="--c:var(--${x.e})">${x.avant === undefined ? '' : `<time>${x.avant}</time>`}${x.sticker || `<span class="signe">${ic(EVOLUTIONS[x.e].icone)}</span>`}<button data-a="${voir}" data-id="${x.id}" ${x.ouverte === undefined ? '' : `aria-expanded="${x.ouverte}"`}><b>${net(x.t)}</b>${x.sous ? `<small>${net(x.sous)}</small>` : ''}${x.mot || ''}${x.plus || ''}</button>${x.non === undefined ? `<button class="rond-ok" data-a="${cocher}" data-id="${x.id}" aria-pressed="${!!x.ok}" aria-label="${net(x.t)}, ${x.ok ? 'fait' : 'à faire'}">${ic('ok')}</button>` : deuxChoix(x)}</div>`;
/* Une barre de choix avec la goutte qui glisse (Semaine, Mois…). */
export const goutte = (nom, choix, actif, a) =>
  `<div class="barre" data-goutte="${nom}" role="group"><i class="goutte" aria-hidden="true"></i>${choix.map(([k, t]) => `<button data-a="${a}" data-id="${k}" aria-pressed="${k === actif}">${t}</button>`).join('')}</div>`;
/* Les quatre boutons des évolutions. valeur : ce qu'on écrit dessous, comme « 25 % ». */
export const quatre = (a, actif, valeur) =>
  `<div class="quatre" role="group" aria-label="Quatre évolutions">${(S.ordre || Object.keys(EVOLUTIONS))
    .map((k) => [k, EVOLUTIONS[k]])
    .map(
      ([k, e]) =>
        `<button class="verre" style="--c:var(--${k})" data-a="${a}" data-id="${k}" ${actif === null ? '' : `aria-pressed="${k === actif}"`}>${ic(e.icone)}<span>${e.nom}</span>${valeur ? `<b>${valeur(k)}</b>` : ''}</button>`,
    )
    .join('')}</div>`;
/* Le bouton « Retour » des écrans secondaires. Glisser le doigt vers la droite fait la même chose. */
export const bRetour = () => `<button class="lien retour" data-a="retour">${ic('gauche')}Retour</button>`;
/* Le titre d'un écran, avec un bouton à droite si besoin. */
export const tete = (t, bouton = '') => `<div class="tete"><h1>${t}</h1>${bouton}</div>`;
/* Un grand bouton de réponse : icône, titre, petite explication. */
export const choix = (a, id, icone, titre, aide, actif) =>
  `<button class="verre choix" data-a="${a}" data-id="${id}" aria-pressed="${actif}"><span class="pic">${ic(icone)}</span><span>${titre}<small>${aide}</small></span></button>`;
/* La même chose avec une case à cocher. rang : son numéro dans l'ordre choisi, 0 si elle n'est pas cochée. */
export const choixCase = (a, id, icone, titre, aide, rang) =>
  `<button class="verre choix" role="checkbox" data-a="${a}" data-id="${id}" aria-checked="${!!rang}"><span class="pic">${ic(icone)}</span><span>${titre}<small>${aide}</small></span><span class="case">${rang || ''}</span></button>`;
