/* Le pourquoi d'une tâche, et le personnage : heureux quand c'est fait, fâché pour rire sinon. */
import { aller, donnees, expect, interroger, passerAccueil, rouvrir, test, toucher, valider } from './outils.mjs';

const ligne = (page, id) => page.locator('#journee .double,#journee .temps li', { has: page.locator(`[data-a="deplier"][data-id="${id}"]`) });

test('le pourquoi s’écrit en ajoutant une tâche, puis se relit et se modifie', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', 'Réviser le chapitre 4');
  await page.fill('#pourquoi', 'pour réussir mon <examen>');
  await valider(page);
  const x = (await donnees(page)).taches.at(-1);
  expect(x.pourquoi).toBe('pour réussir mon <examen>');
  await toucher(page, 'deplier', x.id);
  await expect(page.locator('.extension .raison')).toContainText('pour réussir mon <examen>');
  await toucher(page, 'ouvrirTache', x.id);
  await expect(page.locator('#feuille .raison')).toContainText('Mon pourquoi');
  await toucher(page, 'modifierTache', x.id);
  await page.fill('#pourquoi', '');
  await valider(page);
  expect('pourquoi' in (await donnees(page)).taches.at(-1)).toBe(false);
});

test('une routine et un objectif gardent aussi leur pourquoi', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', 'Marcher');
  await page.fill('#pourquoi', 'pour ma santé');
  await page.locator('#feuille .case-texte', { hasText: 'Une routine' }).click();
  await toucher(page, 'tousLesJours');
  await valider(page);
  expect((await donnees(page)).habitudes.at(-1).pourquoi).toBe('pour ma santé');
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', 'Parler anglais');
  await page.fill('#pourquoi', 'pour voyager');
  await page.locator('#feuille .case-texte', { hasText: 'Un objectif' }).click();
  await valider(page);
  const g = (await donnees(page)).buts.at(-1);
  expect(g.ech[0]).toBe('pour voyager');
  await aller(page, 'objectifs');
  await toucher(page, 'vueButs', 'semaine');
  await toucher(page, 'ouvrirBut', g.id);
  await expect(page.locator('#feuille')).toContainText('pour voyager');
});

test('cochée : hachures et sticker heureux ; décochée : tout redevient normal', async ({ page }) => {
  await passerAccueil(page);
  for (const vue of ['liste', 'ligne']) {
    await toucher(page, 'vueJour', vue);
    await toucher(page, 'fait', 'p2');
    await expect(ligne(page, 'p2').locator('.sticker.content')).toHaveCount(1);
    expect(await ligne(page, 'p2').evaluate((x) => getComputedStyle(x).backgroundImage)).toContain('repeating-linear-gradient');
    await toucher(page, 'fait', 'p2');
    await expect(ligne(page, 'p2').locator('.sticker.content')).toHaveCount(0);
  }
});

test('pas faite : il se fâche, demande pourquoi, et rappelle la raison écrite', async ({ page }) => {
  await passerAccueil(page);
  await interroger(page, () => {
    S.taches.find((x) => x.id === 'p1').pourquoi = 'pour mon diplôme';
    delete S.taches.find((x) => x.id === 'p2').pourquoi;
    for (const id of ['p1', 'p2']) S.taches.find((x) => x.id === id).jour = '2026-12-28';
    garder();
  });
  await rouvrir(page, '2026-12-29T09:00:00');
  const L = page.locator('#reprendre .double.fache');
  expect(await L.count()).toBeGreaterThanOrEqual(2);
  for (const t of await L.allInnerTexts()) expect(t.toLowerCase()).toContain('pourquoi');
  await expect(page.locator('#reprendre')).toContainText('pour mon diplôme');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('une journée allégée ne gronde pas', async ({ page }) => {
  await passerAccueil(page);
  await rouvrir(page, '2026-12-28T20:30:00');
  expect(await page.locator('#journee .fache').count()).toBeGreaterThan(0);
  await interroger(page, () => {
    S.mode = 'recup';
    S.modeJour = '2026-12-28';
    garder();
    dessiner();
  });
  await expect(page.locator('#journee .fache')).toHaveCount(0);
});
