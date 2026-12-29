/* Les gestes répétés dans tous les parcours. */
import { test as base, expect } from '@playwright/test';

export const CLE = 'my-direction-maquette';
export const LUNDI = '2026-12-28T09:00:00';

/* Chaque essai part d'un navigateur neuf, un lundi à 9 h, sans internet. À la fin, aucune erreur ne doit rester. */
export const test = base.extend({
  page: async ({ page, context }, use) => {
    const erreurs = [];
    await context.route(/^https:/, (r) => r.abort());
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.clock.install({ time: new Date(LUNDI) });
    await page.goto('/');
    await use(page);
    expect(erreurs).toEqual([]);
  },
});
export { expect };

/* Toucher un bouton par le nom de son action. */
const bouton = (page, action, id) => page.locator(`[data-a="${action}"]${id === undefined ? '' : `[data-id="${id}"]`}:visible`);
export const toucher = async (page, action, id) => {
  /* une fenêtre est ouverte : c'est son bouton qu'on touche, pas le même derrière elle */
  const dedans = bouton(page.locator('#feuille[open]'), action, id);
  if (await dedans.count()) return dedans.first().click();
  /* dans l'Accueil, la fiche d'une tâche est derrière un premier toucher qui déplie la ligne */
  if (action === 'ouvrirTache' && !(await bouton(page, action, id).count())) await bouton(page, 'deplier', id).first().click();
  return bouton(page, action, id).first().click();
};
export const valider = (page) => page.locator('#feuille form button:not([type=button])').click();
/* Lancer f dans la page, avec les outils de l'application (S, garder, ACTIONS…) à portée de main.
   Ils sont rangés dans des fichiers séparés : on les emprunte à l'application ouverte, sans en faire une copie. */
const FICHIERS = [
  'contenu/depart', 'contenu/articles', 'noyau/deviner', 'noyau/etat', 'noyau/dates', 'noyau/donnees', 'noyau/registres', 'noyau/affichage',
  'modules/taches/regles', 'modules/direction/regles', 'modules/projets/regles', 'modules/apprendre/regles', 'modules/assistant/actions', 'modules/rappels/regles',
];
export const interroger = async (page, f, valeur) => {
  await page.evaluate(async (fichiers) => {
    for (const nom of fichiers) {
      const outils = await import(`/js/${nom}.js`);
      for (const k of Object.keys(outils)) Object.defineProperty(window, k, { get: () => outils[k], configurable: true });
    }
  }, FICHIERS);
  return page.evaluate(f, valeur);
};
/* Les données de l'application, telles qu'elles sont en ce moment. */
export const donnees = (page) => interroger(page, () => structuredClone(S));
export const passerAccueil = (page) => toucher(page, 'arrPasser');
export const aller = async (page, ecran) => {
  await page.evaluate((h) => (location.hash = h), ecran);
  await page.waitForFunction((h) => location.hash === '#' + h && !!history.state, ecran);
};
/* Avancer jusqu'à un autre jour, puis rouvrir l'application. */
export const rouvrir = async (page, jour) => {
  await page.clock.setFixedTime(new Date(jour));
  await page.reload();
};
