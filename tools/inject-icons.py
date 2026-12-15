"""Injecte le sprite d'icônes (assets/icons-sprite.html) dans chaque page HTML.

Usage : python tools/inject-icons.py
Le sprite est placé entre les marqueurs <!--SPRITE:START--> et <!--SPRITE:END-->.
Relancer le script après avoir modifié assets/icons-sprite.html.
"""
import pathlib
import re

root = pathlib.Path(__file__).resolve().parent.parent
sprite = (root / "assets" / "icons-sprite.html").read_text(encoding="utf-8").strip()
pattern = re.compile(r"<!--SPRITE:START-->.*?<!--SPRITE:END-->", re.S)
for page in [root / "index.html", *sorted((root / "projets").glob("*.html"))]:
    html = page.read_text(encoding="utf-8")
    new = pattern.sub(lambda _: "<!--SPRITE:START-->\n" + sprite + "\n<!--SPRITE:END-->", html)
    page.write_text(new, encoding="utf-8", newline="\n")
    print("icônes injectées :", page.relative_to(root))
