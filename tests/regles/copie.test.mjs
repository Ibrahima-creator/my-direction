/* Les règles du fichier de sauvegarde (copie.js), essayées sans navigateur. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { moderniser } from '../../js/noyau/anciennes.js';
import { DEPART, PROFILS } from '../../js/contenu/depart.js';
import { fabriquerCopie, lireCopie } from '../../js/modules/mes-donnees/copie.js';

/* Les données de départ, telles que l'application les garde : les jalons des exemples y sont de vraies étapes. */
const depart = () => moderniser(DEPART());
const simple = (x) => JSON.parse(JSON.stringify(x));
/* Une copie dont on change un détail. */
const copie = (changer = () => {}) => {
  const c = JSON.parse(fabriquerCopie(depart()));
  changer(c.donnees, c);
  return lireCopie(JSON.stringify(c));
};

test('exporter puis relire rend exactement les mêmes données', () => {
  const { rappels, ferme, avertis, ...attendu } = simple(depart());
  assert.deepEqual(simple(copie().donnees), attendu);
});

test('les exemples de chaque situation passent aussi', () => {
  for (const p of Object.values(PROFILS)) {
    const { nom, aide, icone, projets, ...tiroirs } = simple(p);
    assert.deepEqual(simple(copie((d) => Object.assign(d, tiroirs)).donnees.habitudes), tiroirs.habitudes);
  }
});

test('les réglages des notifications ne partent pas dans le fichier', () => {
  const c = JSON.parse(fabriquerCopie({ ...depart(), rappels: 1, ferme: 1, exporteLe: '2026-12-28' }));
  for (const k of ['rappels', 'ferme', 'avertis', 'exporteLe']) assert.ok(!(k in c.donnees), k);
});

test('un fichier abîmé, vide ou étranger est refusé avec une phrase', () => {
  const bon = fabriquerCopie(depart());
  for (const t of ['', 'bonjour', 'null', '[]', '{}', '{"donnees":{}}', bon.slice(0, 500)]) assert.match(lireCopie(t).erreur, /\.$/, t);
  assert.ok(copie((d, c) => (c.format = 99)).erreur.includes('plus récente'));
  assert.ok(copie((d) => delete d.taches).erreur.includes('manque'));
});

test('une valeur dangereuse ou mal formée est refusée', () => {
  const pieges = {
    'identifiant qui cache du code': (d) => (d.taches[0].id = 'x"><img src=x onerror=alert(1)>'),
    'heure qui cache du code': (d) => (d.heures.p1 = '<b>08:00</b>'),
    'durée en texte': (d) => (d.taches[0].min = '<img>'),
    'tâche terminée sans date': (d) => (d.taches[0].statut = 'faite'),
    'statut inconnu': (d) => (d.taches[0].statut = 'autre'),
    'évolution inconnue': (d) => (d.habitudes[0].e = 'constructor'),
    'lien qui n’est pas YouTube': (d) => (d.chaines = [{ t: 'a', l: 'javascript:alert(1)' }]),
    'faux YouTube': (d) => (d.chaines = [{ t: 'a', l: 'https://youtube.com.pirate.fr/x' }]),
    'liste remplacée par un texte': (d) => (d.projets = 'rien'),
    'fiche vide': (d) => (d.buts = [null]),
    'jours incomplets': (d) => (d.habitudes[0].j = '11'),
    'texte immense': (d) => (d.nom = 'a'.repeat(20001)),
    'date impossible': (d) => (d.fait = { '2026-13-40': {} }),
  };
  for (const [nom, piege] of Object.entries(pieges)) assert.ok(copie(piege).erreur, nom);
});

test('un texte écrit par la personne est gardé tel quel, et un champ inconnu est laissé de côté', () => {
  const r = copie((d) => {
    d.taches[0].t = '<b>Payer</b> & "ranger"';
    d.inconnu = 1;
    d.taches[0].inconnu = 1;
  });
  assert.equal(r.donnees.taches[0].t, '<b>Payer</b> & "ranger"');
  assert.ok(!('inconnu' in r.donnees) && !('inconnu' in r.donnees.taches[0]));
});

test('un fichier exporté avant le lot 3 est encore accepté, et converti', () => {
  const { version, taches, ...reste } = simple(DEPART());
  reste.projets = [{ id: 'a', t: 'Mémoire', d: '', ic: 'plume', etat: 'En cours', date: '2027-02-01', but: 'g1', jalons: [['Plan', 1], ['Rédiger', 0]] }];
  const donnees = { ...reste, essentiel: null, datesPlusTard: { Guitare: '2027-02-01' }, plusTard: ['Guitare'], terminees: [], planifies: [], priorites: [{ id: 'p1', t: 'Mémoire', e: 'men', min: 60, date: '', note: 'Deux pages' }] };
  const ancien = (d) => lireCopie(JSON.stringify({ application: 'MY DIRECTION', format: 1, quand: '2026-12-27T10:00:00Z', donnees: d }));
  const r = ancien(donnees).donnees;
  assert.equal(r.version, 3);
  assert.deepEqual(r.taches.filter((x) => !x.projet).map((x) => [x.t, x.note, x.date, x.min]), [['Mémoire', 'Deux pages', '', 60], ['Guitare', '', '2027-02-01', 20]]);
  /* et la nouvelle copie de ces données se relit aussi */
  assert.deepEqual(simple(lireCopie(fabriquerCopie(r)).donnees), simple(r));
  assert.ok(ancien({ ...donnees, priorites: undefined }).erreur);
  assert.ok(ancien({ ...donnees, priorites: [{ ...donnees.priorites[0], id: '<img>' }] }).erreur);
});
