<script setup>
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { MONTH_NAMES } from '../constants.js'
import { API } from '../config/api.js'
import Breadcrumb from '../components/Breadcrumb.vue'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const dropdownLoading = ref(false)
const error = ref('')

const cities = ref([])
const years = ref([])

const selectedCity = ref('')
const selectedYear = ref('')

const uvTrend = ref([])
const cancerSummary = ref(null)

const uvMode = ref('avg')

// -------------------- dropdowns --------------------
async function initDropdowns() {
  dropdownLoading.value = true
  try {
    const response = await axios.get(API.CITY_YEAR_DROPDOWNS)
    const data = response.data.city_year_dropdowns

    cities.value = data?.cities ?? []
    years.value = data?.years ?? []

    if (!selectedCity.value && cities.value.length > 0) {
      selectedCity.value = cities.value[0].value
    }
    if (!selectedYear.value && years.value.length > 0) {
      selectedYear.value = years.value[0]
    }
  } catch (err) {
    console.error('Failed to load dropdowns:', err)
    error.value = 'Failed to load city and year options.'
  } finally {
    dropdownLoading.value = false
  }
}

// -------------------- api data --------------------
async function fetchTrendData() {
  if (!selectedCity.value || !selectedYear.value) {
    uvTrend.value = []
    cancerSummary.value = null
    return
  }

  loading.value = true
  error.value = ''

  try {
    const res = await axios.get(API.TREND_STAT, {
      params: {
        city_name: selectedCity.value,
        year: selectedYear.value,
      },
    })

    const raw = res.data
    const body = typeof raw.body === 'string' ? JSON.parse(raw.body) : (raw.body ?? raw)

    uvTrend.value = Array.isArray(body) ? body : (body.uv_trend ?? body.records ?? [])
    cancerSummary.value = body?.cancer_data_available ? body.cancer_summary : null
  } catch (err) {
    console.error('trend-stat error:', err)
    error.value = 'Failed to load trend data.'
    uvTrend.value = []
    cancerSummary.value = null
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await initDropdowns()
  if (route.query.city) selectedCity.value = route.query.city
  if (route.query.year) selectedYear.value = route.query.year
  await fetchTrendData()
})

watch([selectedCity, selectedYear], async ([city, year], [oldCity, oldYear]) => {
  if (!city || !year) return
  if (city === oldCity && year === oldYear) return

  thumbA.value = 1
  thumbB.value = 12
  await fetchTrendData()
})

// -------------------- custom month slider --------------------
const minMonth = 1
const maxMonth = 12


const thumbA = ref(1)
const thumbB = ref(12)

const sliderTrackRef = ref(null)
const draggingThumb = ref(null) // 'A' | 'B' | null
const activeThumb = ref('B') 

const rangeStart = computed(() => Math.min(thumbA.value, thumbB.value))
const rangeEnd = computed(() => Math.max(thumbA.value, thumbB.value))

const percentFromMonth = (month) => ((month - minMonth) / (maxMonth - minMonth)) * 100

const monthFromClientX = (clientX) => {
  const el = sliderTrackRef.value
  if (!el) return minMonth

  const rect = el.getBoundingClientRect()
  const x = Math.min(Math.max(clientX - rect.left, 0), rect.width)
  const ratio = rect.width === 0 ? 0 : x / rect.width
  const month = Math.round(ratio * (maxMonth - minMonth) + minMonth)

  return Math.min(Math.max(month, minMonth), maxMonth)
}

const thumbAPercent = computed(() => percentFromMonth(thumbA.value))
const thumbBPercent = computed(() => percentFromMonth(thumbB.value))

const fillLeftPercent = computed(() => Math.min(thumbAPercent.value, thumbBPercent.value))
const fillWidthPercent = computed(() => Math.abs(thumbBPercent.value - thumbAPercent.value))

const rangeLabel = computed(
  () => `${MONTH_NAMES[rangeStart.value - 1]} – ${MONTH_NAMES[rangeEnd.value - 1]}`,
)

