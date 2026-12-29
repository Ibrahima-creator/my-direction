/* =====================================================================
   COPIE.JS : fabriquer et relire le fichier de sauvegarde
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).

   fabriquerCopie(S)   transforme les données en texte, prêt à être rangé dans un fichier
   lireCopie(texte)    vérifie ce texte. Réponse : { donnees, quand } ou { erreur: 'une phrase' }

   Pourquoi tout vérifier ? Un fichier peut être abîmé, ou venir de quelqu'un d'autre. On garde
   seulement les champs connus, écrits dans la bonne forme. Rien d'autre n'entre dans l'application.
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { moderniser, VERSION } from '../../noyau/anciennes.js';
import { estObjet } from '../../noyau/etat.js';

/* Le numéro de la forme du fichier est celui des données (VERSION, dans noyau/anciennes.js).
   Un fichier d'une version plus ancienne est toujours accepté : on le convertit après l'avoir vérifié. */
/* ---------- LES FORMES : chaque petite fonction rend la valeur, ou s'arrête si elle est mauvaise ---------- */
const refuser = () => {
  throw new Error('forme inattendue');
};
/* Une valeur qui suit un modèle. ^ = début, $ = fin, \d = un chiffre, {4} = quatre fois. */
const suit = (modele) => (v) => (typeof v === 'string' && modele.test(v) ? v : refuser());
const unParmi = (...choix) => (v) => (choix.includes(v) ? v : refuser());
const unTexte = (v) => (typeof v === 'string' && v.length <= 20000 ? v : refuser());
const unNombre = (v) => (Number.isFinite(v) && Math.abs(v) < 1e6 ? v : refuser());
const ouiNon = (v) => (v === 0 || v === 1 || typeof v === 'boolean' ? v : refuser());
const unId = suit(/^[\w-]{1,60}$/);
const uneDate = suit(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
const uneHeure = suit(/^([01]\d|2[0-3]):[0-5]\d$/);
const septJours = suit(/^[01]{7}$/);
const lienChaine = suit(/^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/);
const evolution = (v) => (Object.hasOwn(EVOLUTIONS, v) ? v : refuser());
/* Vide, ou bien de la bonne forme. */
const ouVide = (forme) => (v) => (v === '' || v === null ? v : forme(v));
/* Une liste dont chaque élément a la même forme. */
const listeDe = (forme) => (v) => (Array.isArray(v) && v.length <= 5000 ? v.map(forme) : refuser());
/* Une suite de longueur fixe, comme [texte, 1]. */
const suiteDe = (...formes) => (v) =>
  Array.isArray(v) && v.length === formes.length ? v.map((x, i) => formes[i](x)) : refuser();
/* Un carnet : des noms libres, tous vérifiés, suivis de valeurs de même forme. */
const carnetDe = (nom, forme) => (v) =>
  estObjet(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [nom(k), forme(x)])) : refuser();
/* Une fiche : les champs obligatoires, puis les facultatifs. Un champ inconnu est laissé de côté. */
const ficheDe = (obligatoires, facultatifs = {}) => (v) => {
  if (!estObjet(v)) refuser();
  const r = {};
  for (const [k, forme] of Object.entries(obligatoires)) r[k] = forme(v[k]);
  for (const [k, forme] of Object.entries(facultatifs)) if (v[k] !== undefined) r[k] = forme(v[k]);
  return r;
};
/* ---------- LES DONNÉES DE L'APPLICATION ----------
   Une ligne par tiroir de S. Un nouveau champ de S doit être ajouté ici :
   sinon, il manquerait dans la copie (un test le vérifie). */
