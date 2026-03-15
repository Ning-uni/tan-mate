<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { MONTH_NAMES } from '../constants.js'
import { API } from '../config/api.js'
import Breadcrumb from '../components/Breadcrumb.vue'

const router = useRouter()
const route = useRoute()

const selectedCity = ref(route.query.city || '')
const selectedSkinTone = ref(route.query.skinTone || '')
const selectedYear = ref(route.query.year || '')

const loading = ref(false)
const error = ref('')
const uvTrend = ref([])
const cancerSummary = ref(null)


async function fetchTrendData() {
  if (!selectedCity.value || !selectedYear.value) return
  loading.value = true
  error.value = ''
  try {
    const res = await axios.get(API.TREND_STAT, {
      params: { city_name: selectedCity.value, year: selectedYear.value }
    })
    const raw = res.data
    const body = typeof raw.body === 'string' ? JSON.parse(raw.body) : (raw.body ?? raw)
    uvTrend.value = body.uv_trend ?? []
    cancerSummary.value = body.cancer_data_available ? body.cancer_summary : null
  } catch (err) {
    console.error('trend-stat error:', err)
    error.value = 'Failed to load trend data.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTrendData()
})

// --- Month range filter ---
const rangeStart = ref(1)
const rangeEnd = ref(12)

const filteredTrend = computed(() =>
  uvTrend.value.filter(d => d.month >= rangeStart.value && d.month <= rangeEnd.value)
)

const rangeLabel = computed(() =>
  `${MONTH_NAMES[rangeStart.value - 1]} – ${MONTH_NAMES[rangeEnd.value - 1]}`
)

function onStartChange(e) {
  const val = Number(e.target.value)
  rangeStart.value = Math.min(val, rangeEnd.value)
}

function onEndChange(e) {
  const val = Number(e.target.value)
  rangeEnd.value = Math.max(val, rangeStart.value)
}

// --- Bar chart ---
const VB_W = 320
const VB_H = 160
const PAD = { left: 32, right: 12, top: 12, bottom: 28 }
const PLOT_W = VB_W - PAD.left - PAD.right
const PLOT_H = VB_H - PAD.top - PAD.bottom

const maxUV = computed(() => Math.max(...filteredTrend.value.map(d => d.uv), 1))

const bars = computed(() => {
  if (!filteredTrend.value.length) return []
  const count = filteredTrend.value.length
  const barW = PLOT_W / count * 0.7
  const gap = PLOT_W / count
  return filteredTrend.value.map((d, i) => {
    const barH = (d.uv / maxUV.value) * PLOT_H
    return {
      x: PAD.left + i * gap + (gap - barW) / 2,
      y: PAD.top + PLOT_H - barH,
      w: barW,
      h: barH,
      uv: d.uv,
      label: MONTH_NAMES[d.month - 1],
      labelX: PAD.left + i * gap + gap / 2,
    }
  })
})

const yTicks = computed(() => {
  const max = maxUV.value
  return [0, Math.round(max / 2 * 10) / 10, Math.round(max * 10) / 10].map(v => ({
    label: v,
    y: PAD.top + PLOT_H - (v / max) * PLOT_H,
  }))
})

const uvColor = (uv) => {
  if (uv < 1.0) return '#FFE500'  // Low
  if (uv < 1.5) return '#FFC200'  // Moderate
  if (uv < 2.0) return '#FF8C00'  // High
  if (uv < 2.5) return '#FF4500'  // Very High
  return '#E53935'                // Extreme
}

const goToPrevention = () => {
  router.push({ path: '/prevention' })
}

// --- Donut chart ---
const DONUT_R = 50
const donutCircumference = 2 * Math.PI * DONUT_R

const deathsArc = computed(() => {
  if (!cancerSummary.value) return 0
  const ratio = parseInt(cancerSummary.value.total_deaths) / parseInt(cancerSummary.value.total_incidents)
  return ratio * donutCircumference
})
</script>

