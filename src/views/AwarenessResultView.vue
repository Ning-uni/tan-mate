<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const HEAT_TREND_API = 'https://1dmsdrfft0.execute-api.ap-southeast-2.amazonaws.com/dev/heat-trend'

const cityOptions = ['Melbourne', 'Sydney', 'Brisbane', 'Perth', 'Adelaide', 'Hobart']

const routeSkinToneMap = {
  Light: 'Light',
  Fair: 'Fair',
  Medium: 'Medium',
  Olive: 'Olive',
  Dark: 'Dark',
  'Very Dark': 'Very Dark',
}

const selectedCity = ref('Melbourne')
const selectedSkinTone = ref('Medium')
const filterMonth = ref(12)
const filterDay = ref(18)
const filterHour = ref(10)

const trendLoading = ref(false)
const trendError = ref('')
const trendRecords = ref([])

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const pad = (n) => String(n).padStart(2, '0')

const skinRiskModifier = {
  Light: 2,
  Fair: 1,
  Medium: 0,
  Olive: -1,
  Dark: -2,
  'Very Dark': -3,
}

function hydrateFromRoute() {
  const routeSkinTone = route.query.skinTone
  const routeCity = route.query.city
  const routeYear = route.query.year

  if (routeSkinTone && routeSkinToneMap[routeSkinTone]) {
    selectedSkinTone.value = routeSkinToneMap[routeSkinTone]
  }

  if (routeCity && cityOptions.includes(routeCity)) {
    selectedCity.value = routeCity
  }

  if (routeYear) {
    const yearNum = Number(routeYear)
    if (!Number.isNaN(yearNum)) {
      filterMonth.value = 12
      filterDay.value = 18
      filterHour.value = 10
    }
  }
}

async function fetchHeatTrend() {
  trendLoading.value = true
  trendError.value = ''
  trendRecords.value = []

  try {
    const m = pad(filterMonth.value)
    const d = pad(filterDay.value)
    const h = pad(filterHour.value)

    const startDate = `2024-${m}-${d} ${h}:00:00`
    const endDate = `2024-${m}-${d} ${h}:30:00`

    const response = await fetch(HEAT_TREND_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startDate,
        endDate,
      }),
    })

    if (!response.ok) {
      const errorDetails = await response.text()
      throw new Error(`Server said: ${response.status} - ${errorDetails}`)
    }

    const raw = await response.json()
    console.log('RAW API RESPONSE:', raw)

    let parsed = raw

    if (raw && typeof raw.body === 'string') {
      parsed = JSON.parse(raw.body)
    } else if (raw && typeof raw.body === 'object' && raw.body !== null) {
      parsed = raw.body
    }

    console.log('PARSED DATA:', parsed)

    trendRecords.value = Array.isArray(parsed.records) ? parsed.records : []

    if (!trendRecords.value.length) {
      trendError.value = 'No records returned from API.'
    }
  } catch (error) {
    console.error('fetchHeatTrend error:', error)
    trendError.value = error.message || 'Failed to load UV trend data.'
  } finally {
    trendLoading.value = false
  }
}

onMounted(async () => {
  hydrateFromRoute()
  await fetchHeatTrend()
})

const uvValues = computed(() => trendRecords.value.map((r) => Number(r.uv_index) || 0))

const avgUV = computed(() => {
  if (!uvValues.value.length) return 0
  const sum = uvValues.value.reduce((acc, value) => acc + value, 0)
  return sum / uvValues.value.length
})

const effectiveUV = computed(() => {
  const modifier = skinRiskModifier[selectedSkinTone.value] ?? 0
  return avgUV.value + modifier
})

const personalisedAdvice = computed(() => {
  const uv = effectiveUV.value

  if (uv < 3) {
    return {
      risk: 'Low UV exposure risk',
      advice: 'Minimal protection is needed, but sunglasses are still recommended outdoors.',
      color: '#4caf50',
    }
  }

  if (uv < 6) {
    return {
      risk: 'Moderate UV exposure risk',
      advice: 'Use sunscreen, sunglasses, and basic sun protection when outside.',
      color: '#ff9800',
    }
  }

  if (uv < 8) {
    return {
      risk: 'High UV exposure risk',
      advice: 'Apply SPF 50+ sunscreen, wear a hat, and seek shade during outdoor activities.',
      color: '#f57c00',
    }
  }

  if (uv < 11) {
    return {
      risk: 'Very high UV exposure risk',
      advice: 'Use full sun protection and avoid staying outside too long during peak UV time.',
      color: '#f44336',
    }
  }

  return {
    risk: 'Extreme UV exposure risk',
    advice: 'Avoid direct sun exposure during peak hours and use maximum sun protection.',
    color: '#9c27b0',
  }
})

const VB_W = 320
const VB_H = 180
const PAD = { left: 32, right: 16, top: 16, bottom: 32 }
const PLOT_W = VB_W - PAD.left - PAD.right
const PLOT_H = VB_H - PAD.top - PAD.bottom

const maxUV = computed(() => Math.max(...uvValues.value, 1))

const points = computed(() => {
  const records = trendRecords.value
  if (!records.length) return []

  return records.map((r, i) => {
    const uv = Number(r.uv_index) || 0
    const x = PAD.left + (i / Math.max(records.length - 1, 1)) * PLOT_W
    const y = PAD.top + PLOT_H - (uv / maxUV.value) * PLOT_H

    return {
      x,
      y,
      uv,
      time: (r.date_time || '').slice(11, 16),
    }
  })
})

