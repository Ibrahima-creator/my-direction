/* L'application ouverte dans deux onglets : aucun des deux ne doit effacer ce que l'autre vient de ranger. */
import { test, expect, toucher, valider, donnees, passerAccueil, aller, LUNDI, CLE } from './outils.mjs';

/* Un deuxième onglet, dans le même navigateur. */
const deuxieme = async (page) => {
  const autre = await page.context().newPage();
  const erreurs = [];
  autre.on('pageerror', (e) => erreurs.push(e.message));
  await autre.clock.install({ time: new Date(LUNDI) });
  await autre.goto('/#accueil');
  autre.erreurs = erreurs;
  return autre;
};
const planifier = async (page, titre) => {
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', titre);
  await valider(page);
};
const titres = async (page) => (await donnees(page)).taches.filter((x) => x.id[0] === 'j').map((x) => x.t);
/* Changer les données rangées sans prévenir l'onglet, comme s'il dormait à ce moment-là. */
const changerEnSilence = (page, changer) =>
  page.evaluate(([cle, code]) => {
    const s = JSON.parse(localStorage.getItem(cle));
    new Function('s', code)(s);
    localStorage.setItem(cle, JSON.stringify(s));
  }, [CLE, changer]);

test('ce que range un onglet apparaît dans l’autre, et rien n’est perdu', async ({ page }) => {
  await passerAccueil(page);
  const autre = await deuxieme(page);
  await planifier(page, 'Écrite dans le premier');
  await expect(autre.locator('#contenu')).toContainText('Écrite dans le premier');
  await planifier(autre, 'Écrite dans le second');
  await expect(page.locator('#contenu')).toContainText('Écrite dans le second');
  await toucher(page, 'fait', 'p1');
  const attendu = ['Écrite dans le premier', 'Écrite dans le second'];
  expect(await titres(page)).toEqual(attendu);
  await autre.reload();
  expect(await titres(autre)).toEqual(attendu);
  expect((await donnees(autre)).taches.find((x) => x.id === 'p1')).toMatchObject({ statut: 'faite', le: '2026-12-28' });
  expect(autre.erreurs).toEqual([]);
});

test('une fenêtre ouverte garde ce qu’on écrit, puis tout est rangé', async ({ page }) => {
  await passerAccueil(page);
  const autre = await deuxieme(page);
  await toucher(page, 'planifier', 'auj');
  await page.fill('#t', 'En train d’écrire');
  await planifier(autre, 'Pendant ce temps');
  await expect(page.locator('#t')).toHaveValue('En train d’écrire');
  await valider(page);
  expect(await titres(page)).toEqual(['Pendant ce temps', 'En train d’écrire']);
  await expect(page.locator('#contenu')).toContainText('Pendant ce temps');
});

test('un onglet qui dormait ne touche pas la mauvaise ligne', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'conseils');
  await toucher(page, 'vueLecture', 'livres');
  const avant = (await donnees(page)).apprendre.ressources;
  await toucher(page, 'supprimer', 'contenu.' + avant.findIndex((x) => x[0] === 'Livre'));
  await changerEnSilence(page, "s.apprendre.ressources.unshift(['Livre', 'Ajouté ailleurs'])");
  await toucher(page, 'supprimerOui');
  await expect(page.locator('#message')).toContainText('dans un autre onglet');
  await expect(page.locator('#feuille')).toBeHidden();
  expect((await donnees(page)).apprendre.ressources).toEqual([['Livre', 'Ajouté ailleurs'], ...avant]);
});

test('changer une tâche supprimée ailleurs : l’application prévient au lieu de planter', async ({ page }) => {
  await passerAccueil(page);
  await planifier(page, 'Bientôt supprimée');
  const { id } = (await donnees(page)).taches.at(-1);
  await aller(page, 'objectifs');
  await toucher(page, 'vueButs', 'jour');
  await toucher(page, 'ouvrirTache', id);
  await toucher(page, 'modifierTache', id);
  await changerEnSilence(page, 's.taches = []');
  await valider(page);
  await expect(page.locator('#message')).toContainText('dans un autre onglet');
  expect(await titres(page)).toEqual([]);
});

test('mes rêves de l’année dans un onglet ne ramène pas les anciennes données', async ({ page }) => {
  await passerAccueil(page);
  await aller(page, 'ecrire');
  await page.fill('#tx', 'Première idée');
  await changerEnSilence(page, "s.nom = 'Changé ailleurs'");
  await page.fill('#tx', 'Première idée\nDeuxième idée');
  expect(await donnees(page)).toMatchObject({ nom: 'Changé ailleurs', texte: 'Première idée\nDeuxième idée' });
});

test('le minuteur continue quand l’autre onglet change quelque chose', async ({ page }) => {
  await passerAccueil(page);
  const autre = await deuxieme(page);
  await toucher(page, 'ouvrirTache', 'p1');
  await toucher(page, 'lancerLigne', 'p1');
  await planifier(autre, 'Pendant ce temps');
  await toucher(page, 'finir');
  const s = await donnees(page);
  expect(s.taches.find((x) => x.id === 'p1').statut).toBe('faite');
  expect(s.taches.at(-1).t).toBe('Pendant ce temps');
});
