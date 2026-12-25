/* =====================================================================
   SERVEUR.JS : le petit serveur qui envoie les rappels quand l'application est fermée.
   Langage : JavaScript. Il tourne chez Cloudflare (offre gratuite), pas dans le téléphone.
   Il connaît seulement l'adresse d'envoi de l'appareil et des heures.
   Il ne reçoit jamais le nom des tâches, ni le prénom, ni l'e-mail.
   ===================================================================== */

/* Le seul site autorisé à parler au serveur. */
const SITE = 'https://ibrahima-creator.github.io';
/* Les services officiels qui livrent les notifications : Google, Apple, Mozilla, Microsoft. */
const LIVREURS = [/^fcm\.googleapis\.com$/, /\.push\.apple\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
/* Les limites, pour rester dans l'offre gratuite. */
const MAX_APPAREILS = 200;
const MAX_HEURES = 100;
const MAX_ENVOIS = 40;
const MINUTE = 60000;

/* ---------- LA BASE : trois petits tableaux ---------- */
let pret = false;
const preparer = async (base) => {
  if (pret) return;
  await base.batch([
    /* reglages : les clés du serveur et ses laissez-passer */
    base.prepare('CREATE TABLE IF NOT EXISTS reglages (nom TEXT PRIMARY KEY, valeur TEXT)'),
    /* appareils : l'adresse d'envoi de chaque téléphone ou ordinateur */
    base.prepare('CREATE TABLE IF NOT EXISTS appareils (adresse TEXT PRIMARY KEY, vu INTEGER)'),
    /* rappels : une ligne par rappel à envoyer */
    base.prepare('CREATE TABLE IF NOT EXISTS rappels (quand INTEGER, adresse TEXT, PRIMARY KEY (quand, adresse)) WITHOUT ROWID'),
    base.prepare('CREATE INDEX IF NOT EXISTS par_adresse ON rappels (adresse)'),
  ]);
  pret = true;
};
const lire = async (base, nom) => {
  const l = await base.prepare('SELECT valeur FROM reglages WHERE nom = ?').bind(nom).first();
  return l && JSON.parse(l.valeur);
};

/* ---------- LES CLÉS : elles prouvent que les rappels viennent bien de ce serveur ----------
   Le serveur les fabrique tout seul la première fois : rien à copier, rien à cacher soi-même. */
const enTexte = (octets) =>
  btoa(String.fromCharCode(...new Uint8Array(octets))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const SIGNATURE = { name: 'ECDSA', namedCurve: 'P-256' };
const lesCles = async (base) => {
  const deja = await lire(base, 'cles');
  if (deja) return deja;
  const paire = await crypto.subtle.generateKey(SIGNATURE, true, ['sign', 'verify']);
  const cles = {
    publique: enTexte(await crypto.subtle.exportKey('raw', paire.publicKey)),
    privee: await crypto.subtle.exportKey('jwk', paire.privateKey),
  };
  /* si deux demandes arrivent en même temps, seule la première paire est gardée */
  await base.prepare('INSERT OR IGNORE INTO reglages VALUES (?, ?)').bind('cles', JSON.stringify(cles)).run();
  return lire(base, 'cles');
};
/* Le laissez-passer montré au livreur. Il est valable 12 heures, on le garde pour ne pas le refaire à chaque fois. */
const laissezPasser = async (base, origine, cles) => {
  const nom = 'passe ' + origine;
  const garde = await lire(base, nom);
  const maintenant = Math.floor(Date.now() / 1000);
  if (garde && garde.fin > maintenant + 3600) return garde.texte;
  const fin = maintenant + 12 * 3600;
  const bloc = (x) => enTexte(new TextEncoder().encode(JSON.stringify(x)));
  const debut = bloc({ typ: 'JWT', alg: 'ES256' }) + '.' + bloc({ aud: origine, exp: fin, sub: SITE });
  const cle = await crypto.subtle.importKey('jwk', cles.privee, SIGNATURE, false, ['sign']);
  const signe = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cle, new TextEncoder().encode(debut));
  const texte = debut + '.' + enTexte(signe);
  await base.prepare('INSERT OR REPLACE INTO reglages VALUES (?, ?)').bind(nom, JSON.stringify({ fin, texte })).run();
  return texte;
};

/* ---------- CE QUE L'APPLICATION PEUT DEMANDER ---------- */
const reponse = (contenu, etat = 200) =>
  new Response(JSON.stringify(contenu), {
    status: etat,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': SITE,
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST',
    },
  });
