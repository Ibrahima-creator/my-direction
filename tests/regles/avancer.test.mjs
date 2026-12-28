/* Avancer dans un objectif, le mettre en pause, l'envoyer dans sa journée, le supprimer. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { dans } from '../../js/noyau/dates.js';
import { moderniser } from '../../js/noyau/anciennes.js';
import { S } from '../../js/noyau/etat.js';
import { DEPART } from '../../js/contenu/depart.js';
import { fabriquerCopie, lireCopie } from '../../js/modules/mes-donnees/copie.js';
import * as D from '../../js/modules/direction/regles.js';

/* Un grand objectif de 1000 versets, découpé, avec une étape sans nombre et une étape de cette étape. */
const preparer = () => {
  const b = (id, h, x = {}) => ({ id, h, e: 'spi', t: id, but: id === 'an' ? '' : 'an', nb: 1000, u: 'versets', ...x });
  Object.assign(S, {
    buts: [
      b('an', 'long', { date: dans(365) }),
      b('mois', 'mois', { nb: 84, date: dans(30) }),
      b('sem', 'semaine', { nb: 20, date: dans(7) }),
      b('prof', 'mois', { nb: undefined, u: undefined }),
      b('appel', 'semaine', { nb: undefined, u: undefined, but: 'prof' }),
    ],
    taches: [{ id: 't', t: 'Appeler', but: 'appel', statut: 'afaire', jour: '' }],
    habitudes: [{ id: 'h', t: 'Lire', but: 'an' }],
    projets: [{ id: 'p', t: 'P', but: 'prof', phases: [] }],
  });
};
const g = (id) => D.but(id);

test('une avancée notée une fois compte pour la semaine, le mois et l’année', () => {
  preparer();
  D.avancer(g('sem'), 3);
  assert.deepEqual(['an', 'mois', 'sem', 'prof'].map((x) => g(x).fait), [3, 3, 3, undefined]);
  assert.equal(D.avancee(g('an')), '3 sur 1000 versets');
  D.avancer(g('an'), 17);
  assert.deepEqual(['an', 'mois', 'sem'].map((x) => [g(x).fait, !!g(x).ok]), [[20, false], [20, false], [20, true]]);
});

test('une étape atteinte, passée ou en pause ne bouge plus', () => {
  preparer();
  g('sem').date = dans(-1);
  g('mois').pause = 1;
  D.avancer(g('an'), 5);
  assert.deepEqual(['an', 'mois', 'sem'].map((x) => g(x).fait), [5, undefined, undefined]);
});

test('une correction vers le bas décoche, mais ne touche pas à un objectif coché à la main', () => {
  preparer();
  D.noterFait(g('sem'), 25);
  assert.equal(g('sem').ok, 1);
  D.noterFait(g('sem'), 12);
  assert.equal(g('sem').ok, 0);
  g('sem').ok = 1;
  D.noterFait(g('sem'), 12);
  assert.equal(g('sem').ok, 1);
});

test('le rythme suit ce qui reste et le temps qui reste', () => {
  const x = { nb: 1000, u: 'versets', h: 'long', date: dans(100) };
  assert.equal(D.rythme({ ...x, fait: 500 }), 'Environ 5 versets par jour');
  assert.equal(D.rythme({ ...x, fait: 1000 }), '');
  assert.equal(D.rythme({ ...x, date: dans(-1) }), '');
  assert.equal(D.rythme({ ...x, fait: 996, date: dans(1) }), 'Encore 4 versets');
  assert.equal(D.rythme({ nb: 12, u: 'livres', h: 'long', date: dans(365) }), 'Environ 1 livre par mois');
});

test('la pause d’un grand objectif met aussi ses étapes en attente', () => {
  preparer();
  g('prof').pause = 1;
  assert.deepEqual(S.buts.filter(D.enPause).map((x) => x.id), ['prof', 'appel']);
  assert.ok(!D.datees().some((x) => x.t === 'prof'));
  delete g('prof').pause;
  assert.equal(S.buts.some(D.enPause), false);
});

