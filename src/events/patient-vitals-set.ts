import type { EventMetadata } from './event-metadata'

/** For imported vitals, occurred_at carries vitals.last_updated. */
export interface PatientVitalsSet extends EventMetadata<'patient.vitals_set'> {
  patient_id: string
  vitals: {
    hr: number
    bp_systolic: number
    bp_diastolic: number
    spo2: number | null
    temp_f: number
  } | null
}
