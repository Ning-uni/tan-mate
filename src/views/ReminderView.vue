<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store.js'

const router = useRouter()

const firstTime = ref('10:00')
const durationHours = ref(1)
const durationMinutes = ref(30)

function setReminder() {
  const now = new Date()
  const h = String(durationHours.value).padStart(2, '0')
  const m = String(durationMinutes.value).padStart(2, '0')
  store.reminder = {
    time: firstTime.value,
    duration: `${h}:${m}`,
    date: now,
  }
  router.push('/reminder-confirm')
}
</script>

<template>
  <div class="page">
    <!-- Breadcrumb -->
    <div class="breadcrumb">
      <span class="crumb-link" @click="router.push('/')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </span>
      <span class="sep">›</span>
      <span class="crumb-link" @click="router.push('/uv-search')">UV Search</span>
      <span class="sep">›</span>
      <span class="sep-ellipsis">…</span>
      <span class="sep">›</span>
      <span class="current">Reminder</span>
    </div>

    <h1 class="page-title">Sunscreen Reminder</h1>

    <div class="card">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">First application time</label>
          <input v-model="firstTime" type="time" class="form-input" />
        </div>

        <div class="form-group">
          <label class="form-label">Reminder duration</label>
          <div class="duration-row">
            <div class="duration-field">
              <input v-model.number="durationHours" type="number" min="0" max="12" step="1" class="form-input" />
              <span class="duration-unit">hr</span>
            </div>
            <div class="duration-field">
              <input v-model.number="durationMinutes" type="number" min="0" max="59" step="5" class="form-input" />
              <span class="duration-unit">min</span>
            </div>
          </div>
        </div>
      </div>

      <div class="submit-row">
        <button class="btn btn-primary submit-btn" @click="setReminder">🔔 Set Sunscreen Reminder</button>
      </div>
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

.sep-ellipsis {
  color: var(--color-text-muted);
}

.duration-row {
  display: flex;
  gap: 12px;
}

.duration-field {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.duration-field .form-input {
  flex: 1;
  min-width: 0;
}

.duration-unit {
  color: var(--color-text-muted);
  font-size: 14px;
  white-space: nowrap;
}

.form-row {
  display: flex;
  flex-direction: column;
}

.submit-row {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

@media (min-width: 640px) {
  .form-row {
    flex-direction: row;
    gap: 20px;
  }

  .form-row .form-group {
    flex: 1;
    margin-bottom: 0;
  }

  .submit-btn {
    width: auto;
    min-width: 240px;
  }
}
</style>
