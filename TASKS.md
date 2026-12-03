# FriendCheck — suivi des tâches

## Terminé dans cette version

- [x] **Scaffold et expérience responsive — P1** : application Vue 3 + Vite, interface française, design liquid glass, navigation compacte pour petits écrans et préférences de mouvement réduit.
- [x] **Identité visuelle — P2** : marque et icônes SVG, avatars personnalisables et polices Manrope / DM Sans.
- [x] **Comptes — P1** : inscription et connexion Firebase par courriel/mot de passe ou Google, consentement aux conditions, profil pseudo/genre/avatar et déconnexion.
- [x] **Création et partage de quiz — P1** : questions à choix multiples, clé privée séparée, liens `/quiz/<code>` avec identifiants courts qui évitent les caractères ambigus.
- [x] **Participation et résultats — P1** : réponse par lien sans compte, pseudo participant, résultats en direct accessibles au créateur.
- [x] **Partage par courriel — P2** : ouverture du client mail de l’utilisateur avec un lien et un message d’invitation, sans transmettre le courriel à un service tiers.
- [x] **Suppression temporaire — P1** : confirmation « J’ai vu les réponses » qui supprime le quiz, sa clé, toutes les réponses et leurs pseudos; suppression de compte avec tentative de nettoyage des données associées.
- [x] **Signalements — P1** : signalement d’un quiz ou de son créateur, protégé par des règles qui réservent les signalements à la modération.
- [x] **Règles Firestore — P1** : profils privés, réponses privées au créateur, clé de réponse privée, règles de création et autorisations admin limitées aux comptes vérifiés configurés.
- [x] **Mesure d’audience — P2** : chargement GTM facultatif après consentement, sans envoyer les courriels, pseudos ni contenus de quiz.
- [x] **Documents initiaux — P1** : conditions, confidentialité et avis de droits d’auteur présents dans `public/legal/`.
- [x] **Déploiement continu — P2** : workflow GitHub Actions pour construire et déployer la branche `main` sur Cloudflare Pages.

## À faire avant une vraie mise en production

- [ ] **Configurer Firebase — P0** : activer Email/Password et Google dans Firebase Authentication, créer Firestore, publier `firestore.rules` avec Firebase CLI et vérifier le projet `friendcheck-9af02`.
- [ ] **Vérifier le flux en production — P0** : tester inscription, connexion Google, création, réponses anonymes, accès aux résultats, suppression et signalements avec deux comptes réels.
- [ ] **Configurer Cloudflare — P0** : créer le projet Pages `friendcheck`, ajouter `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` aux secrets GitHub, puis vérifier le domaine `friendcheck.pages.dev`.
- [ ] **Valider les règles — P0** : exécuter des tests avec Firebase Emulator pour les accès propriétaire, participant, utilisateur suspendu et admin; vérifier les limites sur les données malformées.
- [ ] **Finaliser l’administration externe — P1** : développer et héberger le panneau privé hors de l’application publique; protéger son origine et vérifier les autorisations uniquement avec les règles Firebase.
- [ ] **Compléter les documents légaux — P0** : ajouter nom légal, adresse et courriel de contact, agent DMCA, juridiction, règles d’âge, durées de conservation, transferts et droits applicables; obtenir une revue juridique locale.
- [ ] **Confirmer l’analytique — P1** : valider la configuration du conteneur GTM, le consentement, les événements réellement collectés et leur durée de conservation.
- [ ] **Valider Web3Forms — P2** : décider si le formulaire Web3Forms fourni doit servir aux demandes de contact et préciser quelles données seront envoyées au fournisseur.
- [ ] **Ajouter des tests automatisés — P1** : tests de services et règles via Emulator, tests Playwright mobile pour les parcours principaux, et test des liens courts.
- [ ] **Préparer les opérations — P2** : définir une adresse de support, le processus de traitement des signalements, la réponse aux demandes d’effacement et la procédure d’incident.
