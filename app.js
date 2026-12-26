/* =====================================================================
   APP.JS : ce qui réagit et ce qui change dans MY DIRECTION
   Il utilise donnees.js, articles.js et copie.js, chargés avant lui dans index.html.

   Sommaire (cherche ces titres avec Ctrl + F) :
     1. OUTILS      petites fonctions qui servent partout
     2. ÉCRANS      le HTML de chaque écran
     3. FENÊTRES    fenêtres, messages, minuteur, assistant
     4. ACTIONS     ce que fait chaque bouton
     5. VERRE LIQUIDE et LE CLAVIER DU TÉLÉPHONE
     6. DÉMARRAGE   ce qui se lance à l'ouverture

   Le chemin d'un clic :
     tu touches un bouton → son action change les données (S)
     → garder() les range → dessiner() réaffiche l'écran.

   Petit lexique :
     const x = …          une boîte qui garde une valeur   (let : la valeur peut changer)
     (a) => a + 1         une fonction courte : elle reçoit a et renvoie a + 1
     test ? oui : non     un choix : si test est vrai, on prend oui, sinon non
     `Bonjour ${nom}`     un texte avec une valeur glissée dedans
     liste.map(…)         transformer chaque élément d'une liste
     liste.filter(…)      garder seulement certains éléments
     liste.find(…)        trouver le premier qui convient
     .join('')            coller tous les morceaux en un seul texte
     a?.b                 lire b seulement si a existe

   Noms courts, les mêmes partout :
     t = titre   e = évolution   j = jours   min = minutes   id = nom unique
   ===================================================================== */

/* ---------- 1. OUTILS ---------- */
/* Trouver un élément de la page. $('#feuille') trouve celui qui a id="feuille". */
const $ = (s, d = document) => d.querySelector(s);
/* Rendre un texte sans danger : si quelqu'un écrit du HTML dans un champ, il reste un simple texte. */
const net = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'); /* texte sans danger */
/* Les icônes. Chaque suite de lettres est un dessin : M = pose le crayon, L ou l = trace une ligne… */
const TRAITS = {
  maison: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  cible: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 12h.01',
  couches: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
  ecole: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  etoile: 'M12 3c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z',
  loupe: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M16 16l5 5',
  cloche: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  moi: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4 21c1-5 4-7 8-7s7 2 8 7',
  plus: 'M12 5v14M5 12h14',
  ok: 'M5 12l5 5 9-10',
  jouer: 'M8 5l11 7-11 7z',
  droite: 'M9 5l7 7-7 7',
  gauche: 'M15 5l-7 7 7 7',
  haltere: 'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10',
  livre: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',
  soleil: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  poubelle: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  lune: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',
  coeur: 'M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5c0 3-2 6-9 11z',
  drapeau: 'M6 21V4M6 5h12l-3 4 3 4H6',
  date: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  ordi: 'M5 5h14v10H5zM2 19h20',
  plume: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  video: 'M3 6h18v12H3zM10 9l5 3-5 3z',
  note: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5',
  envoi: 'M12 19V5M6 11l6-6 6 6',
  exporter: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  importer: 'M12 16V5M7 9l5-5 5 5M5 20h14',
  barres: 'M5 20v-7M12 20V5M19 20v-11',
};
/* Fabriquer une icône : ic('plus') donne le dessin du +. */
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAITS[n]}"/></svg>`;
/* La date d'aujourd'hui, puis le numéro du jour : 0 = lundi, 6 = dimanche. */
const auj = () => dans(0),
  jour = () => (new Date().getDay() + 6) % 7;
/* 2026-12-25 devient « 25 décembre ». */
const jolieDate = (d) =>
  new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
/* 90 devient « 1 h 30 ». */
const heures = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) : ''));
/* Un pourcentage : pct(2, 4) donne 50. */
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

/* les données : gardées dans le navigateur, sur cet appareil seulement */
/* Le nom du tiroir où le navigateur range tes données. Si tu le changes, l'appli repart de zéro. */
const CLE = 'my-direction-maquette';
/* S (comme « sauvegarde ») : tout ce qui est gardé, tâches, buts, projets…
   vue : ce qui est affiché en ce moment, comme un filtre. Ce n'est pas gardé. */
let S = DEPART(),
  vue = { conseils: '', buts: 'tout', evo: '', projets: 'Tous', carte: 0, reponse: false, pas: 1, mois: 0, jour: auj(), agenda: 'semaine', lecture: 'articles', recap: null };
/* DEUX PANNES POSSIBLES
   abime : le texte rangé, quand on n'arrive plus à le lire. Tant qu'il est là, on n'écrit rien par-dessus.
   refus : vrai quand le navigateur refuse de ranger (mémoire pleine ou bloquée). On prévient en haut de l'écran. */
let abime = '',
  refus = false;
/* Lire un tiroir du navigateur. Si le navigateur le refuse, on fait comme s'il était vide. */
const tiroir = (cle) => {
  try {
    return localStorage.getItem(cle) || '';
  } catch {
    return '';
  }
};
/* Au démarrage, on relit ce qui était rangé. try / catch : si ça échoue, on continue sans planter. */
try {
  const lu = JSON.parse(tiroir(CLE) || 'null');
  if (lu !== null && !estObjet(lu)) refuser();
  /* quelqu'un qui a déjà utilisé la maquette ne revoit pas l'accueil de départ */
  if (lu) S = { ...S, ...lu, accueilli: lu.accueilli ?? 1, heures: lu.heures ?? {} };
} catch {
  /* texte illisible : l'écran « secours » s'affichera */
  abime = tiroir(CLE);
}
/* Ranger S dans le navigateur. JSON.stringify transforme les données en texte. */
const garder = () => {
  if (abime) return;
  try {
    localStorage.setItem(CLE, JSON.stringify(S));
    refus = false;
  } catch {
    refus = true;
  }
  prevoirEnvoi();
};

/* Les tâches cochées aujourd'hui. Chaque jour a sa propre liste, donc tout se décoche le lendemain. */
const faits = () => S.fait[auj()] || (S.fait[auj()] = {});
/* Cette tâche est-elle cochée ? !! transforme la réponse en vrai ou faux. */
const estFait = (id) => !!faits()[id];
/* le mode du jour allège la liste : le reste attend, sans pression */
const MODES = {
  normal: ['Normal', ''],
  leger: ['Léger', 'Une seule priorité et les habitudes courtes. Le reste attend.'],
  recup: ['Repos', 'Cinq minutes sur l’essentiel suffisent. Repose-toi.'],
  court: ['Peu de temps', 'Seulement ce qui compte le plus, en 30 minutes.'],
};
/* Mode normal : trois priorités. Autres modes : une seule. */
const prioritesDuJour = () => (S.mode === 'normal' ? S.priorites.slice(0, 3) : S.priorites.slice(0, 1));
/* Le premier jour, une habitude dont l'heure est déjà passée commence demain : personne n'arrive en retard. */
const demainSeulement = (h) => S.arrive?.jour === auj() && !!S.heures[h.id] && surLigne(S.heures[h.id]) < S.arrive.min;
/* Les habitudes prévues ce jour-là. Hors mode normal, on garde seulement les plus courtes. */
const habitudesDuJour = () =>
  S.habitudes.filter(
    (h) => !demainSeulement(h) && h.j[jour()] === '1' && (S.mode === 'normal' || h.min <= (S.mode === 'recup' ? 10 : 15)),
  );
/* les conseils : un par jour, et les petites actions que l'on a choisi d'essayer aujourd'hui */
const essais = () => S.essais?.[auj()] || [];
/* Transformer chaque conseil essayé en tâche à cocher. */
const essaisDuJour = () =>
  ARTICLES.filter((a) => essais().includes(a.id)).map((a) => ({ id: 'c-' + a.id, t: a.act, e: a.e, min: 5 }));
/* On compte les jours et on avance d'un article par jour. % fait revenir au premier après le dernier. */
const conseilDuJour = () => ARTICLES[Math.floor(Date.parse(auj()) / 864e5) % ARTICLES.length];
/* LES TÂCHES PLANIFIÉES : une tâche posée sur un jour précis (S.planifies). Elle apparaît dans la journée ce jour-là. */
const planifiesDu = (d) => S.planifies.filter((x) => x.jour === d);
/* ess : l'essentiel choisi la veille reste visible, même une journée légère. */
const planifiesDuJour = () => planifiesDu(auj()).filter((x) => x.ess || S.mode === 'normal' || x.min <= (S.mode === 'recup' ? 10 : 15));
/* Une tâche planifiée et pas faite n'est jamais perdue : elle passe à aujourd'hui, sans heure. */
const reporter = () =>
  S.planifies.forEach((x) => {
    if (x.jour >= auj() || S.fait[x.jour]?.[x.id]) return;
    x.jour = auj();
    x.report = 1;
    delete S.heures[x.id];
  });
/* Une priorité cochée un jour passé est finie : elle quitte la liste et ses rappels s'arrêtent.
   On la garde dans S.terminees, avec le jour où elle a été faite. */
const classerFinies = () => {
  const jourFait = (id) => Object.keys(S.fait).find((d) => d < auj() && S.fait[d][id]);
  S.priorites = S.priorites.filter((p) => {
    const le = jourFait(p.id);
    if (!le) return true;
    S.terminees.push({ ...p, le });
    delete S.heures[p.id];
    return false;
  });
};
/* L'ESSENTIEL : la tâche choisie hier soir dans le bilan (ess), sinon la première priorité, sinon une tâche planifiée. */
const essentielDuJour = () => {
  const reste = planifiesDuJour().filter((x) => !estFait(x.id));
  return reste.find((x) => x.ess) || prioritesDuJour().find((p) => !estFait(p.id)) || reste[0];
};
/* L'HISTORIQUE : pour chaque jour, [tâches faites, tâches prévues]. Le graphique de la semaine ne lit que ça.
   Un jour où l'application n'a pas été ouverte n'a pas de ligne : on n'invente rien. */
const noterJour = () => {
  if (!S.accueilli) return;
  const T = toutDuJour(),
    n = T.filter((x) => estFait(x.id)).length,
    avant = S.historique[auj()];
  if (avant && avant[0] === n && avant[1] === T.length) return;
  S.historique[auj()] = [n, T.length];
  garder();
};
/* Tout ce qu'il y a à faire aujourd'hui. Les ... mettent plusieurs listes bout à bout. */
const toutDuJour = () => [...prioritesDuJour(), ...planifiesDuJour(), ...habitudesDuJour(), ...essaisDuJour()];
/* La durée affichée selon le mode : 5 minutes en repos, 30 au plus si on a peu de temps. */
const duree = (p) => (S.mode === 'recup' ? 5 : S.mode === 'court' ? Math.min(30, p.min) : p.min);
/* LES DATES LIMITES. joursAvant : combien de jours restent (0 = aujourd'hui, négatif = date passée). */
const joursAvant = (d) => Math.round((new Date(d + 'T12:00') - new Date(auj() + 'T12:00')) / 864e5);
/* La date écrite simplement : « Pour demain », « Dans 3 jours », « Pour le 12 janvier ». */
const quand = (d) => {
  if (!d) return '';
  const n = joursAvant(d);
  return n < 0
    ? 'Date passée, à reprogrammer'
    : ['Pour aujourd’hui', 'Pour demain'][n] || (n < 7 ? `Dans ${n} jours` : 'Pour le ' + jolieDate(d));
};
/* Proche : aujourd'hui, demain ou déjà passée. On l'écrit alors en couleur. */
const estProche = (p) => !!p.date && joursAvant(p.date) <= 1;
/* L'urgence de 1 à 5 vient de la date. Sans date, on garde celle de la fiche (u). */
const urgence = (p) => {
  if (!p.date) return p.u;
  const n = joursAvant(p.date);
  return n <= 1 ? 5 : n <= 3 ? 4 : n <= 7 ? 3 : 2;
};
const ligneDate = (p) =>
  p.date && !estFait(p.id) ? `<small class="date ${estProche(p) ? 'proche' : ''}">${quand(p.date)}</small>` : '';
/* Retrouver un objectif grâce à son id. */
const but = (id) => S.buts.find((g) => g.id === id);

/* petits morceaux d'écran réutilisés partout */
/* Une ligne à cocher. a : l'action au clic, id : quelle tâche, ok : cochée ou non, avant : ce qu'on met devant, date : la date limite. */
const coche = (a, id, texte, sous, ok, avant = '', date = '') =>
  `<button class="coche" data-a="${a}" data-id="${id}" aria-pressed="${!!ok}">${avant}<span>${net(texte)}${sous ? `<small>${net(sous)}</small>` : ''}${date}</span><span class="b">${ic('ok')}</span></button>`;
/* Une barre de choix avec la goutte qui glisse (Normal, Léger, Repos…). */
const goutte = (nom, choix, actif, a) =>
  `<div class="barre" data-goutte="${nom}" role="group"><i class="goutte" aria-hidden="true"></i>${choix.map(([k, t]) => `<button data-a="${a}" data-id="${k}" aria-pressed="${k === actif}">${t}</button>`).join('')}</div>`;
/* Une barre de progression remplie à n %. */
const jauge = (n) => `<div class="jauge" role="img" aria-label="${n} %"><i style="width:${n}%"></i></div>`;
/* L'anneau de progression, avec le pourcentage au milieu. data-anneau : sert à l'animer (voir tourner). */
const anneau = (n) =>
  `<div class="anneau" data-anneau="jour" data-n="${n}" role="img" aria-label="${n} %"><svg viewBox="0 0 100 100"><defs><linearGradient id="arc"><stop stop-color="#d9566a"/><stop offset="1" stop-color="#f9ab86"/></linearGradient></defs><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${n} 100" ${n ? '' : 'style="stroke:none"'}/></svg><b>${n} %</b></div>`;
/* L'anneau des étapes : une part par étape. Il se remplit part après part, sans pourcentage. */
const anneauEtapes = (n, total) => {
  const part = 100 / total;
  return `<div class="anneau etapes" data-anneau="etapes" data-n="${n}" role="img" aria-label="${n} étapes faites sur ${total}"><svg viewBox="0 0 100 100"><defs><linearGradient id="arc2"><stop stop-color="#d9566a"/><stop offset="1" stop-color="#f9ab86"/></linearGradient></defs>${Array.from({ length: total }, (_, i) => `<circle class="${i < n ? 'ok' : ''}" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${part - 5} ${105 - part}" stroke-dashoffset="${-(i * part + 2.5)}"/>`).join('')}</svg><b>${n}<small>sur ${total}</small></b></div>`;
};
/* Les quatre boutons des évolutions. valeur : ce qu'on écrit dessous, comme « 25 % ». */
const quatre = (a, actif, valeur) =>
  `<div class="quatre" role="group" aria-label="Quatre évolutions">${(S.ordre || Object.keys(EVOLUTIONS))
    .map((k) => [k, EVOLUTIONS[k]])
    .map(
      ([k, e]) =>
        `<button class="verre" style="--c:var(--${k})" data-a="${a}" data-id="${k}" ${actif === null ? '' : `aria-pressed="${k === actif}"`}>${ic(e.icone)}<span>${e.nom}</span>${valeur ? `<b>${valeur(k)}</b>` : ''}</button>`,
    )
    .join('')}</div>`;
