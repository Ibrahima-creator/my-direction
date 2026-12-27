/* =====================================================================
   SUPPRIMER.JS : demander confirmation avant de supprimer
   ===================================================================== */
import { net } from '../noyau/outils.js';
import { ACTIONS, SUPPRIMABLES } from '../noyau/registres.js';
import { ic } from './icones.js';
import { dire, fermer, ouvrir } from './fenetres.js';

Object.assign(ACTIONS, {
  /* — SUPPRIMER : on demande toujours avant. id vaut « projet.a » : le genre, puis la référence. */
  supprimer(id) {
    const [genre, ref] = id.split('.'),
      x = SUPPRIMABLES[genre].trouver(ref);
    ouvrir(
      `<h2>Supprimer « ${net(x)} » ?</h2><p>${SUPPRIMABLES[genre].effet}</p><div class="rang"><button class="verre" data-a="fermer">Garder</button><button class="verre" style="flex:1" data-a="supprimerOui" data-id="${id}">${ic('poubelle')}Oui, supprimer</button></div>`,
    );
    return false;
  },
  supprimerOui(id) {
    const [genre, ref] = id.split('.');
    SUPPRIMABLES[genre].enlever(ref);
    fermer();
    dire('Supprimé.');
  },
});
