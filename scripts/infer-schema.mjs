import { readFileSync } from 'node:fs'
import { collectProperties, numericPattern, valueType } from '../src/snapshot-samples.ts'

const datePattern = /^\d{4}-\d{2}-\d{2}$/
const dateTimePattern = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/i

function stringFormat(value) {
  if (value !== value.trim()) return undefined
  const isDate = datePattern.test(value)
  if (!isDate && !dateTimePattern.test(value)) return undefined

  const datePart = value.slice(0, 10)
  const date = new Date(`${datePart}T00:00:00Z`)
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== datePart) {
    return undefined
  }
  return isDate ? 'date' : 'date-time'
}

function objectSchema(objects) {
  const samplesByKey = collectProperties(objects)

  const properties = Object.fromEntries(
    [...samplesByKey].map(([key, samples]) => [key, inferSchema(samples)]),
  )
  const required = [...samplesByKey]
    .filter(([, samples]) => samples.length === objects.length)
    .map(([key]) => key)

  return { type: 'object', properties, ...(required.length ? { required } : {}) }
}

function inferSchema(samples) {
  if (samples.length === 0) return {}

  const groups = new Map()
  for (const value of samples) {
    const type = valueType(value)
    const format = type === 'string' ? stringFormat(value) : undefined
    const isNumericString = type === 'string' && numericPattern.test(value)
    const key = format ?? (isNumericString ? 'numeric-string' : type)
    if (!groups.has(key)) groups.set(key, { type, format, isNumericString, samples: [] })
    groups.get(key).samples.push(value)
  }

  const options = [...groups.values()].map(({ type, format, isNumericString, samples }) => {
    if (type === 'object') return objectSchema(samples)
    if (type === 'array') return { type, items: inferSchema(samples.flat()) }
    if (format) return { type, format }
    if (isNumericString) return { type, pattern: numericPattern.source }
    return { type }
  })

  if (options.length === 1) return options[0]
  if (options.every(option => Object.keys(option).length === 1)) {
    return { type: options.map(option => option.type) }
  }
  return { anyOf: options }
}

const input = process.argv[2] ?? new URL('../er_status_board_data.json', import.meta.url)
const data = JSON.parse(readFileSync(input, 'utf8'))
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  ...inferSchema([data]),
}

console.log(JSON.stringify(schema, null, 2))
