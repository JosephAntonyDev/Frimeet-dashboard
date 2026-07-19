import type { PreviewAnalytics } from '../domain/business'

function seedFrom(value: string) {
  return [...value].reduce((total, char) => total + char.charCodeAt(0), 0)
}

export function buildPreviewAnalytics(placeId: string): PreviewAnalytics {
  const seed = seedFrom(placeId)
  const offset = seed % 7

  return {
    weekly: [
      { day: 'L', visits: 18 + offset, interactions: 12 + offset },
      { day: 'M', visits: 25 + offset, interactions: 19 + offset },
      { day: 'M', visits: 28 + offset, interactions: 24 + offset },
      { day: 'J', visits: 26 + offset, interactions: 21 + offset },
      { day: 'V', visits: 38 + offset, interactions: 30 + offset },
      { day: 'S', visits: 43 + offset, interactions: 34 + offset },
      { day: 'D', visits: 46 + offset, interactions: 44 + offset },
    ],
    peakHours: [
      { day: 1, hour: 14, visitors: 32 + offset },
      { day: 2, hour: 12, visitors: 21 + offset },
      { day: 2, hour: 19, visitors: 39 + offset },
      { day: 3, hour: 16, visitors: 18 + offset },
      { day: 4, hour: 10, visitors: 46 + offset },
      { day: 5, hour: 18, visitors: 52 + offset },
      { day: 6, hour: 15, visitors: 31 + offset },
      { day: 7, hour: 20, visitors: 57 + offset },
    ],
    audience: [
      { segment: 'Hombres', under18: 36, from18to24: 31, from25to34: 18, over35: 42 },
      { segment: 'Mujeres', under18: 29, from18to24: 41, from25to34: 14, over35: 47 },
      { segment: 'Otro', under18: 19, from18to24: 22, from25to34: 17, over35: 13 },
    ],
  }
}
