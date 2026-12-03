# FriendCheck

FriendCheck est une application web de quiz partageables, construite avec Vue 3, Vite et Firebase.

Copyright (C) 2026 Luberisse Karl.

## Développement local

Prérequis : Node.js et npm.

```sh
npm ci
npm run dev
```

Le serveur Vite affiche l’adresse locale à ouvrir dans le navigateur.

## Build de production

```sh
npm run build
npm run preview
```

Vite génère les fichiers de production dans `dist/`. Le build local reste sur le disque; le dossier est ignoré par Git par défaut.

## Configuration Firebase

Le projet Firebase `friendcheck-9af02` est configuré dans `src/services/firebase.js`. Dans la console Firebase :

1. Active **Email/Password** et **Google** dans Authentication.
2. Crée une base Cloud Firestore.
3. Publie les règles avec `firebase deploy --only firestore:rules`.
4. Autorise les domaines de développement et de production dans Authentication.

La configuration Web Firebase identifie le projet. Les règles Firestore contrôlent l’accès aux profils, quiz, réponses et clés de réponses.

## Déploiement Cloudflare Pages

Le workflow `.github/workflows/deploy.yml` construit puis déploie automatiquement les commits de `main` vers le projet Pages `friendcheck`. Configure les secrets GitHub `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` pour activer ce déploiement.

## Fonctionnalités

- Connexion par courriel/mot de passe ou Google.
- Profil personnalisable avec avatar SVG.
- Création de quiz à choix multiples et partage par lien `/quiz/<code>`.
- Réponses et résultats synchronisés avec Firestore.
- Suppression des quiz et réponses après consultation des résultats.
- Signalements, consentement facultatif à l’analytique et pages légales dans `public/legal/`.

Le panneau d’administration est hébergé séparément et n’est pas inclus dans l’application publique.

## Licence

FriendCheck est distribué sous la licence **GNU General Public License version 2 uniquement** (`GPL-2.0-only`). Consulte le fichier [LICENSE](./LICENSE).
