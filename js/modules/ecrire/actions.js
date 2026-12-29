/* =====================================================================
   ACTIONS.JS : les boutons de « Mes rêves de l’année »
   ===================================================================== */
import { $ } from '../../noyau/outils.js';
import { S, vue } from '../../noyau/etat.js';
import { garder, relire } from '../../noyau/donnees.js';
import { ACTIONS, RECULS } from '../../noyau/registres.js';
import { remplacer } from '../../noyau/navigation.js';
import { dessiner } from '../../noyau/affichage.js';
import { dire, fermer } from '../../composants/fenetres.js';
import { deviner } from '../../noyau/deviner.js';
import { ajouterTache } from '../taches/regles.js';
import { basculer } from '../habitudes/actions.js';

/* PENDANT QU'ON ÉCRIT : on range le brouillon à chaque lettre. */
document.addEventListener('input', (e) => {
  const { act } = e.target.dataset;
  if (e.target.id !== 'tx' && !act) return;
  relire();
  if (e.target.id === 'tx') S.texte = e.target.value;
  else if (S.brouillon?.[act]) S.brouillon[act].act = e.target.value;
  garder();
});
/* Glisser le doigt recule d'une étape. À la première, on quitte l'écran. */
RECULS.ecrire = () => {
  if (vue.pas <= 1) return false;
  ACTIONS.pasMoins();
  dessiner();
  return true;
};

Object.assign(ACTIONS, {
  jourBr(id) {
    const [n, i] = id.split('.');
    basculer(S.brouillon[n], +i);
  },
  /* — Le parcours en cinq étapes : ouvrir, choisir le type, choisir l'évolution, reculer, avancer. */
  ecrire() {
    vue.pas = 1;
    fermer();
    location.hash = 'ecrire';
  },
  type(id) {
    const [i, k] = id.split('.');
    S.brouillon[i].k = k;
  },
  classe(id) {
    const [i, k] = id.split('.');
    S.brouillon[i].e = k;
  },
  pasMoins() {
    if (vue.pas === 1) {
      location.hash = 'accueil';
      return;
    }
    vue.pas--;
    scrollTo(0, 0);
  },
  /* Avancer d'une étape. */
  pasPlus() {
    /* Étape 1 : une ligne = une idée. Set enlève les doublons, trim les espaces inutiles. */
    if (vue.pas === 1) {
      S.texte = $('#tx').value;
      const L = [
        ...new Set(
          S.texte
            .split('\n')
            .map((t) => t.trim())
            .filter(Boolean),
        ),
      ];
      if (!L.length) {
        dire('Écris au moins une idée.');
        $('#tx').focus();
        return false;
      }
      S.brouillon = L.map((t) => (S.brouillon || []).find((x) => x.t === t) || deviner(t));
    }
    /* Étapes 2 à 4 : on passe simplement à la suivante. */
    if (vue.pas < 5) {
      vue.pas++;
      scrollTo(0, 0);
      return;
    }
    /* Étape 5 : on range tout. Cinq routines au plus, les autres vont dans « Plus tard ». */
    const c = Date.now().toString(36);
    let place = Math.max(0, 5 - S.habitudes.length);
    const recap = { long: [], mois: [], semaine: [], routine: [], tard: [] };
    S.brouillon.forEach((x, i) => {
      const id = c + i,
        deja = S.habitudes.find((h) => h.t.toLowerCase() === x.t.toLowerCase());
      if (x.k === 'r') {
        if (deja) {
          deja.j = x.j;
          deja.e = x.e;
          recap.routine.push(x.t);
          return;
        }
        const libre = place-- > 0;
        if (libre) S.habitudes.push({ id, t: x.t, e: x.e, min: 30, j: x.j, but: '' });
        else ajouterTache({ t: x.t, e: x.e });
        recap[libre ? 'routine' : 'tard'].push(x.t);
      } else {
        S.buts.push(
          x.k === 'l'
            ? { id, h: 'long', e: x.e, t: x.t }
            : { id, h: 'mois', e: x.e, t: x.t },
        );
        recap[x.k === 'l' ? 'long' : 'mois'].push(x.t);
        if (x.act.trim()) {
          S.buts.push({ id: id + 's', h: 'semaine', e: x.e, t: x.act.trim(), but: id });
          recap.semaine.push(x.act.trim());
        }
      }
    });
    /* C'est rangé : on vide le brouillon et on montre les objectifs. */
    S.brouillon = null;
    S.texte = '';
    vue.pas = 1;
    /* le récapitulatif dit où retrouver chaque idée, en haut des Objectifs */
    vue.recap = [
      ['Cette année', recap.long],
      ['Ce mois-ci', recap.mois],
      ['Cette semaine', recap.semaine],
      ['Mes routines', recap.routine],
      ['Plus tard (cinq routines au plus)', recap.tard],
    ].filter((x) => x[1].length);
    vue.buts = 'long';
    vue.evo = '';
    remplacer('objectifs');
  },
});
