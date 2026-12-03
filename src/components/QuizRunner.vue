<script setup>
import { computed, onMounted, ref } from 'vue'
import { createReport, getQuiz, submitResponse } from '../services/quizzes'
import { friendlyError } from '../services/errors'
import { track } from '../services/analytics'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  quizId: { type: String, required: true },
  userId: { type: String, default: '' },
})
const emit = defineEmits(['notify'])
const quiz = ref(null)
const nickname = ref('')
const answers = ref([])
const loading = ref(true)
const busy = ref(false)
const submitted = ref(false)
const message = ref('')
const reportOpen = ref(false)
const reportReason = ref('')
const reportTarget = ref('quiz')

const answeredCount = computed(() => answers.value.filter((answer) => Number.isInteger(answer)).length)

onMounted(async () => {
  try {
    quiz.value = await getQuiz(props.quizId)
    if (quiz.value) answers.value = Array(quiz.value.questions.length).fill(null)
  } catch (error) {
    message.value = friendlyError(error, 'Ce quiz ne peut pas être chargé pour le moment.')
  } finally {
    loading.value = false
  }
})

async function submit() {
  message.value = ''
  if (!nickname.value.trim() || answeredCount.value !== quiz.value.questions.length) {
    message.value = 'Ajoute ton pseudo et réponds à toutes les questions.'
    return
  }
  busy.value = true
  try {
    await submitResponse(props.quizId, nickname.value, answers.value)
    submitted.value = true
    track('quiz_response_submitted')
  } catch (error) {
    message.value = friendlyError(error, 'Ta réponse n’a pas pu être envoyée. Réessaie.')
  } finally {
    busy.value = false
  }
}

async function reportQuiz() {
  if (!props.userId) {
    emit('notify', 'Connecte-toi pour signaler ce quiz.')
    return
  }
  try {
    const targetId = reportTarget.value === 'quiz' ? props.quizId : quiz.value.ownerId
    await createReport(reportTarget.value, targetId, reportReason.value, props.userId)
    track('report_submitted')
    reportOpen.value = false
    emit('notify', 'Merci, ton signalement a été transmis à la modération.')
  } catch (error) {
    emit('notify', friendlyError(error, 'Le signalement n’a pas pu être envoyé.'))
  }
}
</script>

<template>
  <main class="shared-quiz-page">
    <a class="brand shared-brand" href="/"><span class="brand-mark"><AppIcon name="quiz" :size="21" /></span><span>FriendCheck<small>By Karlito</small></span></a>
    <div v-if="loading" class="shared-loading glass-panel"><span class="loading-spinner"></span><p>On prépare le quiz…</p></div>
    <section v-else-if="!quiz" class="shared-message glass-panel">
      <span class="empty-icon"><AppIcon name="quiz" :size="24" /></span><h1>Ce quiz est introuvable</h1><p>Le lien a peut-être expiré ou le quiz a été supprimé.</p><a class="button button-primary" href="/">Retour à FriendCheck</a>
    </section>
    <section v-else-if="quiz.status !== 'open'" class="shared-message glass-panel">
      <span class="empty-icon"><AppIcon name="check" :size="24" /></span><h1>Le défi est terminé</h1><p>Le créateur a fermé ce quiz. Merci d’avoir participé !</p><a class="button button-primary" href="/">Créer ton propre quiz</a>
    </section>
    <section v-else-if="submitted" class="shared-message glass-panel success-message">
      <span class="success-burst"><AppIcon name="check" :size="27" /></span><span class="eyebrow">RÉPONSE ENVOYÉE</span><h1>Bien joué, {{ nickname }} !</h1><p>Ta réponse a été transmise au créateur du quiz. Elle sera supprimée après consultation des résultats.</p><a class="button button-primary" href="/">Créer ton propre quiz</a>
    </section>
    <section v-else class="runner-card glass-panel">
      <header class="runner-header">
        <span class="eyebrow"><AppIcon name="sparkles" :size="14" /> À TOI DE JOUER</span>
        <h1>{{ quiz.title }}</h1><p>{{ quiz.description }}</p>
        <div class="runner-progress"><span>{{ answeredCount }} sur {{ quiz.questions.length }} réponses</span><span class="progress-track"><i :style="{ width: `${(answeredCount / quiz.questions.length) * 100}%` }"></i></span></div>
      </header>
      <form class="runner-form" @submit.prevent="submit">
        <label class="field-label" for="responder-name">Ton pseudo</label>
        <input id="responder-name" v-model="nickname" class="text-input" maxlength="32" minlength="2" placeholder="Ton prénom ou ton pseudo" required />
        <article v-for="(question, index) in quiz.questions" :key="index" class="runner-question">
          <span class="question-number">QUESTION {{ String(index + 1).padStart(2, '0') }}</span>
          <h2>{{ question.prompt }}</h2>
          <div class="answer-options">
            <label v-for="(option, optionIndex) in question.options" :key="optionIndex" class="answer-option" :class="{ selected: answers[index] === optionIndex }">
              <input v-model="answers[index]" type="radio" :name="`answer-${index}`" :value="optionIndex" />
              <span class="radio-dot"></span><span>{{ option }}</span>
            </label>
          </div>
        </article>
        <p v-if="message" class="form-message" role="alert">{{ message }}</p>
        <button class="button button-primary runner-submit" type="submit" :disabled="busy">
          {{ busy ? 'Envoi…' : 'Envoyer mes réponses' }} <AppIcon v-if="!busy" name="arrow" :size="18" />
        </button>
      </form>
      <button class="report-link" type="button" @click="reportOpen = !reportOpen"><AppIcon name="report" :size="15" /> Signaler ce quiz</button>
      <form v-if="reportOpen" class="report-form" @submit.prevent="reportQuiz">
        <label class="field-label" for="report-target">Que souhaites-tu signaler ?</label>
        <select id="report-target" v-model="reportTarget" class="text-input"><option value="quiz">Le contenu de ce quiz</option><option value="user">Le créateur du quiz</option></select>
        <label class="field-label" for="report-reason">Pourquoi ce quiz pose-t-il problème ?</label>
        <textarea id="report-reason" v-model="reportReason" class="text-input textarea" maxlength="300" minlength="5" required></textarea>
        <button class="button button-small button-outline" type="submit">Envoyer le signalement</button>
      </form>
      <p class="runner-privacy"><AppIcon name="lock" :size="13" /> Ton pseudo et tes réponses sont temporaires.</p>
    </section>
  </main>
</template>
