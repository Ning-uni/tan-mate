<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store.js'
import { generateICS } from '../composables/uvHelpers.js'

const router = useRouter()

const firstTime = ref('10:00')
const durationHours = ref(1)
const durationMinutes = ref(30)
const showModal = ref(false)

const formattedDateTime = computed(() => {
  if (!store.reminder) return ''
  const date = new Date(store.reminder.date)
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dayName = dayNames[date.getDay()]
  const day = date.getDate()
  const month = monthNames[date.getMonth()]
  const [h, m] = store.reminder.time.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${dayName}, ${day} ${month}, ${String(hour12).padStart(2, '0')}:${m} ${ampm}`
})

function setReminder() {
  const now = new Date()
  const h = String(durationHours.value).padStart(2, '0')
  const m = String(durationMinutes.value).padStart(2, '0')
  store.reminder = {
    time: firstTime.value,
    duration: `${h}:${m}`,
    date: now,
  }
  showModal.value = true
}

function addToCalendar() {
  const ics = generateICS(store.reminder.date, store.reminder.time, store.reminder.duration + ':00')
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'sunscreen-reminder.ics'
  a.click()
  URL.revokeObjectURL(url)
}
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
              <input
                v-model.number="durationHours"
                type="number"
                min="0"
                max="12"
                step="1"
                class="form-input"
              />
              <span class="duration-unit">hr</span>
            </div>

            <div class="duration-field">
              <input
                v-model.number="durationMinutes"
                type="number"
                min="0"
                max="59"
                step="5"
                class="form-input"
              />
              <span class="duration-unit">min</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="button-stack">
      <button class="btn btn-primary" @click="setReminder">
        🔔 Set Sunscreen Reminder
      </button>

      <button class="btn btn-outline" @click="router.push('/')">
        Back to Home
      </button>
    </div>

    <Teleport to="body">
      <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">Reminder Set</span>
            <button class="modal-close" @click="showModal = false">✕</button>
          </div>

          <div class="modal-body">
            <div class="confirm-row">
              <div class="confirm-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <span class="confirm-text">{{ formattedDateTime }}</span>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-primary calendar-btn" @click="addToCalendar">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Add to Calendar
            </button>

            <button class="btn btn-outline" @click="showModal = false">
              Close
            </button>
          </div>
        </div>
      </div>
    </Teleport>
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

.form-row {
  display: flex;
  flex-direction: column;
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

.button-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
}

.button-stack .btn {
  width: 100%;
  max-width: 420px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: #fff;
  border-radius: 16px;
  width: 90%;
  max-width: 400px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border);
}

.modal-title {
  font-size: 16px;
  font-weight: 700;
}

.modal-close {
  background: none;
  border: none;
  font-size: 16px;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.modal-body {
  padding: 4px 0;
}

.confirm-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  font-size: 15px;
  font-weight: 500;
}

.confirm-icon {
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.confirm-text {
  flex: 1;
}

.modal-footer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 20px;
  border-top: 1px solid var(--color-border);
}

.calendar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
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
}
</style>