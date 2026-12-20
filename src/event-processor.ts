import type { BoardState } from './board-state'
import type { BoardEvent } from './events'
import type { PatientEventMetadata } from './events/patient-event-metadata'

function registeredEntity<T>(entities: Map<string, T>, id: string, event: BoardEvent): T {
  const entity = entities.get(id)
  if (entity === undefined) throw new Error(`${event.type} references an unregistered ID: ${id}`)
  return entity
}

function patientKey(event: PatientEventMetadata<string>): string {
  return event.record_id ?? event.patient_id
}

export function processEvent(state: BoardState, event: BoardEvent): void {
  switch (event.type) {
    case 'facility.status_set':
      state.facility = event.facility
      state.system_status = event.system_status
      if (event.source === 'snapshot') state.snapshot_generated_at = event.recorded_at
      return
    case 'patient.added': {
      const { patient_id, name, age, chief_complaint, occurred_at } = event
      const key = patientKey(event)
      state.patients.set(key, {
        triage_level: null,
        status: null,
        bed: null,
        vitals: null,
        ...state.patients.get(key),
        patient_id, name, age, chief_complaint, arrival_time: occurred_at,
      })
      return
    }
    case 'patient.triage_set':
      registeredEntity(state.patients, patientKey(event), event).triage_level = event.triage_level
      return
    case 'patient.status_set':
      registeredEntity(state.patients, patientKey(event), event).status = event.status
      return
    case 'patient.bed_set':
      registeredEntity(state.patients, patientKey(event), event).bed = event.bed
      return
    case 'patient.vitals_set':
      registeredEntity(state.patients, patientKey(event), event).vitals = event.vitals
        ? { ...event.vitals, last_updated: event.occurred_at }
        : null
      return
    case 'doctor.registered': {
      const { doctor_id, name, role, specialty } = event
      state.doctors.set(doctor_id, {
        shift: null,
        status: null,
        presence: null,
        ...state.doctors.get(doctor_id),
        doctor_id, name, role, specialty,
      })
      return
    }
    case 'doctor.status_set': {
      const doctor = registeredEntity(state.doctors, event.doctor_id, event)
      doctor.status = event.status
      if (event.shift !== undefined) doctor.shift = event.shift
      if (event.presence !== undefined) doctor.presence = event.presence
      return
    }
    case 'room.state_set': {
      const { room_id, room_type, status, occupied_by } = event
      state.rooms.set(room_id, { room_id, type: room_type, status, occupied_by })
      return
    }
    default: {
      const unhandled: never = event
      throw new Error(`Unsupported board event: ${JSON.stringify(unhandled)}`)
    }
  }
}

export function buildBoardState(events: Iterable<BoardEvent>): BoardState {
  const state: BoardState = {
    facility: '',
    system_status: '',
    snapshot_generated_at: null,
    patients: new Map(),
    doctors: new Map(),
    rooms: new Map(),
  }
  for (const event of events) processEvent(state, event)
  return state
}
