# What is this project?
- FriendCheck est une application web qui permet aux utilisateurs de créer et de partager des quiz avec leurs amis. L'objectif principal est de fournir une plateforme interactive où les utilisateurs peuvent tester leurs connaissances et celles de leurs amis sur divers sujets ex:
- Leurs amitiés, leurs goûts, leurs préférences, etc. L'application vise à renforcer les liens sociaux et à offrir une expérience ludique et engageante pour les utilisateurs.
- Ca peut aussi etre utilisé pour des quiz sur des sujets plus généraux, mais l'accent est mis sur les interactions sociales et le partage entre amis.

# UI/UX
- L'interface utilisateur de FriendCheck est conçue pour être intuitive et facile à utiliser mais bourree d'animations, transitions des effets visuels pour rendre l'expérience plus agréable et engageante sans pour autant etre encombrante genre impossible de naviguer ou de trouver les fonctionnalités principales. L'accent est mis sur la simplicité et la clarté, avec des éléments visuels attrayants pour capter l'attention des utilisateurs.
- L'expérience utilisateur est optimisée pour encourager l'interaction et le partage entre amis.

# Share
- Les utilisateurs peuvent partager leurs quiz avec leurs amis via des liens directs ou des emails via
webforms:
Form ID: `49e69b35-48e1-491e-9a6d-4cb343c91853`
DOCS: `https://docs.web3forms.com/`

# Code
- Ne pas utiliser du React C'est chiant, utilise soit du Vue.js ou Autres frameworks JS modernes pour le développement de l'application. L'objectif est de créer une application web réactive et performante, avec une architecture claire et maintenable. Le code doit être bien structuré, commenté neutrement et suivre les meilleures pratiques de développement pour assurer la qualité et la pérennité du projet.
- Apres avoir cree le template de base, il faut tout de suite initialiser git et mettre en place un système de gestion de versions pour suivre les modifications du code et faciliter la maintenance du projet. 
- Main Color: `#007BFF` (Blue Electric)
- Secondary Color: `#1c1c1d` (light Dark)

# Style
- Utiliser du liquid glass pour le design de l'interface utilisateur, avec des effets de transparence et de flou pour créer une esthétique moderne et élégante. Les éléments de l'interface doivent être clairs et lisibles, avec une hiérarchie visuelle bien définie pour guider les utilisateurs à travers l'application. AKA `Product Tour`
- Docs liquid glass: `https://liquidglassdesign.com/`
- Docs liquid glass ui: `https://liquidglassdesign.com/ui`

# Hebergement
- Le site sera heberge sur cloudflare pages, via github avec un workflow d'intégration continue pour déployer automatiquement les modifications du code sur le site en production. L'utilisation de Cloudflare Pages permet d'assurer des performances optimales et une disponibilité élevée pour les utilisateurs.
- Quand je parle d'utilisateurs je devrais plutot mettre mes potes MDR.


# Logo et Autres
- Le logo de FriendCheck doit être simple, reconnaissable et refléter l'esprit de l'application. Il peut inclure des éléments visuels liés aux quiz, liquid glass, ou aux interactions sociales code le en SVG j'ai zero soucis avec ca moi.
- Splash Screen faut mettre By Karlito ex: `FriendCheck By Karlito`
- Faut mettre des lazy loading via skeleton loading aussi, custom loading screen liquid glass style.
- Login avec Email et mot de passe, mais aussi avec Google puis Nickname. vu que y'a pas option pour mettres des photos de profiles mettons de préférence un avatar par défaut avec plusieurs options de personnalisation pour que les utilisateurs puissent choisir un avatar qui les représente sans pour autant ressembler a celui d'un autre utilisateur.

- Creer un fichier `TASKS.md` pour lister toutes les tâches à accomplir pour le développement de l'application, avec des descriptions détaillées et des priorités pour chaque tâche. Cela permettra de suivre l'avancement du projet et d'assurer que toutes les fonctionnalités prévues sont implémentées correctement.

- Toujours bien faire le fichier `firestore.rules` pour sécuriser l'accès aux données de l'application et protéger la vie privée des utilisateurs. Les règles doivent être claires, concises et suivre les meilleures pratiques de sécurité pour éviter les vulnérabilités et les accès non autorisés aux données.

bref si le login c'est fait avec ces emails la: `karlluberisse1308@gmail.com` ou `karlito2best@gmail.com` ils doivent apparaitre Admin dans l'app, sinon c'est juste un utilisateur normal. mais ne pas mettres les emails en dur dans le code front-end mais plutot dans le firestore.rules pour que ce soit plus sécurisé et facile à gérer. admin = peut faire tout ce qu'il veut dans l'app genre supprimer des quiz, bannir des utilisateurs, etc. 
- Faut creer des DMCA, TERMS (c'est heberge sur cloudflare pages donc c'est necessaire), Politique de confidentialité, et autres documents légaux pour protéger l'application et ses utilisateurs. Ces documents doivent être clairs, compréhensibles et conformes aux lois et réglementations en vigueur.

# Donnees
- Je collecte strictement aucune donnée personnelle des utilisateurs, à part les emails pour le login et les pseudos avec les noms des gens pour que le createur du quiz puisse savoir qui a repondu quoi et c'est temporaire a chaque fois faut remettre a zero les vrais noms des gens apres que le quiz ait fini ait que le createur du quiz ait vu les resultats en appuyant oui j'ai vu les reponses apres tout s'efface que ce soit dans le firestore et dans l'ap, c'est comme si ca n'avait jamais existé. Donc pas de stockage de données personnelles sur le long terme, tout est temporaire et effacé après utilisation.
- il y'a des sites qui font ce genre de quizz faut verifier comment c'est fait pour ameliorer le notre, bon lors de la creation de compte faut que l'utilisateur accepte les conditions d'utilisation et la politique de confidentialité pour garantir qu'il comprend et accepte les règles de l'application. Cela permet de protéger à la fois l'utilisateur et l'application en cas de litige ou de problème lié à l'utilisation du service (faut mettre un resume de ces conditions d'utilisation et politique de confidentialité dans l'app pour que les utilisateurs puissent les consulter facilement avant de s'inscrire ou de créer un quiz)., faut pouvoir reporter les quiz et les utilisateurs qui ne respectent pas les règles de l'application pour maintenir un environnement sûr et agréable pour tous les utilisateurs. Les signalements doivent être traités rapidement et efficacement par l'équipe de modération pour garantir la sécurité et le respect des règles de l'application.

- Je vise une app qui est facilement adaptable avec les ecrans des iphone base models car ils sont petits.