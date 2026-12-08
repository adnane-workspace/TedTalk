# CAUSAL.OS — Présentation web

Ouvrir `index.html` dans Edge ou Chrome. Les diapositives, les images fournies et les animations fonctionnent hors ligne. Garder le fichier HTML, `show.js`, `style.css` et le dossier `assets` ensemble.

## Projection

Activer l’affichage étendu, ouvrir la présentation sur l’écran du public, puis appuyer sur **P**. Déplacer la fenêtre Presenter sur l’écran de régie. Elle affiche la diapositive en cours et reste synchronisée avec la fenêtre du public. Les raccourcis de navigation et le plein écran (**F**) fonctionnent dans les deux fenêtres.

| Touche | Action |
| --- | --- |
| Droite, Espace, Page suivante | Avancer d’un déclenchement |
| Gauche, Page précédente | Revenir d’un déclenchement |
| F | Mode plein écran |
| P | Ouvrir la régie |
| R | Rejouer l’état courant |
| B | Basculer le noir |
| Début / Fin | Première / dernière diapositive |

Les orbites tournent automatiquement en 3D, avec une révolution toutes les 18 secondes et toutes les 32 secondes sur la dernière diapo. R relance la boucle. Le réglage système de réduction des animations fige le motif. En avançant depuis la diapo 4, le premier **Next** affiche la diapo 5 avec le graphique vide, le deuxième lance le tracé et le troisième passe à la diapo 6. **Droite**, **Page suivante** et **Espace** suivent la même séquence. Sur la diapo du chaos, **Run simulation** lance aussi le tracé et **Replay simulation** le relance. Sur téléphone, **Run graph** et **Replay graph** sont disponibles dans la barre de navigation. La révélation UPF a son propre déclenchement. L’interlude affiche une image du souk avant que la vidéo (assets/Design sans titre.mp4) démarre. Si le navigateur bloque la lecture automatique, utiliser le bouton Lecture.

## Source

Photo d’Al-Qarawiyyin par [Ahmed.magdy, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Qarawiyyin_courtyard_and_pavilion.jpg), sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Le fichier local est la version redimensionnée fournie par Commons.

Photo des abris à Ighil après le séisme d’Al Haouz par [Lucyin, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Timslah_toetea_fwait_al_mwin.jpg), sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Le diaporama recadre l’image à l’affichage.

## Déployer sur Vercel

Le dépôt contient une configuration Vercel pour un site statique. La commande de build copie la présentation et ses médias dans `dist/`. Pour vérifier le résultat en local, exécuter `node scripts/build-vercel.mjs` depuis la racine, puis ouvrir `dist/index.html`.

Dans Vercel, importer le dépôt Git et choisir sa racine comme **Root Directory**. Le fichier `vercel.json` sélectionne **Other** et définit automatiquement la commande et le dossier de sortie. Aucune variable d’environnement n’est requise. Depuis la racine, on peut aussi utiliser `npx vercel` pour créer un aperçu et `npx vercel --prod` pour publier en production.

Le diaporama utilise le texte, les formes, les traits et les images du PowerPoint. Pour réimporter la même structure après modification du fichier source, exécuter `./import-deck.ps1 'C:/chemin/CAUSAL_OS_2076.pptx'`. La simulation du chaos est calculée par le navigateur à partir des deux conditions initiales du diaporama.

# TedTalk
