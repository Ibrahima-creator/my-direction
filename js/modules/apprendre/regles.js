/* =====================================================================
   REGLES.JS : les conseils du jour et les liens YouTube
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { ARTICLES } from '../../contenu/articles.js';
import { auj } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';

/* les conseils : un par jour, et les petites actions que l'on a choisi d'essayer aujourd'hui */
export const essais = () => S.essais?.[auj()] || [];
/* Transformer chaque conseil essayé en tâche à cocher. */
export const essaisDuJour = () =>
  ARTICLES.filter((a) => essais().includes(a.id)).map((a) => ({ id: 'c-' + a.id, t: a.act, e: a.e, min: 5 }));
/* On compte les jours et on avance d'un article par jour. % fait revenir au premier après le dernier. */
export const conseilDuJour = () => ARTICLES[Math.floor(Date.parse(auj()) / 864e5) % ARTICLES.length];
/* Un lien YouTube valable ? On renvoie l'adresse complète, ou rien. */
export const lienYoutube = (l) => {
  try {
    const u = new URL(/^https?:\/\//i.test(l.trim()) ? l.trim() : 'https://' + l.trim());
    if (!/^((www|m)\.)?youtube\.com$|^youtu\.be$/.test(u.hostname) || u.pathname === '/') return '';
    u.protocol = 'https:';
    return u.href;
  } catch {
    return '';
  }
};
