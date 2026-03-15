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

// UV Trend Chart
const HEAT_TREND_API = 'https://1dmsdrfft0.execute-api.ap-southeast-2.amazonaws.com/dev/heat-trend'
const heatTrendRecords = ref([])
const heatTrendLoading = ref(false)

// Filter state — default to 2024-12-18 10:xx
const filterMonth = ref(12)
const filterDay = ref(18)
const filterHour = ref(10)

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const daysInMonth = computed(() => {
  const days = new Date(2024, filterMonth.value, 0).getDate()
  return Array.from({ length: days }, (_, i) => i + 1)
})

const pad = (n) => String(n).padStart(2, '0')

async function fetchHeatTrend() {
  heatTrendLoading.value = true
  heatTrendRecords.value = []
  try {
    const m = pad(filterMonth.value)
    const d = pad(filterDay.value)
    const h = pad(filterHour.value)
    const startDate = `2024-${m}-${d} ${h}:00:00`
    const endDate   = `2024-${m}-${d} ${h}:59:00`
    const res = await fetch(HEAT_TREND_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate, endDate }),
    })
    if (!res.ok) return
    const data = await res.json()
    const body = typeof data.body === 'string' ? JSON.parse(data.body) : data
    heatTrendRecords.value = body.records ?? []
  } catch {
    // silently ignore chart errors
  } finally {
    heatTrendLoading.value = false
  }
}

// Chart geometry constants
const VB_W = 300
const VB_H = 120
const PAD = { left: 44, right: 8, top: 10, bottom: 28 }
const PLOT_W = VB_W - PAD.left - PAD.right
const PLOT_H = VB_H - PAD.top - PAD.bottom

const bars = computed(() => {
  const recs = heatTrendRecords.value
  if (recs.length < 2) return []
  const n = recs.length
  const uvVals = recs.map((r) => parseFloat(r.uv_index))
  const maxUV = Math.max(...uvVals, 1)
  const barW = Math.max(1, PLOT_W / n - 1)
  return recs.map((r, i) => {
    const uv = parseFloat(r.uv_index)
    const barH = (uv / maxUV) * PLOT_H
    return {
      x: PAD.left + (i / n) * PLOT_W,
      y: PAD.top + PLOT_H - barH,
      w: barW,
      h: barH,
      time: r.date_time.slice(11, 16),
    }
  })
})

const xLabels = computed(() => {
  const b = bars.value
  if (!b.length) return []
  const anchors = ['start', 'middle', 'end']
  const indices = [0, Math.floor((b.length - 1) / 2), b.length - 1]
  return indices.map((i, j) => ({ x: b[i].x + b[i].w / 2, time: b[i].time, anchor: anchors[j] }))
})

const yTicks = computed(() => {
  const recs = heatTrendRecords.value
  if (!recs.length) return []
  const uvVals = recs.map((r) => parseFloat(r.uv_index))
  const maxUV = Math.max(...uvVals, 1)
  return [0, Math.round(maxUV / 2), Math.round(maxUV)].map((v) => ({
    label: v,
    y: PAD.top + PLOT_H - (v / maxUV) * PLOT_H,
  }))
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
    fetchHeatTrend()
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

      <!-- UV Trend Chart Card -->
      <div class="card trend-card">
        <div class="uv-card-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          <span>UV Trend (2024)</span>
        </div>

        <!-- Filters -->
        <div class="trend-filters">
          <div class="trend-select-wrap">
            <select v-model.number="filterMonth" class="trend-select">
              <option v-for="(name, i) in MONTH_NAMES" :key="i" :value="i + 1">{{ name }}</option>
            </select>
          </div>
          <div class="trend-select-wrap">
            <select v-model.number="filterDay" class="trend-select">
              <option v-for="d in daysInMonth" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div class="trend-select-wrap">
            <select v-model.number="filterHour" class="trend-select">
              <option v-for="h in 24" :key="h - 1" :value="h - 1">{{ pad(h - 1) }}:00</option>
            </select>
          </div>
          <button class="btn btn-primary trend-go" @click="fetchHeatTrend">Go</button>
        </div>

        <div v-if="heatTrendLoading" class="trend-loading">Loading…</div>
        <div v-else-if="!bars.length" class="trend-empty">No trend data available</div>
        <svg v-else :viewBox="`0 0 ${VB_W} ${VB_H}`" class="trend-svg" aria-label="UV trend bar chart">
          <!-- Y-axis grid lines and labels -->
          <g v-for="tick in yTicks" :key="tick.label">
            <line
              :x1="PAD.left" :y1="tick.y"
              :x2="PAD.left + PLOT_W" :y2="tick.y"
              stroke="var(--color-border)" stroke-width="0.5"
            />
            <text :x="PAD.left - 3" :y="tick.y + 3" class="tick-label" text-anchor="end">{{ tick.label }}</text>
          </g>

          <!-- Bars -->
          <rect
            v-for="bar in bars"
            :key="bar.time"
            :x="bar.x"
            :y="bar.y"
            :width="bar.w"
            :height="bar.h"
            fill="#ff9800"
            opacity="0.85"
            rx="1"
          />

          <!-- X-axis labels -->
          <g v-for="pt in xLabels" :key="pt.time">
            <text :x="pt.x" :y="PAD.top + PLOT_H + 14" class="tick-label" :text-anchor="pt.anchor">{{ pt.time }}</text>
          </g>

          <!-- Axes -->
          <line :x1="PAD.left" :y1="PAD.top" :x2="PAD.left" :y2="PAD.top + PLOT_H" stroke="var(--color-border)" stroke-width="0.8" />
          <line :x1="PAD.left" :y1="PAD.top + PLOT_H" :x2="PAD.left + PLOT_W" :y2="PAD.top + PLOT_H" stroke="var(--color-border)" stroke-width="0.8" />
        </svg>
      </div>

      <button class="btn btn-outline" @click="router.push('/prevention')">
        See Prevention Plan
      </button>
      <button class="btn btn-primary" @click="router.push('/personalised-uv')">
          View Personalised UV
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

/* UV Trend Card */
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
  fill: var(--color-text-muted);
}

.trend-filters {
  display: flex;
  gap: 6px;
  align-items: stretch;
  margin-bottom: 12px;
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
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: 11px;
  color: var(--color-text-muted);
}

.trend-select {
  width: 100%;
  padding: 6px 18px 6px 4px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 12px;
  text-align: center;
  appearance: none;
  cursor: pointer;
}

.trend-go {
  flex: 0 0 20%;
  padding: 6px 0;
  font-size: 13px;
}

.trend-loading,
.trend-empty {
  font-size: 13px;
  color: var(--color-text-muted);
  padding: 24px 0;
  text-align: center;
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
  margin: 0;
  max-width: none;
}
</style>
