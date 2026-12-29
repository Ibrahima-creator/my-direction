/* =====================================================================
   STICKERS.JS : le petit personnage de l’application réagit à chaque tâche
   Faite : il est heureux. Pas faite à l’heure ou au jour prévu : il se fâche et demande pourquoi, pour rire.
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
/* Fâché pour rire : les sourcils froncés, les joues gonflées, et la fumée qui sort des oreilles. */
const FACHE =
  `<g class="fumee" fill="#94a3b8"><circle cx="5" cy="13" r="3.400"/><circle cx="9" cy="8" r="2.400"/><circle cx="43" cy="13" r="3.400"/><circle cx="39" cy="8" r="2.400"/></g>` +
  trace('M12 19l8 4M36 19l-8 4') +
  `<circle cx="17.500" cy="27" r="2.500" fill="#4a2511"/><circle cx="30.500" cy="27" r="2.500" fill="#4a2511"/>` +
  trace('M17 36q2-3.500 4.700-1.500t4.600 0T31 36');

/* CE QU'IL DIT. La tâche faite, puis la tâche oubliée. */
const BRAVOS = ['Bien joué !', 'Et une de moins !', 'Trop de classe !', 'Je danse de joie !', 'Ça, c’est toi !', 'Mission accomplie !'];
const REPROCHES = [
  'Allô ? Je t’attends, moi ! Pourquoi tu ne viens pas ?',
  'Pourquoi tu m’évites ? Je ne mords pas !',
  'Pourquoi ? Ne me dis pas que le canapé a encore gagné !',
  'Grrr ! Pourquoi ? Et pas l’excuse du chat, s’il te plaît !',
  'Pourquoi ? J’avais sorti mon plus beau drapeau, moi !',
  'Pourquoi ? Mon sac à dos est prêt depuis ce matin !',
];
/* Toujours la même phrase pour une tâche dans la journée, mais pas la même que sa voisine ni que la veille. */
const piocher = (L, id) => L[[...(id + auj())].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % L.length];

/* Le « ? » ou le « » » ne doit jamais se retrouver seul au début d'une ligne : l'espace devient insécable. */
const mot = (t) => `<small class="mot">${t.replace(/ ([?!:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')}</small>`;

/* LA RÉACTION à une tâche. etat : « heureux », « fache » ou rien. Renvoie le sticker et sa phrase.
   Si la personne a écrit son pourquoi avec cette tâche, il le lui rappelle : c'est plus utile qu'un reproche. */
export const reaction = (x, etat) => {
  if (!etat) return {};
  if (etat === 'heureux') return { etat: vue.fete === x.id ? 'heureux fete' : 'heureux', sticker: autocollant('content', '#ffd166', HEUREUX), mot: mot(piocher(BRAVOS, x.id)) };
  return { etat: 'fache', sticker: autocollant('grognon', '#ff9b73', FACHE), mot: mot(x.pourquoi ? `Eh oh ! Pourquoi tu traînes ? Tu m’avais dit : « ${net(x.pourquoi)} »` : piocher(REPROCHES, x.id)) };
};
