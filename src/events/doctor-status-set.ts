import type { EventMetadata } from './event-metadata'

export interface DoctorStatusSet extends EventMetadata<'doctor.status_set'> {
  doctor_id: string
  status: string
  shift?: string
  /** Set for arrivals and departures. Omit on status-only updates. */
  presence?: 'present' | 'absent'
}
