# منابر الإيمان / Manabir Al-Iman

Site islamique en arabe et en français : Coran avec récitation synchronisée, mushaf à feuilleter, adhkar, horaires de prière, hadiths, histoires des prophètes, Hajj et Omra.

Site 100 % statique : aucun serveur ni installation.

## Lancer le site

```
python -m http.server 8124
```

Puis ouvrir http://localhost:8124. La langue se change avec le bouton FR / ع.

## Organisation

| Dossier | Contenu |
| --- | --- |
| `index.html` | Accueil |
| `pages/` | Les autres pages |
| `assets/css/` | `base.css` (commun), `pages.css`, `mushaf.css` (le livre) |
| `assets/js/core/` | Lecteur audio, en-tête, calcul du soleil, lecture du jour, vidéos |
| `assets/js/data/` | Sourates, récitateurs, villes, prophètes, scènes animées, traductions |
| `assets/js/pages/` | Un fichier par page |
| `assets/audio/`, `assets/video/`, `assets/images/` | Médias |
| `ancien-site/` | Le site d'origine, gardé tel quel |

## Sources

- Texte du Coran : Tanzil via alquran.cloud ; Quran.com pour les versets 12:39 et 12:41.
- Pages du mushaf : police du Complexe du Roi Fahd (Médine), par verses.quran.foundation.
- Récitations et minutage des mots : Quran.com.
- Traduction française : Muhammad Hamidullah.
- Adhkar : Hisn al-Muslim (hisnmuslim.com). Les sens en français sont des résumés, à faire relire.
- Hadiths : hadith-api (Nawawi et qudsi).
- Son des 40 hadiths de Nawawi : Bismillah Hadith, archive.org/details/hadits_10 (CC BY-SA 4.0). Hadiths qudsi et français : voix automatique de l'appareil.
- Vidéos : YouTube, chargées seulement au clic.

Une connexion est nécessaire la première fois. Les textes lus sont ensuite gardés dans le navigateur.

## Horaires de prière

Ils sont calculés dans le navigateur, chaque jour, pour les 69 wilayas d'Algérie et 12 autres villes. Pour l'Algérie, le Fajr et le Maghrib ont été comparés au tableau du ministère des Affaires religieuses (19/02/2026) : 61 localités, écart maximal d'une minute. Ils peuvent différer d'une ou deux minutes de la mosquée locale : un réglage par prière existe sur la page des horaires.

## Données de l'utilisateur

La page et le verset où il s'est arrêté, les marque-pages, les favoris et la lecture du jour restent dans son navigateur. Rien n'est envoyé.

## Fichier non publié

`assets/audio/al-baqara.mp3` (225 Mo) dépasse la limite de GitHub. Le site lit cette sourate en ligne.

## Publier avec GitHub Pages

Dans le dépôt : Settings, Pages, Deploy from a branch, `main`, `/ (root)`.

## Le jaune mot par mot

Le minutage vient de Quran.com. `assets/data/temps-<récitateur>.json` corrige les mots que cette source oublie ou date mal, à partir de l'autre minutage publié par Quran.com ; quelques mots sans aucune donnée sont estimés entre leurs voisins.

## Voix et texte liés partout

`assets/js/core/voice.js` éclaire le mot prononcé et place la voix sur le mot cliqué (hadiths, adhkar, récits, versets isolés). `assets/data/voix-adhkar.json` et `voix-hadiths.json` donnent le début de chaque mot en centièmes de seconde ; ces temps ont été calculés à partir des enregistrements de hisnmuslim.com et d'archive.org. Les textes sans enregistrement utilisent la voix de l'appareil.

## Sans internet

`sw.js` garde le site dans l'appareil (pages, styles, scripts, polices) ; il est régénéré à chaque version avec la liste des fichiers. `assets/js/core/offline.js` télécharge les sons choisis (sourates par récitateur, adhkar, hadiths) dans la base `manabir-son`, avec reprise après une coupure. `assets/data/tailles.json` donne la taille de chaque sourate, par récitateur, en dixièmes de mégaoctet.
