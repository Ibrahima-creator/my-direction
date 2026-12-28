/* Les projets : des jalons aux vraies étapes, les phases proposées, la progression et la suppression. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { moderniser } from '../../js/noyau/anciennes.js';
import { auj, dans } from '../../js/noyau/dates.js';
import { remplacerDonnees, S } from '../../js/noyau/etat.js';
import { DEPART, PROFILS } from '../../js/contenu/depart.js';
import { cocher, classees, deplacer, plusTard, tachesDu, aReprendre, annuler } from '../../js/modules/taches/regles.js';
import { datees } from '../../js/modules/direction/regles.js';
import { fabriquerCopie, lireCopie } from '../../js/modules/mes-donnees/copie.js';
import * as P from '../../js/modules/projets/regles.js';

const v2 = () => ({
  version: 2,
  listeDabord: 1,
  taches: [{ id: 'a-1', t: 'Déjà là', e: 'men', min: 20, jour: auj(), statut: 'afaire', reports: [] }],
  buts: [{ id: 'g1', h: 'long', e: 'spi', t: 'Mon but' }],
  projets: [
    { id: 'a', t: 'Mémoire', d: '', ic: 'plume', etat: 'En cours', date: dans(60), but: 'g1', jalons: [['Plan', 1], ['Rédiger', 0], ['Rédiger', 0]] },
    { id: 'b', t: 'Vide', d: '', ic: 'plume', etat: 'Planifié', date: '', but: '', jalons: [] },
  ],
});
/* Un projet neuf, avec ses phases proposées. */
const neuf = (jours = 30) => {
  const p = { id: 'x', t: 'Site', d: '', ic: 'drapeau', etat: 'Planifié', debut: auj(), date: dans(jours), but: '', phases: P.proposerPhases(auj(), dans(jours)) };
  remplacerDonnees({ ...DEPART(), taches: [], heures: {}, projets: [p] });
  return P.projetDe('x');
};

test('les jalons deviennent de vraies tâches, avec leurs coches, sans rien perdre', () => {
  const avant = v2(),
    d = moderniser(avant),
    E = d.taches.filter((x) => x.projet);
  assert.equal(d.version, 3);
  assert.deepEqual(E.map((x) => [x.t, x.statut, x.jour, x.e, x.but]), [['Plan', 'faite', '', 'spi', 'g1'], ['Rédiger', 'afaire', '', 'spi', 'g1'], ['Rédiger', 'afaire', '', 'spi', 'g1']]);
  /* on ne sait pas quand elle a été faite : on ne l'invente pas */
  assert.equal(E[0].le, '');
  assert.equal(new Set(d.taches.map((x) => x.id)).size, 4);
  assert.ok(d.projets.every((p) => !('jalons' in p) && p.phases.length === 0));
  assert.deepEqual(moderniser(d), d);
  assert.equal(avant.projets[0].jalons.length, 3);
  /* et un fichier abîmé arrête tout */
  assert.throws(() => moderniser({ ...v2(), projets: [{ id: 'a', jalons: 5 }] }));
});

test('un fichier exporté en version 2 garde ses projets', () => {
  const { taches, ...reste } = JSON.parse(JSON.stringify(DEPART()));
  const donnees = { ...reste, ...v2() };
  const lu = lireCopie(JSON.stringify({ application: 'MY DIRECTION', format: 2, quand: '2026-12-27T10:00:00Z', donnees })).donnees;
  assert.deepEqual(lu.taches.map((x) => x.t), ['Déjà là', 'Plan', 'Rédiger', 'Rédiger']);
  assert.deepEqual(JSON.parse(JSON.stringify(lireCopie(fabriquerCopie(lu)).donnees)), JSON.parse(JSON.stringify(lu)));
});

test('les projets des exemples s’ouvrent tous', () => {
  for (const profil of Object.values(PROFILS)) {
    remplacerDonnees({ ...DEPART(), taches: [], projets: structuredClone(profil.projets) });
    assert.equal(S.taches.length, profil.projets.flatMap((p) => p.jalons).length);
    assert.ok(S.projets.every((p) => P.prochaineEtape(p)));
  }
});

