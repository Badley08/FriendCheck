<script setup>
import { ref, watch } from 'vue'
import { deleteAccount, updateUserProfile } from '../services/auth'
import { hasAnalyticsConsent, setAnalyticsConsent } from '../services/analytics'
import { friendlyError } from '../services/errors'
import AppIcon from './AppIcon.vue'
import AvatarCustomizer from './AvatarCustomizer.vue'

const props = defineProps({
  user: { type: Object, required: true },
  profile: { type: Object, required: true },
})
const emit = defineEmits(['updated', 'notify', 'logout'])
const nickname = ref(props.profile.nickname || '')
const gender = ref(props.profile.gender || 'prefer_not_to_say')
const avatar = ref(props.profile.avatar || 'blue')
const avatarStyle = ref(props.profile.avatarStyle || 'person')
const analyticsConsent = ref(props.profile.analyticsConsent === true && hasAnalyticsConsent())
const busy = ref(false)
const message = ref('')
const deleteConfirmOpen = ref(false)
const deletePassword = ref('')
watch(() => props.profile, (profile) => {
  nickname.value = profile.nickname || ''
  gender.value = profile.gender || 'prefer_not_to_say'
  avatar.value = profile.avatar || 'blue'
  avatarStyle.value = profile.avatarStyle || 'person'
}, { deep: true })

async function save() {
  busy.value = true
  message.value = ''
  try {
    const changes = {
      nickname: nickname.value.trim(),
      gender: gender.value,
      avatar: avatar.value,
      avatarStyle: avatarStyle.value,
      analyticsConsent: analyticsConsent.value,
    }
    await updateUserProfile(props.user.uid, changes)
    setAnalyticsConsent(analyticsConsent.value)
    emit('updated', changes)
    emit('notify', 'Tes réglages sont enregistrés.')
  } catch (error) {
    message.value = friendlyError(error, 'Tes réglages n’ont pas pu être enregistrés.')
  } finally {
    busy.value = false
  }
}

async function removeAccount() {
  const needsPassword = props.user.providerData.some((provider) => provider.providerId === 'password')
  if (needsPassword && !deletePassword.value) {
    message.value = 'Saisis ton mot de passe pour confirmer la suppression.'
    return
  }
  try {
    await deleteAccount(props.user, deletePassword.value || undefined)
  } catch (error) {
    emit('notify', friendlyError(error, 'La suppression du compte a échoué. Reconnecte-toi puis réessaie.'))
  } finally {
    deletePassword.value = ''
  }
}
</script>

<template>
  <div class="page-content settings-page">
    <header class="page-topbar">
      <div><span class="eyebrow">TON ESPACE</span><h1>Réglages</h1><p>Garde le contrôle sur ton profil et tes données.</p></div>
      <button class="button button-outline settings-logout" type="button" @click="emit('logout')"><AppIcon name="logout" :size="16" /> Se déconnecter</button>
    </header>
    <section class="settings-card glass-panel">
      <div class="settings-section-head"><span class="settings-icon"><AppIcon name="users" :size="19" /></span><div><h2>Mon profil</h2><p>Visible uniquement dans ton compte et les résultats de tes quiz.</p></div></div>
      <div class="settings-form">
        <label class="field-label" for="setting-nickname">Pseudo</label>
        <input id="setting-nickname" v-model="nickname" class="text-input" minlength="2" maxlength="24" required />
        <label class="field-label" for="setting-gender">Je m’identifie comme</label>
        <select id="setting-gender" v-model="gender" class="text-input"><option value="woman">Femme</option><option value="man">Homme</option><option value="prefer_not_to_say">Je préfère ne pas dire</option></select>
        <span class="field-label">Avatar</span>
        <AvatarCustomizer v-model:avatar-color="avatar" v-model:avatar-style="avatarStyle" />
        <div class="settings-section-head compact-head"><span class="settings-icon"><AppIcon name="sparkles" :size="18" /></span><div><h2>Mesure d’audience</h2><p>Les événements anonymisés aident à améliorer l’app. Aucun courriel, pseudo ou contenu de quiz n’est envoyé.</p></div></div>
        <label class="toggle-line"><input v-model="analyticsConsent" type="checkbox" /><span>Autoriser Google Analytics (facultatif)</span></label>
        <p v-if="message" class="form-message" role="alert">{{ message }}</p>
        <button class="button button-primary settings-save" type="button" :disabled="busy" @click="save">{{ busy ? 'Enregistrement…' : 'Enregistrer les changements' }}</button>
      </div>
    </section>
    <section class="settings-card glass-panel">
      <div class="settings-section-head"><span class="settings-icon"><AppIcon name="lock" :size="18" /></span><div><h2>Compte et confidentialité</h2><p>Quiz et réponses sont supprimés quand tu confirmes avoir vu les résultats.</p></div></div>
      <div class="legal-link-list">
        <a href="/legal/terms.html" target="_blank" rel="noreferrer">Conditions d’utilisation <AppIcon name="arrow" :size="15" /></a>
        <a href="/legal/privacy.html" target="_blank" rel="noreferrer">Politique de confidentialité <AppIcon name="arrow" :size="15" /></a>
        <a href="/legal/dmca.html" target="_blank" rel="noreferrer">Avis de droits d’auteur (DMCA) <AppIcon name="arrow" :size="15" /></a>
      </div>
      <button class="button button-danger-outline delete-account" type="button" @click="deleteConfirmOpen = !deleteConfirmOpen">Supprimer mon compte et mes données</button>
      <form v-if="deleteConfirmOpen" class="delete-confirm" @submit.prevent="removeAccount">
        <p>Cette action efface ton profil, tes quiz, leurs réponses et tes signalements. Elle est irréversible.</p>
        <label v-if="user.providerData.some((provider) => provider.providerId === 'password')" class="field-label" for="delete-password">Confirme avec ton mot de passe</label>
        <input v-if="user.providerData.some((provider) => provider.providerId === 'password')" id="delete-password" v-model="deletePassword" class="text-input" type="password" autocomplete="current-password" required />
        <p v-if="message" class="form-message" role="alert">{{ message }}</p>
        <div class="delete-confirm-actions">
          <button class="button button-outline" type="button" @click="deleteConfirmOpen = false; deletePassword = ''; message = ''">Annuler</button>
          <button class="button button-danger" type="submit">Supprimer définitivement</button>
        </div>
      </form>
    </section>
  </div>
</template>
