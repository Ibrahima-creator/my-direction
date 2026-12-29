/* =====================================================================
   ICONES.JS : les dessins des icônes
   ===================================================================== */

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
  non: 'M6 6l12 12M18 6L6 18',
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
export const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAITS[n]}"/></svg>`;
