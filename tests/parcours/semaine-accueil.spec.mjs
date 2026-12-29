/* La semaine de l'Accueil : voir un autre jour, y planifier, puis revenir à aujourd'hui. Et le marcheur. */
import { aller, donnees, expect, interroger, passerAccueil, rouvrir, test, toucher, valider } from './outils.mjs';

const jour = (page, d) => page.locator(`#bande [data-a="voirJour"][data-id="${d}"]`);
const pasDeDebordement = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test('on touche un jour à venir, on y ajoute une tâche, on revient à aujourd’hui', async ({ page }) => {
  await passerAccueil(page);
  await expect(page.locator('#bande [data-id^="20"]')).toHaveCount(7);
  await expect(jour(page, '2026-12-28')).toHaveAttribute('aria-pressed', 'true');
  await jour(page, '2026-12-31').click();
  await expect(page.locator('#journee h2')).toHaveText('Jeudi 31 décembre');
  await pasDeDebordement(page);
  await toucher(page, 'planifier', 'jour.2026-12-31');
  await page.fill('#t', 'Appeler la banque');
  await valider(page);
  expect((await donnees(page)).taches.find((x) => x.t === 'Appeler la banque').jour).toBe('2026-12-31');
  /* on reste sur le jour choisi, et la tâche s'y trouve */
  await expect(page.locator('#journee')).toContainText('Appeler la banque');
  await page.locator('#bande').getByText('Revenir à aujourd’hui').click();
  await expect(page.locator('#journee h2').first()).toHaveText('Ma journée');
  await expect(page.locator('#journee')).not.toContainText('Appeler la banque');
});

test('les flèches changent de semaine ; quitter l’Accueil ramène à aujourd’hui', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'autreSemaine', '7');
  await expect(page.locator('#bande h2')).toHaveText('janvier 2027');
  await expect(jour(page, '2027-01-04')).toHaveAttribute('aria-pressed', 'true');
  await toucher(page, 'autreSemaine', '-7');
  await expect(page.locator('#journee h2').first()).toHaveText('Ma journée');
  await jour(page, '2026-12-30').click();
  await aller(page, 'projets');
  await aller(page, 'accueil');
  await expect(page.locator('#journee h2').first()).toHaveText('Ma journée');
});

test('un jour passé se regarde : fait ou pas fait, sans bouton pour ajouter', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'fait', 'p1');
  await interroger(page, () => {
    S.fait['2026-12-28'] = { ...S.fait['2026-12-28'], [S.habitudes[0].id]: 1 };
    garder();
  });
  await rouvrir(page, '2026-12-29T09:00:00');
  await jour(page, '2026-12-28').click();
  const s = await donnees(page);
  await expect(page.locator('#journee .coche', { hasText: s.taches.find((x) => x.id === 'p1').t })).toContainText('· fait');
  await expect(page.locator('#journee .coche', { hasText: s.habitudes[0].t })).toContainText('routine · fait');
  await expect(page.locator('#journee')).toContainText('pas fait');
  await expect(page.locator('#journee [data-a="planifier"]')).toHaveCount(0);
});

test('le marcheur avance, et s’arrête si on veut moins d’animations', async ({ page }) => {
  /* les essais coupent les animations : ici, on les remet */
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await passerAccueil(page);
  const anime = () => page.locator('.jambe').first().evaluate((x) => getComputedStyle(x).animationName);
  expect(await anime()).toBe('cuisse');
  await expect(page.locator('.marcheur animate')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await anime()).toBe('none');
  await expect(page.locator('.marcheur animate')).toHaveCount(0);
});

test('« Mes rêves de l’année » est en haut des Objectifs, plus dans l’Accueil', async ({ page }) => {
  await passerAccueil(page);
  await expect(page.locator('#contenu [data-a="ecrire"]')).toHaveCount(0);
  await aller(page, 'objectifs');
  await toucher(page, 'ecrire');
  await expect(page.locator('h1')).toHaveText('Mes rêves de l’année');
});