/* Le bouton « Retour » des écrans secondaires. Glisser le doigt vers la droite fait la même chose. */
const bRetour = () => `<button class="lien retour" data-a="retour">${ic('gauche')}Retour</button>`;
/* Le titre d'un écran, avec un bouton à droite si besoin. */
const tete = (t, bouton = '') => `<div class="tete"><h1>${t}</h1>${bouton}</div>`;

/* ---------- 2. ÉCRANS ---------- */
/* Le dessin de l'Accueil : ciel, soleil, montagnes, chemin et drapeau. Cadre différent sur ordinateur. */
const PAYSAGE = () =>
  `<svg viewBox="${innerWidth < 900 ? '0 85 400 233' : '0 98 400 122'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop class="m0"/><stop class="m1" offset=".5"/><stop class="m2" offset="1"/></linearGradient><radialGradient id="so"><stop stop-color="#fff3d6"/><stop offset=".32" stop-color="#ffe0a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffd0a0" stop-opacity="0"/></radialGradient></defs><rect width="400" height="318" fill="url(#ci)"/><circle cx="300" cy="150" r="66" fill="url(#so)"/><circle cx="300" cy="150" r="24" fill="#fff6df"/><path class="c1" d="M0 196c40-22 66-34 104-12 34-34 62-26 92 2 40-30 70-20 104-6 40-26 70-22 100-4v142H0z"/><path class="c2" d="M0 230c44-30 70-20 110-2 46-38 84-26 118 2 26-14 48-46 84-68 30 22 54 48 88 56v100H0z"/><path class="c5" d="M312 162c30 22 54 48 88 56v60c-40-20-60-60-88-116z"/><path d="M312 163v-23l17 6-17 6" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path class="c3" d="M0 262c60-34 120-16 176 0 60-26 130-30 224-8v64H0z"/><path d="M176 318c26-26 80-30 74-56-4-20 50-26 62-98" fill="none" stroke="#ffe3cf" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="1 9" opacity=".95"/><path class="c4" d="M0 296c80-26 180-20 400 0v22H0z"/></svg>`;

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
let arr = arrVide();
/* Un grand bouton de réponse : icône, titre, petite explication. */
const choix = (a, id, icone, titre, aide, actif) =>
  `<button class="verre choix" data-a="${a}" data-id="${id}" aria-pressed="${actif}"><span class="pic">${ic(icone)}</span><span>${titre}<small>${aide}</small></span></button>`;
/* La même chose avec une case à cocher. rang : son numéro dans l'ordre choisi, 0 si elle n'est pas cochée. */
const choixCase = (a, id, icone, titre, aide, rang) =>
  `<button class="verre choix" role="checkbox" data-a="${a}" data-id="${id}" aria-checked="${!!rang}"><span class="pic">${ic(icone)}</span><span>${titre}<small>${aide}</small></span><span class="case">${rang || ''}</span></button>`;
const AIDES_EVO = {
  phy: 'Bouger, dormir, bien manger',
  men: 'Apprendre, se concentrer',
  spi: 'Se recentrer, prier, méditer',
  emo: 'Se sentir bien, avec les autres aussi',
};

/* ---------- LA LIGNE DU TEMPS (Accueil) ----------
   Une journée est comptée en minutes depuis minuit : 08:30 devient 510. C'est plus simple à calculer. */
const enMin = (h) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
const enHeure = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
/* Si le coucher est après minuit (00:30), les heures de la nuit comptent dans la même journée : on ajoute 24 h. */
const finJour = () => enMin(S.coucher) + (enMin(S.coucher) <= enMin(S.reveil) ? 1440 : 0);
const surLigne = (h) => {
  const m = enMin(h);
  return m < enMin(S.reveil) && m + 1440 <= finJour() ? m + 1440 : m;
};
const maintenant = () => surLigne(new Date().toTimeString().slice(0, 5));
/* L'heure d'une tâche : celle d'aujourd'hui si on l'a décalée, sinon l'heure habituelle. */
const heureDe = (id) => (S.decale?.jour === auj() && S.decale.heures[id]) || S.heures[id] || '';
/* Les tâches du jour. min : la durée selon le mode, debut et fin : en minutes. */
const tachesDuJour = () => {
  const P = prioritesDuJour().map((p) => ({ ...p, min: duree(p), prio: true }));
  return [...P, ...planifiesDuJour(), ...habitudesDuJour(), ...essaisDuJour()].map((x) => {
    const h = heureDe(x.id),
      debut = h ? surLigne(h) : null;
    return { ...x, debut, fin: h ? debut + x.min : null };
  });
};
/* Trouver la première place libre après « depuis », avec 10 minutes de pause. Rien trouvé : null. */
const placeLibre = (min, depuis, occupees) => {
  const quart = (m) => Math.ceil(m / 15) * 15;
  let t = quart(depuis);
  [...occupees]
    .sort((a, b) => a.debut - b.debut)
    .forEach((x) => {
      if (x.fin > t && t + min > x.debut) t = quart(x.fin + 10);
    });
  return t + min <= finJour() ? t : null;
};
/* Placer plusieurs tâches à la suite. Renvoie les heures trouvées et le nombre de tâches sans place. */
const placerTaches = (L, depuis, occupees) => {
  const heures = {},
    pris = [...occupees];
  let reste = 0;
  L.forEach((x) => {
    const t = placeLibre(x.min, depuis, pris);
    if (t === null) return reste++;
    heures[x.id] = enHeure(t);
    pris.push({ debut: t, fin: t + x.min });
  });
  return { heures, reste };
};
/* En retard : l'heure est passée et la tâche n'est pas faite. */
const enRetard = () => tachesDuJour().filter((x) => x.fin !== null && x.fin <= maintenant() && !estFait(x.id));

