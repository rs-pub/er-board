import type { DoctorStatusSet, PatientVitalsSet } from './events'

export interface PatientState {
  patient_id: string
  name: string
  age: number
  chief_complaint: string
  arrival_time: string | null
  triage_level: number | null
  status: string | null
  bed: string | null
  vitals: (NonNullable<PatientVitalsSet['vitals']> & { last_updated: string | null }) | null
}

export interface DoctorState {
  doctor_id: string
  name: string
  role: string
  specialty: string
  shift: string | null
  status: string | null
  presence: NonNullable<DoctorStatusSet['presence']> | null
}

export interface RoomState {
  room_id: string
  type: string
  status: string
  occupied_by: string | null
}

export interface BoardState {
  facility: string
  system_status: string
  snapshot_generated_at: string | null
  patients: Map<string, PatientState>
  doctors: Map<string, DoctorState>
  rooms: Map<string, RoomState>
}
