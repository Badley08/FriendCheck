<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { deleteQuiz, getQuiz, loadAnswerKey, watchResponses } from '../services/quizzes'
import { friendlyError } from '../services/errors'
import AppIcon from './AppIcon.vue'

const props = defineProps({ quizId: { type: String, required: true } })
const emit = defineEmits(['back', 'notify', 'deleted'])
const quiz = ref(null)
const answerKey = ref([])
const responses = ref([])
const loading = ref(true)
const message = ref('')
let unsubscribe

onMounted(async () => {
  try {
    const [loadedQuiz, answers] = await Promise.all([getQuiz(props.quizId), loadAnswerKey(props.quizId)])
    if (!loadedQuiz) throw new Error('Quiz not found')
    quiz.value = loadedQuiz
    answerKey.value = answers
    unsubscribe = watchResponses(
      props.quizId,
      (items) => { responses.value = items },
      (error) => { message.value = friendlyError(error, 'Impossible de charger les réponses.') },
    )
  } catch (error) {
    message.value = friendlyError(error, 'Les résultats ne peuvent pas être chargés.')
  } finally {
    loading.value = false
  }
})

onUnmounted(() => unsubscribe?.())

function score(response) {
  return response.answers.reduce((total, answer, index) => total + (answer === answerKey.value[index] ? 1 : 0), 0)
}

async function eraseResults() {
  if (!window.confirm('Confirmer la consultation et supprimer définitivement ce quiz ainsi que toutes les réponses et tous les pseudos ? Cette action est irréversible.')) return
  try {
    await deleteQuiz(props.quizId)
    emit('deleted')
    emit('notify', 'Le quiz et toutes ses réponses ont été supprimés.')
  } catch (error) {
    emit('notify', friendlyError(error, 'La suppression a échoué. Les données restantes sont toujours accessibles; réessaie.'))
  }
}
</script>

<template>
  <div class="page-content">
    <button class="back-link" type="button" @click="emit('back')"><AppIcon name="back" :size="18" /> Retour à mes quiz</button>
    <header v-if="quiz" class="results-heading">
      <div><span class="eyebrow">RÉSULTATS EN DIRECT</span><h1>{{ quiz.title }}</h1><p>Les nouvelles réponses apparaissent automatiquement.</p></div>
      <span class="results-count"><strong>{{ responses.length }}</strong><small>réponse{{ responses.length === 1 ? '' : 's' }}</small></span>
    </header>

    <div v-if="loading" class="empty-state glass-panel"><span class="loading-spinner"></span><p>Chargement des réponses…</p></div>
    <div v-else-if="message" class="empty-state glass-panel"><span class="empty-icon"><AppIcon name="eye" :size="23" /></span><h3>Résultats indisponibles</h3><p>{{ message }}</p></div>
    <div v-else-if="!responses.length" class="empty-state glass-panel">
      <span class="empty-icon"><AppIcon name="share" :size="23" /></span><h3>En attente des réponses</h3><p>Partage le lien avec les participants. Les réponses s’afficheront ici en temps réel.</p>
    </div>
    <div v-else class="results-list">
      <article v-for="response in responses" :key="response.id" class="response-card glass-panel">
        <div class="response-person">
          <span class="avatar avatar-response">{{ response.nickname?.slice(0, 1)?.toUpperCase() || '?' }}</span>
          <div><h2>{{ response.nickname }}</h2><span>{{ score(response) }} / {{ quiz.questions.length }} bonnes réponses</span></div>
          <span class="score-badge">{{ Math.round(score(response) / quiz.questions.length * 100) }}%</span>
        </div>
        <div v-for="(question, index) in quiz.questions" :key="index" class="response-answer">
          <span>{{ question.prompt }}</span>
          <strong :class="{ 'answer-correct': response.answers[index] === answerKey[index], 'answer-wrong': response.answers[index] !== answerKey[index] }">
            {{ question.options[response.answers[index]] || 'Sans réponse' }}
            <AppIcon :name="response.answers[index] === answerKey[index] ? 'check' : 'close'" :size="15" />
          </strong>
          <small v-if="response.answers[index] !== answerKey[index]">Bonne réponse : {{ question.options[answerKey[index]] }}</small>
        </div>
      </article>
    </div>

    <section v-if="!loading && quiz" class="privacy-cleanup glass-panel">
      <span class="cleanup-icon"><AppIcon name="trash" :size="18" /></span>
      <div><h3>Effacer le quiz et les réponses</h3><p>Après consultation, supprime définitivement le quiz, les pseudos, les réponses et la clé privée.</p></div>
      <button class="button button-danger" type="button" @click="eraseResults">J’ai vu les réponses</button>
    </section>
  </div>
</template>
