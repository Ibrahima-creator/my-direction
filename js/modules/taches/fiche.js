/* =====================================================================
   FICHE.JS : toucher une tâche ouvre sa fiche, avec sa petite description
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { $, net } from '../../noyau/outils.js';
import { auj, heures, jolieDate } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ACTIONS, ENVOIS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { BFERMER, dire, feuille, formulaire, ouvrir } from '../../composants/fenetres.js';
import { heureDe, tachesDuJour } from '../journee/regles.js';
import { deplacer, duree, essentielDuJour, estFait, quand, trouverTache } from './regles.js';
import { champsTache, jourChoisi, ligneReport } from './ecran.js';

/* Une tâche ou une routine ? C'est aussi le mot attendu par « supprimer ». */
const genreDe = (id) => (S.taches.some((x) => x.id === id) ? 'tache' : 'habitude');

Object.assign(ACTIONS, {
  /* — La fiche : la description, les informations utiles, puis ce qu'on peut faire. */
  ouvrirTache(id) {
    /* une petite action venue d'un conseil n'est pas dans les listes : on montre d'où elle vient */
    const x = trouverTache(id) || { ...tachesDuJour().find((y) => y.id === id), conseil: 1 },
      /* une tâche posée sur un autre jour ne se commence pas aujourd'hui */
      estTache = genreDe(id) === 'tache' && !x.conseil,
      ouverte = estTache && x.statut === 'afaire',
      afaire = estTache ? ouverte && x.jour === auj() : !estFait(id),
      but = S.buts.find((g) => g.id === x.but),
      projet = S.projets.find((p) => p.id === x.projet),
      infos = [
        !estTache || afaire ? '' : ouverte ? (x.jour ? jolieDate(x.jour) : projet ? 'pas encore de jour' : 'plus tard') : `${x.statut === 'faite' ? 'terminée' : 'annulée'}${x.le ? ' le ' + jolieDate(x.le) : ''}`,
        heureDe(id) ? 'à ' + heureDe(id) : ouverte && !x.jour ? '' : 'sans heure',
        heures(duree(x)),
        x.date && ouverte ? quand(x.date).toLowerCase() : '',
      ].filter(Boolean);
    ouvrir(
      `<div class="lig" style="--c:var(--${x.e})"><span class="signe">${ic(EVOLUTIONS[x.e].icone)}</span><h2 style="font-size:24px">${net(x.t)}</h2></div>
<p>${x.conseil ? 'Une petite action tirée d’un conseil que tu as lu.' : x.note ? net(x.note) : '<span class="p">Pas encore de description. Écris ici le livre, le chapitre ou la première chose à faire.</span>'}</p>
<p class="p">${infos.join(' · ')}<br>Évolution ${EVOLUTIONS[x.e].nom.toLowerCase()}${but ? '<br>Pour : ' + net(but.t) : ''}${projet ? '<br>Étape du projet : ' + net(projet.t) : ''}${ligneReport(x) ? '<br>' + ligneReport(x) : ''}</p>
${afaire && !x.conseil ? `<div class="rang"><button class="verre principal" style="flex:1" data-a="lancerLigne" data-id="${id}">${ic('jouer')}Commencer</button><button class="verre" data-a="lancer5Ligne" data-id="${id}">Juste 5 minutes</button></div>` : ''}
<div class="rang">${BFERMER}${x.conseil ? `<button class="verre" data-a="aller" data-id="conseil-${id.slice(2)}">Lire le conseil</button>` : `<button class="verre" style="flex:1" data-a="modifierTache" data-id="${id}">${ic('plume')}${x.note ? 'Modifier' : 'Modifier ou décrire'}</button>`}</div>
${estTache ? `<div class="rang">${projet ? `<button class="lien" data-a="ouvrirProjet" data-id="${projet.id}">Voir le projet</button>` : ''}${but?.nb && !but.ok ? `<button class="lien" data-a="noterAvancee" data-id="${but.id}">Noter mon avancée</button>` : ''}${ouverte ? `<button class="lien" data-a="reporter" data-id="${id}">${x.jour ? 'Reporter' : 'Choisir un jour'}</button><button class="lien" data-a="annulerTache" data-id="${id}">Annuler cette tâche</button>${afaire && essentielDuJour()?.id !== id ? `<button class="lien" data-a="essentiel" data-id="${id}">En faire la plus importante</button>` : ''}` : `<button class="lien" data-a="reprendre" data-id="${id}">La remettre à aujourd’hui</button>`}</div>` : ''}`,
    );
    return false;
  },
  /* — Le même formulaire pour une tâche et pour une routine. */
  modifierTache(id) {
    const x = trouverTache(id),
      genre = genreDe(id);
    vue.tache = id;
    formulaire(
      'tache',
      genre === 'habitude' ? 'Modifier ma routine' : 'Modifier ma tâche',
      champsTache({ ...x, h: heureDe(id) }),
      'Enregistrer',
    );
    $('form', feuille).insertAdjacentHTML(
      'afterend',
      `<div class="rang">${genre === 'habitude' ? `<button class="lien" data-a="aller" data-id="semaine">${ic('date')}Changer ses jours</button>` : ''}<button class="lien" data-a="supprimer" data-id="${genre}.${id}">${ic('poubelle')}Supprimer</button></div>`,
    );
    return false;
  },
  /* — « Ajouter ou modifier mes tâches » : tout ce qui est prévu aujourd'hui, au même endroit. */
  gererTaches() {
    const L = tachesDuJour()
      .filter((x) => trouverTache(x.id))
      .sort((a, b) => (a.debut ?? 1e4) - (b.debut ?? 1e4));
    ouvrir(
      `<h2 style="font-size:24px">Mes tâches</h2><button class="verre principal large" data-a="planifier" data-id="auj">${ic('plus')}Ajouter une tâche</button>${L.length ? `<p class="p">Touche une tâche pour la modifier.</p><div>${L.map((x) => `<button class="coche" data-a="modifierTache" data-id="${x.id}"><span><b>${net(x.t)}</b><small>${[heureDe(x.id), heures(x.min)].filter(Boolean).join(' · ')}</small></span>${ic('droite')}</button>`).join('')}</div>` : '<p class="p">Rien de prévu aujourd’hui pour le moment.</p>'}${BFERMER}`,
    );
    return false;
  },
});

Object.assign(ENVOIS, {
  tache(f) {
    const x = trouverTache(vue.tache),
      t = f.t.trim();
    if (!t) return false;
    Object.assign(x, { t, note: f.note.trim(), min: +f.m, e: f.evo });
    if ('date' in f) x.date = f.date;
    if (f.phase) x.phase = f.phase;
    /* l'heure écrite dans le formulaire compte plus que celle d'avant : on change donc le jour d'abord */
    const avant = heureDe(x.id);
    if (f.quand) deplacer(x, jourChoisi(f));
    /* l'heure : on n'y touche que si elle a changé, pour garder un décalage prévu aujourd'hui seulement */
    if (f.quand === 'tard') delete S.heures[x.id];
    else if (f.h !== avant) {
      if (f.h) S.heures[x.id] = f.h;
      else delete S.heures[x.id];
      if (S.decale) delete S.decale.heures[x.id];
    }
    dire('C’est enregistré.');
  },
});
