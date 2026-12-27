/* =====================================================================
   ACTIONS.JS : poser une question et accepter une proposition
   ===================================================================== */
import { S } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS } from '../../noyau/registres.js';
import { dessiner } from '../../noyau/affichage.js';
import { dire } from '../../composants/fenetres.js';
import { alleger, choisirEssentiel } from '../taches/regles.js';
import { ordonner, REPONSES } from './regles.js';

/* Ajouter ta question et la réponse. On garde les 12 derniers messages. */
export const parler = (q, r) => {
  S.chat.push({ moi: 1, t: q }, REPONSES[r]());
  S.chat = S.chat.slice(-12);
  garder();
  dessiner();
  scrollTo({ top: document.body.scrollHeight });
};

Object.assign(ACTIONS, {
  /* — L'assistant : poser une question, ou accepter sa proposition. Rien ne change sans ton accord. */
  demander(k) {
    parler(
      {
        ordre: 'Par quoi commencer ?',
        bloque: 'Je suis bloqué',
        fatigue: 'Je suis fatigué',
        bilan: 'Où j’en suis ?',
      }[k],
      k,
    );
    return false;
  },
  accepter(i) {
    const m = S.chat[i],
      a = m.a;
    if (a === 'bilan') return ACTIONS.bilan();
    delete m.a;
    if (a === 'ordre') {
      const L = ordonner();
      S.taches = [...L, ...S.taches.filter((x) => !L.includes(x))];
      if (L[0]) choisirEssentiel(L[0]);
      dire('Ordre gardé dans ton accueil.');
    }
    if (a === 'leger') {
      alleger('leger');
      dire('Journée allégée. Demain, tout redevient normal.');
    }
    if (a === 'cinq') {
      const p = ordonner()[0];
      if (p) {
        garder();
        dessiner();
        return ACTIONS.lancer5(p.id);
      }
    }
  },
});

Object.assign(ENVOIS, {
  chat(f) {
    const q = f.t.trim();
    if (!q) return false;
    parler(
      q,
      /fatigu|epuis|épuis/i.test(q)
        ? 'fatigue'
        : /bloqu|dur|envie|difficile/i.test(q)
          ? 'bloque'
          : /commenc|priorit|quoi faire|organis/i.test(q)
            ? 'ordre'
            : /bilan|avanc|progr|où j/i.test(q)
              ? 'bilan'
              : 'autre',
    );
    return false;
  },
});
