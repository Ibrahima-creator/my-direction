/* Le filet de sécurité : exporter, tout effacer, importer, et ne jamais perdre des données en silence. */
import { readFile } from 'node:fs/promises';
import { test, expect, toucher, valider, donnees, interroger, passerAccueil, aller, rouvrir, CLE } from './outils.mjs';

const exporter = async (page) => {
  await toucher(page, 'profil');
  const [fichier] = await Promise.all([page.waitForEvent('download'), toucher(page, 'exporter')]);
  return { nom: fichier.suggestedFilename(), texte: await readFile(await fichier.path(), 'utf8') };
};
const choisir = async (page, texte) => {
  const [choix] = await Promise.all([page.waitForEvent('filechooser'), toucher(page, 'importer')]);
  await choix.setFiles({ name: 'copie.json', mimeType: 'application/json', buffer: Buffer.from(texte) });
};
/* Ce qui appartient à la personne, sans les réglages de l'appareil. */
const siennes = ({ rappels, ferme, avertis, exporteLe, ...reste }) => reste;

/* Une vie bien remplie : un peu de tout, pour qu'aucun tiroir n'échappe à la copie. */
const remplir = async (page) => {
  await passerAccueil(page);
  await toucher(page, 'fait', 'p1');
  await toucher(page, 'bilan');
  await page.fill('#t', 'Une leçon « importante » & utile');
  await page.fill('#d', 'Appeler Paul');
  await valider(page);
  await rouvrir(page, '2026-12-29T09:00:00');
  await interroger(page, () => {
    ACTIONS.essayer(ARTICLES[0].id);
    ajouterTache({ t: 'Avec une date', e: 'emo', min: 25, jour: auj(), date: '2027-01-02', note: 'Une petite description' });
    ajouterTache({ id: 'jx', t: 'Reliée', note: 'Page 12', e: 'spi', min: 15, jour: auj(), but: 'g1' });
    deplacer(trouverTache('p2'), auj());
    annuler(trouverTache('p3'));
    ajouterTache({ t: 'Un jour' });
    S.buts.push({ id: 'bx', h: 'six', e: 'spi', t: '500 versets', but: 'g1', date: '2027-06-01', nb: 500, u: 'versets' });
    alleger('leger');
    S.chaines.push({ t: 'Ma chaîne', l: lienYoutube('youtube.com/@nom'), d: '' });
    S.decale = { jour: auj(), heures: { p2: '12:00' } };
    ENVOIS.synthese({ t: 'Ma synthèse' });
    ENVOIS.ressource({ k: 'Note', t: 'Ma note' });
    S.brouillon = [deviner('Lire chaque jour')];
    S.texte = 'Lire chaque jour';
    S.theme = 'dark';
    parler('Où j’en suis ?', 'bilan');
    garder();
  });
  await aller(page, 'conseil-' + (await interroger(page, () => ARTICLES[0].id)));
  await aller(page, 'accueil');
};

test('exporter, tout effacer, importer : tout revient', async ({ page }) => {
  await remplir(page);
  const avant = siennes(await donnees(page));
  const { nom, texte } = await exporter(page);
  expect(nom).toBe('my-direction-2026-12-29.json');
  await expect(page.locator('#exporteLe')).toHaveText('Dernière copie : 29 décembre');

  await toucher(page, 'fermer');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/?neuf');
  await passerAccueil(page);
  expect(siennes(await donnees(page))).not.toEqual(avant);

  await toucher(page, 'profil');
  await choisir(page, texte);
  await expect(page.locator('#feuille')).toContainText('Remplacer par cette copie');
  await expect(page.locator('#feuille')).toContainText('1 bilan');
  await toucher(page, 'importerOui');
  await expect(page.locator('#feuille')).toBeHidden();
  expect(siennes(await donnees(page))).toEqual(avant);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  /* et c'est bien rangé : tout est encore là après avoir fermé */
  await page.reload();
  expect(siennes(await donnees(page))).toEqual(avant);
});

