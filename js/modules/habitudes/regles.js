/* =====================================================================
   REGLES.JS : les habitudes prévues aujourd’hui
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { auj, jour } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { surLigne } from '../journee/horloge.js';

/* Le premier jour, une habitude dont l'heure est déjà passée commence demain : personne n'arrive en retard. */
const demainSeulement = (h) => S.arrive?.jour === auj() && !!S.heures[h.id] && surLigne(S.heures[h.id]) < S.arrive.min;
/* Les habitudes prévues ce jour-là. Hors mode normal, on garde seulement les plus courtes. */
export const habitudesDuJour = () =>
  S.habitudes.filter(
    (h) => !demainSeulement(h) && h.j[jour()] === '1' && (S.mode === 'normal' || h.min <= (S.mode === 'recup' ? 10 : 15)),
  );