const thumbALabel = computed(() => MONTH_NAMES[thumbA.value - 1])
const thumbBLabel = computed(() => MONTH_NAMES[thumbB.value - 1])

const isOverlap = computed(() => thumbA.value === thumbB.value)

const thumbAStyle = computed(() => ({
  left: `${thumbAPercent.value}%`,
  zIndex: activeThumb.value === 'A' ? 3 : 2,
}))

const thumbBStyle = computed(() => ({
  left: `${thumbBPercent.value}%`,
  zIndex: activeThumb.value === 'B' ? 3 : 2,
}))

function updateDragging(clientX) {
  if (!draggingThumb.value) return

  const month = monthFromClientX(clientX)

  if (draggingThumb.value === 'A') {
    thumbA.value = month
    activeThumb.value = 'A'
  } else if (draggingThumb.value === 'B') {
    thumbB.value = month
    activeThumb.value = 'B'
  }
}

function startDragging(which) {
  draggingThumb.value = which
  activeThumb.value = which
  window.addEventListener('pointermove', onGlobalPointerMove)
  window.addEventListener('pointerup', onGlobalPointerUp)
}

function onTrackPointerDown(e) {
  const clickedMonth = monthFromClientX(e.clientX)

  const distToA = Math.abs(clickedMonth - thumbA.value)
  const distToB = Math.abs(clickedMonth - thumbB.value)

  let chosen = null

  if (distToA < distToB) {
    chosen = 'A'
  } else if (distToB < distToA) {
    chosen = 'B'
  } else {
    chosen = activeThumb.value
  }

  if (chosen === 'A') {
    thumbA.value = clickedMonth
  } else {
    thumbB.value = clickedMonth
  }

  startDragging(chosen)
}

function onThumbPointerDown(which, e) {
  e.preventDefault()
  e.stopPropagation()
  startDragging(which)
}

function onGlobalPointerMove(e) {
  updateDragging(e.clientX)
}

function onGlobalPointerUp() {
  draggingThumb.value = null
  window.removeEventListener('pointermove', onGlobalPointerMove)
  window.removeEventListener('pointerup', onGlobalPointerUp)
}

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onGlobalPointerMove)
  window.removeEventListener('pointerup', onGlobalPointerUp)
})

// -------------------- normalize trend --------------------
const normalizedTrend = computed(() =>
  (uvTrend.value || [])
    .map((item, index) => {
      const month = Number(item.month)
      const avgUV = Number(item.avg_uv ?? item.uv ?? item.uv_index ?? 0)
      const peakUV = Number(item.peak_uv ?? item.peak ?? 0)
      const value = uvMode.value === 'avg' ? avgUV : peakUV

      return {
        id: `bar-${month || 'x'}-${index}`,
        month,
        avgUV,
        peakUV,
        value,
      }
    })
    .filter(
      (item) =>
        Number.isFinite(item.month) &&
        item.month >= 1 &&
        item.month <= 12 &&
        Number.isFinite(item.value),
    ),
)

const filteredTrend = computed(() =>
  normalizedTrend.value.filter((d) => d.month >= rangeStart.value && d.month <= rangeEnd.value),
)

// -------------------- chart --------------------
const VB_W = 320
const VB_H = 160
const PAD = { left: 32, right: 12, top: 12, bottom: 28 }
const PLOT_W = VB_W - PAD.left - PAD.right
const PLOT_H = VB_H - PAD.top - PAD.bottom

const maxUV = computed(() => {
  const values = filteredTrend.value.map((d) => d.value).filter((v) => Number.isFinite(v))
  return values.length ? Math.max(...values, 1) : 1
})

