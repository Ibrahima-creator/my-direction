/* Les tâches d'abord sur l'Accueil, leur petite description, et les objectifs par durée, de l'année au jour. */
import { test, expect, toucher, valider, donnees, interroger, passerAccueil, aller, rouvrir } from './outils.mjs';

test('l’Accueil : la bannière avec le conseil, la semaine, la journée, puis « Besoin d’ajuster »', async ({ page }) => {
  await passerAccueil(page);
  await expect(page.locator('#contenu h2').nth(1)).toHaveText('Ma journée');
  const textes = await page.locator('#contenu .carte').allInnerTexts();
  expect(textes).toHaveLength(3);
  expect(textes[2]).toContain('Besoin d’ajuster');
  await expect(page.locator('.ciel')).toContainText('Le conseil du jour');
  await expect(page.locator('.ciel')).toContainText('à mon rythme');
  await expect(page.locator('#journee')).not.toContainText('à faire');
  await expect(page.locator('#contenu')).not.toContainText('Ma journée est plutôt');
});

test('toucher une tâche montre sa description, puis on la modifie', async ({ page }) => {
  await passerAccueil(page);
  for (const vue of ['ligne', 'liste']) {
    await toucher(page, 'vueJour', vue);
    await toucher(page, 'ouvrirTache', 'h2');
    await expect(page.locator('#feuille')).toContainText('The One Thing');
    await toucher(page, 'fermer');
  }
  /* un seul bouton pour ajouter ; on modifie en touchant la tâche */
  await expect(page.locator('#journee')).not.toContainText('Ajouter ou modifier');
  await toucher(page, 'ouvrirTache', 'h2');
  await toucher(page, 'modifierTache', 'h2');
  await page.fill('#note', '<b>Chapitre 5</b>');
  await page.fill('#m', '15');
  await page.fill('#h', '20:00');
  await valider(page);
  const s = await donnees(page);
  expect(s.habitudes.find((x) => x.id === 'h2')).toMatchObject({ note: '<b>Chapitre 5</b>', min: 15 });
  expect(s.heures.h2).toBe('20:00');
  await toucher(page, 'ouvrirTache', 'h2');
  await expect(page.locator('#feuille')).toContainText('<b>Chapitre 5</b>');
  /* une routine se commence aussi avec le minuteur */
  await toucher(page, 'lancerLigne', 'h2');
  await expect(page.locator('#minuteur')).toContainText('Lecture');
  await toucher(page, 'finir');
  expect(await interroger(page, () => estFait('h2'))).toBe(true);
});

test('changer l’heure et la date limite d’une tâche, puis la plus importante', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'ouvrirTache', 'p2');
  await toucher(page, 'essentiel', 'p2');
  await expect(page.locator('button', { has: page.locator('.premiere') })).toContainText('Préparer mon exposé');
  await toucher(page, 'ouvrirTache', 'p2');
  await toucher(page, 'modifierTache', 'p2');
  await page.fill('#h', '');
  await page.fill('#date', '2026-12-30');
  await valider(page);
  const s = await donnees(page);
  expect(s.heures.p2).toBeUndefined();
  expect(s.taches.find((x) => x.id === 'p2').date).toBe('2026-12-30');
});

test('une journée allégée redevient normale, tout de suite ou le lendemain', async ({ page }) => {
  await passerAccueil(page);
  const combien = () => page.locator('#journee [data-a="fait"]').count();
  await toucher(page, 'vueJour', 'liste');
  const tout = await combien();
  const alleger = async () => {
    await toucher(page, 'retard');
    await toucher(page, 'retardMode', 'leger');
    expect(await combien()).toBeLessThan(tout);
  };
  await alleger();
  await toucher(page, 'toutRevoir');
  expect(await combien()).toBe(tout);
  await alleger();
  await rouvrir(page, '2026-12-29T09:00:00');
  expect((await donnees(page)).mode).toBe('normal');
});

test('un objectif de 1000 versets est découpé jusqu’à aujourd’hui', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  await toucher(page, 'nouveauBut', 'long');
  await page.fill('#t', 'Mon grand objectif');
  await page.selectOption('#evo', 'spi');
  await page.fill('#combien', '1000 versets');
  await valider(page);
  const s = await donnees(page);
  const { id } = s.buts.find((x) => x.t === 'Mon grand objectif');
  expect(s.buts.filter((x) => x.but === id).map((x) => x.t)).toEqual(['20 versets', '84 versets', '250 versets', '500 versets']);
  await toucher(page, 'ouvrirBut', id);
  await expect(page.locator('#feuille')).toContainText('Environ 3 versets par jour');
  await toucher(page, 'etapeFaite', id + '-semaine');
  expect((await donnees(page)).buts.find((x) => x.id === id + '-semaine').ok).toBe(1);
  /* une tâche d'aujourd'hui, reliée à ce grand objectif */
  await toucher(page, 'planifier', 'but.' + id);
  await page.fill('#t', 'Trois versets');
  await valider(page);
  expect((await donnees(page)).taches.at(-1)).toMatchObject({ t: 'Trois versets', but: id, e: 'spi', jour: '2026-12-28' });
  /* modifier garde le reste, supprimer enlève aussi les étapes */
  await toucher(page, 'ouvrirBut', id);
  await toucher(page, 'modifierBut', id);
  await page.fill('#pourquoi', 'Pour mon cœur');
  await valider(page);
  await toucher(page, 'ouvrirBut', id);
  await expect(page.locator('#feuille')).toContainText('Pour mon cœur');
  await toucher(page, 'supprimer', 'but.' + id);
  await toucher(page, 'supprimerOui');
  expect((await donnees(page)).buts.some((x) => x.id === id || x.but === id)).toBe(false);
});