/* Le dessin de la ligne : réveil, tâches, temps libre, maintenant, coucher. */
const ligneDuTemps = () => {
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

/* ---------- LE CALENDRIER (écran « Ma semaine ») ---------- */
/* Tout ce qui a une date limite. id : p = priorité, t = idée de « Plus tard », rien = projet. */
const datees = () => [
  ...S.planifies.map((x) => ({ t: x.t, date: x.jour, plan: 1 })),
  ...S.priorites.filter((p) => p.date && !estFait(p.id)).map((p) => ({ t: p.t, date: p.date, id: 'p.' + p.id })),
  ...S.plusTard
    .map((t, i) => ({ t, date: S.datesPlusTard[t], id: 't.' + i, sous: 'Plus tard' }))
    .filter((x) => x.date),
  ...S.projets
    .filter((p) => p.date && !p.jalons.every((j) => j[1]))
    .map((p) => ({ t: p.t, date: p.date, sous: 'Fin du projet' })),
];
const sansDate = () => [
  ...S.priorites.filter((p) => !p.date && !estFait(p.id)).map((p) => ({ t: p.t, id: 'p.' + p.id, sous: 'Priorité' })),
  ...S.plusTard
    .map((t, i) => ({ t, id: 't.' + i, sous: 'Plus tard' }))
    .filter((x) => !S.datesPlusTard[x.t]),
];
/* Donner ou enlever (date vide) la date d'une tâche du calendrier. */
const changerDate = (id, date) => {
  const [genre, ref] = [id[0], id.slice(2)];
  if (genre === 'p') S.priorites.find((p) => p.id === ref).date = date;
  else if (date) S.datesPlusTard[S.plusTard[ref]] = date;
  else delete S.datesPlusTard[S.plusTard[ref]];
};
/* Le mois affiché. vue.mois : 0 = ce mois-ci, 1 = le suivant, -1 = le précédent. */
const calendrier = () => {
  const ici = new Date(),
    un = new Date(ici.getFullYear(), ici.getMonth() + vue.mois, 1),
    /* le jour 0 du mois suivant est le dernier jour de ce mois */
    nb = new Date(un.getFullYear(), un.getMonth() + 1, 0).getDate(),
    D = datees();
  const cases = Array.from({ length: nb }, (_, i) => {
    const d = new Date(un.getFullYear(), un.getMonth(), i + 1).toLocaleDateString('sv'),
      n = D.filter((x) => x.date === d).length;
    /* la première case se place sous son jour : lundi = colonne 1 */
    return `<button data-a="calJour" data-id="${d}" aria-pressed="${d === vue.jour}" class="${d === auj() ? 'auj' : ''}" ${i ? '' : `style="grid-column:${((un.getDay() + 6) % 7) + 1}"`} aria-label="${jolieDate(d)}${n ? `, ${n} date${n > 1 ? 's' : ''} limite${n > 1 ? 's' : ''}` : ''}">${i + 1}<span>${'<i></i>'.repeat(Math.min(3, n))}</span></button>`;
  }).join('');
  const titre = un.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return `<div class="lig"><h2 class="mois">${titre}</h2><button class="verre rond petit" data-a="calMois" data-id="-1" aria-label="Mois précédent">${ic('gauche')}</button><button class="verre rond petit" data-a="calMois" data-id="1" aria-label="Mois suivant">${ic('droite')}</button></div>
<div class="sept cal">${JOURS.map((j) => `<small aria-hidden="true">${j}</small>`).join('')}${cases}</div>`;
};
/* Ajouter n jours à une date. Midi évite les surprises du changement d'heure. */
const plusJours = (d, n) => {
  const x = new Date(d + 'T12:00');
  x.setDate(x.getDate() + n);
  return x.toLocaleDateString('sv');
};
/* « 28 déc. », pour tenir sur une ligne. */
const dateCourte = (d) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
/* La semaine du jour choisi : lundi à dimanche, avec la date et un point par tâche. */
const bandeSemaine = () => {
  const lundi = plusJours(vue.jour, -((new Date(vue.jour + 'T12:00').getDay() + 6) % 7)),
    D = datees();
  return `<div class="lig"><h2>${dateCourte(lundi)} au ${dateCourte(plusJours(lundi, 6))}</h2><button class="verre rond petit" data-a="calSemaine" data-id="-7" aria-label="Semaine précédente">${ic('gauche')}</button><button class="verre rond petit" data-a="calSemaine" data-id="7" aria-label="Semaine suivante">${ic('droite')}</button></div>
<div class="sept cal jours">${JOURS.map((j, i) => {
    const d = plusJours(lundi, i),
      n = D.filter((x) => x.date === d).length;
    return `<button data-a="calJour" data-id="${d}" aria-pressed="${d === vue.jour}" class="${d === auj() ? 'auj' : ''}" aria-label="${JOURS_LONGS[i]} ${jolieDate(d)}${n ? `, ${n} tâche${n > 1 ? 's' : ''}` : ''}"><small>${j}</small>${+d.slice(8)}<span>${'<i></i>'.repeat(Math.min(3, n))}</span></button>`;
  }).join('')}</div>`;
};
/* L'AGENDA, en haut des Objectifs : les jours, puis ce qui est prévu le jour touché. */
const agenda = () =>
  `<section class="carte">${goutte(
    'agenda',
    [
      ['semaine', 'Semaine'],
      ['mois', 'Mois'],
    ],
    vue.agenda,
    'vueAgenda',
  )}${vue.agenda === 'mois' ? calendrier() : bandeSemaine()}${vue.jour === auj() && !vue.mois ? '' : '<button class="lien" data-a="calAuj">Revenir à aujourd’hui</button>'}
${detailJour()}</section>`;
/* Le jour touché : ses dates limites, ses habitudes, et les tâches sans date à y placer. */
const detailJour = () => {
  const d = vue.jour,
    L = datees().filter((x) => x.date === d && !x.plan),
    numero = (new Date(d + 'T12:00').getDay() + 6) % 7,
    H = S.habitudes.filter((h) => h.j[numero] === '1'),
    A = sansDate(),
    futur = d >= auj();
  /* une tâche planifiée : on la touche pour la changer, la déplacer ou la supprimer */
  const plan = planifiesDu(d)
    .sort((a, b) => (S.heures[a.id] || '99').localeCompare(S.heures[b.id] || '99'))
    .map(
      (x) =>
        `<button class="coche" data-a="planifie" data-id="${x.id}"><span class="pic">${ic(S.fait[d]?.[x.id] ? 'ok' : EVOLUTIONS[x.e].icone)}</span><span><b>${net(x.t)}</b><small>${S.heures[x.id] ? S.heures[x.id] + ' · ' : ''}${heures(x.min)}${S.fait[d]?.[x.id] ? ' · fait' : ''}</small></span>${ic('droite')}</button>`,
    )
    .join('');
  return `<div class="dujour" id="dujour"><h2>${d === auj() ? 'Aujourd’hui' : JOURS_LONGS[numero][0].toUpperCase() + JOURS_LONGS[numero].slice(1) + ' ' + jolieDate(d)}</h2>
${plan ? `<div>${plan}</div>` : ''}${L.map((x) => `<div class="lig"><span style="flex:1"><b>${net(x.t)}</b><br><small>${x.sous || 'Date limite'}</small></span>${x.id ? `<button class="lien" data-a="calRetirer" data-id="${x.id}" aria-label="Enlever la date de ${net(x.t)}">Enlever</button>` : ''}</div>`).join('')}
${plan || L.length ? '' : `<p class="p">${futur ? 'Rien de planifié. Garde du temps libre, ou ajoute une tâche.' : 'Rien n’était planifié.'}</p>`}
${H.length ? `<p class="p">Routines : ${H.map((h) => net(h.t)).join(', ')}.</p>` : ''}
${futur ? `<button class="verre" data-a="planifier">${ic('plus')}Planifier une tâche</button>` : ''}
${futur && A.length ? `<details><summary>${A.length} tâche${A.length > 1 ? 's' : ''} sans date</summary>${A.map((x) => `<div class="lig"><span style="flex:1">${net(x.t)}<br><small>${x.sous}</small></span><button class="verre petit" data-a="calPlacer" data-id="${x.id}" aria-label="Placer ${net(x.t)} ce jour-là">Placer ici</button></div>`).join('')}</details>` : ''}</div>`;
};

const ECRANS = {
  /* SECOURS : les données rangées sont illisibles. On n'efface rien, la personne choisit. */
  secours: () =>
    tete('Tes données n’ont pas pu être lues') +
    `<section class="carte donnees"><p>Rien n’est effacé. Choisis comment continuer.</p>${tiroir(CLE_AUTO) ? choixDonnees('revenirAuto', 'gauche', 'Revenir à la copie automatique', 'Faite avant le dernier grand changement') : ''}${choixDonnees('importer', 'importer', 'Importer une copie', 'Le fichier que tu as exporté')}${choixDonnees('exporterAbime', 'exporter', 'Enregistrer les données illisibles', 'Pour essayer de les réparer plus tard')}<button class="lien" data-a="effacer">Repartir des exemples</button></section>`,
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

  /* LES OBJECTIFS : filtre par durée, filtre par évolution, puis les listes. */
  objectifs() {
    /* V : la durée choisie. L(h) : les objectifs de cette durée, filtrés par évolution. */
    const V = vue.buts,
      L = (h) => S.buts.filter((g) => g.h === h && (!vue.evo || g.e === vue.evo));
    /* Un bloc « Ce mois-ci » ou « Cette semaine », avec sa jauge. */
    const liste = (h, titre) => {
      const G = L(h),
        n = G.filter((g) => g.ok).length;
      return `<section class="carte demi"><div class="lig"><h2>${titre}</h2><span class="fin">${n}/${G.length}</span></div>${jauge(pct(n, G.length))}<div>${G.map((g) => coche('butFait', g.id, g.t, but(g.but) ? 'Pour : ' + but(g.but).t : '', g.ok)).join('') || '<p class="p">Rien ici pour le moment.</p>'}</div>${G.length ? `<button class="lien" data-a="gererButs" data-id="${h}">Supprimer un objectif</button>` : ''}</section>`;
    };
    return (
      tete(
        'Objectifs',
        `<button class="verre rond" data-a="ecrire" aria-label="Ajouter des objectifs">${ic('plus')}</button>`,
      ) +
      /* juste après « Écrire mes tâches » : où chaque idée a été rangée */
      (vue.recap
        ? `<section class="carte un"><h2>Tout est rangé</h2>${vue.recap.map(([ou, L]) => `<p><small>${ou}</small><br><b>${L.map(net).join(', ')}</b></p>`).join('')}<button class="verre" data-a="recapVu">J’ai compris</button></section>`
        : '') +
      agenda() +
      `<h2>Mes objectifs</h2>` +
      goutte(
        'buts',
        [
          ['tout', 'Tout'],
          ['long', 'Long terme'],
          ['mois', 'Mois'],
          ['semaine', 'Semaine'],
        ],
        V,
        'vueButs',
      ) +
      (vue.evo
        ? `<div><button class="verre petit" data-a="filtreEvo" data-id="${vue.evo}">${ic(EVOLUTIONS[vue.evo].icone)}Évolution ${EVOLUTIONS[vue.evo].nom.toLowerCase()} : tout revoir</button></div>`
        : '') +
      (V === 'tout' || V === 'long'
        ? `<section class="carte"><h2>Mes objectifs long terme</h2><p class="p">Touche un objectif pour descendre jusqu’à cette semaine.</p><div>${
            L('long')
              .map(
                (g) =>
                  `<button class="coche" data-a="ouvrirBut" data-id="${g.id}"><span class="pic" style="flex:none">${ic(EVOLUTIONS[g.e].icone)}</span><span style="flex:1;font-weight:650">${net(g.t)}<small>${EVOLUTIONS[g.e].nom}</small></span>${ic('droite')}</button>`,
              )
              .join('') || '<p class="p">Rien ici pour cette évolution.</p>'
          }</div></section>`
        : '') +
      (V === 'tout' || V === 'mois' ? liste('mois', 'Ce mois-ci') : '') +
      (V === 'tout' || V === 'semaine' ? liste('semaine', 'Cette semaine') : '') +
      (V === 'tout' || V === 'semaine'
        ? `<section class="carte"><h2>Mes routines</h2><div>${
            S.habitudes
              .filter((x) => !vue.evo || x.e === vue.evo)
              .map(
                (x) =>
                  `<button class="coche" data-a="aller" data-id="semaine"><span class="pic">${ic(EVOLUTIONS[x.e].icone)}</span><span><b>${net(x.t)}</b><small>${x.j === '1111111' ? 'Tous les jours' : JOURS.filter((_, i) => x.j[i] === '1').join(', ')} · ${heures(x.min)}</small></span>${ic('droite')}</button>`,
              )
              .join('') || '<p class="p">Rien ici pour le moment.</p>'
          }</div></section>`
        : '')
    );
  },

  /* LES PROJETS : un bloc par projet, avec sa jauge et sa prochaine action. */
  projets() {
    /* F : le filtre. etat : « Terminé » quand tous les jalons sont faits. */
    const F = vue.projets,
      etat = (p) => (p.jalons.every((j) => j[1]) ? 'Terminé' : p.etat),
      L = S.projets.filter((p) => F === 'Tous' || etat(p) === F);
    return (
      tete(
        'Projets',
        `<button class="verre rond" data-a="nouveauProjet" aria-label="Nouveau projet">${ic('plus')}</button>`,
      ) +
      goutte(
        'projets',
        [
          ['Tous', 'Tous'],
          ['En cours', 'En cours'],
          ['Planifié', 'Planifiés'],
          ['Terminé', 'Terminés'],
        ],
        F,
        'vueProjets',
      ) +
      (L.map((p) => {
        const n = p.jalons.filter((j) => j[1]).length,
          s = p.jalons.find((j) => !j[1]);
        return `<section class="carte demi"><div class="lig"><span class="pic">${ic(p.ic)}</span><h2>${net(p.t)}</h2><span class="puce">${etat(p)}</span></div><p>${net(p.d)}</p><div class="lig"><div style="flex:1">${jauge(pct(n, p.jalons.length))}</div><b>${pct(n, p.jalons.length)} %</b></div><div class="meta"><span>${ic('drapeau')}${n}/${p.jalons.length} jalons</span><span>${ic('date')}${jolieDate(p.date)}</span></div>${s ? `<p><small>Prochaine action</small><br><b>${net(s[0])}</b></p>` : ''}<button class="verre" data-a="ouvrirProjet" data-id="${p.id}">Voir les jalons</button><button class="lien" data-a="supprimer" data-id="projet.${p.id}" aria-label="Supprimer le projet ${net(p.t)}">${ic('poubelle')}Supprimer</button></section>`;
      }).join('') || '<p class="carte">Aucun projet ici pour le moment.</p>')
    );
  },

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

  /* L'ASSISTANT : les messages, quatre questions toutes prêtes, et le champ pour écrire. */
  assistant() {
    return (
      tete('Assistant') +
      `<p class="p">Maquette : les réponses sont préparées à partir de tes tâches. Ce n’est pas encore une vraie IA.</p>
<div style="display:grid;gap:var(--e13)" aria-live="polite">${S.chat.map((m, i) => `<div class="bulle ${m.moi ? 'moi' : ''}"><span>${net(m.t)}</span>${m.a ? `<button class="verre petit" data-a="accepter" data-id="${i}">${net(m.b)}</button>` : ''}</div>`).join('')}</div>
<div class="rang">${[
        ['ordre', 'Par quoi commencer ?'],
        ['bloque', 'Je suis bloqué'],
        ['fatigue', 'Je suis fatigué'],
        ['bilan', 'Où j’en suis ?'],
      ]
        .map(([k, t]) => `<button class="verre petit" data-a="demander" data-id="${k}">${t}</button>`)
        .join('')}</div>
<form class="dire" data-f="chat"><input id="chat" name="t" autocomplete="off" placeholder="Écrire un message" aria-label="Écrire un message"><button class="verre rond" aria-label="Envoyer">${ic('envoi')}</button></form>`
    );
  },

  /* MES ROUTINES : la charge de chaque jour, puis les jours de chaque habitude. Le calendrier est dans Objectifs. */
  semaine() {
    /* charge : minutes par jour. max : le jour le plus long. lourd : les jours de plus de 3 heures (180 min). */
    const charge = JOURS.map((_, i) => S.habitudes.reduce((s, h) => s + (h.j[i] === '1' ? h.min : 0), 0)),
      max = Math.max(60, ...charge),
      lourd = charge.map((m, i) => (m > 180 ? JOURS_LONGS[i] : '')).filter(Boolean);
    return (
      bRetour() +
      tete('Mes routines') +
      `<section class="carte"><h2>Ma charge par jour</h2><div class="sept bat">${JOURS.map((j, i) => `<div class="${i === jour() ? 'auj' : ''}"><span>${charge[i] ? heures(charge[i]) : 'repos'}</span><i style="height:${(charge[i] / max) * 90}px"></i>${j}</div>`).join('')}</div><p class="p">${lourd.length ? 'Jour chargé : ' + lourd.join(', ') + '. Déplace une habitude.' : 'Ta semaine respire. Tout n’a pas besoin d’être fait chaque jour.'}</p></section>` +
      S.habitudes
        .map(
          (h) =>
            `<section class="carte demi"><div class="lig"><span class="pic">${ic(EVOLUTIONS[h.e].icone)}</span><h2>${net(h.t)}</h2><span class="fin">${h.min} min</span></div><div class="sept jours" role="group" aria-label="Jours : ${net(h.t)}">${JOURS.map((j, i) => `<button data-a="jourHab" data-id="${h.id}.${i}" aria-label="${JOURS_LONGS[i]}" aria-pressed="${h.j[i] === '1'}">${j}</button>`).join('')}</div><button class="lien" data-a="supprimer" data-id="habitude.${h.id}" aria-label="Supprimer la routine ${net(h.t)}">${ic('poubelle')}Supprimer</button></section>`,
        )
        .join('') +
      `<div><button class="verre large" data-a="ecrire">${ic('plus')}Écrire de nouvelles tâches</button></div>`
    );
  },

  /* MA PROGRESSION : sept jours, ce que tu as appris, et ce qui attend dans « Plus tard ». */
  progression() {
    /* V : le pourcentage de chaque jour, ou null si on ne sait rien de ce jour-là. */
    const V = [-6, -5, -4, -3, -2, -1, 0].map((n) => {
      const h = S.historique[dans(n)];
      return h?.[1] ? pct(...h) : null;
    });
    return (
      bRetour() +
      tete('Ma progression') +
      `<section class="carte"><h2>Mes sept derniers jours</h2><div class="sept bat">${V.map((v, i) => `<div class="${i === 6 ? 'auj' : ''}"><span>${v === null ? '<span aria-label="pas de donnée">·</span>' : v + ' %'}</span><i style="height:${Math.max(3, v)}px${v === null ? ';opacity:.25' : ''}"></i>${i === 6 ? 'Auj.' : JOURS[(jour() + 1 + i) % 7]}</div>`).join('')}</div><p class="p">On regarde la tendance. Un jour manqué n’efface pas les autres.${V.includes(null) ? ' Un point : pas de donnée ce jour-là. Le graphique se remplit au fil des jours.' : ''}</p></section>
<section class="carte demi"><h2>Ce que j’ai appris</h2>${
        S.bilans.length
          ? S.bilans
              .slice(-4)
              .reverse()
              .map((b) => `<p><small>${jolieDate(b.d)}</small><br>${net(b.t)}</p>`)
              .join('')
          : '<p class="p">Tes bilans du soir apparaîtront ici.</p>'
      }<button class="verre" data-a="bilan">Faire mon bilan</button></section>
<section class="carte demi"><h2>Plus tard</h2>${S.plusTard.map((t, i) => `<div class="lig"><span style="flex:1">${net(t)}${S.datesPlusTard[t] ? `<br><small>${quand(S.datesPlusTard[t])}</small>` : ''}</span><button class="lien" data-a="reprendre" data-id="${i}">Reprendre</button></div>`).join('') || '<p class="p">Rien en attente.</p>'}</section>`
    );
  },

  /* le parcours en cinq étapes : écrire, trier, classer, découper, placer */
  ecrire() {
    /* n : l'étape en cours, de 1 à 5. L : les idées écrites, encore au brouillon. */
    const n = vue.pas,
      L = S.brouillon || [],
      TITRES = ['J’écris tout', 'Je trie', 'Je classe', 'Je découpe', 'Je place'],
      AIDES = [
        'Une idée par ligne. Ne trie rien pour l’instant.',
        'Une routine se répète. Un objectif a un résultat.',
        'À quelle évolution appartient chaque idée ?',
        'Quelle petite action fait avancer chaque objectif cette semaine ?',
        'Choisis les jours de tes routines. Laisse du repos.',
      ];
    /* Le contenu des cinq étapes, dans l'ordre. [n - 1] choisit la bonne : une liste commence à 0. */
    const corps = [
      () =>
        `<label for="tx">Mes tâches et mes envies<textarea id="tx" placeholder="Lire un livre&#10;Musculation 4 fois par semaine&#10;Avoir une voiture">${net(S.texte || '')}</textarea></label>`,
      () =>
        L.map(
          (x, i) =>
            `<section class="carte"><h2>${net(x.t)}</h2>${goutte(
              'ty' + i,
              [
                ['r', 'Routine'],
                ['c', 'Court terme'],
                ['l', 'Long terme'],
              ].map(([k, t]) => [i + '.' + k, t]),
              i + '.' + x.k,
              'type',
            )}</section>`,
        ).join(''),
      () =>
        L.map(
          (x, i) =>
            `<section class="carte"><h2>${net(x.t)}</h2>${goutte(
              'ev' + i,
              Object.keys(EVOLUTIONS).map((k) => [i + '.' + k, EVOLUTIONS[k].nom]),
              i + '.' + x.e,
              'classe',
            )}</section>`,
        ).join(''),
      () =>
        L.map((x, i) =>
          x.k === 'r'
            ? ''
            : `<section class="carte"><h2>${net(x.t)}</h2><label for="ac${i}">Mon action de la semaine<input id="ac${i}" data-act="${i}" value="${net(x.act)}" placeholder="Une petite action précise"></label></section>`,
        ).join('') || '<p class="carte">Aucun objectif dans ta liste. Continue.</p>',
      () =>
        L.map((x, i) =>
          x.k !== 'r'
            ? ''
            : `<section class="carte"><h2>${net(x.t)}</h2><div class="sept jours" role="group">${JOURS.map((j, d) => `<button data-a="jourBr" data-id="${i}.${d}" aria-label="${JOURS_LONGS[d]}" aria-pressed="${x.j[d] === '1'}">${j}</button>`).join('')}</div></section>`,
        ).join('') || '<p class="carte">Aucune routine à placer.</p>',
    ][n - 1]();
    return `<div class="pas" role="img" aria-label="Étape ${n} sur 5">${TITRES.map((_, i) => `<i class="${i < n ? 'ok' : ''}"></i>`).join('')}</div><div>${tete(TITRES[n - 1])}<p style="margin-top:var(--e8)">${AIDES[n - 1]}</p></div><div style="display:grid;gap:var(--e13)">${corps}</div><div class="rang"><button class="verre" data-a="pasMoins">${n > 1 ? 'Retour' : 'Annuler'}</button><button class="verre" style="flex:1" data-a="pasPlus">${n < 5 ? 'Continuer' : 'Tout ranger'}</button></div>`;
  },
};

/* On met en minuscules et on enlève les accents, pour comparer plus facilement. */
const sansAccent = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
/* reconnaître une idée grâce à ses mots ; la personne corrige d'une touche */
function deviner(t) {
  const p = sansAccent(t);
  /* Le type : r = routine, c = court terme, l = long terme. /mot|mot/.test(p) cherche ces mots dans l'idée. */
  const k = /fois|chaque|tous les|par (jour|semaine)/.test(p)
    ? 'r'
    : /\d+ ans|voiture|maison|entreprise|metier|devenir/.test(p)
      ? 'l'
      : /finir|rediger|obtenir|avoir|acheter|prise de|examen|diplome|memoire|gagner|perdre/.test(p)
        ? 'c'
        : 'r';
  /* L'évolution. Si aucun mot n'est reconnu : mentale. */
  const e = /muscu|sport|courir|marche|dormir|masse|poids|manger/.test(p)
    ? 'phy'
    : /priere|prier|medit|coran|bible|gratitude/.test(p)
      ? 'spi'
      : /famille|\bamie?s?\b|parents|maman|papa|appeler|chambre|bureau|menage|film|journal|voiture/.test(p)
        ? 'emo'
        : 'men';
  /* Les jours proposés, du lundi au dimanche. 1 = prévu, 0 = repos. */
  const j = /muscu/.test(p)
    ? '1111000'
    : /chaque jour|tous les jours|priere|medit/.test(p)
      ? '1111111'
      : /lire|livre|lecture/.test(p)
        ? '1111100'
        : '1010100';
  return { t, k, e, j, act: '' };
}

/* ---------- 3. FENÊTRES ---------- */
/* La fenêtre (balise dialog) déjà présente dans index.html. */
const feuille = $('#feuille');
/* Ouvrir la fenêtre avec ce contenu. S'il y a un champ, la classe « saisie » la place en haut. */
const ouvrir = (html) => {
  feuille.innerHTML = `<div>${html}</div>`;
  feuille.classList.toggle('saisie', !!$('input,textarea', feuille));
  if (!feuille.open) feuille.showModal();
  feuille.scrollTop = 0;
  placerGouttes(feuille);
};
const fermer = () => feuille.open && feuille.close();
const BFERMER = '<button class="verre" data-a="fermer">Fermer</button>';
let tMsg;
/* Afficher un petit message pendant 3,2 secondes (3200 millisecondes). */
const dire = (t) => {
  $('#message').textContent = t;
  clearTimeout(tMsg);
  tMsg = setTimeout(() => {
    $('#message').textContent = '';
  }, 3200);
};
/* Ouvrir une fenêtre avec un formulaire. nom : la fonction à lancer dans ENVOIS quand on valide. */
const formulaire = (nom, titre, champs, bouton) =>
  ouvrir(
    `<h2 style="font-size:24px">${titre}</h2><form data-f="${nom}" style="display:grid;gap:var(--e13)">${champs}<div class="rang"><button type="button" class="verre" data-a="fermer">Annuler</button><button class="verre" style="flex:1">${bouton}</button></div></form>`,
  );
/* Un champ avec son nom au-dessus. plus : des réglages, comme required (obligatoire). */
const champ = (id, nom, valeur = '', plus = '') =>
  `<label for="${id}">${nom}<input id="${id}" name="${id}" value="${net(valeur)}" ${plus}></label>`;
/* La liste déroulante des quatre évolutions. */
const choixEvo = `<label for="evo">Évolution<select id="evo" name="evo">${Object.entries(EVOLUTIONS)
  .map(([k, e]) => `<option value="${k}">${e.nom}</option>`)
  .join('')}</select></label>`;

/* minuteur plein écran */
/* min : le minuteur en cours, ou null s'il n'y en a pas. */
let min = null;
/* Démarrer. id : la tâche, m : les minutes. 6e4 = 60 000 millisecondes, soit une minute. */
function lancer(id, m) {
  const p = [...S.priorites, ...S.planifies].find((x) => x.id === id);
  min = { id, fin: Date.now() + m * 6e4, m };
  const z = $('#minuteur');
  z.hidden = false;
  z.innerHTML = `<div><p>Tout le reste peut attendre.</p><h1 style="margin-top:var(--e8)">${net(p.t)}</h1></div><div><time role="timer"></time><p>${m === 5 ? 'Commencer est le plus dur. Ensuite, tu décides.' : 'Une seule chose à la fois.'}</p></div><form data-f="idee" class="dire"><input name="t" id="idee" autocomplete="off" placeholder="Une idée te distrait ? Note-la ici" aria-label="Noter une idée pour plus tard"><button class="verre rond" aria-label="Garder l’idée">${ic('ok')}</button></form><div class="rang" style="justify-content:center"><button class="verre" data-a="arreter">Arrêter</button><button class="verre" data-a="finir">C’est fait</button></div>`;
  tic();
  clearInterval(min.t);
  min.t = setInterval(tic, 500);
  $('[data-a=finir]', z).focus({ preventScroll: true });
}
/* Appelée deux fois par seconde : elle calcule le temps restant et l'écrit au format 04:59. */
function tic() {
  const s = Math.max(0, Math.round((min.fin - Date.now()) / 1000));
  $('#minuteur time').textContent =
    String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  if (!s) {
    clearInterval(min.t);
    dire('Temps terminé. Tu peux continuer ou t’arrêter là.');
  }
}
/* Arrêter et cacher le minuteur. */
const stopMin = () => {
  clearInterval(min.t);
  min = null;
  $('#minuteur').hidden = true;
};

/* assistant simulé : des règles simples, expliquées */
/* Classer les priorités par points : 30 % importance, 25 % urgence, 25 % lien avec un objectif, 20 % facilité. */
const ordonner = () =>
  [...S.priorites]
    .filter((p) => !estFait(p.id))
    .map((p) => ({ p, s: 0.3 * p.i + 0.25 * urgence(p) + 0.25 * (p.but ? 5 : 1) + 0.2 * p.f }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);
/* Les réponses. t : le texte, b : le nom du bouton proposé, a : ce que fait ce bouton. */
const raisons = (p) => {
  const R = [p.i >= 4 && 'important', quand(p.date).toLowerCase(), p.but && 'relié à un objectif'].filter(Boolean);
  return R.length ? ` (${R.join(', ')})` : '';
};
const REPONSES = {
  ordre() {
    const L = ordonner();
    return L.length
      ? {
          t:
            'Voici l’ordre que je te propose :\n' +
            L.map((p, i) => `${i + 1}. ${p.t}${raisons(p)}`).join(
              '\n',
            ),
          a: 'ordre',
          b: 'Garder cet ordre',
        }
      : { t: 'Tes priorités sont terminées. Le reste est du bonus.' };
  },
  bloque() {
    const p = ordonner()[0];
    return p
      ? {
          t: `Réduis « ${p.t} » à cinq minutes. Commencer suffit souvent pour avoir envie de continuer.`,
          a: 'cinq',
          b: 'Démarrer 5 minutes',
        }
      : { t: 'Rien n’est en attente. Fais une vraie pause.' };
  },
  fatigue: () => ({
    t: 'Une journée difficile n’est pas un échec. On garde une seule priorité et les habitudes courtes. Le reste attend.',
    a: 'leger',
    b: 'Passer en mode léger',
  }),
  bilan() {
    const T = toutDuJour(),
      n = T.filter((x) => estFait(x.id)).length;
    return {
      t: `Aujourd’hui : ${n} sur ${T.length} terminées, soit ${pct(n, T.length)} %. ${n ? 'Note ce qui t’a aidé, pour le refaire demain.' : 'La journée n’est pas finie : commence par l’essentiel.'}`,
      a: 'bilan',
      b: 'Écrire mon bilan',
    };
  },
  autre: () => ({
    t: 'Dans cette maquette, je sais seulement choisir une priorité, te débloquer, alléger ta journée et faire le point. Essaie un des boutons.',
  }),
};
/* Ajouter ta question et la réponse. On garde les 12 derniers messages. */
const parler = (q, r) => {
  S.chat.push({ moi: 1, t: q }, REPONSES[r]());
  S.chat = S.chat.slice(-12);
  garder();
  dessiner();
  scrollTo({ top: document.body.scrollHeight });
};

/* ---------- 4. ACTIONS : une fonction par bouton (data-a="nom") ---------- */
/* Un clic sur data-a="mode" data-id="leger" lance ACTIONS.mode('leger').
   Après l'action, l'écran se redessine tout seul. « return false » veut dire : ne redessine pas. */
const ACTIONS = {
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
    const reste = S.priorites.filter((p) => !S.heures[p.id]).length;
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
    arr = arrVide();
    fermer();
    location.hash = 'bienvenue';
  },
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
  /* — Changer d'écran : il suffit de changer l'adresse après le #. */
  aller: (id) => {
    location.hash = id;
  },
  /* Revenir en arrière : l'écran d'avant, ou l'Accueil s'il n'y en a pas. */
  retour() {
    if (rang > 0) history.back();
    else location.hash = 'accueil';
    return false;
  },
  fermer,
  /* — L'Accueil : choisir le mode, cocher ou décocher une tâche. */
  mode(id) {
    S.mode = id;
  },
  fait(id) {
    const f = faits();
    f[id] ? delete f[id] : (f[id] = 1);
  },
  /* — Le minuteur : démarrer, démarrer 5 minutes, arrêter, terminer. */
  lancer: (id) => {
    lancer(id, duree([...S.priorites, ...S.planifies].find((p) => p.id === id)));
    return false;
  },
  lancer5: (id) => {
    lancer(id, 5);
    return false;
  },
  arreter: () => {
    stopMin();
    dire('Chaque minute compte. Tu peux reprendre plus tard.');
  },
  finir() {
    faits()[min.id] = 1;
    stopMin();
    dire('Bien joué. Un pas de plus.');
  },
  /* — Ajouter une priorité. */
  ajouter: () => {
    formulaire(
      'priorite',
      'Nouvelle priorité',
      champ('t', 'Quelle action ?', '', 'required maxlength="90"') +
        champ(
          'm',
          'Combien de minutes ?',
          30,
          'type="number" min="5" max="240" step="5" inputmode="numeric"',
        ) +
        champ('date', 'Pour quand ? (facultatif)', '', `type="date" min="${auj()}"`) +
        choixEvo +
        `<p class="p">Trois priorités au plus. Au-delà, une autre passe dans « Plus tard », de préférence une qui n’est pas pressée.</p>`,
      'Ajouter',
    );
    return false;
  },
  /* — Voir et changer les dates limites. */
  dates() {
    formulaire(
      'dates',
      'Mes dates limites',
      S.priorites
        .filter((p) => !estFait(p.id))
        .map((p) => champ('d-' + p.id, net(p.t), p.date || '', 'type="date"'))
        .join('') + '<p class="p">Laisse vide s’il n’y a pas de date.</p>',
      'Enregistrer',
    );
    return false;
  },
  /* — Toucher une évolution : on voit ses tâches du jour. */
  evolution(id) {
    const L = toutDuJour().filter((x) => x.e === id);
    ouvrir(
      `<div class="lig"><span class="pic">${ic(EVOLUTIONS[id].icone)}</span><h2 style="font-size:24px">Évolution ${EVOLUTIONS[id].nom.toLowerCase()}</h2></div><div>${L.map((x) => coche('faitFeuille', id + '.' + x.id, x.t, x.min + ' min', estFait(x.id))).join('') || '<p>Rien de prévu aujourd’hui. Le repos fait partie du chemin.</p>'}</div><div class="rang">${BFERMER}<button class="verre" data-a="versObjectifs" data-id="${id}">Mes objectifs</button></div>`,
    );
    return false;
  },
  /* Cocher depuis la fenêtre : on redessine l'écran derrière, puis la fenêtre. */
  faitFeuille(id) {
    const [e, t] = id.split('.');
    ACTIONS.fait(t);
    garder();
    dessiner();
    ACTIONS.evolution(e);
    return false;
  },
  versObjectifs: (id) => {
    vue.evo = id;
    vue.buts = 'tout';
    fermer();
    location.hash = 'objectifs';
  },
  /* — L'essentiel : montrer les autres tâches, puis passer celle qui est choisie en premier. */
  autreEssentiel() {
    const une = essentielDuJour(),
      L = prioritesDuJour().filter((p) => !estFait(p.id) && p.id !== une?.id);
    ouvrir(
      `<h2>Laquelle passe en premier ?</h2><p class="p">Choisis celle qui rendra le reste plus facile.</p>${L.map((p) => choix('essentiel', p.id, EVOLUTIONS[p.e].icone, net(p.t), heures(duree(p)), false)).join('')}${BFERMER}`,
    );
    return false;
  },
  essentiel(id) {
    S.priorites.sort((a, b) => (b.id === id) - (a.id === id));
    S.essentiel = null;
    S.planifies.forEach((x) => delete x.ess);
    fermer();
    dire('C’est noté : elle passe en premier.');
  },
  /* — La ligne du temps : choisir la vue, l'heure d'une tâche, le réveil et le coucher. */
  vueJour(id) {
    S.vueJour = id;
  },
  heure(id) {
    const x = tachesDuJour().find((y) => y.id === id),
      autres = tachesDuJour().filter((y) => y.debut !== null && y.id !== id),
      libre = placeLibre(x.min, Math.max(enMin(S.reveil), Math.min(maintenant(), finJour())), autres);
    vue.tache = id;
    formulaire(
      'heure',
      net(x.t),
      /* on propose l'heure déjà choisie, sinon la prochaine place libre */
      champ('h', 'À quelle heure ?', heureDe(id) || (libre === null ? '' : enHeure(libre)), 'type="time" required') +
        `<p class="p">Durée : ${heures(x.min)}.${x.prio || x.jour || x.id.startsWith('c-') ? '' : ' Cette habitude gardera la même heure les autres jours.'}</p>`,
      'Enregistrer',
    );
    $('form', feuille).insertAdjacentHTML(
      'afterend',
      `<div class="rang">${(x.prio || x.jour) && !estFait(id) ? `<button class="verre" data-a="lancerLigne" data-id="${id}">${ic('jouer')}Commencer</button>` : ''}${x.debut === null ? '' : `<button class="lien" data-a="sansHeure" data-id="${id}">Enlever l’heure</button>`}${S.priorites.some((p) => p.id === id) || S.planifies.some((p) => p.id === id) ? `<button class="lien" data-a="supprimer" data-id="${S.planifies.some((p) => p.id === id) ? 'plan' : 'priorite'}.${id}">Supprimer</button>` : ''}</div>`,
    );
    return false;
  },
  lancerLigne(id) {
    fermer();
    return ACTIONS.lancer(id);
  },
  sansHeure(id) {
    delete S.heures[id];
    if (S.decale) delete S.decale.heures[id];
    fermer();
    dire('Heure enlevée. La tâche reste dans ta journée.');
  },
  nuit() {
    formulaire(
      'nuit',
      'Mon réveil et mon coucher',
      champ('r', 'Je me réveille à', S.reveil, 'type="time" required') +
        champ('c', 'Je me couche à', S.coucher, 'type="time" required') +
        '<p class="p">La ligne du temps va de l’un à l’autre.</p>',
      'Enregistrer',
    );
    return false;
  },
  /* Tout placer : les tâches sans heure, à partir de maintenant (ou du réveil s'il est encore tôt). */
  placerTout() {
    const T = tachesDuJour(),
      R = placerTaches(
        T.filter((x) => x.debut === null && !estFait(x.id)),
        Math.max(enMin(S.reveil), maintenant()),
        T.filter((x) => x.debut !== null),
      );
    Object.assign(S.heures, R.heures);
    dire(R.reste ? `Plus assez de place ce soir pour ${R.reste} tâche${R.reste > 1 ? 's' : ''}.` : 'Tout est placé. Tu peux changer chaque heure.');
  },
  /* Après un retard : ce qui n'est pas fait part après maintenant, aujourd'hui seulement. */
  replacer() {
    const T = tachesDuJour(),
      R = enRetard(),
      N = placerTaches(
        R,
        maintenant(),
        T.filter((x) => x.debut !== null && !R.some((y) => y.id === x.id)),
      );
    S.decale = { jour: auj(), heures: { ...(S.decale?.jour === auj() ? S.decale.heures : {}), ...N.heures } };
    fermer();
    dire(
      N.reste
        ? `Plus assez de place aujourd’hui pour ${N.reste} tâche${N.reste > 1 ? 's' : ''}. Elle${N.reste > 1 ? 's' : ''} peu${N.reste > 1 ? 'vent' : 't'} attendre demain.`
        : 'La suite de ta journée est replacée.',
    );
  },
  /* — « J'ai pris du retard » : on allège la journée, sans reproche. */
  retard() {
    const L = S.priorites.filter((p) => !estFait(p.id));
    ouvrir(
      `<h2 style="font-size:24px">Pas grave. On réajuste.</h2><p>${L.length ? `Il te reste ${L.length} priorité${L.length > 1 ? 's' : ''}. Que veux-tu faire ?` : 'Tes priorités sont faites. Tu n’es pas en retard.'}</p>${enRetard().length ? '<button class="verre large" data-a="replacer">Replacer la suite de ma journée</button>' : ''}${L.length ? '<button class="verre large" data-a="retardMode" data-id="leger">Garder seulement l’essentiel</button><button class="verre large" data-a="retardMode" data-id="court">J’ai 30 minutes</button><button class="verre large" data-a="retardMode" data-id="recup">Je suis épuisé, je récupère</button>' : ''}${BFERMER}`,
    );
    return false;
  },
  retardMode(id) {
    S.mode = id;
    fermer();
    dire('Journée allégée. Rien n’est perdu.');
  },
  /* — Le bilan du soir. */
  bilan() {
    const T = toutDuJour(),
      n = T.filter((x) => estFait(x.id)).length;
    formulaire(
      'bilan',
      'Mon bilan du soir',
      `<p>Prévu : ${T.length}. Réalisé : ${n}.</p>${T.length > n ? '<p class="p">Tes tâches non faites t’attendent demain. Pour les habitudes, rien à rattraper.</p>' : ''}` +
        champ('t', 'Qu’as-tu appris aujourd’hui ?', '', 'required maxlength="200"') +
        champ('d', 'L’essentiel de demain (facultatif)', '', 'maxlength="90"'),
      'Enregistrer',
    );
    return false;
  },
  /* — Les objectifs : filtrer, cocher, ouvrir, modifier. */
  vueButs(id) {
    vue.buts = id;
  },
  filtreEvo(id) {
    vue.evo = vue.evo === id ? '' : id;
  },
  butFait(id) {
    const g = but(id);
    g.ok = g.ok ? 0 : 1;
  },
  ouvrirBut(id) {
    const g = but(id),
      R = S.habitudes.filter((h) => h.but === id);
    ouvrir(
      `<h2 style="font-size:24px">${net(g.t)}</h2><ol class="ech">${['À terme', 'Dans 1 an', 'Dans 6 mois', 'Ce mois-ci', 'Cette semaine'].map((n, i) => `<li><small>${n}</small><b>${net(g.ech[i] || 'À définir')}</b></li>`).join('')}</ol><div><h2>Les habitudes qui m’y mènent</h2>${R.map((h) => `<p style="padding-top:var(--e8)">${net(h.t)}, ${[...h.j].filter((x) => x === '1').length} fois par semaine</p>`).join('') || '<p class="p" style="padding-top:var(--e8)">Aucune pour l’instant.</p>'}</div><div class="rang">${BFERMER}<button class="verre" data-a="modifierBut" data-id="${id}">Modifier</button></div><button class="lien" data-a="supprimer" data-id="but.${id}">${ic('poubelle')}Supprimer cet objectif</button>`,
    );
    return false;
  },
  modifierBut(id) {
    const g = but(id);
    vue.but = id;
    formulaire(
      'but',
      'Modifier mon objectif',
      champ('t', 'Objectif', g.t, 'required') +
        ['À terme', 'Dans 1 an', 'Dans 6 mois', 'Ce mois-ci', 'Cette semaine']
          .map((n, i) => champ('e' + i, n, g.ech[i]))
          .join(''),
      'Enregistrer',
    );
    return false;
  },
  /* La liste des objectifs du mois ou de la semaine, pour en supprimer un. */
  gererButs(h) {
    ouvrir(
      `<h2>Supprimer un objectif</h2>${S.buts
        .filter((g) => g.h === h)
        .map(
          (g) =>
            `<div class="lig"><span style="flex:1">${net(g.t)}</span><button class="verre rond petit" data-a="supprimer" data-id="but.${g.id}" aria-label="Supprimer ${net(g.t)}">${ic('poubelle')}</button></div>`,
        )
        .join('')}${BFERMER}`,
    );
    return false;
  },
  recapVu() {
    vue.recap = null;
  },
  /* — SUPPRIMER : on demande toujours avant. id vaut « projet.a » : le genre, puis la référence. */
  supprimer(id) {
    const [genre, ref] = id.split('.'),
      x = SUPPRIMABLES[genre].trouver(ref);
    ouvrir(
      `<h2>Supprimer « ${net(x)} » ?</h2><p>${SUPPRIMABLES[genre].effet}</p><div class="rang"><button class="verre" data-a="fermer">Garder</button><button class="verre" style="flex:1" data-a="supprimerOui" data-id="${id}">${ic('poubelle')}Oui, supprimer</button></div>`,
    );
    return false;
  },
  supprimerOui(id) {
    const [genre, ref] = id.split('.');
    SUPPRIMABLES[genre].enlever(ref);
    fermer();
    dire('Supprimé.');
  },
  /* — Planifier une tâche sur un jour, puis la changer. */
  /* Le même formulaire partout. Depuis l'Accueil, le jour proposé est aujourd'hui. */
  planifier(id) {
    if (id === 'auj') vue.jour = auj();
    formulaire('planifier', 'Planifier une tâche', champsPlan({ jour: vue.jour < auj() ? auj() : vue.jour, min: 30 }), 'Planifier');
    return false;
  },
  planifie(id) {
    const x = S.planifies.find((y) => y.id === id);
    vue.plan = id;
    formulaire('replanifier', 'Changer cette tâche', champsPlan({ ...x, h: S.heures[id] }), 'Enregistrer');
    $('form', feuille).insertAdjacentHTML(
      'afterend',
      `<button class="lien" data-a="supprimer" data-id="plan.${id}">${ic('poubelle')}Supprimer cette tâche</button>`,
    );
    return false;
  },
  /* — Les projets : filtrer, ouvrir, cocher un jalon, créer. */
  vueProjets(id) {
    vue.projets = id;
  },
  ouvrirProjet(id) {
    const p = S.projets.find((x) => x.id === id);
    ouvrir(
      `<h2 style="font-size:24px">${net(p.t)}</h2><p>${net(p.d)}</p><div>${p.jalons.map((j, i) => coche('jalon', id + '.' + i, j[0], '', j[1], `<b class="num">${i + 1}</b>`)).join('')}</div>${BFERMER}`,
    );
    return false;
  },
  /* id vaut « a.2 » : le projet a, jalon numéro 2. split('.') sépare les deux. */
  jalon(id) {
    const [p, i] = id.split('.'),
      x = S.projets.find((y) => y.id === p);
    x.jalons[i][1] = x.jalons[i][1] ? 0 : 1;
    if (x.etat === 'Planifié') x.etat = 'En cours';
    garder();
    dessiner();
    return ACTIONS.ouvrirProjet(p);
  },
  nouveauProjet: () => {
    formulaire(
      'projet',
      'Nouveau projet',
      champ('t', 'Nom du projet', '', 'required maxlength="60"') +
        champ('d', 'Quel résultat veux-tu ?') +
        champ('date', 'Pour quand ?', dans(30), 'type="date" required') +
        `<label for="j">Les étapes, une par ligne<textarea id="j" name="j" style="min-height:120px" required></textarea></label>`,
      'Créer',
    );
    return false;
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
  /* — L'assistant : poser une question, ou accepter sa proposition. Rien ne change sans ton accord. */
  demander(k) {
    parler(
      {
        ordre: 'Par quoi commencer ?',
        bloque: 'Je suis bloqué',
        fatigue: 'Je suis fatigué',
        bilan: 'Où j’en suis ?',
      }[k],
      k,
    );
    return false;
  },
  accepter(i) {
    const m = S.chat[i],
      a = m.a;
    if (a === 'bilan') return ACTIONS.bilan();
    delete m.a;
    if (a === 'ordre') {
      const L = ordonner();
      S.priorites = [...L, ...S.priorites.filter((p) => !L.includes(p))];
      dire('Ordre gardé dans ton accueil.');
    }
    if (a === 'leger') {
      S.mode = 'leger';
      dire('Mode léger activé.');
    }
    if (a === 'cinq') {
      const p = ordonner()[0];
      if (p) {
        garder();
        dessiner();
        return ACTIONS.lancer5(p.id);
      }
    }
  },
  /* — Le calendrier : toucher un jour, changer de mois, placer ou enlever une date. */
  calJour(id) {
    vue.jour = id;
  },
  vueAgenda(id) {
    vue.agenda = id;
    vue.mois = (+vue.jour.slice(0, 4) - new Date().getFullYear()) * 12 + +vue.jour.slice(5, 7) - 1 - new Date().getMonth();
  },
  calSemaine(id) {
    vue.jour = plusJours(vue.jour, +id);
  },
  calMois(id) {
    vue.mois += +id;
  },
  calAuj() {
    vue.mois = 0;
    vue.jour = auj();
  },
  calPlacer(id) {
    /* une idée de « Plus tard » devient une tâche de ce jour ; une priorité reçoit une date limite */
    if (id[0] === 't') {
      const [t] = S.plusTard.splice(id.slice(2), 1);
      S.planifies.push({ id: 'j' + Date.now().toString(36), t, e: deviner(t).e, min: 30, jour: vue.jour });
      dire('Tâche planifiée.');
      return;
    }
    changerDate(id, vue.jour);
    dire('Date limite : ' + quand(vue.jour).toLowerCase() + '.');
  },
  calRetirer(id) {
    changerDate(id, '');
    dire('Date enlevée. La tâche reste dans ta liste.');
  },
  /* — La semaine : choisir les jours d'une habitude, ou d'une idée du brouillon (jourBr). */
  jourHab(id) {
    const [h, i] = id.split('.'),
      x = S.habitudes.find((y) => y.id === h);
    basculer(x, +i);
  },
  jourBr(id) {
    const [n, i] = id.split('.');
    basculer(S.brouillon[n], +i);
  },
  /* Remettre une idée de « Plus tard » dans les priorités. */
  reprendre(i) {
    const [t] = S.plusTard.splice(i, 1);
    nouvellePriorite(t, deviner(t).e, 20, S.datesPlusTard[t]);
    delete S.datesPlusTard[t];
    dire('Ajoutée à tes priorités.');
  },
  /* — Le parcours en cinq étapes : ouvrir, choisir le type, choisir l'évolution, reculer, avancer. */
  ecrire() {
    vue.pas = 1;
    fermer();
    location.hash = 'ecrire';
  },
  type(id) {
    const [i, k] = id.split('.');
    S.brouillon[i].k = k;
  },
  classe(id) {
    const [i, k] = id.split('.');
    S.brouillon[i].e = k;
  },
  pasMoins() {
    if (vue.pas === 1) {
      location.hash = 'accueil';
      return;
    }
    vue.pas--;
    scrollTo(0, 0);
  },
  /* Avancer d'une étape. */
  pasPlus() {
    /* Étape 1 : une ligne = une idée. Set enlève les doublons, trim les espaces inutiles. */
    if (vue.pas === 1) {
      S.texte = $('#tx').value;
      const L = [
        ...new Set(
          S.texte
            .split('\n')
            .map((t) => t.trim())
            .filter(Boolean),
        ),
      ];
      if (!L.length) {
        dire('Écris au moins une idée.');
        $('#tx').focus();
        return false;
      }
      S.brouillon = L.map((t) => (S.brouillon || []).find((x) => x.t === t) || deviner(t));
    }
    /* Étapes 2 à 4 : on passe simplement à la suivante. */
    if (vue.pas < 5) {
      vue.pas++;
      scrollTo(0, 0);
      return;
    }
    /* Étape 5 : on range tout. Cinq routines au plus, les autres vont dans « Plus tard ». */
    const c = Date.now().toString(36);
    let place = Math.max(0, 5 - S.habitudes.length);
    const recap = { long: [], mois: [], semaine: [], routine: [], tard: [] };
    S.brouillon.forEach((x, i) => {
      const id = c + i,
        deja = S.habitudes.find((h) => h.t.toLowerCase() === x.t.toLowerCase());
      if (x.k === 'r') {
        if (deja) {
          deja.j = x.j;
          deja.e = x.e;
          recap.routine.push(x.t);
          return;
        }
        const libre = place-- > 0;
        if (libre) S.habitudes.push({ id, t: x.t, e: x.e, min: 30, j: x.j, but: '' });
        else S.plusTard.push(x.t);
        recap[libre ? 'routine' : 'tard'].push(x.t);
      } else {
        S.buts.push(
          x.k === 'l'
            ? { id, h: 'long', e: x.e, t: x.t, ech: [x.t, '', '', '', x.act] }
            : { id, h: 'mois', e: x.e, t: x.t },
        );
        recap[x.k === 'l' ? 'long' : 'mois'].push(x.t);
        if (x.act.trim()) {
          S.buts.push({ id: id + 's', h: 'semaine', e: x.e, t: x.act.trim(), but: id });
          recap.semaine.push(x.act.trim());
        }
      }
    });
    /* C'est rangé : on vide le brouillon et on montre les objectifs. */
    S.brouillon = null;
    S.texte = '';
    vue.pas = 1;
    /* le récapitulatif dit où retrouver chaque idée, en haut des Objectifs */
    vue.recap = [
      ['Long terme', recap.long],
      ['Ce mois-ci', recap.mois],
      ['Cette semaine', recap.semaine],
      ['Mes routines', recap.routine],
      ['Plus tard (cinq routines au plus)', recap.tard],
    ].filter((x) => x[1].length);
    vue.buts = 'tout';
    vue.evo = '';
    remplacer('objectifs');
  },
  /* — Les trois boutons du haut : recherche, rappels, profil. */
  chercher() {
    formulaire(
      'rien',
      'Rechercher',
      `<label for="q">Un objectif, une tâche, un conseil<input id="q" type="search" autocomplete="off"></label><div id="res"></div>`,
      'Chercher',
    );
    $('#q').focus();
    return false;
  },
  rappels() {
    const p = essentielDuJour(),
      D = S.priorites.filter((x) => !estFait(x.id) && estProche(x)),
      T = S.plusTard.filter((t) => estProche({ date: S.datesPlusTard[t] })),
      /* les trois prochaines tâches qui ont une heure */
      H = tachesDuJour()
        .filter((x) => x.debut !== null && !estFait(x.id) && x.debut >= maintenant())
        .sort((a, b) => a.debut - b.debut)
        .slice(0, 3);
    ouvrir(
      `<h2 style="font-size:24px">Mes rappels</h2>${p && !estProche(p) && !H.some((x) => x.id === p.id) ? `<p><b>${net(p.t)}</b><br><small>L’essentiel du jour attend encore.</small></p>` : ''}${[...D.map((x) => [x.t, x.date]), ...T.map((t) => [t, S.datesPlusTard[t]])].map(([t, d]) => `<p><b>${net(t)}</b><br><small class="date proche">${quand(d)}</small></p>`).join('')}<p><b>Bilan du soir</b><br><small>Deux minutes avant de dormir.</small></p>${H.map((x) => `<p><b>${net(x.t)}</b><br><small>Aujourd’hui à ${enHeure(x.debut)}</small></p>`).join('')}<div>${etatRappels()}</div>${BFERMER}`,
    );
    return false;
  },
  /* Demander l'autorisation à l'appareil, puis envoyer un premier rappel pour montrer que ça marche. */
  rappelsOui() {
    Notification.requestPermission().then(async (rep) => {
      if (rep === 'granted') {
        S.rappels = 1;
        garder();
        if (!(await notifier('Les rappels sont activés', 'Un rappel arrivera à l’heure de chaque tâche.', 'essai'))) S.rappels = 0;
        /* le serveur ne répond pas : les rappels marchent quand même, application ouverte */
        else
          await inscrire().catch(() => {
            S.ferme = 0;
            if (SERVEUR) dire('Le serveur ne répond pas. Réessaie plus tard.');
          });
        garder();
        verifierRappels();
      }
      ACTIONS.rappels();
    });
    return false;
  },
  rappelsNon() {
    if (S.ferme) desinscrire();
    S.rappels = 0;
    S.ferme = 0;
    garder();
    ACTIONS.rappels();
    return false;
  },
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
};

/* ---------- MES DONNÉES ----------
   Le fichier est fabriqué et vérifié par copie.js. Ici : le bouton, le choix du fichier et la confirmation. */
/* Le tiroir de la copie automatique, faite juste avant un grand changement. Une seule est gardée. */
const CLE_AUTO = CLE + '-copie';
/* La copie choisie, en attente d'un « oui ». */
let recue = null;
/* Ranger la copie automatique. Si le navigateur refuse, on s'arrête : rien ne doit être perdu. */
const copierAuto = () => {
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
    abime = '';
  }
  const { rappels, ferme, exporteLe } = S;
  S = { ...DEPART(), ...donnees, rappels, ferme, ...(exporteLe ? { exporteLe } : {}) };
  vue = { ...vue, conseils: '', buts: 'tout', evo: '', projets: 'Tous', carte: 0, reponse: false, pas: 1, mois: 0, jour: auj(), recap: null };
  appliquerTheme();
  fermer();
  const h = S.accueilli ? 'accueil' : 'bienvenue';
  if (location.hash !== '#' + h) remplacer(h);
};
const derniereCopie = () => 'Dernière copie : ' + (S.exporteLe ? jolieDate(S.exporteLe) : 'aucune');
/* Le bloc « Mes données » du profil. */
const blocDonnees = () =>
  `<section class="donnees"><b>Mes données</b><p class="p">Elles restent sur cet appareil.${S.ferme ? ' Seules les heures de tes rappels sont envoyées.' : ''}</p>${choixDonnees('exporter', 'exporter', 'Exporter une copie', `<span id="exporteLe">${derniereCopie()}</span>`)}${choixDonnees('importer', 'importer', 'Importer une copie', 'Remplace ce qui est sur cet appareil')}${tiroir(CLE_AUTO) ? choixDonnees('revenirAuto', 'gauche', 'Revenir à la copie automatique', 'Faite avant le dernier grand changement') : ''}<p class="p">Le fichier contient tes objectifs et tes bilans en clair. Garde-le dans un endroit sûr.</p></section>`;
const choixDonnees = (a, icone, titre, aide) =>
  `<button type="button" class="verre choix" data-a="${a}"><span class="pic">${ic(icone)}</span><span>${titre}<small>${aide}</small></span></button>`;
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
      ...combien([...d.priorites, ...(d.planifies || [])], 'tâche', 'tâches'),
      ...combien(d.habitudes, 'routine', 'routines'),
      ...combien(d.buts, 'objectif', 'objectifs'),
      ...combien(d.projets, 'projet', 'projets'),
      ...combien(d.bilans, 'bilan', 'bilans'),
    ];
  ouvrir(
    `<h2 style="font-size:24px">Remplacer par cette copie ?</h2><p>Copie du ${recue.quand.toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}.<br><b>${contenu.join(', ') || 'Aucune tâche'}.</b></p><p class="p">Elle remplace tout ce qui est sur cet appareil.${abime ? '' : ' Tes données actuelles vont dans la copie automatique : tu pourras y revenir.'}</p><div class="rang"><button class="verre" data-a="fermer">Annuler</button><button class="verre" style="flex:1" data-a="importerOui">Oui, remplacer</button></div>`,
  );
};
/* PROPOSER L'ESSENTIEL : on donne des points à chaque tâche, la plus haute passe en premier.
   3 points si ses mots disent qu'elle est pressée, puis 3, 2 ou 1 points selon l'ordre des évolutions cochées.
   À égalité, la première écrite gagne. Ce n'est qu'une proposition : la personne peut en choisir une autre. */
