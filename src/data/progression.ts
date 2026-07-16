export interface Visit {
  t: number
  label: string
  rnfl: number
  event?: string
}

export const visits: Visit[] = [
  { t: 2020.2, label: 'Mar 2020', rnfl: 102 },
  { t: 2021.3, label: 'Apr 2021', rnfl: 100 },
  { t: 2022.3, label: 'Apr 2022', rnfl: 99 },
  { t: 2023.3, label: 'Apr 2023', rnfl: 97, event: 'Disc haemorrhage' },
  { t: 2024.3, label: 'Apr 2024', rnfl: 93 },
  { t: 2025.3, label: 'Apr 2025', rnfl: 90 },
  { t: 2026.3, label: 'Apr 2026', rnfl: 87 },
]

export const AGE_EXPECTED_RATE = -0.5

export function rateOfChange(series: Visit[]): number {
  const n = series.length
  const mt = series.reduce((a, v) => a + v.t, 0) / n
  const mr = series.reduce((a, v) => a + v.rnfl, 0) / n
  let num = 0
  let den = 0
  for (const v of series) {
    num += (v.t - mt) * (v.rnfl - mr)
    den += (v.t - mt) ** 2
  }
  return den === 0 ? 0 : num / den
}

export const eventIndex = visits.findIndex((v) => v.event)

export const progression = {
  visits,
  rate: rateOfChange(visits),
  rateBefore: rateOfChange(visits.slice(0, eventIndex + 1)),
  rateAfter: rateOfChange(visits.slice(eventIndex)),
  ageExpected: AGE_EXPECTED_RATE,
}
