/* =====================================================================
   ECRAN.JS : l’Accueil et la ligne du temps
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { net, pct } from '../../noyau/outils.js';
import { auj, dans, enHeure, enMin, heures, jolieDate } from '../../noyau/dates.js';
import { S, vue } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { goutte, ligneDouble } from '../../composants/boutons.js';
import { anneau, jauge } from '../../composants/jauges.js';
import { finJour, maintenant } from './horloge.js';
import { aReprendre, essentielDuJour, estAFaire, estFait } from '../taches/regles.js';
import { conseilDuJour } from '../apprendre/regles.js';
import { enRetard, tachesDuJour, toutDuJour } from './regles.js';
import { reaction } from '../taches/stickers.js';
import { ligneDate, lignePourquoi, ligneProjet, ligneReport, listeCourte } from '../taches/ecran.js';
import { etapesProjet, jourEtape, pourcentProjet, projetDe } from '../projets/regles.js';
import { contenuJour, nomJour, semaineAccueil } from '../direction/calendrier.js';
import { MARCHEUR, PAYSAGE } from './paysage.js';

/* Un petit mot sous la tâche la plus importante du jour, tant qu'elle n'est pas faite. */
const marque = (x) => (essentielDuJour()?.id === x.id ? '<small class="date proche premiere">La plus importante</small>' : '');
/* L'EXTENSION : toucher une tâche l'ouvre juste en dessous, sans fenêtre. On y trouve de quoi commencer,
   puis, si c'est une étape de projet, où en est ce projet et ce qui reste à y faire. Une seule est ouverte à la fois. */
