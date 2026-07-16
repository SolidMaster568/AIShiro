/**
 * The systems a single eye-care case is assembled from.
 *
 * This is where the site's "Seven systems. One picture." headline becomes
 * countable rather than a rounding of the company's 7.2-sources-per-case
 * figure. Seven rows, four incompatible formats, one study out.
 *
 * Deliberately named by modality and wire format rather than by vendor. The
 * format heterogeneity is a verifiable fact about how eye clinics are wired;
 * naming specific device manufacturers would assert integrations this project
 * cannot vouch for. It also makes the vendor-neutrality argument better: the
 * problem is not *which* box you bought, it is that four formats have to be
 * reconciled before anyone can read the case.
 */

export interface Source {
  key: string
  modality: string
  format: string
  detail: string
  /** Bytes-ish weight, purely to vary the ingestion animation's pacing. */
  weight: number
}

export const sources: Source[] = [
  {
    key: 'oct',
    modality: 'OCT',
    format: 'DICOM',
    detail: 'Peripapillary ring + macular cube',
    weight: 3,
  },
  {
    key: 'fields',
    modality: 'Visual fields',
    format: 'XML',
    detail: '24-2 SITA · 7 exams, 2020–2026',
    weight: 2,
  },
  {
    key: 'fundus',
    modality: 'Colour fundus',
    format: 'DICOM',
    detail: '45° posterior pole, both eyes',
    weight: 3,
  },
  {
    key: 'biometry',
    modality: 'Biometry',
    format: 'XML',
    detail: 'Axial length · keratometry · CCT',
    weight: 1,
  },
  {
    key: 'ehr',
    modality: 'Clinical records',
    format: 'FHIR',
    detail: 'Diagnoses · medications · IOP series',
    weight: 2,
  },
  {
    key: 'archive',
    modality: 'Image archive',
    // DICOM, not "PACS". A PACS is the archive; DICOM is what it speaks. Listing
    // the system where the format goes both miscounts the distinct formats and
    // is the kind of error a hospital IT reviewer would notice immediately.
    format: 'DICOM',
    detail: 'Prior studies, six years · PACS',
    weight: 4,
  },
  {
    key: 'letters',
    modality: 'Referral letters',
    format: 'PDF',
    detail: 'Scanned · text extracted',
    weight: 1,
  },
]

/** Distinct wire formats across those systems. The silo problem, as a number. */
export const formatCount = new Set(sources.map((s) => s.format)).size
