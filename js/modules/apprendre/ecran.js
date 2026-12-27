/* =====================================================================
   ECRAN.JS : Apprendre, les articles et livres, les vidéos
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { ARTICLES } from '../../contenu/articles.js';
import { net } from '../../noyau/outils.js';
import { S, vue } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { bRetour, coche, goutte, quatre, tete } from '../../composants/boutons.js';
import { anneauEtapes } from '../../composants/jauges.js';
import { essais } from './regles.js';

Object.assign(ECRANS, {
  /* APPRENDRE : parcours, conseils, cinq étapes, carte pour se tester, contenus. */
  apprendre() {
    /* c : la question affichée. n : étapes faites. nb : nombre de contenus d'un type. */
    const A = S.apprendre,
      c = A.cartes[vue.carte % A.cartes.length],
      n = A.pas.filter((x) => x[1]).length,
      nb = (t) => A.ressources.filter((r) => r[0] === t).length;
    return (
      tete(
        'Apprendre',
        `<button class="verre rond" data-a="ressource" data-id="Livre" aria-label="Ajouter une ressource">${ic('plus')}</button>`,
      ) +
      `<section class="carte livre"><small>Mon parcours en cours</small><h2 style="font-size:23px">${net(A.sujet)}</h2><p>${net(A.intention)}</p></section>
<section class="carte demi"><h2>Apprendre pour agir</h2><div class="lig">${anneauEtapes(n, A.pas.length)}<p style="flex:1">${n === A.pas.length ? '<b>Bravo, tu es passé à l’action.</b>' : `<small>Prochaine étape</small><br><b>${net(A.pas.find((x) => !x[1])[0])}</b>`}</p></div><div>${A.pas.map((x, i) => coche('pasAppris', i, x[0], '', x[1], `<b class="num">${i + 1}</b>`)).join('')}</div></section>
<section class="carte demi"><h2>Me tester sans regarder</h2><p style="font-weight:650;font-size:18px">${net(c[0])}</p>${vue.reponse ? `<p>${net(c[1])}</p><div class="rang"><button class="verre" data-a="carte">Je savais</button><button class="verre" data-a="carte" data-id="revoir">À revoir</button></div>` : `<button class="verre" data-a="reponse">Voir la réponse</button>`}</section>
<section style="display:grid;gap:var(--e13)"><h2>Mes contenus</h2><div class="six">${[
        ['Livre', 'livre', 'Articles et livres'],
        ['Vidéo', 'video', 'Vidéos'],
        ['Cours', 'ecole', 'Cours'],
        ['Note', 'note', 'Notes'],
        ['Synthèse', 'etoile', 'Synthèses'],
        ['Podcast', 'cloche', 'Podcasts'],
      ]
        .map(
          ([k, i, t]) =>
            `<button class="verre" data-a="contenus" data-id="${k}">${ic(i)}<span>${t}</span><small>${k === 'Livre' ? ARTICLES.length + nb(k) : k === 'Vidéo' ? nb(k) + S.chaines.length || 'Vide' : nb(k) || 'Vide'}</small></button>`,
        )
        .join('')}</div></section>`
    );
  },
  /* ARTICLES ET LIVRES : les 17 conseils d'un côté, les livres de la personne de l'autre. */
  conseils() {
    const L = ARTICLES.filter((a) => !vue.conseils || a.e === vue.conseils),
      V = S.apprendre.ressources.map((x, i) => [...x, i]).filter((x) => x[0] === 'Livre');
    return (
      bRetour() +
      tete('Articles et livres') +
      goutte(
        'lecture',
        [
          ['articles', `Articles (${ARTICLES.length})`],
          ['livres', `Livres (${V.length})`],
        ],
        vue.lecture,
        'vueLecture',
      ) +
      (vue.lecture === 'livres'
        ? `<section class="carte"><h2>Mes livres</h2>${V.map((x) => `<div class="lig"><span class="pic">${ic('livre')}</span><b style="flex:1">${net(x[1])}</b><button class="verre rond petit" data-a="supprimer" data-id="contenu.${x[2]}" aria-label="Supprimer ${net(x[1])}">${ic('poubelle')}</button></div>`).join('') || '<p class="p">Aucun livre pour le moment.</p>'}<button class="verre" data-a="ressource" data-id="Livre">${ic('plus')}Ajouter un livre</button></section>`
        : quatre('filtreConseils', vue.conseils) +
          `<section class="carte"><div class="lig"><h2>${vue.conseils ? 'Évolution ' + EVOLUTIONS[vue.conseils].nom.toLowerCase() : 'Tous les articles'}</h2><span class="fin">${L.length}</span></div><div>${L.map((a) => `<button class="coche" data-a="aller" data-id="conseil-${a.id}"><span class="pic" style="flex:none">${ic(EVOLUTIONS[a.e].icone)}</span><span style="flex:1;font-weight:650">${net(a.t)}<small>${a.min} min${S.lus?.includes(a.id) ? ' · déjà lu' : ''}</small></span>${ic('droite')}</button>`).join('')}</div></section>`)
    );
  },
  /* VIDÉOS : trois chaînes YouTube qui inspirent la personne, puis ses autres vidéos. */
  videos() {
    const V = S.apprendre.ressources.map((x, i) => [...x, i]).filter((x) => x[0] === 'Vidéo');
    return (
      bRetour() +
      tete('Vidéos') +
      `<section class="carte"><h2>Mes trois inspirations</h2><p class="p">Choisis trois chaînes YouTube : des personnes que tu admires, ou qui parlent de ton domaine.</p>${[0, 1, 2]
        .map((i) => {
          const c = S.chaines[i];
          return c
            ? `<div class="chaine"><div class="lig"><span class="pic">${ic('video')}</span><span style="flex:1"><b>${net(c.t)}</b>${c.d ? `<br><small>${net(c.d)}</small>` : ''}</span></div><div class="rang"><a class="verre petit" href="${net(c.l)}" target="_blank" rel="noopener noreferrer">Voir la chaîne</a><button class="lien" data-a="chaine" data-id="${i}" aria-label="Modifier ${net(c.t)}">Modifier</button><button class="lien" data-a="supprimer" data-id="chaine.${i}" aria-label="Supprimer ${net(c.t)}">Supprimer</button></div></div>`
            : i === S.chaines.length
              ? `<button class="verre" data-a="chaine" data-id="${i}">${ic('plus')}Ajouter ma ${['première', 'deuxième', 'troisième'][i]} chaîne</button>`
              : '';
        })
        .join('')}</section>
<section class="carte"><h2>Mes autres vidéos</h2>${V.map((x) => `<div class="lig"><b style="flex:1">${net(x[1])}</b><button class="verre rond petit" data-a="supprimer" data-id="contenu.${x[2]}" aria-label="Supprimer ${net(x[1])}">${ic('poubelle')}</button></div>`).join('') || '<p class="p">Rien ici pour le moment.</p>'}<button class="verre" data-a="ressource" data-id="Vidéo">${ic('plus')}Ajouter une vidéo</button></section>`
    );
  },
  /* LA PAGE DE LECTURE : on retrouve l'article grâce à l'adresse, puis on affiche ses parties. */
  article() {
    /* suite : l'article suivant. ok : son action est-elle déjà dans la journée ? */
    const i = ARTICLES.findIndex((a) => '#conseil-' + a.id === location.hash),
      a = ARTICLES[i],
      suite = ARTICLES[(i + 1) % ARTICLES.length],
      ok = essais().includes(a.id);
    return `<article class="lecture">${bRetour()}<p class="p">${EVOLUTIONS[a.e].nom} · ${a.min} min</p><h1>${net(a.t)}</h1><p class="intro">${net(a.intro)}</p>${a.parts.map((p) => `<h2>${net(p.h)}</h2><p>${net(p.p)}</p>`).join('')}<p class="p">D’après ${net(a.src)}</p>
<section class="carte un"><small>La petite action</small><h2>${net(a.act)}</h2><button class="verre" data-a="essayer" data-id="${a.id}" aria-pressed="${ok}">${ic(ok ? 'ok' : 'plus')}${ok ? 'Dans ma journée' : 'Essayer aujourd’hui'}</button>${ok ? '<p class="p">Tu la retrouves sur l’Accueil. Touche encore pour la retirer.</p>' : ''}</section>
<button class="lien" data-a="aller" data-id="conseil-${suite.id}" style="text-align:start">Conseil suivant : ${net(suite.t)}${ic('droite')}</button></article>`;
  },
});