const bars = computed(() => {
  if (!filteredTrend.value.length) return []

  const count = filteredTrend.value.length
  const barW = (PLOT_W / count) * 0.7
  const gap = PLOT_W / count

  return filteredTrend.value.map((d, i) => {
    const safeValue = Number.isFinite(d.value) ? d.value : 0
    const safeMonth = Number.isFinite(d.month) ? d.month : 1
    const barH = (safeValue / maxUV.value) * PLOT_H

    return {
      id: d.id,
      x: PAD.left + i * gap + (gap - barW) / 2,
      y: PAD.top + PLOT_H - barH,
      w: barW,
      h: barH,
      value: safeValue,
      label: MONTH_NAMES[safeMonth - 1] ?? `M${safeMonth}`,
      labelX: PAD.left + i * gap + gap / 2,
    }
  })
})

const yTicks = computed(() => {
  const max = Number.isFinite(maxUV.value) && maxUV.value > 0 ? maxUV.value : 1

  return [0, Math.round((max / 2) * 10) / 10, Math.round(max * 10) / 10].map((v, i) => ({
    id: `tick-${i}`,
    label: v,
    y: PAD.top + PLOT_H - (v / max) * PLOT_H,
  }))
})
const globalUVRange = computed(() => {
  const values = (uvTrend.value || [])
    .flatMap((item) => [
      Number(item.avg_uv ?? item.uv ?? item.uv_index ?? 0),
      Number(item.peak_uv ?? item.peak ?? 0),
    ])
    .filter((v) => Number.isFinite(v))

  if (!values.length) {
    return { min: 0, max: 1 }
  }

  return {
    min: Math.min(...values),
    max: Math.max(...values),
  }
})
const uvColor = (uv) => {
  const min = globalUVRange.value.min
  const max = globalUVRange.value.max

  if (!Number.isFinite(uv)) return '#FFE500'
  if (max <= min) return '#FFE500'

  const ratio = (uv - min) / (max - min)

  if (ratio < 0.2) return '#FFE500'
  if (ratio < 0.4) return '#FFC200'
  if (ratio < 0.6) return '#FF8C00'
  if (ratio < 0.8) return '#FF4500'
  return '#E53935'
}

const goToPrevention = () => {
  router.push('/uv-search')
}

// -------------------- donut --------------------
const DONUT_R = 50
const donutCircumference = 2 * Math.PI * DONUT_R

const deathsArc = computed(() => {
  if (!cancerSummary.value) return 0

  const deaths = parseInt(cancerSummary.value.total_deaths || 0)
  const incidents = parseInt(cancerSummary.value.total_incidents || 0)

  if (!incidents || !Number.isFinite(deaths) || !Number.isFinite(incidents)) return 0

  const ratio = deaths / incidents
  return ratio * donutCircumference
})

const selectedCityLabel = computed(() => {
  const match = cities.value.find((c) => c.value === selectedCity.value)
  return match?.label ?? selectedCity.value
})
</script>

