<script setup>
import { useRouter } from 'vue-router'

defineProps({
  crumbs: {
    type: Array,
    required: true,
    // [{ label: 'UV Search', path: '/uv-search' }, { label: 'Prevention', current: true }]
  }
})

const router = useRouter()
</script>

<template>
  <div class="breadcrumb">
    <span class="crumb-link" @click="router.push('/')">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    </span>
    <template v-for="crumb in crumbs" :key="crumb.label">
      <span class="sep">›</span>
      <span
        v-if="crumb.current"
        class="crumb-current"
      >{{ crumb.label }}</span>
      <span
        v-else
        class="crumb-link"
        @click="router.push(crumb.path)"
      >{{ crumb.label }}</span>
    </template>
  </div>
</template>

<style scoped>
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  font-size: 12px;
  color: var(--color-text-muted);
}

.crumb-link {
  cursor: pointer;
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
}

.crumb-current {
  text-decoration: underline;
  color: var(--color-text-muted);
}

.sep {
  color: var(--color-text-muted);
}
</style>
