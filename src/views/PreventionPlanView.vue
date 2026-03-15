<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store.js'
import { getUVInfo, getSunscreenPumps, getClothingGuide } from '../composables/uvHelpers.js'
import Breadcrumb from '../components/Breadcrumb.vue'

const router = useRouter()

const uvIndex = computed(() => store.uvData?.current ?? 0)
const uvInfo = computed(() => getUVInfo(uvIndex.value))
const pumps = computed(() => getSunscreenPumps(uvIndex.value))
const clothingGuide = computed(() => getClothingGuide(uvIndex.value))
const maxUV = computed(() => store.uvData?.max ?? 0)
const maxTime = computed(() => store.uvData?.maxTime ?? '--:--')

function tagClass(priority) {
  if (priority === 'Essential') return 'tag tag-essential'
  if (priority === 'High') return 'tag tag-high'
  if (priority === 'Moderate') return 'tag tag-moderate'
  return 'tag tag-low'
}
</script>

<template>
  <div class="page">
    <Breadcrumb :crumbs="[{ label: 'UV Search', path: '/uv-search' }, { label: 'Prevention', current: true }]" />

    <h1 class="page-title">Prevention Plan</h1>

    <!-- Sunscreen Dosage Calculator -->
    <div class="card">
      <div class="card-title">Sunscreen Dosage Calculator</div>

      <div class="uv-display">
        <span>Current UV Index: </span>
        <strong :style="{ color: uvInfo.color }">{{ uvIndex }}</strong>
      </div>

      <div class="pumps-display" :style="{ color: uvInfo.color }">
        <span class="pumps-icon">👍</span>
        <span class="pumps-count">{{ pumps }} pump{{ pumps !== 1 ? 's' : '' }}</span>
      </div>
      <p class="pumps-label">Recommended for full body coverage</p>

      <button class="btn btn-primary mb-4" @click="router.push('/reminder')">
        🔔 Set Sunscreen Reminder
      </button>

      <div class="tips-list">
        <div class="tip-item">
          <span class="tip-dot orange"></span>
          Reapply every 2 hours when outdoors
        </div>
        <div class="tip-item">
          <span class="tip-dot yellow"></span>
          Reapply immediately after swimming or sweating
        </div>
        <div class="tip-item">
          <span class="tip-dot green"></span>
          Peak UV today: UV {{ maxUV }} at {{ maxTime }} — apply before then
        </div>
      </div>
    </div>

    <!-- Clothing Guide -->
    <div class="card">
      <div class="card-title">Clothing Guide</div>

      <div class="clothing-heading" :style="{ color: clothingGuide.color }">
        {{ clothingGuide.heading }}
      </div>

      <div class="clothing-list">
        <div v-for="item in clothingGuide.items" :key="item.text" class="clothing-item">
          <span class="clothing-text">{{ item.text }}</span>
          <span :class="tagClass(item.priority)">{{ item.priority }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.uv-display {
  font-size: 16px;
  margin-bottom: 12px;
  text-align: center;
}

.pumps-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 4px;
}

.pumps-icon {
  font-size: 24px;
}

.pumps-label {
  font-size: 13px;
  color: var(--color-text-muted);
  margin-bottom: 16px;
  text-align: center;
}

.tips-list {
  margin-top: 4px;
}

.tip-item {
  font-size: 13px;
  color: var(--color-text-muted);
  line-height: 1.5;
  margin-bottom: 6px;
  text-align: center;
}

.tip-dot {
  display: none;
}

.tip-dot.orange {
  background: #ff9800;
}
.tip-dot.yellow {
  background: #ffeb3b;
}
.tip-dot.green {
  background: #4caf50;
}

.card-title {
  text-align: center;
}

.clothing-heading {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 12px;
  text-align: center;
}

.clothing-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: var(--color-surface);
  border-radius: 12px;
  padding: 0 16px;
}

.clothing-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 14px;
}

.clothing-item:last-child {
  border-bottom: none;
}

.clothing-text {
  flex: 1;
  padding-right: 12px;
}
</style>
