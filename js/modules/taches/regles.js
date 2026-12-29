/* =====================================================================
   REGLES.JS : la liste unique des tâches, les reports et les dates limites
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { auj, jolieDate } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { deviner } from '../../noyau/deviner.js';
import { maintenant, surLigne } from '../journee/horloge.js';

/* ---------- UNE SEULE SORTE DE TÂCHE (S.taches) ----------
   jour     le jour prévu : aujourd'hui, une date à venir, ou '' pour « Plus tard »
   statut   'afaire', 'faite' ou 'annulee'      le       le jour où elle a été faite ou annulée
   reports  les jours où elle était prévue avant d'être repoussée
   ess      1 si c'est « La plus importante »   date     la date limite, facultative
   projet, phase   seulement pour une étape de projet (voir modules/projets/regles.js)
   i, u, f  importance, urgence, facilité, de 1 à 5 : l'assistant s'en sert pour classer
   Les routines restent à part (S.habitudes) : elles reviennent, et se cochent jour par jour dans S.fait. */

/* Fabriquer une tâche complète à partir de ce qu'on sait. Seul le titre (t) est obligatoire. */
export const creerTache = (x) => {
  const base = 'j' + Date.now().toString(36);
  let id = x.id || base;
  /* deux tâches créées au même instant gardent chacune leur nom unique */
  for (let n = 2; !x.id && trouverTache(id); n++) id = base + '-' + n;
  return { note: '', e: deviner(x.t).e, min: 30, jour: '', date: '', but: '', i: 3, u: 3, f: 3, statut: 'afaire', reports: [], ...x, id };
};
export const ajouterTache = (x) => {
  const t = creerTache(x);
  S.taches.push(t);
  return t;
};
/* Retrouver une tâche ou une routine grâce à son id. */
export const trouverTache = (id) => S.taches.find((x) => x.id === id) || S.habitudes.find((x) => x.id === id);
/* SON POURQUOI : celui écrit avec la tâche, sinon celui de l'objectif auquel elle mène. */
export const pourquoiDe = (x) => x.pourquoi || S.buts.find((g) => g.id === x.but)?.ech?.[0] || '';
export const estAFaire = (x) => x.statut === 'afaire';
/* Les routines et les conseils cochés aujourd'hui. Chaque jour a sa propre liste, donc tout se décoche le lendemain. */
export const faits = () => S.fait[auj()] || (S.fait[auj()] = {});
/* Cette tâche ou cette routine est-elle faite ? */
export const estFait = (id) => {
  const x = S.taches.find((y) => y.id === id);
  return x ? x.statut === 'faite' : !!faits()[id];
};
/* La personne a-t-elle touché ✗, « pas fait » ? Une tâche retient le jour ; une routine a 0 dans la liste du jour. */
export const estNon = (id) => {
  const x = S.taches.find((y) => y.id === id);
  return x ? !!x.non && x.statut === 'afaire' : faits()[id] === 0;
};
/* Dire « pas fait », ou l'enlever. Une tâche déjà cochée est d'abord décochée. */
export const direNon = (id, oui = !estNon(id)) => {
  const x = S.taches.find((y) => y.id === id);
  if (oui) cocher(id, false);
  if (!x) oui ? (faits()[id] = 0) : delete faits()[id];
  else if (oui) x.non = auj();
  else delete x.non;
};
/* Cocher ou décocher. Une tâche faite retient le jour : elle ne revient pas le lendemain. */
export const cocher = (id, oui = !estFait(id)) => {
  const x = S.taches.find((y) => y.id === id);
  if (!x) return oui ? (faits()[id] = 1) : delete faits()[id];
  delete x.non;
  x.statut = oui ? 'faite' : 'afaire';
  if (oui) x.le = auj();
  else delete x.le;
};
/* Une tâche annulée n'est pas effacée : on la retrouve dans « Ma progression ». */
export const annuler = (x) => {
  x.statut = 'annulee';
  x.le = auj();
  delete x.ess;
};
/* CHANGER DE JOUR. Vide = « Plus tard ». Si la tâche est repoussée, on garde le jour où elle était prévue. */
export const deplacer = (x, jour) => {
  if (jour === x.jour) return;
  if (x.jour && (!jour || jour > x.jour)) x.reports.push(x.jour);
  x.jour = jour;
  /* nouveau jour, nouvelle chance : le « pas fait » s'efface */
  delete x.non;
  delete x.ess;
  /* son heure la suit, sauf si elle n'a plus de sens : plus de jour, ou une heure déjà passée */
  if (!jour || (jour === auj() && S.heures[x.id] && surLigne(S.heures[x.id]) < maintenant())) delete S.heures[x.id];
};
/* Remettre à aujourd'hui une tâche de « Plus tard », terminée ou annulée. */
export const reprendre = (x) => {
  x.statut = 'afaire';
  delete x.le;
  if (x.jour !== auj()) deplacer(x, auj());
};
/* LE MODE DU JOUR. Normalement, on voit toutes ses tâches. Après « J'ai pris du retard », la liste s'allège :
   leger : la plus importante et ce qui est court. recup : cinq minutes. court : 30 minutes au plus. */
