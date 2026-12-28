/* Les projets, comme une vraie personne : créer, régler les phases, envoyer une étape dans sa journée, cocher, supprimer. */
import { aller, CLE, donnees, expect, interroger, passerAccueil, test, toucher, valider } from './outils.mjs';

const feuille = (page) => page.locator('#feuille');
const creer = async (page, nom, date) => {
  await aller(page, 'projets');
  await toucher(page, 'nouveauProjet');
  await page.fill('#t', nom);
  if (date) await page.fill('#date', date);
  await valider(page);
};
const ecrireEtapes = async (page, texte) => {
  /* dans la fiche : le bloc derrière peut avoir le même bouton */
  await feuille(page).locator('[data-a="nouvelleEtape"]').click();
  await page.fill('#lignes', texte);
  await valider(page);
};
const projet = async (page) => (await donnees(page)).projets.at(-1);
const etape = async (page, t) => (await donnees(page)).taches.filter((x) => x.t === t);

test('un projet d’un mois reçoit quatre phases, et tout se modifie', async ({ page }) => {
  await passerAccueil(page);
  await creer(page, 'Site');
  await expect(feuille(page).locator('fieldset')).toHaveCount(4);
  await page.fill('#t1', 'Dessiner');
  await toucher(page, 'phaseMoins', '2');
  await toucher(page, 'phasePlus');
  await page.fill('#t3', 'Fêter');
  /* une date mal placée est expliquée, et rien n'est rangé */
  const juste = await page.inputValue('#f1');
  await page.fill('#f1', '2026-12-29');
  await valider(page);
  await expect(page.locator('#erreurPhases')).toContainText('finit avant');
  await page.fill('#f1', juste);
  await valider(page);
  expect((await projet(page)).phases.map((x) => x.t)).toEqual(['Préparer', 'Dessiner', 'Terminer', 'Fêter']);
  await ecrireEtapes(page, 'Étape 1\nÉtape 2');
  await expect(feuille(page).locator('details[open]')).toHaveCount(1);
  /* le nom, la fin et l'objectif : ses étapes suivent l'objectif */
  await toucher(page, 'modifierProjet');
  await page.fill('#t', 'Mon site');
  await page.selectOption('#but', 'g2');
  await valider(page);
  await expect(feuille(page)).toContainText('Mon site');
  await expect(feuille(page)).toContainText('Avoir ma voiture');
  expect((await etape(page, 'Étape 1'))[0].but).toBe('g2');
  /* une étape change de phase dans sa propre fiche */
  await feuille(page).getByText('Étape 2').click();
  await toucher(page, 'modifierTache');
  await page.selectOption('#phase', { label: 'Dessiner' });
  await valider(page);
  const p = await projet(page);
  expect((await etape(page, 'Étape 2'))[0].phase).toBe(p.phases[1].id);
});

