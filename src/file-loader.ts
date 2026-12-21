import { collectProperties, isRecord, numericPattern } from './snapshot-samples.ts'

export type Snapshot = typeof import('../er_status_board_data_clean.json')

const legacyArrivalPattern = /^(\d{2})\/(\d{2})\/(\d{4}) (0?[1-9]|1[0-2]):([0-5]\d) (AM|PM)$/i

function normalizeArrivalTime(value: unknown) {
  if (typeof value !== 'string') return value
  const match = legacyArrivalPattern.exec(value.trim())
  if (!match) return value

  const [, month, day, year, hour, minute, period] = match
  const hour24 = Number(hour) % 12 + (period.toUpperCase() === 'PM' ? 12 : 0)
  const utcTime = `${year}-${month}-${day}T${String(hour24).padStart(2, '0')}:${minute}:00Z`
  const date = new Date(utcTime)
  if (!Number.isFinite(date.getTime()) || date.toISOString() !== utcTime.replace('Z', '.000Z')) {
    return value
  }
  return utcTime
}

function normalizeObjects(objects: Record<string, unknown>[]) {
  const keys = [...collectProperties(objects).keys()]
  const columns = keys.map(key => {
    const values = normalizeSamples(objects.map(object => Object.hasOwn(object, key) ? object[key] : null))
    return key === 'arrival_time' ? values.map(normalizeArrivalTime) : values
  })

  return objects.map((_, index) => Object.fromEntries(
    keys.map((key, column) => [key, columns[column][index]]),
  ))
}

function normalizeSamples(samples: unknown[]): unknown[] {
  if (samples.length === 0) return []

  const objects = samples.filter(isRecord)
  const arrays = samples.filter(Array.isArray)
  const normalizedObjects = normalizeObjects(objects)
  const normalizedItems = normalizeSamples(arrays.flat())
  const hasNumber = samples.some(Number.isFinite)
  let objectIndex = 0
  let itemIndex = 0

  return samples.map(value => {
    if (isRecord(value)) return normalizedObjects[objectIndex++]
    if (Array.isArray(value)) {
      const items = normalizedItems.slice(itemIndex, itemIndex + value.length)
      itemIndex += value.length
      return items
    }

    if (value == null) return null
    if (!hasNumber || typeof value !== 'string') return value

    const trimmed = value.trim()
    if (trimmed.toUpperCase() === 'N/A') return null
    if (!numericPattern.test(trimmed)) return value

    const number = Number(trimmed)
    if (!Number.isFinite(number) || (Number.isInteger(number) && !Number.isSafeInteger(number))) {
      return value
    }
    return number
  })
}

export function normalizeSnapshot(data: unknown): unknown {
  const [normalized] = normalizeSamples([data])
  return normalized
}

function isText(value: unknown): value is string {
  return typeof value === 'string'
}

function isSnapshot(value: unknown): value is Snapshot {
  if (!isRecord(value)) return false
  const { patients, doctors, rooms } = value

  return ['facility', 'system_status', 'snapshot_generated_at'].every(key => isText(value[key]))
    && Array.isArray(patients) && patients.every(patient => isRecord(patient)
      && ['patient_id', 'name', 'chief_complaint', 'status'].every(key => isText(patient[key]))
      && Number.isFinite(patient.age) && Number.isFinite(patient.triage_level)
      && (patient.bed === null || isText(patient.bed))
      && (patient.arrival_time === null || isText(patient.arrival_time))
      && (patient.vitals === null || isVitals(patient.vitals)))
    && Array.isArray(doctors) && doctors.every(doctor => isRecord(doctor)
      && ['doctor_id', 'name', 'role', 'specialty', 'shift', 'status'].every(key => isText(doctor[key])))
    && Array.isArray(rooms) && rooms.every(room => isRecord(room)
      && ['room_id', 'type', 'status'].every(key => isText(room[key]))
      && (room.occupied_by === null || isText(room.occupied_by)))
}

function isVitals(value: unknown): boolean {
  return isRecord(value)
    && ['hr', 'bp_systolic', 'bp_diastolic', 'temp_f'].every(key => Number.isFinite(value[key]))
    && (value.spo2 === null || Number.isFinite(value.spo2))
    && isText(value.last_updated)
}

export function loadSnapshot(text: string): Snapshot {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('The selected file is not valid JSON.')
  }

  const snapshot = normalizeSnapshot(data)
  if (!isSnapshot(snapshot)) {
    throw new Error('Expected an ER snapshot with facility metadata and valid patient, doctor, and room records.')
  }
  return snapshot
}
