<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const uvRoutes = ['/uv-search', '/prevention', '/reminder']
const isUvActive = computed(() => uvRoutes.includes(route.path))

const skinRoutes = ['/skin-chart', '/awareness-result']
const isSkinActive = computed(() => skinRoutes.includes(route.path))
</script>

<template>
  <header class="app-header">
    <div class="header-inner">
      <RouterLink to="/" class="brand">
        <svg class="brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
        <span class="brand-name">TanMate</span>
      </RouterLink>

      <nav class="nav">
        <RouterLink to="/" class="nav-link" exact-active-class="nav-link--active">
          Home
        </RouterLink>
        <RouterLink to="/uv-search" class="nav-link" :class="{ 'nav-link--active': isUvActive }" active-class="">
          UV Index
        </RouterLink>
        <RouterLink to="/skin-chart" class="nav-link" :class="{ 'nav-link--active': isSkinActive }" active-class="">
          Skin Risk
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff5f0;
  border-bottom: 1.5px solid var(--color-border);
  box-shadow: 0 1px 8px rgba(250, 115, 5, 0.08);
  width: 100vw;
  margin-left: calc(50% - 50vw);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 56px;
}

/* ---- Brand ---- */
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--color-primary);
  flex-shrink: 0;
}

.brand-icon {
  width: 22px;
  height: 22px;
  stroke: var(--color-primary);
}

.brand-name {
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.3px;
}

/* ---- Nav ---- */
.nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-link {
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-muted);
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.15s, background 0.15s;
}

.nav-link:hover {
  color: var(--color-text);
  background: rgba(250, 115, 5, 0.08);
}

.nav-link--active {
  color: var(--color-primary);
  background: rgba(250, 115, 5, 0.12);
  font-weight: 600;
}

/* ---- Wider screens: bigger touch targets ---- */
@media (min-width: 640px) {
  .header-inner {
    padding: 0 40px;
    height: 60px;
  }

  .nav-link {
    font-size: 14px;
    padding: 7px 14px;
  }

  .brand-name {
    font-size: 18px;
  }
}

@media (min-width: 1024px) {
  .header-inner {
    padding: 0 64px;
  }

  .nav {
    gap: 8px;
  }
}
</style>