export const alleger = (mode) => {
  S.mode = mode;
  S.modeJour = auj();
};
/* Le lendemain, on revoit tout. */
export const finirAllegee = () => {
  if (S.mode !== 'normal' && S.modeJour !== auj()) S.mode = 'normal';
};
/* En journée allégée : la durée la plus longue qui reste affichée. */
export const dureeCourte = () => (S.mode === 'recup' ? 10 : 15);
/* Les tâches d'un jour : celles qui y sont prévues, et celles qui y ont été faites. Pas les annulées. */
export const tachesDu = (d) => S.taches.filter((x) => (x.statut === 'faite' ? x.le === d : estAFaire(x) && x.jour === d));
export const aFaireAujourdhui = () => tachesDu(auj()).filter(estAFaire);
/* LA PLUS IMPORTANTE : celle que la personne a choisie, sinon la première de sa liste. */
export const essentielDuJour = () => {
  const L = aFaireAujourdhui();
  return L.find((x) => x.ess) || L[0];
};
/* Une seule par jour : les autres du même jour perdent la marque. */
export const choisirEssentiel = (x) => {
  S.taches.forEach((y) => y.jour === x.jour && delete y.ess);
  x.ess = 1;
};
/* Ce que l'Accueil affiche. En journée allégée, la plus importante, ce qui est court et ce qui est déjà fait. */
export const tachesAffichees = () => {
  const p = essentielDuJour();
  return tachesDu(auj()).filter((x) => S.mode === 'normal' || !estAFaire(x) || x === p || x.min <= dureeCourte());
};
/* À REPRENDRE : prévues un jour passé et pas faites. L'application ne les déplace jamais toute seule. */
export const aReprendre = () => S.taches.filter((x) => estAFaire(x) && x.jour && x.jour < auj()).sort((a, b) => a.jour.localeCompare(b.jour));
/* « Plus tard » : les tâches sans jour. Une étape de projet sans jour attend dans son projet, pas ici. */
export const plusTard = () => S.taches.filter((x) => estAFaire(x) && !x.jour && !x.projet);
/* Terminées ou annulées, la plus récente d'abord. */
export const classees = () => S.taches.filter((x) => !estAFaire(x)).reverse().sort((a, b) => b.le.localeCompare(a.le));
/* La durée affichée selon le mode : 5 minutes en repos, 30 au plus si on a peu de temps. */
export const duree = (p) => (S.mode === 'recup' ? 5 : S.mode === 'court' ? Math.min(30, p.min) : p.min);
/* LES DATES LIMITES. joursAvant : combien de jours restent (0 = aujourd'hui, négatif = date passée). */
export const joursAvant = (d) => Math.round((new Date(d + 'T12:00') - new Date(auj() + 'T12:00')) / 864e5);
/* La date écrite simplement : « Pour demain », « Dans 3 jours », « Pour le 12 janvier ». */
export const quand = (d) => {
  if (!d) return '';
  const n = joursAvant(d);
  return n < 0
    ? 'Date passée, à reprogrammer'
    : ['Pour aujourd’hui', 'Pour demain'][n] || (n < 7 ? `Dans ${n} jours` : 'Pour le ' + jolieDate(d) + (d.slice(0, 4) === auj().slice(0, 4) || n < 300 ? '' : ' ' + d.slice(0, 4)));
};
/* Proche : aujourd'hui, demain ou déjà passée. On l'écrit alors en couleur. */
export const estProche = (p) => !!p.date && joursAvant(p.date) <= 1;
/* L'urgence de 1 à 5 vient de la date. Sans date, on garde celle de la fiche (u). */
export const urgence = (p) => {
  if (!p.date) return p.u;
  const n = joursAvant(p.date);
  return n <= 1 ? 5 : n <= 3 ? 4 : n <= 7 ? 3 : 2;
};