const extension = (x) => {
  if (vue.deplie !== x.id) return '';
  /* c- : une petite action venue d'un conseil. Elle n'a pas de minuteur. */
  const conseil = x.id.startsWith('c-'),
    p = projetDe(x.projet),
    g = S.buts.find((y) => y.id === x.but),
    /* les trois prochaines étapes, sans celle qu'on regarde */
    autres = p ? etapesProjet(p).filter((y) => estAFaire(y) && y.id !== x.id) : [],
    n = p ? pourcentProjet(p) : 0;
  return `<div class="extension">${lignePourquoi(x)}${x.note ? `<p>${net(x.note)}</p>` : ''}${estFait(x.id) || conseil ? '' : `<div class="rang"><button class="verre principal" style="flex:1" data-a="lancerLigne" data-id="${x.id}">${ic('jouer')}Commencer</button><button class="verre" data-a="lancer5Ligne" data-id="${x.id}">Juste 5 min</button></div>`}
${p ? `<p><small>Cette tâche fait avancer ton projet</small><br><b>${net(p.t)}</b></p><div class="lig"><div style="flex:1">${jauge(n)}</div><b>${n} %</b></div>${autres.length ? `<div><small>Encore à faire dans ce projet</small><ul>${autres.slice(0, 3).map((y) => `<li>${net(y.t)}${jourEtape(y) ? `<small> · ${jourEtape(y)}</small>` : ''}</li>`).join('')}${autres.length > 3 ? `<li><small>et ${autres.length - 3} de plus</small></li>` : ''}</ul></div>` : estFait(x.id) ? '' : '<p class="p">C’est la dernière étape écrite.</p>'}` : g ? `<p><small>Pour ton objectif</small><br><b>${net(g.t)}</b></p>` : ''}
<div class="rang">${p ? `<button class="lien" data-a="ouvrirProjet" data-id="${p.id}">Voir le projet</button>` : ''}<button class="lien" data-a="ouvrirTache" data-id="${x.id}" aria-label="Modifier ou reporter ${net(x.t)}">${conseil ? 'Voir le conseil' : 'Modifier ou reporter'}</button></div></div>`;
};
/* L'humeur du personnage : heureux si c'est fait, fâché si l'heure est passée. Un jour allégé, il ne gronde pas. */
const humeur = (x) => reaction(x, estFait(x.id) ? 'heureux' : S.mode === 'normal' && x.fin !== null && x.fin <= maintenant() ? 'fache' : '');
const ouverte = (x) => `aria-expanded="${vue.deplie === x.id}"`;
/* Le dessin de la ligne : réveil, tâches, temps libre, maintenant, coucher. */
export const ligneDuTemps = () => {
  const T = tachesDuJour(),
    M = maintenant(),
    A = T.filter((x) => x.debut === null && !estFait(x.id)),
    L = T.filter((x) => x.debut !== null).sort((a, b) => a.debut - b.debut),
    debut = enMin(S.reveil),
    fin = finJour(),
    prevu = L.reduce((s, x) => s + x.min, 0),
    /* ce qui reste jusqu'au coucher, moins les tâches encore à faire */
    libre =
      fin -
      Math.max(M, debut) -
      T.filter((x) => !estFait(x.id)).reduce((s, x) => s + (x.debut === null || x.fin <= M ? x.min : x.fin - Math.max(M, x.debut)), 0);
  const repere = (heure, icone, texte) =>
    `<li class="repere"><time>${heure}</time><span class="pic">${ic(icone)}</span><button data-a="nuit" aria-label="${texte} à ${heure}, changer l’heure"><b>${texte}</b></button></li>`;
  const ici = `<li class="ici"><time>${enHeure(M)}</time><span>Maintenant</span></li>`;
  /* Le vide entre deux tâches. S'il contient l'heure actuelle, on y place « Maintenant ».
     Le temps libre déjà passé n'est pas affiché : il ne sert plus. */
  const vide = (de, a) => {
    const n = a - Math.max(de, M);
    return (
      (M >= de && M < a ? ici : '') +
      (de - a > 0
        ? `<li class="libre"><span>Se chevauchent de ${heures(de - a)}</span></li>`
        : n >= 15
          ? `<li class="libre"><span>${heures(n)} de libre</span></li>`
          : '')
    );
  };
  let bout = debut;
  const lignes = L.map((x) => {
    const ok = estFait(x.id),
      encours = M >= x.debut && M < x.fin && !ok,
      passe = x.fin <= M && !ok,
      R = humeur(x);
    const li =
      vide(bout, x.debut) +
      `<li class="${ok ? 'fait' : encours ? 'encours' : ''} ${R.etat || ''}" data-placee style="--c:var(--${x.e});--h:${Math.min(144, Math.max(46, Math.round(34 + x.min * 0.7)))}px"><time>${enHeure(x.debut)}</time><span class="pilule">${R.sticker || ic(EVOLUTIONS[x.e].icone)}</span><button data-a="deplier" data-id="${x.id}" ${ouverte(x)}><small>${heures(x.min)}, jusqu’à ${enHeure(x.fin)}</small><b>${net(x.t)}</b>${R.mot || ''}${ligneProjet(x)}${marque(x)}${ok ? '' : ligneReport(x)}${encours ? '<small class="date proche">En ce moment</small>' : passe && !R.mot ? '<small>Heure passée</small>' : ''}</button><button class="rond-ok" data-a="fait" data-id="${x.id}" aria-pressed="${ok}" aria-label="${net(x.t)}, ${ok ? 'fait' : 'à faire'}">${ic('ok')}</button></li>${vue.deplie === x.id ? `<li class="depliee">${extension(x)}</li>` : ''}`;
    /* « Maintenant » pendant une tâche déjà cochée : on le montre juste après */
    const apres = ok && M >= x.debut && M < x.fin && M >= bout ? ici : '';
    bout = Math.max(bout, x.fin);
    return li + apres;
  }).join('');
  return `<div class="liste" id="ligne"><p class="p">Prévu : ${heures(prevu)}. ${libre > 0 ? `Il te reste ${heures(libre)} de libre.` : M < fin ? 'Il ne reste plus assez de temps pour tout : garde l’essentiel.' : ''}${prevu > (fin - debut) * 0.6 ? ' Ta journée est très pleine : garde l’essentiel, le reste peut attendre.' : ''}</p>
<ol class="temps">${M < debut ? ici : ''}${repere(S.reveil, 'soleil', 'Réveil')}${lignes}${vide(bout, fin)}${repere(S.coucher, 'lune', 'Coucher')}${M >= fin ? ici : ''}</ol>
${enRetard().length ? `<button class="verre" data-a="replacer">Replacer ce qui est en retard</button>` : ''}
${A.length ? `<div class="sansdate"><h2>Sans heure</h2>${A.map((x) => `<div class="lig"><button style="flex:1" data-a="deplier" data-id="${x.id}" ${ouverte(x)}><b>${net(x.t)}</b><br><small>${heures(x.min)}</small>${x.projet ? '<br>' + ligneProjet(x) : ''}${marque(x)}</button><button class="verre petit" data-a="heure" data-id="${x.id}" aria-label="Choisir l’heure de ${net(x.t)}">Choisir</button></div>${extension(x)}`).join('')}${A.length > 1 ? '<button class="verre" data-a="placerTout">Tout placer pour moi</button>' : ''}</div>` : ''}
</div>`;
};

