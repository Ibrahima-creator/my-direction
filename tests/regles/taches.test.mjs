/* Une seule sorte de tâche : la conversion des anciennes listes, les reports, « À reprendre » et la plus importante. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { moderniser } from '../../js/noyau/anciennes.js';
import { auj, dans } from '../../js/noyau/dates.js';
import { remplacerDonnees, S } from '../../js/noyau/etat.js';
import { DEPART } from '../../js/contenu/depart.js';
import * as R from '../../js/modules/taches/regles.js';

const vide = () => remplacerDonnees({ ...DEPART(), taches: [], projets: [], heures: {} });

test('quatre listes deviennent une seule, sans rien perdre', () => {
  const avant = {
    priorites: [
      { id: 'p1', t: 'À faire', note: 'Une note', e: 'men', min: 60, date: '2027-01-05', but: 'g1', i: 5, u: 5, f: 3 },
      { id: 'p2', t: 'Cochée hier', e: 'phy', min: 10, i: 1, u: 1, f: 1 },
    ],
    planifies: [
      { id: 'j1', t: 'Demain', note: 'Page 12', e: 'spi', min: 15, jour: dans(1), but: 'g1', ess: 1 },
      { id: 'j2', t: 'Oubliée', e: 'emo', min: 30, jour: dans(-2), report: 1 },
      { id: 'j3', t: 'Faite', e: 'emo', min: 30, jour: dans(-2) },
    ],
    plusTard: ['Guitare', 'Appeler maman', 'Guitare'],
    datesPlusTard: { Guitare: '2027-02-01' },
    terminees: [{ id: 'p1', t: 'Même nom unique', e: 'men', min: 20, le: dans(-9) }],
    fait: { [dans(-1)]: { p2: 1, h1: 1 }, [dans(-2)]: { j3: 1 } },
    heures: { p1: '08:00', h1: '17:00' },
    buts: [],
  };
  const d = moderniser(avant),
    T = Object.fromEntries(d.taches.map((x) => [x.id, x]));
  assert.equal(d.taches.length, 9);
  assert.equal(new Set(d.taches.map((x) => x.id)).size, 9);
  assert.deepEqual(T.p1, { id: 'p1', t: 'À faire', note: 'Une note', e: 'men', min: 60, date: '2027-01-05', but: 'g1', i: 5, u: 5, f: 3, jour: auj(), statut: 'afaire', reports: [] });
  assert.deepEqual([T.p2.statut, T.p2.le], ['faite', dans(-1)]);
  assert.deepEqual([T.j1.jour, T.j1.note, T.j1.but, T.j1.ess], [dans(1), 'Page 12', 'g1', 1]);
  /* une tâche oubliée garde son jour : elle ira dans « À reprendre » */
  assert.deepEqual([T.j2.jour, T.j2.statut], [dans(-2), 'afaire']);
  assert.deepEqual([T.j3.statut, T.j3.le], ['faite', dans(-2)]);
  assert.deepEqual(d.taches.filter((x) => x.t === 'Guitare').map((x) => [x.jour, x.date]), [['', '2027-02-01'], ['', '2027-02-01']]);
  assert.deepEqual([T['p1-2'].t, T['p1-2'].le], ['Même nom unique', dans(-9)]);
  /* les routines cochées et les heures ne bougent pas */
  assert.deepEqual(d.fait, { [dans(-1)]: { h1: 1 }, [dans(-2)]: {} });
  assert.deepEqual(d.heures, avant.heures);
  for (const k of ['priorites', 'planifies', 'plusTard', 'terminees', 'datesPlusTard']) assert.ok(!(k in d), k);
  assert.deepEqual(moderniser(d), d);
  /* les anciennes données n'ont pas été touchées */
  assert.equal(avant.priorites.length, 2);
  assert.ok(avant.fait[dans(-1)].p2);
});

test('seul le titre est obligatoire, et chaque tâche a son nom unique', () => {
  vide();
  const L = [1, 2, 3].map(() => R.ajouterTache({ t: 'Lire' }));
  assert.equal(new Set(L.map((x) => x.id)).size, 3);
  assert.deepEqual(R.plusTard(), L);
});

test('plus de limite à trois tâches', () => {
  vide();
  for (let n = 1; n <= 6; n++) R.ajouterTache({ t: 'Tâche ' + n, jour: auj() });
  assert.equal(R.tachesAffichees().length, 6);
  assert.equal(R.plusTard().length, 0);
});

test('reporter garde les anciens jours ; avancer ou donner un premier jour n’est pas un report', () => {
  vide();
  const x = R.ajouterTache({ t: 'Lire', jour: dans(-1) });
  R.deplacer(x, auj());
  R.deplacer(x, dans(3));
  R.deplacer(x, dans(1));
  R.deplacer(x, '');
  R.deplacer(x, auj());
  assert.deepEqual(x.reports, [dans(-1), auj(), dans(1)]);
  assert.equal(S.taches.length, 1);
});

test('une tâche oubliée attend dans « À reprendre » et ne change pas de jour toute seule', () => {
  vide();
  const x = R.ajouterTache({ t: 'Oubliée', jour: dans(-1) });
  assert.deepEqual(R.aReprendre(), [x]);
  assert.deepEqual(R.tachesAffichees(), []);
  /* cochée ce matin : elle compte pour aujourd'hui */
  R.cocher(x.id);
  assert.deepEqual([R.aReprendre(), R.tachesDu(auj())], [[], [x]]);
  R.cocher(x.id);
  assert.deepEqual(R.aReprendre(), [x]);
});

test('annuler, puis remettre à aujourd’hui', () => {
  vide();
  const x = R.ajouterTache({ t: 'Lire', jour: auj() });
  R.annuler(x);
  assert.deepEqual([R.tachesDu(auj()), R.classees()], [[], [x]]);
  R.reprendre(x);
  assert.deepEqual([R.aFaireAujourdhui(), x.reports, x.le], [[x], [], undefined]);
});

test('une seule tâche la plus importante par jour', () => {
  vide();
  const [a, b, c] = ['a', 'b', 'c'].map((t) => R.ajouterTache({ t, jour: t === 'c' ? dans(1) : auj() }));
  R.choisirEssentiel(c);
  assert.equal(R.essentielDuJour(), a);
  R.choisirEssentiel(b);
  assert.equal(R.essentielDuJour(), b);
  R.choisirEssentiel(a);
  assert.deepEqual(S.taches.filter((x) => x.ess), [a, c]);
});
