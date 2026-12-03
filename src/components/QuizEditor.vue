<script setup>
import { ref } from 'vue'
import { createQuiz } from '../services/quizzes'
import { friendlyError } from '../services/errors'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  userId: { type: String, required: true },
  template: { type: Object, default: null },
})
const emit = defineEmits(['cancel', 'created', 'notify'])
const title = ref(props.template?.title || '')
const description = ref(props.template?.description || '')
const questions = ref([makeQuestion()])
const busy = ref(false)
const message = ref('')

function makeQuestion() {
  return { prompt: '', options: ['', '', ''], correctIndex: 0 }
}

function addQuestion() {
  if (questions.value.length < 15) questions.value.push(makeQuestion())
}

function removeQuestion(index) {
  if (questions.value.length > 1) questions.value.splice(index, 1)
}

async function submit() {
  message.value = ''
  if (title.value.trim().length < 3) {
    message.value = 'Le nom du quiz doit contenir au moins trois caractères.'
    return
  }
  const valid = questions.value.every((question) =>
    question.prompt.trim().length >= 3 &&
    question.options.filter((option) => option.trim()).length >= 2 &&
    question.options[question.correctIndex]?.trim(),
  )
  if (!valid) {
    message.value = 'Chaque question doit avoir un texte, au moins deux choix et une bonne réponse.'
    return
  }
  busy.value = true
  try {
    const quizId = await createQuiz(props.userId, title.value, description.value, questions.value)
    emit('created', quizId)
  } catch (error) {
    emit('notify', friendlyError(error, 'Le quiz n’a pas pu être enregistré. Réessaie.'))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page-content editor-page">
    <button class="back-link" type="button" @click="emit('cancel')"><AppIcon name="back" :size="18" /> Retour à mes quiz</button>
    <header class="editor-heading">
      <span class="eyebrow">NOUVEAU DÉFI</span>
      <h1>Crée un quiz <span>sur le sujet de ton choix.</span></h1>
      <p>Choisis les bonnes réponses. Elles restent privées et ne seront visibles qu’au moment des résultats.</p>
    </header>

    <form class="editor-layout" @submit.prevent="submit">
      <section class="editor-main glass-panel">
        <label class="field-label" for="quiz-title">Nom du quiz</label>
        <input id="quiz-title" v-model="title" class="text-input" minlength="3" maxlength="70" placeholder="Ex. Quiz cinéma : connais-tu les grands classiques ?" required />
        <label class="field-label" for="quiz-description">Petite description <span>(facultative)</span></label>
        <textarea id="quiz-description" v-model="description" class="text-input textarea" maxlength="180" rows="2" placeholder="Ex. Cinéma, musique, sport, culture générale…"></textarea>

        <div class="question-list-heading">
          <div><span class="eyebrow">TES QUESTIONS</span><h2>{{ questions.length }} / 15</h2></div>
          <button class="button button-outline button-small" type="button" :disabled="questions.length >= 15" @click="addQuestion"><AppIcon name="plus" :size="16" /> Ajouter</button>
        </div>

        <article v-for="(question, index) in questions" :key="index" class="question-editor">
          <div class="question-title-row">
            <label class="field-label" :for="`question-${index}`">Question {{ String(index + 1).padStart(2, '0') }}</label>
            <button v-if="questions.length > 1" class="icon-button danger-icon" type="button" :aria-label="`Supprimer la question ${index + 1}`" @click="removeQuestion(index)"><AppIcon name="trash" :size="16" /></button>
          </div>
          <input :id="`question-${index}`" v-model="question.prompt" class="text-input" maxlength="120" placeholder="Ex. Qui a réalisé Inception ?" required />
          <span class="field-label answer-label">Choix de réponses <small>— coche la bonne réponse</small></span>
          <div v-for="(option, optionIndex) in question.options" :key="optionIndex" class="option-input-row">
            <input v-model="question.options[optionIndex]" class="text-input" maxlength="70" :placeholder="`Choix ${optionIndex + 1}`" :required="optionIndex < 2" />
            <button type="button" class="correct-toggle" :class="{ chosen: question.correctIndex === optionIndex }" :aria-label="`Définir le choix ${optionIndex + 1} comme bonne réponse`" :aria-pressed="question.correctIndex === optionIndex" @click="question.correctIndex = optionIndex">
              <AppIcon name="check" :size="16" />
            </button>
          </div>
        </article>

        <p v-if="message" class="form-message" role="alert">{{ message }}</p>
      </section>

      <aside class="editor-aside">
        <section class="editor-tip glass-panel">
          <span class="tip-icon"><AppIcon name="lock" :size="18" /></span>
          <h3>Les réponses restent secrètes</h3>
          <p>Les bonnes réponses restent privées jusqu’à la fin du quiz.</p>
        </section>
        <button class="button button-primary editor-submit" type="submit" :disabled="busy">
          {{ busy ? 'Enregistrement…' : 'Créer et partager' }}
          <AppIcon v-if="!busy" name="arrow" :size="18" />
        </button>
        <button class="button button-quiet" type="button" @click="emit('cancel')">Annuler</button>
      </aside>
    </form>
  </div>
</template>
