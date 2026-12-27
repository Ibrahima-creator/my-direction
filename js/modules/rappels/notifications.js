/* =====================================================================
   NOTIFICATIONS.JS : afficher un rappel quand l’application est ouverte
   ===================================================================== */
import { auj, heures } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { garder } from '../../noyau/donnees.js';
import { maintenant } from '../journee/horloge.js';
import { estFait } from '../taches/regles.js';
import { tachesDuJour } from '../journee/regles.js';

/* À l'heure d'une tâche, l'appareil affiche une notification. Cela marche tant que l'application est ouverte :
   un site ne peut pas prévenir tout seul quand il est fermé. Pour cela, il y a le serveur (serveur.js). */
export const autorise = () => window.Notification?.permission === 'granted';
/* sw.js est le fichier qui affiche les notifications. Il ne marche que sur le site en ligne. */
export const preparerRappels = async () => {
  try {
    await navigator.serviceWorker.register('sw.js');
    return await navigator.serviceWorker.ready;
  } catch {
    return null;
  }
};
/* tag : deux rappels de la même tâche se remplacent au lieu de s'empiler */
export const notifier = async (titre, texte, tag) => {
  const sw = await preparerRappels();
  if (!sw || !autorise()) return false;
  await sw.showNotification(titre, { body: texte, tag, icon: 'icones/icone-192.png', lang: 'fr' });
  return true;
};
/* Les tâches dont l'heure vient d'arriver, depuis 15 minutes au plus. Chacune prévient une seule fois par jour. */
export function verifierRappels() {
  /* S.ferme : le serveur s'en occupe déjà, on ne prévient pas deux fois */
  if (!S.rappels || S.ferme || !autorise()) return;
  if (S.avertis?.jour !== auj()) S.avertis = { jour: auj(), vus: [] };
  const m = maintenant();
  tachesDuJour()
    .filter((x) => x.debut !== null && !estFait(x.id) && x.debut <= m && m - x.debut < 15)
    .forEach((x) => {
      /* si on change l'heure de la tâche, elle peut prévenir à nouveau */
      const cle = x.id + x.debut;
      if (S.avertis.vus.includes(cle)) return;
      S.avertis.vus.push(cle);
      garder();
      notifier(x.t, `C’est l’heure. ${heures(x.min)} suffisent.`, x.id);
    });
}
