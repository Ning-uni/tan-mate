<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store.js'
import { getWeatherDesc, getUVInfo } from '../composables/uvHelpers.js'
import Breadcrumb from '../components/Breadcrumb.vue'

const router = useRouter()
const status = ref('requesting') // requesting | loading | ready | error
const errorMsg = ref('')

const uvInfo = computed(() => (store.uvData ? getUVInfo(store.uvData.current) : null))
const showLocationDialog = ref(false)
const gaugePosition = computed(() => {
  if (!store.uvData) return '0%'
  return `${Math.min((store.uvData.current / 12) * 100, 100)}%`
})

async function fetchUVData(latitude, longitude) {
  status.value = 'loading'
  try {
    const [uvRes, geoRes] = await Promise.all([
      fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=uv_index,temperature_2m,weather_code&timezone=auto&forecast_days=1`,
      ),
      fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`,
      ),
    ])

    const uvData = await uvRes.json()
    const geoData = await geoRes.json()

    const now = new Date()
    const currentHour = now.getHours()

    const uvIndex = Math.round(uvData.hourly.uv_index[currentHour] ?? 0)
    const temp = Math.round(uvData.hourly.temperature_2m[currentHour] ?? 0)
    const weatherCode = uvData.hourly.weather_code[currentHour] ?? 0

    const allUV = uvData.hourly.uv_index
    const maxUV = Math.max(...allUV)
    const maxHour = allUV.indexOf(maxUV)
    const maxTime = `${String(maxHour).padStart(2, '0')}:00`

    const addr = geoData.address
    const city =
      addr.suburb ??
      addr.city_district ??
      addr.city ??
      addr.town ??
      addr.village ??
      addr.county ??
      'Unknown'

    store.location = {
      latitude,
      longitude,
      city,
      weatherDesc: getWeatherDesc(weatherCode),
      temp,
    }

    store.uvData = {
      current: uvIndex,
      max: Math.round(maxUV),
      maxTime,
      allUV,
    }

    status.value = 'ready'
  } catch (e) {
    errorMsg.value = 'Failed to fetch UV data. Please try again.'
    status.value = 'error'
  }
}

function requestLocation() {
  showLocationDialog.value = true
}

function acceptLocation() {
  showLocationDialog.value = false
  status.value = 'requesting'
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchUVData(pos.coords.latitude, pos.coords.longitude),
    (err) => {
      if (err.code === 1) {
        errorMsg.value = 'Location access denied. Please allow location access and try again.'
      } else {
        errorMsg.value = 'Unable to get your location. Please try again.'
      }
      status.value = 'error'
    },
    { timeout: 10000 },
  )
}

function blockLocation() {
  showLocationDialog.value = false
  errorMsg.value = 'Location access denied. Please allow location access and try again.'
  status.value = 'error'
}

onMounted(() => {
  if (store.uvData && store.location) {
    status.value = 'ready'
  } else {
    requestLocation()
  }
})
</script>

<template>
  <div class="uv-search-page">
    <div class="bg-overlay"></div>
    <div class="floating floating-1"></div>
    <div class="floating floating-2"></div>

    <!-- Location Permission Dialog -->
    <div v-if="showLocationDialog" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-icon">⚠️</div>
        <p class="dialog-text">This website wants to access your location</p>
        <div class="dialog-actions">
          <button class="btn btn-outline dialog-btn" @click="blockLocation">Block</button>
          <button class="btn btn-primary dialog-btn" @click="acceptLocation">Accept</button>
        </div>
      </div>
    </div>

    <div class="page page-content">
      <Breadcrumb :crumbs="[{ label: 'UV Index', path: '/uv-search' }, { label: 'UV Search', current: true }]" />

      <!-- Loading state -->
      <div v-if="status === 'requesting' || status === 'loading'" class="state-center glass-state">
        <div class="spinner"></div>
        <p class="text-muted mt-4 state-text">
          {{ status === 'requesting' ? 'Requesting location access…' : 'Fetching UV data…' }}
        </p>
      </div>

      <!-- Error state -->
      <div v-else-if="status === 'error'" class="state-center glass-state">
        <div class="error-icon">⚠️</div>
        <p class="error-msg">{{ errorMsg }}</p>
        <button class="btn btn-outline retry-btn mt-4" @click="requestLocation">Try Again</button>
      </div>

      <!-- Ready state -->
      <div v-else-if="status === 'ready' && store.location && store.uvData">
        <!-- Location header -->
        <div class="location-header glass-card">
          <div class="location-name">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <h2>{{ store.location.city }}</h2>
          </div>
          <p class="location-weather">
            {{ store.location.weatherDesc }} | {{ store.location.temp }}°C
          </p>
        </div>

        <!-- UV Index Card -->
        <div class="card uv-card glass-card">
          <div class="uv-card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
            <span>Current UV Index</span>
          </div>

          <div class="uv-level" :style="{ color: uvInfo.color }">{{ uvInfo.label }}</div>
          <div class="uv-protection">{{ uvInfo.protection }}</div>

          <!-- Gauge -->
          <div class="uv-gauge">
            <div class="uv-gauge-track">
              <div class="uv-gauge-marker" :style="{ left: gaugePosition }">
                {{ store.uvData.current }}
              </div>
            </div>
          </div>

          <!-- Peak UV info -->
          <p class="uv-peak-info">
            Peak UV today: UV {{ store.uvData.max }} at {{ store.uvData.maxTime }} — apply before then
          </p>
        </div>

<button class="btn btn-outline prevention-btn" @click="router.push('/prevention')">
          See Prevention Plan
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.uv-search-page {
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
  width: 200px;
  height: 200px;
  top: 120px;
  left: 4%;
  background: rgba(255, 176, 128, 0.42);
  animation: floatMove 7s ease-in-out infinite;
}