<template>
  <div class="page">
    <Breadcrumb :crumbs="[{ label: 'Awareness', path: '/skin-chart' }, { label: 'Result', current: true }]" />

    <h1 class="page-title">UV Trend Result</h1>

    <div class="card summary-card">
      <div class="summary-row">
        <span class="summary-label">Skin Tone:</span>
        <span class="summary-value">{{ selectedSkinTone }}</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">City:</span>
        <span class="summary-value">{{ selectedCity }}</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">Year:</span>
        <span class="summary-value">{{ selectedYear }}</span>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Monthly UV Index</div>

      <div v-if="loading" class="chart-state">Loading data…</div>
      <div v-else-if="error" class="chart-state error">{{ error }}</div>
      <div v-else-if="!uvTrend.length" class="chart-state">No data available</div>

      <svg v-else :viewBox="`0 0 ${VB_W} ${VB_H}`" class="trend-svg">
        <g v-for="tick in yTicks" :key="tick.label">
          <line :x1="PAD.left" :y1="tick.y" :x2="PAD.left + PLOT_W" :y2="tick.y"
            stroke="var(--color-border)" stroke-width="0.5" stroke-dasharray="3,2" />
          <text :x="PAD.left - 4" :y="tick.y + 3" class="tick-label" text-anchor="end">
            {{ tick.label }}
          </text>
        </g>

        <rect
          v-for="bar in bars"
          :key="bar.label"
          :x="bar.x" :y="bar.y" :width="bar.w" :height="bar.h"
          :fill="uvColor(bar.uv)"
          rx="2"
        />

        <text
          v-for="bar in bars"
          :key="'lbl-' + bar.label"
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
        <div class="dual-slider">
          <div
            class="slider-track-fill"
            :style="{
              left: ((rangeStart - 1) / 11 * 100) + '%',
              right: ((12 - rangeEnd) / 11 * 100) + '%'
            }"
          />
          <input type="range" min="1" max="12" :value="rangeStart" @input="onStartChange" class="slider slider-start" />
          <input type="range" min="1" max="12" :value="rangeEnd" @input="onEndChange" class="slider slider-end" />
        </div>
        <div class="range-months">
          <span>{{ MONTH_NAMES[rangeStart - 1] }}</span>
          <span>{{ MONTH_NAMES[rangeEnd - 1] }}</span>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Cancer Statistics</div>
      <div v-if="!cancerSummary" class="chart-state">
        No cancer data available for this city / year.
      </div>
      <div v-else class="cancer-combo">
        <svg viewBox="0 0 140 140" class="donut-svg">
          <!-- survival ring -->
          <circle cx="70" cy="70" r="50" fill="none" stroke="#FFE5CC" stroke-width="18" />
          <!-- deaths arc -->
          <circle
            cx="70" cy="70" r="50" fill="none"
            stroke="#E53935" stroke-width="18"
            :stroke-dasharray="`${deathsArc} ${donutCircumference}`"
            transform="rotate(-90 70 70)"
          />
          <text x="70" y="64" text-anchor="middle" class="donut-rate">{{ cancerSummary.mortality_rate }}%</text>
          <text x="70" y="78" text-anchor="middle" class="donut-sub">Mortality Rate</text>
        </svg>

        <div class="donut-legend">
          <div class="legend-item">
            <span class="legend-dot" style="background:#FFE5CC"></span>
            <span class="legend-label">Survived</span>
          </div>
          <div class="legend-item">
            <span class="legend-dot" style="background:#E53935"></span>
            <span class="legend-label">Deaths</span>
          </div>
        </div>

        <div class="cancer-stats-row">
          <div class="cancer-stat">
            <div class="cstat-value">{{ parseInt(cancerSummary.total_incidents).toLocaleString() }}</div>
            <div class="cstat-label">Total Incidents</div>
          </div>
          <div class="cancer-stat">
            <div class="cstat-value cstat-red">{{ parseInt(cancerSummary.total_deaths).toLocaleString() }}</div>
            <div class="cstat-label">Total Deaths</div>
          </div>
        </div>

        <div class="cancer-type">
          <span class="type-label">Most Common Type</span>
          <span class="type-value">{{ cancerSummary.highest_type }}</span>
        </div>
      </div>
    </div>

    <div class="card facts-card">
      <p class="facts-intro">All skin tones can be damaged by UV exposure.</p>
      <ul class="facts-list">
        <li>Australia has one of the highest skin cancer rates globally.</li>
        <li>Skin cancer kills more people than transport accidents in Australia.</li>
        <li>95–99% of skin cancers are caused by exposure to UV radiation.</li>
      </ul>
    </div>

    <button class="btn btn-outline" @click="goToPrevention">
      See Prevention Plan
    </button>
  </div>
