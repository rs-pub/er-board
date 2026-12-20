import type { PatientEventMetadata } from './patient-event-metadata'

/** Use the same event for a discharge or other departure when its status is recorded. */
export interface PatientStatusSet extends PatientEventMetadata<'patient.status_set'> {
  status: string
}
