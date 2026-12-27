/* Déplacer une tâche dans la journée : quelles heures changent ? */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { remplacerDonnees } from '../../js/noyau/etat.js';
import { DEPART } from '../../js/contenu/depart.js';
import { intercaler } from '../../js/modules/journee/horloge.js';

const t = (id, debut, min, ok = false) => ({ id, debut, min, fin: debut + min, ok });
const JOUR = [t('a', 480, 60), t('b', 600, 45), t('c', 1020, 60), t('d', 1260, 45)];
remplacerDonnees({ ...DEPART(), reveil: '06:30', coucher: '22:30' });

test('posée sous une autre, elle commence quand celle-ci finit', () => {
  assert.deepEqual(intercaler(JOUR[0], 'b', 'c', JOUR), { a: '10:45' });
});
test('posée tout en haut, elle finit quand la suivante commence, jamais avant le réveil', () => {
  assert.deepEqual(intercaler(JOUR[2], undefined, 'a', JOUR), { c: '07:00' });
  assert.deepEqual(intercaler(t('z', null, 120), undefined, 'a', JOUR), { z: '06:30', a: '08:30' });
});
test('les suivantes ne bougent que si elles se touchent, et jamais celles déjà faites', () => {
  assert.deepEqual(intercaler(JOUR[3], 'a', 'b', [t('a', 480, 60), t('b', 550, 45), t('c', 600, 60, true), t('e', 610, 30), JOUR[3]]), { d: '09:00', b: '09:45', e: '10:30' });
});
test('si cela dépasse le coucher, rien ne change', () => {
  assert.equal(intercaler(JOUR[0], 'd', undefined, JOUR), null);
});