</template>

<style scoped>
.card-title { text-align: center; margin-bottom: 8px; }

.summary-card {
  padding: 16px;
  margin-bottom: 16px;
}
.summary-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 15px;
}
.summary-label { font-weight: 700; color: var(--color-text); }
.summary-value { color: var(--color-heading); text-transform: capitalize; }

.chart-state {
  font-size: 13px;
  color: var(--color-text-muted);
  text-align: center;
  padding: 24px 0;
}
.chart-state.error { color: var(--color-danger); }
.trend-svg { width: 100%; display: block; margin-top: 4px; }
.tick-label { font-size: 7px; fill: var(--color-text-muted); }

.cancer-combo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}
.donut-svg {
  width: 160px;
  height: 160px;
}
.donut-rate {
  font-size: 20px;
  font-weight: 800;
  fill: #E53935;
}
.donut-sub {
  font-size: 8px;
  fill: var(--color-text-muted);
}
.donut-legend {
  display: flex;
  gap: 16px;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--color-text-muted);
}
.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1px solid var(--color-border);
}
.cancer-stats-row {
  display: flex;
  gap: 12px;
  width: 100%;
}
.cancer-stat {
  flex: 1;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 12px;
  text-align: center;
}
.cstat-value {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-heading);
}
.cstat-red { color: #E53935; }
.cstat-label {
  font-size: 11px;
  color: var(--color-text-muted);
  margin-top: 4px;
}
.cancer-type {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 8px;
  border-top: 1px solid var(--color-border);
  width: 100%;
}
.type-label {
  font-size: 11px;
  color: var(--color-text-muted);
}
.type-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.facts-card { padding: 18px 16px; margin-bottom: 18px; }
.facts-intro {
  text-align: center;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 16px;
  font-style: italic;
  color: var(--color-text);
}
.facts-list { padding-left: 20px; margin: 0; }
.facts-list li {
  font-size: 14px;
  line-height: 1.7;
  color: var(--color-text);
  margin-bottom: 10px;
}
.result-btn {
  display: block;
  width: 180px;
  margin: 8px auto 0;
}

.range-filter {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}

.range-label {
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-heading);
  margin-bottom: 16px;
}

.dual-slider {
  position: relative;
  height: 20px;
  margin: 0 8px;
}

.dual-slider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--color-border);
  border-radius: 2px;
  transform: translateY(-50%);
}

.slider-track-fill {
  position: absolute;
  top: 50%;
  height: 4px;
  background: var(--color-primary, #fa7305);
  border-radius: 2px;
  transform: translateY(-50%);
  pointer-events: none;
}

.slider {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  appearance: none;
  background: transparent;
  pointer-events: none;
  cursor: pointer;
}

.slider::-webkit-slider-thumb {
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-primary, #fa7305);
  border: 2px solid #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
  pointer-events: all;
  cursor: pointer;
}

.slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-primary, #fa7305);
  border: 2px solid #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
  pointer-events: all;
  cursor: pointer;
}

.slider-end { z-index: 2; }
.slider-start { z-index: 1; }

.range-months {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text);
  padding: 0 2px;
}
</style>
