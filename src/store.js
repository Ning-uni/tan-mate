import { reactive } from 'vue'

export const store = reactive({
  location: null, // { latitude, longitude, city, weatherDesc, temp }
  uvData: null,   // { current, max, maxTime, label, color, protection }
  reminder: null, // { time, duration, date }
})
