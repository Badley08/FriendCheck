<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import AppShell from './components/AppShell.vue'
import AuthPage from './components/AuthPage.vue'
import DashboardPage from './components/DashboardPage.vue'
import ProfileSetup from './components/ProfileSetup.vue'
import QuizEditor from './components/QuizEditor.vue'
import QuizResults from './components/QuizResults.vue'
import QuizRunner from './components/QuizRunner.vue'
import SettingsPage from './components/SettingsPage.vue'
import AppIcon from './components/AppIcon.vue'
import { loadProfile, logOut, observeAuth } from './services/auth'
import { hasAnalyticsConsent, initializeAnalytics, track } from './services/analytics'
import { friendlyError } from './services/errors'

const currentUser = ref(null)
const profile = ref(null)
const onboarding = ref(false)
const onboardingTermsAccepted = ref(false)
const onboardingAnalyticsConsent = ref(false)
const busy = ref(true)
const page = ref('home')
const selectedQuizId = ref('')
const quizTemplate = ref(null)
const sharedQuizId = ref(readSharedQuizId())
const shareQuizId = ref('')
const emailRecipient = ref('')
const toast = ref('')
let toastTimer
let stopAuth

const shareLink = computed(() => shareQuizId.value
  ? `${window.location.origin}/quiz/${shareQuizId.value}`
  : '')

function readSharedQuizId() {
  const match = window.location.pathname.match(/^\/quiz\/([a-z0-9]{8})\/?$/)
  return match?.[1] || ''
}

function notify(message) {
  toast.value = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.value = '' }, 4200)
}

async function refreshProfile() {
  if (!currentUser.value) return
  try {
    profile.value = await loadProfile(currentUser.value.uid)
    if (profile.value?.isBanned) {
      await logOut()
      notify('Ce compte est suspendu. Contacte l’équipe si tu crois qu’il s’agit d’une erreur.')
      return
    }
    onboarding.value = !profile.value
    if (profile.value?.analyticsConsent && hasAnalyticsConsent()) {
      initializeAnalytics()
      track('page_view', { page_name: page.value })
    }
  } catch (error) {
    notify(friendlyError(error, 'Impossible de charger ton compte. Réessaie.'))
  }
}

onMounted(() => {
  stopAuth = observeAuth(async (user) => {
    currentUser.value = user
    profile.value = null
    onboarding.value = false
    if (!user) {
      busy.value = false
      return
    }
    busy.value = true
    try {
      profile.value = await loadProfile(user.uid)
      if (profile.value?.isBanned) {
        await logOut()
        notify('Ce compte est suspendu. Contacte l’équipe si tu crois qu’il s’agit d’une erreur.')
        profile.value = null
        return
      }
      if (!profile.value) {
        onboarding.value = true
        return
      }
      if (profile.value.analyticsConsent && hasAnalyticsConsent()) {
        initializeAnalytics()
        track('page_view', { page_name: page.value })
      }
    } catch (error) {
      notify(friendlyError(error, 'Impossible de charger ton compte. Réessaie.'))
    } finally {
      busy.value = false
    }
  })

  window.addEventListener('popstate', onPopState)
})

onUnmounted(() => {
  stopAuth?.()
  window.removeEventListener('popstate', onPopState)
  window.clearTimeout(toastTimer)
})

function onPopState() {
  sharedQuizId.value = readSharedQuizId()
}

function openPage(nextPage) {
  page.value = nextPage
  if (nextPage !== 'results') selectedQuizId.value = ''
  track('page_view', { page_name: nextPage })
}

function openDashboardItem(item) {
  if (item === 'settings') {
    openPage('settings')
    return
  }
  selectedQuizId.value = item
  page.value = 'results'
}

function beginCreate(template = null) {
  quizTemplate.value = template
  openPage('create')
}

function cancelCreate() {
  quizTemplate.value = null
  openPage('quizzes')
}

function quizCreated(quizId) {
  quizTemplate.value = null
  track('quiz_created')
  shareQuizId.value = quizId
  page.value = 'quizzes'
}

async function finishOnboarding() {
  busy.value = true
  await refreshProfile()
  onboarding.value = !profile.value
  busy.value = false
}

function setRegistrationConsent(analyticsConsent) {
  onboardingTermsAccepted.value = true
  onboardingAnalyticsConsent.value = analyticsConsent
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(shareLink.value)
    notify('Lien copié. Ton quiz est prêt à être partagé !')
  } catch (error) {
    console.error(error)
    notify('Copie impossible. Sélectionne le lien pour le copier.')
  }
}

function emailQuizLink() {
  const subject = encodeURIComponent('Un quiz FriendCheck pour toi !')
  const body = encodeURIComponent(`Tu as été invité à répondre à un quiz FriendCheck. Réponds ici : ${shareLink.value}`)
  track('quiz_email_share')
  window.location.href = `mailto:${encodeURIComponent(emailRecipient.value)}?subject=${subject}&body=${body}`
}