<template>
  <div class="page result-page">
    <div class="bg-overlay"></div>
    <div class="floating floating-1"></div>
    <div class="floating floating-2"></div>

    <Breadcrumb
      :crumbs="[
        { label: 'Skin Risk', path: '/skin-chart' },
        { label: 'Awareness', path: '/skin-chart' },
        { label: 'Result', current: true },
      ]"
    />

    <h1 class="page-title"></h1>

    <div class="card summary-card glass-card">
      <div class="summary-row summary-row-select">
        <label class="summary-label" for="city-select">City:</label>
        <select
          id="city-select"
          v-model="selectedCity"
          class="summary-select"
          :disabled="dropdownLoading || loading"
        >
          <option disabled value="">
            {{ dropdownLoading ? 'Loading cities...' : 'Select city' }}
          </option>
          <option v-for="city in cities" :key="city.value" :value="city.value">
            {{ city.label }}
          </option>
        </select>
      </div>

      <div class="summary-row summary-row-select">
        <label class="summary-label" for="year-select">Year:</label>
        <select
          id="year-select"
          v-model="selectedYear"
          class="summary-select"
          :disabled="dropdownLoading || loading"
        >
          <option disabled value="">
            {{ dropdownLoading ? 'Loading years...' : 'Select year' }}
          </option>
          <option v-for="year in years" :key="year" :value="year">
            {{ year }}
          </option>
        </select>
      </div>
    </div>

    <div class="card glass-card">
      <div class="card-title">Monthly UV Index</div>

      <div class="toggle-wrap">
        <button
          class="toggle-btn"
          :class="{ active: uvMode === 'avg' }"
          @click="uvMode = 'avg'"
          type="button"
        >
          Average UV
        </button>
        <button
          class="toggle-btn"
          :class="{ active: uvMode === 'peak' }"
          @click="uvMode = 'peak'"
          type="button"
        >
          Peak UV
        </button>
      </div>

      <div v-if="loading" class="chart-state">Loading data…</div>
      <div v-else-if="error" class="chart-state error">{{ error }}</div>
      <div v-else-if="!filteredTrend.length" class="chart-state">No data available</div>

      <svg v-else :viewBox="`0 0 ${VB_W} ${VB_H}`" class="trend-svg">
        <g v-for="tick in yTicks" :key="tick.id">
          <line
            :x1="PAD.left"
            :y1="tick.y"
            :x2="PAD.left + PLOT_W"
            :y2="tick.y"
            stroke="var(--color-border)"
            stroke-width="0.5"
            stroke-dasharray="3,2"
          />
          <text :x="PAD.left - 4" :y="tick.y + 3" class="tick-label" text-anchor="end">
            {{ tick.label }}
          </text>
        </g>

        <rect
          v-for="bar in bars"
          :key="bar.id"
          :x="bar.x"
          :y="bar.y"
          :width="bar.w"
          :height="bar.h"
          :fill="uvColor(bar.value)"
          rx="4"
        />

        <text
          v-for="bar in bars"
          :key="'lbl-' + bar.id"
          :x="bar.labelX"
          :y="PAD.top + PLOT_H + 16"
          class="tick-label"
          text-anchor="middle"
        >
          {{ bar.label }}
        </text>
      </svg>

      <div class="range-filter">
        <div class="range-label">{{ rangeLabel }}</div>

        <div ref="sliderTrackRef" class="custom-slider" @pointerdown="onTrackPointerDown">
          <div class="custom-slider-track"></div>

          <div
            class="custom-slider-fill"
            :style="{
              left: fillLeftPercent + '%',
              width: fillWidthPercent + '%',
            }"
          ></div>

          <div class="thumb-group" :style="thumbAStyle">
            <div
              class="thumb-value-label"
              :class="{ overlap: isOverlap && activeThumb === 'A' }"
            >
              {{ thumbALabel }}
            </div>
            <button
              type="button"
              class="custom-thumb"
              :class="{ active: activeThumb === 'A' }"
              @pointerdown="onThumbPointerDown('A', $event)"
              aria-label="Month handle A"
            ></button>
          </div>

          <div class="thumb-group" :style="thumbBStyle">
            <div
              class="thumb-value-label"
              :class="{ overlap: isOverlap && activeThumb === 'B' }"
            >
              {{ thumbBLabel }}
            </div>
            <button
              type="button"
              class="custom-thumb"
              :class="{ active: activeThumb === 'B' }"
              @pointerdown="onThumbPointerDown('B', $event)"
              aria-label="Month handle B"
            ></button>
          </div>
        </div>

        <div class="range-months">
          <span>{{ MONTH_NAMES[rangeStart - 1] }}</span>
          <span>{{ MONTH_NAMES[rangeEnd - 1] }}</span>
        </div>
      </div>
    </div>

    <div class="card glass-card">
      <div class="card-title">Cancer Statistics</div>

      <div v-if="loading" class="chart-state">Loading cancer data…</div>

      <div v-else-if="!cancerSummary" class="chart-state">
        Cancer data is not available for {{ selectedCityLabel }} in {{ selectedYear }} yet.
      </div>

      <div v-else class="cancer-combo">
        <svg viewBox="0 0 140 140" class="donut-svg">
          <circle cx="70" cy="70" r="50" fill="none" stroke="#FFE5CC" stroke-width="18" />
          <circle
            cx="70"
            cy="70"
            r="50"
            fill="none"
            stroke="#E53935"
            stroke-width="18"
            :stroke-dasharray="`${deathsArc} ${donutCircumference}`"
            transform="rotate(-90 70 70)"
          />
          <text x="70" y="64" text-anchor="middle" class="donut-rate">
            {{ cancerSummary.mortality_rate }}%
          </text>
          <text x="70" y="78" text-anchor="middle" class="donut-sub">Mortality Rate</text>
        </svg>

        <div class="donut-legend">
          <div class="legend-item">
            <span class="legend-dot" style="background: #ffe5cc"></span>
            <span class="legend-label">Survived</span>
          </div>
          <div class="legend-item">
            <span class="legend-dot" style="background: #e53935"></span>
            <span class="legend-label">Deaths</span>
          </div>
        </div>

        <div class="cancer-stats-row">
          <div class="cancer-stat">
            <div class="cstat-value">
              {{ parseInt(cancerSummary.total_incidents || 0).toLocaleString() }}
            </div>
            <div class="cstat-label">Total Incidents</div>
          </div>

          <div class="cancer-stat">
            <div class="cstat-value cstat-red">
              {{ parseInt(cancerSummary.total_deaths || 0).toLocaleString() }}
            </div>
            <div class="cstat-label">Estimated Deaths</div>
          </div>
        </div>

        <div class="cancer-type">
          <span class="type-label">Most Common Type</span>
          <span class="type-value">{{ cancerSummary.highest_type }}</span>
        </div>
      </div>
    </div>

    <div class="card facts-card glass-card">
      <p class="facts-intro">All skin tones can be damaged by UV exposure.</p>
      <ul class="facts-list">
        <li>Australia has one of the highest skin cancer rates globally.</li>
        <li>Skin cancer kills more people than transport accidents in Australia.</li>
        <li>95–99% of skin cancers are caused by exposure to UV radiation.</li>
      </ul>
    </div>

    <div class="card home-card">
      <div class="home-card-icon">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="24" cy="24" r="9" fill="#FA7305" />
          <line
            x1="24"
            y1="4"
            x2="24"
            y2="10"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="24"
            y1="38"
            x2="24"
            y2="44"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="4"
            y1="24"
            x2="10"
            y2="24"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="38"
            y1="24"
            x2="44"
            y2="24"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="9.37"
            y1="9.37"
            x2="13.61"
            y2="13.61"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="34.39"
            y1="34.39"
            x2="38.63"
            y2="38.63"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="9.37"
            y1="38.63"
            x2="13.61"
            y2="34.39"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="34.39"
            y1="13.61"
            x2="38.63"
            y2="9.37"
            stroke="#FA7305"
            stroke-width="2.5"
            stroke-linecap="round"
          />
        </svg>
      </div>
      <p class="home-card-text">
        Protect your skin from harmful UV radiation.<br />
        Tap the button to check the UV level at your current location.
      </p>
      <button class="btn btn-outline home-btn" @click="goToPrevention">Check My UV Index</button>
    </div>
  </div>
