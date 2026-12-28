/* =====================================================================
   ACTIONS.JS : répondre aux questions et préparer la première journée
   ===================================================================== */
import { DEPART, EVOLUTIONS, PREMIERS, PROFILS } from '../../contenu/depart.js';
import { $ } from '../../noyau/outils.js';
import { auj, enMin } from '../../noyau/dates.js';
import { remplacerDonnees, S, vue } from '../../noyau/etat.js';
import { ACTIONS, ENVOIS, RECULS } from '../../noyau/registres.js';
import { remplacer } from '../../noyau/navigation.js';
import { dessiner } from '../../noyau/affichage.js';
import { dire, fermer } from '../../composants/fenetres.js';
import { maintenant, placerTaches, surLigne } from '../journee/horloge.js';
import { deviner } from '../../noyau/deviner.js';
import { aFaireAujourdhui, choisirEssentiel, creerTache, trouverTache } from '../taches/regles.js';
import { habitudesDuJour } from '../habitudes/regles.js';
import { copierAuto } from '../mes-donnees/actions.js';
import { placerHabitudes, proposerEssentiel } from './regles.js';
import { arr, recommencer } from './ecran.js';

/* Chaque réponse est retenue pendant qu'on la donne. */
document.addEventListener('input', (e) => {
  const da = e.target.dataset;
  if (e.target.id === 'arr') arr.nom = e.target.value;
  if (da.arr) arr[da.arr] = e.target.value;
  if (da.arrt) arr.taches[da.arrt].t = e.target.value;
  if (da.arrm) arr.taches[da.arrm].min = +e.target.value;
});
/* Glisser le doigt recule d'une question. À la première, il ne se passe rien. */
RECULS.bienvenue = () => {
  if (arr.pas > 1) {
    ACTIONS.arrMoins();
    dessiner();
  }
  return true;
};

Object.assign(ACTIONS, {
  /* — L'accueil de départ : choisir, revenir, avancer, passer, refaire. */
  arrProfil(id) {
    arr.profil = id;
    $('#message').textContent = '';
  },
  arrEvo(id) {
    /* cocher ajoute à la fin de l'ordre, décocher enlève : les numéros suivants se décalent */
    arr.ordre = arr.ordre.includes(id) ? arr.ordre.filter((x) => x !== id) : [...arr.ordre, id];
    $('#message').textContent = '';
  },
  arrMoins() {
    arr.pas--;
    scrollTo(0, 0);
  },
  arrPlus() {
    if ((arr.pas === 2 && !arr.profil) || (arr.pas === 3 && !arr.ordre.length)) {
      dire(arr.pas === 3 ? 'Coche au moins une case, ou touche « Passer ».' : 'Choisis une réponse, ou touche « Passer ».');
      return false;
    }
    if (arr.pas === 4 && (!arr.reveil || !arr.coucher || arr.reveil === arr.coucher)) {
      dire('Choisis deux heures différentes.');
      return false;
    }
    if (arr.pas < 5) {
      $('#message').textContent = '';
      arr.pas++;
      scrollTo(0, 0);
      return;
    }
    /* on refait l'accueil : les données actuelles vont d'abord dans la copie automatique */
    if (S.accueilli && !copierAuto()) return false;
    preparer();
    remplacer('accueil');
    /* tard le soir, une tâche peut ne plus avoir de place avant le coucher : on le dit */
    const reste = aFaireAujourdhui().filter((p) => !S.heures[p.id]).length;
    dire(
      reste
        ? `Il reste peu de temps ce soir : ${reste} tâche${reste > 1 ? 's sont' : ' est'} sous « Sans heure ».`
        : 'Ta première journée est prête.',
    );
  },
  arrPasser() {
    S.nom = arr.nom.trim() || S.nom;
    S.accueilli = 1;
    remplacer('accueil');
  },
  arrRevoir() {
    recommencer();
    fermer();
    location.hash = 'bienvenue';
  },
});

