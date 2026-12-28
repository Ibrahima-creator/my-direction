/* =====================================================================
   DEPART.JS : les textes et les exemples affichés au départ

   Tu peux changer tout ce qui est entre guillemets. Garde les guillemets et les virgules.
   Attention : l'appli se souvient de ce que tu as déjà fait. Pour voir tes changements ici,
   ouvre « Mon profil » puis « Revenir aux exemples du départ ».

   Deux formes à connaître :
     [ a, b, c ]           une liste
     { nom: 'Mémoire' }    une fiche : chaque nom est suivi de sa valeur

   Les noms courts utilisés dans les fiches :
     id    nom unique, pour retrouver la fiche     t     titre
     e     évolution : phy, men, spi ou emo         min   durée en minutes
     but   id de l'objectif relié ('' = aucun)      ok    1 = fait
     note  la petite description d'une tâche, montrée quand on la touche
   ===================================================================== */
import { dans } from '../noyau/dates.js';

/* Les quatre évolutions : leur nom et leur icône (les dessins sont dans composants/icones.js). */
export const EVOLUTIONS = {
  phy: { nom: 'Physique', icone: 'haltere' },
  men: { nom: 'Mentale', icone: 'livre' },
  spi: { nom: 'Spirituelle', icone: 'lune' },
  emo: { nom: 'Émotionnelle', icone: 'coeur' },
};
/* Les jours, en court et en entier. */
export const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
export const JOURS_LONGS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
/* Tout ce que contient l'appli la première fois. noyau/etat.js en fait une copie, appelée S. */
export const DEPART = () => ({
  /* le prénom (demandé à la première visite), le mode du jour (normal, leger, recup, court),
     le thème (vide = automatique). accueilli : 1 quand l'accueil de départ est passé. */
  nom: '',
  accueilli: 0,
  /* LA LIGNE DU TEMPS. vueJour : liste (simple) ou ligne (par heure). heures : l'heure choisie pour chaque tâche (son id : 'HH:MM').
     decale : les heures changées pour aujourd'hui seulement, après un retard. */
  vueJour: 'liste',
  /* listeDabord : la liste simple a déjà été montrée en premier (voir noyau/anciennes.js) */
  listeDabord: 1,
  reveil: '06:30',
  coucher: '22:30',
  heures: {
    h4: '07:00',
    h3: '07:15',
    p1: '08:00',
    p2: '10:00',
    h1: '17:00',
    p3: '18:30',
    h2: '21:00',
  },
  decale: null,
  /* arrive : le jour et l'heure de l'accueil de départ. */
  arrive: null,
  /* rappels : 1 si les notifications sont activées. avertis : les tâches qui ont déjà prévenu aujourd'hui. */
  rappels: 0,
  /* ferme : 1 si le serveur envoie les rappels quand l'application est fermée. */
  ferme: 0,
  avertis: null,
  /* chaines : trois chaînes YouTube qui inspirent. */
  chaines: [],
  mode: 'normal',
  modeJour: '', /* le jour où la journée a été allégée : le lendemain, tout redevient normal */
  theme: '',
  /* fait : routines cochées, jour par jour. bilans : tes bilans du soir. */
  fait: {},
  bilans: [],
  /* LES TÂCHES, toutes dans la même liste. Leurs champs sont expliqués dans modules/taches/regles.js.
     jour : le jour prévu, ou '' pour « Plus tard ». date : la date limite, facultative. dans(2) = dans deux jours.
     i : importance, u : urgence, f : facilité, de 1 à 5. L'assistant s'en sert pour classer. */
  version: 3, /* la forme de ces données : voir noyau/anciennes.js */
  taches: [
    { id: 'p1', t: 'Rédiger la partie 2 du mémoire', note: 'Écrire deux pages, sans relire. Les corrections viendront après.', jour: dans(0), date: dans(2), e: 'men', min: 60, but: 'g1', i: 5, u: 5, f: 3, statut: 'afaire', reports: [] },
    { id: 'p2', t: 'Préparer mon exposé', note: '', jour: dans(0), date: dans(6), e: 'men', min: 45, but: 'g1', i: 4, u: 4, f: 3, statut: 'afaire', reports: [] },
    { id: 'p3', t: 'Comparer trois voitures', note: '', jour: dans(0), date: '', e: 'emo', min: 15, but: 'g2', i: 2, u: 1, f: 5, statut: 'afaire', reports: [] },
    { id: 'tard-1', t: 'Apprendre la guitare', note: '', jour: '', date: '', e: 'men', min: 20, but: '', i: 3, u: 3, f: 3, statut: 'afaire', reports: [] },
  ],
  /* LES HABITUDES. j : les sept jours, du lundi au dimanche. 1 = prévu, 0 = repos */
  habitudes: [
    { id: 'h1', t: 'Musculation', note: 'Haut du corps : pompes, tractions, épaules.', e: 'phy', min: 60, j: '1111000', but: 'g3' },
    { id: 'h2', t: 'Lecture', note: 'The One Thing, passer à l’essentiel. Chapitre 4.', e: 'men', min: 45, j: '1111100', but: 'g1' },
    { id: 'h3', t: 'Méditation', e: 'spi', min: 10, j: '1111111', but: '' },
    { id: 'h4', t: 'Ranger ma chambre', e: 'emo', min: 15, j: '0000110', but: '' },
  ],
  /* LES OBJECTIFS. h : la durée. semaine, mois, trois (3 mois), six (6 mois) ou long (l'année).
     but : le grand objectif dont celui-ci est une étape.
     ech : les anciennes marches. À l'ouverture, noyau/anciennes.js en fait de vraies étapes. */
  buts: [
    {
      id: 'g1',
      h: 'long',
      e: 'men',
      t: 'Obtenir mon diplôme',
      ech: [
        'Exercer le métier que j’ai choisi',
        'Diplôme obtenu',
        'Mémoire rendu',
        'Finir la partie 2',
        'Écrire 5 fois',
      ],
    },
    {
      id: 'g2',
      h: 'long',
      e: 'emo',
      t: 'Avoir ma voiture',
      ech: [
        'Voyager librement',
        'Voiture achetée',
        'Moitié du prix de côté',
        'Choisir le modèle',
        'Comparer trois prix',
      ],
    },
    {
      id: 'g3',
      h: 'long',
      e: 'phy',
      t: 'Prendre 5 kg de muscle',
      ech: [
        'Rester en forme toute ma vie',
        'Garder ma masse',
        'Plus 5 kg',
        'Faire 16 séances',
        'Faire 4 séances',
      ],
    },
    { id: 't1', h: 'trois', e: 'men', t: 'Première version complète du mémoire', but: 'g1' },
    { id: 'm1', h: 'mois', e: 'men', t: 'Finir la partie 2 du mémoire', but: 'g1' },
    { id: 'm2', h: 'mois', e: 'phy', t: 'Faire 16 séances de musculation', but: 'g3', ok: 1 },
    { id: 'm3', h: 'mois', e: 'spi', t: 'Méditer 20 jours', ok: 1 },
    { id: 'm4', h: 'mois', e: 'emo', t: 'Mettre de l’argent de côté', but: 'g2' },
    { id: 's1', h: 'semaine', e: 'men', t: 'Écrire 5 fois', but: 'g1', ok: 1 },
    { id: 's2', h: 'semaine', e: 'phy', t: 'Faire 4 séances', but: 'g3', ok: 1 },
    { id: 's3', h: 'semaine', e: 'emo', t: 'Appeler ma famille' },
  ],
  /* LES PROJETS. d : le résultat voulu, ic : l'icône, etat : En cours ou Planifié,
     debut et date : le premier et le dernier jour (dans(60) = dans 60 jours).
     phases : les grandes parties, avec leur dernier jour. Un projet court n'en a pas besoin.
     jalons : les étapes, avec 1 = fait et 0 = à faire, puis le numéro de la phase.
     À l'ouverture, noyau/anciennes.js en fait de vraies tâches. */
  projets: [
    {
      id: 'a',
      t: 'Mémoire',
      d: 'Rédiger et rendre mon mémoire.',
      ic: 'plume',
      etat: 'En cours',
      debut: dans(-28),
      date: dans(60),
      but: 'g1',
      phases: [
        { id: '1', t: 'Préparer', fin: dans(-6) },
        { id: '2', t: 'Rédiger', fin: dans(28) },
        { id: '3', t: 'Vérifier', fin: dans(50) },
        { id: '4', t: 'Rendre', fin: dans(60) },
      ],
      jalons: [
        ['Choisir le sujet', 1, 1],
        ['Écrire le plan', 1, 1],
        ['Rédiger la partie 1', 1, 2],
        ['Rédiger la partie 2', 0, 2],
        ['Relire et corriger', 0, 3],
        ['Imprimer et rendre', 0, 4],
      ],
    },
    {
      id: 'b',
      t: 'Certification Python',
      d: 'Quatre heures par jour, pendant deux semaines.',
      ic: 'ordi',
      etat: 'En cours',
      date: dans(14),
      but: 'g1',
      jalons: [
        ['Les bases', 1],
        ['Les fonctions', 1],
        ['Mini-projet', 0],
        ['Examen blanc', 0],
        ['Certification', 0],
      ],
    },
    {
      id: 'c',
      t: 'MY DIRECTION',
      d: 'Créer mon application, étape par étape.',
      ic: 'drapeau',
      etat: 'Planifié',
      date: dans(90),
      but: '',
      jalons: [
        ['Valider le rendu', 0],
        ['Écran d’accueil', 0],
        ['Garder les données', 0],
        ['Tester avec des amis', 0],
      ],
    },
  ],
  /* APPRENDRE. pas : les cinq étapes, ressources : tes contenus (type, titre),
     cartes : les questions pour se tester (question, réponse). */
  apprendre: {
    sujet: 'Productivité avancée',
    intention: 'Tenir mes objectifs malgré des journées pleines.',
    synthese: '',
    pas: [
      ['Choisir un sujet', 1],
      ['Consommer le contenu', 1],
      ['Prendre des notes', 0],
      ['Faire une synthèse', 0],
      ['Appliquer (action concrète)', 0],
    ],
    ressources: [
      ['Livre', 'The One Thing'],
      ['Vidéo', 'Une heure de travail profond, Dan Koe'],
      ['Cours', 'Les bases de JavaScript'],
      ['Note', 'Commencer petit aide à continuer'],
    ],
    cartes: [
      [
        'Que dit la règle des 80/20 ?',
        'Environ 20 % des efforts donnent 80 % des résultats. Cherche d’abord ces 20 %.',
      ],
      ['Pourquoi commencer par 5 minutes ?', 'Une tâche commencée reste en tête et donne envie de la finir.'],
      [
        'Quelle est la question de The One Thing ?',
        'Quelle est la seule chose qui, une fois faite, rend le reste plus simple ou inutile ?',
      ],
    ],
  },
  /* historique : pour chaque jour, [tâches faites, tâches prévues]. Il se remplit tout seul. */
  historique: {},
  /* Le premier message de l'assistant. */
  chat: [
    {
      t: 'Bonjour. Je peux t’aider à choisir par quoi commencer, à alléger ta journée ou à te débloquer. Tu gardes toujours le dernier mot.',
    },
  ],
});
/* =====================================================================
   L'ACCUEIL DE DÉPART : les exemples adaptés à chaque situation
   Écran « bienvenue », question 2. Change les textes comme tu veux.
   ===================================================================== */

