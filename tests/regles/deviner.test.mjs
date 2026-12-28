/* Reconnaître l'évolution d'une idée grâce à ses mots. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deviner } from '../../js/noyau/deviner.js';

const attendu = {
  spi: ['Zikr', 'Dhikr du soir', 'Aller à la mosquée', 'Jeûner lundi', 'Messe', 'Apprendre 3 versets', 'Prier'],
  phy: ['Se promener', 'Football', 'Faire du vélo', 'Yoga', 'Boire de l’eau', 'Marcher 30 minutes', 'Petit déjeuner', 'Musculation'],
  emo: ['Appeler maman', 'Voir un ami', 'Ranger ma chambre', 'Jouer avec mes enfants'],
  men: ['Lire 10 pages', 'Aller au marché', 'Démarche administrative', 'Tenir ma promesse', 'Répondre aux messages', 'Réviser mon prochain examen'],
};
for (const [e, L] of Object.entries(attendu))
  test('évolution ' + e, () => {
    for (const t of L) assert.equal(deviner(t).e, e, t);
  });
