import type { PatientEventMetadata } from './patient-event-metadata'

export interface PatientBedSet extends PatientEventMetadata<'patient.bed_set'> {
  bed: string | null
}
