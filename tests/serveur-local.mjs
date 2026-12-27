/* Un petit serveur qui montre le site sur cet ordinateur seulement, pendant les essais. */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const site = path.resolve(import.meta.dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };

http
  .createServer(async (demande, reponse) => {
    const chemin = decodeURIComponent(new URL(demande.url, 'http://localhost').pathname);
    const fichier = path.join(site, chemin.endsWith('/') ? chemin + 'index.html' : chemin);
    try {
      const contenu = await readFile(fichier);
      reponse.writeHead(200, { 'content-type': TYPES[path.extname(fichier)] || 'text/plain' }).end(contenu);
    } catch {
      reponse.writeHead(404).end();
    }
  })
  .listen(8137, '127.0.0.1');
