# ASSEMBLER.PY : réunit tout le site en un seul fichier, my-direction.html (facile à envoyer sur un téléphone).
# Langage : Python. Il ne sert qu'à fabriquer le fichier, le site lui-même n'en a pas besoin.
import base64
import re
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


# LE JAVASCRIPT : on met les fichiers bout à bout, chacun après ceux dont il a besoin.
# Les mots « import » et « export » ne servent qu'entre fichiers : on les enlève.
IMPORT = re.compile(r"^import (?:\{[^}]*\} from )?'(\.[^']+)';\n", re.M)
NOM = re.compile(r'^(?:const|let|function|async function) ([\w$]+)', re.M)
deja, morceaux, noms = set(), [], {}


def ajouter(fichier):
    if fichier in deja:
        return
    deja.add(fichier)
    texte = fichier.read_text(encoding='utf-8')
    for lien in IMPORT.findall(texte):
        ajouter((fichier.parent / lien).resolve())
    texte = re.sub(r'^export ', '', IMPORT.sub('', texte), flags=re.M)
    # dans un seul fichier, deux choses ne peuvent pas porter le même nom
    for nom in NOM.findall(texte):
        assert nom not in noms, f'{nom} existe dans {noms.get(nom)} et dans {fichier}'
        noms[nom] = fichier
    morceaux.append(texte)


ajouter((dossier / 'js/demarrage.js').resolve())


# LES STYLES : la police est écrite dans le fichier, sous forme de texte
def police(m):
    return 'url(data:font/woff2;base64,' + base64.b64encode((dossier / 'css' / m[1]).read_bytes()).decode() + ')'


page = lire('index.html')
# le fichier unique voyage seul : on enlève les liens vers les icônes et la police, qui sont dans un autre dossier
page = '\n'.join(l for l in page.split('\n') if 'href="icones/' not in l and 'rel="manifest"' not in l and 'rel="preload"' not in l)
for nom in re.findall(r'<link rel="stylesheet" href="([^"]+)">', page):
    style = re.sub(r'url\((\.\./police/[^)]+)\)', police, lire(nom))
    page = remplacer(page, f'<link rel="stylesheet" href="{nom}">', '<style>\n' + style + '</style>')
# celui-ci s'ouvre bien d'un double-clic : le message d'aide ne sert plus
page = re.sub(r'<!-- ouvert d.un double-clic.*?</script>\n', '', page, flags=re.S)
page = remplacer(page, '<script type="module" src="js/demarrage.js"></script>', '<script type="module">\n' + '\n'.join(morceaux) + '</script>')

# écrire le résultat
(outils / 'my-direction.html').write_text(page, encoding='utf-8')
