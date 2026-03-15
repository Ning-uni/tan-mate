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
  <div class="reminder-page">
    <div class="bg-overlay"></div>
    <div class="floating floating-1"></div>
    <div class="floating floating-2"></div>

    <div class="page page-content">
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

      <div class="card glass-card reminder-card">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">First application time</label>
            <input v-model="firstTime" type="time" class="form-input custom-input" />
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
                  class="form-input custom-input"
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
                  class="form-input custom-input"
                />
                <span class="duration-unit">min</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="button-stack">
        <button class="btn btn-primary primary-action" @click="setReminder">
          🔔 Set Sunscreen Reminder
        </button>

        <button class="btn btn-outline secondary-action" @click="router.push('/')">
          Back to Home
        </button>
      </div>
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

            <button class="btn btn-outline close-btn" @click="showModal = false">
              Close
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.reminder-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(255, 239, 233, 0.96), rgba(255, 246, 242, 0.92)),
    url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80')
      center/cover no-repeat;
}

.page-content {
  position: relative;
  z-index: 1;
  padding-bottom: 36px;
}

.bg-overlay {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 18%, rgba(250, 115, 5, 0.14), transparent 28%),
    radial-gradient(circle at 82% 24%, rgba(255, 180, 120, 0.14), transparent 30%),
    radial-gradient(circle at 50% 78%, rgba(255, 217, 190, 0.12), transparent 32%);
  animation: pulseBg 8s ease-in-out infinite alternate;
  pointer-events: none;
}

.floating {
  position: absolute;
  border-radius: 999px;
  filter: blur(10px);
  opacity: 0.24;
  pointer-events: none;
}

.floating-1 {
  width: 180px;
  height: 180px;
  top: 120px;
  left: 4%;
  background: rgba(255, 176, 128, 0.42);
  animation: floatMove 7s ease-in-out infinite;
}

.floating-2 {
  width: 220px;
  height: 220px;
  right: 5%;
  bottom: 110px;
  background: rgba(250, 115, 5, 0.18);
  animation: floatMove 9s ease-in-out infinite 1.2s;
}

.breadcrumb {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  color: #8d6a55;
  font-size: 13px;
  font-weight: 600;
}

.crumb-link {
  cursor: pointer;
  color: #8d6a55;
  display: inline-flex;
  align-items: center;
  transition: color 0.2s ease, transform 0.2s ease;
}

.crumb-link:hover {
  color: #c86300;
  transform: translateY(-1px);
}

.current {
  text-decoration: underline;
  color: #6a2f00;
  font-weight: 800;
}

.sep,
.sep-ellipsis {
  color: #b88c72;
}

.page-title {
  text-align: center;
  font-size: 2.1rem;
  line-height: 1.2;
  font-weight: 900;
  color: #6c3000;
  margin: 8px 0 22px;
  text-shadow: 0 2px 12px rgba(255, 255, 255, 0.5);
}

.glass-card {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(250, 115, 5, 0.22);
  border-radius: 22px;
  box-shadow:
    0 10px 30px rgba(124, 77, 36, 0.1),
    0 4px 14px rgba(250, 115, 5, 0.08);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}

.glass-card:hover {
  transform: translateY(-4px);
  box-shadow:
    0 16px 36px rgba(124, 77, 36, 0.14),
    0 6px 18px rgba(250, 115, 5, 0.12);
  border-color: rgba(250, 115, 5, 0.35);
}

.reminder-card {
  margin-bottom: 22px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 800;
  color: #8b4f28;
  margin-bottom: 10px;
}

.custom-input {
  width: 100%;
  padding: 12px 14px;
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

.custom-input:hover {
  transform: translateY(-1px);
}

.custom-input:focus {
  border-color: #fa7305;
  box-shadow: 0 0 0 4px rgba(250, 115, 5, 0.12);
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
  color: #8d6a55;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

.button-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
  position: relative;
  z-index: 1;
}

.button-stack .btn {
  width: 100%;
  max-width: 420px;
  border-radius: 14px;
  font-weight: 800;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease;
}

.primary-action:hover,
.secondary-action:hover {
  transform: scale(1.08);
  box-shadow: 0 14px 26px rgba(250, 115, 5, 0.16);
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(40, 24, 14, 0.34);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.modal {
  background: rgba(255, 246, 242, 0.96);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(250, 115, 5, 0.18);
  border-radius: 22px;
  width: 90%;
  max-width: 420px;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(70, 36, 18, 0.18);
  animation: modalPop 0.22s ease;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
  border-bottom: 1px solid rgba(223, 193, 172, 0.7);
}

.modal-title {
  font-size: 17px;
  font-weight: 800;
  color: #6a2f00;
}

.modal-close {
  background: none;
  border: none;
  font-size: 16px;
  color: #8d6a55;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  transition: transform 0.2s ease, color 0.2s ease;
}

.modal-close:hover {
  color: #c86300;
  transform: scale(1.08);
}

.modal-body {
  padding: 6px 0;
}

.confirm-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px;
  font-size: 15px;
  font-weight: 600;
  color: #5b2a08;
}

.confirm-icon {
  color: #8d6a55;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.confirm-text {
  flex: 1;
  line-height: 1.5;
}

.modal-footer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 20px 20px;
  border-top: 1px solid rgba(223, 193, 172, 0.7);
}

.calendar-btn,
.close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 14px;
  font-weight: 800;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.calendar-btn:hover,
.close-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 20px rgba(250, 115, 5, 0.16);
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
    opacity: 0.86;
    transform: scale(1);
  }
  100% {
    opacity: 1;
    transform: scale(1.03);
  }
}

@keyframes modalPop {
  from {
    opacity: 0;
    transform: scale(0.96) translateY(8px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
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

@media (max-width: 768px) {
  .page-title {
    font-size: 1.7rem;
  }

  .glass-card {
    border-radius: 18px;
  }

  .button-stack .btn {
    max-width: none;
  }

  .modal {
    width: 100%;
  }
}
</style>