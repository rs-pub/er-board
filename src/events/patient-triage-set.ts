import type { PatientEventMetadata } from './patient-event-metadata'

export interface PatientTriageSet extends PatientEventMetadata<'patient.triage_set'> {
  triage_level: number
}
