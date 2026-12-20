import type { EventMetadata } from './event-metadata'

export interface PatientTriageSet extends EventMetadata<'patient.triage_set'> {
  patient_id: string
  triage_level: number
}
