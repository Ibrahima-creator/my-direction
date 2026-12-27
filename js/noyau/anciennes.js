/* =====================================================================
   ANCIENNES.JS : mettre à la forme d’aujourd’hui des données rangées par une ancienne version
   Il ne connaît ni l’écran ni la mémoire du navigateur : on peut l’essayer tout seul (tests/regles).
   ===================================================================== */
import { sansAccent } from './outils.js';
import { auj } from './dates.js';
import { deviner } from './deviner.js';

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
/* LA VERSION DES DONNÉES. Version 1 : quatre listes de tâches (priorites, planifies, plusTard, terminees).
   Version 2 : une seule liste, taches. On augmente ce numéro chaque fois que la forme change. */
export const VERSION = 2;
export const estAncienne = (d) => (d.version || 1) < VERSION;
/* DE QUATRE LISTES À UNE SEULE. Chaque tâche garde son nom unique, sa description, sa durée, son objectif et son heure. */
const reunirTaches = (d) => {
  /* les anciens tiroirs quittent la fiche, le reste ne bouge pas */
  const { priorites = [], planifies = [], plusTard = [], terminees = [], datesPlusTard = {}, essentiel, ...reste } = d;
  const fait = { ...reste.fait };
  const faitLe = (id) => Object.keys(fait).sort().reverse().find((j) => fait[j][id]);
  const commune = { note: '', date: '', but: '', i: 3, u: 3, f: 3, statut: 'afaire', reports: [] };
  const finie = (le) => (le ? { statut: 'faite', le } : {});
  const taches = [
    /* une priorité n'avait pas de jour : elle est pour aujourd'hui */
    ...priorites.map((x) => ({ ...commune, ...x, jour: faitLe(x.id) || auj(), ...finie(faitLe(x.id)) })),
    ...planifies.map(({ report, ...x }) => ({ ...commune, ...x, ...finie(faitLe(x.id)) })),
    /* une idée de « Plus tard » n'avait que son titre */
    ...plusTard.map((t, n) => ({ ...commune, id: 'tard-' + (n + 1), t, e: deviner(t).e, min: 20, jour: '', date: datesPlusTard[t] || '' })),
    ...terminees.map((x) => ({ ...commune, ...x, jour: x.le, ...finie(x.le) })),
  ];
  /* deux tâches ne portent jamais le même nom unique : la première garde le sien */
  const pris = new Set();
  for (const x of taches) {
    const base = x.id;
    for (let n = 2; pris.has(x.id); n++) x.id = `${base}-${n}`;
    pris.add(x.id);
  }
  /* l'état d'une tâche est maintenant dans la tâche : S.fait ne garde que les routines */
  for (const j in fait) fait[j] = Object.fromEntries(Object.entries(fait[j]).filter(([id]) => !pris.has(id)));
  /* ON COMPTE AVANT ET APRÈS. S'il manque une seule tâche, on s'arrête : les anciennes données restent en place. */
  const titres = (L) => L.map((x) => x.t ?? x).sort().join('\n');
  if (titres(taches) !== titres([...priorites, ...planifies, ...plusTard, ...terminees])) throw new Error('il manque une tâche');
  return { ...reste, ...(reste.fait ? { fait } : {}), taches, version: VERSION };
};
export const moderniser = (d) => {
  const r = estAncienne(d) ? reunirTaches(d) : d;
  /* « Liste simple » est devenue la première vue : on l'ouvre une fois, ensuite la personne garde son choix */
  const vue = r.listeDabord ? {} : { vueJour: 'liste', listeDabord: 1 };
  return { ...r, ...vue, buts: Array.isArray(r.buts) ? detacherMarches(r.buts) : r.buts };
};
