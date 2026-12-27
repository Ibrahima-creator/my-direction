/* =====================================================================
   ECRAN.JS : l’écran de l’assistant
   ===================================================================== */
import { net } from '../../noyau/outils.js';
import { S } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { tete } from '../../composants/boutons.js';

Object.assign(ECRANS, {
  /* L'ASSISTANT : les messages, quatre questions toutes prêtes, et le champ pour écrire. */
  assistant() {
    return (
      tete('Assistant') +
      `<p class="p">Maquette : les réponses sont préparées à partir de tes tâches. Ce n’est pas encore une vraie IA.</p>
<div style="display:grid;gap:var(--e13)" aria-live="polite">${S.chat.map((m, i) => `<div class="bulle ${m.moi ? 'moi' : ''}"><span>${net(m.t)}</span>${m.a ? `<button class="verre petit" data-a="accepter" data-id="${i}">${net(m.b)}</button>` : ''}</div>`).join('')}</div>
<div class="rang">${[
        ['ordre', 'Par quoi commencer ?'],
        ['bloque', 'Je suis bloqué'],
        ['fatigue', 'Je suis fatigué'],
        ['bilan', 'Où j’en suis ?'],
      ]
        .map(([k, t]) => `<button class="verre petit" data-a="demander" data-id="${k}">${t}</button>`)
        .join('')}</div>
<form class="dire" data-f="chat"><input id="chat" name="t" autocomplete="off" placeholder="Écrire un message" aria-label="Écrire un message"><button class="verre rond" aria-label="Envoyer">${ic('envoi')}</button></form>`
    );
  },
});
