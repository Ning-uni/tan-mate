<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

const selectedSkinTone = ref('')
const selectedCity = ref('')
const selectedYear = ref('')
const dropdownLoading = ref(false)

const skinTones = ['Light', 'Fair', 'Medium', 'Olive', 'Dark', 'Very Dark']
const cities = ref([])
const years = ref([])

const CLOUDFRONT_URL = 'https://d3iem3sufxw3fg.cloudfront.net/city_year_dropdowns.json'

async function initDropdowns() {
  dropdownLoading.value = true
  try {
    const response = await axios.get(CLOUDFRONT_URL)
    const data = response.data.city_year_dropdowns
    cities.value = data.cities
    years.value = data.years
    if (cities.value.length > 0) selectedCity.value = cities.value[0].value
    if (years.value.length > 0) selectedYear.value = years.value[0]
  } catch (err) {
    console.error('Failed to load dropdowns:', err)
  } finally {
    dropdownLoading.value = false
  }
}

onMounted(() => {
  initDropdowns()
})

const showResult = () => {
  router.push({
    path: '/awareness-result',
    query: {
      skinTone: selectedSkinTone.value,
      city: selectedCity.value,
      year: selectedYear.value,
    },
  })
}
</script>

<template>
  <div class="page awareness-page">
    <div class="breadcrumb">
      <span class="breadcrumb-home" @click="router.push('/')">⌂</span>
      <span class="breadcrumb-sep">›</span>
      <span class="breadcrumb-current">Awareness</span>
    </div>

    <h1 class="page-title">Skin Chart</h1>

    <div class="card chart-card">
      <table class="chart-table">
        <thead>
          <tr>
            <th>UV Index</th>
            <th>Skin Cancer Risk</th>
            <th>Sun Screen</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="chart-label low">Low (1, 2)</td>
            <td class="chart-cell risk-low">Low risk of<br />skin cancer</td>
            <td class="chart-cell sunscreen-optional">Optional</td>
          </tr>
          <tr>
            <td class="chart-label moderate">Moderate (3, 4, 5)</td>
            <td class="chart-cell risk-medium">High risk of<br />skin cancer</td>
            <td class="chart-cell sunscreen-required" rowspan="4">Required</td>
          </tr>
          <tr>
            <td class="chart-label high">High (6, 7)</td>
            <td class="chart-cell risk-high" rowspan="3">At risk of skin cancer</td>
          </tr>
          <tr>
            <td class="chart-label very-high">Very High (8, 9, 10)</td>
          </tr>
          <tr>
            <td class="chart-label extreme">Extreme (&gt; 11)</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2 class="section-title">How UV Affects Your Skin?</h2>

    <div class="card step-card">
      <p class="step-title">Step 1: Select your skin tone</p>
      <div class="skin-grid">
        <label
          v-for="tone in skinTones"
          :key="tone"
          class="skin-option"
        >
          <input
            v-model="selectedSkinTone"
            type="radio"
            name="skinTone"
            :value="tone"
          />
          <span>{{ tone }}</span>
        </label>
      </div>
    </div>

    <div class="card step-card">
      <p class="step-title">Step 2: Select your city</p>
      <select v-model="selectedCity" class="form-select" :disabled="dropdownLoading">
        <option disabled value="">{{ dropdownLoading ? 'Loading…' : 'Select your city' }}</option>
        <option
          v-for="city in cities"
          :key="city.value"
          :value="city.value"
        >
          {{ city.label }}
        </option>
      </select>
    </div>

    <div class="card step-card">
      <p class="step-title">Step 3: Select a year</p>
      <select v-model="selectedYear" class="form-select">
        <option disabled value="">Select a year</option>
        <option
          v-for="year in years"
          :key="year"
          :value="year"
        >
          {{ year }}
        </option>
      </select>
    </div>

    <button
      class="btn btn-outline result-btn"
      :disabled="!selectedSkinTone || !selectedCity || !selectedYear"
      @click="showResult"
    >
      Show Result
    </button>
  </div>
</template>

<style scoped>
.awareness-page {
  padding-bottom: 28px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  font-size: 12px;
  color: #7a4a2a;
}

.breadcrumb-home {
  font-size: 14px;
  cursor: pointer;
}

.breadcrumb-current {
  font-weight: 600;
  text-decoration: underline;
}

.chart-card {
  padding: 18px 14px;
  margin-bottom: 22px;
}

.chart-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 4px;
}

.chart-table th {
  font-size: 12px;
  font-weight: 700;
  color: #4d2c17;
  text-align: center;
  padding: 6px 4px;
}

.chart-label,
.chart-cell {
  min-height: 42px;
  text-align: center;
  vertical-align: middle;
  padding: 8px 6px;
  font-size: 11px;
  line-height: 1.3;
  color: #2c1a10;
  font-weight: 600;
  border-radius: 4px;
}

.low {
  background: #59ff4f;
}

.moderate {
  background: #c9f539;
}

.high {
  background: #ff9800;
}

.very-high {
  background: #ff1a1a;
  color: #111;
}

.extreme {
  background: #d43cff;
  color: #111;
}

.risk-low {
  background: #78ff45;
}

.risk-medium {
  background: #ff9800;
}

.risk-high {
  background: #ff1a1a;
}

.risk-very-high {
  background: #ff1a1a;
}

.risk-extreme {
  background: #ff1a1a;
}

.sunscreen-optional {
  background: #66ff4d;
}

.sunscreen-required {
  background: #ff1a1a;
}

.section-title {
  text-align: center;
  font-size: 32px;
  line-height: 1.2;
  font-weight: 800;
  color: var(--color-heading);
  margin: 0 0 20px;
}

.step-card {
  padding: 18px 16px;
  margin-bottom: 18px;
}

.step-title {
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: #b86b39;
  text-decoration: underline;
  margin-bottom: 16px;
}

.skin-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 24px;
  max-width: 280px;
  margin: 0 auto;
}

.skin-option {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--color-text-muted);
}

.form-select {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #e7a174;
  border-radius: 10px;
  background: #fff;
  color: #4d2c17;
  font-size: 14px;
  outline: none;
}

.form-select:focus {
  border-color: #fa7305;
}

.result-btn {
  display: block;
  width: 160px;
  margin: 10px auto 0;
}

.result-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>