test('après un import, on peut revenir à la copie automatique', async ({ page }) => {
  await passerAccueil(page);
  const { texte } = await exporter(page);
  await toucher(page, 'fermer');
  await interroger(page, () => {
    ajouterTache({ t: 'Ajouté après la copie' });
    garder();
  });
  await toucher(page, 'profil');
  await choisir(page, texte);
  await toucher(page, 'importerOui');
  expect((await donnees(page)).taches.map((x) => x.t)).not.toContain('Ajouté après la copie');
  await toucher(page, 'profil');
  await toucher(page, 'revenirAuto');
  await toucher(page, 'importerOui');
  expect((await donnees(page)).taches.map((x) => x.t)).toContain('Ajouté après la copie');
});

test('revenir aux exemples garde d’abord une copie automatique', async ({ page }) => {
  await remplir(page);
  const avant = siennes(await donnees(page));
  await toucher(page, 'profil');
  await toucher(page, 'effacer');
  await toucher(page, 'effacerOui');
  expect((await donnees(page)).bilans).toEqual([]);
  await toucher(page, 'profil');
  await toucher(page, 'revenirAuto');
  await toucher(page, 'importerOui');
  expect(siennes(await donnees(page))).toEqual(avant);
});

test('un mauvais fichier est refusé et rien ne change', async ({ page }) => {
  await remplir(page);
  const avant = await donnees(page);
  const { texte } = await exporter(page);
  for (const mauvais of ['', 'bonjour', '{"a":1}', texte.slice(0, 900), texte.replace('"id": "p2"', '"id": "x\\"><img src=x onerror=alert(1)>"')]) {
    await choisir(page, mauvais);
    await expect(page.locator('#feuille')).toContainText('n’a pas pu être lue');
  }
  expect(siennes(await donnees(page))).toEqual(siennes(avant));
});

test('données illisibles : rien n’est effacé, et on peut importer sa copie', async ({ page }) => {
  await remplir(page);
  const avant = siennes(await donnees(page));
  const { texte } = await exporter(page);
  for (const abime of ['{"accueilli":1,"nom":"K', '{"accueilli":1,"priorites":null}', '"texte"']) {
    await page.evaluate(([c, t]) => localStorage.setItem(c, t), [CLE, abime]);
    await page.reload();
    await expect(page.locator('h1')).toHaveText('Tes données n’ont pas pu être lues');
    await aller(page, 'objectifs');
    await expect(page.locator('h1')).toHaveText('Tes données n’ont pas pu être lues');
    expect(await page.evaluate((c) => localStorage.getItem(c), CLE)).toBe(abime);
    await choisir(page, texte);
    await toucher(page, 'importerOui');
    expect(siennes(await donnees(page))).toEqual(avant);
    expect(await page.evaluate((c) => localStorage.getItem(c + '-abimee'), CLE)).toBe(abime);
  }
});

test('mémoire pleine : l’application le dit et propose d’exporter', async ({ page }) => {
  await passerAccueil(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('plein', 'QuotaExceededError');
    };
  });
  await toucher(page, 'fait', 'p1');
  await expect(page.getByRole('alert')).toContainText('n’est pas gardé');
  const [fichier] = await Promise.all([page.waitForEvent('download'), toucher(page, 'exporter')]);
  expect(JSON.parse(await readFile(await fichier.path(), 'utf8')).donnees.taches.find((x) => x.id === 'p1').statut).toBe('faite');
  /* sans copie automatique possible, on n'efface rien */
  await toucher(page, 'profil');
  await toucher(page, 'effacer');
  await toucher(page, 'effacerOui');
  await expect(page.locator('#message')).toContainText('Rien n’a changé');
});

test('sur téléphone, l’export passe par le menu de partage', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await passerAccueil(page);
  await page.evaluate(() => {
    navigator.canShare = () => true;
    navigator.share = async ({ files }) => {
      window.partage = files[0].name;
      if (window.annuler) throw new DOMException('fermé', 'AbortError');
    };
    window.annuler = true;
  });
  await toucher(page, 'profil');
  await toucher(page, 'exporter');
  await page.waitForFunction(() => window.partage);
  /* menu fermé sans choisir : aucune copie n'est annoncée */
  await expect(page.locator('#exporteLe')).toHaveText('Dernière copie : aucune');
  await page.evaluate(() => (window.annuler = false));
  await toucher(page, 'exporter');
  await expect(page.locator('#exporteLe')).toHaveText('Dernière copie : 28 décembre');
});