test('une durée touchée, une seule liste : de l’année au jour', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  expect(await page.locator('[data-a="vueButs"]').allInnerTexts()).toEqual(['Année', '6 mois', '3 mois', 'Mois', 'Semaine', 'Jour']);
  const bloc = page.locator('#duree');
  for (const [h, titre] of [['long', 'Cette année'], ['six', 'Dans 6 mois'], ['trois', 'Dans 3 mois'], ['mois', 'Ce mois-ci'], ['semaine', 'Cette semaine'], ['jour', 'Aujourd’hui']]) {
    /* la page s'ouvre sur l'année, sans rien toucher */
    if (h !== 'long') await toucher(page, 'vueButs', h);
    await expect(bloc.locator('h2')).toHaveText([titre]);
    /* le calendrier seulement pour le mois, les sept jours seulement pour la semaine */
    await expect(page.locator('.cal button')).toHaveCount({ mois: 31, semaine: 7 }[h] || 0);
  }
  await toucher(page, 'vueButs', 'mois');
  await expect(bloc).toContainText('Pour : Obtenir mon diplôme');
  await toucher(page, 'filtreEvo', 'phy');
  await expect(bloc.locator('.double')).toHaveCount(1);
  await toucher(page, 'filtreEvo', 'phy');
  expect(await bloc.locator('.double').count()).toBeGreaterThan(1);
});

test('le calendrier est sous les objectifs du mois, et un jour touché reçoit une tâche', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  await toucher(page, 'vueButs', 'mois');
  const haut = async (l) => (await l.boundingBox()).y;
  expect(await haut(page.locator('#duree'))).toBeLessThan(await haut(page.locator('.cal')));
  await toucher(page, 'calMois', '1');
  await toucher(page, 'calJour', '2027-01-06');
  await expect(page.locator('#dujour')).toContainText('6 janvier');
  await toucher(page, 'planifier', 'jour.2027-01-06');
  await page.fill('#t', 'Rendre le dossier');
  await valider(page);
  expect((await donnees(page)).taches.at(-1)).toMatchObject({ t: 'Rendre le dossier', jour: '2027-01-06' });
  await toucher(page, 'calAuj');
  await expect(page.locator('.mois')).toHaveText(/décembre 2026/i);
  /* la semaine montre ses dates et ses jours dans le même bloc */
  await toucher(page, 'vueButs', 'semaine');
  await expect(page.locator('#duree .cal [aria-current]')).toContainText('28');
  await toucher(page, 'nouveauBut', 'semaine');
  await page.fill('#t', 'Ranger mes papiers');
  await valider(page);
  await expect(page.locator('#duree')).toContainText('Ranger mes papiers');
});

test('lire 12 livres, 5 fois par semaine : la lecture se place dans les journées', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'objectifs');
  await toucher(page, 'nouveauBut', 'long');
  await page.fill('#t', 'Lire 12 livres');
  await page.fill('#combien', '12 livres');
  await page.selectOption('#fois', '5');
  await valider(page);
  const s = await donnees(page),
    { id } = s.buts.find((x) => x.t === 'Lire 12 livres');
  expect(s.buts.filter((x) => x.but === id).map((x) => x.t)).toEqual(['Lire 1 livre', 'Lire 3 livres', 'Lire 6 livres']);
  const r = s.habitudes.find((x) => x.but === id);
  expect(r).toMatchObject({ t: 'Lire des livres', e: 'men', j: '1111100' });
  const bloc = page.locator('#duree');
  await toucher(page, 'vueButs', 'mois');
  await expect(bloc).toContainText('Lire 1 livre');
  await expect(bloc).toContainText('Pour : Lire 12 livres');
  await toucher(page, 'vueButs', 'jour');
  await toucher(page, 'fait', r.id);
  await toucher(page, 'vueButs', 'semaine');
  await expect(bloc).toContainText('Lire des livres, 5 fois');
  await expect(bloc).toContainText('1 sur 5');
  await aller(page, 'accueil');
  await expect(page.locator('#journee')).toContainText('Lire des livres');
});