const PRESSE = /examen|devoir|rendre|urgent|avant|client|reunion|rendez-vous|rdv|payer|finir|terminer|aujourd/;
const proposerEssentiel = (L, ordre) => {
  const points = (x) => {
    const rang = ordre.indexOf(x.e);
    return (PRESSE.test(sansAccent(x.t)) ? 3 : 0) + (rang < 0 ? 0 : Math.max(0, 3 - rang));
  };
  const x = [...L].sort((a, b) => points(b) - points(a))[0];
  /* la raison affichée sous la tâche, dans « L'essentiel d'abord » */
  const raison = PRESSE.test(sansAccent(x.t))
    ? 'elle semble pressée.'
    : x.e === ordre[0]
      ? `elle nourrit ton évolution ${EVOLUTIONS[x.e].nom.toLowerCase()}, que tu as mise en premier.`
      : 'c’est la mieux placée dans ton ordre.';
  return { id: x.id, raison };
};
/* Les habitudes d'exemple suivent le réveil et le coucher choisis, sans se chevaucher. */
const placerHabitudes = (H, heures) => {
  const decalage = enMin(S.reveil) - enMin('06:30'),
    pris = [],
    R = {};
  [...H]
    .sort((a, b) => enMin(heures[a.id]) - enMin(heures[b.id]))
    .forEach((h) => {
      const m = enMin(heures[h.id]),
        /* celles du matin bougent avec le réveil, les autres gardent leur heure si elle convient */
        voulu = m < 720 ? m + decalage : m,
        t = placeLibre(h.min, Math.min(Math.max(voulu, enMin(S.reveil) + 15), finJour() - h.min - 15), pris);
      if (t === null) return;
      R[h.id] = enHeure(t);
      pris.push({ debut: t, fin: t + h.min });
    });
  return R;
};
/* Fin de l'accueil de départ : on installe les exemples choisis, dans l'ordre des cases cochées.
   Le thème, les bilans et les conseils déjà lus sont gardés. */
