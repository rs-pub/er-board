import type { EventMetadata } from './event-metadata'

export interface PatientBedSet extends EventMetadata<'patient.bed_set'> {
  patient_id: string
  bed: string | null
}