/* Fin de l'accueil de départ : on installe les exemples choisis, dans l'ordre des cases cochées.
   Le thème, les bilans et les conseils déjà lus sont gardés. */
const preparer = () => {
  const { priorites, habitudes, buts, projets, plusTard, heures } = structuredClone(PROFILS[arr.profil]),
    ordre = [...arr.ordre, ...Object.keys(EVOLUTIONS).filter((k) => !arr.ordre.includes(k))],
    ranger = (L) => [...L].sort((a, b) => ordre.indexOf(a.e) - ordre.indexOf(b.e)),
    /* une tâche par évolution cochée, prise dans les exemples ou dans PREMIERS */
    P = arr.ordre.map(
      (e) =>
        priorites.find((x) => x.e === e) || { id: 'p-' + e, ...PREMIERS[e], e, but: '', i: 5, u: 4, f: 5 },
    );
  /* s'il reste de la place, on complète avec les autres exemples */
  P.push(...priorites.filter((x) => !P.includes(x)));
  /* les tâches écrites par la personne remplacent toutes les tâches d'exemple */
  const siennes = arr.taches
      .filter((x) => x.t.trim())
      .map((x, i) => ({ id: 'a' + (i + 1), t: x.t.trim(), e: deviner(x.t).e, min: x.min })),
    essentiel = siennes.length ? proposerEssentiel(siennes, arr.ordre) : null;
  /* elle a écrit ses propres tâches : les objectifs, les projets et les idées d'exemple ne sont pas les siens, on n'en met pas.
     Les routines restent, pour que la journée ne soit pas vide ; elles ne mènent plus à un objectif d'exemple. */
  if (siennes.length) for (const h of habitudes) h.but = '';
  if (essentiel) siennes.sort((a, b) => (b.id === essentiel) - (a.id === essentiel));
  remplacerDonnees({
    ...DEPART(),
    nom: arr.nom.trim(),
    theme: S.theme,
    bilans: S.bilans,
    lus: S.lus,
    chaines: S.chaines,
    rappels: S.rappels,
    ferme: S.ferme,
    accueilli: 1,
    reveil: arr.reveil,
    coucher: arr.coucher,
    vueJour: S.vueJour,
    taches: [
      ...(siennes.length ? siennes : P.slice(0, 3)).map((x) => creerTache({ ...x, jour: auj() })),
      ...(siennes.length ? [] : plusTard).map((t, i) => creerTache({ id: 'tard-' + (i + 1), t, min: 20 })),
    ],
    habitudes: ranger(habitudes),
    ordre,
    buts: siennes.length ? [] : buts,
    projets: siennes.length ? [] : projets,
  });
  if (essentiel) choisirEssentiel(trouverTache(essentiel));
  Object.assign(vue, { buts: 'long', evo: '', projets: 'Tous' });
  S.heures = placerHabitudes(habitudes, heures);
  S.arrive = { jour: auj(), min: maintenant() };
  /* les tâches se placent entre les habitudes : une heure après le réveil, ou à partir de maintenant */
  const occupees = habitudesDuJour()
    .filter((h) => S.heures[h.id])
    .map((h) => ({ debut: surLigne(S.heures[h.id]), fin: surLigne(S.heures[h.id]) + h.min }));
  Object.assign(S.heures, placerTaches(aFaireAujourdhui(), Math.max(enMin(S.reveil) + 60, maintenant()), occupees).heures);
};

Object.assign(ENVOIS, {
  /* la question 1 de l'accueil de départ */
  /* touche Entrée : on passe à la tâche suivante, et après la dernière on valide */
  arrivee() {
    const i = +(document.activeElement?.dataset.arrt ?? 2);
    if (i < 2) {
      $('#arrT' + (i + 1)).focus();
      return false;
    }
    return ACTIONS.arrPlus();
  },
});
