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
  <div class="prevention-page">
    <div class="bg-overlay"></div>
    <div class="floating floating-1"></div>
    <div class="floating floating-2"></div>

    <div class="page page-content">
      <Breadcrumb :crumbs="[{ label: 'UV Index', path: '/uv-search' }, { label: 'UV Search', path: '/uv-search' }, { label: 'Prevention', current: true }]" />

      <h1 class="page-title">Prevention Plan</h1>

      <!-- Sunscreen Dosage Calculator -->
      <div class="card glass-card prevention-card">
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

        <button class="btn btn-primary reminder-btn" @click="router.push('/reminder')">
        🔔 Set Sunscreen Reminder
        </button>

        <div class="tips-list">
          <div class="tip-item">
            <span class="tip-dot orange"></span>
            <span>Reapply every 2 hours when outdoors</span>
          </div>
          <div class="tip-item">
            <span class="tip-dot yellow"></span>
            <span>Reapply immediately after swimming or sweating</span>
          </div>
          <div class="tip-item">
            <span class="tip-dot green"></span>
            <span>Peak UV today: UV {{ maxUV }} at {{ maxTime }} — apply before then</span>
          </div>
        </div>
      </div>

      <!-- Clothing Guide -->
      <div class="card glass-card prevention-card">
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
  </div>
</template>

<style scoped>
.prevention-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(255, 239, 233, 0.96), rgba(255, 246, 242, 0.92)),
    url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80')
      center/cover no-repeat;
}

.page-content {
  position: relative;
  z-index: 1;
  padding-bottom: 36px;
}

.bg-overlay {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 18%, rgba(250, 115, 5, 0.14), transparent 28%),
    radial-gradient(circle at 82% 24%, rgba(255, 180, 120, 0.14), transparent 30%),
    radial-gradient(circle at 50% 78%, rgba(255, 217, 190, 0.12), transparent 32%);
  animation: pulseBg 8s ease-in-out infinite alternate;
  pointer-events: none;
}

.floating {
  position: absolute;
  border-radius: 999px;
  filter: blur(10px);
  opacity: 0.24;
  pointer-events: none;
}

.floating-1 {
  width: 190px;
  height: 190px;
  top: 120px;
  left: 4%;
  background: rgba(255, 176, 128, 0.42);
  animation: floatMove 7s ease-in-out infinite;
}

.floating-2 {
  width: 230px;
  height: 230px;
  right: 5%;
  bottom: 110px;
  background: rgba(250, 115, 5, 0.18);
  animation: floatMove 9s ease-in-out infinite 1.2s;
}

.page-title {
  text-align: center;
  font-size: 2.1rem;
  line-height: 1.2;
  font-weight: 900;
  color: #6c3000;
  margin: 8px 0 22px;
  text-shadow: 0 2px 12px rgba(255, 255, 255, 0.5);
}

.glass-card {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(250, 115, 5, 0.22);
  border-radius: 22px;
  box-shadow:
    0 10px 30px rgba(124, 77, 36, 0.1),
    0 4px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}

.glass-card:hover {
  transform: translateY(-4px);
  box-shadow:
    0 16px 36px rgba(124, 77, 36, 0.14),
    0 6px 18px rgba(250, 115, 5, 0.12);
  border-color: rgba(250, 115, 5, 0.35);
}

.prevention-card {
  margin-bottom: 20px;
}

.card-title {
  text-align: center;
  font-size: 1.1rem;
  font-weight: 800;
  color: #6a2f00;
  margin-bottom: 16px;
}

.uv-display {
  text-align: center;
  font-size: 16px;
  font-weight: 700;
  color: #8b4f28;
  margin-bottom: 14px;
}

.pumps-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 30px;
  font-weight: 900;
  margin-bottom: 6px;
}

.pumps-icon {
  font-size: 28px;
  filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.08));
}

.pumps-count {
  letter-spacing: 0.2px;
}

.pumps-label {
  font-size: 13px;
  color: #8d6a55;
  margin-bottom: 18px;
  text-align: center;
  font-weight: 600;
}

.reminder-btn {
  display: block;
  width: 100%;
  max-width: 420px;
  margin: 0 auto 18px;
  padding: 14px 22px;
  border-radius: 14px;
  font-weight: 800;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease;
}

.reminder-btn:hover {
  transform: scale(1.08);
  box-shadow: 0 14px 26px rgba(250, 115, 5, 0.16);
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 4px;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 248, 243, 0.82);
  border: 1px solid rgba(232, 161, 116, 0.18);
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 13px;
  color: #6a4a36;
  line-height: 1.5;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.35);
}

.tip-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex: 0 0 10px;
  display: inline-block;
}

.tip-dot.orange {
  background: #ff9800;
}

.tip-dot.yellow {
  background: #ffcf33;
}

.tip-dot.green {
  background: #4caf50;
}

.clothing-heading {
  font-size: 15px;
  font-weight: 800;
  margin-bottom: 14px;
  text-align: center;
}

.clothing-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.clothing-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255, 248, 243, 0.84);
  border: 1px solid rgba(232, 161, 116, 0.18);
  font-size: 14px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.35);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.clothing-item:hover {
  transform: translateY(-2px);
  border-color: rgba(250, 115, 5, 0.3);
  box-shadow: 0 10px 18px rgba(250, 115, 5, 0.08);
}

.clothing-text {
  flex: 1;
  padding-right: 12px;
  color: #5b2a08;
  font-weight: 600;
}

.tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 84px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.2px;
  border: 1px solid transparent;
}

.tag-essential {
  background: rgba(229, 57, 53, 0.12);
  color: #d63b2f;
  border-color: rgba(229, 57, 53, 0.2);
}

.tag-high {
  background: rgba(250, 115, 5, 0.12);
  color: #c86300;
  border-color: rgba(250, 115, 5, 0.2);
}

.tag-moderate {
  background: rgba(255, 193, 7, 0.14);
  color: #9a7800;
  border-color: rgba(255, 193, 7, 0.22);
}

.tag-low {
  background: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
  border-color: rgba(76, 175, 80, 0.2);
}

@keyframes floatMove {
  0% {
    transform: translateY(0) translateX(0);
  }
  50% {
    transform: translateY(-14px) translateX(10px);
  }
  100% {
    transform: translateY(10px) translateX(-8px);
  }
}

@keyframes pulseBg {
  0% {
    opacity: 0.86;
    transform: scale(1);
  }
  100% {
    opacity: 1;
    transform: scale(1.03);
  }
}

@media (max-width: 768px) {
  .glass-card {
    border-radius: 18px;
  }

  .page-title {
    font-size: 1.7rem;
  }

  .reminder-btn {
    width: 100%;
  }

  .clothing-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .tag {
    min-width: unset;
  }
}
</style>