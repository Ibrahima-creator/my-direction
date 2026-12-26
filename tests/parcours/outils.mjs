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
export const toucher = (page, action, id) =>
  page.locator(`[data-a="${action}"]${id === undefined ? '' : `[data-id="${id}"]`}:visible`).first().click();
export const valider = (page) => page.locator('#feuille form button:not([type=button])').click();
/* Les données de l'application, telles qu'elles sont en ce moment. */
export const donnees = (page) => page.evaluate(() => structuredClone(S));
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
