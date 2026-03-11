<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()

const facts = [
  {
    emoji: '☀️',
    title: 'UV is invisible but dangerous',
    body: 'UV radiation cannot be seen or felt, yet it penetrates clouds and causes DNA damage in skin cells that leads to cancer over time.',
  },
  {
    emoji: '🔢',
    title: '1 in 3 cancers is skin cancer',
    body: 'Skin cancer is the most commonly diagnosed cancer worldwide. Over 90% of cases are linked to UV radiation exposure.',
  },
  {
    emoji: '🧴',
    title: 'SPF 50+ blocks ~98% of UV',
    body: 'Applying SPF 50+ sunscreen correctly every 2 hours is one of the most effective ways to protect against UV-induced skin cancer.',
  },
  {
    emoji: '🕐',
    title: 'Peak UV is 10am–4pm',
    body: 'UV radiation is strongest mid-morning to mid-afternoon. Seeking shade during these hours significantly reduces your daily UV dose.',
  },
  {
    emoji: '👁️',
    title: 'UV damages eyes too',
    body: 'Prolonged UV exposure can cause cataracts and macular degeneration. Wearing UV-blocking sunglasses is essential outdoors.',
  },
  {
    emoji: '📊',
    title: 'Early detection saves lives',
    body: "When detected early, the 5-year survival rate for melanoma is over 98%. Check your skin regularly for new or changing moles.",
  },
]
</script>

<template>
  <div class="page">
    <div class="breadcrumb">
      <span class="crumb-link" @click="router.push('/')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </span>
      <span class="sep">›</span>
      <span class="current">Skin Cancer Awareness</span>
    </div>

    <h1 class="page-title">Skin Cancer Awareness</h1>

    <div v-for="fact in facts" :key="fact.title" class="card fact-card">
      <div class="fact-emoji">{{ fact.emoji }}</div>
      <div class="fact-content">
        <h3 class="fact-title">{{ fact.title }}</h3>
        <p class="fact-body">{{ fact.body }}</p>
      </div>
    </div>

    <div class="share-section">
      <p class="share-prompt">Share this information with friends and family!</p>
      <button
        class="btn btn-primary"
        @click="navigator.share?.({ title: 'TanMate – Skin Cancer Awareness', url: window.location.href }) || alert('Share link copied!')"
      >
        Share Awareness
      </button>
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

.fact-card {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 16px 18px;
}

.fact-emoji {
  font-size: 28px;
  flex-shrink: 0;
  line-height: 1;
  margin-top: 2px;
}

.fact-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
}

.fact-body {
  font-size: 13px;
  color: var(--color-text-muted);
  line-height: 1.6;
}

.share-section {
  text-align: center;
  padding: 8px 0;
}

.share-prompt {
  font-size: 13px;
  color: var(--color-text-muted);
  margin-bottom: 12px;
}
</style>
