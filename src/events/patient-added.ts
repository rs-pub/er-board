import type { EventMetadata } from './event-metadata'

/** For an imported patient, occurred_at carries the original arrival_time. */
export interface PatientAdded extends EventMetadata<'patient.added'> {
  patient_id: string
  name: string
  age: number
  chief_complaint: string
}