test('une étape envoyée dans la journée est la même tâche partout', async ({ page }) => {
  await passerAccueil(page);
  await creer(page, 'Site');
  await valider(page);
  await ecrireEtapes(page, 'Acheter le nom\nChoisir les photos');
  await toucher(page, 'fermer');
  const [x] = await etape(page, 'Acheter le nom');
  await toucher(page, 'placerEtape', x.id);
  await valider(page);
  expect(await etape(page, 'Acheter le nom')).toHaveLength(1);
  await expect(page.locator('#contenu')).toContainText('Prochaine étape · Aujourd’hui');
  /* l'Accueil et le calendrier la montrent, une seule fois */
  await aller(page, 'accueil');
  await expect(page.locator('#journee').getByText('Acheter le nom')).toHaveCount(1);
  await aller(page, 'objectifs');
  await toucher(page, 'vueButs', 'mois');
  await toucher(page, 'calJour', '2026-12-28');
  await expect(feuille(page).getByText('Acheter le nom')).toHaveCount(1);
  await expect(feuille(page)).not.toContainText('Choisir les photos');
  await toucher(page, 'fermer');
  /* cochée dans l'Accueil : cochée dans le projet */
  await aller(page, 'accueil');
  await toucher(page, 'fait', x.id);
  await aller(page, 'projets');
  const { id } = await projet(page);
  await toucher(page, 'ouvrirProjet', id);
  await expect(feuille(page).locator(`[data-a="etapeProjet"][data-id="${x.id}"]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(feuille(page)).toContainText('13 %');
  /* décochée dans le projet : décochée dans l'Accueil */
  await toucher(page, 'etapeProjet', x.id);
  await toucher(page, 'fermer');
  await aller(page, 'accueil');
  await expect(page.locator(`#journee [data-a="fait"][data-id="${x.id}"]`)).toHaveAttribute('aria-pressed', 'false');
  /* l'étape sans jour n'est pas dans « Plus tard » */
  await aller(page, 'progression');
  await expect(page.locator('#contenu')).not.toContainText('Choisir les photos');
});

test('phase finie : elle se replie et la suivante s’ouvre', async ({ page }) => {
  await passerAccueil(page);
  await creer(page, 'Site');
  await valider(page);
  await ecrireEtapes(page, 'Seule étape');
  await toucher(page, 'etapeProjet');
  await expect(feuille(page).locator('details[open] summary')).toContainText('Réaliser');
  await expect(feuille(page).locator('details').first()).toContainText('Terminée');
});

test('un projet court n’a pas de phases ; le supprimer garde ce qui est fait', async ({ page }) => {
  await passerAccueil(page);
  await creer(page, 'Exposé', '2027-01-04');
  await expect(feuille(page)).toContainText('Pas encore d’étape');
  await ecrireEtapes(page, 'Lire le texte\nFaire le plan');
  await expect(feuille(page).locator('details')).toHaveCount(0);
  const { id } = await projet(page);
  await toucher(page, 'etapeProjet', (await etape(page, 'Lire le texte'))[0].id);
  await expect(feuille(page)).toContainText('50 %');
  await toucher(page, 'modifierProjet', id);
  await toucher(page, 'supprimer', 'projet.' + id);
  await toucher(page, 'supprimerOui');
  expect((await donnees(page)).projets.some((x) => x.id === id)).toBe(false);
  expect(await etape(page, 'Faire le plan')).toHaveLength(0);
  await aller(page, 'progression');
  await expect(page.locator('#contenu')).toContainText('Lire le texte');
});

test('les projets de la version en ligne sont retrouvés, avec une copie d’avant', async ({ page }) => {
  await passerAccueil(page);
  await interroger(
    page,
    (cle) => {
      const s = { ...DEPART(), version: 2, accueilli: 1, taches: [], projets: [{ id: 'a', t: 'Mon mémoire', d: 'Le rendre.', ic: 'plume', etat: 'En cours', date: '2027-02-26', but: 'g1', jalons: [['Écrire le plan', 1], ['Rédiger', 0]] }] };
      localStorage.setItem(cle, JSON.stringify(s));
    },
    CLE,
  );
  await page.reload();
  await aller(page, 'projets');
  await expect(page.locator('#contenu')).toContainText('1 sur 2 étapes');
  await expect(page.locator('#contenu')).toContainText('Rédiger');
  const copie = JSON.parse(await page.evaluate((c) => localStorage.getItem(c + '-copie'), CLE));
  expect(copie.donnees.projets[0].jalons).toEqual([['Écrire le plan', 1], ['Rédiger', 0]]);
  /* l'étape faite n'apparaît pas dans la journée d'aujourd'hui, et sa date inconnue n'est pas inventée */
  await aller(page, 'accueil');
  await expect(page.locator('#journee')).not.toContainText('Écrire le plan');
  await aller(page, 'progression');
  await expect(page.locator('#contenu')).not.toContainText('Invalid');
  /* un projet sans phases peut en recevoir, à la main */
  await aller(page, 'projets');
  await toucher(page, 'ouvrirProjet', 'a');
  await toucher(page, 'modifierProjet', 'a');
  await toucher(page, 'modifierPhases', 'a');
  await valider(page);
  await expect(feuille(page).locator('details')).toHaveCount(4);
  await expect(feuille(page).locator('details[open]')).toContainText('Rédiger');
  await toucher(page, 'fermer');
  await toucher(page, 'profil');
  await toucher(page, 'revenirAuto');
  await expect(feuille(page)).toContainText('2 étapes de projet');
});
