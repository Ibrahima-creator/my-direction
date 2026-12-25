# APERCU.PY : fabrique l'aperçu téléphone, deux copies de my-direction.html, une claire et une sombre.
from pathlib import Path

dossier = Path(__file__).parent
page = (dossier / 'my-direction.html').read_text(encoding='utf-8')


# remplacer un morceau de la page ; on s'arrête s'il n'est pas trouvé
def changer(texte, avant, apres):
    assert avant in texte, 'Introuvable : ' + avant
    return texte.replace(avant, apres, 1)


for nom, theme in (('clair', 'light'), ('sombre', 'dark')):
    # chaque téléphone garde ses propres données et son thème
    copie = changer(page, "const CLE = 'my-direction-maquette'", f"const CLE = 'my-direction-apercu-{nom}'")
    copie = changer(copie, "theme: '',", f"theme: '{theme}',")
    # dans l'aperçu, le formulaire de départ s'ouvre à chaque fois, même s'il a déjà été rempli
    copie = changer(
        copie,
        "if (!S.accueilli && !location.hash) location.replace('#bienvenue');",
        "arr.nom = S.nom;\nlocation.replace('#bienvenue');",
    )
    # pas de barre de défilement, comme sur un vrai téléphone
    copie = changer(copie, '</style>', 'html{scrollbar-width:none}::-webkit-scrollbar{display:none}\n</style>')
    (dossier / 'apercu' / f'{nom}.html').write_text(copie, encoding='utf-8')
