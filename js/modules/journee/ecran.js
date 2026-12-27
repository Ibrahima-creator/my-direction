/* =====================================================================
   ECRAN.JS : l’Accueil et la ligne du temps
   ===================================================================== */
import { EVOLUTIONS } from '../../contenu/depart.js';
import { net, pct } from '../../noyau/outils.js';
import { enHeure, enMin, heures } from '../../noyau/dates.js';
import { S } from '../../noyau/etat.js';
import { ECRANS } from '../../noyau/registres.js';
import { ic } from '../../composants/icones.js';
import { coche, goutte, quatre } from '../../composants/boutons.js';
import { anneau } from '../../composants/jauges.js';
import { finJour, maintenant } from './horloge.js';
import { duree, essentielDuJour, estFait, estProche, MODES, planifiesDuJour, prioritesDuJour, quand } from '../taches/regles.js';
import { habitudesDuJour } from '../habitudes/regles.js';
import { conseilDuJour, essaisDuJour } from '../apprendre/regles.js';
import { enRetard, tachesDuJour, toutDuJour } from './regles.js';
import { ligneDate } from '../taches/ecran.js';
import { PAYSAGE } from './paysage.js';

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
      passe = x.fin <= M && !ok;
    const li =
      vide(bout, x.debut) +
      `<li class="${ok ? 'fait' : encours ? 'encours' : ''}" style="--c:var(--${x.e});--h:${Math.min(144, Math.max(46, Math.round(34 + x.min * 0.7)))}px"><time>${enHeure(x.debut)}</time><span class="pilule">${ic(EVOLUTIONS[x.e].icone)}</span><button data-a="heure" data-id="${x.id}"><small>${heures(x.min)}, jusqu’à ${enHeure(x.fin)}</small><b>${net(x.t)}</b>${x.report && !ok ? '<small>Reportée d’un autre jour</small>' : ''}${encours ? '<small class="date proche">En ce moment</small>' : passe ? '<small>Heure passée</small>' : ''}</button><button class="rond-ok" data-a="fait" data-id="${x.id}" aria-pressed="${ok}" aria-label="${net(x.t)}, ${ok ? 'fait' : 'à faire'}">${ic('ok')}</button></li>`;
    /* « Maintenant » pendant une tâche déjà cochée : on le montre juste après */
    const apres = ok && M >= x.debut && M < x.fin && M >= bout ? ici : '';
    bout = Math.max(bout, x.fin);
    return li + apres;
  }).join('');
  return `<div class="liste" id="ligne"><p class="p">Prévu : ${heures(prevu)}. ${libre > 0 ? `Il te reste ${heures(libre)} de libre.` : M < fin ? 'Il ne reste plus assez de temps pour tout : garde l’essentiel.' : ''}${prevu > (fin - debut) * 0.6 ? ' Ta journée est très pleine : garde l’essentiel, le reste peut attendre.' : ''}</p>
${enRetard().length ? `<button class="verre" data-a="replacer">Replacer ce qui est en retard</button>` : ''}
<ol class="temps">${M < debut ? ici : ''}${repere(S.reveil, 'soleil', 'Réveil')}${lignes}${vide(bout, fin)}${repere(S.coucher, 'lune', 'Coucher')}${M >= fin ? ici : ''}</ol>
${A.length ? `<div class="sansdate"><h2>Sans heure</h2>${A.map((x) => `<div class="lig"><span style="flex:1">${net(x.t)}<br><small>${EVOLUTIONS[x.e].nom} · ${heures(x.min)}</small></span><button class="verre petit" data-a="heure" data-id="${x.id}" aria-label="Choisir l’heure de ${net(x.t)}">Choisir</button></div>`).join('')}${A.length > 1 ? '<button class="verre" data-a="placerTout">Tout placer pour moi</button>' : ''}</div>` : ''}
</div>`;
};

