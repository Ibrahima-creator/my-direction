/* Découper un grand objectif, et reprendre ceux d'une ancienne version. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { moderniser } from '../../js/noyau/anciennes.js';
import { decouper, lireQuantite, rythme, titrePart } from '../../js/modules/direction/regles.js';

test('1000 versets sur l’année : chaque durée a sa part', () => {
  assert.deepEqual(decouper(1000, 'long').map((x) => [x.h, x.nb]), [['semaine', 20], ['mois', 84], ['trois', 250], ['six', 500]]);
  assert.equal(rythme({ nb: 1000, u: 'versets', h: 'long' }), 'Environ 3 versets par jour');
});

test('un petit nombre n’invente pas d’étape plus petite que 1', () => {
  assert.deepEqual(decouper(6, 'long').map((x) => [x.h, x.nb]), [['trois', 2], ['six', 3]]);
  assert.equal(rythme({ nb: 12, u: 'livres', h: 'long' }), 'Environ 1 livre par mois');
  assert.equal(rythme({ h: 'long' }), '');
});

test('lire « 1000 versets »', () => {
  assert.deepEqual(lireQuantite('1000 versets'), { nb: 1000, u: 'versets' });
  assert.deepEqual(lireQuantite('1 000 versets'), { nb: 1000, u: 'versets' });
  assert.deepEqual(lireQuantite('20'), { nb: 20, u: 'fois' });
  for (const t of ['', undefined, 'beaucoup', '0 livre']) assert.equal(lireQuantite(t), null);
});

test('les marches d’une ancienne version deviennent des étapes, une seule fois et sans doublon', () => {
  const avant = {
    buts: [
      { id: 'g', h: 'long', e: 'men', t: 'Grand', ech: ['Rêve', 'Un an', 'Six mois', 'Finir la partie', 'Écrire'] },
      { id: 'm', h: 'mois', e: 'men', t: 'Finir la partie 2', but: 'g', ok: 1 },
    ],
  };
  const une = moderniser(avant);
  assert.deepEqual(une.buts.map((x) => [x.id, x.t]), [['g', 'Grand'], ['m', 'Finir la partie 2'], ['g-six', 'Six mois'], ['g-semaine', 'Écrire']]);
  assert.deepEqual(une.buts[0].ech, ['Rêve', 'Un an', '', '', '']);
  assert.equal(une.buts[1].ok, 1);
  assert.deepEqual(moderniser(une), une);
});

test('le titre des parts suit celui de l’objectif', () => {
  assert.equal(titrePart({ t: 'Lire 12 livres', nb: 12, u: 'livres' }, 1), 'Lire 1 livre');
  assert.equal(titrePart({ t: 'Apprendre le Coran', nb: 1000, u: 'versets' }, 84), '84 versets');
  /* « 12 livres » n'est pas dans « 112 livres » */
  assert.equal(titrePart({ t: 'Lire 112 livres', nb: 12, u: 'livres' }, 1), '1 livre');
});