</template>

<style scoped>
.result-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  padding-bottom: 36px;
  background:
    linear-gradient(135deg, rgba(255, 239, 233, 0.96), rgba(255, 246, 242, 0.92)),
    url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80')
      center/cover no-repeat;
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
  top: 130px;
  left: 4%;
  background: rgba(255, 176, 128, 0.42);
  animation: floatMove 7s ease-in-out infinite;
}

.floating-2 {
  width: 240px;
  height: 240px;
  right: 4%;
  bottom: 120px;
  background: rgba(250, 115, 5, 0.18);
  animation: floatMove 9s ease-in-out infinite 1.4s;
}

.page-title {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 2.1rem;
  line-height: 1.2;
  font-weight: 900;
  color: #6c3000;
  margin: 8px 0 22px;
  text-shadow: 0 2px 12px rgba(255, 255, 255, 0.5);
}

.glass-card {
  position: relative;
  z-index: 1;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(250, 115, 5, 0.22);
  border-radius: 22px;
  box-shadow:
    0 10px 30px rgba(124, 77, 36, 0.1),
    0 4px 14px rgba(250, 115, 5, 0.08);
  padding: 18px;
  margin-bottom: 18px;
}

.card-title {
  text-align: center;
  margin-bottom: 12px;
  font-size: 1.05rem;
  font-weight: 800;
  color: #6a2f00;
}

