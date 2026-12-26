/* Les règles du fichier de sauvegarde (copie.js), essayées sans navigateur. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

/* On charge les vrais fichiers du site, comme le fait index.html. */
const boite = vm.createContext({});
for (const nom of ['donnees.js', 'copie.js']) vm.runInContext(readFileSync(new URL('../../' + nom, import.meta.url), 'utf8'), boite);
const { DEPART, PROFILS, fabriquerCopie, lireCopie } = vm.runInContext('({ DEPART, PROFILS, fabriquerCopie, lireCopie })', boite);
const simple = (x) => JSON.parse(JSON.stringify(x));
/* Une copie dont on change un détail. */
const copie = (changer = () => {}) => {
  const c = JSON.parse(fabriquerCopie(DEPART()));
  changer(c.donnees, c);
  return lireCopie(JSON.stringify(c));
};

test('exporter puis relire rend exactement les mêmes données', () => {
  const { rappels, ferme, avertis, ...attendu } = simple(DEPART());
  assert.deepEqual(simple(copie().donnees), attendu);
});

test('les exemples de chaque situation passent aussi', () => {
  for (const p of Object.values(PROFILS)) {
    const { nom, aide, icone, ...tiroirs } = simple(p);
    assert.deepEqual(simple(copie((d) => Object.assign(d, tiroirs)).donnees.habitudes), tiroirs.habitudes);
  }
});

test('les réglages des notifications ne partent pas dans le fichier', () => {
  const c = JSON.parse(fabriquerCopie({ ...DEPART(), rappels: 1, ferme: 1, exporteLe: '2026-12-28' }));
  for (const k of ['rappels', 'ferme', 'avertis', 'exporteLe']) assert.ok(!(k in c.donnees), k);
});

test('un fichier abîmé, vide ou étranger est refusé avec une phrase', () => {
  const bon = fabriquerCopie(DEPART());
  for (const t of ['', 'bonjour', 'null', '[]', '{}', '{"donnees":{}}', bon.slice(0, 500)]) assert.match(lireCopie(t).erreur, /\.$/, t);
  assert.ok(copie((d, c) => (c.format = 99)).erreur.includes('plus récente'));
  assert.ok(copie((d) => delete d.priorites).erreur.includes('manque'));
});

test('une valeur dangereuse ou mal formée est refusée', () => {
  const pieges = {
    'identifiant qui cache du code': (d) => (d.priorites[0].id = 'x"><img src=x onerror=alert(1)>'),
    'heure qui cache du code': (d) => (d.heures.p1 = '<b>08:00</b>'),
    'durée en texte': (d) => (d.priorites[0].min = '<img>'),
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
    d.priorites[0].t = '<b>Payer</b> & "ranger"';
    d.inconnu = 1;
    d.priorites[0].inconnu = 1;
  });
  assert.equal(r.donnees.priorites[0].t, '<b>Payer</b> & "ranger"');
  assert.ok(!('inconnu' in r.donnees) && !('inconnu' in r.donnees.priorites[0]));
});
