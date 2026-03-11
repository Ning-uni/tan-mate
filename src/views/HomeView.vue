<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="page home-page">
    <h1 class="page-title">Welcome to TanMate</h1>

    <!-- UV Index Card -->
    <div class="card home-card">
      <div class="home-card-icon">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="24" cy="24" r="9" fill="#FA7305" />
          <line x1="24" y1="4" x2="24" y2="10" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
          <line x1="24" y1="38" x2="24" y2="44" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
          <line x1="4" y1="24" x2="10" y2="24" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
          <line x1="38" y1="24" x2="44" y2="24" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
          <line x1="9.37" y1="9.37" x2="13.61" y2="13.61" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
          <line x1="34.39" y1="34.39" x2="38.63" y2="38.63" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
          <line x1="9.37" y1="38.63" x2="13.61" y2="34.39" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
          <line x1="34.39" y1="13.61" x2="38.63" y2="9.37" stroke="#FA7305" stroke-width="2.5" stroke-linecap="round" />
        </svg>
      </div>
      <p class="home-card-text">
        Protect your skin from harmful UV radiation.<br />
        Tap the button to check the UV level at your current location.
      </p>
      <button class="btn btn-outline" @click="router.push('/uv-search')">Check My UV Index</button>
    </div>

  </div>
</template>

<style scoped>
.home-page {}

.home-card {
  text-align: center;
  padding: 28px 20px 20px;
}

.home-card-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.home-card-text {
  font-size: 14px;
  color: var(--color-text-muted);
  line-height: 1.6;
  margin-bottom: 20px;
}
</style>
