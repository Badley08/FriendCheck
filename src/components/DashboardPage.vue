<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { watchMyQuizzes } from '../services/quizzes'
import { track } from '../services/analytics'
import { friendlyError } from '../services/errors'
import AppIcon from './AppIcon.vue'
import ProfileAvatar from './ProfileAvatar.vue'

const props = defineProps({
  userId: { type: String, required: true },
  nickname: { type: String, required: true },
  avatar: { type: String, default: 'blue' },
  avatarStyle: { type: String, default: 'person' },
  active: { type: String, default: 'home' },
})
const emit = defineEmits(['create', 'open-quiz', 'notify'])
const quizzes = ref([])
const loading = ref(true)
let unsubscribe
const topics = [
  { title: 'Culture générale', description: 'Histoire, sciences et faits étonnants.', icon: 'globe', color: '#78bdff', quizTitle: 'Quiz de culture générale', quizDescription: 'Des questions sur l’histoire, la science et les faits étonnants.' },
  { title: 'Cinéma & séries', description: 'Films cultes, personnages et univers.', icon: 'film', color: '#c19aff', quizTitle: 'Quiz cinéma & séries', quizDescription: 'Des questions sur les films et séries à découvrir.' },
  { title: 'Musique', description: 'Artistes, albums et genres musicaux.', icon: 'music', color: '#ff9bb2', quizTitle: 'Quiz musique', quizDescription: 'Des questions sur les artistes, albums et genres musicaux.' },
  { title: 'Gaming', description: 'Jeux, consoles et mondes virtuels.', icon: 'gamepad', color: '#72dfb7', quizTitle: 'Quiz gaming', quizDescription: 'Des questions sur les jeux vidéo et leurs univers.' },
]

onMounted(() => {
  unsubscribe = watchMyQuizzes(
    props.userId,
    (items) => {
      quizzes.value = items
      loading.value = false
    },
    (error) => {
      emit('notify', friendlyError(error, 'Impossible de charger tes quiz.'))
      loading.value = false
    },
  )
})

onUnmounted(() => unsubscribe?.())

async function copyLink(id) {
  try {
    await navigator.clipboard.writeText(`${window.location.origin}/quiz/${id}`)
    track('quiz_link_copied')
    emit('notify', 'Lien copié. Partage-le avec ceux qui veulent jouer !')
  } catch (error) {
    console.error(error)
    emit('notify', 'Copie impossible. Ouvre le quiz pour récupérer son lien.')
  }
}

function createdLabel(timestamp) {
  if (!timestamp?.toDate) return 'À l’instant'
  return new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'short' }).format(timestamp.toDate())
}
</script>

