/* =====================================================================
   DEVINER.JS : reconnaître une idée grâce à ses mots
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { sansAccent } from './outils.js';

/* LES MOTS DE CHAQUE ÉVOLUTION, sans accents. Ajoute les tiens entre deux barres | : ils seront reconnus. */
const SPI =
  /priere|prier|\bmedit|coran|bible|evangile|gratitude|\b[zd]h?ikr|\bwird\b|tasbih|sourate|verset|hadith|\bsalat|mosquee|eglise|\bmesse\b|\bjeuner\b|ramadan|careme|psaume|chapelet|louange|spirituel|recueill/;
const PHY =
  /muscu|sport|courir|\bcourse a pied|footing|jogging|\bfoot|basket|tennis|volley|\bhand(ball)?\b|natation|\bnager|piscine|\bvelo\b|yoga|\bdans(e|er)\b|\bgym|fitness|pompes|abdos|squat|etirement|\bboxe|karate|judo|\blutte\b|randonn|promen|balade|(?<!\b(au|le|du|bon) )\bmarche(r|s)?\b|dormir|sommeil|sieste|\bmasse\b|poids|manger|dejeuner|petit-dej|repas|\bboire\b/;
const EMO =
  /famille|\bamie?s?\b|copain|copine|parents|maman|papa|\bfrere|\bsoeur|epouse?\b|enfant|proches?\b|appeler|anniversaire|visite|chambre|bureau|menage|\branger|film|journal|voiture/;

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
  /* L'évolution. Si aucun mot n'est reconnu : mentale. \b veut dire « début ou fin de mot » :
     ainsi « message » n'est pas pris pour « messe ». L'ordre compte : spirituelle, physique, puis émotionnelle. */
  const e = SPI.test(p) ? 'spi' : PHY.test(p) ? 'phy' : EMO.test(p) ? 'emo' : 'men';
  /* Les jours proposés, du lundi au dimanche. 1 = prévu, 0 = repos. */
  const j = /muscu/.test(p)
    ? '1111000'
    : /chaque jour|tous les jours|priere|medit|[zd]h?ikr/.test(p)
      ? '1111111'
      : /lire|livre|lecture/.test(p)
        ? '1111100'
        : '1010100';
  return { t, k, e, j, act: '' };
}
