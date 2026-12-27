/* =====================================================================
   REGLES.JS : proposer un essentiel et placer les habitudes
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { sansAccent } from '../../noyau/outils.js';
import { enHeure, enMin } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { finJour, placeLibre } from '../journee/horloge.js';

/* PROPOSER L'ESSENTIEL : on donne des points à chaque tâche, la plus haute passe en premier.
   3 points si ses mots disent qu'elle est pressée, puis 3, 2 ou 1 points selon l'ordre des évolutions cochées.
   À égalité, la première écrite gagne. Ce n'est qu'une proposition : la personne peut en choisir une autre. */
const PRESSE = /examen|devoir|rendre|urgent|avant|client|reunion|rendez-vous|rdv|payer|finir|terminer|aujourd/;
export const proposerEssentiel = (L, ordre) => {
  const points = (x) => {
    const rang = ordre.indexOf(x.e);
    return (PRESSE.test(sansAccent(x.t)) ? 3 : 0) + (rang < 0 ? 0 : Math.max(0, 3 - rang));
  };
  const x = [...L].sort((a, b) => points(b) - points(a))[0];
  /* la raison affichée sous la tâche, dans « L'essentiel d'abord » */
  const raison = PRESSE.test(sansAccent(x.t))
    ? 'elle semble pressée.'
    : x.e === ordre[0]
      ? `elle nourrit ton évolution ${EVOLUTIONS[x.e].nom.toLowerCase()}, que tu as mise en premier.`
      : 'c’est la mieux placée dans ton ordre.';
  return { id: x.id, raison };
};
/* Les habitudes d'exemple suivent le réveil et le coucher choisis, sans se chevaucher. */
export const placerHabitudes = (H, heures) => {
  const decalage = enMin(S.reveil) - enMin('06:30'),
    pris = [],
    R = {};
  [...H]
    .sort((a, b) => enMin(heures[a.id]) - enMin(heures[b.id]))
    .forEach((h) => {
      const m = enMin(heures[h.id]),
        /* celles du matin bougent avec le réveil, les autres gardent leur heure si elle convient */
        voulu = m < 720 ? m + decalage : m,
        t = placeLibre(h.min, Math.min(Math.max(voulu, enMin(S.reveil) + 15), finJour() - h.min - 15), pris);
      if (t === null) return;
      R[h.id] = enHeure(t);
      pris.push({ debut: t, fin: t + h.min });
    });
  return R;
};
