/* =====================================================================
   ACTIONS.JS : le profil, exporter, importer, tout remettre au départ
   ===================================================================== */
import { DEPART } from '../../contenu/depart.js';
import { $ } from '../../noyau/outils.js';
import { auj } from '../../noyau/dates.js';
import { remplacerDonnees, S, vue } from '../../noyau/etat.js';
import { abime, CLE, CLE_AUTO, garder, oublierAbime, tiroir } from '../../noyau/donnees.js';
import { ACTIONS, ENVOIS } from '../../noyau/registres.js';
import { remplacer } from '../../noyau/navigation.js';
import { appliquerTheme } from '../../noyau/affichage.js';
import { goutte } from '../../composants/boutons.js';
import { placerGouttes } from '../../composants/verre.js';
import { BFERMER, champ, dire, fermer, feuille, formulaire, ouvrir } from '../../composants/fenetres.js';
import { clavier } from '../../composants/clavier.js';
import { fabriquerCopie, lireCopie } from './copie.js';
import { blocDonnees, derniereCopie } from './ecran.js';

Object.assign(ACTIONS, {
  profil() {
    formulaire(
      'profil',
      'Mon profil',
      champ('n', 'Mon prénom', S.nom, 'maxlength="24" autocomplete="given-name"'),
      'Enregistrer',
    );
    $('form', feuille).insertAdjacentHTML(
      'beforebegin',
      `<div style="display:grid;gap:var(--e8)"><b>Apparence</b>${goutte(
        'theme',
        [
          ['', 'Auto'],
          ['light', 'Clair'],
          ['dark', 'Sombre'],
        ],
        S.theme,
        'theme',
      )}</div>`,
    );
    $('form', feuille).insertAdjacentHTML(
      'afterend',
      blocDonnees() + '<div><button class="lien" data-a="arrRevoir">Refaire l’accueil de départ</button><br><button class="lien" data-a="effacer">Revenir aux exemples du départ</button></div>',
    );
    /* pas de curseur dans le prénom : sur téléphone, le clavier cacherait le reste du profil */
    feuille.tabIndex = -1;
    feuille.focus();
    clavier();
    placerGouttes(feuille);
    return false;
  },
  /* Changer le thème : automatique, clair ou sombre. */
  theme(id, b) {
    S.theme = id;
    garder();
    appliquerTheme();
    b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    placerGouttes(feuille);
    return false;
  },
  /* Tout remettre au départ, après une confirmation. */
  effacer() {
    ouvrir(
      `<h2 style="font-size:24px">Tout remettre au départ ?</h2><p>Tes données seront remplacées par les exemples.${abime ? '' : ' Une copie automatique reste sur cet appareil : tu pourras y revenir depuis ton profil.'}</p><div class="rang">${BFERMER}<button class="verre" data-a="effacerOui">Oui, effacer</button></div>`,
    );
    return false;
  },
  effacerOui() {
    if (!copierAuto()) return false;
    installer({ nom: S.nom, accueilli: 1 });
    dire('La maquette est revenue au départ.');
  },
  /* — Mes données : exporter, importer, revenir à la copie automatique. */
  exporter() {
    const texte = fabriquerCopie(S),
      relue = lireCopie(texte);
    donnerFichier(texte, `my-direction-${auj()}.json`).then((fait) => {
      if (!fait) return;
      S.exporteLe = auj();
      garder();
      const l = $('#exporteLe');
      if (l) l.textContent = derniereCopie();
      dire(relue.erreur ? 'Copie créée, mais une partie de tes données semble abîmée.' : 'Copie créée. Vérifie qu’elle est bien enregistrée.');
    });
    return false;
  },
  importer() {
    choisirFichier();
    return false;
  },
  importerOui() {
    if (!recue || !copierAuto()) return false;
    installer(recue.donnees);
    recue = null;
    dire('Tes données sont revenues.');
  },
  revenirAuto() {
    proposerCopie(tiroir(CLE_AUTO));
    return false;
  },
  /* Le texte illisible, tel quel : quelqu'un pourra peut-être le réparer. */
  exporterAbime() {
    donnerFichier(abime, 'my-direction-abime.txt');
    return false;
  },
});

