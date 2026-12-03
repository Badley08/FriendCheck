<script setup>
import { computed } from 'vue'
import { avatarColors, avatarStyles } from '../data/avatarOptions'

const props = defineProps({
  avatarColor: { type: String, default: 'blue' },
  avatarStyle: { type: String, default: 'person' },
  size: { type: Number, default: 44 },
})

const color = computed(() => avatarColors.find((item) => item.id === props.avatarColor) || avatarColors[0])
const style = computed(() => avatarStyles.some((item) => item.id === props.avatarStyle) ? props.avatarStyle : 'person')
</script>

<template>
  <span class="profile-avatar" :style="{ '--avatar-color': color.value, '--avatar-size': `${size}px` }" aria-hidden="true">
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <g v-if="style === 'person'">
        <circle cx="20" cy="13" r="6" fill="rgba(6, 20, 38, .18)" />
        <path d="M8 35c.7-7.5 5-12 12-12s11.3 4.5 12 12" fill="rgba(6, 20, 38, .18)" />
        <path d="M17 13h.01M23 13h.01" />
      </g>
      <g v-else-if="style === 'cat'">
        <path d="m9 15-2-9 10 5m14 4 2-9-10 5" fill="rgba(6, 20, 38, .16)" />
        <path d="M9 17a11 11 0 0 1 22 0v4a11 11 0 0 1-22 0z" fill="rgba(6, 20, 38, .18)" />
        <path d="M15 18h.01M25 18h.01m-8 5q3 3 6 0M9 21l-5-1m5 5-5 1m27-5 5-1m-5 5 5 1" />
      </g>
      <g v-else-if="style === 'fox'">
        <path d="m10 13-4-9 11 6m13 3 4-9-11 6" fill="rgba(6, 20, 38, .18)" />
        <path d="M10 14a10 10 0 0 1 20 0v4c0 6-4 11-10 15-6-4-10-9-10-15z" fill="rgba(6, 20, 38, .16)" />
        <path d="M15 18h.01M25 18h.01m-5 1v5m-4 4q4-3 8 0" />
      </g>
      <g v-else-if="style === 'robot'">
        <path d="M20 6V3m-3 0h6M10 12a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="rgba(6, 20, 38, .18)" />
        <path d="M16 17h.01M24 17h.01m-7 6h6M6 17v5m28-5v5" />
      </g>
      <g v-else-if="style === 'alien'">
        <path d="M20 5c-8 0-13 6-13 14 0 7 5 13 13 16 8-3 13-9 13-16 0-8-5-14-13-14Z" fill="rgba(6, 20, 38, .18)" />
        <ellipse cx="15" cy="18" rx="3" ry="5" fill="rgba(6, 20, 38, .32)" />
        <ellipse cx="25" cy="18" rx="3" ry="5" fill="rgba(6, 20, 38, .32)" />
        <path d="M16 27q4 3 8 0" />
      </g>
      <g v-else>
        <path d="m20 4 4.3 10.1L35 16l-8 7 2.2 11L20 28l-9.2 6 2.2-11-8-7 10.7-1.9L20 4Z" fill="rgba(6, 20, 38, .18)" />
        <path d="m32 4 1.4 3.2L37 8l-3.6 1.4L32 13l-1.4-3.6L27 8l3.6-.8L32 4Z" />
      </g>
    </svg>
  </span>
</template>
