/* =====================================================================
   SW.JS : le petit fichier qui affiche les rappels sur le téléphone et l'ordinateur.
   Langage : JavaScript. Le navigateur le garde à part de la page (c'est un « service worker »).
   Il ouvre l'application quand on touche un rappel, et il affiche les rappels envoyés par le serveur.
   ===================================================================== */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  /* si l'application est déjà ouverte, on revient dessus ; sinon, on l'ouvre */
  e.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((L) => (L.length ? L[0].focus() : self.clients.openWindow('./'))),
  );
});
/* ---------- UN RAPPEL ARRIVE DU SERVEUR (application fermée) ----------
   Le serveur n'envoie aucun texte. Le nom de la tâche est lu ici, dans l'agenda rangé par l'application. */
const montrerRappel = async () => {
  const t = Date.now();
  let agenda = [];
  try {
    const r = await (await caches.open('rappels')).match('agenda');
    if (r) agenda = await r.json();
  } catch {
    /* pas d'agenda : on affiche le message simple */
  }
  /* les tâches dont l'heure est arrivée depuis 15 minutes au plus */
  const L = agenda.filter((x) => x.quand <= t + 30000 && t - x.quand < 900000);
  const dernier = Math.max(...L.map((x) => x.quand));
  const M = L.filter((x) => x.quand === dernier);
  /* il faut toujours afficher quelque chose, sinon l'iPhone retire l'autorisation */
  if (!M.length) M.push({ t: 'MY DIRECTION', texte: 'C’est l’heure d’une tâche.', id: 'tache' });
  await Promise.all(
    M.map((x) =>
      self.registration.showNotification(x.t, { body: x.texte, tag: x.id, icon: 'icones/icone-192.png', lang: 'fr' }),
    ),
  );
};
self.addEventListener('push', (e) => e.waitUntil(montrerRappel()));