const polylinePoints = computed(() => points.value.map((p) => `${p.x},${p.y}`).join(' '))

const yTicks = computed(() => {
  const max = maxUV.value
  return [0, Math.round(max / 2), Math.round(max)].map((v) => ({
    label: v,
    y: PAD.top + PLOT_H - (v / max) * PLOT_H,
  }))
})

const xLabels = computed(() => {
  const pts = points.value
  if (!pts.length) return []

  const middleIndex = Math.floor((pts.length - 1) / 2)

  return [
    { x: pts[0].x, label: pts[0].time, anchor: 'start' },
    { x: pts[middleIndex].x, label: pts[middleIndex].time, anchor: 'middle' },
    { x: pts[pts.length - 1].x, label: pts[pts.length - 1].time, anchor: 'end' },
  ]
})

const goToPrevention = () => {
  router.push({
    path: '/prevention',
    query: {
      city: selectedCity.value,
      skinTone: selectedSkinTone.value,
      avgUV: avgUV.value.toFixed(2),
      effectiveUV: effectiveUV.value.toFixed(2),
      risk: personalisedAdvice.value.risk,
    },
  })
}
</script>

<template>
  <div class="page">
    <div class="breadcrumb">
      <span class="crumb-link" @click="router.push('/')">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </span>
      <span class="sep">›</span>
      <span class="crumb-link" @click="router.push('/skin-chart')">Awareness</span>
      <span class="sep">›</span>
      <span class="current">Result</span>
    </div>

    <h1 class="page-title">Personal UV Result</h1>

    <div class="card summary-card">
      <div class="summary-row">
        <span class="summary-label">Skin Tone:</span>
        <span class="summary-value">{{ selectedSkinTone }}</span>
      </div>

      <div class="summary-row">
        <span class="summary-label">Location:</span>
        <span class="summary-value">{{ selectedCity }}</span>
      </div>

      <div v-if="trendLoading" class="chart-state">Loading real database data…</div>
      <div v-else-if="trendError" class="chart-state error">{{ trendError }}</div>
      <div v-else-if="!points.length" class="chart-state">No trend data available</div>

      <svg
        v-else
        :viewBox="`0 0 ${VB_W} ${VB_H}`"
        class="trend-svg"
        aria-label="Real UV line chart"
      >
        <g v-for="tick in yTicks" :key="tick.label">
          <line
            :x1="PAD.left"
            :y1="tick.y"
            :x2="PAD.left + PLOT_W"
            :y2="tick.y"
            stroke="var(--color-border)"
            stroke-width="0.6"
          />
          <text
            :x="PAD.left - 4"
            :y="tick.y + 3"
            class="tick-label"
            text-anchor="end"
          >
            {{ tick.label }}
          </text>
        </g>

        <line
          :x1="PAD.left"
          :y1="PAD.top"
          :x2="PAD.left"
          :y2="PAD.top + PLOT_H"
          stroke="var(--color-border)"
          stroke-width="0.8"
        />
        <line
          :x1="PAD.left"
          :y1="PAD.top + PLOT_H"
          :x2="PAD.left + PLOT_W"
          :y2="PAD.top + PLOT_H"
          stroke="var(--color-border)"
          stroke-width="0.8"
        />

        <polyline
          :points="polylinePoints"
          fill="none"
          stroke="#ef8f84"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <g v-for="label in xLabels" :key="label.label + label.x">
          <text
            :x="label.x"
            :y="PAD.top + PLOT_H + 16"
            class="tick-label"
            :text-anchor="label.anchor"
          >
            {{ label.label }}
          </text>
        </g>
      </svg>
    </div>

    <div class="card facts-card">
      <p class="facts-intro">
        All skin tones can be damaged by UV exposure.
      </p>

      <ul class="facts-list">
        <li>Australia has one of the highest skin cancer rates globally.</li>
        <li>Skin cancer kills more people than transport accidents in Australia.</li>
        <li>95–99% of skin cancers are caused by exposure to UV radiation.</li>
      </ul>
    </div>

    <button class="btn btn-outline result-btn" @click="goToPrevention">
      See Prevention Plan
    </button>
  </div>
</template>

<style scoped>
.crumb-link {
  cursor: pointer;
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
}

.current {
  text-decoration: underline;
}

.summary-card,
.facts-card {
  padding: 18px 16px;
  margin-bottom: 18px;
}

.summary-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 15px;
}

.summary-label {
  font-weight: 700;
  color: var(--color-text);
}

.summary-value {
  color: var(--color-heading);
}

.chart-state {
  font-size: 13px;
  color: var(--color-text-muted);
  text-align: center;
  padding: 24px 0;
}

.chart-state.error {
  color: var(--color-danger);
}

.trend-svg {
  width: 100%;
  display: block;
  margin-top: 8px;
}

.tick-label {
  font-size: 8px;
  fill: var(--color-text-muted);
}

.facts-intro {
  text-align: center;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 16px;
  font-style: italic;
  color: var(--color-text);
}

.facts-list {
  padding-left: 20px;
  margin: 0;
}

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
</style>