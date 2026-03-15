<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const HEAT_TREND_API = 'https://1dmsdrfft0.execute-api.ap-southeast-2.amazonaws.com/dev/heat-trend'

// form state
const selectedCity = ref('Melbourne')
const selectedSkinTone = ref('Medium')
const filterMonth = ref(12)
const filterDay = ref(18)
const filterHour = ref(10)

// API state
const trendLoading = ref(false)
const trendError = ref('')
const trendRecords = ref([])

const cityOptions = ['Melbourne', 'Sydney', 'Brisbane', 'Perth', 'Adelaide', 'Hobart']
const skinToneOptions = ['Very Fair', 'Fair', 'Medium', 'Olive', 'Brown', 'Dark']
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const pad = (n) => String(n).padStart(2, '0')

const daysInMonth = computed(() => {
  const days = new Date(2024, filterMonth.value, 0).getDate()
  return Array.from({ length: days }, (_, i) => i + 1)
})

// skin tone modifier
const skinRiskModifier = {
  'Very Fair': 2,
  'Fair': 1,
  'Medium': 0,
  'Olive': -1,
  'Brown': -2,
  'Dark': -3,
}

const selectedRangeText = computed(() => {
  return `${selectedCity.value} · ${MONTH_NAMES[filterMonth.value - 1]} ${filterDay.value}, 2024 · ${pad(filterHour.value)}:00–${pad(filterHour.value)}:30`
})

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
      body: JSON.stringify({ startDate, endDate }),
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

    trendRecords.value = Array.isArray(parsed?.records) ? parsed.records : []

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

onMounted(() => {
  fetchHeatTrend()
})

// ---------- personalised advice ----------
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

// ---------- chart ----------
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
      time: r.date_time.slice(11, 16),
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
      <span class="crumb-link" @click="router.push('/uv-search')">UV Search</span>
      <span class="sep">›</span>
      <span class="current">Personalised UV</span>
    </div>

    <h1 class="page-title">Personalised UV Index</h1>

    <div class="card">
      <div class="card-title">Personalised UV Settings</div>

      <div class="form-group">
        <label class="form-label">City</label>
        <select v-model="selectedCity" class="form-select">
          <option v-for="city in cityOptions" :key="city" :value="city">
            {{ city }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Skin Tone</label>
        <select v-model="selectedSkinTone" class="form-select">
          <option v-for="tone in skinToneOptions" :key="tone" :value="tone">
            {{ tone }}
          </option>
        </select>
      </div>

      <div class="filter-row">
        <div class="filter-item">
          <label class="form-label">Month</label>
          <select v-model.number="filterMonth" class="form-select">
            <option v-for="(name, i) in MONTH_NAMES" :key="i" :value="i + 1">
              {{ name }}
            </option>
          </select>
        </div>

        <div class="filter-item">
          <label class="form-label">Day</label>
          <select v-model.number="filterDay" class="form-select">
            <option v-for="d in daysInMonth" :key="d" :value="d">
              {{ d }}
            </option>
          </select>
        </div>

        <div class="filter-item">
          <label class="form-label">Hour</label>
          <select v-model.number="filterHour" class="form-select">
            <option v-for="h in 24" :key="h - 1" :value="h - 1">
              {{ pad(h - 1) }}:00
            </option>
          </select>
        </div>
      </div>

      <button class="btn btn-primary full-btn" @click="fetchHeatTrend">
        Load Real UV Data
      </button>

      <p class="summary-text">
        {{ selectedRangeText }}
      </p>

      <p class="privacy-note">
        We do not store your personal data.
      </p>
    </div>

    <div class="card">
      <div class="card-title">Personalised Skin Advice</div>

      <div class="risk-heading" :style="{ color: personalisedAdvice.color }">
        {{ personalisedAdvice.risk }}
      </div>

      <p class="advice-text">
        {{ personalisedAdvice.advice }}
      </p>

      <div class="info-list">
        <div class="info-item">Selected city: {{ selectedCity }}</div>
        <div class="info-item">Selected skin tone: {{ selectedSkinTone }}</div>
        <div class="info-item">Average UV from real data: {{ avgUV.toFixed(2) }}</div>
        <div class="info-item">Adjusted UV after skin tone: {{ effectiveUV.toFixed(2) }}</div>
        <div class="info-item">Data source: AWS deployed UV database</div>
        <div class="info-item">Advice is calculated using UV trend data combined with selected skin tone.</div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">UV Index Reference</div>
      <table class="uv-table">
        <thead>
          <tr>
            <th>UV Index</th>
            <th>Skin Cancer Risk</th>
            <th>Sun Screen</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="uv-cell uv-low">Low (1, 2)</td>
            <td class="risk-cell risk-low">Low risk of skin cancer</td>
            <td class="ss-cell ss-optional">Optional</td>
          </tr>
          <tr>
            <td class="uv-cell uv-moderate">Moderate (3, 4, 5)</td>
            <td class="risk-cell risk-moderate">High risk of skin cancer</td>
            <td class="ss-cell ss-required" rowspan="4">Required</td>
          </tr>
          <tr>
            <td class="uv-cell uv-high">High (6, 7)</td>
            <td class="risk-cell risk-high" rowspan="3">At risk of skin cancer</td>
          </tr>
          <tr>
            <td class="uv-cell uv-very-high">Very High (8, 9, 10)</td>
          </tr>
          <tr>
            <td class="uv-cell uv-extreme">Extreme (&gt; 11)</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <div class="card-title">Real UV Trend Chart</div>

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
          :stroke="personalisedAdvice.color"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
         />

        <circle
          v-for="pt in points"
          :key="pt.time"
          :cx="pt.x"
          :cy="pt.y"
          r="2.5"
          fill="personalisedAdvice.color"
        />

        <g v-for="label in xLabels" :key="label.label">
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

      <p class="chart-caption">
        This chart uses live records returned from your AWS backend API.
      </p>
    </div>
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

.card-title {
  text-align: center;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--color-text);
}

