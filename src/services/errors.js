const messages = {
  'auth/email-already-in-use': 'Cette adresse courriel possède déjà un compte.',
  'auth/invalid-email': 'Vérifie le format de ton adresse courriel.',
  'auth/invalid-credential': 'Adresse courriel ou mot de passe incorrect.',
  'auth/user-not-found': 'Adresse courriel ou mot de passe incorrect.',
  'auth/wrong-password': 'Adresse courriel ou mot de passe incorrect.',
  'auth/weak-password': 'Choisis un mot de passe d’au moins 8 caractères.',
  'auth/user-disabled': 'Ce compte est désactivé.',
  'auth/popup-closed-by-user': 'La fenêtre Google a été fermée avant la connexion.',
  'auth/popup-blocked': 'Autorise les fenêtres contextuelles pour te connecter avec Google.',
  'auth/requires-recent-login': 'Reconnecte-toi puis relance la suppression du compte.',
  'auth/too-many-requests': 'Trop de tentatives. Réessaie dans quelques minutes.',
  'auth/missing-email': 'Saisis ton adresse courriel pour recevoir un lien de réinitialisation.',
  'auth/network-request-failed': 'Connexion perdue. Vérifie ton réseau puis réessaie.',
  'auth/operation-not-allowed': 'La connexion ou la réinitialisation par courriel n’est pas activée dans Firebase Authentication.',
  'auth/unauthorized-domain': 'Ce domaine n’est pas autorisé dans Firebase Authentication.',
  'permission-denied': 'Cette action n’est pas autorisée.',
  'unavailable': 'Le service est momentanément indisponible. Réessaie bientôt.',
}

export function friendlyError(error, fallback = 'Une erreur est survenue. Réessaie.') {
  console.error(error)
  return messages[error?.code] || fallback
}
