import type { PatientEventMetadata } from './patient-event-metadata'

/** For an imported patient, occurred_at carries the original arrival_time. */
export interface PatientAdded extends PatientEventMetadata<'patient.added'> {
  name: string
  age: number
  chief_complaint: string
}
