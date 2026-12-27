/* =====================================================================
   ECRAN.JS : le bloc « Mes données » et l’écran de secours
   ===================================================================== */
import { jolieDate } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { CLE, tiroir } from '../../noyau/donnees.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { tete } from '../../composants/boutons.js';

Object.assign(ECRANS, {
  /* SECOURS : les données rangées sont illisibles. On n'efface rien, la personne choisit. */
  secours: () =>
    tete('Tes données n’ont pas pu être lues') +
    `<section class="carte donnees"><p>Rien n’est effacé. Choisis comment continuer.</p>${tiroir(CLE_AUTO) ? choixDonnees('revenirAuto', 'gauche', 'Revenir à la copie automatique', 'Faite avant le dernier grand changement') : ''}${choixDonnees('importer', 'importer', 'Importer une copie', 'Le fichier que tu as exporté')}${choixDonnees('exporterAbime', 'exporter', 'Enregistrer les données illisibles', 'Pour essayer de les réparer plus tard')}<button class="lien" data-a="effacer">Repartir des exemples</button></section>`,
});

/* ---------- MES DONNÉES ----------
   Le fichier est fabriqué et vérifié par copie.js. Ici : le bouton, le choix du fichier et la confirmation. */
/* Le tiroir de la copie automatique, faite juste avant un grand changement. Une seule est gardée. */
export const CLE_AUTO = CLE + '-copie';
export const derniereCopie = () => 'Dernière copie : ' + (S.exporteLe ? jolieDate(S.exporteLe) : 'aucune');
/* Le bloc « Mes données » du profil. */
export const blocDonnees = () =>
  `<section class="donnees"><b>Mes données</b><p class="p">Elles restent sur cet appareil.${S.ferme ? ' Seules les heures de tes rappels sont envoyées.' : ''}</p>${choixDonnees('exporter', 'exporter', 'Exporter une copie', `<span id="exporteLe">${derniereCopie()}</span>`)}${choixDonnees('importer', 'importer', 'Importer une copie', 'Remplace ce qui est sur cet appareil')}${tiroir(CLE_AUTO) ? choixDonnees('revenirAuto', 'gauche', 'Revenir à la copie automatique', 'Faite avant le dernier grand changement') : ''}<p class="p">Le fichier contient tes objectifs et tes bilans en clair. Garde-le dans un endroit sûr.</p></section>`;
const choixDonnees = (a, icone, titre, aide) =>
  `<button type="button" class="verre choix" data-a="${a}"><span class="pic">${ic(icone)}</span><span>${titre}<small>${aide}</small></span></button>`;
