/* =====================================================================
   SERVEUR.JS : les rappels quand l’application est fermée
   ===================================================================== */
import { S } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { agendaRappels } from './regles.js';
import { autorise, preparerRappels } from './notifications.js';

/* L'adresse du petit serveur de rappels (dossier serveur). Vide : les rappels marchent seulement application ouverte. */
export const SERVEUR = 'https://my-direction-rappels.ibrahima-creator.workers.dev';
/* Parler au serveur. keepalive : la demande part même si on ferme l'application juste après. */
const direAuServeur = async (adresse, heures) => {
  const r = await fetch(SERVEUR + '/rappels', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adresse, heures }),
  });
  if (!r.ok) throw new Error('serveur ' + r.status);
};
/* Ranger l'agenda dans le téléphone, puis envoyer les heures si elles ont changé. */
let dernierEnvoi = '';
export const envoyerAgenda = async () => {
  if (!SERVEUR || !S.rappels || !S.ferme) return;
  const sw = await navigator.serviceWorker.ready,
    abo = await sw.pushManager.getSubscription();
  if (!abo || !autorise()) {
    /* l'appareil n'est plus inscrit : on revient aux rappels « application ouverte » */
    S.ferme = 0;
    return garder();
  }
  const agenda = agendaRappels(),
    L = [...new Set(agenda.map((x) => x.quand))].slice(0, 100),
    cle = abo.endpoint + L;
  await (await caches.open('rappels')).put('agenda', new Response(JSON.stringify(agenda)));
  if (cle === dernierEnvoi) return;
  await direAuServeur(abo.endpoint, L);
  dernierEnvoi = cle;
};
/* Après un changement, on attend 2 secondes : dix touchers de suite font un seul envoi. */
let attente = 0;
export function prevoirEnvoi() {
  clearTimeout(attente);
  if (SERVEUR && S.rappels && S.ferme) attente = setTimeout(() => envoyerAgenda().catch(() => {}), 2000);
}
/* Inscrire cet appareil auprès du serveur. */
export const inscrire = async () => {
  if (!SERVEUR || !window.PushManager) return;
  const sw = await preparerRappels(),
    { cle } = await (await fetch(SERVEUR + '/cle')).json();
  await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle });
  S.ferme = 1;
  dernierEnvoi = '';
  await envoyerAgenda();
};
/* Désinscrire : le serveur efface tout ce qu'il sait de cet appareil. */
export const desinscrire = async () => {
  const sw = await navigator.serviceWorker.ready,
    abo = await sw.pushManager.getSubscription();
  if (!abo) return;
  await direAuServeur(abo.endpoint, []).catch(() => {});
  await abo.unsubscribe();
};
