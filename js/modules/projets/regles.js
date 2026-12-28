/* =====================================================================
   REGLES.JS : les projets, leurs phases et leurs étapes
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { auj, jolieDate, plusJours } from '../../noyau/dates.js';
import { deviner } from '../../noyau/deviner.js';
import { pct } from '../../noyau/outils.js';
import { S } from '../../noyau/etat.js';
import { ajouterTache, estAFaire } from '../taches/regles.js';

/* ---------- UN PROJET (S.projets) ----------
   t, d, ic   son nom, le résultat voulu, son icône
   debut      le jour où il a été créé ('' = on ne sait pas)     date   sa fin
   phases     ses grandes parties, dans l'ordre : { id, t, fin }. Une liste vide = pas de phases.
              La dernière phase finit toujours le même jour que le projet.

   UNE ÉTAPE EST UNE VRAIE TÂCHE. Elle est rangée avec les autres, dans S.taches, avec deux champs en plus :
   projet (l'id du projet) et phase (l'id de sa phase). Il n'y a donc jamais de copie : cochée ici, elle est cochée partout. */

export const projetDe = (id) => S.projets.find((p) => p.id === id);
/* Les étapes d'un projet. Une étape annulée ne compte plus : elle est dans « Ma progression ». */
export const etapesProjet = (p) => S.taches.filter((x) => x.projet === p.id && x.statut !== 'annulee');
/* Les étapes d'une phase. Une étape sans phase connue va dans la première, pour ne jamais disparaître. */
export const etapesPhase = (p, ph) =>
  etapesProjet(p).filter((x) => x.phase === ph.id || (ph === p.phases[0] && !p.phases.some((y) => y.id === x.phase)));
const toutesFaites = (L) => L.length > 0 && !L.some(estAFaire);
export const phaseFinie = (p, ph) => toutesFaites(etapesPhase(p, ph));
/* La place de la dernière phase qui a des étapes. Une phase vide avant elle a été sautée ; une phase vide après reste à remplir. */
const derniereRemplie = (p) => p.phases.findLastIndex((ph) => etapesPhase(p, ph).length);
/* LA PHASE EN COURS : la première qui a encore une étape à faire, sinon la suivante à remplir. Aucune : tout est fini.
   Personne ne la choisit : dès qu'une phase est finie, la suivante s'ouvre. */
export const phaseActuelle = (p) =>
  p.phases.find((ph) => etapesPhase(p, ph).some(estAFaire)) || p.phases[derniereRemplie(p) + 1];
export const projetFini = (p) => toutesFaites(etapesProjet(p)) && !phaseActuelle(p);
/* « Planifié » tant que rien n'est fait ni prévu dans une journée. */
export const etatProjet = (p) =>
  projetFini(p) ? 'Terminé' : p.etat === 'En cours' || etapesProjet(p).some((x) => x.jour || !estAFaire(x)) ? 'En cours' : 'Planifié';
/* OÙ EN EST LE PROJET, en pourcentage. Avec des phases, chacune compte autant : finir la première de quatre donne 25 %.
   Sinon, un projet dont on n'a écrit que le début semblerait déjà terminé. */
export const pourcentProjet = (p) => {
  const part = (L) => (L.length ? L.filter((x) => !estAFaire(x)).length / L.length : 0);
  if (!p.phases.length) return pct(part(etapesProjet(p)), 1);
  const fin = derniereRemplie(p),
    P = p.phases.map((ph) => etapesPhase(p, ph)).filter((L, i) => L.length || i > fin);
  return pct(P.reduce((n, L) => n + part(L), 0), P.length);
};
/* La prochaine étape : la première à faire dans la phase en cours. */
export const prochaineEtape = (p) => {
  const ph = phaseActuelle(p);
  return (ph ? etapesPhase(p, ph) : etapesProjet(p)).find(estAFaire);
};
/* EN RETARD : la date est passée et ce n'est pas fini. L'application le dit, elle ne déplace rien. */
export const phaseEnRetard = (p, ph) => ph.fin < auj() && ph === phaseActuelle(p);
/* Quand une étape est prévue, en quelques mots. Vide : pas encore de jour. */
export const jourEtape = (x) =>
  !estAFaire(x) ? (x.le ? 'Faite le ' + jolieDate(x.le) : 'Faite') : !x.jour ? '' : x.jour === auj() ? 'Aujourd’hui' : x.jour < auj() ? 'À reprendre' : 'Prévue le ' + jolieDate(x.jour);

