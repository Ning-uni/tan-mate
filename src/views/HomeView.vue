<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="page home-page">
    <div class="bg-overlay"></div>
    <div class="floating floating-1"></div>
    <div class="floating floating-2"></div>
    <div class="floating floating-3"></div>

    <!-- Hero Banner -->
    <div class="hero">
      <div class="hero-img"></div>
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <h1 class="hero-title">Sun smart, Stay safe.</h1>
        <div class="hero-bar"></div>
      </div>
    </div>

    <h1 class="page-title">Welcome to TanMate</h1>

    <div class="cards-row">
      <!-- UV Index Card -->
      <div class="card home-card">
        <div class="home-card-icon">
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="24" cy="24" r="9" fill="#FA7305" />
            <line
              x1="24"
              y1="4"
              x2="24"
              y2="10"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="24"
              y1="38"
              x2="24"
              y2="44"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="4"
              y1="24"
              x2="10"
              y2="24"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="38"
              y1="24"
              x2="44"
              y2="24"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="9.37"
              y1="9.37"
              x2="13.61"
              y2="13.61"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="34.39"
              y1="34.39"
              x2="38.63"
              y2="38.63"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="9.37"
              y1="38.63"
              x2="13.61"
              y2="34.39"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="34.39"
              y1="13.61"
              x2="38.63"
              y2="9.37"
              stroke="#FA7305"
              stroke-width="2.5"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <p class="home-card-text">
          Protect your skin from harmful UV radiation.<br />
          Tap the button to check the UV level at your current location.
        </p>
        <button class="btn btn-outline home-btn" @click="router.push('/uv-search')">
          Check My UV Index
        </button>
      </div>

      <!-- Flow 2 Card -->
      <div class="card home-card">
        <div class="home-card-icon">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 10V14C4 14.6 4.4 15 5 15H7L11 19V5L7 9H5C4.4 9 4 9.4 4 10Z"
              fill="#C86200"
            />
            <path
              d="M15 9C16.2 9.8 17 11.2 17 12.5C17 13.8 16.2 15.2 15 16"
              stroke="#C86200"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path
              d="M17 6.5C19 8 20 10.1 20 12.5C20 14.9 19 17 17 18.5"
              stroke="#C86200"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <p class="home-card-text">
          Learn how UV affects different skin tones.<br />
          Tap the button to check skin risk by skin tone, location, and year.
        </p>
        <button class="btn btn-outline home-btn" @click="router.push('/skin-chart')">
          Check My Skin Risk
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  position: relative;
  min-height: 100vh;
  padding-top: 0;
  padding-bottom: 40px;
  background: #ffe3dd;
}

/* ---- Hero ---- */
.hero {
  position: relative;
  width: 100vw;
  margin-left: calc(50% - 50vw);
  height: 520px;
  overflow: hidden;
  margin-bottom: 36px;
}

.hero-img {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80')
    center/cover no-repeat;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to right,
    rgba(30, 14, 4, 0.55) 0%,
    rgba(0, 0, 0, 0.08) 60%,
    rgba(0, 0, 0, 0.04) 100%
  );
}

.hero-content {
  position: absolute;
  left: 14%;
  bottom: 56px;
  max-width: 420px;
  text-align: left;
  z-index: 1;
}

.hero-title {
  font-size: 3rem;
  font-weight: 900;
  color: #ffffff;
  line-height: 1.1;
  margin-bottom: 16px;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.28);
  letter-spacing: -0.5px;
  white-space: nowrap;
}

.hero-subtitle {
  font-size: 1.05rem;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  font-weight: 500;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.3);
  margin-bottom: 20px;
}

.hero-bar {
  width: 52px;
  height: 4px;
  border-radius: 999px;
  background: #ffffff;
  opacity: 0.85;
}

.bg-overlay {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 20%, rgba(250, 115, 5, 0.14), transparent 30%),
    radial-gradient(circle at 80% 25%, rgba(255, 180, 120, 0.16), transparent 28%),
    radial-gradient(circle at 50% 80%, rgba(255, 130, 80, 0.1), transparent 30%);
  animation: backgroundPulse 8s ease-in-out infinite alternate;
  pointer-events: none;
}

