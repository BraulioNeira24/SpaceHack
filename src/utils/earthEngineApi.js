const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export async function fetchNo2Tiles(startDate = '2023-01-01', endDate = '2023-12-31') {
  const url = new URL('/api/ee/map/no2', API_BASE_URL)
  url.searchParams.set('startDate', startDate)
  url.searchParams.set('endDate', endDate)

  const response = await fetch(url.toString())
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    const message = payload.detail || 'Unable to fetch the Earth Engine layer.'
    throw new Error(message)
  }

  return response.json()
}
