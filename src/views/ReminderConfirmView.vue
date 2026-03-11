<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store.js'
import { generateICS } from '../composables/uvHelpers.js'

const router = useRouter()

const reminder = computed(() => store.reminder)

const formattedDateTime = computed(() => {
  if (!reminder.value) return ''
  const date = new Date(reminder.value.date)
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ]
  const dayName = dayNames[date.getDay()]
  const day = date.getDate()
  const month = monthNames[date.getMonth()]

  const [h, m] = reminder.value.time.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  const timeStr = `${String(hour12).padStart(2, '0')}:${m} ${ampm}`

  return `${dayName}, ${day} ${month}, ${timeStr}`
})

function addToCalendar() {
  const ics = generateICS(reminder.value.date, reminder.value.time, reminder.value.duration + ':00')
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

    <div v-if="reminder" class="card confirm-card">
      <!-- Date/Time row -->
      <div class="confirm-row">
        <div class="confirm-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <span class="confirm-text">{{ formattedDateTime }}</span>
      </div>

      <div class="divider" />

      <!-- Calendar button -->
      <button class="btn btn-outline calendar-btn" @click="addToCalendar">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        Add to Calendar
      </button>
    </div>

    <div v-else class="state-center">
      <p class="text-muted">No reminder set. <span class="back-link" @click="router.push('/reminder')">Set one now</span></p>
    </div>

    <button class="btn btn-outline mt-4" @click="router.push('/')">Back to Home</button>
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

.confirm-card {
  padding: 0;
  overflow: hidden;
}

.confirm-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px;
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

.divider {
  height: 1px;
  background: var(--color-border);
}

.calendar-btn {
  border-radius: 0;
  border: none;
  border-top: none;
  padding: 14px 20px;
  font-size: 14px;
}

.state-center {
  text-align: center;
  padding: 40px 0;
}

.back-link {
  color: var(--color-primary);
  cursor: pointer;
  text-decoration: underline;
}
</style>
