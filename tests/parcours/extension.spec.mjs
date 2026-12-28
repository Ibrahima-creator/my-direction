/* Toucher une tâche dans l'Accueil : elle s'ouvre juste en dessous, avec « Commencer » et son projet. */
import { aller, donnees, expect, passerAccueil, test, toucher, valider } from './outils.mjs';

const extension = (page) => page.locator('.extension');

test('une étape de projet se déplie sous sa ligne, dans les deux vues', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'projets');
  const x = (await donnees(page)).taches.find((y) => y.t === 'Mini-projet');
  await toucher(page, 'placerEtape', x.id);
  await valider(page);
  await expect(page.locator('#message')).toContainText('Coche-la dans l’Accueil');
  await aller(page, 'accueil');
  await expect(page.locator('#journee')).toContainText('Projet : Certification Python');
  for (const vue of ['ligne', 'liste']) {
    await toucher(page, 'vueJour', vue);
    await toucher(page, 'deplier', x.id);
    await expect(extension(page)).toHaveCount(1);
    await expect(extension(page)).toContainText('Certification Python');
    await expect(extension(page)).toContainText('40 %');
    await expect(extension(page)).toContainText('Examen blanc');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await toucher(page, 'deplier', x.id);
    await expect(extension(page)).toHaveCount(0);
  }
  await toucher(page, 'deplier', x.id);
  /* cochée : le projet avance sous les yeux */
  await toucher(page, 'fait', x.id);
  await expect(extension(page)).toContainText('60 %');
  await expect(extension(page)).not.toContainText('Commencer');
  await toucher(page, 'fait', x.id);
  await extension(page).getByText('Commencer').click();
  await expect(page.locator('#minuteur')).toContainText('Mini-projet');
});

test('une seule tâche dépliée à la fois ; « Modifier ou reporter » ouvre sa fiche', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'deplier', 'p1');
  await toucher(page, 'deplier', 'p2');
  await expect(extension(page)).toHaveCount(1);
  await expect(extension(page)).toContainText('Obtenir mon diplôme');
  await extension(page).locator('[data-a="ouvrirTache"]').click();
  await expect(page.locator('#feuille')).toContainText('Préparer mon exposé');
});
