import type { EventMetadata } from './event-metadata'

/** Use the same event for a discharge or other departure when its status is recorded. */
export interface PatientStatusSet extends EventMetadata<'patient.status_set'> {
  patient_id: string
  status: string
}
