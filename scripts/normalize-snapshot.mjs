import { readFileSync } from 'node:fs'
import { collectProperties, numericPattern, valueType } from './snapshot-samples.mjs'

const legacyArrivalPattern = /^(\d{2})\/(\d{2})\/(\d{4}) (0?[1-9]|1[0-2]):([0-5]\d) (AM|PM)$/i

function normalizeArrivalTime(value) {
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

function normalizeObjects(objects) {
  const keys = [...collectProperties(objects).keys()]
  const columns = keys.map(key => {
    const values = normalizeSamples(objects.map(object => Object.hasOwn(object, key) ? object[key] : null))
    return key === 'arrival_time' ? values.map(normalizeArrivalTime) : values
  })

  return objects.map((_, index) => Object.fromEntries(
    keys.map((key, column) => [key, columns[column][index]]),
  ))
}

function normalizeSamples(samples) {
  if (samples.length === 0) return []

  const objects = samples.filter(value => valueType(value) === 'object')
  const arrays = samples.filter(Array.isArray)
  const normalizedObjects = normalizeObjects(objects)
  const normalizedItems = normalizeSamples(arrays.flat())
  const hasNumber = samples.some(Number.isFinite)
  let objectIndex = 0
  let itemIndex = 0

  return samples.map(value => {
    if (valueType(value) === 'object') return normalizedObjects[objectIndex++]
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

const input = process.argv[2] ?? new URL('../er_status_board_data.json', import.meta.url)
const data = JSON.parse(readFileSync(input, 'utf8'))
const [normalized] = normalizeSamples([data])
console.log(JSON.stringify(normalized, null, 2))
