<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const skinTone = route.query.skinTone || 'Medium'
const state = route.query.state || 'Victoria'
const year = route.query.year || '2024'

const resultData = computed(() => {
  const mockResults = {
    Light: {
      uvIndex: 9,
      riskLevel: 'Very High',
      skinCancerRisk: 'High risk of skin cancer',
      sunscreen: 'Required',
      advice: [
        'Use SPF 50+ sunscreen',
        'Wear a wide-brim hat',
        'Avoid direct sun between 10am and 4pm',
        'Wear sunglasses and protective clothing',
      ],
    },
    Fair: {
      uvIndex: 8,
      riskLevel: 'Very High',
      skinCancerRisk: 'High risk of skin cancer',
      sunscreen: 'Required',
      advice: [
        'Use SPF 50+ sunscreen',
        'Seek shade during peak UV hours',
        'Wear long sleeves if possible',
        'Check skin regularly for changes',
      ],
    },
    Medium: {
      uvIndex: 7,
      riskLevel: 'High',
      skinCancerRisk: 'At risk of skin cancer',
      sunscreen: 'Required',
      advice: [
        'Use sunscreen before going outside',
        'Wear sunglasses',
        'Limit long sun exposure',
        'Reapply sunscreen every 2 hours',
      ],
    },
    Olive: {
      uvIndex: 6,
      riskLevel: 'High',
      skinCancerRisk: 'Moderate risk',
      sunscreen: 'Required',
      advice: [
        'Use sunscreen daily',
        'Wear a hat outdoors',
        'Stay hydrated',
        'Avoid peak UV periods',
      ],
    },
    Dark: {
      uvIndex: 5,
      riskLevel: 'Moderate',
      skinCancerRisk: 'Lower risk but still possible',
      sunscreen: 'Recommended',
      advice: [
        'Use sunscreen for long outdoor periods',
        'Wear sunglasses',
        'Monitor skin changes',
        'Use shade when possible',
      ],
    },
    'Very Dark': {
      uvIndex: 4,
      riskLevel: 'Moderate',
      skinCancerRisk: 'Lower risk but still possible',
      sunscreen: 'Recommended',
      advice: [
        'Use sunscreen when UV is high',
        'Protect your eyes with sunglasses',
        'Do regular skin checks',
        'Stay sun safe outdoors',
      ],
    },
  }

  return mockResults[skinTone] || mockResults.Medium
})
</script>

<template>
  <div class="page result-page">
    <div class="breadcrumb">
      <span class="breadcrumb-home" @click="router.push('/')">⌂</span>
      <span class="breadcrumb-sep">›</span>
      <span class="breadcrumb-link" @click="router.push('/skin-chart')">Skin Chart</span>
      <span class="breadcrumb-sep">›</span>
      <span class="breadcrumb-current">Result</span>
    </div>

    <h1 class="page-title">Your Skin Risk Result</h1>

    <div class="card result-card">
      <h3 class="result-card-title">Your Selection</h3>
      <p><strong>Skin Tone:</strong> {{ skinTone }}</p>
      <p><strong>State:</strong> {{ state }}</p>
      <p><strong>Year:</strong> {{ year }}</p>
    </div>

    <div class="card result-card">
      <h3 class="result-card-title">Estimated UV Result</h3>
      <p><strong>UV Index:</strong> {{ resultData.uvIndex }}</p>
      <p><strong>Risk Level:</strong> {{ resultData.riskLevel }}</p>
      <p><strong>Skin Cancer Risk:</strong> {{ resultData.skinCancerRisk }}</p>
      <p><strong>Sunscreen:</strong> {{ resultData.sunscreen }}</p>
    </div>

    <div class="card result-card">
      <h3 class="result-card-title">Recommended Protection</h3>
      <ul class="advice-list">
        <li v-for="item in resultData.advice" :key="item">
          {{ item }}
        </li>
      </ul>
      <p class="mock-note">
        This result uses simulated data for prototype demonstration.
      </p>
    </div>

    <button class="btn btn-outline result-btn" @click="router.push('/skin-chart')">
      Try Again
    </button>
  </div>
</template>

<style scoped>
.result-page {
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

.breadcrumb-home,
.breadcrumb-link {
  cursor: pointer;
}

.breadcrumb-current {
  font-weight: 600;
  text-decoration: underline;
}

.result-card {
  padding: 18px 16px;
  margin-bottom: 18px;
}

.result-card-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-heading);
  margin-bottom: 10px;
}

.result-card p {
  font-size: 14px;
  color: var(--color-text-muted);
  line-height: 1.6;
  margin-bottom: 6px;
}

.advice-list {
  padding-left: 18px;
  margin: 0 0 12px;
}

.advice-list li {
  font-size: 14px;
  color: var(--color-text-muted);
  line-height: 1.7;
  margin-bottom: 4px;
}

.mock-note {
  font-size: 12px;
  color: #b86b39;
  font-style: italic;
}

.result-btn {
  display: block;
  width: 140px;
  margin: 8px auto 0;
}
</style>