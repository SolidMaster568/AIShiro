/**
 * Deterministic PRNG (mulberry32).
 *
 * The retina must be *identical* on every render — React will re-render this
 * canvas on theme change, resize and hover, and a Math.random() vasculature
 * would reshuffle the patient's anatomy each time. A seeded generator means
 * seed 4471 is always the same eye, which is also what makes the findings
 * legitimately pinnable to fixed coordinates.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Signed noise in [-1, 1]. */
export function snoise(rng: () => number): number {
  return rng() * 2 - 1
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v))
}

/** Smoothstep, for falloffs that shouldn't have visible seams. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}