test('« Ajouter à ma journée » propose la part du jour, puis les étapes', () => {
  preparer();
  assert.deepEqual(D.aPlacer(g('an')).map(D.enTache), ['3 versets', 'appel', 'prof']);
  assert.deepEqual(D.aPlacer(g('prof')).map((x) => x.id), ['appel']);
  assert.deepEqual(D.aPlacer(g('appel')).map((x) => x.id), ['appel']);
});

test('supprimer enlève toutes les étapes et garde les tâches, les routines et les projets', () => {
  preparer();
  D.enleverBut('prof');
  assert.deepEqual(S.buts.map((x) => x.id), ['an', 'mois', 'sem']);
  assert.deepEqual([S.taches[0].but, S.projets[0].but], ['an', 'an']);
  D.enleverBut('an');
  assert.equal(S.buts.length, 0);
  assert.deepEqual([S.taches[0].but, S.habitudes[0].but, S.projets[0].but], ['', '', '']);
});

test('des liens qui tournent en rond ne bloquent rien', () => {
  S.buts = [{ id: 'a', h: 'mois', t: 'a', but: 'b' }, { id: 'b', h: 'mois', t: 'b', but: 'a' }];
  assert.deepEqual([D.descendants('a').length, D.parents(g('a')).length, D.enPause(g('a'))], [1, 1, false]);
});

test('la copie garde l’avancée et la pause', () => {
  const d = moderniser(DEPART());
  Object.assign(d.buts[0], { nb: 1000, u: 'versets', fait: 250, pause: 1 });
  const r = lireCopie(fabriquerCopie(d)).donnees.buts[0];
  assert.deepEqual([r.nb, r.fait, r.pause], [1000, 250, 1]);
});

test('cocher « Apprendre 3 versets » fait avancer l’objectif, décocher l’enlève', () => {
  preparer();
  const x = { id: 'v', t: 'Apprendre 3 versets', but: 'sem', statut: 'faite', le: dans(0) };
  assert.equal(D.compterTache(x), g('sem'));
  assert.deepEqual(['sem', 'mois', 'an'].map((k) => g(k).fait), [3, 3, 3]);
  /* une deuxième fois ne compte pas double */
  assert.equal(D.compterTache(x), undefined);
  assert.equal(g('an').fait, 3);
  x.statut = 'afaire';
  D.compterTache(x);
  assert.deepEqual(['sem', 'mois', 'an'].map((k) => g(k).fait), [0, 0, 0]);
  assert.equal(x.compte, undefined);
});

test('décocher après avoir atteint l’objectif le rouvre', () => {
  preparer();
  D.avancer(g('sem'), 18);
  const x = { id: 'v', t: 'Apprendre 3 versets', but: 'sem', statut: 'faite', le: dans(0) };
  D.compterTache(x);
  assert.deepEqual([g('sem').fait, g('sem').ok], [21, 1]);
  x.statut = 'afaire';
  D.compterTache(x);
  assert.deepEqual([g('sem').fait, g('sem').ok, g('an').fait], [18, 0, 18]);
});

test('ce qui ne compte pas : autre mot, titre entier de l’objectif, objectif sans nombre ou effacé', () => {
  preparer();
  g('an').t = 'Apprendre 1000 versets';
  for (const [t, but] of [['Lire 3 pages', 'an'], ['Apprendre 1000 versets', 'an'], ['Apprendre des versets', 'an'], ['3 versets', 'prof'], ['3 versets', 'perdu']])
    assert.equal(D.compterTache({ id: 'v', t, but, statut: 'faite', le: dans(0) }), undefined, t);
  assert.equal(g('an').fait, undefined);
});

test('ce qu’une tâche a compté est gardé dans la copie', () => {
  Object.assign(S, moderniser(DEPART()));
  const x = S.taches[0];
  Object.assign(x, { statut: 'faite', le: dans(0), compte: { n: 3, buts: ['g1'] } });
  assert.deepEqual(lireCopie(fabriquerCopie(S)).donnees.taches[0].compte, { n: 3, buts: ['g1'] });
});
