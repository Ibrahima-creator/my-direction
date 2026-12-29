/* =====================================================================
   AJOUT.JS : la fenêtre « Ajouter une tâche »
   Une seule question décide du reste : une fois, une routine, ou un objectif ?
   ===================================================================== */
import { EVOLUTIONS, JOURS, JOURS_LONGS } from '../../contenu/depart.js';
import { $ } from '../../noyau/outils.js';
import { auj } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { deviner } from '../../noyau/deviner.js';
import { ACTIONS, ENVOIS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { champ, dire, formulaire } from '../../composants/fenetres.js';
import { creerRoutine, dateDe, dureeDe } from '../direction/regles.js';
import { ajouterTache } from './regles.js';
import { champPourquoi, choixDuree, choixQuand, jourChoisi, minutes } from './ecran.js';
import { direPlace } from './actions.js';

/* Des cases à toucher, côte à côte. type : radio (un seul choix) ou checkbox (plusieurs). */
const cases = (type, L) => L.map(([nom, valeur, texte, coche, dit]) => `<label class="case-texte"><input type="${type}" name="${nom}" value="${valeur}" ${coche ? 'checked' : ''} ${dit ? `aria-label="${dit}"` : ''}>${texte}</label>`).join('');
/* Un groupe de champs. pour : les sortes de tâches qui l'affichent. */
const groupe = (pour, titre, contenu) => `<fieldset class="groupe" data-pour="${pour}"><legend>${titre}</legend>${contenu}</fieldset>`;

const SORTES = [
  ['une', 'Une fois'],
  ['routine', 'Une routine'],
  ['but', 'Un objectif'],
];
/* Pour quand est l'objectif : d'abord le court terme, puis le long terme. */
const ECHEANCES = `<label for="h_but">Pour quand ?<select id="h_but" name="h_but"><optgroup label="Court terme"><option value="jour">Aujourd’hui</option><option value="semaine" selected>Dans 1 semaine</option><option value="mois">Dans 1 mois</option></optgroup><optgroup label="Long terme"><option value="trois">Dans 3 mois</option><option value="six">Dans 6 mois</option><option value="long">Dans 1 an</option></optgroup></select></label>`;

/* N'afficher que les champs utiles. Un groupe caché est aussi éteint : il ne bloque pas « Ajouter ». */
const adapter = (f) => {
  const sorte = f.sorte.value,
    duJour = sorte === 'but' && f.h_but.value === 'jour',
    jours = !!$('.sept :checked', f);
  f.querySelectorAll('[data-pour]').forEach((g) => {
    let voir = g.dataset.pour.split(' ').includes(sorte);
    if (g.id === 'joursAjout') voir &&= !duJour;
    /* un objectif sans jours n'a pas besoin d'heure ni de durée : il va seulement dans Objectifs */
    if (g.id === 'momentAjout') voir &&= sorte !== 'but' || duJour || jours;
    g.hidden = g.disabled = !voir;
  });
  $('#aideJours').textContent =
    sorte === 'but' ? 'Facultatif. Si tu choisis des jours, l’objectif se place tout seul dans tes journées.' : 'Touche un ou plusieurs jours.';
  if (jours || sorte !== 'routine') $('#erreurJours').textContent = '';
};
const formAjout = (e) => e.target.closest?.('form[data-f=planifier]');
document.addEventListener('change', (e) => {
  const f = formAjout(e);
  if (!f) return;
  /* la personne a choisi l'évolution elle-même : on ne devine plus à sa place */
  if (e.target.name === 'evo') f.dataset.choisie = 1;
  adapter(f);
});
/* Pendant qu'on écrit le titre, l'évolution qui correspond se coche toute seule. */
document.addEventListener('input', (e) => {
  const f = formAjout(e);
  if (f?.evo && e.target.id === 't' && !f.dataset.choisie) f.evo.value = deviner(e.target.value).e;
});

Object.assign(ACTIONS, {
  /* — Ajouter une tâche. Le même formulaire partout. Depuis l'Accueil (« auj »), le jour proposé est aujourd'hui.
     Depuis un objectif (« but.g1 »), elle garde le lien avec lui. Depuis le calendrier (« jour.2026-12-30 »), c'est ce jour-là. */
  planifier(id = '') {
    const but = id.startsWith('but.') ? id.slice(4) : '',
      jour = id.startsWith('jour.') ? id.slice(5) : auj();
    formulaire(
      'planifier',
      'Ajouter une tâche',
      champ('t', 'Quelle tâche ?', '', 'required maxlength="90" autocomplete="off"') +
        champPourquoi() +
        /* sous un objectif, on n'en crée pas un autre : les étapes ont leur propre bouton */
        `<fieldset class="groupe"><legend>C’est…</legend><div class="trois">${cases('radio', SORTES.filter(([k]) => !but || k !== 'but').map(([k, t]) => ['sorte', k, t, k === 'une']))}</div></fieldset>` +
        `<fieldset class="groupe" data-pour="une">${choixQuand(jour)}</fieldset>` +
        `<fieldset class="groupe" data-pour="but" hidden disabled>${ECHEANCES}</fieldset>` +
        `<fieldset class="groupe" data-pour="routine but" id="joursAjout" hidden disabled><legend>Quels jours ?</legend><div class="sept">${cases('checkbox', JOURS.map((j, i) => ['j' + i, '1', j, false, JOURS_LONGS[i]]))}</div><p class="p" id="aideJours"></p><p class="erreur" id="erreurJours" role="alert"></p><button type="button" class="lien" data-a="tousLesJours">${ic('date')}Tous les jours</button></fieldset>` +
        `<fieldset class="groupe" data-pour="une routine but" id="momentAjout">${choixDuree(30)}${champ('h', 'À quelle heure ? (facultatif)', '', 'type="time"')}</fieldset>` +
        (but
          ? `<input type="hidden" name="but" value="${but}">`
          : groupe('une routine but', 'Dans quelle évolution ?', `<div class="deux">${cases('radio', Object.entries(EVOLUTIONS).map(([k, x]) => ['evo', k, `<span style="--c:var(--${k})">${ic(x.icone)}</span>${x.nom}`, k === 'men']))}</div>`)),
      'Ajouter',
    );
    return false;
  },
  /* Cocher les sept jours d'un coup. */
  tousLesJours() {
    const f = $('form[data-f=planifier]');
    f.querySelectorAll('.sept input').forEach((x) => (x.checked = true));
    adapter(f);
    return false;
  },
});

Object.assign(ENVOIS, {
  planifier(f) {
    const t = f.t.trim();
    if (!t) return false;
    const parent = S.buts.find((g) => g.id === f.but),
      e = parent?.e || f.evo,
      min = minutes(f),
      j = JOURS.map((_, i) => (f['j' + i] ? '1' : '0')).join(''),
      desJours = j.includes('1'),
      noms = JOURS_LONGS.filter((_, i) => j[i] === '1'),
      dits = noms.length === 7 ? 'tous les jours' : noms.join(', '),
      /* rien d'écrit : on ne garde pas un champ vide */
      pourquoi = f.pourquoi.trim() ? { pourquoi: f.pourquoi.trim() } : {},
      id = Date.now().toString(36);
    /* UNE ROUTINE : elle revient les jours choisis. */
    if (f.sorte === 'routine') {
      if (!desJours) {
        $('#erreurJours').textContent = 'Choisis au moins un jour.';
        return false;
      }
      S.habitudes.push({ id: 'r' + id, t, e, min, j, but: parent?.id || '', ...pourquoi });
      if (f.h) S.heures['r' + id] = f.h;
      return dire(`Routine ajoutée : ${dits}.`);
    }
    /* UN OBJECTIF : il va dans Objectifs. Avec des jours, sa routine se place aussi dans les journées. */
    if (f.sorte === 'but' && f.h_but !== 'jour') {
      const g = { id: 'b' + id, h: f.h_but, e, t, but: '', date: dateDe(f.h_but), ...(pourquoi.pourquoi ? { ech: [pourquoi.pourquoi, '', '', '', ''] } : {}) };
      S.buts.push(g);
      if (desJours) {
        const r = creerRoutine(g, j, min);
        if (f.h) S.heures[r.id] = f.h;
      }
      return dire(`Ajouté dans Objectifs, « ${dureeDe(g.h).titre} »${desJours ? `, et dans tes journées : ${dits}` : ''}.`);
    }
    /* UNE SEULE FOIS, ou un objectif pour aujourd'hui : une tâche. */
    const jour = f.sorte === 'but' ? auj() : jourChoisi(f),
      x = ajouterTache({ t, min, jour, e, ...(parent ? { but: parent.id } : {}), ...pourquoi });
    if (f.h && jour) S.heures[x.id] = f.h;
    direPlace(x);
  },
});
