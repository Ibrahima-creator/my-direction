/* =====================================================================
   ECRAN.JS : l’accueil de départ, une question par écran
   ===================================================================== */
import { EVOLUTIONS, PROFILS } from '../../contenu/depart.js';
import { net } from '../../noyau/outils.js';
import { heures } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { choix, choixCase } from '../../composants/boutons.js';

/* Un écran = une fonction qui renvoie du HTML. Son nom est aussi son adresse : #objectifs affiche objectifs(). */
/* L'accueil de départ : la question en cours (pas) et les réponses, pas encore gardées. */
/* ordre : les évolutions cochées, de la 1re à la dernière. taches : les 2 ou 3 choses à faire aujourd'hui. */
const arrVide = () => ({
  pas: 1,
  nom: S.nom,
  profil: '',
  ordre: [],
  reveil: S.reveil,
  coucher: S.coucher,
  taches: [
    { t: '', min: 30 },
    { t: '', min: 30 },
    { t: '', min: 30 },
  ],
});
export let arr = arrVide();
/* Repartir de réponses vides. */
export const recommencer = () => {
  arr = arrVide();
};
const AIDES_EVO = {
  phy: 'Bouger, dormir, bien manger',
  men: 'Apprendre, se concentrer',
  spi: 'Se recentrer, prier, méditer',
  emo: 'Se sentir bien, avec les autres aussi',
};

Object.assign(ECRANS, {
  /* L'ACCUEIL DE DÉPART : cinq questions, une par écran, et « Passer » toujours visible. */
  bienvenue() {
    const n = arr.pas,
      TITRES = ['Comment t’appelles-tu ?', 'Tu l’utilises pour quoi ?', 'Par quoi <span style="white-space:nowrap">veux-tu</span> commencer ?', 'Ta journée va de quand à quand ?', 'Qu’as-tu à faire aujourd’hui ?'],
      AIDES = [
        'Cinq petites questions, et ta première journée est prête.',
        'Je choisis des exemples qui te ressemblent.',
        'Ce sont des exemples pour démarrer. Tu pourras écrire tes propres tâches ensuite.</p><p class="p">Coche dans l’ordre : la première cochée passera en premier. Les autres restent là.',
        'Je garde tes tâches entre ton réveil et ton coucher.',
        'Écris deux ou trois tâches, pas plus. Je les place dans ta journée et je te propose par laquelle commencer.',
      ];
    const corps = [
      () =>
        `<form data-f="arrivee"><label for="arr">Mon prénom (facultatif)<input id="arr" name="n" value="${net(arr.nom)}" maxlength="24" autocomplete="given-name" enterkeyhint="next"></label></form>`,
      () =>
        Object.entries(PROFILS)
          .map(([k, p]) => choix('arrProfil', k, p.icone, p.nom, p.aide, arr.profil === k))
          .join(''),
      () =>
        Object.entries(EVOLUTIONS)
          .map(([k, e]) => choixCase('arrEvo', k, e.icone, e.nom, AIDES_EVO[k], arr.ordre.indexOf(k) + 1))
          .join(''),
      () =>
        `<form class="champs" data-f="arrivee"><label for="arrR">Je me réveille à<input id="arrR" type="time" value="${arr.reveil}" data-arr="reveil"></label><label for="arrC">Je me couche à<input id="arrC" type="time" value="${arr.coucher}" data-arr="coucher"></label><button hidden></button></form>`,
      () =>
        `<form class="champs" data-f="arrivee">${arr.taches
          .map(
            (x, i) =>
              `<div class="tache"><label for="arrT${i}">Tâche ${i + 1}${i === 2 ? ' (facultatif)' : ''}<input id="arrT${i}" value="${net(x.t)}" maxlength="60" autocomplete="off" enterkeyhint="${i < 2 ? 'next' : 'done'}" placeholder="${i ? '' : 'Ex. ' + net(PROFILS[arr.profil].priorites[1].t)}" data-arrt="${i}"></label><label for="arrM${i}">Durée<select id="arrM${i}" data-arrm="${i}">${[15, 30, 45, 60, 90, 120, 180].map((m) => `<option value="${m}" ${m === x.min ? 'selected' : ''}>${heures(m)}</option>`).join('')}</select></label></div>`,
          )
          .join('')}<button hidden></button></form><p class="p">Rien à noter ? Laisse vide : je mets des exemples.</p>` +
        /* on prévient seulement la personne qui a déjà ses propres tâches */
        (S.accueilli
          ? '<p class="p">« C’est parti » remplace tes tâches, tes habitudes, tes objectifs et tes projets. Touche « Passer » pour garder les tiens.</p>'
          : ''),
    ][n - 1]();
    return `<div class="bienvenue"><div class="lig"><div class="pas" role="img" aria-label="Question ${n} sur 5">${TITRES.map((_, i) => `<i class="${i < n ? 'ok' : ''}"></i>`).join('')}</div><button class="lien" data-a="arrPasser">Passer</button></div>
<div><h1>${TITRES[n - 1]}</h1><p class="p">${AIDES[n - 1]}</p></div>
${corps}
<div class="lig">${n > 1 ? '<button class="verre" data-a="arrMoins">Retour</button>' : ''}<button class="verre fort" data-a="arrPlus">${n < 5 ? 'Continuer' : 'C’est parti'}</button></div></div>`;
  },
});