const preparer = () => {
  const { priorites, habitudes, buts, projets, plusTard, heures } = structuredClone(PROFILS[arr.profil]),
    ordre = [...arr.ordre, ...Object.keys(EVOLUTIONS).filter((k) => !arr.ordre.includes(k))],
    ranger = (L) => [...L].sort((a, b) => ordre.indexOf(a.e) - ordre.indexOf(b.e)),
    /* une priorité par évolution cochée, prise dans les exemples ou dans PREMIERS */
    P = arr.ordre.map(
      (e) =>
        priorites.find((x) => x.e === e) || { id: 'p-' + e, ...PREMIERS[e], e, but: '', i: 5, u: 4, f: 5 },
    );
  /* s'il reste de la place, on complète avec les autres exemples */
  P.push(...priorites.filter((x) => !P.includes(x)));
  /* les tâches écrites par la personne remplacent toutes les priorités d'exemple */
  const siennes = arr.taches
      .filter((x) => x.t.trim())
      .map((x, i) => ({ id: 'a' + (i + 1), t: x.t.trim(), e: deviner(x.t).e, min: x.min, date: '', but: '', i: 3, u: 3, f: 3 })),
    essentiel = siennes.length ? proposerEssentiel(siennes, arr.ordre) : null;
  if (essentiel) siennes.sort((a, b) => (b.id === essentiel.id) - (a.id === essentiel.id));
  S = {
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
    priorites: siennes.length ? siennes : P.slice(0, 3),
    essentiel,
    habitudes: ranger(habitudes),
    ordre,
    buts,
    projets,
    plusTard,
  };
  vue = { ...vue, buts: 'tout', evo: '', projets: 'Tous' };
  S.heures = placerHabitudes(habitudes, heures);
  S.arrive = { jour: auj(), min: maintenant() };
  /* les priorités se placent entre les habitudes : une heure après le réveil, ou à partir de maintenant */
  const occupees = habitudesDuJour()
    .filter((h) => S.heures[h.id])
    .map((h) => ({ debut: surLigne(S.heures[h.id]), fin: surLigne(S.heures[h.id]) + h.min }));
  Object.assign(S.heures, placerTaches(S.priorites, Math.max(enMin(S.reveil) + 60, maintenant()), occupees).heures);
};
/* Activer ou désactiver un jour. On garde toujours au moins un jour. */
const basculer = (x, i) => {
  const j = [...x.j];
  j[i] = j[i] === '1' ? '0' : '1';
  if (!j.includes('1')) return dire('Garde au moins un jour.');
  x.j = j.join('');
};
/* Ajouter une priorité. Au-delà de trois, la dernière part dans « Plus tard ». */
const nouvellePriorite = (t, e, m, date = '') => {
  S.priorites = S.priorites.filter((p) => !estFait(p.id));
  S.priorites.push({ id: 'p' + Date.now().toString(36), t, e, min: m, date, but: '', i: 3, u: 3, f: 3 });
  if (S.priorites.length > 3) {
    /* on met de côté la dernière des anciennes qui n'est pas pour aujourd'hui ou demain */
    const i = [2, 1, 0].find((n) => !estProche(S.priorites[n])) ?? 2,
      [x] = S.priorites.splice(i, 1);
    S.plusTard.push(x.t);
    if (x.date) S.datesPlusTard[x.t] = x.date;
    return x.t;
  }
};

