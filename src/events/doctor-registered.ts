import type { EventMetadata } from './event-metadata'

export interface DoctorRegistered extends EventMetadata<'doctor.registered'> {
  doctor_id: string
  name: string
  role: string
  specialty: string
}
