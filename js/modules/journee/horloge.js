/* =====================================================================
   HORLOGE.JS : la journée comptée en minutes, du réveil au coucher
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { enHeure, enMin } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';

/* Si le coucher est après minuit (00:30), les heures de la nuit comptent dans la même journée : on ajoute 24 h. */
export const finJour = () => enMin(S.coucher) + (enMin(S.coucher) <= enMin(S.reveil) ? 1440 : 0);
export const surLigne = (h) => {
  const m = enMin(h);
  return m < enMin(S.reveil) && m + 1440 <= finJour() ? m + 1440 : m;
};
export const maintenant = () => surLigne(new Date().toTimeString().slice(0, 5));
/* Trouver la première place libre après « depuis », avec 10 minutes de pause. Rien trouvé : null. */
export const placeLibre = (min, depuis, occupees) => {
  const quart = (m) => Math.ceil(m / 15) * 15;
  let t = quart(depuis);
  [...occupees]
    .sort((a, b) => a.debut - b.debut)
    .forEach((x) => {
      if (x.fin > t && t + min > x.debut) t = quart(x.fin + 10);
    });
  return t + min <= finJour() ? t : null;
};
/* Placer plusieurs tâches à la suite. Renvoie les heures trouvées et le nombre de tâches sans place. */
export const placerTaches = (L, depuis, occupees) => {
  const heures = {},
    pris = [...occupees];
  let reste = 0;
  L.forEach((x) => {
    const t = placeLibre(x.min, depuis, pris);
    if (t === null) return reste++;
    heures[x.id] = enHeure(t);
    pris.push({ debut: t, fin: t + x.min });
  });
  return { heures, reste };
};
/* DÉPLACER une tâche : elle commence quand celle du dessus finit (apres), ou se termine quand celle du dessous
   commence (avant). Les suivantes ne sont décalées que si elles se touchent ; celles déjà faites ne bougent pas.
   L : les tâches qui ont une heure. Renvoie les nouvelles heures, ou null si cela dépasse le coucher. */
export const intercaler = (x, apres, avant, L) => {
  const autres = L.filter((y) => y.id !== x.id).sort((a, b) => a.debut - b.debut),
    haut = autres.find((y) => y.id === apres),
    bas = autres.find((y) => y.id === avant);
  if (!haut && !bas) return null;
  const debut = haut ? haut.fin : Math.max(enMin(S.reveil), bas.debut - x.min),
    heures = { [x.id]: enHeure(debut) };
  let fin = debut + x.min;
  const suite = haut ? autres.slice(autres.indexOf(haut) + 1) : autres.slice(autres.indexOf(bas));
  for (const y of suite) {
    if (y.ok) continue;
    if (y.debut >= fin) break;
    heures[y.id] = enHeure(fin);
    fin += y.min;
  }
  return fin <= finJour() ? heures : null;
};
