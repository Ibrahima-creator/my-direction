/* =====================================================================
   MINUTEUR.JS : le minuteur plein écran
   ===================================================================== */
import { $, net } from '../../noyau/outils.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { dire, fermer } from '../../composants/fenetres.js';
import { avancee, compterTache } from '../direction/regles.js';
import { ajouterTache, cocher, duree, trouverTache } from '../taches/regles.js';

/* min : le minuteur en cours, ou null s'il n'y en a pas. */
let min = null;
/* Démarrer. id : la tâche, m : les minutes. 6e4 = 60 000 millisecondes, soit une minute. */
function lancer(id, m) {
  const p = trouverTache(id);
  min = { id, fin: Date.now() + m * 6e4, m };
  const z = $('#minuteur');
  z.hidden = false;
  z.innerHTML = `<div><p>Tout le reste peut attendre.</p><h1 style="margin-top:var(--e8)">${net(p.t)}</h1></div><div><time role="timer"></time><p>${m === 5 ? 'Commencer est le plus dur. Ensuite, tu décides.' : 'Une seule chose à la fois.'}</p></div><form data-f="idee" class="dire"><input name="t" id="idee" autocomplete="off" placeholder="Une idée te distrait ? Note-la ici" aria-label="Noter une idée pour plus tard"><button class="verre rond" aria-label="Garder l’idée">${ic('ok')}</button></form><div class="rang" style="justify-content:center"><button class="verre" data-a="arreter">Arrêter</button><button class="verre" data-a="finir">C’est fait</button></div>`;
  tic();
  clearInterval(min.t);
  min.t = setInterval(tic, 500);
  $('[data-a=finir]', z).focus({ preventScroll: true });
}
/* Appelée deux fois par seconde : elle calcule le temps restant et l'écrit au format 04:59. */
function tic() {
  const s = Math.max(0, Math.round((min.fin - Date.now()) / 1000));
  $('#minuteur time').textContent =
    String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  if (!s) {
    clearInterval(min.t);
    dire('Temps terminé. Tu peux continuer ou t’arrêter là.');
  }
}
/* Arrêter et cacher le minuteur. */
const stopMin = () => {
  clearInterval(min.t);
  min = null;
  $('#minuteur').hidden = true;
};

Object.assign(ACTIONS, {
  /* — Le minuteur : démarrer, démarrer 5 minutes, arrêter, terminer. */
  lancer: (id) => {
    lancer(id, duree(trouverTache(id)));
    return false;
  },
  lancer5: (id) => {
    lancer(id, 5);
    return false;
  },
  arreter: () => {
    stopMin();
    dire('Chaque minute compte. Tu peux reprendre plus tard.');
  },
  finir() {
    cocher(min.id, true);
    const g = compterTache(trouverTache(min.id));
    stopMin();
    dire('Bien joué. ' + (g ? `Ton objectif : ${avancee(g)}.` : 'Un pas de plus.'));
  },
  lancerLigne(id) {
    fermer();
    return ACTIONS.lancer(id);
  },
  lancer5Ligne(id) {
    fermer();
    return ACTIONS.lancer5(id);
  },
});

Object.assign(ENVOIS, {
  idee(f, el) {
    if (f.t.trim()) {
      ajouterTache({ t: f.t.trim(), min: 20 });
      dire('Notée pour plus tard. Reviens à ta tâche.');
      el.reset();
      garder();
    }
    return false;
  },
});
