/* « Ajouter une tâche » : une fois, une routine avec ses jours, ou un objectif. */
import { aller, donnees, expect, passerAccueil, test, toucher, valider } from './outils.mjs';

const choisir = (page, texte) => page.locator('#feuille .case-texte', { hasText: texte }).click();
const ouvrir = async (page, titre, sorte) => {
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', titre);
  if (sorte) await choisir(page, sorte);
};

test('une seule fois : durée libre, évolution devinée puis choisie', async ({ page }) => {
  await passerAccueil(page);
  await ouvrir(page, 'Aller courir');
  await expect(page.locator('#note')).toHaveCount(0);
  await expect(page.locator('[name=evo][value=phy]')).toBeChecked();
  await choisir(page, 'Émotionnelle');
  /* une fois choisie, elle ne change plus toute seule */
  await page.fill('#t', 'Aller courir avec Awa');
  await page.fill('#hh', '0');
  await page.fill('#m', '0');
  await valider(page);
  await expect(page.locator('#feuille')).toBeVisible();
  await page.fill('#hh', '2');
  await page.fill('#m', '25');
  await page.fill('#h', '18:00');
  await valider(page);
  await expect(page.locator('#feuille')).toBeHidden();
  const s = await donnees(page),
    x = s.taches.at(-1);
  expect(x).toMatchObject({ t: 'Aller courir avec Awa', e: 'emo', min: 145, jour: '2026-12-28' });
  expect(s.heures[x.id]).toBe('18:00');
  await expect(page.locator('#journee')).toContainText('2 h 25');
});

test('une routine revient les jours choisis', async ({ page }) => {
  await passerAccueil(page);
  await ouvrir(page, 'Piscine', 'Une routine');
  await expect(page.locator('#quand')).toBeHidden();
  await valider(page);
  await expect(page.locator('#erreurJours')).toHaveText('Choisis au moins un jour.');
  await choisir(page, 'Lun');
  await choisir(page, 'Sam');
  await expect(page.locator('#erreurJours')).toHaveText('');
  expect(await page.evaluate(() => document.querySelector('#feuille').scrollWidth <= document.querySelector('#feuille').clientWidth)).toBe(true);
  await valider(page);
  await expect(page.locator('#message')).toContainText('lundi, samedi');
  expect((await donnees(page)).habitudes.at(-1)).toMatchObject({ t: 'Piscine', e: 'phy', min: 30, j: '1000010', but: '' });
  await expect(page.locator('#journee')).toContainText('Piscine');
  await ouvrir(page, 'Boire de l’eau', 'Une routine');
  await toucher(page, 'tousLesJours');
  await valider(page);
  expect((await donnees(page)).habitudes.at(-1).j).toBe('1111111');
  /* toujours là après avoir rechargé la page */
  await page.reload();
  await expect(page.locator('#journee')).toContainText('Piscine');
});

test('un objectif va dans sa durée, avec ou sans jours', async ({ page }) => {
  await passerAccueil(page);
  await ouvrir(page, 'Parler anglais', 'Un objectif');
  await expect(page.locator('#hh')).toBeHidden();
  await page.selectOption('#h_but', 'six');
  await valider(page);
  let s = await donnees(page);
  expect(s.buts.at(-1)).toMatchObject({ t: 'Parler anglais', h: 'six', e: 'men', date: '2027-06-26' });
  const routines = s.habitudes.length;
  await ouvrir(page, 'Courir un marathon', 'Un objectif');
  await page.selectOption('#h_but', 'long');
  await choisir(page, 'Mer');
  await page.fill('#hh', '1');
  await valider(page);
  s = await donnees(page);
  expect(s.habitudes).toHaveLength(routines + 1);
  expect(s.habitudes.at(-1)).toMatchObject({ t: 'Courir un marathon', but: s.buts.at(-1).id, j: '0010000', min: 90 });
  /* pour aujourd'hui : une tâche de la journée */
  await ouvrir(page, 'Finir le rapport', 'Un objectif');
  await page.selectOption('#h_but', 'jour');
  await expect(page.locator('#joursAjout')).toBeHidden();
  await valider(page);
  await expect(page.locator('#journee')).toContainText('Finir le rapport');
  await aller(page, 'objectifs');
  await expect(page.locator('#duree')).toContainText('Courir un marathon');
  /* sous un objectif : pas un autre objectif, et le lien est gardé */
  await toucher(page, 'ouvrirBut', s.buts.at(-1).id);
  await toucher(page, 'planifier', 'but.' + s.buts.at(-1).id);
  await expect(page.locator('#feuille [name=sorte]')).toHaveCount(2);
  await page.fill('#t', 'Fractionné');
  await choisir(page, 'Une routine');
  await choisir(page, 'Ven');
  await valider(page);
  expect((await donnees(page)).habitudes.at(-1)).toMatchObject({ t: 'Fractionné', but: s.buts.at(-1).id, e: 'phy', j: '0000100' });
});
