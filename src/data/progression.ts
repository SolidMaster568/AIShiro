/**
 * Longitudinal RNFL for the demo study.
 *
 * Glaucoma is managed on trend, not on any single visit — a one-off thickness
 * is nearly meaningless without the slope through it. This is the series behind
 * the "progression is a trend, not a snapshot" claim.
 *
 * The clinical narrative is deliberate and internally consistent with the
 * fundus: a disc haemorrhage appears at the 2023 visit, and loss accelerates
 * afterwards. Drance haemorrhages are a known predictor of progression, so the
 * haemorrhage we draw on the retina and the inflection here are the same event
 * described twice.
 *
 * Note this is the *global* RNFL average around the peripapillary ring — a
 * different measurement from the viewer's per-slice readout, which samples only
 * where the B-scan crosses. The global mean includes the thinned inferior
 * sector, so it sits lower. Labelled as such wherever it is shown.
 */

export interface Visit {
  /** Decimal year, for plotting on a real time axis. */
  t: number
  label: string
  /** Global peripapillary RNFL average, µm. */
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

/** Age-expected RNFL loss, µm/year. Healthy ageing thins the layer slowly. */
export const AGE_EXPECTED_RATE = -0.5

/** Ordinary least squares slope — the rate is derived, never hand-written. */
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
  /** Slope across the whole record. */
  rate: rateOfChange(visits),
  /** Before and after the haemorrhage — the inflection is the story. */
  rateBefore: rateOfChange(visits.slice(0, eventIndex + 1)),
  rateAfter: rateOfChange(visits.slice(eventIndex)),
  ageExpected: AGE_EXPECTED_RATE,
}
