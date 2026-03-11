export const WMO_CODES = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Icy Fog',
  51: 'Light Drizzle',
  53: 'Moderate Drizzle',
  55: 'Heavy Drizzle',
  61: 'Light Rain',
  63: 'Moderate Rain',
  65: 'Heavy Rain',
  80: 'Rain Showers',
  81: 'Moderate Showers',
  82: 'Violent Showers',
  95: 'Thunderstorm',
}

export function getWeatherDesc(code) {
  return WMO_CODES[code] ?? 'Cloudy'
}

export function getUVInfo(index) {
  if (index <= 2) return { label: 'Low', color: '#4CAF50', protection: 'No Protection Required', bgColor: '#E8F5E9' }
  if (index <= 5) return { label: 'Moderate', color: '#F9A825', protection: 'Some Protection Required', bgColor: '#FFFDE7' }
  if (index <= 7) return { label: 'High', color: '#E65100', protection: 'Protection Required', bgColor: '#FFF3E0' }
  if (index <= 10) return { label: 'Very High', color: '#CC0000', protection: 'Sun Protection Required', bgColor: '#FFEBEE' }
  return { label: 'Extreme', color: '#6A0DAD', protection: 'Extra Protection Required', bgColor: '#F3E5F5' }
}

export function getSunscreenPumps(uvIndex) {
  if (uvIndex <= 2) return 0
  if (uvIndex <= 5) return 1
  if (uvIndex <= 7) return 2
  return 3
}

export function getClothingGuide(uvIndex) {
  if (uvIndex >= 8) {
    return {
      heading: 'Very High — Sun Protection Required',
      color: '#CC0000',
      items: [
        { text: 'Long sleeve UPF 50+ shirt', priority: 'High' },
        { text: 'Wide-brim hat (7cm+)', priority: 'High' },
        { text: 'UV-blocking sunglasses', priority: 'High' },
        { text: 'SPF 50+ sunscreen', priority: 'High' },
        { text: 'Seek shade 10am–4pm', priority: 'Essential' },
      ],
    }
  }
  if (uvIndex >= 6) {
    return {
      heading: 'High — Protection Required',
      color: '#E65100',
      items: [
        { text: 'Hat (brim 5cm+)', priority: 'High' },
        { text: 'Sunglasses', priority: 'High' },
        { text: 'SPF 30+ sunscreen', priority: 'High' },
        { text: 'Seek shade midday', priority: 'Moderate' },
      ],
    }
  }
  if (uvIndex >= 3) {
    return {
      heading: 'Moderate — Some Protection',
      color: '#F9A825',
      items: [
        { text: 'Hat', priority: 'Moderate' },
        { text: 'Sunglasses', priority: 'Moderate' },
        { text: 'SPF 15+ sunscreen', priority: 'Moderate' },
      ],
    }
  }
  return {
    heading: 'Low — Minimal Protection Needed',
    color: '#4CAF50',
    items: [{ text: 'Sunscreen optional', priority: 'Low' }],
  }
}

export function generateICS(dateObj, timeStr, durationStr) {
  const [hours, minutes] = timeStr.split(':').map(Number)
  const [durH, durM] = durationStr.split(':').map(Number)

  const start = new Date(dateObj)
  start.setHours(hours, minutes, 0, 0)

  // Each reminder event lasts 15 minutes
  const end = new Date(start)
  end.setMinutes(end.getMinutes() + 15)

  // Repeat until 8pm on the same day
  const until = new Date(dateObj)
  until.setHours(20, 0, 0, 0)

  const fmt = (d) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`

  const intervalMinutes = durH * 60 + durM

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TanMate//UV Reminder//EN',
    'BEGIN:VEVENT',
    'SUMMARY:Apply Sunscreen ☀️',
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `RRULE:FREQ=MINUTELY;INTERVAL=${intervalMinutes};UNTIL=${fmt(until)}`,
    'DESCRIPTION:Time to reapply sunscreen! UV protection required.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
