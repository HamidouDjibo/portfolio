# Portfolio — Djibo Hamidou

Nouvelle version du portfolio : HTML, CSS et JavaScript sans framework ni dépendance (plus de jQuery ni de Font Awesome). Hébergeable tel quel sur GitHub Pages, Netlify ou Vercel.

## Structure

```
index.html                    Page d'accueil (colonne fixe à gauche, contenu à droite)
projets/                      Pages détaillées des projets
  hermes-rag-studio.html
  gestion-riz.html
  djibo-ns-generator.html
assets/css/main.css           Styles (thème sombre par défaut, thème clair au choix)
assets/js/main.js             Thème, navigation active, copie de l'email, formulaire, visionneuse
assets/icons-sprite.html      Source des icônes SVG, injectées dans chaque page
assets/img/                   Images optimisées en WebP (moins de 1 Mo au total, contre 14 Mo avant)
assets/fonts/                 Mona Sans et JetBrains Mono, auto-hébergées
DjiboHamidouCV.pdf            CV téléchargeable
tools/inject-icons.py         Réinjecte les icônes après modification du sprite
```

## Lancer en local

```powershell
python -m http.server 5173
```

Puis ouvrir http://localhost:5173.

## Mettre en ligne (GitHub Pages)

1. Remplacer le contenu du dépôt `portfolio` par ce dossier (sans `_original/` ni `photos-nouvelles/`, déjà ignorés par `.gitignore`).
2. Sur GitHub : Settings → Pages → Branch `main`, dossier `/ (root)`.
3. Le site est servi sur https://hamidoudjibo.github.io/portfolio/ : les balises `og:image` et `canonical` pointent déjà vers cette adresse. À mettre à jour si le domaine change.

## Ajouter un projet

Copier un bloc `<li class="project">` dans `index.html` (section Réalisations). Pour une page détaillée, dupliquer une page de `projets/` et adapter le contenu. Les miniatures se créent en WebP de 640 px de large.

## Modifier une icône

Éditer `assets/icons-sprite.html`, puis lancer :

```powershell
python tools/inject-icons.py
```
