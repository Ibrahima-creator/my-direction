/* =====================================================================
   ACTIONS.JS : les boutons de la partie Apprendre
   ===================================================================== */
import { $, net } from '../../noyau/outils.js';
import { auj } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ACTIONS, ENVOIS, SUPPRIMABLES } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { BFERMER, champ, dire, feuille, formulaire, ouvrir } from '../../composants/fenetres.js';
import { faits } from '../taches/regles.js';
import { essais, lienYoutube } from './regles.js';

Object.assign(ACTIONS, {
  /* — Les conseils : ouvrir la liste, filtrer, ajouter ou retirer la petite action. */
  versConseils(id) {
    vue.conseils = id;
    location.hash = 'conseils';
  },
  filtreConseils(id) {
    vue.conseils = vue.conseils === id ? '' : id;
  },
  essayer(id) {
    const L = essais(),
      non = L.includes(id);
    S.essais = { [auj()]: non ? L.filter((x) => x !== id) : [...L, id] };
    if (non) delete faits()['c-' + id];
    dire(non ? 'Retirée de ta journée.' : 'Ajoutée à ta journée.');
  },
  /* — Apprendre : cocher une étape. « Faire une synthèse » demande d'abord d'écrire.
     C'est la 4e étape, donc le numéro 3 : en JavaScript, on compte à partir de 0. */
  pasAppris(i) {
    const p = S.apprendre.pas[i];
    if (+i === 3 && !p[1]) {
      formulaire(
        'synthese',
        'Ma synthèse',
        `<label for="t">Avec tes mots, sans regarder<textarea id="t" name="t" style="min-height:130px" required></textarea></label>`,
        'Enregistrer',
      );
      return false;
    }
    p[1] = p[1] ? 0 : 1;
  },
  /* Les cartes : montrer la réponse, puis passer à la suivante. */
  reponse() {
    vue.reponse = true;
  },
  carte(id) {
    vue.reponse = false;
    vue.carte++;
    dire(id ? 'Elle reviendra plus tard.' : 'Bien. Une de plus.');
  },
  /* Les contenus : voir la liste d'un type, ajouter. Les livres et les vidéos ont leur propre écran. */
  vueLecture(id) {
    vue.lecture = id;
  },
  /* Ajouter ou modifier une chaîne YouTube. */
  chaine(i) {
    const c = S.chaines[i] || { t: '', l: '', d: '' };
    vue.chaine = +i;
    formulaire(
      'chaine',
      'Une chaîne qui m’inspire',
      champ('t', 'Son nom', c.t, 'required maxlength="60"') +
        champ('l', 'Le lien YouTube', c.l, 'required inputmode="url" autocapitalize="none" autocomplete="off" placeholder="youtube.com/@nom"') +
        '<p class="p">Sur YouTube : ouvre la chaîne, touche Partager, puis Copier le lien.</p>' +
        champ('d', 'Ce qu’elle m’apporte (facultatif)', c.d, 'maxlength="80"') +
        '<p class="erreur" role="alert"></p>',
      'Garder',
    );
    return false;
  },
  contenus(k) {
    if (k === 'Livre' || k === 'Vidéo') {
      vue.conseils = '';
      vue.lecture = 'articles';
      location.hash = k === 'Livre' ? 'conseils' : 'videos';
      return;
    }
    const L = S.apprendre.ressources.filter((r) => r[0] === k);
    ouvrir(
      `<h2 style="font-size:24px">${k === 'Synthèse' ? 'Mes synthèses' : k === 'Cours' ? 'Mes cours' : 'Mes ' + k.toLowerCase() + 's'}</h2>${L.map((r) => `<p>${net(r[1])}</p>`).join('') || '<p>Rien ici pour le moment.</p>'}<div class="rang">${BFERMER}<button class="verre" data-a="ressource" data-id="${k}">${ic('plus')}Ajouter</button></div>`,
    );
    return false;
  },
  ressource(k) {
    formulaire(
      'ressource',
      'Ajouter un contenu',
      `<label for="k">Type<select id="k" name="k">${['Livre', 'Vidéo', 'Cours', 'Podcast', 'Note', 'Synthèse'].map((x) => `<option ${x === k ? 'selected' : ''}>${x}</option>`).join('')}</select></label>` +
        champ('t', 'Titre ou idée', '', 'required maxlength="120"'),
      'Ajouter',
    );
    return false;
  },
});

Object.assign(SUPPRIMABLES, {
  contenu: {
    trouver: (i) => S.apprendre.ressources[i][1],
    effet: 'Ce contenu sera retiré de ta liste.',
    enlever: (i) => S.apprendre.ressources.splice(i, 1),
  },
  chaine: {
    trouver: (i) => S.chaines[i].t,
    effet: 'Cette chaîne sera retirée de tes inspirations.',
    enlever: (i) => S.chaines.splice(i, 1),
  },
});

Object.assign(ENVOIS, {
  chaine(f) {
    const l = lienYoutube(f.l);
    if (!l || !f.t.trim()) {
      $('.erreur', feuille).textContent = 'Ce lien ne vient pas de YouTube. Il ressemble à youtube.com/@nom.';
      $('#l').focus();
      return false;
    }
    S.chaines[vue.chaine] = { t: f.t.trim(), l, d: f.d.trim() };
    dire('Chaîne gardée.');
  },
  synthese(f) {
    S.apprendre.pas[3][1] = 1;
    S.apprendre.ressources.push(['Synthèse', f.t]);
    dire('Synthèse gardée.');
  },
  ressource(f) {
    S.apprendre.ressources.push([f.k, f.t]);
    dire('Contenu ajouté.');
  },
});
