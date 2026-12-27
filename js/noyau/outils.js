/* =====================================================================
   OUTILS.JS : quatre petites fonctions qui servent partout
   ===================================================================== */

/* Trouver un élément de la page. $('#feuille') trouve celui qui a id="feuille". */
export const $ = (s, d = document) => d.querySelector(s);
/* Rendre un texte sans danger : si quelqu'un écrit du HTML dans un champ, il reste un simple texte. */
export const net = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'); /* texte sans danger */
/* Un pourcentage : pct(2, 4) donne 50. */
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
/* On met en minuscules et on enlève les accents, pour comparer plus facilement. */
export const sansAccent = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
