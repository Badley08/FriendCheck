<script setup>
import { ref } from 'vue'
import { register, resetPassword, signIn, signInWithGoogle } from '../services/auth'
import { friendlyError } from '../services/errors'
import AppIcon from './AppIcon.vue'

const emit = defineEmits(['registration-consent'])
const mode = ref('login')
const email = ref('')
const password = ref('')
const acceptedTerms = ref(false)
const analyticsConsent = ref(false)
const busy = ref(false)
const message = ref('')

async function submit() {
  message.value = ''
  if (mode.value === 'register' && !acceptedTerms.value) {
    message.value = 'Accepte les conditions et la politique de confidentialité pour continuer.'
    return
  }
  busy.value = true
  try {
    if (mode.value === 'register') {
      emit('registration-consent', analyticsConsent.value)
      await register(email.value, password.value)
    } else {
      await signIn(email.value, password.value)
    }
  } catch (error) {
    message.value = friendlyError(error, 'Connexion impossible pour le moment.')
  } finally {
    busy.value = false
  }
}

async function forgotPassword() {
  message.value = ''
  if (!email.value.trim()) {
    message.value = 'Saisis ton adresse courriel avant de demander un lien de réinitialisation.'
    return
  }
  busy.value = true
  try {
    await resetPassword(email.value)
    message.value = 'Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé.'
  } catch (error) {
    message.value = friendlyError(error, 'Impossible d’envoyer le lien pour le moment.')
  } finally {
    busy.value = false
  }
}

async function googleLogin() {
  if (mode.value === 'register' && !acceptedTerms.value) {
    message.value = 'Accepte les conditions et la politique de confidentialité pour continuer.'
    return
  }

  busy.value = true
  message.value = ''
  try {
    if (mode.value === 'register') emit('registration-consent', analyticsConsent.value)
    await signInWithGoogle()
  } catch (error) {
    message.value = friendlyError(error, 'Connexion Google impossible pour le moment.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <div class="auth-glow auth-glow-one"></div>
    <div class="auth-glow auth-glow-two"></div>
    <a class="brand auth-brand" href="/" aria-label="FriendCheck, accueil">
      <span class="brand-mark"><AppIcon name="quiz" :size="23" /></span>
      <span>FriendCheck<small>By Karlito</small></span>
    </a>

    <section class="auth-card glass-panel">
      <div class="auth-intro">
        <span class="eyebrow"><AppIcon name="sparkles" :size="15" /> LES QUIZ À PARTAGER</span>
        <h1>{{ mode === 'login' ? 'Ravi de te revoir.' : 'On fait connaissance ?' }}</h1>
        <p>{{ mode === 'login' ? 'Retrouve tes quiz et lance de nouveaux défis sur les sujets qui t’inspirent.' : 'Crée ton espace et prépare ton premier quiz.' }}</p>
      </div>

      <button class="button button-google" type="button" :disabled="busy" @click="googleLogin">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.2 13.6 17.6 9.5 24 9.5Z"/>
          <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.4-4.8 7l7.5 5.8c4.4-4 7-9.9 7-17.3Z"/>
          <path fill="#FBBC05" d="M10.4 28.7a14.6 14.6 0 0 1 0-9.4l-7.8-6.1a24 24 0 0 0 0 21.6l7.8-6.1Z"/>
          <path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-6.2l-7.5-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.4 0-11.8-4.1-13.7-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48Z"/>
        </svg>
        Continuer avec Google
      </button>

      <div class="auth-divider"><span>ou avec ton courriel</span></div>

      <form class="auth-form" @submit.prevent="submit">
        <label class="field-label" for="email">Adresse courriel</label>
        <div class="input-wrap">
          <AppIcon name="mail" :size="18" />
          <input id="email" v-model="email" type="email" autocomplete="email" placeholder="toi@exemple.com" required />
        </div>

        <label class="field-label" for="password">Mot de passe</label>
        <div class="input-wrap">
          <AppIcon name="lock" :size="18" />
          <input id="password" v-model="password" type="password" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" minlength="8" placeholder="8 caractères minimum" required />
        </div>
        <button v-if="mode === 'login'" class="forgot-password" type="button" :disabled="busy" @click="forgotPassword">Mot de passe oublié ?</button>

        <label v-if="mode === 'register'" class="check-line">
          <input v-model="acceptedTerms" type="checkbox" required />
          <span>J’accepte les <a href="/legal/terms.html" target="_blank" rel="noreferrer">conditions d’utilisation</a> et la <a href="/legal/privacy.html" target="_blank" rel="noreferrer">politique de confidentialité</a>.</span>
        </label>
        <label v-if="mode === 'register'" class="check-line check-optional">
          <input v-model="analyticsConsent" type="checkbox" />
          <span>J’accepte les mesures d’audience anonymisées pour améliorer FriendCheck. (facultatif)</span>
        </label>

        <p v-if="message" class="form-message" role="alert">{{ message }}</p>
        <button class="button button-primary auth-submit" type="submit" :disabled="busy">
          {{ busy ? 'Un instant…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte' }}
          <AppIcon v-if="!busy" name="arrow" :size="18" />
        </button>
      </form>

      <p class="auth-switch">
        {{ mode === 'login' ? 'Pas encore de compte ?' : 'Tu as déjà un compte ?' }}
        <button type="button" @click="mode = mode === 'login' ? 'register' : 'login'; message = ''">
          {{ mode === 'login' ? 'Créer un compte' : 'Se connecter' }}
        </button>
      </p>
      <p class="auth-legal">FriendCheck ne partage jamais tes réponses avec d’autres créateurs.</p>
    </section>
  </main>
</template>
