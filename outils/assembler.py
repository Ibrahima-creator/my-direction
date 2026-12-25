# ASSEMBLER.PY : réunit les 5 fichiers en un seul, my-direction.html (facile à envoyer sur un téléphone).
# Langage : Python. Il ne sert qu'à fabriquer le fichier, le site lui-même n'en a pas besoin.
from pathlib import Path

outils = Path(__file__).parent
dossier = outils.parent  # le dossier du site, juste au-dessus


# lire un fichier du dossier
def lire(nom):
    return (dossier / nom).read_text(encoding='utf-8')


# remplacer un lien par le contenu du fichier ; on s'arrête si le lien n'est pas trouvé
def remplacer(page, lien, contenu):
    assert page.count(lien) == 1, 'Lien introuvable dans index.html : ' + lien
    return page.replace(lien, contenu)


page = lire('index.html')
page = remplacer(page, '<link rel="stylesheet" href="style.css">', '<style>\n' + lire('style.css') + '</style>')
for nom in ('donnees.js', 'articles.js', 'app.js'):
    page = remplacer(page, f'<script src="{nom}"></script>', '<script>\n' + lire(nom) + '</script>')

# écrire le résultat
(outils / 'my-direction.html').write_text(page, encoding='utf-8')
