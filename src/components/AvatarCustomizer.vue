<script setup>
import ProfileAvatar from './ProfileAvatar.vue'
import { avatarColors, avatarStyles } from '../data/avatarOptions'

defineProps({
  avatarColor: { type: String, default: 'blue' },
  avatarStyle: { type: String, default: 'person' },
})

defineEmits(['update:avatarColor', 'update:avatarStyle'])
</script>

<template>
  <div class="avatar-customizer">
    <div class="avatar-preview glass-panel">
      <ProfileAvatar :avatar-color="avatarColor" :avatar-style="avatarStyle" :size="76" />
      <span class="avatar-preview-copy">
        <strong>Aperçu</strong>
        <small>Ton avatar personnalisé</small>
      </span>
    </div>
    <div class="avatar-picker">
      <span class="field-label">Choisis un personnage</span>
      <div class="avatar-style-grid">
        <button
          v-for="item in avatarStyles"
          :key="item.id"
          class="avatar-style-option"
          :class="{ selected: avatarStyle === item.id }"
          type="button"
          :aria-label="item.label"
          :aria-pressed="avatarStyle === item.id"
          @click="$emit('update:avatarStyle', item.id)"
        >
          <ProfileAvatar :avatar-color="avatarColor" :avatar-style="item.id" :size="38" />
          <span>{{ item.label }}</span>
        </button>
      </div>
      <span class="field-label">Choisis une couleur</span>
      <div class="avatar-color-grid">
        <button
          v-for="item in avatarColors"
          :key="item.id"
          class="avatar-color-option"
          :class="{ selected: avatarColor === item.id }"
          :style="{ '--swatch-color': item.value }"
          type="button"
          :aria-label="`Couleur ${item.label}`"
          :aria-pressed="avatarColor === item.id"
          @click="$emit('update:avatarColor', item.id)"
        >
          <span></span>
        </button>
      </div>
    </div>
  </div>
</template>
