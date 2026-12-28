/* Une seule sorte de tâche : ajouter, reporter, annuler, reprendre, et retrouver ses données d'avant. */
import { test, expect, toucher, valider, donnees, interroger, passerAccueil, aller, rouvrir, CLE } from './outils.mjs';

const tache = async (page, titre) => (await donnees(page)).taches.find((x) => x.t === titre);
const ajouter = async (page, titre, quand = 'auj') => {
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', titre);
  await page.selectOption('#quand', quand);
  await valider(page);
};
const largeur = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('ajouter pour aujourd’hui, demain, un autre jour ou plus tard : seul le titre est obligatoire', async ({ page }) => {
  await passerAccueil(page);
  for (const n of [1, 2, 3]) await ajouter(page, 'Tâche ' + n);
  await ajouter(page, 'Pour demain', 'demain');
  await ajouter(page, 'Un jour peut-être', 'tard');
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', 'À une date');
  await expect(page.locator('#jour')).toBeHidden();
  await page.selectOption('#quand', 'date');
  await page.fill('#jour', '2027-01-04');
  await valider(page);
  for (const t of ['Rédiger la partie 2', 'Tâche 1', 'Tâche 2', 'Tâche 3']) await expect(page.locator('#journee')).toContainText(t);
  await expect(page.locator('#journee')).not.toContainText('Pour demain');
  expect([(await tache(page, 'Pour demain')).jour, (await tache(page, 'Un jour peut-être')).jour, (await tache(page, 'À une date')).jour]).toEqual(['2026-12-29', '', '2027-01-04']);
  await aller(page, 'progression');
  await expect(page.locator('#contenu')).toContainText('Un jour peut-être');
  /* toucher un jour de la semaine ouvre sa fiche */
  await aller(page, 'objectifs');
  await toucher(page, 'vueButs', 'semaine');
  await toucher(page, 'calJour', '2026-12-29');
  await expect(page.locator('#dujour')).toContainText('Pour demain');
});

test('une tâche pas faite attend dans « À reprendre », puis garde son ancien jour', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'fait', 'p1');
  await rouvrir(page, '2026-12-29T09:00:00');
  await expect(page.locator('#reprendre')).toContainText('Préparer mon exposé');
  await expect(page.locator('#reprendre')).toContainText('Prévue hier');
  await expect(page.locator('#reprendre')).not.toContainText('Rédiger la partie 2');
  await expect(page.locator('#journee')).not.toContainText('Préparer mon exposé');
  expect(await largeur(page)).toBeLessThanOrEqual(0);
  /* sans choix, elle attend encore le lendemain */
  await rouvrir(page, '2026-12-30T09:00:00');
  await expect(page.locator('#reprendre')).toContainText('Prévue le 28 décembre');
  await toucher(page, 'reporter', 'p2');
  await toucher(page, 'deplacer', 'demain.p2');
  await toucher(page, 'toutReprendre');
  await expect(page.locator('#reprendre')).toHaveCount(0);
  const s = await donnees(page);
  expect(s.taches.find((x) => x.id === 'p2')).toMatchObject({ jour: '2026-12-31', reports: ['2026-12-28'], but: 'g1', min: 45 });
  expect(s.taches.find((x) => x.id === 'p3')).toMatchObject({ jour: '2026-12-30', reports: ['2026-12-28'] });
  expect(s.taches.filter((x) => x.t === 'Préparer mon exposé')).toHaveLength(1);
  await expect(page.locator('#journee')).toContainText('Prévue au départ le 28 décembre');
});

test('reporter depuis la fiche, vers un autre jour et vers plus tard', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'ouvrirTache', 'p2');
  await toucher(page, 'reporter', 'p2');
  await toucher(page, 'autreJour', 'p2');
  await page.fill('#jour', '2027-01-10');
  await valider(page);
  expect((await donnees(page)).taches.find((x) => x.id === 'p2')).toMatchObject({ jour: '2027-01-10', reports: ['2026-12-28'] });
  await toucher(page, 'ouvrirTache', 'p1');
  await toucher(page, 'reporter', 'p1');
  await toucher(page, 'deplacer', 'tard.p1');
  await aller(page, 'progression');
  await toucher(page, 'ouvrirTache', 'p1');
  /* la description et la durée sont toujours là */
  await expect(page.locator('#feuille')).toContainText('Écrire deux pages');
  await expect(page.locator('#feuille')).toContainText('1 h');
  await toucher(page, 'fermer');
  await toucher(page, 'reprendre', 'p1');
  expect((await donnees(page)).taches.find((x) => x.id === 'p1')).toMatchObject({ jour: '2026-12-28', min: 60, but: 'g1' });
});