async function logout() {
  try {
    await logOut()
    page.value = 'home'
  } catch (error) {
    notify(friendlyError(error, 'La déconnexion n’a pas fonctionné.'))
  }
}

function accountUpdated(changes) {
  if (profile.value) profile.value = { ...profile.value, ...changes }
}
</script>

<template>
  <svg class="glass-filter-defs" aria-hidden="true" focusable="false">
    <filter id="friendcheck-refract" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="7" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
  <div class="ambient" aria-hidden="true"><i></i><i></i></div>
  <QuizRunner v-if="sharedQuizId" :quiz-id="sharedQuizId" :user-id="currentUser?.uid || ''" @notify="notify" />
  <main v-else-if="busy" class="boot-screen">
    <div class="boot-brand"><span class="brand-mark"><AppIcon name="quiz" :size="24" /></span><span>FriendCheck<small>By Karlito</small></span></div>
    <span class="loading-spinner"></span>
    <p>On prépare ton espace…</p>
    <div class="boot-skeleton"></div>
  </main>
  <AuthPage v-else-if="!currentUser" @registration-consent="setRegistrationConsent" />
  <ProfileSetup
    v-else-if="onboarding"
    :user="currentUser"
    :terms-accepted="onboardingTermsAccepted"
    :analytics-consent="onboardingAnalyticsConsent"
    @saved="finishOnboarding"
  />
  <AppShell
    v-else-if="profile"
    :active="page"
    :profile="profile"
    @navigate="openPage"
    @create="beginCreate"
    @logout="logout"
  >
    <Transition name="page" mode="out-in">
      <DashboardPage
        v-if="page === 'home' || page === 'quizzes'"
        key="dashboard"
        :active="page"
        :user-id="currentUser.uid"
        :nickname="profile.nickname"
        :avatar="profile.avatar"
        :avatar-style="profile.avatarStyle"
        @create="beginCreate"
        @open-quiz="openDashboardItem"
        @notify="notify"
      />
      <QuizEditor v-else-if="page === 'create'" key="create" :user-id="currentUser.uid" :template="quizTemplate" @cancel="cancelCreate" @created="quizCreated" @notify="notify" />
      <QuizResults v-else-if="page === 'results' && selectedQuizId" :key="`results-${selectedQuizId}`" :quiz-id="selectedQuizId" @back="openPage('quizzes')" @deleted="openPage('quizzes')" @notify="notify" />
      <SettingsPage v-else-if="page === 'settings'" key="settings" :user="currentUser" :profile="profile" @updated="accountUpdated" @notify="notify" @logout="logout" />
      <DashboardPage v-else key="fallback" active="home" :user-id="currentUser.uid" :nickname="profile.nickname" :avatar="profile.avatar" :avatar-style="profile.avatarStyle" @create="beginCreate" @open-quiz="openDashboardItem" @notify="notify" />
    </Transition>
  </AppShell>
  <main v-else class="boot-screen">
    <p>Impossible de charger le compte.</p>
    <button class="button button-outline" type="button" @click="logout">Se déconnecter</button>
  </main>

  <Transition name="toast">
    <div v-if="toast" class="toast-message glass-panel glass-refract" role="status"><AppIcon name="check" :size="17" /> {{ toast }}</div>
  </Transition>

  <Transition name="modal">
    <div v-if="shareQuizId" class="modal-backdrop" role="presentation" @click.self="shareQuizId = ''">
      <section class="share-modal glass-panel" role="dialog" aria-modal="true" aria-labelledby="share-title">
        <button class="icon-button modal-close" type="button" aria-label="Fermer" @click="shareQuizId = ''"><AppIcon name="close" :size="19" /></button>
        <span class="share-modal-icon"><AppIcon name="share" :size="24" /></span>
        <span class="eyebrow">C’EST PRÊT !</span>
        <h2 id="share-title">À toi de lancer le défi.</h2>
        <p>Partage ce lien avec les participants. Les réponses et pseudos seront effacés quand tu auras consulté les résultats.</p>
        <div class="share-url"><span>{{ shareLink }}</span><button class="button button-primary button-small" type="button" @click="copyShareLink"><AppIcon name="copy" :size="15" /> Copier</button></div>
        <form class="mail-share" @submit.prevent="emailQuizLink">
          <input v-model="emailRecipient" class="text-input" type="email" placeholder="Courriel d’un participant" required />
          <button class="button button-outline" type="submit"><AppIcon name="mail" :size="16" /> Envoyer par courriel</button>
        </form>
        <button class="button button-quiet" type="button" @click="shareQuizId = ''; page = 'quizzes'">Voir mes quiz</button>
      </section>
    </div>
  </Transition>
</template>
