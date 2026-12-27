/* =====================================================================
   REGLES.JS : les objectifs et ce qui a une date
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { dans } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { estFait } from '../taches/regles.js';

/* Retrouver un objectif grâce à son id. */
export const but = (id) => S.buts.find((g) => g.id === id);
/* LES DURÉES, de la plus proche à la plus lointaine : la clé h, le titre, le nom court, le nombre de jours.
   Un mois compte pour 30 jours et une année pour 12 mois : les nombres tombent juste. */
export const DUREES = [
  { h: 'semaine', titre: 'Cette semaine', court: 'Semaine', jours: 7 },
  { h: 'mois', titre: 'Ce mois-ci', court: 'Mois', jours: 30 },
  { h: 'trois', titre: 'Dans 3 mois', court: '3 mois', jours: 90 },
  { h: 'six', titre: 'Dans 6 mois', court: '6 mois', jours: 180 },
  { h: 'long', titre: 'Cette année', court: 'Année', jours: 360 },
];
export const dureeDe = (h) => DUREES.find((d) => d.h === h);
/* La date proposée quand on crée un objectif : dans 7 jours, dans 30 jours… */
export const dateDe = (h) => dans(h === 'long' ? 365 : dureeDe(h).jours);
/* Les étapes d'un objectif : les objectifs plus proches qui y mènent. */
export const etapesDe = (id) => S.buts.filter((g) => g.but === id);
/* DÉCOUPER UN GRAND NOMBRE. 1000 versets sur l'année : 500 en 6 mois, 250 en 3 mois, 84 par mois, 20 par semaine.
   On arrondit au-dessus, pour arriver à temps. Une part plus petite que 1 n'est pas proposée. */
const partDe = (nb, h, jours) => (nb * jours) / dureeDe(h).jours;
export const decouper = (nb, h) =>
  DUREES.filter((d) => d.jours < dureeDe(h).jours && partDe(nb, h, d.jours) >= 1).map((d) => ({
    h: d.h,
    nb: Math.ceil(partDe(nb, h, d.jours)),
  }));
/* « 20 versets », mais « 1 verset » : on enlève le s du premier mot. Fois, mois, cours le gardent. */
export const accorder = (n, u) => `${n} ${n > 1 || /^(fois|mois|cours|pas)\b/.test(u) ? u : u.replace(/^(\S+)s(?=\s|$)/, '$1')}`;
/* Le rythme en une phrase : par jour si c'est possible, sinon par semaine ou par mois. */
export const rythme = ({ nb, u, h }) => {
  if (!nb) return '';
  const [n, mot] = [
    [partDe(nb, h, 1), 'par jour'],
    [partDe(nb, h, 7), 'par semaine'],
    [partDe(nb, h, 30), 'par mois'],
  ].find(([n]) => n >= 1) || [0];
  return n ? `Environ ${accorder(Math.ceil(n), u)} ${mot}` : '';
};
/* « 1000 versets » devient le nombre 1000 et le mot « versets ». Sans nombre au début : rien. */
export const lireQuantite = (texte) => {
  const m = /^\s*(\d[\d\s]{0,7})\s*(\D.{0,40})?$/.exec(texte || ''),
    nb = m ? +m[1].replace(/\s/g, '') : 0;
  return nb > 0 ? { nb, u: (m[2] || 'fois').trim() } : null;
};
/* Tout ce qui a une date limite. id : p = priorité, t = idée de « Plus tard », rien = projet. */
export const datees = () => [
  ...S.planifies.map((x) => ({ t: x.t, date: x.jour, plan: 1 })),
  ...S.priorites.filter((p) => p.date && !estFait(p.id)).map((p) => ({ t: p.t, date: p.date, id: 'p.' + p.id })),
  ...S.plusTard
    .map((t, i) => ({ t, date: S.datesPlusTard[t], id: 't.' + i, sous: 'Plus tard' }))
    .filter((x) => x.date),
  ...S.projets
    .filter((p) => p.date && !p.jalons.every((j) => j[1]))
    .map((p) => ({ t: p.t, date: p.date, sous: 'Fin du projet' })),
  ...S.buts.filter((g) => g.date && !g.ok).map((g) => ({ t: g.t, date: g.date, sous: 'Objectif à atteindre' })),
];
export const sansDate = () => [
  ...S.priorites.filter((p) => !p.date && !estFait(p.id)).map((p) => ({ t: p.t, id: 'p.' + p.id, sous: 'Priorité' })),
  ...S.plusTard
    .map((t, i) => ({ t, id: 't.' + i, sous: 'Plus tard' }))
    .filter((x) => !S.datesPlusTard[x.t]),
];
/* Donner ou enlever (date vide) la date d'une tâche du calendrier. */
export const changerDate = (id, date) => {
  const [genre, ref] = [id[0], id.slice(2)];
  if (genre === 'p') S.priorites.find((p) => p.id === ref).date = date;
  else if (date) S.datesPlusTard[S.plusTard[ref]] = date;
  else delete S.datesPlusTard[S.plusTard[ref]];
};
