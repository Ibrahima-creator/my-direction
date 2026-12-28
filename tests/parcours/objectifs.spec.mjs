/* Faire avancer un objectif, l'envoyer dans sa journée, le mettre en pause, le supprimer. */
import { test, expect, toucher, valider, donnees, passerAccueil, aller, rouvrir } from './outils.mjs';

/* Créer « Apprendre le Coran », 1000 versets sur l'année, et ouvrir sa fiche. */
const creer = async (page) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  await toucher(page, 'nouveauBut', 'long');
  await page.fill('#t', 'Apprendre le Coran');
  await page.selectOption('#evo', 'spi');
  await page.fill('#combien', '1000 versets');
  await valider(page);
  const { id } = (await donnees(page)).buts.find((x) => x.t === 'Apprendre le Coran');
  await toucher(page, 'ouvrirBut', id);
  return id;
};
const but = async (page, id) => (await donnees(page)).buts.find((x) => x.id === id);

test('noter son avancée fait bouger la semaine, le mois et l’année, et survit à la fermeture', async ({ page }) => {
  const id = await creer(page);
  await expect(page.locator('.avancee')).toContainText('0 sur 1000 versets');
  await toucher(page, 'noterAvancee', id);
  await page.fill('#n', '20');
  await valider(page);
  await expect(page.locator('#message')).toContainText('20 sur 1000 versets');
  await rouvrir(page, '2026-12-28T10:00:00');
  expect((await but(page, id)).fait).toBe(20);
  expect(await but(page, id + '-semaine')).toMatchObject({ fait: 20, ok: 1 });
  expect((await but(page, id + '-mois')).fait).toBe(20);
  /* la semaine est atteinte : l'étape suivante est déjà remplie, et ne crée pas d'autres étapes */
  await toucher(page, 'ouvrirBut', id);
  await toucher(page, 'nouveauBut', 'semaine.' + id);
  await expect(page.locator('#combien')).toHaveValue('20 versets');
  const avant = (await donnees(page)).buts.length;
  await valider(page);
  expect((await donnees(page)).buts).toHaveLength(avant + 1);
  /* corriger le nombre dans Modifier */
  await toucher(page, 'ouvrirBut', id);
  await toucher(page, 'modifierBut', id);
  await page.fill('#fait', '15');
  await valider(page);
  expect(await but(page, id)).toMatchObject({ fait: 15, nb: 1000, u: 'versets' });
});

test('« Ajouter à ma journée » crée une vraie tâche reliée, jamais en double', async ({ page }) => {
  const id = await creer(page);
  const placer = async (jour) => {
    await toucher(page, 'placerBut', id);
    await expect(page.locator('#feuille')).toContainText('3 versets');
    await page.selectOption('#quand', jour);
    await valider(page);
  };
  await placer('auj');
  const liees = async () => (await donnees(page)).taches.filter((x) => x.but === id);
  expect(await liees()).toMatchObject([{ t: '3 versets', e: 'spi', jour: '2026-12-28', statut: 'afaire' }]);
  /* la fiche de l'objectif la montre ; la redemander pour demain la déplace */
  await toucher(page, 'ouvrirBut', id);
  await expect(page.locator('.ech li').first()).toContainText('3 versets');
  await placer('demain');
  expect(await liees()).toMatchObject([{ jour: '2026-12-29' }]);
  await toucher(page, 'ouvrirBut', id);
  await placer('auj');
  await aller(page, 'accueil');
  await expect(page.locator('#journee')).toContainText('3 versets');
  /* depuis la tâche, on note son avancée */
  const [{ id: tache }] = await liees();
  await toucher(page, 'ouvrirTache', tache);
  await expect(page.locator('#feuille')).toContainText('Pour : Apprendre le Coran');
  await toucher(page, 'noterAvancee', id);
  await page.fill('#n', '3');
  await valider(page);
  expect((await but(page, id)).fait).toBe(3);
});

test('choisir une étape précise à envoyer dans sa journée', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  await toucher(page, 'ouvrirBut', 'g1');
  await toucher(page, 'placerBut', 'g1');
  const choix = page.locator('#quoi option');
  expect(await choix.count()).toBeGreaterThan(1);
  const [etape, titre] = [await choix.last().getAttribute('value'), await choix.last().textContent()];
  await page.selectOption('#quoi', etape);
  await valider(page);
  expect((await donnees(page)).taches.at(-1)).toMatchObject({ t: titre, but: etape, jour: '2026-12-28' });
});

test('mettre en pause, puis reprendre : rien n’est perdu', async ({ page }) => {
  const id = await creer(page);
  await toucher(page, 'placerBut', id);
  await valider(page);
  const avant = await donnees(page);
  await toucher(page, 'ouvrirBut', id);
  await toucher(page, 'pauseBut', id);
  const pause = page.locator('.carte', { has: page.getByRole('heading', { name: 'En pause', exact: true }) });
  await expect(pause).toContainText('Apprendre le Coran');
  await expect(page.locator('#duree')).not.toContainText('Apprendre le Coran');
  await toucher(page, 'vueButs', 'trois');
  await expect(page.locator('#duree')).not.toContainText('250 versets');
  await toucher(page, 'vueButs', 'long');
  expect((await donnees(page)).taches).toEqual(avant.taches);
  await pause.locator('button').first().click();
  await expect(page.locator('#feuille [data-a="placerBut"]')).toHaveCount(0);
  await toucher(page, 'pauseBut', id);
  await expect(pause).toHaveCount(0);
  expect((await donnees(page)).buts).toEqual(avant.buts);
});

test('supprimer un objectif garde les tâches reliées', async ({ page }) => {
  const id = await creer(page);
  await toucher(page, 'placerBut', id);
  await valider(page);
  await toucher(page, 'ouvrirBut', id);
  await toucher(page, 'supprimer', 'but.' + id);
  await expect(page.locator('#feuille')).toContainText('Mettre en pause');
  await toucher(page, 'supprimerOui');
  const s = await donnees(page);
  expect(s.buts.some((x) => x.id.startsWith(id))).toBe(false);
  expect(s.taches.find((x) => x.t === '3 versets')).toMatchObject({ but: '', statut: 'afaire' });
});

test('un nombre mal écrit est signalé avant d’enregistrer', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  await toucher(page, 'vueButs', 'mois');
  await toucher(page, 'nouveauBut', 'mois');
  await page.fill('#t', 'Lire');
  await page.fill('#combien', 'beaucoup');
  await valider(page);
  await expect(page.locator('#combien:invalid')).toHaveCount(1);
  await page.fill('#combien', '10 000 pas');
  await valider(page);
  expect((await donnees(page)).buts.find((x) => x.t === 'Lire')).toMatchObject({ nb: 10000, u: 'pas' });
});

test('cocher la part du jour fait avancer l’objectif, et la décocher l’enlève', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  await toucher(page, 'nouveauBut', 'long');
  await page.fill('#t', 'Apprendre 1000 versets');
  await page.fill('#combien', '1000 versets');
  await valider(page);
  const id = (await donnees(page)).buts.find((g) => g.nb === 1000).id;
  await toucher(page, 'ouvrirBut', id);
  await toucher(page, 'placerBut', id);
  await valider(page);
  const x = (await donnees(page)).taches.at(-1);
  const fait = async () => (await donnees(page)).buts.find((g) => g.id === id).fait;
  await aller(page, 'accueil');
  await toucher(page, 'fait', x.id);
  await expect(page.locator('#message')).toContainText('3 sur 1000 versets');
  expect(await fait()).toBe(3);
  await toucher(page, 'fait', x.id);
  expect(await fait()).toBe(0);
});