test('après trois reports, on propose de réduire', async ({ page }) => {
  await passerAccueil(page);
  await interroger(page, () => {
    trouverTache('p2').reports = ['2026-12-20', '2026-12-22', '2026-12-24'];
    garder();
  });
  await toucher(page, 'ouvrirTache', 'p2');
  await toucher(page, 'reporter', 'p2');
  await expect(page.locator('#feuille')).toContainText('changé de jour 3 fois');
  await page.locator('#feuille [data-a="modifierTache"]').click();
  await page.selectOption('#m', '10');
  await valider(page);
  expect((await donnees(page)).taches.find((x) => x.id === 'p2')).toMatchObject({ min: 10, jour: '2026-12-28' });
});

test('annuler une tâche la garde dans Ma progression, et la recherche l’ouvre', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'ouvrirTache', 'p3');
  await toucher(page, 'annulerTache', 'p3');
  await expect(page.locator('#journee')).not.toContainText('Comparer trois voitures');
  await rouvrir(page, '2026-12-29T09:00:00');
  await expect(page.locator('#reprendre')).not.toContainText('Comparer trois voitures');
  await toucher(page, 'chercher');
  await page.fill('#q', 'voitures');
  await page.locator('#res button').first().click();
  await expect(page.locator('#feuille')).toContainText('annulée le 28 décembre');
  await toucher(page, 'fermer');
  await aller(page, 'progression');
  await expect(page.locator('#contenu')).toContainText('Annulée le 28 décembre');
  await toucher(page, 'reprendre', 'p3');
  await aller(page, 'accueil');
  await expect(page.locator('#journee')).toContainText('Comparer trois voitures');
});

/* Les données comme les rangeait la version en ligne avant ce lot. */
const ancienne = (page, changer = '') =>
  interroger(
    page,
    ([cle, code]) => {
      const { version, taches, ...s } = DEPART();
      Object.assign(s, {
        accueilli: 1,
        nom: 'Awa',
        priorites: [{ id: 'p1', t: 'Ma priorité', note: 'Ma note', e: 'men', min: 45, date: '2027-01-05', but: 'g1', i: 5, u: 4, f: 3 }],
        planifies: [{ id: 'j1', t: 'Oubliée', e: 'phy', min: 20, jour: '2026-12-26' }],
        plusTard: ['Guitare'],
        datesPlusTard: {},
        terminees: [{ id: 'p9', t: 'Déjà finie', e: 'emo', min: 10, le: '2026-12-20' }],
        heures: { p1: '10:00' },
        /* un projet comme avant : des jalons [texte, fait], sans phases */
        projets: [{ id: 'a', t: 'Mémoire', d: '', ic: 'plume', etat: 'En cours', date: '2027-02-26', but: 'g1', jalons: [['Plan', 1], ['Rédiger', 0]] }],
      });
      new Function('s', code)(s);
      localStorage.setItem(cle, JSON.stringify(s));
      return JSON.stringify(s);
    },
    [CLE, changer],
  );

test('à la première ouverture, tout est retrouvé, avec une copie des données d’avant', async ({ page }) => {
  await passerAccueil(page);
  await ancienne(page);
  await page.reload();
  await expect(page.locator('#journee')).toContainText('Ma priorité');
  await expect(page.locator('#reprendre')).toContainText('Oubliée');
  const s = await donnees(page);
  expect(s.version).toBe(3);
  expect(s.heures.p1).toBe('10:00');
  expect(s.taches.filter((x) => !x.projet).map((x) => x.t)).toEqual(['Ma priorité', 'Oubliée', 'Guitare', 'Déjà finie']);
  const copie = JSON.parse(await page.evaluate((c) => localStorage.getItem(c + '-copie'), CLE));
  expect(copie.format).toBe(1);
  expect(copie.donnees.priorites[0].t).toBe('Ma priorité');
  /* et cette copie peut revenir */
  await toucher(page, 'fait', 'p1');
  await toucher(page, 'profil');
  await toucher(page, 'revenirAuto');
  await expect(page.locator('#feuille')).toContainText('4 tâches');
  await toucher(page, 'importerOui');
  expect((await tache(page, 'Ma priorité')).statut).toBe('afaire');
});

test('si la conversion est impossible, les données d’avant ne sont pas touchées', async ({ page }) => {
  await passerAccueil(page);
  const texte = await ancienne(page, 's.planifies = "abîmé"');
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Tes données n’ont pas pu être lues');
  expect(await page.evaluate((c) => localStorage.getItem(c), CLE)).toBe(texte);
});
