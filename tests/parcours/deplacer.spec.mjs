/* Glisser une tâche dans « Ma journée », au doigt et à la souris. */
import { donnees, expect, passerAccueil, test, toucher } from './outils.mjs';

const ligne = (page, nom) => page.locator('#journee .temps li, #journee .double').filter({ hasText: nom });
/* Prendre une ligne et la poser juste sous une autre. */
const glisser = async (page, isMobile, nom, sous) => {
  await ligne(page, nom).evaluate((l) => scrollTo(0, l.getBoundingClientRect().top + scrollY - 160));
  const a = await ligne(page, nom).boundingBox(),
    b = await ligne(page, sous).boundingBox(),
    x = a.x + 180,
    y = a.y + a.height / 2,
    but = b.y + b.height / 2 + 12 - a.height / 2;
  if (!isMobile) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 20);
    await page.mouse.move(x, but, { steps: 5 });
    await expect(page.locator('#trait')).toBeVisible();
    return page.mouse.up();
  }
  const doigt = await page.context().newCDPSession(page),
    geste = (type, py) => doigt.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: py }] });
  await geste('touchStart', y);
  await page.clock.runFor(400);
  await geste('touchMove', y + 20);
  await geste('touchMove', but);
  await expect(page.locator('#trait')).toBeVisible();
  await geste('touchEnd');
};

test('par heure : la tâche prend l’heure qui suit sa nouvelle voisine', async ({ page, isMobile }) => {
  await passerAccueil(page);
  await toucher(page, 'vueJour', 'ligne');
  await glisser(page, isMobile, 'Rédiger la partie 2', 'Préparer mon exposé');
  await expect(page.locator('#message')).toContainText('10:45');
  expect((await donnees(page)).heures.p1).toBe('10:45');
  /* glisser n'ouvre pas la fiche, mais un simple toucher l'ouvre toujours */
  await expect(page.locator('#feuille')).toBeHidden();
  await page.clock.runFor(100);
  await toucher(page, 'ouvrirTache', 'p1');
  await expect(page.locator('#feuille')).toBeVisible();
});

test('en liste : une routine ne change d’heure qu’aujourd’hui', async ({ page, isMobile }) => {
  await passerAccueil(page);
  /* la liste simple s'ouvre en premier, sans montrer les heures */
  await expect(page.locator('#journee .double').first()).toContainText('Méditation');
  await expect(page.locator('#journee time')).toHaveCount(0);
  const avant = (await donnees(page)).heures.h3;
  await glisser(page, isMobile, 'Méditation', 'Rédiger la partie 2');
  const s = await donnees(page);
  expect(s.heures.h3).toBe(avant);
  expect(s.decale.heures.h3).toBe('09:00');
  await expect(page.locator('#journee .double').first()).toContainText('Rédiger');
});

test('faire défiler la page ne déplace rien', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await passerAccueil(page);
  const avant = (await donnees(page)).heures,
    b = await ligne(page, 'Préparer mon exposé').boundingBox(),
    doigt = await page.context().newCDPSession(page);
  await page.evaluate((y) => scrollTo(0, y - 400), b.y);
  await doigt.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 400 }] });
  for (const y of [370, 330, 280]) await doigt.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y }] });
  await page.clock.runFor(500);
  await expect(page.locator('.prise')).toHaveCount(0);
  await doigt.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect((await donnees(page)).heures).toEqual(avant);
});
