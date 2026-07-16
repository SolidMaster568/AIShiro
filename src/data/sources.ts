export interface Source {
  key: string
  modality: string
  format: string
  detail: string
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