/* ---------- LES RAPPELS ----------
   À l'heure d'une tâche, l'appareil affiche une notification. Cela marche tant que l'application est ouverte :
   un site ne peut pas prévenir tout seul quand il est fermé. Pour cela, il y a le serveur, plus bas. */
const autorise = () => window.Notification?.permission === 'granted';
/* sw.js est le fichier qui affiche les notifications. Il ne marche que sur le site en ligne. */
const preparerRappels = async () => {
  try {
    await navigator.serviceWorker.register('sw.js');
    return await navigator.serviceWorker.ready;
  } catch {
    return null;
  }
};
/* tag : deux rappels de la même tâche se remplacent au lieu de s'empiler */
const notifier = async (titre, texte, tag) => {
  const sw = await preparerRappels();
  if (!sw || !autorise()) return false;
  await sw.showNotification(titre, { body: texte, tag, icon: 'icones/icone-192.png', lang: 'fr' });
  return true;
};
/* Les tâches dont l'heure vient d'arriver, depuis 15 minutes au plus. Chacune prévient une seule fois par jour. */
function verifierRappels() {
  /* S.ferme : le serveur s'en occupe déjà, on ne prévient pas deux fois */
  if (!S.rappels || S.ferme || !autorise()) return;
  if (S.avertis?.jour !== auj()) S.avertis = { jour: auj(), vus: [] };
  const m = maintenant();
  tachesDuJour()
    .filter((x) => x.debut !== null && !estFait(x.id) && x.debut <= m && m - x.debut < 15)
    .forEach((x) => {
      /* si on change l'heure de la tâche, elle peut prévenir à nouveau */
      const cle = x.id + x.debut;
      if (S.avertis.vus.includes(cle)) return;
      S.avertis.vus.push(cle);
      garder();
      notifier(x.t, `C’est l’heure. ${heures(x.min)} suffisent.`, x.id);
    });
}
/* ---------- LES RAPPELS QUAND L'APPLICATION EST FERMÉE ----------
   L'application donne au serveur les heures des 7 prochains jours, jamais le nom des tâches.
   SERVEUR est dans donnees.js. Tant qu'il est vide, rien n'est envoyé. */
/* Les tâches d'un jour à venir : n = 1 pour demain, 2 pour après-demain… */
const tachesDansJours = (n) => {
  if (!n) return tachesDuJour().filter((x) => !estFait(x.id));
  const d = dans(n),
    j = (jour() + n) % 7;
  return [
    /* une priorité cochée aujourd'hui est finie : pas de rappel les jours suivants */
    ...S.priorites.filter((p) => !estFait(p.id)).slice(0, 3).map((p) => ({ ...p, min: 0 })),
    ...planifiesDu(d),
    ...S.habitudes.filter((h) => h.j[j] === '1'),
  ].map((x) => ({ ...x, debut: S.heures[x.id] ? surLigne(S.heures[x.id]) : null }));
};
/* L'agenda des 7 jours : le moment exact, et ce que le téléphone affichera. */
const agendaRappels = () =>
  [0, 1, 2, 3, 4, 5, 6]
    .flatMap((n) => {
      const [a, m, j] = dans(n).split('-').map(Number);
      /* il est minuit passé et on se couche tard : 00:50 veut dire tout à l'heure, pas la nuit prochaine */
      const nuit = !n && maintenant() >= 1440 ? 1440 : 0;
      return tachesDansJours(n)
        .filter((x) => x.debut !== null)
        .map((x) => ({
          quand: new Date(a, m - 1, j, 0, x.debut >= 1440 ? x.debut - nuit : x.debut).getTime(),
          t: x.t,
          texte: x.min ? `C’est l’heure. ${heures(x.min)} suffisent.` : 'C’est l’heure.',
          id: x.id,
        }));
    })
    .filter((x) => x.quand > Date.now())
    .sort((a, b) => a.quand - b.quand);
