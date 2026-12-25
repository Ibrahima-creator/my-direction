/* =====================================================================
   SW.JS : le petit fichier qui affiche les rappels sur le téléphone et l'ordinateur.
   Langage : JavaScript. Le navigateur le garde à part de la page (c'est un « service worker »).
   Ici, il ne fait qu'une chose : ouvrir l'application quand on touche un rappel.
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
