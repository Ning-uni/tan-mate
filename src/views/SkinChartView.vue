<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const selectedSkinTone = ref('')
const selectedState = ref('')
const selectedYear = ref('')

const skinTones = ['Light', 'Fair', 'Medium', 'Dark', 'Olive', 'Very Dark']

const states = [
  'Victoria',
  'New South Wales',
  'Queensland',
  'Western Australia',
  'South Australia',
  'Tasmania',
  'Australian Capital Territory',
  'Northern Territory',
]

const years = ['2024', '2023', '2022', '2021', '2020', '2019']

const showResult = () => {
  router.push({
    path: '/awareness-result',
    query: {
      skinTone: selectedSkinTone.value,
      state: selectedState.value,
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
      <span class="breadcrumb-current">Skin Chart</span>
    </div>

    <h1 class="page-title">Skin Chart</h1>

    <!-- Risk Chart Card -->
    <div class="card chart-card">
      <div class="chart-grid">
        <div class="chart-header">UV Index</div>
        <div class="chart-header">Skin Cancer Risk</div>
        <div class="chart-header">Sun Screen</div>

        <div class="chart-label low">Low (1, 2)</div>
        <div class="chart-cell risk-low">Low risk of<br />skin cancer</div>
        <div class="chart-cell sunscreen-optional">Optional</div>

        <div class="chart-label moderate">Moderate (3, 4, 5)</div>
        <div class="chart-cell risk-medium">High risk of<br />skin cancer</div>
        <div class="chart-cell sunscreen-required">Required</div>

        <div class="chart-label high">High (6, 7)</div>
        <div class="chart-cell risk-high"></div>
        <div class="chart-cell sunscreen-required">Required</div>

        <div class="chart-label very-high">Very High (8, 9, 10)</div>
        <div class="chart-cell risk-very-high">At risk of skin cancer</div>
        <div class="chart-cell sunscreen-required">Required</div>

        <div class="chart-label extreme">Extreme (&gt; 11)</div>
        <div class="chart-cell risk-extreme"></div>
        <div class="chart-cell sunscreen-required">Required</div>
      </div>
    </div>

    <h2 class="section-title">How UV Affects Your Skin?</h2>

    <!-- Step 1 -->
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

    <!-- Step 2 -->
    <div class="card step-card">
      <p class="step-title">Step 2: Select your state</p>
      <select v-model="selectedState" class="form-select">
        <option disabled value="">Select your state</option>
        <option
          v-for="state in states"
          :key="state"
          :value="state"
        >
          {{ state }}
        </option>
      </select>
    </div>

    <!-- Step 3 -->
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
      :disabled="!selectedSkinTone || !selectedState || !selectedYear"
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

.chart-grid {
  display: grid;
  grid-template-columns: 1.2fr 1.5fr 1fr;
  gap: 6px;
  align-items: stretch;
}

.chart-header {
  font-size: 12px;
  font-weight: 700;
  color: #4d2c17;
  text-align: center;
  padding: 6px 4px;
}

.chart-label,
.chart-cell {
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 6px;
  font-size: 11px;
  line-height: 1.3;
  color: #2c1a10;
  font-weight: 600;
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