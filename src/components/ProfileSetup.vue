<script setup>
import { ref } from 'vue'
import { saveProfile } from '../services/auth'
import { setAnalyticsConsent } from '../services/analytics'
import { friendlyError } from '../services/errors'
import AppIcon from './AppIcon.vue'
import AvatarCustomizer from './AvatarCustomizer.vue'

const props = defineProps({
  user: { type: Object, required: true },
  termsAccepted: { type: Boolean, default: false },
  analyticsConsent: { type: Boolean, default: false },
})
const emit = defineEmits(['saved'])
const nickname = ref(props.user.displayName || '')
const gender = ref('prefer_not_to_say')
const avatar = ref('blue')
const avatarStyle = ref('person')
const busy = ref(false)
const message = ref('')
const termsAccepted = ref(props.termsAccepted)
async function submit() {
  message.value = ''
  if (!termsAccepted.value) {
    message.value = 'Accepte les conditions et la politique de confidentialité pour continuer.'
    return
  }
  busy.value = true
  try {
    await saveProfile(props.user, {
      nickname: nickname.value.trim(),
      gender: gender.value,
      avatar: avatar.value,
      avatarStyle: avatarStyle.value,
      analyticsConsent: props.analyticsConsent,
    })
    setAnalyticsConsent(props.analyticsConsent)
    emit('saved')
  } catch (error) {
    message.value = friendlyError(error, 'Impossible de terminer la création du profil.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <div class="auth-glow auth-glow-one"></div>
    <section class="setup-card glass-panel">
      <div class="setup-heading">
        <span class="brand-mark"><AppIcon name="sparkles" :size="21" /></span>
        <span class="eyebrow">DERNIÈRE ÉTAPE</span>
      </div>
      <h1>Ton profil, à ta façon.</h1>
      <p class="muted">Choisis un pseudo et un avatar. Tu pourras modifier ces choix plus tard.</p>

      <form class="auth-form" @submit.prevent="submit">
        <label class="field-label" for="nickname">Ton pseudo</label>
        <input id="nickname" v-model="nickname" class="text-input" maxlength="24" minlength="2" placeholder="Ex. Karlito" required />

        <label class="field-label" for="gender">Je m’identifie comme</label>
        <select id="gender" v-model="gender" class="text-input">
          <option value="woman">Femme</option>
          <option value="man">Homme</option>
          <option value="prefer_not_to_say">Je préfère ne pas dire</option>
        </select>

        <span class="field-label">Personnalise ton avatar</span>
        <AvatarCustomizer v-model:avatar-color="avatar" v-model:avatar-style="avatarStyle" />

        <label class="check-line setup-terms">
          <input v-model="termsAccepted" type="checkbox" />
          <span>J’accepte les <a href="/legal/terms.html" target="_blank" rel="noreferrer">conditions d’utilisation</a> et la <a href="/legal/privacy.html" target="_blank" rel="noreferrer">politique de confidentialité</a>.</span>
        </label>
        <p v-if="message" class="form-message" role="alert">{{ message }}</p>
        <button class="button button-primary auth-submit" type="submit" :disabled="busy">
          {{ busy ? 'Enregistrement…' : 'Entrer dans FriendCheck' }}
          <AppIcon v-if="!busy" name="arrow" :size="18" />
        </button>
      </form>
    </section>
  </main>
</template>
