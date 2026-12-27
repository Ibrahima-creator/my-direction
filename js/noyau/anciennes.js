/* =====================================================================
   ANCIENNES.JS : mettre à la forme d’aujourd’hui des données rangées par une ancienne version
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { sansAccent } from './outils.js';

/* Avant, les marches d'un grand objectif étaient cinq textes (ech) : à terme, dans 1 an, dans 6 mois, ce mois-ci,
   cette semaine. Maintenant, les trois dernières sont de vrais objectifs, reliés au grand par « but ». */
const MARCHES = { 2: 'six', 3: 'mois', 4: 'semaine' };
/* Deux textes qui disent la même chose : l'un contient l'autre. */
const pareil = (a, b) => {
  const [x, y] = [sansAccent(a).trim(), sansAccent(b).trim()];
  return x.includes(y) || y.includes(x);
};
/* Chaque marche écrite devient un objectif, sauf s'il existe déjà. On vide ensuite son texte :
   ainsi, une étape supprimée plus tard ne revient pas. */
const detacherMarches = (buts) => {
  const nouveaux = [];
  const L = buts.map((g) => {
    if (!g.ech) return g;
    const ech = [...g.ech];
    for (const [i, h] of Object.entries(MARCHES)) {
      const t = (ech[i] || '').trim();
      ech[i] = '';
      if (!t || buts.some((x) => x.but === g.id && x.h === h && pareil(x.t, t))) continue;
      nouveaux.push({ id: `${g.id}-${h}`, h, e: g.e, t, but: g.id });
    }
    return { ...g, ech };
  });
  return [...L, ...nouveaux];
};
export const moderniser = (d) => ({ ...d, buts: Array.isArray(d.buts) ? detacherMarches(d.buts) : d.buts });
