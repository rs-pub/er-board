import type { BoardEvent } from './events'
import type { EventMetadata } from './events/event-metadata'

type Snapshot = typeof import('../er_status_board_data_clean.json')

export function* snapshotFeed(snapshot: Snapshot): Generator<BoardEvent> {
  const recordedAt = snapshot.snapshot_generated_at

  function metadata<Type extends BoardEvent['type']>(
    type: Type,
    entityId: string,
    occurredAt: string | null = null,
  ): EventMetadata<Type> {
    return {
      type,
      event_id: JSON.stringify([recordedAt, type, entityId]),
      source: 'snapshot',
      occurred_at: occurredAt,
      recorded_at: recordedAt,
    }
  }

  yield {
    ...metadata('facility.status_set', snapshot.facility),
    facility: snapshot.facility,
    system_status: snapshot.system_status,
  }

  const patientCounts = new Map<string, number>()
  for (const { patient_id } of snapshot.patients) {
    patientCounts.set(patient_id, (patientCounts.get(patient_id) ?? 0) + 1)
  }

  for (const [index, patient] of snapshot.patients.entries()) {
    const { patient_id, name, age, chief_complaint, triage_level, status, bed } = patient
    const recordId = patientCounts.get(patient_id) === 1
      ? undefined
      : JSON.stringify([recordedAt, patient_id, index])
    const patientRef = recordId === undefined ? { patient_id } : { patient_id, record_id: recordId }
    const key = recordId ?? patient_id
    yield {
      ...metadata('patient.added', key, patient.arrival_time),
      ...patientRef, name, age, chief_complaint,
    }
    yield { ...metadata('patient.triage_set', key), ...patientRef, triage_level }
    yield { ...metadata('patient.status_set', key), ...patientRef, status }
    yield { ...metadata('patient.bed_set', key), ...patientRef, bed }

    const vitals = patient.vitals
    yield {
      ...metadata('patient.vitals_set', key, vitals?.last_updated ?? null),
      ...patientRef,
      vitals: vitals ? {
        hr: vitals.hr,
        bp_systolic: vitals.bp_systolic,
        bp_diastolic: vitals.bp_diastolic,
        spo2: vitals.spo2,
        temp_f: vitals.temp_f,
      } : null,
    }
  }

  for (const { doctor_id, name, role, specialty, shift, status } of snapshot.doctors) {
    yield { ...metadata('doctor.registered', doctor_id), doctor_id, name, role, specialty }
    yield { ...metadata('doctor.status_set', doctor_id), doctor_id, shift, status }
  }

  for (const { room_id, type, status, occupied_by } of snapshot.rooms) {
    yield { ...metadata('room.state_set', room_id), room_id, room_type: type, status, occupied_by }
  }
}
