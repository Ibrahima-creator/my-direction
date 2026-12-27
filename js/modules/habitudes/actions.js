/* =====================================================================
   ACTIONS.JS : choisir les jours d’une routine
   ===================================================================== */
import { S, sansId } from '../../noyau/etat.js';
import { ACTIONS, SUPPRIMABLES } from '../../noyau/registres.js';
import { dire } from '../../composants/fenetres.js';

Object.assign(ACTIONS, {
  /* — La semaine : choisir les jours d'une habitude. */
  jourHab(id) {
    const [h, i] = id.split('.'),
      x = S.habitudes.find((y) => y.id === h);
    basculer(x, +i);
  },
});

/* Activer ou désactiver un jour. On garde toujours au moins un jour. */
export const basculer = (x, i) => {
  const j = [...x.j];
  j[i] = j[i] === '1' ? '0' : '1';
  if (!j.includes('1')) return dire('Garde au moins un jour.');
  x.j = j.join('');
};

Object.assign(SUPPRIMABLES, {
  habitude: {
    trouver: (id) => S.habitudes.find((x) => x.id === id).t,
    effet: 'Cette routine ne sera plus proposée.',
    enlever: (id) => sansId('habitudes', id),
  },
});