.floating-2 {
  width: 230px;
  height: 230px;
  right: 5%;
  bottom: 120px;
  background: rgba(250, 115, 5, 0.18);
  animation: floatMove 9s ease-in-out infinite 1.2s;
}

.glass-card,
.glass-state,
.location-header {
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

.glass-card:hover,
.location-header:hover {
  transform: translateY(-4px);
  box-shadow:
    0 16px 36px rgba(124, 77, 36, 0.14),
    0 6px 18px rgba(250, 115, 5, 0.12);
  border-color: rgba(250, 115, 5, 0.35);
}

.state-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  text-align: center;
  padding: 30px 20px;
}

.state-text {
  color: #8b6a58;
  font-weight: 600;
}

.error-icon {
  font-size: 42px;
  margin-bottom: 12px;
}

.error-msg {
  font-size: 14px;
  color: #d63b2f;
  max-width: 320px;
  line-height: 1.6;
  font-weight: 700;
}

.retry-btn,
.prevention-btn {
  width: 210px;
  border-radius: 14px;
  font-weight: 800;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease;
}

.retry-btn:hover,
.prevention-btn:hover {
  transform: scale(1.08);
  box-shadow: 0 14px 26px rgba(250, 115, 5, 0.16);
}

.location-header {
  position: relative;
  z-index: 1;
  margin-bottom: 20px;
  text-align: center;
  padding: 18px 18px 16px;
}

.location-name {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 6px;
  color: #6a2f00;
}

.location-name h2 {
  font-size: 24px;
  font-weight: 800;
}

.location-weather {
  font-size: 14px;
  color: #8d6a55;
  font-weight: 600;
}

.uv-card {
  margin-bottom: 20px;
  text-align: center;
}

.uv-card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  color: #8d6a55;
  margin-bottom: 16px;
  font-weight: 700;
}

.uv-level {
  font-size: 24px;
  font-weight: 900;
  margin-bottom: 6px;
}

.uv-protection {
  font-size: 14px;
  text-decoration: underline;
  color: #8d6a55;
  margin-bottom: 18px;
  font-weight: 600;
}

.uv-gauge {
  margin-bottom: 16px;
}

.uv-gauge-track {
  position: relative;
  height: 28px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    #4caf50 0%,
    #8bc34a 15%,
    #ffeb3b 27%,
    #ff9800 45%,
    #f44336 64%,
    #9c27b0 100%
  );
  box-shadow: inset 0 2px 6px rgba(255,255,255,0.25);
}

.uv-gauge-marker {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(32, 22, 18, 0.82);
  color: white;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.24);
  border: 2px solid white;
}

.uv-peak-info {
  font-size: 12px;
  color: #8d6a55;
  line-height: 1.6;
  font-weight: 600;
}

.trend-card {
  margin-bottom: 20px;
  text-align: center;
}

.trend-svg {
  width: 100%;
  display: block;
  margin-top: 8px;
}

.tick-label {
  font-size: 7.5px;
  fill: #8b6a58;
  font-weight: 600;
}

.trend-filters {
  display: flex;
  gap: 8px;
  align-items: stretch;
  margin-bottom: 14px;
  width: 100%;
}

.trend-select-wrap {
  flex: 1 1 0;
  min-width: 0;
  position: relative;
}

.trend-select-wrap::after {
  content: '▾';
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: 11px;
  color: #8d6a55;
}

.trend-select {
  width: 100%;
  padding: 8px 22px 8px 8px;
  border: 1px solid rgba(231, 161, 116, 0.7);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  color: #5b2a08;
  font-size: 12px;
  text-align: center;
  appearance: none;
  cursor: pointer;
  font-weight: 600;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.2s ease;
}

.trend-select:hover {
  transform: translateY(-1px);
}

.trend-select:focus {
  outline: none;
  border-color: #fa7305;
  box-shadow: 0 0 0 4px rgba(250, 115, 5, 0.12);
}

.trend-go {
  flex: 0 0 20%;
  padding: 8px 0;
  font-size: 13px;
  border-radius: 10px;
  font-weight: 800;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.trend-go:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 20px rgba(250, 115, 5, 0.16);
}

.trend-loading,
.trend-empty {
  font-size: 13px;
  color: #8d6a55;
  padding: 24px 0;
  text-align: center;
  font-weight: 600;
}

/* Dialog */
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(40, 24, 14, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.dialog {
  background: rgba(255, 239, 233, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(250, 115, 5, 0.18);
  border-radius: 24px;
  padding: 36px 28px 28px;
  width: 320px;
  max-width: 100%;
  text-align: center;
  box-shadow: 0 18px 40px rgba(70, 36, 18, 0.18);
}

.dialog-icon {
  font-size: 42px;
  margin-bottom: 20px;
}

.dialog-text {
  font-size: 17px;
  font-weight: 700;
  color: #5b2a08;
  line-height: 1.5;
  margin-bottom: 32px;
}

.dialog-actions {
  display: flex;
  gap: 12px;
}

.dialog-btn {
  flex: 1;
  margin: 0;
  max-width: none;
  border-radius: 14px;
  font-weight: 800;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.dialog-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 20px rgba(250, 115, 5, 0.16);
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
  .glass-card,
  .glass-state,
  .location-header {
    border-radius: 18px;
  }

  .location-name h2 {
    font-size: 20px;
  }

  .trend-filters {
    flex-wrap: wrap;
  }

  .trend-select-wrap {
    flex: 1 1 calc(33.333% - 6px);
  }

  .trend-go {
    flex: 1 1 100%;
  }

  .retry-btn,
  .prevention-btn {
    width: 100%;
  }

  .dialog {
    width: 100%;
  }
}
</style>