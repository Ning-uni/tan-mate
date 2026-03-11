<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store.js'
import { getWeatherDesc, getUVInfo } from '../composables/uvHelpers.js'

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

  <div class="page">
    <!-- Breadcrumb -->
    <div class="breadcrumb">
      <span class="breadcrumb-home" @click="router.push('/')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </span>
      <span class="sep">›</span>
      <span class="current">UV Search</span>
    </div>

    <!-- Loading state -->
    <div v-if="status === 'requesting' || status === 'loading'" class="state-center">
      <div class="spinner"></div>
      <p class="text-muted mt-4">
        {{ status === 'requesting' ? 'Requesting location access…' : 'Fetching UV data…' }}
      </p>
    </div>

    <!-- Error state -->
    <div v-else-if="status === 'error'" class="state-center">
      <div class="error-icon">⚠️</div>
      <p class="error-msg">{{ errorMsg }}</p>
      <button class="btn btn-outline mt-4" @click="requestLocation">Try Again</button>
    </div>

    <!-- Ready state -->
    <div v-else-if="status === 'ready' && store.location && store.uvData">
      <!-- Location header -->
      <div class="location-header">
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
      <div class="card uv-card">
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

      <button class="btn btn-outline" @click="router.push('/prevention')">
        See Prevention Plan
      </button>
    </div>
  </div>
</template>

<style scoped>
.state-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  text-align: center;
}

.error-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.error-msg {
  font-size: 14px;
  color: var(--color-danger);
  max-width: 280px;
  line-height: 1.5;
}

.breadcrumb-home {
  cursor: pointer;
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
}

.current {
  text-decoration: underline;
}

.location-header {
  margin-bottom: 20px;
  text-align: center;
}

.location-name {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 4px;
}

.location-name h2 {
  font-size: 24px;
  font-weight: 700;
}

.location-weather {
  font-size: 14px;
  color: var(--color-text-muted);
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
  color: var(--color-text-muted);
  margin-bottom: 16px;
}

.uv-level {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 4px;
}

.uv-protection {
  font-size: 14px;
  text-decoration: underline;
  color: var(--color-text-muted);
  margin-bottom: 16px;
}

/* UV Gauge */
.uv-gauge {
  margin-bottom: 14px;
}

.uv-gauge-track {
  position: relative;
  height: 28px;
  border-radius: 14px;
  background: linear-gradient(
    to right,
    #4caf50 0%,
    #8bc34a 15%,
    #ffeb3b 27%,
    #ff9800 45%,
    #f44336 64%,
    #9c27b0 100%
  );
}

.uv-gauge-marker {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.75);
  color: white;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  border: 2px solid white;
}

.uv-peak-info {
  font-size: 12px;
  color: var(--color-text-muted);
  line-height: 1.5;
}

/* Dialog */
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.dialog {
  background: #ffe3dd;
  border-radius: 20px;
  padding: 36px 28px 28px;
  width: 320px;
  text-align: center;
}

.dialog-icon {
  font-size: 40px;
  margin-bottom: 20px;
}

.dialog-text {
  font-size: 17px;
  font-weight: 600;
  color: var(--color-text);
  line-height: 1.5;
  margin-bottom: 32px;
}

.dialog-actions {
  display: flex;
  gap: 12px;
}

.dialog-btn {
  flex: 1;
}
</style>
