/* =====================================================================
   ACTIONS.JS : les boutons de la cloche
   ===================================================================== */
import { net } from '../../noyau/outils.js';
import { enHeure } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS } from '../../noyau/registres.js';
import { BFERMER, dire, ouvrir } from '../../composants/fenetres.js';
import { maintenant } from '../journee/horloge.js';
import { essentielDuJour, estFait, estProche, quand } from '../taches/regles.js';
import { tachesDuJour } from '../journee/regles.js';
import { notifier, verifierRappels } from './notifications.js';
import { desinscrire, inscrire, SERVEUR } from './serveur.js';
import { etatRappels } from './ecran.js';

Object.assign(ACTIONS, {
  rappels() {
    const p = essentielDuJour(),
      D = S.priorites.filter((x) => !estFait(x.id) && estProche(x)),
      T = S.plusTard.filter((t) => estProche({ date: S.datesPlusTard[t] })),
      /* les trois prochaines tâches qui ont une heure */
      H = tachesDuJour()
        .filter((x) => x.debut !== null && !estFait(x.id) && x.debut >= maintenant())
        .sort((a, b) => a.debut - b.debut)
        .slice(0, 3);
    ouvrir(
      `<h2 style="font-size:24px">Mes rappels</h2>${p && !estProche(p) && !H.some((x) => x.id === p.id) ? `<p><b>${net(p.t)}</b><br><small>L’essentiel du jour attend encore.</small></p>` : ''}${[...D.map((x) => [x.t, x.date]), ...T.map((t) => [t, S.datesPlusTard[t]])].map(([t, d]) => `<p><b>${net(t)}</b><br><small class="date proche">${quand(d)}</small></p>`).join('')}<p><b>Bilan du soir</b><br><small>Deux minutes avant de dormir.</small></p>${H.map((x) => `<p><b>${net(x.t)}</b><br><small>Aujourd’hui à ${enHeure(x.debut)}</small></p>`).join('')}<div>${etatRappels()}</div>${BFERMER}`,
    );
    return false;
  },
  /* Demander l'autorisation à l'appareil, puis envoyer un premier rappel pour montrer que ça marche. */
  rappelsOui() {
    Notification.requestPermission().then(async (rep) => {
      if (rep === 'granted') {
        S.rappels = 1;
        garder();
        if (!(await notifier('Les rappels sont activés', 'Un rappel arrivera à l’heure de chaque tâche.', 'essai'))) S.rappels = 0;
        /* le serveur ne répond pas : les rappels marchent quand même, application ouverte */
        else
          await inscrire().catch(() => {
            S.ferme = 0;
            if (SERVEUR) dire('Le serveur ne répond pas. Réessaie plus tard.');
          });
        garder();
        verifierRappels();
      }
      ACTIONS.rappels();
    });
    return false;
  },
  rappelsNon() {
    if (S.ferme) desinscrire();
    S.rappels = 0;
    S.ferme = 0;
    garder();
    ACTIONS.rappels();
    return false;
  },
});