/* ---------- LES PHASES PROPOSÉES ---------- */
const NOMS_PHASES = ['Préparer', 'Réaliser', 'Vérifier', 'Terminer'];
const joursEntre = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
/* Jusqu'à dix jours : pas de phases, une seule liste suffit.
   Environ un mois : quatre phases d'une semaine, la dernière prend les jours qui restent.
   Sinon : quatre phases de même durée. */
export const proposerPhases = (debut, date) => {
  const n = joursEntre(debut, date);
  if (!(n > 10)) return [];
  const pas = n >= 27 && n <= 32 ? 7 : n / 4;
  return NOMS_PHASES.map((t, i) => ({ id: String(i + 1), t, fin: i === 3 ? date : plusJours(debut, Math.round(pas * (i + 1))) }));
};
/* Une phase de plus, à la fin : elle prend la moitié du temps de la dernière. La fin du projet ne bouge pas. */
export const phaseEnPlus = (phases, debut, date) => {
  const L = phases.map((x) => ({ ...x })),
    id = String(Math.max(0, ...L.map((x) => +x.id || 0)) + 1);
  if (L.length) {
    const de = L.at(-2)?.fin || debut || auj();
    L.at(-1).fin = plusJours(de, Math.max(0, Math.floor(joursEntre(de, date) / 2)));
  }
  return [...L, { id, t: '', fin: date }];
};
/* Ce qui ne va pas dans les phases écrites, en une phrase. Vide : tout va bien. */
export const erreurPhases = (L) => {
  if (L.some((x) => !x.t.trim())) return 'Donne un nom à chaque phase.';
  if (L.some((x) => !x.fin)) return 'Donne une date de fin à chaque phase.';
  const i = L.findIndex((x, n) => n && x.fin < L[n - 1].fin);
  return i > 0 ? `« ${L[i].t.trim()} » finit avant « ${L[i - 1].t.trim()} ». Change une des deux dates.` : '';
};
/* Ranger les phases choisies. Les étapes d'une phase enlevée passent dans celle d'avant, sinon dans la première. */
export const rangerPhases = (p, L) => {
  const garde = new Set(L.map((x) => x.id)),
    avant = p.phases;
  for (const x of S.taches.filter((y) => y.projet === p.id)) {
    if (garde.has(x.phase)) continue;
    const i = avant.findIndex((y) => y.id === x.phase);
    x.phase = avant.slice(0, Math.max(0, i)).findLast((y) => garde.has(y.id))?.id || L[0]?.id || '';
  }
  p.phases = L.map(({ id, t, fin }) => ({ id, t: t.trim(), fin }));
  if (L.length) p.date = L.at(-1).fin;
};
/* Changer la fin du projet : la dernière phase la suit, et aucune phase ne finit après. */
export const changerFin = (p, date) => {
  p.date = date;
  p.phases.forEach((ph, i) => {
    if (i === p.phases.length - 1 || ph.fin > date) ph.fin = date;
  });
};

/* ---------- LES ÉTAPES ---------- */
/* Une étape prend l'évolution de l'objectif du projet, sinon on la devine. Elle n'a pas encore de jour. */
export const ajouterEtape = (p, t, phase = '') => {
  const g = S.buts.find((x) => x.id === p.but);
  return ajouterTache({ t, e: g?.e || deviner(t).e, but: p.but, projet: p.id, phase });
};
/* Relier le projet à un autre objectif : ses étapes le suivent. */
export const relierProjet = (p, but) => {
  p.but = but;
  for (const x of S.taches) if (x.projet === p.id) x.but = but;
};
/* SUPPRIMER : les étapes pas faites partent avec le projet. Ce qui a été fait ou annulé reste dans « Ma progression ». */
export const enleverProjet = (id) => {
  const parti = (x) => x.projet === id && estAFaire(x);
  for (const x of S.taches.filter(parti)) delete S.heures[x.id];
  S.taches = S.taches.filter((x) => !parti(x));
  for (const x of S.taches)
    if (x.projet === id) {
      delete x.projet;
      delete x.phase;
    }
  S.projets = S.projets.filter((p) => p.id !== id);
};
