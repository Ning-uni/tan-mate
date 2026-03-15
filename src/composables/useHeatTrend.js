const HEAT_TREND_API = 'https://1dmsdrfft0.execute-api.ap-southeast-2.amazonaws.com/dev/heat-trend'

export async function getHeatTrendData(startDate, endDate) {
  try {
    const response = await fetch(HEAT_TREND_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate, endDate }),
    })

    if (!response.ok) {
      const errorDetails = await response.text()
      throw new Error(`Server said: ${response.status} - ${errorDetails}`)
    }

    const data = await response.json()

    // Lambda body may be string
    const parsedBody = typeof data.body === 'string' ? JSON.parse(data.body) : data.body

    return parsedBody.records ?? []
  } catch (error) {
    console.error('The request failed completely:', error.message)
    return []
  }
}