import type { EventMetadata } from './event-metadata'

export interface PatientEventMetadata<Type extends string> extends EventMetadata<Type> {
  patient_id: string
  /** Identifies a source row when patient_id alone is ambiguous. */
  record_id?: string
}
