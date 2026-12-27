/* =====================================================================
   REGLES.JS : les tâches du jour, les dates limites et l’essentiel
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { sansAccent } from '../../noyau/outils.js';
import { auj, jolieDate } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';

/* Les tâches cochées aujourd'hui. Chaque jour a sa propre liste, donc tout se décoche le lendemain. */
export const faits = () => S.fait[auj()] || (S.fait[auj()] = {});
/* Cette tâche est-elle cochée ? !! transforme la réponse en vrai ou faux. */
export const estFait = (id) => !!faits()[id];
/* Retrouver une tâche grâce à son id, quelle que soit sa liste : priorité, tâche planifiée ou routine. */
export const trouverTache = (id) => [...S.priorites, ...S.planifies, ...S.habitudes].find((x) => x.id === id);
/* LE MODE DU JOUR. Normalement, on voit toutes ses tâches. Après « J'ai pris du retard », la liste s'allège :
   leger : une priorité et les routines courtes. recup : cinq minutes. court : 30 minutes au plus. */
export const alleger = (mode) => {
  S.mode = mode;
  S.modeJour = auj();
};
/* Le lendemain, on revoit tout. */
export const finirAllegee = () => {
  if (S.mode !== 'normal' && S.modeJour !== auj()) S.mode = 'normal';
};
/* Mode normal : trois priorités. Autres modes : une seule. */
export const prioritesDuJour = () => (S.mode === 'normal' ? S.priorites.slice(0, 3) : S.priorites.slice(0, 1));
/* LES TÂCHES PLANIFIÉES : une tâche posée sur un jour précis (S.planifies). Elle apparaît dans la journée ce jour-là. */
export const planifiesDu = (d) => S.planifies.filter((x) => x.jour === d);
/* ess : l'essentiel choisi la veille reste visible, même une journée légère. */
export const planifiesDuJour = () => planifiesDu(auj()).filter((x) => x.ess || S.mode === 'normal' || x.min <= (S.mode === 'recup' ? 10 : 15));
/* Une tâche planifiée et pas faite n'est jamais perdue : elle passe à aujourd'hui, sans heure. */
export const reporter = () =>
  S.planifies.forEach((x) => {
    if (x.jour >= auj() || S.fait[x.jour]?.[x.id]) return;
    x.jour = auj();
    x.report = 1;
    delete S.heures[x.id];
  });
/* Une priorité cochée un jour passé est finie : elle quitte la liste et ses rappels s'arrêtent.
   On la garde dans S.terminees, avec le jour où elle a été faite. */
export const classerFinies = () => {
  const jourFait = (id) => Object.keys(S.fait).find((d) => d < auj() && S.fait[d][id]);
  S.priorites = S.priorites.filter((p) => {
    const le = jourFait(p.id);
    if (!le) return true;
    S.terminees.push({ ...p, le });
    delete S.heures[p.id];
    return false;
  });
};
/* L'ESSENTIEL : la tâche choisie hier soir dans le bilan (ess), sinon la première priorité, sinon une tâche planifiée. */
export const essentielDuJour = () => {
  const reste = planifiesDuJour().filter((x) => !estFait(x.id));
  return reste.find((x) => x.ess) || prioritesDuJour().find((p) => !estFait(p.id)) || reste[0];
};
/* La durée affichée selon le mode : 5 minutes en repos, 30 au plus si on a peu de temps. */
export const duree = (p) => (S.mode === 'recup' ? 5 : S.mode === 'court' ? Math.min(30, p.min) : p.min);
/* LES DATES LIMITES. joursAvant : combien de jours restent (0 = aujourd'hui, négatif = date passée). */
const joursAvant = (d) => Math.round((new Date(d + 'T12:00') - new Date(auj() + 'T12:00')) / 864e5);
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
/* reconnaître une idée grâce à ses mots ; la personne corrige d'une touche */
export function deviner(t) {
  const p = sansAccent(t);
  /* Le type : r = routine, c = court terme, l = long terme. /mot|mot/.test(p) cherche ces mots dans l'idée. */
  const k = /fois|chaque|tous les|par (jour|semaine)/.test(p)
    ? 'r'
    : /\d+ ans|voiture|maison|entreprise|metier|devenir/.test(p)
      ? 'l'
      : /finir|rediger|obtenir|avoir|acheter|prise de|examen|diplome|memoire|gagner|perdre/.test(p)
        ? 'c'
        : 'r';
  /* L'évolution. Si aucun mot n'est reconnu : mentale. */
  const e = /muscu|sport|courir|marche|dormir|masse|poids|manger/.test(p)
    ? 'phy'
    : /priere|prier|medit|coran|bible|gratitude/.test(p)
      ? 'spi'
      : /famille|\bamie?s?\b|parents|maman|papa|appeler|chambre|bureau|menage|film|journal|voiture/.test(p)
        ? 'emo'
        : 'men';
  /* Les jours proposés, du lundi au dimanche. 1 = prévu, 0 = repos. */
  const j = /muscu/.test(p)
    ? '1111000'
    : /chaque jour|tous les jours|priere|medit/.test(p)
      ? '1111111'
      : /lire|livre|lecture/.test(p)
        ? '1111100'
        : '1010100';
  return { t, k, e, j, act: '' };
}
/* Ajouter une priorité. Au-delà de trois, la dernière part dans « Plus tard ». */
export const nouvellePriorite = (t, e, m, date = '') => {
  S.priorites = S.priorites.filter((p) => !estFait(p.id));
  S.priorites.push({ id: 'p' + Date.now().toString(36), t, e, min: m, date, but: '', i: 3, u: 3, f: 3 });
  if (S.priorites.length > 3) {
    /* on met de côté la dernière des anciennes qui n'est pas pour aujourd'hui ou demain */
    const i = [2, 1, 0].find((n) => !estProche(S.priorites[n])) ?? 2,
      [x] = S.priorites.splice(i, 1);
    S.plusTard.push(x.t);
    if (x.date) S.datesPlusTard[x.t] = x.date;
    return x.t;
  }
};
