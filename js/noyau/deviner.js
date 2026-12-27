/* =====================================================================
   DEVINER.JS : reconnaître une idée grâce à ses mots
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { sansAccent } from './outils.js';

/* Le type, l'évolution et les jours proposés ; la personne corrige d'une touche */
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
