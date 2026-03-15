<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { API } from '../config/api.js'
import Breadcrumb from '../components/Breadcrumb.vue'

const router = useRouter()

const selectedSkinTone = ref('')
const selectedCity = ref('')
const selectedYear = ref('')
const dropdownLoading = ref(false)

const skinTones = ['Light', 'Fair', 'Medium', 'Olive', 'Dark', 'Very Dark']
const cities = ref([])
const years = ref([])

async function initDropdowns() {
  dropdownLoading.value = true
  try {
    const response = await axios.get(API.CITY_YEAR_DROPDOWNS)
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
    <div class="bg-overlay"></div>
    <div class="floating floating-1"></div>
    <div class="floating floating-2"></div>

    <Breadcrumb :crumbs="[{ label: 'Awareness', current: true }]" />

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
          :class="{ active: selectedSkinTone === tone }"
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
    radial-gradient(circle at 18% 20%, rgba(250, 115, 5, 0.14), transparent 28%),
    radial-gradient(circle at 85% 25%, rgba(255, 170, 120, 0.14), transparent 30%),
    radial-gradient(circle at 50% 75%, rgba(255, 210, 180, 0.12), transparent 32%);
  animation: pulseBg 8s ease-in-out infinite alternate;
  pointer-events: none;
}

.floating {
  position: absolute;
  border-radius: 999px;
  filter: blur(10px);
  opacity: 0.25;
  pointer-events: none;
}

.floating-1 {
  width: 180px;
  height: 180px;
  top: 120px;
  left: 5%;
  background: rgba(255, 176, 128, 0.45);
  animation: floatMove 7s ease-in-out infinite;
}

.floating-2 {
  width: 220px;
  height: 220px;
  right: 6%;
  bottom: 140px;
  background: rgba(250, 115, 5, 0.18);
  animation: floatMove 9s ease-in-out infinite 1.5s;
}

.page-title {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 2.1rem;
  line-height: 1.2;
  font-weight: 800;
  color: #6c3000;
  margin: 8px 0 22px;
  text-shadow: 0 2px 10px rgba(255, 255, 255, 0.55);
}

.chart-card,
.step-card {
  position: relative;
  z-index: 1;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(250, 115, 5, 0.22);
  border-radius: 22px;
  box-shadow:
    0 10px 28px rgba(124, 77, 36, 0.1),
    0 4px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}

.chart-card:hover,
.step-card:hover {
  transform: translateY(-4px);
  box-shadow:
    0 16px 36px rgba(124, 77, 36, 0.14),
    0 6px 18px rgba(250, 115, 5, 0.12);
  border-color: rgba(250, 115, 5, 0.35);
}

.chart-card {
  padding: 18px 14px;
  margin-bottom: 26px;
}

.chart-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 4px;
}

.chart-table th {
  font-size: 13px;
  font-weight: 800;
  color: #5a2a0b;
  text-align: center;
  padding: 8px 4px;
}

.chart-label,
.chart-cell {
  text-align: center;
  vertical-align: middle;
  padding: 12px 10px;
  font-size: 12px;
  line-height: 1.35;
  color: #23150e;
  font-weight: 700;
  border-radius: 8px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.low {
  background: linear-gradient(135deg, #74ff43, #57ea33);
}

.moderate {
  background: linear-gradient(135deg, #d4f80f, #c0e60a);
}

.high {
  background: linear-gradient(135deg, #ffa726, #f28c00);
}

.very-high {
  background: linear-gradient(135deg, #ff2a1a, #f10f00);
  color: #fff;
}

.extreme {
  background: linear-gradient(135deg, #c44bff, #a92ff2);
  color: #fff;
}

.risk-low {
  background: linear-gradient(135deg, #7cff42, #62ec32);
}

.risk-medium {
  background: linear-gradient(135deg, #ffa31a, #ef8e00);
}

.risk-high {
  background: linear-gradient(135deg, #ff1b0a, #f21202);
  color: #fff;
}

.sunscreen-optional {
  background: linear-gradient(135deg, #72ff48, #58eb35);
}

.sunscreen-required {
  background: linear-gradient(135deg, #ff1d0d, #f21405);
  color: #fff;
}

.section-title {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 2.4rem;
  line-height: 1.2;
  font-weight: 900;
  color: #6c3000;
  margin: 10px 0 22px;
  text-shadow: 0 2px 10px rgba(255, 255, 255, 0.45);
}

.step-card {
  padding: 22px 18px;
  margin-bottom: 18px;
}

.step-title {
  text-align: center;
  font-size: 14px;
  font-weight: 700;
  color: #b86b39;
  text-decoration: underline;
  margin-bottom: 18px;
}

.skin-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 18px;
  max-width: 360px;
  margin: 0 auto;
}

.skin-option {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #8b4f28;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(255, 250, 247, 0.75);
  border: 1px solid rgba(232, 161, 116, 0.22);
  transition:
    transform 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
  cursor: pointer;
}

.skin-option:hover {
  transform: translateY(-2px) scale(1.02);
  background: rgba(255, 243, 236, 0.95);
  border-color: rgba(250, 115, 5, 0.35);
  box-shadow: 0 8px 18px rgba(250, 115, 5, 0.08);
}

.skin-option.active {
  background: linear-gradient(135deg, #fff0e6, #ffe2cf);
  border-color: #fa7305;
  box-shadow: 0 8px 18px rgba(250, 115, 5, 0.12);
}

.skin-option input[type='radio'] {
  accent-color: #fa7305;
  transform: scale(1.08);
}

.form-select {
  width: 100%;
  padding: 14px 16px;
  border: 1.5px solid rgba(231, 161, 116, 0.7);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.92);
  color: #4d2c17;
  font-size: 14px;
  outline: none;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.2s ease;
}

.form-select:hover {
  transform: translateY(-1px);
}

.form-select:focus {
  border-color: #fa7305;
  box-shadow: 0 0 0 4px rgba(250, 115, 5, 0.12);
}

.result-btn {
  position: relative;
  z-index: 1;
  display: block;
  width: 180px;
  margin: 16px auto 0;
  padding: 13px 18px;
  border-radius: 14px;
  font-weight: 800;
  color: #6c3000;
  background: linear-gradient(135deg, #fff5ef, #ffe3d2);
  border: 1.5px solid rgba(250, 115, 5, 0.3);
  box-shadow: 0 6px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease;
}

.result-btn:hover:not(:disabled) {
  transform: scale(1.08);
  background: linear-gradient(135deg, #fff1e8, #ffd9c2);
  border-color: #fa7305;
  box-shadow: 0 14px 26px rgba(250, 115, 5, 0.16);
}

.result-btn:active:not(:disabled) {
  transform: scale(1.03);
}

.result-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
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
    opacity: 0.85;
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

  .section-title {
    font-size: 1.9rem;
  }

  .chart-card,
  .step-card {
    border-radius: 18px;
  }

  .chart-label,
  .chart-cell {
    font-size: 11px;
    padding: 10px 8px;
  }

  .skin-grid {
    grid-template-columns: 1fr;
    max-width: 100%;
  }

  .result-btn {
    width: 100%;
  }
}
</style>