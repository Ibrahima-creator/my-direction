/* Ce que fait déjà l'application, écrit avant de ranger le code : ces parcours doivent toujours marcher. */
import { test, expect, toucher, valider, donnees, interroger, passerAccueil, aller, rouvrir, LUNDI } from './outils.mjs';

test('première visite : cinq questions, puis la journée est prête', async ({ page }) => {
  await page.fill('#arr', 'Test');
  await toucher(page, 'arrPlus');
  await toucher(page, 'arrProfil', 'etudes');
  await toucher(page, 'arrPlus');
  await toucher(page, 'arrEvo', 'phy');
  await toucher(page, 'arrPlus');
  await toucher(page, 'arrPlus');
  await page.fill('#arrT0', 'Rendre mon devoir');
  await page.fill('#arrT1', '<img src=x onerror=alert(1)>');
  await toucher(page, 'arrPlus');
  await expect(page.locator('#journee')).toContainText('Rendre mon devoir');
  /* un texte qui ressemble à du code reste un texte */
  await expect(page.locator('#contenu img')).toHaveCount(0);
  const s = await donnees(page);
  expect(s.nom).toBe('Test');
  /* elle a écrit ses tâches : aucun objectif, projet ni tâche d'exemple */
  expect([s.buts, s.projets, s.taches.length]).toEqual([[], [], 2]);
  /* Objectifs s'ouvre bien juste après l'accueil de départ */
  await aller(page, 'objectifs');
  await expect(page.locator('#duree')).toContainText('Cette année');
});

test('première visite sans rien écrire : des exemples, et Objectifs s’ouvre', async ({ page }) => {
  await toucher(page, 'arrPlus');
  await toucher(page, 'arrProfil', 'etudes');
  await toucher(page, 'arrPlus');
  await toucher(page, 'arrEvo', 'phy');
  await toucher(page, 'arrPlus');
  await toucher(page, 'arrPlus');
  await toucher(page, 'arrPlus');
  expect((await donnees(page)).buts.length).toBeGreaterThan(0);
  await aller(page, 'objectifs');
  await expect(page.locator('#duree')).toContainText('Réussir mon année');
});

test('tous les écrans s’ouvrent, sans déborder en largeur', async ({ page }) => {
  await passerAccueil(page);
  for (const h of ['accueil', 'objectifs', 'projets', 'apprendre', 'assistant', 'semaine', 'progression', 'ecrire', 'conseils', 'videos']) {
    await aller(page, h);
    await expect(page.locator('#contenu h1').first(), h).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), h).toBeLessThanOrEqual(0);
  }
});

test('une tâche cochée ne revient pas le lendemain et ne sonne plus', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'fait', 'p1');
  expect(await interroger(page, () => agendaRappels().some((x) => x.id === 'p1'))).toBe(false);
  await rouvrir(page, '2026-12-29T09:00:00');
  const s = await donnees(page);
  expect(s.taches.find((x) => x.id === 'p1')).toMatchObject({ statut: 'faite', le: '2026-12-28' });
  await expect(page.locator('#contenu')).not.toContainText('Rédiger la partie 2');
});

test('le bilan du soir pose l’essentiel de demain', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'bilan');
  await page.fill('#t', 'Leçon du jour');
  await page.fill('#d', 'Appeler Paul');
  await valider(page);
  await rouvrir(page, '2026-12-29T09:00:00');
  /* la tâche choisie la veille porte la marque « La plus importante » */
  await expect(page.locator('button', { has: page.locator('.premiere') })).toContainText('Appeler Paul');
  expect((await donnees(page)).bilans).toEqual([{ d: '2026-12-28', t: 'Leçon du jour' }]);
  /* et le minuteur marche sur cette tâche planifiée */
  await toucher(page, 'ouvrirTache', (await donnees(page)).taches.at(-1).id);
  await toucher(page, 'lancerLigne');
  await expect(page.locator('#minuteur')).toContainText('Appeler Paul');
  await toucher(page, 'finir');
  expect(await interroger(page, () => estFait(S.taches.at(-1).id))).toBe(true);
});

