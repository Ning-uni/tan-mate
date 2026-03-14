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
      <button class="btn btn-outline" @click="router.push('/uv-search')">
        Check My UV Index
      </button>
    </div>

    <!-- Flow 2 Card -->
    <div class="card home-card">
      <div class="home-card-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 10V14C4 14.6 4.4 15 5 15H7L11 19V5L7 9H5C4.4 9 4 9.4 4 10Z" fill="#C86200" />
          <path d="M15 9C16.2 9.8 17 11.2 17 12.5C17 13.8 16.2 15.2 15 16" stroke="#C86200" stroke-width="2" stroke-linecap="round" />
          <path d="M17 6.5C19 8 20 10.1 20 12.5C20 14.9 19 17 17 18.5" stroke="#C86200" stroke-width="2" stroke-linecap="round" />
        </svg>
      </div>
      <p class="home-card-text">
        Learn how UV affects different skin tones.<br />
        Tap the button to check your skin risk by skin tone, location, and year.
      </p>
      <button class="btn btn-outline" @click="router.push('/skin-chart')">
        Check Your Skin Risk
      </button>
    </div>
  </div>
</template>

<style scoped>
.home-page {}

.home-card {
  text-align: center;
  padding: 28px 20px 20px;
  margin-bottom: 18px;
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