.form-select {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
  box-sizing: border-box;
}

.filter-row {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.filter-item {
  flex: 1;
}

.full-btn {
  width: 100%;
  margin-bottom: 12px;
}

.summary-text,
.privacy-note {
  font-size: 13px;
  color: var(--color-text-muted);
  text-align: center;
  line-height: 1.5;
}

.privacy-note {
  margin-top: 8px;
}

.risk-heading {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 12px;
  text-align: center;
}

.advice-text {
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
  color: var(--color-text);
  margin-bottom: 16px;
}

.info-list {
  margin-top: 4px;
}

.info-item {
  font-size: 13px;
  color: var(--color-text-muted);
  line-height: 1.5;
  margin-bottom: 6px;
  text-align: center;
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

.chart-caption {
  font-size: 12px;
  color: var(--color-text-muted);
  text-align: center;
  margin-top: 10px;
  line-height: 1.5;
}

.uv-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 12px;
  font-size: 13px;
}

.uv-table thead th {
  font-weight: 700;
  text-align: center;
  padding: 8px 6px;
  font-size: 13px;
}

.uv-table td {
  text-align: center;
  padding: 8px 6px;
  font-weight: 600;
  vertical-align: middle;
  border: 2px solid #f5ebe0;
}

/* UV Index column */
.uv-cell { color: #000; border-radius: 4px; }
.uv-low      { background: #4caf50; }
.uv-moderate { background: #d4e157; }
.uv-high     { background: #ff9800; }
.uv-very-high { background: #f44336; color: #fff; }
.uv-extreme  { background: #9c27b0; color: #fff; }

/* Skin Cancer Risk column */
.risk-cell { color: #fff; }
.risk-low      { background: #4caf50; color: #000; }
.risk-moderate { background: #ff9800; }
.risk-high     { background: #f44336; }

/* Sunscreen column */
.ss-cell { color: #fff; }
.ss-optional { background: #4caf50; color: #000; }
.ss-required { background: #f44336; }
</style>