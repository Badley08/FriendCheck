<script setup>
import AppIcon from './AppIcon.vue'
import ProfileAvatar from './ProfileAvatar.vue'

defineProps({
  active: { type: String, required: true },
  profile: { type: Object, required: true },
})
const emit = defineEmits(['navigate', 'logout', 'create'])

const navigation = [
  { id: 'home', label: 'Accueil', icon: 'home' },
  { id: 'quizzes', label: 'Mes quiz', icon: 'quiz' },
  { id: 'settings', label: 'Réglages', icon: 'settings' },
]
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar glass-panel">
      <a class="brand" href="/" @click.prevent="emit('navigate', 'home')">
        <span class="brand-mark"><AppIcon name="quiz" :size="21" /></span>
        <span>FriendCheck<small>By Karlito</small></span>
      </a>
      <div class="sidebar-section-label">MENU</div>
      <nav class="side-nav" aria-label="Navigation principale">
        <button v-for="item in navigation" :key="item.id" type="button" :class="{ active: active === item.id || (item.id === 'quizzes' && active === 'results') }" @click="emit('navigate', item.id)">
          <AppIcon :name="item.icon" :size="19" />
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <div class="sidebar-spacer"></div>
      <button class="create-sidebar" type="button" @click="emit('create')">
        <AppIcon name="plus" :size="19" />
        <span>Créer un quiz</span>
      </button>
      <div class="sidebar-profile">
        <ProfileAvatar :avatar-color="profile.avatar || 'blue'" :avatar-style="profile.avatarStyle || 'person'" :size="36" />
        <span class="profile-names"><strong>{{ profile.nickname }}</strong><small>Membre</small></span>
        <button class="icon-button logout-button" type="button" aria-label="Se déconnecter" title="Se déconnecter" @click="emit('logout')">
          <AppIcon name="logout" :size="17" />
        </button>
      </div>
    </aside>

    <main class="app-main">
      <slot />
    </main>

    <nav class="mobile-nav glass-panel glass-refract" aria-label="Navigation mobile">
      <button v-for="item in navigation" :key="item.id" type="button" :class="{ active: active === item.id || (item.id === 'quizzes' && active === 'results') }" @click="emit('navigate', item.id)">
        <AppIcon :name="item.icon" :size="20" />
        <span>{{ item.label }}</span>
      </button>
    </nav>
  </div>
</template>
