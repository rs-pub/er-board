import type { PatientEventMetadata } from './patient-event-metadata'

/** For imported vitals, occurred_at carries vitals.last_updated. */
export interface PatientVitalsSet extends PatientEventMetadata<'patient.vitals_set'> {
  vitals: {
    hr: number
    bp_systolic: number
    bp_diastolic: number
    spo2: number | null
    temp_f: number
  } | null
}
