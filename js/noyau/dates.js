/* =====================================================================
   DATES.JS : lire, calculer et écrire les jours et les heures
   ===================================================================== */

/* une date dans n jours, au format 2026-12-25 */
export const dans = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('sv');
};
/* La date d'aujourd'hui, puis le numéro du jour : 0 = lundi, 6 = dimanche. */
export const auj = () => dans(0),
  jour = () => (new Date().getDay() + 6) % 7;
/* 2026-12-25 devient « 25 décembre ». */
export const jolieDate = (d) =>
  new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
/* 90 devient « 1 h 30 ». */
export const heures = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) : ''));
/* Une journée est comptée en minutes depuis minuit : 08:30 devient 510. C'est plus simple à calculer. */
export const enMin = (h) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
export const enHeure = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
/* Ajouter n jours à une date. Midi évite les surprises du changement d'heure. */
export const plusJours = (d, n) => {
  const x = new Date(d + 'T12:00');
  x.setDate(x.getDate() + n);
  return x.toLocaleDateString('sv');
};
/* « 28 déc. », pour tenir sur une ligne. */
export const dateCourte = (d) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