.summary-card {
  padding: 18px 18px 10px;
  margin-bottom: 18px;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding: 10px 12px;
  background: rgba(255, 248, 243, 0.78);
  border: 1px solid rgba(232, 161, 116, 0.18);
  border-radius: 14px;
  font-size: 15px;
}

.summary-row-select {
  align-items: center;
}

.summary-label {
  font-weight: 800;
  color: #8b4f28;
  min-width: 56px;
}

.summary-select {
  flex: 1;
  min-width: 0;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid rgba(232, 161, 116, 0.45);
  background: rgba(255, 255, 255, 0.95);
  color: #5b2a08;
  font-size: 14px;
  font-weight: 700;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.summary-select:focus {
  border-color: #fa7305;
  box-shadow: 0 0 0 3px rgba(250, 115, 5, 0.12);
}

.summary-select:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.toggle-wrap {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 14px;
}

.toggle-btn {
  border: 1px solid rgba(250, 115, 5, 0.35);
  background: #fff7f1;
  color: #8b4f28;
  border-radius: 999px;
  padding: 8px 14px;
  font-weight: 700;
  cursor: pointer;
}

.toggle-btn.active {
  background: #fa7305;
  color: white;
}

.chart-state {
  font-size: 13px;
  color: #8d6a55;
  text-align: center;
  padding: 28px 0;
}

.chart-state.error {
  color: #d63b2f;
  font-weight: 700;
}

.trend-svg {
  width: 100%;
  display: block;
  margin-top: 6px;
}

.tick-label {
  font-size: 7px;
  fill: #8b6a58;
  font-weight: 600;
}

.range-filter {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid rgba(223, 193, 172, 0.7);
}

.range-label {
  text-align: center;
  font-size: 13px;
  font-weight: 800;
  color: #6a2f00;
  margin-bottom: 16px;
}

.custom-slider {
  position: relative;
  height: 58px;
  margin: 0 8px;
  touch-action: none;
}

.custom-slider-track {
  position: absolute;
  top: 38px;
  left: 0;
  right: 0;
  height: 6px;
  background: #f1d7c5;
  border-radius: 999px;
}

.custom-slider-fill {
  position: absolute;
  top: 38px;
  height: 6px;
  background: linear-gradient(90deg, #ffa14d, #fa7305);
  border-radius: 999px;
}

.thumb-group {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.thumb-value-label {
  min-width: 42px;
  padding: 3px 8px;
  border-radius: 999px;
  background: #fff7f1;
  border: 1px solid rgba(250, 115, 5, 0.28);
  color: #8b4f28;
  font-size: 11px;
  font-weight: 800;
  text-align: center;
  line-height: 1.2;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(250, 115, 5, 0.08);
  white-space: nowrap;
}

.thumb-value-label.overlap {
  background: #fa7305;
  color: #fff;
  border-color: #fa7305;
}

.custom-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #fff;
  background: #fa7305;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
  cursor: pointer;
  padding: 0;
}

.custom-thumb.active {
  transform: scale(1.08);
  box-shadow:
    0 0 0 4px rgba(250, 115, 5, 0.14),
    0 2px 8px rgba(0, 0, 0, 0.18);
}

.range-months {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 12px;
  font-weight: 700;
  color: #8b4f28;
  padding: 0 2px;
}

.cancer-combo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin-top: 8px;
}

.donut-svg {
  width: 170px;
  height: 170px;
}

.donut-rate {
  font-size: 20px;
  font-weight: 900;
  fill: #e53935;
}

.donut-sub {
  font-size: 8px;
  fill: #8d6a55;
}

.donut-legend {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #8d6a55;
  font-weight: 600;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.cancer-stats-row {
  display: flex;
  gap: 12px;
  width: 100%;
}

.cancer-stat {
  flex: 1;
  background: rgba(255, 248, 243, 0.82);
  border: 1px solid rgba(232, 161, 116, 0.2);
  border-radius: 16px;
  padding: 14px 12px;
  text-align: center;
}

.cstat-value {
  font-size: 20px;
  font-weight: 900;
  color: #6a2f00;
}

.cstat-red {
  color: #e53935;
}

.cstat-label {
  font-size: 11px;
  color: #8d6a55;
  margin-top: 4px;
  font-weight: 600;
}

.cancer-type {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 5px;
  padding-top: 10px;
  border-top: 1px solid rgba(223, 193, 172, 0.7);
  width: 100%;
}

.type-label {
  font-size: 11px;
  color: #8d6a55;
  font-weight: 600;
}

.type-value {
  font-size: 14px;
  font-weight: 800;
  color: #5b2a08;
}

.facts-card {
  padding: 20px 18px;
  margin-bottom: 18px;
}

.facts-intro {
  text-align: center;
  font-size: 15px;
  line-height: 1.6;
  margin-bottom: 16px;
  font-style: italic;
  color: #6a2f00;
  font-weight: 700;
}

.facts-list {
  padding-left: 20px;
  margin: 0;
}

.facts-list li {
  font-size: 14px;
  line-height: 1.8;
  color: #6a4a36;
  margin-bottom: 10px;
}

.home-card {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 34px 24px 26px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(250, 115, 5, 0.22);
  box-shadow:
    0 10px 30px rgba(132, 77, 29, 0.12),
    0 4px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.35s ease,
    box-shadow 0.35s ease,
    border-color 0.35s ease;
}

.home-card:hover {
  transform: translateY(-6px);
  box-shadow:
    0 18px 40px rgba(132, 77, 29, 0.16),
    0 6px 18px rgba(250, 115, 5, 0.12);
  border-color: rgba(250, 115, 5, 0.35);
}

.home-card-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 72px;
  height: 72px;
  margin: 0 auto 18px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(255, 244, 236, 0.95), rgba(255, 230, 210, 0.95));
  box-shadow: 0 6px 18px rgba(250, 115, 5, 0.12);
}