/* On n'accepte que l'adresse d'un vrai service de notifications. */
const adresseValable = (a) => {
  try {
    const u = new URL(a);
    return u.protocol === 'https:' && !u.port && a.length < 1000 && LIVREURS.some((l) => l.test(u.hostname));
  } catch {
    return false;
  }
};
/* Remplacer toutes les heures d'un appareil. Une liste vide : on oublie l'appareil. */
const ranger = async (base, demande) => {
  const { adresse, heures } = demande || {};
  if (!adresseValable(adresse) || !Array.isArray(heures)) return reponse({ erreur: 'demande incorrecte' }, 400);
  const t = Date.now();
  const bonnes = [...new Set(heures)].filter((h) => Number.isInteger(h) && h > t - MINUTE && h < t + 9 * 1440 * MINUTE).slice(0, MAX_HEURES);
  const connu = await base.prepare('SELECT 1 FROM appareils WHERE adresse = ?').bind(adresse).first();
  const { n } = await base.prepare('SELECT COUNT(*) AS n FROM appareils').first();
  if (!connu && n >= MAX_APPAREILS) return reponse({ erreur: 'serveur complet' }, 503);
  const suite = [base.prepare('DELETE FROM rappels WHERE adresse = ?').bind(adresse)];
  if (bonnes.length) {
    suite.push(base.prepare('INSERT OR REPLACE INTO appareils VALUES (?, ?)').bind(adresse, t));
    /* json_each transforme la liste en lignes : un seul ordre pour toutes les heures */
    suite.push(base.prepare('INSERT INTO rappels SELECT value, ? FROM json_each(?)').bind(adresse, JSON.stringify(bonnes)));
  } else suite.push(base.prepare('DELETE FROM appareils WHERE adresse = ?').bind(adresse));
  await base.batch(suite);
  return reponse({ rappels: bonnes.length });
};

/* ---------- L'ENVOI, CHAQUE MINUTE ---------- */
const envoyer = async (base) => {
  const t = Date.now();
  /* un rappel en retard de plus de 15 minutes ne sert plus à rien */
  await base.prepare('DELETE FROM rappels WHERE quand < ?').bind(t - 15 * MINUTE).run();
  const { results } = await base
    .prepare('SELECT adresse, MAX(quand) AS dernier FROM rappels WHERE quand <= ? GROUP BY adresse LIMIT ?')
    .bind(t, MAX_ENVOIS)
    .all();
  if (!results.length) return;
  const cles = await lesCles(base);
  const passes = {};
  for (const { adresse } of results) {
    const o = new URL(adresse).origin;
    passes[o] ??= await laissezPasser(base, o, cles);
  }
  const suite = [];
  await Promise.all(
    results.map(async ({ adresse, dernier }) => {
      /* le message est vide : c'est le téléphone qui retrouve le nom de la tâche */
      const r = await fetch(adresse, {
        method: 'POST',
        headers: {
          TTL: '900',
          Urgency: 'high',
          Authorization: `vapid t=${passes[new URL(adresse).origin]}, k=${cles.publique}`,
        },
      }).catch(() => null);
      /* 404 ou 410 : l'appareil ne veut plus de rappels, on l'oublie */
      const parti = r && (r.status === 404 || r.status === 410);
      if (r?.ok) suite.push(base.prepare('DELETE FROM rappels WHERE adresse = ? AND quand <= ?').bind(adresse, dernier));
      else if (parti) {
        suite.push(base.prepare('DELETE FROM rappels WHERE adresse = ?').bind(adresse));
        suite.push(base.prepare('DELETE FROM appareils WHERE adresse = ?').bind(adresse));
      } else console.log('Envoi refusé', r?.status, r && (await r.text()).slice(0, 200));
    }),
  );
  if (suite.length) await base.batch(suite);
};

export default {
  /* une demande arrive de l'application */
  async fetch(demande, env) {
    const chemin = demande.method + ' ' + new URL(demande.url).pathname;
    if (demande.method === 'OPTIONS') return reponse({});
    await preparer(env.BASE);
    if (chemin === 'GET /cle') return reponse({ cle: (await lesCles(env.BASE)).publique });
    if (chemin === 'POST /rappels') {
      if (demande.headers.get('Origin') !== SITE) return reponse({ erreur: 'site non autorisé' }, 403);
      const texte = await demande.text();
      if (texte.length > 8000) return reponse({ erreur: 'demande trop longue' }, 413);
      try {
        return await ranger(env.BASE, JSON.parse(texte));
      } catch (e) {
        console.log(e.message);
        return reponse({ erreur: 'demande incorrecte' }, 400);
      }
    }
    return reponse({ etat: 'Le serveur de rappels fonctionne.' });
  },
  /* le réveil de chaque minute */
  async scheduled(reveil, env) {
    await preparer(env.BASE);
    await envoyer(env.BASE);
  },
};