/* La copie choisie, en attente d'un « oui ». */
let recue = null;
/* Ranger la copie automatique. Si le navigateur refuse, on s'arrête : rien ne doit être perdu. */
export const copierAuto = () => {
  if (abime) return true;
  try {
    localStorage.setItem(CLE_AUTO, fabriquerCopie(S));
    return true;
  } catch {
    dire('Impossible de garder une copie automatique. Rien n’a changé.');
    return false;
  }
};
/* Remplacer toutes les données. Les réglages des notifications restent ceux de cet appareil. */
const installer = (donnees) => {
  if (abime) {
    try {
      localStorage.setItem(CLE + '-abimee', abime);
    } catch {
      /* plus de place : tant pis pour le texte illisible */
    }
    oublierAbime();
  }
  const { rappels, ferme, exporteLe } = S;
  remplacerDonnees({ ...DEPART(), ...donnees, rappels, ferme, ...(exporteLe ? { exporteLe } : {}) });
  Object.assign(vue, { conseils: '', buts: 'long', evo: '', projets: 'Tous', carte: 0, reponse: false, pas: 1, mois: 0, jour: auj(), recap: null, deplie: '' });
  appliquerTheme();
  fermer();
  const h = S.accueilli ? 'accueil' : 'bienvenue';
  if (location.hash !== '#' + h) remplacer(h);
};
/* Donner un fichier à la personne. Sur téléphone, on ouvre le menu de partage (« Enregistrer dans Fichiers »),
   car l'iPhone ne télécharge pas bien depuis l'écran d'accueil. Sinon, c'est un téléchargement.
   Réponse : faux si la personne a fermé le menu de partage. */
const donnerFichier = async (texte, nom) => {
  const f = new File([texte], nom, { type: nom.endsWith('.json') ? 'application/json' : 'text/plain' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] }))
    try {
      await navigator.share({ files: [f] });
      return true;
    } catch (e) {
      if (e.name === 'AbortError') return false;
      /* le partage n'a pas marché : on essaie le téléchargement */
    }
  const l = document.createElement('a');
  l.href = URL.createObjectURL(f);
  l.download = nom;
  l.click();
  setTimeout(() => URL.revokeObjectURL(l.href), 60000);
  return true;
};
/* Demander un fichier, le lire, puis montrer ce qu'il contient. */
let choixFichier;
const choisirFichier = () => {
  choixFichier = document.createElement('input');
  choixFichier.type = 'file';
  choixFichier.accept = '.json,application/json,text/plain';
  choixFichier.onchange = async () => {
    const f = choixFichier.files[0];
    if (!f) return;
    /* 5 millions de lettres au plus : c'est déjà la limite du navigateur */
    proposerCopie(f.size > 5e6 ? '' : await f.text().catch(() => ''));
  };
  choixFichier.click();
};
/* Dire ce que contient la copie, et demander confirmation avant de remplacer quoi que ce soit. */
const proposerCopie = (texte) => {
  recue = lireCopie(texte);
  if (recue.erreur) {
    ouvrir(
      `<h2 style="font-size:24px">Cette copie n’a pas pu être lue</h2><p>${recue.erreur} Tes données actuelles n’ont pas changé.</p><div class="rang"><button class="verre" data-a="importer">Choisir un autre fichier</button><button class="lien" data-a="fermer">Fermer</button></div>`,
    );
    recue = null;
    return;
  }
  const d = recue.donnees,
    combien = (L, un, plusieurs) => (L?.length ? [`${L.length} ${L.length > 1 ? plusieurs : un}`] : []),
    contenu = [
      ...combien(d.taches.filter((x) => !x.projet), 'tâche', 'tâches'),
      ...combien(d.habitudes, 'routine', 'routines'),
      ...combien(d.buts, 'objectif', 'objectifs'),
      ...combien(d.projets, 'projet', 'projets'),
      ...combien(d.taches.filter((x) => x.projet), 'étape de projet', 'étapes de projet'),
      ...combien(d.bilans, 'bilan', 'bilans'),
    ];
  ouvrir(
    `<h2 style="font-size:24px">Remplacer par cette copie ?</h2><p>Copie du ${recue.quand.toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}.<br><b>${contenu.join(', ') || 'Aucune tâche'}.</b></p><p class="p">Elle remplace tout ce qui est sur cet appareil.${abime ? '' : ' Tes données actuelles vont dans la copie automatique : tu pourras y revenir.'}</p><div class="rang"><button class="verre" data-a="fermer">Annuler</button><button class="verre" style="flex:1" data-a="importerOui">Oui, remplacer</button></div>`,
  );
};

Object.assign(ENVOIS, {
  profil(f) {
    S.nom = f.n.trim();
  },
});