const TACHE = [
  { id: unId, t: unTexte, e: evolution, min: unNombre, jour: ouVide(uneDate), statut: unParmi('afaire', 'faite', 'annulee'), reports: listeDe(uneDate) },
  { note: unTexte, pourquoi: unTexte, non: uneDate, date: ouVide(uneDate), but: ouVide(unId), i: unNombre, u: unNombre, f: unNombre, ess: ouiNon, le: ouVide(uneDate), projet: unId, phase: ouVide(unId), compte: ficheDe({ n: unNombre, buts: listeDe(unId) }) },
];
/* Une tâche terminée ou annulée doit dire quel jour. Vide : on ne sait plus, comme pour un ancien jalon déjà coché. */
const uneTache = (v) => {
  const x = ficheDe(...TACHE)(v);
  return x.statut === 'afaire' || x.le !== undefined ? x : refuser();
};
const PRIORITE = [
  { id: unId, t: unTexte, e: evolution, min: unNombre },
  { date: ouVide(uneDate), but: ouVide(unId), i: unNombre, u: unNombre, f: unNombre, le: uneDate, note: unTexte },
];
const TIROIRS = {
  version: unParmi(VERSION),
  taches: listeDe(uneTache),
  nom: unTexte,
  accueilli: ouiNon,
  vueJour: unParmi('ligne', 'liste'),
  reveil: uneHeure,
  coucher: uneHeure,
  heures: carnetDe(unId, ouVide(uneHeure)),
  decale: ouVide(ficheDe({ jour: uneDate, heures: carnetDe(unId, ouVide(uneHeure)) })),
  arrive: ouVide(ficheDe({ jour: uneDate, min: unNombre })),
  chaines: listeDe(ficheDe({ t: unTexte, l: lienChaine }, { d: unTexte })),
  mode: unParmi('normal', 'leger', 'recup', 'court'),
  modeJour: ouVide(uneDate),
  glisse: ouiNon,
  listeDabord: ouiNon,
  theme: unParmi('', 'light', 'dark'),
  fait: carnetDe(uneDate, carnetDe(unId, ouiNon)),
  essais: carnetDe(uneDate, listeDe(unId)),
  bilans: listeDe(ficheDe({ d: uneDate, t: unTexte })),
  habitudes: listeDe(ficheDe({ id: unId, t: unTexte, e: evolution, min: unNombre, j: septJours }, { but: ouVide(unId), note: unTexte, pourquoi: unTexte })),
  buts: listeDe(
    ficheDe(
      { id: unId, h: unParmi('long', 'six', 'trois', 'mois', 'semaine'), e: evolution, t: unTexte },
      { ech: suiteDe(unTexte, unTexte, unTexte, unTexte, unTexte), but: ouVide(unId), ok: ouiNon, date: ouVide(uneDate), nb: unNombre, u: unTexte, fait: unNombre, pause: ouiNon },
    ),
  ),
  projets: listeDe(
    ficheDe(
      { id: unId, t: unTexte, d: unTexte, ic: unId, etat: unTexte, phases: listeDe(ficheDe({ id: unId, t: unTexte, fin: uneDate })) },
      { debut: ouVide(uneDate), date: ouVide(uneDate), but: ouVide(unId) },
    ),
  ),
  apprendre: ficheDe({
    sujet: unTexte,
    intention: unTexte,
    synthese: unTexte,
    pas: suiteDe(...Array(5).fill(suiteDe(unTexte, ouiNon))),
    ressources: listeDe(suiteDe(unTexte, unTexte)),
    cartes: listeDe(suiteDe(unTexte, unTexte)),
  }),
  historique: carnetDe(uneDate, suiteDe(unNombre, unNombre)),
  chat: listeDe(ficheDe({ t: unTexte }, { moi: ouiNon, a: unId, b: unTexte })),
  lus: listeDe(unId),
  ordre: listeDe(evolution),
  texte: unTexte,
  brouillon: ouVide(listeDe(ficheDe({ t: unTexte, k: unParmi('r', 'c', 'l'), e: evolution, j: septJours, act: unTexte }))),
};
/* Les tiroirs des versions 1 et 2, encore lus dans un ancien fichier. Un projet y a des jalons : [texte, fait]. */
const TIROIRS_V2 = {
  ...TIROIRS,
  version: unParmi(2),
  projets: listeDe(
    ficheDe(
      { id: unId, t: unTexte, d: unTexte, ic: unId, etat: unTexte, jalons: listeDe(suiteDe(unTexte, ouiNon)) },
      { date: ouVide(uneDate), but: ouVide(unId) },
    ),
  ),
};
const TIROIRS_V1 = {
  ...TIROIRS_V2,
  version: () => 1,
  taches: () => [],
  essentiel: ouVide(ficheDe({ id: unId, raison: unTexte })),
  planifies: listeDe(ficheDe({ id: unId, t: unTexte, e: evolution, min: unNombre, jour: uneDate }, { ess: ouiNon, report: ouiNon, note: unTexte, but: ouVide(unId) })),
  datesPlusTard: carnetDe(unTexte, ouVide(uneDate)),
  plusTard: listeDe(unTexte),
  priorites: listeDe(ficheDe(...PRIORITE)),
  terminees: listeDe(ficheDe(...PRIORITE)),
};
/* Ce qui appartient à l'appareil et non à la personne : les réglages des notifications et la date de l'export. */
const PROPRES_A_L_APPAREIL = ['rappels', 'ferme', 'avertis', 'exporteLe'];
/* Sans ces tiroirs, ce n'est pas une vraie copie : l'application ne pourrait rien afficher. */
const INDISPENSABLES = ['heures', 'fait', 'habitudes', 'buts', 'projets', 'apprendre'];
/* ---------- FABRIQUER ET RELIRE ---------- */
export const fabriquerCopie = (donnees) => {
  const d = { ...donnees };
  for (const k of PROPRES_A_L_APPAREIL) delete d[k];
  return JSON.stringify({ application: 'MY DIRECTION', format: donnees.version || 1, quand: new Date().toISOString(), donnees: d }, null, 1);
};
export const lireCopie = (texte) => {
  let c;
  try {
    c = JSON.parse(texte);
  } catch {
    return { erreur: 'Le fichier semble abîmé, ou ce n’est pas une copie.' };
  }
  if (c?.application !== 'MY DIRECTION' || !Number.isInteger(c.format) || !estObjet(c.donnees))
    return { erreur: 'Ce fichier n’est pas une copie de MY DIRECTION.' };
  if (c.format > VERSION)
    return { erreur: 'Cette copie vient d’une version plus récente de l’application. Recharge la page, puis réessaie.' };
  const v1 = c.format < 2,
    forme = v1 ? TIROIRS_V1 : c.format < VERSION ? TIROIRS_V2 : TIROIRS;
  if ([...INDISPENSABLES, ...(v1 ? ['priorites', 'plusTard'] : ['version', 'taches'])].some((k) => c.donnees[k] === undefined)) return { erreur: 'Il manque des données dans cette copie.' };
  try {
    const quand = new Date(c.quand);
    if (isNaN(quand)) refuser();
    return { donnees: moderniser(ficheDe({}, forme)(c.donnees)), quand };
  } catch {
    return { erreur: 'Une partie de cette copie est abîmée.' };
  }
};