/* Parler au serveur. keepalive : la demande part même si on ferme l'application juste après. */
const direAuServeur = async (adresse, heures) => {
  const r = await fetch(SERVEUR + '/rappels', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adresse, heures }),
  });
  if (!r.ok) throw new Error('serveur ' + r.status);
};
/* Ranger l'agenda dans le téléphone, puis envoyer les heures si elles ont changé. */
let dernierEnvoi = '';
const envoyerAgenda = async () => {
  if (!SERVEUR || !S.rappels || !S.ferme) return;
  const sw = await navigator.serviceWorker.ready,
    abo = await sw.pushManager.getSubscription();
  if (!abo || !autorise()) {
    /* l'appareil n'est plus inscrit : on revient aux rappels « application ouverte » */
    S.ferme = 0;
    return garder();
  }
  const agenda = agendaRappels(),
    L = [...new Set(agenda.map((x) => x.quand))].slice(0, 100),
    cle = abo.endpoint + L;
  await (await caches.open('rappels')).put('agenda', new Response(JSON.stringify(agenda)));
  if (cle === dernierEnvoi) return;
  await direAuServeur(abo.endpoint, L);
  dernierEnvoi = cle;
};
/* Après un changement, on attend 2 secondes : dix touchers de suite font un seul envoi. */
let attente = 0;
function prevoirEnvoi() {
  clearTimeout(attente);
  if (SERVEUR && S.rappels && S.ferme) attente = setTimeout(() => envoyerAgenda().catch(() => {}), 2000);
}
/* Inscrire cet appareil auprès du serveur. */
const inscrire = async () => {
  if (!SERVEUR || !window.PushManager) return;
  const sw = await preparerRappels(),
    { cle } = await (await fetch(SERVEUR + '/cle')).json();
  await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle });
  S.ferme = 1;
  dernierEnvoi = '';
  await envoyerAgenda();
};
/* Désinscrire : le serveur efface tout ce qu'il sait de cet appareil. */
const desinscrire = async () => {
  const sw = await navigator.serviceWorker.ready,
    abo = await sw.pushManager.getSubscription();
  if (!abo) return;
  await direAuServeur(abo.endpoint, []).catch(() => {});
  await abo.unsubscribe();
};

/* Ce que dit la cloche : les notifications sont activées, possibles ou impossibles ici. */
const etatRappels = () => {
  if (S.rappels && autorise())
    return `<p><b>Notifications activées</b><br><small>À l’heure de chaque tâche, ${S.ferme ? 'même si l’application est fermée' : 'tant que l’application reste ouverte'}.</small></p>${SERVEUR && window.PushManager && !S.ferme ? `<button class="verre" data-a="rappelsOui">${ic('cloche')}Recevoir aussi application fermée</button>` : ''}<button class="lien" data-a="rappelsNon">Désactiver</button>`;
  if (!window.Notification || !navigator.serviceWorker || !location.protocol.startsWith('http'))
    return '<p class="p">Pour recevoir des notifications, ouvre l’application en ligne. Sur iPhone, ouvre-la depuis l’icône de l’écran d’accueil.</p>';
  if (Notification.permission === 'denied')
    return '<p class="p">Les notifications sont bloquées. Autorise-les pour ce site dans les réglages de ton appareil ou de ton navigateur.</p>';
  return `<button class="verre" data-a="rappelsOui">${ic('cloche')}Activer les notifications</button>`;
};

/* CE QU'ON PEUT SUPPRIMER. trouver : son nom, effet : ce qui sera perdu, enlever : le retirer de S. */
const sansId = (liste, id) => (S[liste] = S[liste].filter((x) => x.id !== id));
const SUPPRIMABLES = {
  projet: {
    trouver: (id) => S.projets.find((x) => x.id === id).t,
    effet: 'Le projet et ses jalons seront effacés. On ne peut pas revenir en arrière.',
    enlever: (id) => sansId('projets', id),
  },
  but: {
    trouver: (id) => but(id).t,
    effet: 'L’objectif sera effacé. Tes tâches et tes routines restent.',
    enlever: (id) => sansId('buts', id),
  },
  habitude: {
    trouver: (id) => S.habitudes.find((x) => x.id === id).t,
    effet: 'Cette routine ne sera plus proposée.',
    enlever: (id) => sansId('habitudes', id),
  },
  priorite: {
    trouver: (id) => S.priorites.find((x) => x.id === id).t,
    effet: 'Cette tâche sera effacée de ta journée.',
    enlever: (id) => sansId('priorites', id),
  },
  plan: {
    trouver: (id) => S.planifies.find((x) => x.id === id).t,
    effet: 'Cette tâche sera effacée de ton agenda.',
    enlever: (id) => sansId('planifies', id),
  },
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
};
/* Les champs pour planifier une tâche. x : la tâche à changer, ou les valeurs de départ. */
const champsPlan = (x) =>
  champ('t', 'Quelle tâche ?', x.t, 'required maxlength="60" autocomplete="off"') +
  champ('jour', 'Quel jour ?', x.jour, `type="date" required min="${x.jour < auj() ? x.jour : auj()}"`) +
  champ('h', 'À quelle heure ? (facultatif)', x.h, 'type="time"') +
  `<label for="m">Durée<select id="m" name="m">${[...new Set([15, 30, 45, 60, 90, 120, 180, x.min])]
    .sort((a, b) => a - b)
    .map((m) => `<option value="${m}" ${m === x.min ? 'selected' : ''}>${heures(m)}</option>`)
    .join('')}</select></label>`;
/* Garder le jour, l'heure et la durée d'une tâche planifiée. */
const poserPlan = (x, f) => {
  Object.assign(x, { t: f.t.trim(), e: x.t === f.t.trim() ? x.e : deviner(f.t).e, min: +f.m, jour: f.jour });
  delete x.report;
  if (f.h) S.heures[x.id] = f.h;
  else delete S.heures[x.id];
  vue.jour = f.jour;
  /* en journée légère, une tâche longue reste cachée : on le dit */
  if (f.jour !== auj()) dire('Planifiée : ' + jolieDate(f.jour) + '.');
  else if (S.mode !== 'normal' && x.min > (S.mode === 'recup' ? 10 : 15)) dire('Gardée. Elle s’affichera en journée normale.');
  else dire('Ajoutée à ta journée.');
};
/* Un lien YouTube valable ? On renvoie l'adresse complète, ou rien. */
const lienYoutube = (l) => {
  try {
    const u = new URL(/^https?:\/\//i.test(l.trim()) ? l.trim() : 'https://' + l.trim());
    if (!/^((www|m)\.)?youtube\.com$|^youtu\.be$/.test(u.hostname) || u.pathname === '/') return '';
    u.protocol = 'https:';
    return u.href;
  } catch {
    return '';
  }
};
/* ce que font les formulaires */
/* f contient ce qui a été écrit : f.t est le champ dont le name est "t". */
const ENVOIS = {
  rien: () => false,
  priorite(f) {
    const range = nouvellePriorite(f.t, f.evo, Math.min(240, Math.max(5, +f.m || 30)), f.date);
    dire('Priorité ajoutée.' + (range ? ` « ${range} » attend dans Plus tard.` : ''));
  },
  /* la ligne du temps : l'heure d'une tâche, puis le réveil et le coucher */
  heure(f) {
    S.heures[vue.tache] = f.h;
    if (S.decale) delete S.decale.heures[vue.tache];
    dire('Heure enregistrée.');
  },
  nuit(f) {
    if (f.r === f.c) {
      dire('Choisis deux heures différentes.');
      return false;
    }
    S.reveil = f.r;
    S.coucher = f.c;
    dire('Ta journée va de ' + f.r + ' à ' + f.c + '.');
  },
  planifier(f) {
    if (!f.t.trim()) return false;
    const x = { id: 'j' + Date.now().toString(36) };
    poserPlan(x, f);
    S.planifies.push(x);
  },
  replanifier(f) {
    if (!f.t.trim()) return false;
    poserPlan(
      S.planifies.find((x) => x.id === vue.plan),
      f,
    );
  },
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
  /* les dates limites : un champ par priorité, son nom est « d- » suivi de l'id */
  dates(f) {
    S.priorites.forEach((p) => {
      if ('d-' + p.id in f) p.date = f['d-' + p.id];
    });
    dire('Dates enregistrées.');
  },
  bilan(f) {
    S.bilans.push({ d: auj(), t: f.t });
    const t = f.d.trim();
    if (t) {
      /* l'essentiel de demain est une tâche posée sur demain ; un seul à la fois */
      S.planifies.forEach((x) => delete x.ess);
      S.planifies.push({
        id: 'j' + Date.now().toString(36),
        t,
        e: deviner(t).e,
        min: 30,
        ess: 1,
        /* après minuit, si on se couche tard, « demain » est déjà la date d'aujourd'hui */
        jour: maintenant() >= 1440 ? auj() : dans(1),
      });
    }
    dire(t ? 'Bilan enregistré. Ton essentiel est posé pour demain.' : 'Bilan enregistré. Bonne soirée.');
  },
  but(f) {
    const g = but(vue.but);
    g.t = f.t;
    g.ech = [f.e0, f.e1, f.e2, f.e3, f.e4];
  },
  projet(f) {
    S.projets.push({
      id: Date.now().toString(36),
      t: f.t,
      d: f.d,
      ic: 'drapeau',
      etat: 'Planifié',
      date: f.date,
      but: '',
      jalons: f.j
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => [x, 0]),
    });
    vue.projets = 'Tous';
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
  profil(f) {
    S.nom = f.n.trim();
  },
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
  idee(f, el) {
    if (f.t.trim()) {
      S.plusTard.push(f.t.trim());
      dire('Notée pour plus tard. Reviens à ta tâche.');
      el.reset();
      garder();
    }
    return false;
  },
  chat(f) {
    const q = f.t.trim();
    if (!q) return false;
    parler(
      q,
      /fatigu|epuis|épuis/i.test(q)
        ? 'fatigue'
        : /bloqu|dur|envie|difficile/i.test(q)
          ? 'bloque'
          : /commenc|priorit|quoi faire|organis/i.test(q)
            ? 'ordre'
            : /bilan|avanc|progr|où j/i.test(q)
              ? 'bilan'
              : 'autre',
    );
    return false;
  },
};

/* ---------- 5. VERRE LIQUIDE ---------- */
/* calme : la personne veut moins d'animations. ancien : la dernière place de chaque goutte. */
const calme = matchMedia('(prefers-reduced-motion:reduce)'),
  ancien = {};
/* pose la goutte sous le choix actif ; si elle était ailleurs, elle glisse en s'étirant */
function poser(boite, nom) {
  const g = $('.goutte', boite),
    b = $('[aria-pressed=true],[aria-current=page]', boite);
  if (!b) {
    g.style.opacity = 0;
    delete ancien[nom];
    return;
  }
  /* n : la nouvelle place, a : l'ancienne. */
  const n = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight },
    a = ancien[nom];
  if (!n.w) return;
  ancien[nom] = n;
  Object.assign(g.style, {
    opacity: 1,
    width: n.w + 'px',
    height: n.h + 'px',
    transform: `translate(${n.x}px,${n.y}px)`,
  });
  if (boite.scrollWidth > boite.clientWidth) boite.scrollLeft = n.x - (boite.clientWidth - n.w) / 2;
  /* Pas d'ancienne place, ou rien n'a bougé : pas d'animation. */
  if (!a || calme.matches || (a.x === n.x && a.y === n.y)) return;
  /* T décrit une position. vert : la goutte se déplace de haut en bas (menu de l'ordinateur). */
  const T = (x, y, w, h, sx = 1, sy = 1) => ({
      width: w + 'px',
      height: h + 'px',
      transform: `translate(${x}px,${y}px) scale(${sx},${sy})`,
    }),
    vert = a.x === n.x,
    mx = Math.min(a.x, n.x),
    my = Math.min(a.y, n.y);
  /* L'animation : départ, étirement, petit rebond, arrivée. Elle dure 560 millisecondes. */
  g.animate(
    [
      T(a.x, a.y, a.w, a.h),
      vert
        ? { ...T(a.x, my, a.w, Math.abs(a.y - n.y) + n.h, 0.9, 1), offset: 0.38 }
        : { ...T(mx, a.y, Math.max(a.x + a.w, n.x + n.w) - mx, a.h, 1, 0.86), offset: 0.38 },
      { ...T(n.x, n.y, n.w, n.h, 1.07, 1.06), offset: 0.7 },
      { ...T(n.x, n.y, n.w, n.h, 0.98, 0.99), offset: 0.86 },
      T(n.x, n.y, n.w, n.h),
    ],
    { duration: 560, easing: 'ease-out' },
  );
}
/* LES ANNEAUX TOURNENT : quand le nombre change, l'anneau fait un tour et se remplit. */
const tours = {};
function tourner() {
  document.querySelectorAll('[data-anneau]').forEach((a) => {
    const nom = a.dataset.anneau,
      n = +a.dataset.n,
      avant = tours[nom] ?? 0;
    tours[nom] = n;
    if (avant === n || calme.matches) return;
    $('svg', a).animate([{ transform: 'rotate(-90deg)' }, { transform: 'rotate(270deg)' }], {
      duration: 900,
      easing: 'cubic-bezier(.3,.7,.2,1)',
    });
    /* l'anneau du jour s'allonge ; celui des étapes allume ses nouvelles parts une par une */
    if (nom === 'jour')
      a.querySelectorAll('circle')[1].animate([{ strokeDasharray: avant + ' 100' }, { strokeDasharray: n + ' 100' }], {
        duration: 900,
        easing: 'ease-out',
      });
    else
      a.querySelectorAll('.ok').forEach((c, i) => {
        if (i >= avant) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: (i - avant) * 150, fill: 'backwards' });
      });
  });
}
/* Poser toutes les gouttes d'un écran. */
const placerGouttes = (d) => d.querySelectorAll('[data-goutte]').forEach((b) => poser(b, b.dataset.goutte));
/* la lumière suit le doigt, puis le bouton tremble comme de la gelée */
/* Les éléments qui réagissent au doigt. appuye : celui qu'on touche en ce moment. */
const TOUCHE = '.verre,[data-goutte]>button,#onglets a';
let appuye = null;
/* Donner au CSS la position du doigt dans le bouton (--x et --y). */
const lumiere = (e) => {
  const r = appuye.getBoundingClientRect();
  appuye.style.setProperty('--x', e.clientX - r.left + 'px');
  appuye.style.setProperty('--y', e.clientY - r.top + 'px');
};
/* addEventListener veut dire « quand ceci arrive, fais cela ». Ici : le doigt ou la souris appuie… */
document.addEventListener('pointerdown', (e) => {
  appuye = e.target.closest(TOUCHE);
  if (appuye) {
    lumiere(e);
    appuye.classList.remove('gelee');
    appuye.classList.add('appui');
  }
});
/* … il bouge… */
document.addEventListener('pointermove', (e) => {
  if (appuye) lumiere(e);
});
/* … il se lève : le bouton tremble comme de la gelée. */
['pointerup', 'pointercancel'].forEach((n) =>
  document.addEventListener(n, () => {
    if (!appuye) return;
    const b = appuye;
    appuye = null;
    b.classList.remove('appui');
    if (b.matches('.verre')) b.classList.add('gelee');
  }),
);
document.addEventListener('animationend', (e) => {
  if (e.animationName === 'gelee') e.target.classList.remove('gelee');
});