test('créer un projet, avancer d’une étape, puis le supprimer', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'projets');
  await toucher(page, 'nouveauProjet');
  await page.fill('#t', 'Site');
  await page.fill('#j', 'Étape 1\nÉtape 2');
  await valider(page);
  const { id } = (await donnees(page)).projets.at(-1);
  await toucher(page, 'ouvrirProjet', id);
  await toucher(page, 'jalon', id + '.0');
  expect((await donnees(page)).projets.at(-1).jalons).toEqual([['Étape 1', 1], ['Étape 2', 0]]);
  await toucher(page, 'fermer');
  await toucher(page, 'supprimer', 'projet.' + id);
  await toucher(page, 'supprimerOui');
  expect((await donnees(page)).projets.some((x) => x.id === id)).toBe(false);
});

test('écrire mes tâches : chaque idée est rangée quelque part', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'ecrire');
  await page.fill('#tx', 'Lire chaque jour\nAvoir une maison\nFinir le rapport');
  for (let i = 0; i < 5; i++) await toucher(page, 'pasPlus');
  const s = await donnees(page);
  expect(s.habitudes.some((x) => x.t === 'Lire chaque jour')).toBe(true);
  expect(s.buts.filter((x) => /maison|rapport/.test(x.t)).map((x) => x.h)).toEqual(['long', 'mois']);
  expect(s.brouillon).toBeNull();
});

test('le graphique de la semaine ne montre que de vraies données', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'fait', 'p1');
  const s = await donnees(page);
  expect(Object.keys(s.historique)).toEqual([LUNDI.slice(0, 10)]);
  expect(s.historique['2026-12-28'][0]).toBe(1);
  await aller(page, 'progression');
  await expect(page.locator('.bat')).toBeVisible();
});

test('la recherche retrouve une tâche sans les accents', async ({ page }) => {
  await passerAccueil(page);
  await toucher(page, 'chercher');
  await page.fill('#q', 'memoire');
  await expect(page.locator('#res button').first()).toContainText(/mémoire/i);
});

test('les données d’une ancienne version sont encore lues', async ({ page }) => {
  await interroger(page, () => {
    const s = DEPART();
    for (const k of ['historique', 'chaines', 'taches', 'version']) delete s[k];
    s.plusTard = [];
    s.priorites = [{ id: 'p2', t: 'Préparer mon exposé', e: 'men', min: 45, i: 4, u: 4, f: 3 }];
    localStorage.setItem('my-direction-maquette', JSON.stringify({ ...s, accueilli: 1, nom: 'Ancien', fait: { '2026-12-27': { p2: 1 } } }));
  });
  await page.goto('/?ancien');
  const s = await donnees(page);
  expect(s.nom).toBe('Ancien');
  expect(s.taches.find((x) => x.id === 'p2')).toMatchObject({ statut: 'faite', le: '2026-12-27' });
});

test('glisser vers la droite recule d’une étape, puis quitte l’écran', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  const glisser = () =>
    page.evaluate(() => {
      const cible = document.querySelector('#contenu h1');
      const doigt = (type, x) => {
        const t = new Touch({ identifier: 1, target: cible, clientX: x, clientY: 200 });
        cible.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [t], changedTouches: [t] }));
      };
      doigt('touchstart', 40);
      doigt('touchmove', 200);
      doigt('touchend', 200);
    });
  /* l'accueil de départ : de la question 2 à la question 1, et pas plus loin */
  await toucher(page, 'arrPlus');
  await expect(page.locator('#arr')).toHaveCount(0);
  await glisser();
  await expect(page.locator('#arr')).toBeVisible();
  await glisser();
  await expect(page.locator('#arr')).toBeVisible();
  await passerAccueil(page);
  /* « Écrire mes tâches » : de l'étape 2 à l'étape 1, puis l'écran d'avant */
  await aller(page, 'ecrire');
  await page.fill('#tx', 'Lire chaque jour');
  await toucher(page, 'pasPlus');
  await expect(page.locator('#tx')).toHaveCount(0);
  await glisser();
  await expect(page.locator('#tx')).toBeVisible();
  await glisser();
  await expect(page.locator('#journee')).toBeVisible();
  /* une fenêtre ouverte se ferme d'abord */
  await toucher(page, 'profil');
  await glisser();
  await expect(page.locator('#feuille')).toBeHidden();
});