.home-card-text {
  font-size: 15px;
  color: #9a5a2d;
  line-height: 1.7;
  margin-bottom: 22px;
}

.home-btn {
  min-width: 240px;
  padding: 13px 22px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 700;
  color: #6a2f00;
  background: linear-gradient(135deg, #fff7f2, #ffe7d8);
  border: 1.5px solid rgba(250, 115, 5, 0.35);
  box-shadow: 0 6px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease;
}

.home-btn:hover {
  transform: scale(1.08);
  box-shadow: 0 12px 24px rgba(250, 115, 5, 0.18);
  border-color: #fa7305;
  background: linear-gradient(135deg, #fff3eb, #ffd9bf);
}

.home-btn:active {
  transform: scale(1.03);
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
  .page-title {
    font-size: 1.7rem;
  }

  .glass-card {
    border-radius: 18px;
  }

  .summary-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .summary-select {
    width: 100%;
  }

  .cancer-stats-row {
    flex-direction: column;
  }

  .home-card {
    padding: 28px 18px 22px;
    border-radius: 18px;
  }

  .home-btn {
    width: 100%;
    min-width: unset;
  }

  .custom-slider {
    height: 62px;
  }

  .thumb-value-label {
    font-size: 10px;
    min-width: 40px;
  }
}
</style>