test('dix jours : pas de phases ; un mois : quatre semaines ; plus long : quatre parts égales', () => {
  assert.deepEqual(P.proposerPhases('2027-01-01', '2027-01-11'), []);
  assert.deepEqual(P.proposerPhases('2027-01-01', '2026-12-01'), []);
  const mois = P.proposerPhases('2027-01-01', '2027-01-31');
  assert.deepEqual(mois.map((x) => [x.t, x.fin]), [['Préparer', '2027-01-08'], ['Réaliser', '2027-01-15'], ['Vérifier', '2027-01-22'], ['Terminer', '2027-01-31']]);
  assert.deepEqual(P.proposerPhases('2027-01-01', '2027-04-11').map((x) => x.fin), ['2027-01-26', '2027-02-20', '2027-03-17', '2027-04-11']);
});

test('une phase finie ouvre la suivante, et la progression suit', () => {
  const p = neuf(),
    [a, b] = ['Lire', 'Choisir'].map((t) => P.ajouterEtape(p, t, '1'));
  assert.deepEqual([P.pourcentProjet(p), P.etatProjet(p), P.phaseActuelle(p).id], [0, 'Planifié', '1']);
  cocher(a.id);
  assert.deepEqual([P.pourcentProjet(p), P.etatProjet(p), P.prochaineEtape(p).t], [13, 'En cours', 'Choisir']);
  cocher(b.id);
  assert.deepEqual([P.pourcentProjet(p), P.phaseActuelle(p).id, P.projetFini(p)], [25, '2', false]);
  /* une phase sautée n'empêche pas de finir */
  const c = P.ajouterEtape(p, 'Livrer', '4');
  assert.equal(P.phaseActuelle(p).id, '4');
  cocher(c.id);
  assert.deepEqual([P.pourcentProjet(p), P.etatProjet(p)], [100, 'Terminé']);
  assert.ok(!datees().some((x) => x.sous === 'Fin du projet'));
});

test('une étape sans jour attend dans son projet ; avec un jour, c’est la même tâche partout', () => {
  const p = neuf(5),
    x = P.ajouterEtape(p, 'Appeler');
  assert.deepEqual([p.phases, plusTard()], [[], []]);
  deplacer(x, auj());
  assert.deepEqual(tachesDu(auj()), [x]);
  assert.equal(S.taches.length, 1);
  cocher(x.id);
  assert.equal(P.pourcentProjet(p), 100);
});

test('une phase en retard est signalée, rien ne bouge tout seul', () => {
  const p = neuf(),
    x = P.ajouterEtape(p, 'Lire', '1');
  p.phases[0].fin = dans(-2);
  x.jour = dans(-3);
  assert.deepEqual([P.phaseEnRetard(p, p.phases[0]), P.phaseEnRetard(p, p.phases[1])], [true, false]);
  assert.deepEqual([x.jour, aReprendre()], [dans(-3), [x]]);
});

test('changer les phases garde toutes les étapes', () => {
  const p = neuf(),
    E = ['1', '2', '3', '4'].map((ph) => P.ajouterEtape(p, 'Étape ' + ph, ph));
  P.rangerPhases(p, p.phases.filter((ph) => ph.id === '2' || ph.id === '4'));
  assert.deepEqual(E.map((x) => x.phase), ['2', '2', '2', '4']);
  P.rangerPhases(p, []);
  assert.deepEqual(E.map((x) => x.phase), ['', '', '', '']);
  const L = P.phaseEnPlus(P.phaseEnPlus([], p.debut, p.date), p.debut, p.date);
  assert.deepEqual(L.map((x) => [x.id, x.fin]), [['1', dans(15)], ['2', dans(30)]]);
  assert.match(P.erreurPhases(L), /nom/);
  assert.match(P.erreurPhases([{ t: 'A', fin: dans(9) }, { t: 'B', fin: dans(3) }]), /« B » finit avant « A »/);
  P.rangerPhases(p, L.map((x) => ({ ...x, t: 'P' + x.id })));
  assert.deepEqual(E.map((x) => x.phase), ['1', '1', '1', '1']);
  P.changerFin(p, dans(10));
  assert.deepEqual(p.phases.map((x) => x.fin), [dans(10), dans(10)]);
});

test('supprimer un projet : le fait reste, le reste part', () => {
  const p = neuf(),
    [a, b, c] = ['Faite', 'À faire', 'Annulée'].map((t) => P.ajouterEtape(p, t, '1'));
  cocher(a.id);
  annuler(c);
  deplacer(b, auj());
  S.heures[b.id] = '10:00';
  assert.equal(P.etapesProjet(p).length, 2);
  P.enleverProjet('x');
  assert.deepEqual([S.projets, S.heures], [[], {}]);
  assert.deepEqual(classees().map((x) => x.t).sort(), ['Annulée', 'Faite']);
  assert.ok(S.taches.every((x) => !('projet' in x) && !('phase' in x)));
});