/* LA LISTE SIMPLE : les mêmes tâches, dans le même ordre, sans les heures. Ce qui est fait passe en bas. */
const listeDuJour = () => {
  const rang = (x) => (estFait(x.id) ? 1e5 : 0) + (x.debut ?? 1e4);
  return `<div>${tachesDuJour()
    .sort((a, b) => rang(a) - rang(b))
    .map((x) =>
      ligneDouble('deplier', 'fait', {
        ...x,
        ...humeur(x),
        ouverte: vue.deplie === x.id,
        ok: estFait(x.id),
        placee: x.debut !== null,
        sous: heures(x.min),
        plus: ligneProjet(x) + marque(x) + (estFait(x.id) ? '' : ligneReport(x)) + ligneDate(x),
      }) + extension(x),
    )
    .join('')}</div>`;
};

/* À REPRENDRE : ce qui était prévu avant et n'a pas été fait. Rien ne bouge tant que la personne n'a pas choisi. */
const reprise = () => {
  const L = aReprendre();
  if (!L.length) return '';
  return `<section class="carte" id="reprendre"><h2>À reprendre</h2><p class="p">${L.length > 1 ? 'Ces tâches n’ont pas été faites. Touche une tâche pour choisir quoi en faire' : 'Cette tâche n’a pas été faite. Touche-la pour choisir quoi en faire'}, ou coche-la si elle est faite.</p>
${listeCourte(L.map((x) => ligneDouble('reporter', 'fait', { ...x, ...reaction(x, 'fache'), ok: false, plus: ligneProjet(x), sous: `Prévue ${x.jour === dans(-1) ? 'hier' : 'le ' + jolieDate(x.jour)} · ${heures(x.min)}` })))}
<button class="verre large" data-a="toutReprendre">${L.length > 1 ? 'Tout reprendre aujourd’hui' : 'La reprendre aujourd’hui'}</button></section>`;
};

Object.assign(ECRANS, {
  /* L'ACCUEIL : la bannière (bonjour, conseil du jour, phrase), la semaine, puis les tâches, puis de quoi ajuster. */
  accueil() {
    /* T : tout ce qui est prévu aujourd'hui, n : combien de faites, C : le conseil. */
    const T = toutDuJour(),
      n = T.filter((x) => estFait(x.id)).length,
      C = conseilDuJour();
    const progres = `<div class="lig progres"><button class="verre principal" data-a="planifier" data-id="auj">${ic('plus')}Ajouter une tâche</button>${T.length ? anneau(pct(n, T.length)) : ''}</div>`,
      vide = `<p>Rien de prévu aujourd’hui. Ajoute une première tâche, celle qui compte le plus.</p>`,
      /* après « J'ai pris du retard », une partie des tâches attend : on le dit, avec le moyen de tout revoir */
      allegee = `<div class="lig"><p class="p" style="flex:1">Journée allégée : le reste attend.</p><button class="lien" data-a="toutRevoir">Tout revoir</button></div>`;
    /* aujourd'hui : ce qui attend, la journée, puis de quoi ajuster. Un autre jour n'affiche que ses tâches. */
    const aujourdhui = `${reprise()}<section class="carte demi" id="journee"><h2>Ma journée</h2>
${S.mode === 'normal' ? '' : allegee}${progres}${T.length ? '' : vide}
${goutte('vueJour', [['liste', 'Liste simple'], ['ligne', 'Par heure']], S.vueJour, 'vueJour')}
${S.glisse || tachesDuJour().filter((x) => !estFait(x.id)).length < 2 ? '' : '<p class="p">Pour déplacer une tâche, garde le doigt dessus, puis glisse-la.</p>'}
${S.vueJour === 'ligne' ? ligneDuTemps() : listeDuJour()}</section>
<section class="carte demi"><h2>Besoin d’ajuster ?</h2><div class="rang"><button class="verre" data-a="retard">J’ai pris du retard</button><button class="verre" data-a="bilan">Bilan du soir</button></div></section>`;
    return `<div class="ciel">${PAYSAGE()}<div><h1>Bonjour${S.nom ? ' ' + net(S.nom) : ''}</h1><p>${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
<button class="conseil" data-a="aller" data-id="conseil-${C.id}"><small>Le conseil du jour</small><b>${net(C.t)}${ic('droite')}</b></button>
<p class="pensee"><span>J'avance chaque jour, à mon rythme.</span>${MARCHEUR()}</p></div></div>
${semaineAccueil(vue.jour || auj())}
${vue.jour ? `<section class="carte" id="journee"><h2>${nomJour(vue.jour)}</h2>${contenuJour(vue.jour)}</section>` : aujourdhui}`;
  },
});