/* Une première action pour chaque évolution, si les priorités n'en ont pas déjà une. */
export const PREMIERS = {
  phy: { t: 'Marcher 20 minutes', min: 20 },
  men: { t: 'Lire 10 pages', min: 20 },
  spi: { t: 'Méditer 10 minutes', min: 10 },
  emo: { t: 'Appeler un proche', min: 10 },
};
export const PROFILS = {
  etudes: {
    nom: 'Élève ou étudiant',
    aide: 'Cours, devoirs, examens',
    icone: 'ecole',
    heures: { h4: '07:15', h3: '07:30', h1: '16:30', h2: '18:00' },
    plusTard: ['Apprendre une langue'],
    priorites: [
      { id: 'p1', t: 'Réviser mon prochain examen', date: dans(14), e: 'men', min: 45, but: 'g1', i: 5, u: 4, f: 3 },
      { id: 'p2', t: 'Finir mon devoir', date: dans(5), e: 'men', min: 40, but: 'g1', i: 4, u: 5, f: 3 },
      { id: 'p3', t: 'Relire le cours du jour', e: 'men', min: 15, but: 'g1', i: 3, u: 3, f: 5 },
    ],
    habitudes: [
      { id: 'h1', t: 'Réviser une matière', e: 'men', min: 30, j: '1111100', but: 'g1' },
      { id: 'h2', t: 'Faire du sport', e: 'phy', min: 45, j: '1010100', but: 'g2' },
      { id: 'h3', t: 'Prendre un moment de calme', e: 'spi', min: 10, j: '1111111', but: '' },
      { id: 'h4', t: 'Ranger mon bureau', e: 'emo', min: 10, j: '0000100', but: '' },
    ],
    buts: [
      {
        id: 'g1',
        h: 'long',
        e: 'men',
        t: 'Réussir mon année',
        ech: [
          'Faire le métier que je veux',
          'Année réussie',
          'Bonnes notes aux examens',
          'Réviser deux matières',
          'Refaire un ancien examen',
        ],
      },
      {
        id: 'g2',
        h: 'long',
        e: 'phy',
        t: 'Garder la forme',
        ech: ['Rester en bonne santé', 'Sport toute l’année', 'Sport régulier', '12 séances', '3 séances'],
      },
      { id: 'm1', h: 'mois', e: 'men', t: 'Réviser deux matières', but: 'g1' },
      { id: 'm2', h: 'mois', e: 'spi', t: 'Prendre 20 moments de calme' },
      { id: 's1', h: 'semaine', e: 'men', t: 'Refaire un ancien examen', but: 'g1' },
      { id: 's2', h: 'semaine', e: 'emo', t: 'Voir un ami' },
    ],
    projets: [
      {
        id: 'a',
        t: 'Mathématiques',
        d: 'Être prêt pour l’examen.',
        ic: 'livre',
        etat: 'En cours',
        date: dans(14),
        but: 'g1',
        jalons: [
          ['Relire le cours', 0],
          ['Faire les exercices', 0],
          ['Refaire un ancien examen', 0],
        ],
      },
      {
        id: 'b',
        t: 'Français',
        d: 'Rendre mon devoir à temps.',
        ic: 'plume',
        etat: 'En cours',
        date: dans(5),
        but: 'g1',
        jalons: [
          ['Lire le texte', 0],
          ['Faire le plan', 0],
          ['Rédiger', 0],
          ['Relire', 0],
        ],
      },
    ],
  },
  travail: {
    nom: 'Professionnel',
    aide: 'Dossiers, réunions, carrière, entrepreneuriat, projets',
    icone: 'ordi',
    heures: { h3: '07:15', h1: '09:00', h2: '18:00', h4: '19:30' },
    plusTard: ['Trier mes anciens dossiers'],
    priorites: [
      { id: 'p1', t: 'Avancer sur mon dossier principal', date: dans(30), e: 'men', min: 60, but: 'g1', i: 5, u: 4, f: 3 },
      { id: 'p2', t: 'Préparer ma réunion', date: dans(1), e: 'men', min: 30, but: 'g1', i: 4, u: 5, f: 4 },
      { id: 'p3', t: 'Répondre aux messages importants', e: 'men', min: 20, but: '', i: 3, u: 3, f: 5 },
    ],
    habitudes: [
      { id: 'h1', t: 'Une heure sans interruption', e: 'men', min: 60, j: '1111100', but: 'g1' },
      { id: 'h2', t: 'Faire du sport', e: 'phy', min: 45, j: '0101010', but: 'g2' },
      { id: 'h3', t: 'Prendre un moment de calme', e: 'spi', min: 10, j: '1111111', but: '' },
      { id: 'h4', t: 'Dîner sans téléphone', e: 'emo', min: 15, j: '1111111', but: '' },
    ],
    buts: [
      {
        id: 'g1',
        h: 'long',
        e: 'men',
        t: 'Progresser dans mon métier',
        ech: [
          'Un travail qui me ressemble',
          'De nouvelles responsabilités',
          'Une compétence de plus',
          'Finir mon dossier principal',
          'Avancer 5 heures dessus',
        ],
      },
      {
        id: 'g2',
        h: 'long',
        e: 'phy',
        t: 'Garder la forme',
        ech: ['Rester en bonne santé', 'Sport toute l’année', 'Sport régulier', '12 séances', '3 séances'],
      },
      { id: 'm1', h: 'mois', e: 'men', t: 'Finir mon dossier principal', but: 'g1' },
      { id: 'm2', h: 'mois', e: 'spi', t: 'Prendre 20 moments de calme' },
      { id: 's1', h: 'semaine', e: 'men', t: 'Avancer 5 heures sur mon dossier', but: 'g1' },
      { id: 's2', h: 'semaine', e: 'emo', t: 'Garder une soirée pour mes proches' },
    ],
    projets: [
      {
        id: 'a',
        t: 'Dossier principal',
        d: 'Le terminer et le présenter.',
        ic: 'couches',
        etat: 'En cours',
        date: dans(30),
        but: 'g1',
        jalons: [
          ['Réunir les informations', 0],
          ['Écrire une première version', 0],
          ['Demander un avis', 0],
          ['Présenter', 0],
        ],
      },
      {
        id: 'c',
        t: 'Lancer mon activité',
        d: 'Passer de l’idée au premier client.',
        ic: 'drapeau',
        etat: 'Planifié',
        date: dans(90),
        but: 'g1',
        jalons: [
          ['Écrire mon idée en une phrase', 0],
          ['En parler à cinq clients possibles', 0],
          ['Faire une première version simple', 0],
          ['Trouver mon premier client', 0],
        ],
      },
      {
        id: 'b',
        t: 'Nouvelle compétence',
        d: 'Apprendre et l’utiliser au travail.',
        ic: 'ecole',
        etat: 'Planifié',
        date: dans(60),
        but: 'g1',
        jalons: [
          ['Choisir la compétence', 0],
          ['Suivre un cours', 0],
          ['L’appliquer une fois', 0],
        ],
      },
    ],
  },
  perso: {
    nom: 'Usage personnel',
    aide: 'Maison, santé, envies',
    icone: 'maison',
    heures: { h4: '07:15', h3: '07:30', h2: '17:30', h1: '21:00' },
    plusTard: ['Trier mes photos'],
    priorites: [
      { id: 'p1', t: 'Prendre un rendez-vous important', date: dans(3), e: 'men', min: 10, but: 'g1', i: 5, u: 4, f: 5 },
      { id: 'p2', t: 'Préparer mes repas', e: 'phy', min: 40, but: 'g2', i: 4, u: 3, f: 3 },
      { id: 'p3', t: 'Ranger une pièce', e: 'emo', min: 20, but: 'g1', i: 3, u: 2, f: 4 },
    ],
    habitudes: [
      { id: 'h1', t: 'Lire', e: 'men', min: 20, j: '1111100', but: '' },
      { id: 'h2', t: 'Marcher', e: 'phy', min: 30, j: '1010101', but: 'g2' },
      { id: 'h3', t: 'Prendre un moment de calme', e: 'spi', min: 10, j: '1111111', but: '' },
      { id: 'h4', t: 'Faire ma chambre', e: 'emo', min: 10, j: '1111111', but: 'g1' },
    ],
    buts: [
      {
        id: 'g1',
        h: 'long',
        e: 'emo',
        t: 'Me sentir bien chez moi',
        ech: ['Une maison qui me plaît', 'Tout est rangé', 'Trois pièces rangées', 'Une pièce rangée', 'Un tiroir trié'],
      },
      {
        id: 'g2',
        h: 'long',
        e: 'phy',
        t: 'Prendre soin de ma santé',
        ech: ['Rester en bonne santé', 'Marcher chaque semaine', 'Mieux dormir', '12 marches', '3 marches'],
      },
      { id: 'm1', h: 'mois', e: 'emo', t: 'Ranger une pièce entière', but: 'g1' },
      { id: 'm2', h: 'mois', e: 'men', t: 'Finir un livre' },
      { id: 's1', h: 'semaine', e: 'phy', t: 'Marcher trois fois', but: 'g2' },
      { id: 's2', h: 'semaine', e: 'spi', t: 'Une heure sans écran' },
    ],
    projets: [
      {
        id: 'a',
        t: 'Ranger ma maison',
        d: 'Une pièce à la fois.',
        ic: 'maison',
        etat: 'En cours',
        date: dans(30),
        but: 'g1',
        jalons: [
          ['Choisir la première pièce', 0],
          ['Trier et donner', 0],
          ['Ranger ce qui reste', 0],
        ],
      },
    ],
  },
};
