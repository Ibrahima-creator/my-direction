/* =====================================================================
   REGLES.JS : les objectifs et ce qui a une date
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { auj, dans, plusJours } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { estAFaire, joursAvant } from '../taches/regles.js';
import { projetFini } from '../projets/regles.js';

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
/* Tous ceux qui mènent à lui, étapes des étapes comprises. vus : ceux déjà rencontrés, pour ne jamais tourner en rond. */
export const descendants = (id, vus = new Set([id])) =>
  etapesDe(id).flatMap((g) => (vus.has(g.id) ? [] : (vus.add(g.id), [g, ...descendants(g.id, vus)])));
/* Les objectifs au-dessus de lui, du plus proche au plus grand. */
export const parents = (g) => {
  const L = [];
  for (let p = but(g.but); p && p !== g && !L.includes(p); p = but(p.but)) L.push(p);
  return L;
};
/* EN PAUSE : lui, ou un objectif au-dessus de lui. Ses étapes attendent donc avec lui, sans qu'on les change. */
export const enPause = (g) => !!g.pause || parents(g).some((p) => p.pause);
/* Un objectif actif : ni atteint, ni en pause. */
const actif = (g) => !g.ok && !enPause(g);
/* Une étape encore en cours. Une étape faite, ou dont la date est passée, laisse la place à une nouvelle. */
export const enCours = (g) => !g.ok && !(g.date && g.date < auj());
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
/* OÙ J'EN SUIS. nb : le nombre à atteindre, u : le mot (versets), fait : le nombre déjà atteint. */
export const reste = (g) => Math.max(0, g.nb - (g.fait || 0));
export const avancee = (g) => (g.nb ? `${g.fait || 0} sur ${accorder(g.nb, g.u)}` : '');
/* Le titre contient-il déjà le nombre, comme « Lire 12 livres » ? */
const titreCompte = (t, q) => !!q?.nb && (' ' + t).includes(' ' + accorder(q.nb, q.u));
/* Dans une liste, sous « Lire 12 livres », « 3 sur 12 » suffit. */
export const avanceeCourte = (g) => (titreCompte(g.t, g) ? `${g.fait || 0} sur ${g.nb}` : avancee(g));
/* Les jours qui restent : jusqu'à sa date, sinon toute sa durée. */
const joursRestants = (g) => (g.date ? joursAvant(g.date) : dureeDe(g.h).jours);
/* Ce qu'il faut faire en « jours » jours pour finir à temps. 0 : moins d'une unité, donc pas de rythme à cette échelle.
   0,95 et non 1 : une année a 365 jours, et 12 livres doivent bien donner 1 livre par mois. */