<template>
  <div class="page-content">
    <header class="page-topbar">
      <div>
        <span class="eyebrow">{{ active === 'quizzes' ? 'TA COLLECTION' : 'TON ESPACE' }}</span>
        <h1 v-if="active === 'quizzes'">Mes quiz</h1>
        <h1 v-else>Salut {{ nickname }} <span class="wave">✦</span></h1>
        <p v-if="active === 'quizzes'">Retrouve tes quiz, partage-les et consulte les réponses.</p>
      </div>
      <button class="avatar-top" type="button" aria-label="Ouvrir les réglages" @click="emit('open-quiz', 'settings')"><ProfileAvatar :avatar-color="avatar" :avatar-style="avatarStyle" :size="39" /></button>
    </header>

    <section v-if="active === 'home'" class="welcome-card glass-panel">
      <div class="welcome-copy">
        <span class="welcome-kicker"><AppIcon name="sparkles" :size="15" /> DES QUIZ SUR TOUS TES SUJETS</span>
        <h2>Un sujet.<br /><span>Un défi.</span></h2>
        <p>Culture générale, cinéma, musique ou gaming : crée un quiz sur ce qui t’inspire et partage-le en un lien.</p>
        <button class="button button-light" type="button" @click="emit('create')">
          Créer un quiz <AppIcon name="arrow" :size="18" />
        </button>
      </div>
      <div class="welcome-art" aria-hidden="true">
        <span class="art-orbit orbit-one"></span><span class="art-orbit orbit-two"></span>
        <span class="art-card art-card-back"><AppIcon name="sparkles" :size="18" /></span>
        <span class="art-card art-card-front"><AppIcon name="quiz" :size="25" /></span>
        <span class="art-bubble">?</span>
      </div>
    </section>

    <div class="section-heading">
      <div><span class="eyebrow">{{ active === 'quizzes' ? 'TA COLLECTION' : 'TES CRÉATIONS' }}</span><h2>{{ active === 'quizzes' ? 'Tous tes quiz' : 'Mes quiz' }} <span class="count-pill">{{ quizzes.length }}</span></h2></div>
      <button class="button button-outline" type="button" @click="emit('create')"><AppIcon name="plus" :size="17" /> Nouveau quiz</button>
    </div>

    <div v-if="loading" class="quiz-grid">
      <div v-for="index in 3" :key="index" class="quiz-skeleton glass-panel"><span></span><i></i><i></i></div>
    </div>
    <div v-else-if="!quizzes.length" class="empty-state glass-panel">
      <span class="empty-icon"><AppIcon name="quiz" :size="25" /></span>
      <h3>{{ active === 'quizzes' ? 'Aucun quiz pour le moment' : 'Ton premier quiz t’attend' }}</h3>
      <p>{{ active === 'quizzes' ? 'Crée un quiz pour le voir apparaître ici.' : 'Choisis un sujet et partage ton quiz avec les participants.' }}</p>
      <button class="button button-primary" type="button" @click="emit('create')"><AppIcon name="plus" :size="17" /> Créer un quiz</button>
    </div>
    <div v-else class="quiz-grid">
      <article v-for="quiz in quizzes" :key="quiz.id" class="quiz-card glass-panel">
        <div class="quiz-card-top">
          <span class="quiz-card-icon"><AppIcon name="quiz" :size="20" /></span>
          <span class="status-chip" :class="quiz.status === 'open' ? 'status-open' : 'status-closed'">{{ quiz.status === 'open' ? 'En cours' : 'Terminé' }}</span>
        </div>
        <button class="quiz-title-button" type="button" @click="emit('open-quiz', quiz.id)">{{ quiz.title }}</button>
        <p class="quiz-description">{{ quiz.description || 'Un quiz prêt à partager.' }}</p>
        <div class="quiz-meta"><span><AppIcon name="quiz" :size="14" /> {{ quiz.questions?.length || 0 }} questions</span><span>{{ createdLabel(quiz.createdAt) }}</span></div>
        <div class="quiz-card-actions">
          <button class="button button-small button-outline" type="button" @click="copyLink(quiz.id)" :disabled="quiz.status !== 'open'"><AppIcon name="share" :size="15" /> Partager</button>
          <button class="button button-small button-soft" type="button" @click="emit('open-quiz', quiz.id)"><AppIcon name="eye" :size="15" /> Réponses</button>
        </div>
      </article>
    </div>

    <section v-if="active === 'home'" class="topic-section">
      <div class="section-heading topic-heading">
        <div><span class="eyebrow">POUR T’INSPIRER</span><h2>Choisis un sujet</h2></div>
        <p>Ou invente le tien, tout est permis.</p>
      </div>
      <div class="topic-grid">
        <button
          v-for="topic in topics"
          :key="topic.title"
          class="topic-card glass-panel"
          type="button"
          :style="{ '--topic-color': topic.color }"
          @click="emit('create', { title: topic.quizTitle, description: topic.quizDescription })"
        >
          <span class="topic-icon"><AppIcon :name="topic.icon" :size="21" /></span>
          <span class="topic-copy"><strong>{{ topic.title }}</strong><small>{{ topic.description }}</small></span>
          <AppIcon class="topic-arrow" name="arrow" :size="17" />
        </button>
      </div>
    </section>
  </div>
</template>