Object.assign(ECRANS, {
  /* L'ACCUEIL */
  accueil() {
    /* T : tout, n : combien de faites, P : priorités, une : la prochaine, H : habitudes, E : essais, C : conseil. */
    const T = toutDuJour(),
      n = T.filter((x) => estFait(x.id)).length,
      P = prioritesDuJour(),
      une = essentielDuJour(),
      H = habitudesDuJour(),
      E = essaisDuJour(),
      C = conseilDuJour();
    /* Le pourcentage d'une évolution, ou « Repos » s'il n'y a rien de prévu. */
    const cachees = S.priorites.filter((p) => !P.includes(p) && !estFait(p.id) && estProche(p));
    const parEvo = (k) => {
      const L = T.filter((x) => x.e === k);
      return L.length ? pct(L.filter((x) => estFait(x.id)).length, L.length) + ' %' : 'Repos';
    };
    /* Les blocs qui changent de place selon la vue : heure par heure, ou liste. */
    const priorites = `<div class="liste"><div class="lig"><h2>${P.length > 1 ? 'Mes ' + P.length + ' priorités' : 'Ma priorité'}</h2><button class="lien fin" data-a="ajouter" aria-label="Ajouter une priorité">Ajouter</button></div><div>${P.map((p, i) => coche('fait', p.id, p.t, `${EVOLUTIONS[p.e].nom} · ${duree(p)} min`, estFait(p.id), `<b class="num">${i + 1}</b>`, ligneDate(p))).join('')}${planifiesDuJour().map((x) => coche('fait', x.id, x.t, `Planifiée · ${x.min} min`, estFait(x.id))).join('')}</div>${S.priorites.some((p) => !estFait(p.id)) ? `<button class="lien" data-a="dates">${ic('date')}Dates limites</button>` : ''}</div>`,
      progres = `<div class="lig progres">${anneau(pct(n, T.length))}<p><b>${n}</b> ${n > 1 ? 'terminées' : 'terminée'}<br><b>${T.length - n}</b> à faire</p><button class="lien fin" data-a="aller" data-id="progression">Ma semaine${ic('droite')}</button></div>`,
      habitudes = `<div class="liste"><div class="lig"><h2>Mes habitudes</h2><span class="fin">${H.filter((h) => estFait(h.id)).length}/${H.length}</span></div><div>${H.map((h) => coche('fait', h.id, h.t, h.min + ' min', estFait(h.id))).join('') || '<p class="p">Aucune habitude prévue aujourd’hui.</p>'}</div><button class="lien" data-a="aller" data-id="semaine">Changer les jours${ic('droite')}</button></div>`,
      evolutions = `<section style="display:grid;gap:var(--e13)"><h2>Mes quatre évolutions</h2>${quatre('evolution', null, parEvo)}</section>`,
      conseil = `<section class="carte demi"><small>Le conseil du jour</small><h2>${net(C.t)}</h2><button class="lien" data-a="aller" data-id="conseil-${C.id}">Lire en ${C.min} min${ic('droite')}</button>${E.length ? `<div><h2>J’essaie aujourd’hui</h2>${E.map((x) => coche('fait', x.id, x.t, EVOLUTIONS[x.e].nom, estFait(x.id))).join('')}</div>` : ''}</section>`,
      ajuster = `<section class="carte demi"><h2>Besoin d’ajuster ?</h2><div class="rang"><button class="verre" data-a="ecrire">${ic('plume')}Écrire mes tâches</button><button class="verre" data-a="retard">J’ai pris du retard</button><button class="verre" data-a="bilan">Bilan du soir</button></div></section>`;
    return `<div class="ciel">${PAYSAGE()}<div><h1>Bonjour${S.nom ? ' ' + net(S.nom) : ''}</h1><p>${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>
<p class="barre pensee">J'avance chaque jour, à mon rythme.</p>
<section class="carte un"><small>Ma journée est plutôt</small>${goutte(
      'mode',
      Object.entries(MODES).map(([k, m]) => [k, m[0]]),
      S.mode,
      'mode',
    )}${MODES[S.mode][1] ? `<p class="p">${MODES[S.mode][1]}</p>` : ''}${cachees.length ? `<p class="p"><b>À savoir :</b> ${cachees.map((p) => `${net(p.t)} (${quand(p.date).toLowerCase()})`).join(', ')}.</p>` : ''}
${une ? `<div class="essentiel"><div class="lig"><small>L’essentiel d’abord</small>${P.some((p) => !estFait(p.id) && p.id !== une.id) ? '<button class="lien fin" data-a="autreEssentiel" aria-label="Choisir une autre tâche">Changer</button>' : ''}</div><h2>${net(une.t)}</h2><p class="p">${[heures(duree(une)), quand(une.date)].filter(Boolean).join(' · ')}${S.essentiel?.id === une.id ? `. Proposée car ${S.essentiel.raison}` : ''}</p></div><div class="rang"><button class="verre" data-a="lancer" data-id="${une.id}">${ic('jouer')}Commencer</button><button class="verre" data-a="lancer5" data-id="${une.id}">Juste 5 minutes</button></div>` : !P.length && !planifiesDuJour().length ? `<div class="essentiel"><h2>Quel est ton essentiel aujourd’hui ?</h2><p class="p">Choisis une seule chose, celle qui compte le plus.</p></div><div class="rang"><button class="verre" data-a="ajouter">${ic('plus')}Choisir</button></div>` : `<div class="essentiel"><h2>L’essentiel est fait. Bravo.</h2><p class="p">Le reste est du bonus.</p></div>`}</section>
<section class="carte demi"><div class="lig"><h2>Ma journée</h2><button class="verre rond fin" data-a="planifier" data-id="auj" aria-label="Ajouter une tâche">${ic('plus')}</button></div>${progres}
${goutte('vueJour', [['ligne', 'Heure par heure'], ['liste', 'Liste']], S.vueJour, 'vueJour')}
${S.vueJour === 'ligne' ? ligneDuTemps() : priorites + habitudes}
<button class="lien" data-a="aller" data-id="objectifs">${ic('date')}Planifier un autre jour</button></section>
<div class="demi colonne">${ajuster}${evolutions}${conseil}</div>`;
  },
});