const partRestante = (g, jours) => {
  const n = (reste(g) * jours) / Math.max(1, joursRestants(g));
  return n >= 0.95 ? Math.min(reste(g), Math.ceil(n)) : 0;
};
/* Le rythme en une phrase, calculé sur ce qui reste : par jour si c'est possible, sinon par semaine ou par mois. */
export const rythme = (g) => {
  if (!g.nb || !reste(g) || joursRestants(g) < 0) return '';
  if (joursRestants(g) <= 1) return `Encore ${accorder(reste(g), g.u)}`;
  const [jours, mot] =
    [
      [1, 'par jour'],
      [7, 'par semaine'],
      [30, 'par mois'],
    ].find(([j]) => j <= joursRestants(g) && partRestante(g, j)) || [];
  return jours ? `Environ ${accorder(partRestante(g, jours), g.u)} ${mot}` : '';
};
/* Le titre d'une part : « Lire 12 livres » donne « Lire 1 livre ». Si le titre ne dit pas le nombre : « 84 versets ». */
export const titrePart = (g, nb) => (titreCompte(g.t, g) ? g.t.replace(accorder(g.nb, g.u), () => accorder(nb, g.u)) : accorder(nb, g.u));
/* COMBIEN DE FOIS PAR SEMAINE. Les jours proposés, bien répartis, du lundi au dimanche. On les change dans Mes routines. */
const JOURS_POUR = { 1: '0010000', 2: '1001000', 3: '1010100', 4: '1101100', 5: '1111100', 6: '1111110', 7: '1111111' };
/* Le nom de la routine : « Lire 12 livres » donne « Lire des livres ». */
const nomRoutine = (t, q) => (q?.nb > 1 && titreCompte(t, q) ? t.replace(accorder(q.nb, q.u), () => (q.u === 'fois' ? '' : 'des ' + q.u)).trim() : t);
/* Créer la routine d'un objectif. jours : un nombre de fois, ou les jours choisis comme « 1010100 ». Une routine du même nom, encore reliée à rien, est reprise : jamais deux fois la même. */
export const creerRoutine = (g, jours, min) => {
  const t = nomRoutine(g.t, g),
    j = JOURS_POUR[jours] || jours,
    deja = S.habitudes.find((h) => !h.but && h.t.toLowerCase() === t.toLowerCase());
  if (deja) return Object.assign(deja, { but: g.id, j, ...(min ? { min } : {}) });
  const h = { id: 'r' + g.id, t, e: g.e, min: min || 30, j, but: g.id };
  S.habitudes.push(h);
  return h;
};
/* Les sept jours d'une semaine, du lundi au dimanche. d : un jour de cette semaine, aujourd'hui si on ne dit rien. */
export const joursSemaine = (d = auj()) => {
  const lundi = plusJours(d, -((new Date(d + 'T12:00').getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => plusJours(lundi, i));
};
/* Les routines à montrer dans Semaine : celles d'un objectif plus long qui n'a pas d'étape pour la semaine.
   S'il en a une, elle est déjà dans la liste : on ne dit pas deux fois la même chose. */
export const routinesSemaine = () =>
  S.habitudes
    .filter((h) => {
      const g = but(h.but);
      return g && !g.ok && g.h !== 'semaine' && !enPause(g) && !descendants(g.id).some((x) => x.h === 'semaine');
    })
    .map((h) => ({ ...h, prevu: [...h.j].filter((x) => x === '1').length, faites: joursSemaine().filter((d) => S.fait[d]?.[h.id]).length }));
/* Où il en est, en pourcentage : son nombre, sinon ses étapes. Rien à compter : null. */
export const pourcent = (g) => {
  const E = etapesDe(g.id).filter((x) => !x.pause),
    [n, total] = g.nb ? [g.fait || 0, g.nb] : [E.filter((x) => x.ok).length, E.length];
  return g.ok ? 100 : total ? Math.min(100, Math.round((n / total) * 100)) : null;
};
/* La part proposée pour une nouvelle étape : 1000 versets sur l'année donnent 20 versets pour la semaine. */
export const partPour = (g, h) => (g?.nb ? Math.min(reste(g), Math.ceil(partDe(g.nb, g.h, dureeDe(h).jours))) : 0);
/* NOTER UNE AVANCÉE. Trois versets appris comptent pour la semaine, le mois et l'année : on ne les note qu'une fois.
   Avancent ensemble : lui, puis dans la même famille ceux qui comptent la même chose et sont encore en cours.
   Un objectif est atteint quand son nombre est atteint. */
export const avancer = (g, n) => {
  const famille = [g, ...parents(g)].at(-1),
    L = [famille, ...descendants(famille.id)].filter((x) => x === g || (x.nb && x.u === g.u && actif(x) && enCours(x)));
  for (const x of L) noterFait(x, (x.fait || 0) + n);
  return L;
};
/* Écrire le nombre atteint. Coché en arrivant au bout ; décoché si une correction fait repasser dessous. */
export const noterFait = (x, fait) => {
  const avant = x.fait || 0;
  x.fait = Math.min(999999, Math.max(0, fait));
  if (x.fait >= x.nb) x.ok = 1;
  else if (x.fait < avant) x.ok = 0;
};
/* COCHER « Apprendre 3 versets » FAIT AVANCER SON OBJECTIF. Le nombre est lu dans le titre, avec le mot de l'objectif.
   Une tâche qui porte le titre entier (« Lire 12 livres ») ne dit pas combien a été fait : elle ne compte pas. */
const nombreDans = (x, g) => {
  if (!g?.nb || (x.t === g.t && g.nb > 1)) return 0;
  const N = (x.t.match(/\d+/g) || []).map(Number);
  return N.find((n) => n > 0 && n < 1e6 && titreCompte(x.t, { nb: n, u: g.u })) || 0;
};
/* À appeler après avoir coché ou décoché. compte : ce qui a été ajouté, et à quels objectifs, pour l'enlever si on décoche.
   Rend l'objectif qui a changé, ou rien. */
export const compterTache = (x) => {
  const g = but(x?.but);
  if (x?.statut === 'faite' && !x.compte) {
    const n = nombreDans(x, g);
    if (!n) return;
    x.compte = { n, buts: avancer(g, n).map((y) => y.id) };
    return g;
  }
  if (x?.statut === 'afaire' && x.compte) {
    for (const y of x.compte.buts.map(but)) if (y?.nb) noterFait(y, (y.fait || 0) - x.compte.n);
    delete x.compte;
    return g;
  }
};
/* AJOUTER À MA JOURNÉE : ce qu'on peut y envoyer depuis un objectif.
   Un nombre donne la part du jour. Sinon ses étapes, de la plus proche à la plus lointaine.
   Un grand objectif sans nombre n'est proposé que s'il n'a pas encore d'étape. */
export const aPlacer = (g) => {
  const rang = (x) => DUREES.findIndex((d) => d.h === x.h),
    E = descendants(g.id)
      .filter((x) => actif(x) && !(x.nb && g.nb && x.u === g.u))
      .sort((a, b) => rang(a) - rang(b));
  return g.nb || !E.length ? [g, ...E] : E;
};
/* Le titre de la tâche : « 3 versets » pour un nombre, sinon le titre de l'étape. */
export const enTache = (g) => {
  const n = g.nb && joursRestants(g) >= 0 ? partRestante(g, 1) : 0;
  return n ? titrePart(g, n) : g.t;
};
/* SUPPRIMER sans laisser de restes : l'objectif part avec toutes ses étapes. Les tâches, routines et projets restent.
   S'il menait à un objectif plus grand, ils se rattachent à celui-ci. */
export const enleverBut = (id) => {
  const partis = new Set([id, ...descendants(id).map((g) => g.id)]),
    plusGrand = parents(but(id))[0]?.id || '';
  S.buts = S.buts.filter((g) => !partis.has(g.id));
  for (const x of [...S.taches, ...S.habitudes, ...S.projets]) if (partis.has(x.but)) x.but = plusGrand;
};
/* Un nombre de six chiffres au plus, puis un mot. Le formulaire vérifie la même chose avant d'enregistrer. */
export const QUANTITE = '\\s*([1-9](?:\\s?\\d){0,5})\\s*([^\\d\\s].{0,40})?';
/* « 1000 versets » devient le nombre 1000 et le mot « versets ». Sans nombre au début : rien. */
export const lireQuantite = (texte) => {
  const m = new RegExp(`^${QUANTITE}$`).exec(texte || ''),
    nb = m ? +m[1].replace(/\s/g, '') : 0;
  return nb > 0 ? { nb, u: (m[2] || 'fois').trim() } : null;
};
/* Tout ce qui a une date. plan : la tâche est prévue ce jour-là. Sinon c'est une date limite ;
   avec un id, on peut l'enlever depuis le calendrier. */
export const datees = () => [
  ...S.taches
    .map((x) => ({ t: x.t, date: x.statut === 'faite' ? x.le : x.statut === 'afaire' ? x.jour : '', plan: 1 }))
    .filter((x) => x.date),
  ...S.taches.filter((x) => estAFaire(x) && x.date && x.date !== x.jour).map((x) => ({ t: x.t, date: x.date, id: x.id })),
  ...S.projets
    .filter((p) => p.date && !projetFini(p))
    .map((p) => ({ t: p.t, date: p.date, sous: 'Fin du projet' })),
  ...S.buts.filter((g) => g.date && actif(g)).map((g) => ({ t: g.t, date: g.date, sous: 'Objectif à atteindre' })),
];
