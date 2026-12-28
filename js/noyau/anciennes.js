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
   Version 2 : une seule liste, taches.
   Version 3 : les jalons des projets sont de vraies tâches, et un projet peut avoir des phases. On augmente ce numéro chaque fois que la forme change. */
export const VERSION = 3;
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
  return { ...reste, ...(reste.fait ? { fait } : {}), taches, version: 2 };
};
/* DES JALONS AUX VRAIES ÉTAPES. Un jalon était un texte et une coche : ['Écrire le plan', 1], rangé dans son projet.
   Il devient une tâche, reliée à son projet et sans jour : elle ne remplit donc ni la journée ni « Plus tard ».
   Un jalon déjà coché ne disait pas quel jour : le est vide, on n'invente pas de date.
   Les exemples de contenu/depart.js sont écrits de la même façon, plus courte. Le troisième nombre y donne la phase : 1, 2… */
const detacherJalons = (d) => {
  const pris = new Set(d.taches.map((x) => x.id)),
    nouvelles = [];
  const projets = d.projets.map(({ jalons, ...p }) => {
    const e = (d.buts || []).find((g) => g.id === p.but)?.e;
    for (const [t, ok, phase] of jalons || []) {
      let n = 1;
      while (pris.has(`${p.id}-${n}`)) n++;
      const id = `${p.id}-${n}`;
      pris.add(id);
      nouvelles.push({
        id, t, note: '', e: e || deviner(t).e, min: 30, jour: '', date: '', but: p.but || '', i: 3, u: 3, f: 3, reports: [],
        ...(ok ? { statut: 'faite', le: '' } : { statut: 'afaire' }),
        projet: p.id, phase: phase ? String(phase) : '',
      });
    }
    return { debut: '', phases: [], ...p };
  });
  /* ON COMPTE AVANT ET APRÈS, coches comprises, projet par projet. S'il manque une étape, on s'arrête : rien n'est remplacé. */
  const avant = d.projets.flatMap((p) => (p.jalons || []).map(([t, ok]) => `${p.id} ${t} ${!!ok}`)),
    apres = nouvelles.map((x) => `${x.projet} ${x.t} ${x.statut === 'faite'}`);
  if (avant.sort().join('\n') !== apres.sort().join('\n')) throw new Error('il manque une étape');
  return { ...d, projets, taches: [...d.taches, ...nouvelles], version: VERSION };
};
export const moderniser = (d) => {
  const v2 = (d.version || 1) < 2 ? reunirTaches(d) : d,
    r = v2.projets && (estAncienne(v2) || v2.projets.some((p) => p.jalons)) ? detacherJalons(v2) : { ...v2, version: VERSION };
  /* « Liste simple » est devenue la première vue : on l'ouvre une fois, ensuite la personne garde son choix */
  const vue = r.listeDabord ? {} : { vueJour: 'liste', listeDabord: 1 };
  return { ...r, ...vue, buts: Array.isArray(r.buts) ? detacherMarches(r.buts) : r.buts };
};
