export const numericPattern = /^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?(?![\s\S])/

export function valueType(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (Number.isInteger(value)) return 'integer'
  return typeof value
}

export function collectProperties(objects) {
  const samplesByKey = new Map()
  for (const object of objects) {
    for (const [key, value] of Object.entries(object)) {
      if (!samplesByKey.has(key)) samplesByKey.set(key, [])
      samplesByKey.get(key).push(value)
    }
  }
  return samplesByKey
}
