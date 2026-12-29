/* =====================================================================
   STICKERS.JS : le petit personnage de l’application réagit à chaque tâche
   ✓ fait : il est heureux. ✗ pas fait : il se met en colère pour rire. Il ne blâme jamais, et ne dit rien tant
   qu’on n’a pas touché un bouton.
   ===================================================================== */
import { net } from '../../noyau/outils.js';
import { auj } from '../../noyau/dates.js';
import { vue } from '../../noyau/etat.js';

/* La tête : un rond avec un bord blanc, comme un autocollant. visage : les yeux et la bouche. */
const autocollant = (nom, peau, visage) =>
  `<svg class="sticker ${nom}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="20" fill="#fff"/><circle cx="24" cy="26" r="17" fill="${peau}"/>${visage}</svg>`;
const trace = (d, plus = '') => `<path d="${d}" fill="none" stroke="#4a2511" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
/* Heureux : les yeux qui rient, une grande bouche, les joues roses et le drapeau levé. */
const HEUREUX =
  `<path d="M38 22V3" stroke="#6366f1" stroke-width="2.600" stroke-linecap="round"/><path d="M38 3l9 4-9 4z" fill="#6366f1"/>` +
  trace('M13.500 24q3-4.500 6 0M28.500 24q3-4.500 6 0') +
  `<circle cx="13" cy="30" r="2.600" fill="#ff8f8f"/><circle cx="35" cy="30" r="2.600" fill="#ff8f8f"/><path d="M16 30h16q-1.500 9-8 9t-8-9z" fill="#7a2416"/><path d="M19.500 37q4.500-3.500 9 0-2 2-4.500 2t-4.500-2z" fill="#ff7a7a"/>`;
/* En colère pour rire : de gros yeux qui louchent, les joues gonflées, une moue, et la fumée qui sort des oreilles. */
const FACHE =
  `<g class="fumee" fill="#94a3b8"><circle cx="4" cy="15" r="3.600"/><circle cx="8" cy="9" r="2.600"/><circle cx="44" cy="15" r="3.600"/><circle cx="40" cy="9" r="2.600"/></g><circle cx="11.500" cy="32" r="4.200" fill="#ff5d5d"/><circle cx="36.500" cy="32" r="4.200" fill="#ff5d5d"/><circle cx="18" cy="25" r="5.200" fill="#fff"/><circle cx="30" cy="25" r="5.200" fill="#fff"/><circle cx="20" cy="26" r="2.200" fill="#4a2511"/><circle cx="28" cy="26" r="2.200" fill="#4a2511"/>` +
  trace('M11.500 17.500l9 3.500M36.500 17.500l-9 3.500') +
  `<ellipse cx="24" cy="35.500" rx="3" ry="2.300" fill="#7a2416"/>`;

/* CE QU'IL DIT. Après ✓, puis après ✗. Des phrases drôles, jamais un reproche. */
const BRAVOS = ['Bien joué !', 'Et une de moins !', 'Trop de classe !', 'Je danse de joie !', 'Ça, c’est toi !', 'Mission accomplie !'];
const COLERES = [
  'Pourquoi ? Encore un coup du canapé, avoue !',
  'Grrr ! Pourquoi ? Qui a caché ta motivation ? Je mène l’enquête !',
  'Pourquoi ? Le chat s’est assis dessus, c’est ça ?',
  'Pourquoi ? Bon, je boude cinq minutes et on recommence !',
  'Pourquoi ? J’avais déjà préparé ma danse de la victoire !',
  'Pourquoi ? Je fume des oreilles, mais je t’aime bien quand même !',
];
/* Toujours la même phrase pour une tâche dans la journée, mais pas la même que sa voisine ni que la veille. */
const piocher = (L, id) => L[[...(id + auj())].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % L.length];

/* Le « ? » ou le « » » ne doit jamais se retrouver seul au début d'une ligne : l'espace devient insécable. */
const mot = (t) => `<small class="mot">${t.replace(/ ([?!:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')}</small>`;

/* LA RÉACTION à une tâche. etat : « heureux », « fache » ou rien. Renvoie le sticker et sa phrase.
   Si la personne a écrit son pourquoi avec cette tâche, il le lui rappelle : c'est ce qui donne envie de réessayer. */
export const reaction = (x, etat) => {
  if (!etat) return {};
  if (etat === 'heureux') return { etat: vue.fete === x.id ? 'heureux fete' : 'heureux', sticker: autocollant('content', '#ffd166', HEUREUX), mot: mot(piocher(BRAVOS, x.id)) };
  return { etat: 'fache', sticker: autocollant('grognon', '#ff9b73', FACHE), mot: mot(x.pourquoi ? `Grrr ! Pourquoi ? Et notre « ${net(x.pourquoi)} », alors ? Allez, on retente !` : piocher(COLERES, x.id)) };
};