.floating {
  position: absolute;
  border-radius: 999px;
  filter: blur(8px);
  opacity: 0.3;
  animation: floatUpDown 7s ease-in-out infinite;
  pointer-events: none;
}

.floating-1 {
  width: 180px;
  height: 180px;
  top: 90px;
  left: 8%;
  background: rgba(255, 181, 120, 0.45);
}

.floating-2 {
  width: 240px;
  height: 240px;
  top: 320px;
  right: 8%;
  background: rgba(250, 115, 5, 0.18);
  animation-delay: 1.5s;
}

.floating-3 {
  width: 160px;
  height: 160px;
  bottom: 70px;
  left: 18%;
  background: rgba(255, 210, 170, 0.4);
  animation-delay: 3s;
}

.page-title {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 2rem;
  font-weight: 800;
  color: #6a2f00;
  margin-bottom: 26px;
  letter-spacing: 0.3px;
  text-shadow: 0 2px 10px rgba(255, 255, 255, 0.5);
}

.cards-row {
  display: flex;
  gap: 22px;
  justify-content: center;
  align-items: stretch;
  position: relative;
  z-index: 1;
}

.home-card {
  position: relative;
  z-index: 1;
  flex: 1;
  text-align: center;
  padding: 34px 24px 26px;
  max-width: 480px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(250, 115, 5, 0.22);
  box-shadow:
    0 10px 30px rgba(132, 77, 29, 0.12),
    0 4px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.35s ease,
    box-shadow 0.35s ease,
    border-color 0.35s ease;
}

.home-card:hover {
  transform: translateY(-6px);
  box-shadow:
    0 18px 40px rgba(132, 77, 29, 0.16),
    0 6px 18px rgba(250, 115, 5, 0.12);
  border-color: rgba(250, 115, 5, 0.35);
}

.home-card-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 72px;
  height: 72px;
  margin: 0 auto 18px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(255, 244, 236, 0.95), rgba(255, 230, 210, 0.95));
  box-shadow: 0 6px 18px rgba(250, 115, 5, 0.12);
}

.home-card-text {
  font-size: 15px;
  color: #9a5a2d;
  line-height: 1.7;
  margin-bottom: 22px;
}

.home-btn {
  min-width: 240px;
  padding: 13px 22px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 700;
  color: #6a2f00;
  background: linear-gradient(135deg, #fff7f2, #ffe7d8);
  border: 1.5px solid rgba(250, 115, 5, 0.35);
  box-shadow: 0 6px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease;
}

.home-btn:hover {
  transform: scale(1.08);
  box-shadow: 0 12px 24px rgba(250, 115, 5, 0.18);
  border-color: #fa7305;
  background: linear-gradient(135deg, #fff3eb, #ffd9bf);
}

.home-btn:active {
  transform: scale(1.03);
}

@keyframes floatUpDown {
  0% {
    transform: translateY(0px) translateX(0px);
  }
  50% {
    transform: translateY(-16px) translateX(10px);
  }
  100% {
    transform: translateY(10px) translateX(-8px);
  }
}

@keyframes backgroundPulse {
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
  .hero {
    height: 280px;
  }

  .hero-content {
    right: 5%;
    left: 5%;
    bottom: 32px;
    max-width: 100%;
  }

  .hero-title {
    font-size: 2rem;
  }

  .hero-subtitle {
    font-size: 0.9rem;
  }

  .cards-row {
    flex-direction: column;
  }

  .page-title {
    font-size: 1.7rem;
  }

  .home-card {
    padding: 28px 18px 22px;
    border-radius: 18px;
    max-width: 100%;
  }

  .home-btn {
    width: 100%;
    min-width: unset;
  }

  .floating-1,
  .floating-2,
  .floating-3 {
    opacity: 0.2;
  }
}
</style>
