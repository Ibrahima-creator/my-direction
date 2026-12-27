/* Le rangement du code : les règles s'essaient sans navigateur, et aucun fichier n'est oublié. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { lireTexte } from '../../js/noyau/etat.js';

const js = path.resolve(import.meta.dirname, '../../js');
const fichiers = readdirSync(js, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join(js, f));
/* Les fichiers demandés par « import » dans ce fichier. */
const demandes = (f) => [...readFileSync(f, 'utf8').matchAll(/^import .*?'(\..+?)';$/gm)].map((m) => path.resolve(path.dirname(f), m[1]));

test('chaque regles.js se charge sans écran ni mémoire de navigateur', async () => {
  const regles = fichiers.filter((f) => /(regles|horloge|copie|etat|dates|anciennes|deviner)\.js$/.test(f));
  assert.ok(regles.length >= 10);
  for (const f of regles) {
    await import(f);
    assert.doesNotMatch(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), /\b(document|window|localStorage|location)\b/, f);
  }
});

test('tout fichier est utilisé, et tout fichier demandé existe', () => {
  const vus = new Set();
  const suivre = (f) => {
    if (vus.has(f)) return;
    assert.ok(existsSync(f), f);
    vus.add(f);
    demandes(f).forEach(suivre);
  };
  suivre(path.join(js, 'demarrage.js'));
  assert.deepEqual(fichiers.filter((f) => !vus.has(f)), []);
});

test('deux fichiers ne se demandent jamais l’un l’autre, même par un détour', () => {
  const finis = new Set();
  const suivre = (f, chemin) => {
    assert.ok(!chemin.includes(f), [...chemin, f].map((x) => path.relative(js, x)).join(' > '));
    if (finis.has(f)) return;
    demandes(f).forEach((g) => suivre(g, [...chemin, f]));
    finis.add(f);
  };
  fichiers.forEach((f) => suivre(f, []));
});

test('relire les données : vide, ancienne version, ou texte abîmé', () => {
  assert.equal(lireTexte(''), null);
  const ancien = lireTexte('{"nom":"Ancien","priorites":[]}');
  assert.equal(ancien.nom, 'Ancien');
  assert.equal(ancien.accueilli, 1);
  assert.deepEqual(ancien.heures, {});
  /* les exemples ne se mélangent pas aux tâches de la personne */
  assert.deepEqual(ancien.taches, []);
  for (const t of ['{"priorites":null}', '{"a":', '"texte"', '[]', '3']) assert.throws(() => lireTexte(t), undefined, t);
});