/* ---------- LE CLAVIER DU TÉLÉPHONE ----------
   Quand on touche un champ, on calcule la place libre au-dessus du clavier et on y remonte le champ. */
let hauteurMax = innerHeight,
  largeur = innerWidth;
/* Est-ce un champ où l'on tape du texte ? (une date n'ouvre pas le clavier) */
const seTape = (el) => el && el.matches('textarea,input:not([type=date],[type=time])');
/* el : le champ actif. vv : la partie de l'écran vraiment visible. */
function clavier() {
  const el = document.activeElement,
    racine = document.documentElement,
    vv = window.visualViewport;
  if (largeur !== innerWidth) {
    largeur = innerWidth;
    hauteurMax = 0;
  }
  hauteurMax = Math.max(hauteurMax, innerHeight);
  const actif = seTape(el) && (innerWidth < 900 || matchMedia('(pointer:coarse)').matches);
  racine.classList.toggle('clavier', !!actif);
  if (!actif) return;
  const visible = vv ? vv.height : innerHeight;
  // certains téléphones ne disent pas que le clavier est ouvert : on compte alors 46 % de l'écran
  const dispo = visible < hauteurMax - 120 ? visible : hauteurMax * 0.46;
  racine.style.setProperty('--dispo', dispo + 'px');
  racine.style.setProperty('--decale', (vv ? vv.offsetTop : 0) + 'px');
  const r = el.getBoundingClientRect(),
    haut = vv ? vv.offsetTop : 0;
  /* Dans une fenêtre, on fait défiler la fenêtre. Sinon, on fait défiler la page. */
  if (feuille.open) {
    const f = feuille.getBoundingClientRect();
    if (r.bottom > f.bottom - 12 || r.top < f.top + 30) feuille.scrollTop += r.top - f.top - 52;
  } else if ($('#minuteur').hidden)
    scrollBy(0, r.top - haut - (el.id === 'chat' ? Math.max(90, dispo - r.height - 14) : 116));
}
let tClavier;
/* Attendre un peu avant de calculer : le clavier met un instant à monter. */
const clavierBientot = (ms) => {
  clearTimeout(tClavier);
  tClavier = setTimeout(clavier, ms);
};
/* Quand on entre dans un champ, qu'on en sort, qu'on valide, ou que l'écran change de taille. */
document.addEventListener('focusin', (e) => {
  if (seTape(e.target)) {
    clavier();
    clavierBientot(350);
  }
});
document.addEventListener('focusout', () => clavierBientot(300));
document.addEventListener('submit', () => clavierBientot(300));
feuille.addEventListener('close', () => clavierBientot(50));
window.visualViewport?.addEventListener('resize', () => clavierBientot(60));

/* ---------- 6. DÉMARRAGE ---------- */
/* Le menu : l'adresse, le nom affiché, l'icône. */
const RUBRIQUES = [
  ['accueil', 'Accueil', 'maison'],
  ['objectifs', 'Objectifs', 'cible'],
  ['projets', 'Projets', 'couches'],
  ['apprendre', 'Apprendre', 'ecole'],
  ['assistant', 'IA', 'etoile'],
];
/* Quel écran afficher ? On lit l'adresse après le #. Adresse inconnue : l'Accueil. */
const page = () => {
  if (abime) return 'secours';
  const h = location.hash.slice(1);
  return ARTICLES.some((a) => 'conseil-' + a.id === h)
    ? 'article'
    : ECRANS[h] && h !== 'article' && h !== 'secours'
      ? h
      : 'accueil';
};
/* Écrire le thème choisi sur la page. style.css fait le reste. */
const appliquerTheme = () => {
  S.theme
    ? (document.documentElement.dataset.theme = S.theme)
    : delete document.documentElement.dataset.theme;
};
/* Le jour affiché à l'écran, pour voir quand on a changé de jour. */
let jourAffiche = '';
/* LA FONCTION CENTRALE : elle affiche l'écran actuel. On l'appelle après chaque changement. */
function dessiner(touche) {
  const p = page();
  reporter();
  classerFinies();
  noterJour();
  jourAffiche = auj();
  /* Un article ouvert est noté comme lu. */
  if (p === 'article') {
    const id = location.hash.slice(9);
    S.lus = [...new Set([...(S.lus || []), id])];
    garder();
  }
  /* On remplace tout le contenu de l'écran par le HTML de la fonction choisie. */
  /* pendant l'accueil de départ, le menu et les boutons du haut sont cachés (style.css) */
  document.documentElement.classList.toggle('arrivee', p === 'bienvenue' || p === 'secours');
  $('#contenu').innerHTML =
    (refus && p !== 'bienvenue' && p !== 'secours'
      ? `<section class="carte donnees" role="alert"><h2>Ton dernier changement n’est pas gardé</h2><p>La mémoire de ce navigateur est pleine ou bloquée. Exporte une copie maintenant pour ne rien perdre.</p><button class="verre" data-a="exporter">${ic('exporter')}Exporter une copie</button></section>`
      : '') + ECRANS[p]();
  placerGouttes($('#contenu'));
  tourner();
  /* Ces écrans n'ont pas d'onglet : on allume celui de leur rubrique. */
  const parent =
    {
      semaine: 'objectifs',
      videos: 'apprendre',
      progression: 'accueil',
      ecrire: 'accueil',
      bienvenue: 'accueil',
      conseils: 'apprendre',
      article: 'apprendre',
    }[p] || p;
  document
    .querySelectorAll('#onglets a')
    .forEach((a) =>
      a.hash === '#' + parent ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
    );
  poser($('#onglets'), 'onglets');
  /* On garde le curseur sur le bouton qu'on vient de toucher. */
  if (touche) {
    const b = [...document.querySelectorAll('#contenu [data-a]')].find(
      (x) => x.dataset.a === touche.a && x.dataset.id === touche.id,
    );
    if (b) {
      b.focus({ preventScroll: true });
      if (b.matches('.verre')) b.classList.add('gelee');
    }
  }
}
/* UN CLIC, n'importe où : on cherche le bouton touché, on lance son action, on range, on redessine. */
document.addEventListener('click', (e) => {
  if (e.target === feuille) return fermer();
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const avant = location.hash;
  if (ACTIONS[b.dataset.a](b.dataset.id, b) === false) return garder();
  garder();
  if (location.hash === avant) dessiner(b.dataset);
});
/* UN FORMULAIRE VALIDÉ. preventDefault empêche le navigateur de recharger la page. */
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  if (ENVOIS[f.dataset.f](Object.fromEntries(new FormData(f)), f) === false) return;
  garder();
  fermer();
  dessiner();
});
/* PENDANT QU'ON ÉCRIT : on range le brouillon à chaque lettre, et la recherche se met à jour. */
document.addEventListener('input', (e) => {
  if (e.target.id === 'tx') {
    S.texte = e.target.value;
    garder();
  }
  /* l'accueil de départ : chaque réponse est retenue pendant qu'on la donne */
  const da = e.target.dataset;
  if (e.target.id === 'arr') arr.nom = e.target.value;
  if (da.arr) arr[da.arr] = e.target.value;
  if (da.arrt) arr.taches[da.arrt].t = e.target.value;
  if (da.arrm) arr.taches[da.arrm].min = +e.target.value;
  if (e.target.dataset.act) {
    S.brouillon[e.target.dataset.act].act = e.target.value;
    garder();
  }
  /* La recherche regarde partout et montre six résultats au plus. */
  if (e.target.id === 'q') {
    const q = sansAccent(e.target.value).trim(),
      L = [
        ...S.priorites.map((x) => [x.t, 'accueil']),
        ...S.habitudes.map((x) => [x.t, 'semaine']),
        ...S.planifies.map((x) => [x.t, 'objectifs']),
        ...S.chaines.map((x) => [x.t, 'videos']),
        ...S.buts.map((x) => [x.t, 'objectifs']),
        ...S.projets.map((x) => [x.t, 'projets']),
        ...S.apprendre.ressources.map((x) => [x[1], 'apprendre']),
        ...ARTICLES.map((a) => [a.t, 'conseil-' + a.id]),
      ]
        .filter((x) => q && sansAccent(x[0]).includes(q))
        .slice(0, 6);
    $('#res').innerHTML =
      L.map(
        ([t, p]) =>
          `<button type="button" class="coche" data-a="trouver" data-id="${p}"><span>${net(t)}</span></button>`,
      ).join('') || (q ? '<p class="p">Aucun résultat.</p>' : '');
  }
});
/* Toucher un résultat : on va à son écran. */
ACTIONS.trouver = (p) => {
  fermer();
  location.hash = p;
};
/* ---------- REVENIR EN ARRIÈRE ----------
   Chaque écran ouvert reçoit un numéro, le rang : 0 pour le premier, puis 1, 2… Au-dessus de 0, on peut revenir. */
let rang = history.state?.rang ?? 0,
  remplace = false;
const noterRang = () => {
  try {
    history.replaceState({ rang }, '');
  } catch {
    /* rien */
  }
};
noterRang();
/* Changer d'écran sans garder l'ancien : on ne revient pas dans un formulaire déjà fini. */
const remplacer = (h) => {
  remplace = true;
  location.replace('#' + h);
};
/* GLISSER LE DOIGT VERS LA DROITE = retour, comme sur iPhone. Une fenêtre ouverte se ferme d'abord. */
let glisse = null;
const fleche = document.createElement('div');
fleche.id = 'fleche';
fleche.setAttribute('aria-hidden', 'true');
fleche.innerHTML = ic('gauche');
document.body.append(fleche);
document.addEventListener(
  'touchstart',
  (e) => {
    const t = e.touches[0];
    /* on ne gêne pas les champs ni les barres de choix, qui se glissent aussi */
    glisse =
      e.touches.length > 1 || e.target.closest('input,textarea,select,.barre,#onglets') || !$('#minuteur').hidden
        ? null
        : { x: t.clientX, y: t.clientY, d: 0 };
  },
  { passive: true },
);
document.addEventListener(
  'touchmove',
  (e) => {
    if (!glisse) return;
    const dx = e.touches[0].clientX - glisse.x,
      dy = Math.abs(e.touches[0].clientY - glisse.y);
    /* le doigt part vers le bas ou vers la gauche : c'est un défilement, on oublie */
    if (dy > 40 || dx < -20) glisse = null;
    else glisse.d = dx > dy * 2 ? dx : 0;
    const d = Math.min(1, (glisse?.d || 0) / 90);
    fleche.style.opacity = d;
    fleche.style.transform = `translate(${d * 55 - 55}px,-50%)`;
    fleche.classList.toggle('pret', d === 1);
  },
  { passive: true },
);
const lacher = (va) => {
  const oui = va && glisse?.d >= 90;
  glisse = null;
  fleche.style.opacity = 0;
  fleche.style.transform = 'translate(-55px,-50%)';
  if (!oui) return;
  if (feuille.open) return fermer();
  const p = page();
  /* dans un parcours, on recule d'une étape */
  if (p === 'bienvenue') {
    if (arr.pas > 1) {
      ACTIONS.arrMoins();
      dessiner();
    }
  } else if (p === 'ecrire' && vue.pas > 1) {
    ACTIONS.pasMoins();
    dessiner();
  } else if (rang > 0 || p !== 'accueil') ACTIONS.retour();
};
document.addEventListener('touchend', () => lacher(true));
document.addEventListener('touchcancel', () => lacher(false));

/* L'adresse a changé : on affiche le nouvel écran, depuis le haut. */
addEventListener('hashchange', () => {
  /* pas encore de numéro : c'est un nouvel écran. Sinon, on est revenu sur un ancien. */
  rang = history.state?.rang ?? (remplace ? rang : rang + 1);
  remplace = false;
  noterRang();
  fermer();
  if (page() !== 'objectifs') vue.recap = null;
  vue.reponse = false;
  dessiner();
  scrollTo(0, 0);
});
/* La fenêtre a changé de taille : on replace les gouttes. */
addEventListener('resize', () => {
  for (const k in ancien) delete ancien[k];
  placerGouttes(document);
  poser($('#onglets'), 'onglets');
});
/* On met les icônes dans les trois boutons du haut, puis les cinq rubriques dans le menu. */
[
  ['chercher', 'loupe'],
  ['rappels', 'cloche'],
  ['profil', 'moi'],
].forEach(([a, i]) => {
  $(`header [data-a=${a}]`).innerHTML = ic(i);
});
$('#onglets').insertAdjacentHTML(
  'beforeend',
  RUBRIQUES.map(([h, t, i]) => `<a href="#${h}">${ic(i)}${t}</a>`).join(''),
);
/* C'est parti : le thème, puis le premier écran. Quand la police est chargée, on replace les gouttes. */
/* première visite : on commence par l'accueil de départ */
if (!S.accueilli && !location.hash) location.replace('#bienvenue');
appliquerTheme();
/* si une donnée abîmée empêche d'afficher l'écran, on montre l'écran de secours au lieu d'une page vide */
try {
  dessiner();
} catch (e) {
  console.error(e);
  abime = tiroir(CLE);
  S = DEPART();
  dessiner();
}
/* on vérifie les rappels au départ, toutes les 20 secondes, et quand on revient sur l'application */
if (S.rappels) preparerRappels();
verifierRappels();
setInterval(verifierRappels, 20000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    verifierRappels();
    /* l'application est restée ouverte depuis hier : on affiche la nouvelle journée */
    if (jourAffiche !== auj()) {
      vue.jour = auj();
      dessiner();
    }
  }
  /* en quittant ou en revenant, le serveur reçoit les heures à jour */
  envoyerAgenda().catch(() => {});
});
prevoirEnvoi();
/* Chaque minute, on avance le repère « Maintenant » de la ligne du temps (sans toucher au reste). */
setInterval(() => {
  const l = $('#ligne');
  if (l && !feuille.open && !l.contains(document.activeElement)) l.outerHTML = ligneDuTemps();
}, 60000);
document.fonts?.ready.then(() => {
  for (const k in ancien) delete ancien[k];
  placerGouttes(document);
  poser($('#onglets'), 'onglets');
});
