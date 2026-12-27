/* =====================================================================
   ECRAN.JS : ce que dit la fenêtre de la cloche
   ===================================================================== */
import { S } from '../../noyau/etat.js';
import { ic } from '../../composants/icones.js';
import { autorise } from './notifications.js';
import { SERVEUR } from './serveur.js';

/* Ce que dit la cloche : les notifications sont activées, possibles ou impossibles ici. */
export const etatRappels = () => {
  if (S.rappels && autorise())
    return `<p><b>Notifications activées</b><br><small>À l’heure de chaque tâche, ${S.ferme ? 'même si l’application est fermée' : 'tant que l’application reste ouverte'}.</small></p>${SERVEUR && window.PushManager && !S.ferme ? `<button class="verre" data-a="rappelsOui">${ic('cloche')}Recevoir aussi application fermée</button>` : ''}<button class="lien" data-a="rappelsNon">Désactiver</button>`;
  if (!window.Notification || !navigator.serviceWorker || !location.protocol.startsWith('http'))
    return '<p class="p">Pour recevoir des notifications, ouvre l’application en ligne. Sur iPhone, ouvre-la depuis l’icône de l’écran d’accueil.</p>';
  if (Notification.permission === 'denied')
    return '<p class="p">Les notifications sont bloquées. Autorise-les pour ce site dans les réglages de ton appareil ou de ton navigateur.</p>';
  return `<button class="verre" data-a="rappelsOui">${ic('cloche')}Activer les notifications</button>`;
};
